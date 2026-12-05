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

export const fragmentShader = (steps, dtK, diskSamples) => /* glsl */ `#version 300 es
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
uniform samplerCube uSky2; // céu do Blender durante a troca (uSkyMix 0..1)
uniform float uSkyMix;
uniform vec2 uTiltGain;   // quanto a inclinação gira a câmera (x = lateral, y = vertical)
uniform vec3 uView;       // ângulo da câmera por tela: inclinação, giro em volta, rolagem
uniform sampler2D uDisk;
uniform vec2 uDiskSize;   // tamanho da textura do disco (para escolher o mipmap)
vec3 gCam;               // posição da câmera (global para o cálculo do mipmap)
float gPx;               // tamanho angular de um pixel
float gLod;              // nível de mipmap do cruzamento atual   // ruído do disco pré-renderizado em coordenadas polares (ângulo, raio)

out vec4 outColor;

#define STEPS ${steps}
#define DT_K ${dtK}
#define DISK_SAMPLES ${diskSamples}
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

// Lê o ruído do disco já girado. A rotação é diferencial (Kepler: ω ∝ r^-1.5),
// o que cisalha a textura com o tempo. Para não virar só risco fino depois de
// alguns minutos, usamos duas fases defasadas que se reiniciam a cada FLOW_P
// segundos e fazemos crossfade entre elas (técnica de "flow map").
const float FLOW_P = 24.0;
vec4 diskNoise(float ang, float r) {
  float spin = 0.35 + uHover * 0.25 + uWarp * 2.5;
  float omega = 4.0 / (r * sqrt(r));
  float omegaRef = 4.0 / (6.0 * sqrt(6.0));
  float base = uTime * spin * omegaRef;               // parte rígida (sem cisalhar)
  float t1 = fract(uTime / FLOW_P), t2 = fract(uTime / FLOW_P + 0.5);
  float y = (r - DISK_R0) / (R_OUT - DISK_R0);
  float a1 = ang + base + (omega - omegaRef) * spin * t1 * FLOW_P;
  float a2 = ang + base + (omega - omegaRef) * spin * t2 * FLOW_P + 1.7;  // fase 2 lê outro trecho
  // textureLod com nível calculado (e não texture()): evita moiré nas partes
  // distantes e não cria a linha na emenda do ângulo que o mipmap automático criaria
  vec4 n1 = textureLod(uDisk, vec2(a1 / (2.0 * PI), y), gLod);
  vec4 n2 = textureLod(uDisk, vec2(a2 / (2.0 * PI), y), gLod);
  float w = abs(2.0 * t1 - 1.0);
  return mix(n1, n2, w);
}

// Densidade do gás num ponto 3D (disco com espessura e topo "fofo").
float diskDensity(vec3 p, out vec4 nz, out float r) {
  r = length(p.xz);
  float inner = R_IN - uWarp * 0.3;
  if (r < inner * 0.9 || r > R_OUT) { nz = vec4(0.0); return 0.0; }
  nz = diskNoise(atan(p.z, p.x), r);
  float streak = nz.r, fine = nz.g, turb = nz.b, puff = nz.a;
  float edgeIn = smoothstep(inner * 0.9, inner * 1.3, r);
  float edgeOut = 1.0 - smoothstep(R_OUT * 0.4, R_OUT, r);
  float t = clamp((r - inner) / (R_OUT - inner), 0.0, 1.0);
  // espessura cresce com o raio e varia com o ruído (nuvens que sobem e descem)
  float H = (0.02 + 0.022 * r) * (0.3 + 1.4 * puff);
  float vertical = exp(-2.2 * (p.y * p.y) / (H * H));
  // perto do centro: filamentos; mais longe: aglomerados turbulentos com vazios
  float filaments = pow(streak, 2.2) * (0.3 + 1.4 * fine * fine);
  float clumps = pow(smoothstep(0.35, 0.78, turb), 1.4) * (0.5 + 1.0 * fine);
  float body = mix(filaments * 2.4, clumps * 1.8 + filaments * 0.5, smoothstep(0.05, 0.45, t));
  return edgeIn * edgeOut * vertical * (0.015 + body);
}

// Atravessa a "fatia" do disco em volta do ponto onde o raio cruzou o plano,
// com DISK_SAMPLES amostras (2 no celular, 5 no desktop). Em ângulos rasantes o
// raio passa por muito gás e aparecem as nuvens em relevo da referência.
vec3 diskVolume(vec3 hit, vec3 v, out float alpha) {
  float rh = length(hit.xz);
  alpha = 0.0;
  if (rh < (R_IN - uWarp * 0.3) * 0.85 || rh > R_OUT * 1.02) return vec3(0.0);
  float Hmax = (0.02 + 0.022 * rh) * 1.8;
  float L = min(2.0 * Hmax / max(abs(v.y), 0.03), 2.2);
  float seg = L / float(DISK_SAMPLES);
  // quanto do disco cabe num pixel aqui → nível de mipmap
  float texel = max(2.0 * PI * rh / uDiskSize.x, (R_OUT - DISK_R0) / uDiskSize.y);
  float pxWorld = gPx * length(hit - gCam) / sqrt(max(abs(v.y), 0.04));
  gLod = clamp(log2(pxWorld / texel), 0.0, 7.0);
  vec3 p = hit - v * (L * 0.5 - seg * 0.5);
  vec3 col = vec3(0.0);
  float trans = 1.0;

  // Doppler relativístico (avaliado uma vez por cruzamento)
  float beta = clamp(sqrt(0.5 / rh), 0.0, 0.62);
  vec3 tangent = normalize(vec3(-hit.z, 0.0, hit.x));
  float cosT = dot(tangent, -v);
  float gamma = inversesqrt(1.0 - beta * beta);
  float D = 1.0 / (gamma * (1.0 - beta * cosT));
  float boost = clamp(D * D * D, 0.08, 6.0);

  for (int i = 0; i < DISK_SAMPLES; i++) {
    vec4 nz; float r;
    float dens = diskDensity(p, nz, r);
    if (dens > 0.002) {
      float t = clamp((r - R_IN) / (R_OUT - R_IN), 0.0, 1.0);
      float emis = pow(R_IN / r, 2.3) * 2.7 + 0.05;
      vec3 hot = vec3(1.0, 0.94, 0.86);
      vec3 warm = vec3(1.0, 0.7, 0.45);
      vec3 cold = vec3(0.6, 0.33, 0.18);
      vec3 c = mix(hot, warm, smoothstep(0.0, 0.22, t));
      c = mix(c, cold, smoothstep(0.22, 0.8, t));
      // poeira: o miolo dos aglomerados externos é mais escuro (gás denso na frente da luz)
      c *= mix(1.0, 0.35, smoothstep(0.55, 0.9, nz.b) * smoothstep(0.2, 0.6, t));
      c = mix(c * vec3(1.0, 0.72, 0.52), mix(c, vec3(1.0, 0.97, 0.94), 0.4), smoothstep(0.6, 1.6, D));
      float a = 1.0 - exp(-dens * seg * 5.0);
      // emissão proporcional à densidade: onde não há gás fica escuro (vazios entre as nuvens)
      col += trans * a * c * emis * boost * (0.4 + 1.2 * dens) * (1.0 + uHover * 0.25 + uWarp * 1.6);
      trans *= 1.0 - a;
    }
    p += v * seg;
  }
  alpha = clamp(1.0 - trans, 0.0, 0.97);
  return col;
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
  float pitch = uView.x + uTilt.y * uTiltGain.y;
  float yaw = uView.y + uTilt.x * uTiltGain.x;
  vec3 camPos = D * vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  vec3 fwd = normalize(-camPos);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, right);
  float roll = uView.z + uTilt.x * 0.05;
  vec2 ruv = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * uv;
  vec3 dir = normalize(fwd * uZoom + right * ruv.x + up * ruv.y);

  gCam = camPos;
  gPx = 1.0 / (uRes.y * uZoom);
  gLod = 0.0;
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
      col += (1.0 - alpha) * hazeCol * hz * dt * (0.045 + uWarp * 0.1);
    }

    if (prev.y * pos.y < 0.0) {
      float tt = prev.y / (prev.y - pos.y);
      vec3 hit = mix(prev, pos, tt);
      float a;
      vec3 dc = diskVolume(hit, normalize(vel), a);
      col += (1.0 - alpha) * dc;
      alpha += (1.0 - alpha) * a;
      if (alpha > 0.985) break;
    }
    // saindo e já longe do disco: a curvatura que falta é desprezível
    if (r > R_OUT * 1.3 && dot(pos, vel) > 0.0) break;
  }

  if (!captured && alpha < 0.985) {
    vec3 d = normalize(vel);
    vec3 sk = texture(uSky, d).rgb;
    if (uSkyMix > 0.0) sk = mix(sk, texture(uSky2, d).rgb, uSkyMix);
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
  // R: filamentos longos ao longo da órbita (baixa freq. no ângulo, alta no raio)
  float streak = fbm3(vec3(cs * 1.3, r * 2.6), 6);
  // G: estrias finas
  float fine = fbm3(vec3(cs * 4.0, r * 14.0) + 4.0, 5);
  // B: turbulência com domain warping (aglomerados e vazios, coordenadas no plano do disco)
  vec3 q = vec3(cs * r * 0.55, r * 0.22);
  vec3 w = vec3(fbm3(q + 1.3, 4), fbm3(q + 5.2, 4), fbm3(q + 8.7, 4));
  float turb = fbm3(q * 1.1 + 2.4 * w + 9.0, 6);
  // A: espessura local (topo fofo do disco)
  float puff = fbm3(vec3(cs * r * 1.1, r * 0.5) + 21.0, 5);
  outColor = vec4(streak, fine, turb, puff);
}
`;

