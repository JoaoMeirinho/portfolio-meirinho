"""Panorama equiretangular (EXR linear do sky.py) → 6 faces de cubemap em WebP.

As faces seguem a convenção do WebGL (+X, -X, +Y, -Y, +Z, -Z) e a mesma fórmula
de direção do skyBakeShader, então entram no lugar do céu procedural sem mexer
no shader. Codificação igual à do céu procedural: sqrt(cor / 4) em 8 bits
(mais precisão nas partes escuras, onde fica quase tudo).

A galáxia é renderizada no plano XY do Blender; aqui ela é girada para o plano
e a direção do centro que queremos no site (GAL_N, GAL_C, em coordenadas GL).

Uso:  python tools/blender/cubemap.py sky.exr public/tex/sky 2048 1024 --exposure 1.0
      (gera sky-2048-px.webp ... e sky-1024-*.webp)
"""
import argparse
import sys

import bpy
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('exr')
ap.add_argument('prefix')
ap.add_argument('sizes', type=int, nargs='+')
ap.add_argument('--exposure', type=float, default=1.0)
ap.add_argument('--black', type=float, default=0.0, help='ponto preto linear (tira o véu do gás longe do plano)')
ap.add_argument('--stars', type=float, default=1.0, help='ganho só das estrelas (separadas do gás)')
ap.add_argument('--quality', type=int, default=90)
ap.add_argument('--preview', default=None, help='PNG equiretangular com tonemap, para conferir')
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

im = bpy.data.images.load(args.exr)
W, H = im.size
pano = np.empty(W * H * 4, np.float32)
im.pixels.foreach_get(pano)
pano = pano.reshape(H, W, 4)[::-1, :, :3]                   # linha 0 = topo
# separa estrelas (pontos) do gás (suave): gás = mínimo em blocos de 8 px, suavizado
def soft_bg(img, k=8):
    h, w = img.shape[0] // k * k, img.shape[1] // k * k
    m = img[:h, :w].reshape(h // k, k, w // k, k, 3).min((1, 3))
    m = np.asarray(Image.fromarray(m.astype(np.float32).transpose(2, 0, 1).reshape(-1, m.shape[1]), 'F')
                   .resize((w, 3 * h), Image.BILINEAR)).reshape(3, h, w).transpose(1, 2, 0)
    out = np.empty_like(img); out[:] = img.mean((0, 1))
    out[:h, :w] = m
    return np.minimum(out, img)


gas = soft_bg(pano)
stars = pano - gas
# o ruído de amostragem do volume também fica no resíduo: corta abaixo de ~4 desvios
# (desvio estimado pela mediana dos desvios absolutos, robusto às estrelas)
sig = 1.4826 * np.median(np.abs(stars[::5, ::5] - np.median(stars[::5, ::5], (0, 1))), (0, 1))
noise_part = np.minimum(stars, 4 * sig)
stars = stars - noise_part
gas = gas + noise_part
# ponto preto suave no gás (joelho quadrático em volta de --black): tira o véu longe do plano
if args.black > 0:
    b = args.black
    gas = np.where(gas > 2 * b, gas - b, gas * gas / (4 * b))
pano = gas + stars * args.stars
pano *= args.exposure

if args.preview:
    t = pano / (1 + pano)
    Image.fromarray((np.sqrt(np.clip(t * 3, 0, 1)) * 255).astype(np.uint8)).save(args.preview)

# orientação da galáxia no site (GL: y para cima, a câmera olha para +z)
GAL_N = np.array([0.55, -0.75, 0.2])            # normal do plano: faixa sobe da esquerda para a direita
GAL_N /= np.linalg.norm(GAL_N)
c = np.array([0.05, 0.24, 1.0])                 # centro (bojo) logo acima do buraco, dentro do quadro
c -= GAL_N * c.dot(GAL_N)
GAL_C = c / np.linalg.norm(c)
GAL_Y = np.cross(GAL_N, GAL_C)
R = np.stack([GAL_C, GAL_Y, GAL_N])             # GL → galáxia (x=centro, z=normal)


def face_dirs(f, n):
    s = (np.arange(n) + 0.5) / n * 2 - 1
    tc, sc = np.meshgrid(s, s, indexing='ij')    # linha = t (y do gl_FragCoord), coluna = s
    one = np.ones_like(sc)
    d = {
        0: (one, -tc, -sc), 1: (-one, -tc, sc), 2: (sc, one, tc),
        3: (sc, -one, -tc), 4: (sc, -tc, one), 5: (-sc, -tc, -one),
    }[f]
    d = np.stack(d, -1)
    return d / np.linalg.norm(d, axis=-1, keepdims=True)


def sample(d):
    g = d @ R.T
    u = 0.5 - np.arctan2(g[..., 1], g[..., 0]) / (2 * np.pi)
    v = 0.5 - np.arcsin(np.clip(g[..., 2], -1, 1)) / np.pi
    x = u * W - 0.5
    y = np.clip(v * H - 0.5, 0, H - 1.001)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int)
    fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    x0 %= W; x1 = (x0 + 1) % W; y1 = y0 + 1
    return ((pano[y0, x0] * (1 - fx) + pano[y0, x1] * fx) * (1 - fy)
            + (pano[y1, x0] * (1 - fx) + pano[y1, x1] * fx) * fy)


NAMES = ['px', 'nx', 'py', 'ny', 'pz', 'nz']
for size in args.sizes:
    ss = 2 if size * 4 <= W else 1                # supersample quando o panorama sobra
    total = 0
    for f in range(6):
        col = sample(face_dirs(f, size * ss))
        if ss > 1:
            col = col.reshape(size, ss, size, ss, 3).mean((1, 3))
        enc = np.sqrt(np.clip(col / 4.0, 0, 1))
        # gl_FragCoord.y = 0 é a primeira linha enviada ao texImage2D (sem flip)
        img = Image.fromarray((enc * 255 + 0.5).astype(np.uint8))
        path = f'{args.prefix}-{size}-{NAMES[f]}.webp'
        img.save(path, 'WEBP', quality=args.quality, method=6)
        total += len(open(path, 'rb').read())
    print(f'{size}: {total / 1024:.0f} KB')
