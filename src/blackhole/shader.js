// Shaders do buraco negro (v0.2: busca de realismo, referência visual "Gargantua").
//
// Técnica: ray marching de fótons num campo de Schwarzschild aproximado
// (aceleração = -1.5 * h² * r / |r|^5, raio de Schwarzschild = 1).
// - Disco de acreção fino (plano y = 0), com filamentos esticados na direção da
//   órbita, aglomerados de poeira nas bordas e Doppler relativístico.
// - Névoa volumétrica em volta do disco acumulada a cada passo: dá o "bloom"
//   suave e é lenteada junto com o resto.
// - O raio que escapa amostra um céu realista (Via Láctea com faixas de poeira,
//   estrelas com distribuição de brilho em lei de potência), lenteado pela gravidade.
// - Câmera quase rente ao disco e girada (roll) para o disco cruzar a tela na diagonal.

export const vertexShader = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const fragmentShader = (steps, dtK) => /* glsl */ `#version 300 es
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform vec2  uTilt;      // -1..1 (mouse / giroscópio)
uniform vec2  uOffset;    // deslocamento do buraco na tela (unidades da altura)
uniform float uZoom;      // distância focal
uniform float uWarp;      // 0..1 intensidade da transição
uniform float uHover;     // 0..1 item de menu em foco
uniform sampler2D uTitle;
uniform float uTitleAlpha;
uniform float uTitleAspect;
uniform float uTitleY;
uniform float uTitleW;
uniform samplerCube uSky;  // céu pré-renderizado (codificado: sqrt(cor/4))
uniform sampler2D uDisk;   // ruído do disco pré-renderizado em coordenadas polares (ângulo, raio)

out vec4 outColor;

#define STEPS ${steps}
#define DT_K ${dtK}
#define PI 3.14159265

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

// ---------------------------------------------------------------- disco
const float R_IN = 2.6;
const float R_OUT = 17.0;
const float DISK_R0 = R_IN * 0.8;

vec3 diskSample(vec3 p, vec3 rayDir, out float alpha) {
  float r = length(p.xz);
  float inner = R_IN - uWarp * 0.3;
  if (r < inner * 0.9 || r > R_OUT) { alpha = 0.0; return vec3(0.0); }

  float ang = atan(p.z, p.x);
  float spin = uTime * (0.35 + uHover * 0.25 + uWarp * 2.5);
  float a2 = ang + spin * 4.0 / pow(r, 1.5);          // rotação diferencial (Kepler)

  // filamentos esticados ao longo da órbita: baixa frequência no ângulo, alta no raio
  // (lidos de textura pré-renderizada: ver diskBakeShader)
  vec3 nz = texture(uDisk, vec2(a2 / (2.0 * PI), (r - DISK_R0) / (R_OUT - DISK_R0))).rgb;
  float streak = nz.r, fineStreak = nz.g, clumps = nz.b;

  float edgeIn = smoothstep(inner * 0.9, inner * 1.3, r);
  float edgeOut = 1.0 - smoothstep(R_OUT * 0.45, R_OUT, r);
  float t = clamp((r - inner) / (R_OUT - inner), 0.0, 1.0);

  float density = edgeIn * edgeOut * (0.12 + 1.5 * pow(streak, 1.6) * (0.5 + 0.9 * fineStreak));
  // poeira escura e fragmentada na parte externa
  float outerDust = smoothstep(0.25, 0.8, t) * smoothstep(0.45, 0.7, clumps);
  density *= 1.0 - 0.75 * outerDust;

  // emissão cai com o raio (mais quente perto do horizonte)
  float emis = pow(inner / r, 2.3) * 3.2 + 0.05;

  // cores: creme quase branco por dentro, cobre/marrom por fora
  vec3 hot = vec3(1.0, 0.93, 0.84);
  vec3 warm = vec3(0.98, 0.72, 0.5);
  vec3 cold = vec3(0.55, 0.32, 0.2);
  vec3 c = mix(hot, warm, smoothstep(0.0, 0.25, t));
  c = mix(c, cold, smoothstep(0.25, 0.85, t));

  // Doppler relativístico: lado que se aproxima mais claro e mais branco
  float beta = clamp(sqrt(0.5 / r), 0.0, 0.62);
  vec3 tangent = normalize(vec3(-p.z, 0.0, p.x));
  float cosT = dot(tangent, -rayDir);
  float gamma = inversesqrt(1.0 - beta * beta);
  float D = 1.0 / (gamma * (1.0 - beta * cosT));
  float boost = clamp(pow(D, 3.0), 0.08, 6.0);
  c = mix(c * vec3(1.0, 0.72, 0.52), mix(c, vec3(1.0, 0.97, 0.94), 0.4), smoothstep(0.6, 1.6, D));

  alpha = clamp(density * (0.9 - 0.3 * t), 0.0, 0.92);
  return c * emis * boost * (1.0 + uHover * 0.25 + uWarp * 1.6);
}

// ---------------------------------------------------------------- tonemap (ACES aprox.)
vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  uv -= uOffset;

  // câmera quase rente ao disco, girada para o disco cruzar a tela na diagonal
  float D = 24.0;
  float pitch = 0.115 + uTilt.y * 0.06;
  float yaw = uTilt.x * 0.22;
  vec3 camPos = D * vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  vec3 fwd = normalize(-camPos);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, right);
  float roll = 0.24 + uTilt.x * 0.05;
  vec2 ruv = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * uv;
  vec3 dir = normalize(fwd * uZoom + right * ruv.x + up * ruv.y);

  vec3 pos = camPos;
  vec3 vel = dir;
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);
  float mass = 1.0 + uWarp * 0.7;

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  bool captured = false;
  vec3 hazeCol = vec3(1.0, 0.8, 0.62);

  for (int i = 0; i < STEPS; i++) {
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    if (r < mass) { captured = true; break; }
    float dt = clamp(DT_K * r, 0.03, 1.4);
    vec3 acc = -1.5 * mass * h2 * pos / (r2 * r2 * r);   // = pos / r^5, sem pow()
    vec3 prev = pos;
    vel += acc * dt;
    pos += vel * dt;

    // névoa volumétrica fina em volta do disco (bloom físico, também lenteado)
    // (só calcula perto do plano do disco: a maioria dos passos pula esse bloco)
    float rc = length(pos.xz);
    float hh = 0.25 + 0.06 * rc;
    if (abs(pos.y) < 3.5 * hh && rc < R_OUT * 1.2) {
      float x = R_IN / max(rc, R_IN);
      float hz = exp(-(pos.y * pos.y) / (2.0 * hh * hh)) * x * sqrt(x)
               * smoothstep(R_IN * 0.85, R_IN * 1.4, rc) * (1.0 - smoothstep(R_OUT * 0.6, R_OUT * 1.2, rc));
      col += (1.0 - alpha) * hazeCol * hz * dt * (0.085 + uWarp * 0.1);
    }

    if (prev.y * pos.y < 0.0) {
      float tt = prev.y / (prev.y - pos.y);
      vec3 hit = mix(prev, pos, tt);
      float a;
      vec3 dc = diskSample(hit, normalize(vel), a);
      col += (1.0 - alpha) * dc * a;
      alpha += (1.0 - alpha) * a;
      if (alpha > 0.985) break;
    }
    // saindo e já longe do disco: a curvatura que falta é desprezível
    if (r > R_OUT * 1.3 && dot(pos, vel) > 0.0) break;
  }

  if (!captured && alpha < 0.985) {
    vec3 d = normalize(vel);
    vec3 sk = texture(uSky, d).rgb;
    vec3 bg = sk * sk * 4.0;
    if (uTitleAlpha > 0.001 && d.z > 0.0) {
      float t = (16.0 - pos.z) / d.z;
      vec3 hp = pos + d * t;
      vec2 tuv = vec2(hp.x / uTitleW + 0.5, (hp.y - uTitleY) * uTitleAspect / uTitleW + 0.5);
      if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
        vec4 tx = texture(uTitle, vec2(tuv.x, 1.0 - tuv.y));
        bg = mix(bg, vec3(0.9, 0.86, 0.82), tx.a * uTitleAlpha);
      }
    }
    col += (1.0 - alpha) * bg;
  }

  // grade de cor cinematográfica
  col *= 1.15;
  col = aces(col);
  col = pow(col, vec3(0.95, 1.0, 1.06));     // leve calor nas altas
  vec2 sv = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - dot(sv, sv) * 0.6;
  col += (hash13(vec3(gl_FragCoord.xy, fract(uTime) * 100.0)) - 0.5) * 0.018;
  outColor = vec4(max(col, 0.0), 1.0);
}
`;