// ================================================================ pós-processamento (bloom)
// A cena é desenhada numa textura; as áreas mais claras são reduzidas a 1/4,
// desfocadas (gaussiano separável) e somadas de volta: o brilho "vaza" do disco
// como numa câmera de cinema. Em 1/4 da resolução o custo é pequeno.

export const brightShader = /* glsl */ `#version 300 es
precision mediump float;
uniform sampler2D uSrc;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy * 4.0 * uTexel;
  vec3 c = 0.25 * (texture(uSrc, uv + uTexel * vec2(-1.0, -1.0)).rgb + texture(uSrc, uv + uTexel * vec2(1.0, -1.0)).rgb
                 + texture(uSrc, uv + uTexel * vec2(-1.0, 1.0)).rgb + texture(uSrc, uv + uTexel * vec2(1.0, 1.0)).rgb);
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  outColor = vec4(c * smoothstep(0.55, 1.0, l), 1.0);
}
`;

export const blurShader = /* glsl */ `#version 300 es
precision mediump float;
uniform sampler2D uSrc;
uniform vec2 uRes;
uniform vec2 uDir;
out vec4 outColor;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 d = uDir / uRes;
  vec3 c = texture(uSrc, uv).rgb * 0.227;
  c += (texture(uSrc, uv + d * 1.38).rgb + texture(uSrc, uv - d * 1.38).rgb) * 0.316;
  c += (texture(uSrc, uv + d * 3.23).rgb + texture(uSrc, uv - d * 3.23).rgb) * 0.070;
  outColor = vec4(c, 1.0);
}
`;

