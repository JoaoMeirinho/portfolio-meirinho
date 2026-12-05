"""Textura do gás do disco renderizada no Blender (Cycles), sem interface.

Mesma organização da textura procedural do site (diskBakeShader), para entrar
no lugar dela sem mudar o shader principal: textura polar, x = ângulo (contínuo
na emenda), y = raio de DISK_R0 a R_OUT.
  R  filamentos longos ao longo da órbita
  G  estrias finas
  B  turbulência com domain warping (aglomerados e vazios)
  A  espessura local (topo "fofo")

Ganho em relação ao procedural: o ruído de gradiente do Blender (Perlin com até
16 oitavas, distorção e deformação vetorial) é bem mais orgânico que o ruído de
valor barato que o celular aguenta calcular, e cada pixel recebe 16 amostras
(sem serrilhado nas oitavas altas).

Cada canal sai em um WebP em tons de cinza separado: WebP com perda guarda cor
em 4:2:0, o que borraria canais independentes; em cinza só a luminância conta,
em resolução cheia. O histograma de cada canal é igualado ao do procedural,
assim os limiares do shader (smoothstep) continuam valendo.

Uso:  python tools/blender/disk.py --out public/tex/disk --sizes 4096 2048
"""
import argparse
import math
import sys

import bpy
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--out', default='disk')
ap.add_argument('--sizes', type=int, nargs='+', default=[4096, 2048])
ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--quality', type=int, default=88)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

R_IN, R_OUT = 2.6, 17.0
R0 = R_IN * 0.8
W = max(args.sizes)
H = W // 4

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = args.samples
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 0
scene.cycles.filter_width = 1.0
scene.render.resolution_x = W
scene.render.resolution_y = H
scene.view_settings.view_transform = 'Standard'
scene.display_settings.display_device = 'sRGB'
scene.render.image_settings.file_format = 'OPEN_EXR'
scene.render.image_settings.color_depth = '32'
scene.world = bpy.data.worlds.new('w')

# plano 1×(1/4) visto por câmera ortográfica; a malha passa um pouco da borda do
# quadro (sem pixels de fundo nas bordas) e a coordenada "Object" + 0,5 = (u, v)
bpy.ops.mesh.primitive_plane_add(size=1.2)
plane = bpy.context.active_object
plane.scale = (1.0, 0.25, 1.0)
cam_data = bpy.data.cameras.new('cam')
cam_data.type = 'ORTHO'
cam_data.ortho_scale = 1.0
cam = bpy.data.objects.new('cam', cam_data)
cam.location = (0, 0, 2)
scene.collection.objects.link(cam)
scene.camera = cam

mat = bpy.data.materials.new('disco')
plane.data.materials.append(mat)
t = mat.node_tree
nodes, links = t.nodes, t.links
nodes.clear()
out = nodes.new('ShaderNodeOutputMaterial')


def math_(op, a, b=None):
    m = nodes.new('ShaderNodeMath'); m.operation = op
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            m.inputs[i].default_value = v
        else:
            links.new(v, m.inputs[i])
    return m.outputs[0]


def combine(x, y, z):
    c = nodes.new('ShaderNodeCombineXYZ')
    for i, v in enumerate((x, y, z)):
        if isinstance(v, (int, float)):
            c.inputs[i].default_value = v
        else:
            links.new(v, c.inputs[i])
    return c.outputs[0]


def vadd(a, b):
    m = nodes.new('ShaderNodeVectorMath'); m.operation = 'ADD'
    for i, v in enumerate((a, b)):
        if isinstance(v, tuple):
            m.inputs[i].default_value = v
        else:
            links.new(v, m.inputs[i])
    return m.outputs['Vector']


def vscale(a, s):
    m = nodes.new('ShaderNodeVectorMath'); m.operation = 'SCALE'
    links.new(a, m.inputs[0]); m.inputs['Scale'].default_value = s
    return m.outputs['Vector']


def noise(vec, detail, rough=0.5, distort=0.0, lacun=2.0, out='Fac'):
    n = nodes.new('ShaderNodeTexNoise')
    n.noise_dimensions = '3D'
    n.inputs['Scale'].default_value = 1.0
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    n.inputs['Lacunarity'].default_value = lacun
    n.inputs['Distortion'].default_value = distort
    links.new(vec, n.inputs['Vector'])
    return n.outputs[out]


tc = nodes.new('ShaderNodeTexCoord')
sep = nodes.new('ShaderNodeSeparateXYZ')
links.new(vadd(tc.outputs['Object'], (0.5, 0.5, 0.0)), sep.inputs[0])
a = math_('MULTIPLY', sep.outputs[0], 2 * math.pi)
r = math_('ADD', math_('MULTIPLY', sep.outputs[1], R_OUT - R0), R0)
ca, sa = math_('COSINE', a), math_('SINE', a)

# R: filamentos (baixa frequência no ângulo, alta no raio), com leve distorção
streak = noise(combine(math_('MULTIPLY', ca, 1.3), math_('MULTIPLY', sa, 1.3), math_('MULTIPLY', r, 2.6)),
               detail=11, rough=0.55, distort=0.25)
# G: estrias finas
fine = noise(vadd(combine(math_('MULTIPLY', ca, 4.0), math_('MULTIPLY', sa, 4.0), math_('MULTIPLY', r, 14.0)), (4.0, 4.0, 4.0)),
             detail=9, rough=0.55, distort=0.15)
