// Shaders do buraco negro.
// Técnica: ray marching de fótons num campo de Schwarzschild aproximado
// (aceleração = -1.5 * h² * r / |r|^5, com raio de Schwarzschild = 1).
// O raio pode cruzar o plano do disco de acreção várias vezes (por isso a
// "auréola" de cima/baixo) e, se escapar, amostra fundo estelar + o título,
// que fica num plano atrás do buraco e por isso aparece lenteado.

export const vertexShader = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const fragmentShader = (steps) => /* glsl */ `#version 300 es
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
uniform float uTitleY;    // altura do título no plano (mundo)
uniform float uTitleW;    // largura do plano do título (mundo)

out vec4 outColor;

#define STEPS ${steps}
#define PI 3.14159265

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

// campo de estrelas procedural por direção
vec3 stars(vec3 d) {
  vec2 sph = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));
  vec3 col = vec3(0.0);
  for (int l = 0; l < 3; l++) {
    float sc = 60.0 + float(l) * 70.0;
    vec2 g = sph * sc;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float h = hash21(id + float(l) * 17.0);
    if (h > 0.92) {
      vec2 o = vec2(hash21(id + 3.1), hash21(id + 7.7)) - 0.5;
      float dd = length(f - o * 0.7);
      float tw = 0.7 + 0.3 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
      float b = smoothstep(0.09, 0.0, dd) * (h - 0.92) * 14.0 * tw;
      vec3 tint = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.85, 0.7), hash21(id + 1.3));
      col += tint * b;
    }
  }
  // nebulosa tênue
  float n = fbm(sph * 2.2 + vec2(0.0, uTime * 0.005));
  float n2 = fbm(sph * 4.0 - 3.0);
  col += vec3(0.16, 0.06, 0.22) * pow(n, 3.0) * 1.2 + vec3(0.02, 0.05, 0.12) * pow(n2, 2.0);
  return col;
}

vec3 diskColor(vec3 p, vec3 rayDir, out float alpha) {
  float r = length(p.xz);
  float inner = 2.6 - uWarp * 0.4;
  float outer = 9.5;
  if (r < inner * 0.85 || r > outer) { alpha = 0.0; return vec3(0.0); }

  float ang = atan(p.z, p.x);
  float spin = uTime * (0.9 + uHover * 0.8 + uWarp * 3.0);
  float a2 = ang + spin * 2.4 / pow(r, 1.5);       // rotação diferencial (Kepler)
  vec2 q = vec2(cos(a2), sin(a2)) * r;
  float turb = fbm(q * 0.9) * 0.6 + fbm(vec2(r * 3.2, a2 * 2.0)) * 0.6;

  float edgeIn = smoothstep(inner * 0.85, inner * 1.15, r);
  float edgeOut = 1.0 - smoothstep(outer * 0.55, outer, r);
  float density = edgeIn * edgeOut * (0.35 + turb);

  float t = clamp((r - inner) / (outer - inner), 0.0, 1.0); // 0 = quente
  vec3 hot  = vec3(1.0, 0.93, 0.82);
  vec3 mid  = vec3(1.0, 0.52, 0.2);
  vec3 cold = vec3(0.45, 0.08, 0.04);
  vec3 c = mix(hot, mid, smoothstep(0.0, 0.35, t));
  c = mix(c, cold, smoothstep(0.35, 1.0, t));

  // Doppler relativístico (lado que vem em nossa direção fica mais brilhante)
  vec3 tangent = normalize(vec3(-p.z, 0.0, p.x));
  float beam = 1.0 + 0.65 * dot(tangent, -rayDir);
  beam = pow(max(beam, 0.05), 3.0);

  float intensity = density * beam * (2.4 / (0.4 + t * 2.5)) * (1.0 + uHover * 0.35 + uWarp * 1.4);
  alpha = clamp(density * 0.95, 0.0, 1.0);
  return c * intensity;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  uv -= uOffset;

  // câmera em órbita, inclinada pelo mouse/giroscópio
  float D = 20.0;
  float pitch = 0.11 + uTilt.y * 0.10;
  float yaw = uTilt.x * 0.30;
  vec3 camPos = D * vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  vec3 fwd = normalize(-camPos);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, right);
  // pequeno "roll" para dar sensação de inclinação do aparelho
  float roll = uTilt.x * 0.06;
  vec2 ruv = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * uv;
  vec3 dir = normalize(fwd * uZoom + right * ruv.x + up * ruv.y);

  vec3 pos = camPos;
  vec3 vel = dir;
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);
  float mass = 1.0 + uWarp * 0.9;

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  bool captured = false;

  for (int i = 0; i < STEPS; i++) {
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    if (r < 1.0 * mass) { captured = true; break; }
    float dt = clamp(0.09 * r, 0.035, 1.6);
    vec3 acc = -1.5 * mass * h2 * pos / pow(r2, 2.5);
    vec3 prev = pos;
    vel += acc * dt;
    pos += vel * dt;

    if (prev.y * pos.y < 0.0) {
      float tt = prev.y / (prev.y - pos.y);
      vec3 hit = mix(prev, pos, tt);
      float a;
      vec3 dc = diskColor(hit, normalize(vel), a);
      col += (1.0 - alpha) * dc * a;
      alpha += (1.0 - alpha) * a;
      if (alpha > 0.98) break;
    }
    if (r > 34.0 && dot(pos, vel) > 0.0) break;
  }

  if (!captured && alpha < 0.98) {
    vec3 d = normalize(vel);
    vec3 bg = stars(d);
    // plano do título atrás do buraco (z = +16)
    if (d.z > 0.0) {
      // longe do buraco o raio já é reto: extrapola (para frente ou para trás) até o plano
      float t = (16.0 - pos.z) / d.z;
      {
        vec3 hp = pos + d * t;
        float W = uTitleW;
        vec2 tuv = vec2(hp.x / W + 0.5, (hp.y - uTitleY) * uTitleAspect / W + 0.5);
        if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
          vec4 tx = texture(uTitle, vec2(tuv.x, 1.0 - tuv.y));
          bg = mix(bg, vec3(0.93, 0.87, 0.82), tx.a * uTitleAlpha);
        }
      }
    }
    col += (1.0 - alpha) * bg;
  }

  // brilho suave em volta da sombra (photon ring)
  // tonemapping + vinheta + grão
  col = 1.0 - exp(-col * 1.25);
  vec2 sv = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - dot(sv, sv) * 0.9;
  col += (hash21(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.025;
  outColor = vec4(col, 1.0);
}
`;