// Composição em resolução cheia. A cena (menor) é ampliada com Catmull-Rom
// (bicúbico de 9 leituras usando o filtro linear do hardware): fica nítido e sem
// blocos. O grão de filme é aplicado aqui, por pixel real da tela.
export const compositeShader = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2 uRes;
uniform vec2 uSrcRes;
uniform float uStrength;
uniform float uTime;
out vec4 outColor;

vec3 catmullRom(sampler2D tex, vec2 uv, vec2 texSize) {
  vec2 samplePos = uv * texSize;
  vec2 tc1 = floor(samplePos - 0.5) + 0.5;
  vec2 f = samplePos - tc1;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 off12 = w2 / w12;
  vec2 tc0 = (tc1 - 1.0) / texSize;
  vec2 tc3 = (tc1 + 2.0) / texSize;
  vec2 tc12 = (tc1 + off12) / texSize;
  vec3 r = vec3(0.0);
  r += texture(tex, vec2(tc0.x, tc0.y)).rgb * w0.x * w0.y;
  r += texture(tex, vec2(tc12.x, tc0.y)).rgb * w12.x * w0.y;
  r += texture(tex, vec2(tc3.x, tc0.y)).rgb * w3.x * w0.y;
  r += texture(tex, vec2(tc0.x, tc12.y)).rgb * w0.x * w12.y;
  r += texture(tex, vec2(tc12.x, tc12.y)).rgb * w12.x * w12.y;
  r += texture(tex, vec2(tc3.x, tc12.y)).rgb * w3.x * w12.y;
  r += texture(tex, vec2(tc0.x, tc3.y)).rgb * w0.x * w3.y;
  r += texture(tex, vec2(tc12.x, tc3.y)).rgb * w12.x * w3.y;
  r += texture(tex, vec2(tc3.x, tc3.y)).rgb * w3.x * w3.y;
  return max(r, 0.0);
}

float hash(vec2 p) { p = fract(p * vec2(443.8975, 397.2973)); p += dot(p, p.yx + 19.19); return fract(p.x * p.y); }

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 c = catmullRom(uScene, uv, uSrcRes);
  vec3 b = texture(uBloom, uv).rgb;
  c += b * uStrength * vec3(1.0, 0.9, 0.78);
  c = 1.0 - (1.0 - c) * (1.0 - b * uStrength * 0.25);   // screen suave nas altas
  c += (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 113.0) - 0.5) * 0.016;   // grão fino
  outColor = vec4(c, 1.0);
}
`;