// ================================================================ pré-renderização
// Executados uma vez ao iniciar (e não a cada frame): geram texturas que o
// shader principal só consulta. É o que deixa o celular leve.

const NOISE = /* glsl */ `
// ---------------------------------------------------------------- ruído
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1,0,0)), u.x),
                 mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), u.x), u.y),
             mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), u.x),
                 mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), u.x), u.y), u.z);
}
float fbm3(vec3 p, int oct) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 6; i++) {
    if (i >= oct) break;
    v += a * noise3(p);
    p = p * 2.02 + vec3(5.1, 1.7, 9.3);
    a *= 0.5;
  }
  return v;
}

`;

const SKY = /* glsl */ `
// ---------------------------------------------------------------- céu
// Uma camada de estrelas: cada célula de uma grade 3D em volta da direção
// tem no máximo uma estrela; brilho com distribuição de lei de potência.
vec3 starLayer(vec3 d, float scale, float density, float pxSize) {
  vec3 p = d * scale;
  vec3 id = floor(p);
  vec3 h = hash33(id);
  if (h.x > density) return vec3(0.0);
  vec3 sp = id + 0.2 + 0.6 * hash33(id + 17.0);
  float dist = length(p - sp) / scale;            // distância angular aprox.
  float b = pow(h.y, 14.0) * 4.0 + 0.02;            // poucas estrelas fortes, muitas fracas
  float core = exp(-pow(dist / pxSize, 2.0));
  float halo = exp(-dist / (pxSize * 5.0)) * 0.04 * smoothstep(1.5, 4.0, b);
  // cor por temperatura: azuladas, brancas, amareladas, alaranjadas
  vec3 tint = h.z < 0.25 ? vec3(0.72, 0.8, 1.0) : h.z < 0.7 ? vec3(1.0, 0.97, 0.92) : h.z < 0.9 ? vec3(1.0, 0.85, 0.65) : vec3(1.0, 0.7, 0.5);
  float tw = 1.0;   // céu é pré-renderizado: sem cintilação
  return tint * b * (core + halo) * tw;
}

vec3 sky(vec3 d, float px) {
  // Via Láctea: faixa em volta de um grande círculo inclinado
  vec3 n = normalize(vec3(0.62, 0.78, 0.12));
  float lat = dot(d, n);
  vec3 tangentDir = normalize(cross(n, vec3(0.0, 0.0, 1.0)));
  float lon = dot(d, tangentDir);
  float band = exp(-lat * lat / 0.02);
  float core = exp(-lat * lat / 0.006) * (0.6 + 0.4 * lon);
  float cloud = fbm3(d * 3.2, 5);
  float fine = fbm3(d * 11.0 + 3.0, 4);
  float dust = smoothstep(0.42, 0.72, fbm3(d * 5.5 + 11.0, 5));   // faixas escuras de poeira
  float mw = band * (0.35 + 0.9 * cloud * fine) * (1.0 - 0.85 * dust * band) + core * 0.6 * (1.0 - dust);
  vec3 mwCol = mix(vec3(0.42, 0.45, 0.58), vec3(0.95, 0.82, 0.66), smoothstep(0.2, 1.0, core + cloud * 0.4));
  vec3 col = mwCol * mw * 0.15;

  // nebulosidade muito tênue fora da faixa
  col += vec3(0.05, 0.035, 0.06) * pow(fbm3(d * 1.6 + 7.0, 4), 3.0) * 0.6;

  // estrelas (mais densas dentro da faixa)
  float dens = 0.03 + band * 0.12;
  col += starLayer(d, 90.0, 0.03, px * 0.9);
  col += starLayer(d, 220.0, dens, px * 0.75) * 0.6;
  col += starLayer(d, 480.0, dens, px * 0.7) * 0.35;
  return col;
}

`;