# B: turbulência — deformação vetorial em duas etapas (domain warping)
q = combine(math_('MULTIPLY', math_('MULTIPLY', ca, r), 0.55), math_('MULTIPLY', math_('MULTIPLY', sa, r), 0.55), math_('MULTIPLY', r, 0.22))
w1 = noise(vadd(q, (1.3, 5.2, 8.7)), detail=5, rough=0.5, out='Color')
w2 = noise(vadd(vadd(q, vscale(w1, 1.6)), (3.1, 0.4, 6.6)), detail=5, rough=0.5, out='Color')
turb = noise(vadd(vadd(vscale(q, 1.1), vscale(w2, 2.4)), (9.0, 9.0, 9.0)), detail=12, rough=0.58, distort=0.3)
# A: espessura local
qa = combine(math_('MULTIPLY', math_('MULTIPLY', ca, r), 1.1), math_('MULTIPLY', math_('MULTIPLY', sa, r), 1.1), math_('MULTIPLY', r, 0.5))
puff = noise(vadd(qa, (21.0, 21.0, 21.0)), detail=7, rough=0.55)

em = nodes.new('ShaderNodeEmission')
em.inputs['Strength'].default_value = 1.0
links.new(em.outputs[0], out.inputs['Surface'])


def render(channels, path):
    cc = nodes.new('ShaderNodeCombineColor')
    for i, ch in enumerate(channels):
        links.new(ch, cc.inputs[i])
    links.new(cc.outputs[0], em.inputs['Color'])
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path)
    px = np.empty(W * H * 4, np.float32)
    im.pixels.foreach_get(px)
    return px.reshape(H, W, 4)[::-1, :, :3]


rgb = render((streak, fine, turb), '/tmp/disk_rgb.exr')
aaa = render((puff, puff, puff), '/tmp/disk_a.exr')
# imagem do Blender: linha 0 (depois do flip) = topo = v alto. A textura do site
# tem y = 0 no raio menor e é enviada sem flip (primeira linha = y 0): inverte.
data = np.concatenate([rgb, aaa[..., :1]], -1)[::-1]


# ---------------------------------------------- histograma do procedural
# Porta em numpy do fbm3 de ruído de valor do diskBakeShader (amostra pequena),
# só para obter a distribuição de cada canal.
def hash13(p):
    p = (p * 0.1031) % 1.0
    p = p + (p * (p[..., ::-1] + 31.32)).sum(-1, keepdims=True)
    return ((p[..., 0] + p[..., 1]) * p[..., 2]) % 1.0


def noise3(p):
    i = np.floor(p); f = p - i
    u = f * f * (3 - 2 * f)
    def h(o): return hash13(i + np.array(o, np.float64))
    x00 = h((0, 0, 0)) + (h((1, 0, 0)) - h((0, 0, 0))) * u[..., 0]
    x10 = h((0, 1, 0)) + (h((1, 1, 0)) - h((0, 1, 0))) * u[..., 0]
    x01 = h((0, 0, 1)) + (h((1, 0, 1)) - h((0, 0, 1))) * u[..., 0]
    x11 = h((0, 1, 1)) + (h((1, 1, 1)) - h((0, 1, 1))) * u[..., 0]
    y0 = x00 + (x10 - x00) * u[..., 1]
    y1 = x01 + (x11 - x01) * u[..., 1]
    return y0 + (y1 - y0) * u[..., 2]


def fbm3(p, oct):
    v, amp = 0.0, 0.5
    for _ in range(oct):
        v = v + amp * noise3(p)
        p = p * 2.02 + np.array([5.1, 1.7, 9.3])
        amp *= 0.5
    return v


sw, sh = 512, 128
st = np.stack(np.meshgrid((np.arange(sw) + 0.5) / sw, (np.arange(sh) + 0.5) / sh), -1)
aa = st[..., 0] * 2 * np.pi
rr = R0 + st[..., 1] * (R_OUT - R0)
cs = np.stack([np.cos(aa), np.sin(aa)], -1)
V = lambda x, y, z: np.stack([x, y, z], -1)
ref = [
    fbm3(V(cs[..., 0] * 1.3, cs[..., 1] * 1.3, rr * 2.6), 6),
    fbm3(V(cs[..., 0] * 4, cs[..., 1] * 4, rr * 14) + 4.0, 5),
]
qq = V(cs[..., 0] * rr * 0.55, cs[..., 1] * rr * 0.55, rr * 0.22)
ww = V(fbm3(qq + 1.3, 4), fbm3(qq + 5.2, 4), fbm3(qq + 8.7, 4))
ref.append(fbm3(qq * 1.1 + 2.4 * ww + 9.0, 6))
ref.append(fbm3(V(cs[..., 0] * rr * 1.1, cs[..., 1] * rr * 1.1, rr * 0.5) + 21.0, 5))


def match(src, refv):
    """Iguala o histograma de src ao de refv (por quantis)."""
    qs = np.linspace(0, 100, 257)
    s_q = np.percentile(src[::7, ::7], qs)
    r_q = np.percentile(refv, qs)
    return np.interp(src, s_q, r_q)


for c in range(4):
    print('canal', 'RGBA'[c], 'blender', np.percentile(data[..., c], [5, 50, 95]).round(3),
          'procedural', np.percentile(ref[c], [5, 50, 95]).round(3))
    data[..., c] = match(data[..., c], ref[c])

for size in sorted(args.sizes, reverse=True):
    total = 0
    for c, name in enumerate(['streak', 'fine', 'turb', 'puff']):
        img = Image.fromarray(np.clip(data[..., c] * 255 + 0.5, 0, 255).astype(np.uint8), 'L')
        w, h = size, size // 4
        if name == 'puff':                       # baixa frequência: meia resolução basta
            w, h = w // 2, h // 2
        if (w, h) != img.size:
            img = img.resize((w, h), Image.LANCZOS)
        path = f'{args.out}-{size}-{name}.webp'
        img.save(path, 'WEBP', quality=args.quality, method=6)
        total += len(open(path, 'rb').read())
    print(f'{size}: {total / 1024:.0f} KB')