// Céu → uma face do cubemap por chamada (uFace 0..5, convenção de faces do GL).
export const skyBakeShader = /* glsl */ `#version 300 es
precision highp float;
uniform int uFace;
uniform float uSize;
const float uTime = 0.0;
out vec4 outColor;
${NOISE}
${SKY}
void main() {
  vec2 st = gl_FragCoord.xy / uSize * 2.0 - 1.0;
  float sc = st.x, tc = st.y;
  vec3 d;
  if (uFace == 0) d = vec3(1.0, -tc, -sc);
  else if (uFace == 1) d = vec3(-1.0, -tc, sc);
  else if (uFace == 2) d = vec3(sc, 1.0, tc);
  else if (uFace == 3) d = vec3(sc, -1.0, -tc);
  else if (uFace == 4) d = vec3(sc, -tc, 1.0);
  else d = vec3(-sc, -tc, -1.0);
  vec3 col = sky(normalize(d), 2.2 / uSize);
  outColor = vec4(sqrt(clamp(col / 4.0, 0.0, 1.0)), 1.0);
}
`;

// Disco → textura polar: x = ângulo (0..2π, contínuo nas bordas), y = raio.
export const diskBakeShader = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uSize;
out vec4 outColor;
${NOISE}
const float R_IN = 2.6;
const float R_OUT = 17.0;
const float DISK_R0 = R_IN * 0.8;
void main() {
  vec2 st = gl_FragCoord.xy / uSize;
  float a = st.x * 6.28318530718;
  float r = DISK_R0 + st.y * (R_OUT - DISK_R0);
  vec2 cs = vec2(cos(a), sin(a));
  float streak = fbm3(vec3(cs * 1.3, r * 2.6), 5);
  float fineStreak = fbm3(vec3(cs * 3.0, r * 9.0) + 4.0, 4);
  float clumps = fbm3(vec3(cs * r * 0.9, r * 0.6) + 9.0, 5);
  outColor = vec4(streak, fineStreak, clumps, 1.0);
}
`;
