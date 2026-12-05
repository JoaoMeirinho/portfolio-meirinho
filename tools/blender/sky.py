"""Céu 360° renderizado no Blender (Cycles), sem interface.

Cena: a câmera fica DENTRO de uma galáxia de disco, fora do centro, como o Sol
na Via Láctea. O que o Cycles faz melhor que o shader em tempo real:
  - gás emissivo volumétrico (a faixa leitosa) e um bojo quente no centro;
  - poeira que ABSORVE luz de verdade: as faixas escuras ficam na frente do
    brilho e apagam as estrelas que estão atrás delas;
  - ~240 mil estrelas como pontos 3D: o brilho cai com a distância e com a
    poeira no caminho, então a distribuição sai natural.

Saída: panorama equiretangular em EXR linear (o tools/blender/cubemap.py
converte em faces de cubemap para o site).

Uso:  python tools/blender/sky.py --out sky.exr --width 8192 --samples 64
(precisa do módulo bpy: `pip install bpy`, Python 3.13)
"""
import argparse
import math
import sys

import bpy
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('--out', default='sky.exr')
ap.add_argument('--width', type=int, default=4096)
ap.add_argument('--samples', type=int, default=32)
ap.add_argument('--stars', type=int, default=240000)
ap.add_argument('--markers', action='store_true', help='esferas em +X/+Y/+Z para calibrar')
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = args.samples
scene.cycles.use_denoising = False          # denoiser borraria as estrelas
scene.cycles.max_bounces = 0                # só emissão + absorção: sem luz rebatida
scene.cycles.volume_bounces = 0
scene.render.resolution_x = args.width
scene.render.resolution_y = args.width // 2
scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'OPEN_EXR'
scene.render.image_settings.color_depth = '32'
scene.render.image_settings.exr_codec = 'ZIP'

world = bpy.data.worlds.new('w')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
scene.world = world

# câmera panorâmica na origem, olhando para +X, Z para cima
cam_data = bpy.data.cameras.new('cam')
cam_data.type = 'PANO'
cam_data.panorama_type = 'EQUIRECTANGULAR'
cam = bpy.data.objects.new('cam', cam_data)
cam.rotation_euler = (math.pi / 2, 0, -math.pi / 2)
scene.collection.objects.link(cam)
scene.camera = cam

C = np.array([30.0, 0.0, 0.0])   # centro da galáxia (a câmera está a 30 unidades dele)


# ------------------------------------------------------------------ nós
class N:
    """Atalhos para montar árvores de nós com pouca cerimônia."""
    def __init__(self, tree):
        self.t = tree
        self.n = tree.nodes
        self.l = tree.links

    def node(self, kind, **props):
        nd = self.n.new(kind)
        for k, v in props.items():
            setattr(nd, k, v)
        return nd

    def link(self, a, b):
        self.l.new(a, b)

    def math(self, op, a, b=None, clamp=False):
        m = self.node('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                m.inputs[i].default_value = v
            else:
                self.link(v, m.inputs[i])
        return m.outputs[0]

    def vmath(self, op, a, b=None):
        m = self.node('ShaderNodeVectorMath', operation=op)
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (tuple, list)):
                m.inputs[i].default_value = v
            else:
                self.link(v, m.inputs[i])
        return m.outputs['Value'] if op in ('LENGTH', 'DOT_PRODUCT', 'DISTANCE') else m.outputs['Vector']

    def noise(self, vec, scale, detail=8, rough=0.55, distort=0.0, lacun=2.0):
        nd = self.node('ShaderNodeTexNoise')
        nd.noise_dimensions = '3D'
        nd.inputs['Scale'].default_value = scale
        nd.inputs['Detail'].default_value = detail
        nd.inputs['Roughness'].default_value = rough
        nd.inputs['Lacunarity'].default_value = lacun
        nd.inputs['Distortion'].default_value = distort
        self.link(vec, nd.inputs['Vector'])
        return nd.outputs['Fac']

    def ramp(self, fac, stops):
        """stops: [(pos, valor)] em escala de cinza → saída float."""
        nd = self.node('ShaderNodeMapRange', clamp=True)
        self.link(fac, nd.inputs['Value'])
        (a, va), (b, vb) = stops
        nd.inputs['From Min'].default_value = a
        nd.inputs['From Max'].default_value = b
        nd.inputs['To Min'].default_value = va
        nd.inputs['To Max'].default_value = vb
        nd.interpolation_type = 'SMOOTHSTEP'
        return nd.outputs['Result']


def galaxy_material():
    mat = bpy.data.materials.new('galaxia')
    mat.use_nodes = True
    t = mat.node_tree
    t.nodes.clear()
    g = N(t)
    out = g.node('ShaderNodeOutputMaterial')
    pos = g.node('ShaderNodeNewGeometry').outputs['Position']
    sep = g.node('ShaderNodeSeparateXYZ')
    g.link(pos, sep.inputs[0])
    rel = g.vmath('SUBTRACT', pos, tuple(C))
    sepr = g.node('ShaderNodeSeparateXYZ')
    g.link(rel, sepr.inputs[0])
    rc = g.math('SQRT', g.math('ADD', g.math('MULTIPLY', sepr.outputs[0], sepr.outputs[0]),
                                   g.math('MULTIPLY', sepr.outputs[1], sepr.outputs[1])))
    az = g.math('ABSOLUTE', sep.outputs[2])

    # disco: exponencial no raio e na altura, a espessura cresce para fora
    h_disk = g.math('ADD', 0.55, g.math('MULTIPLY', rc, 0.02))
    disk = g.math('MULTIPLY', g.math('EXPONENT', g.math('MULTIPLY', rc, -1 / 16.0)),
                  g.math('EXPONENT', g.math('MULTIPLY', g.math('DIVIDE', az, h_disk), -1.0)))
    # braços/nuvens: ruído grande deformado + detalhe
    big = g.noise(pos, 0.07, detail=4, rough=0.5, distort=0.6)
    mid = g.noise(pos, 0.35, detail=10, rough=0.62, distort=0.25)
    clump = g.math('MULTIPLY', g.ramp(big, [(0.38, 0.12), (0.72, 1.8)]), g.ramp(mid, [(0.32, 0.2), (0.78, 1.7)]))
    emis_disk = g.math('MULTIPLY', disk, clump)

    # bojo: elipsoide achatado em volta do centro
    scl = g.vmath('MULTIPLY', rel, (1.0, 1.0, 2.2))
    rb = g.vmath('LENGTH', scl)
    bulge = g.math('MULTIPLY', g.math('EXPONENT', g.math('MULTIPLY', g.math('POWER', rb, 0.8), -0.75)), 5.0)

    # poeira: mais fina que o brilho, em filamentos de alto contraste
    h_dust = g.math('ADD', 0.35, g.math('MULTIPLY', rc, 0.012))
    dust_env = g.math('MULTIPLY', g.math('EXPONENT', g.math('MULTIPLY', rc, -1 / 22.0)),
                      g.math('EXPONENT', g.math('MULTIPLY', g.math('DIVIDE', az, h_dust), -1.0)))
    d1 = g.noise(pos, 0.12, detail=6, rough=0.6, distort=0.9)
    d2 = g.noise(pos, 0.9, detail=10, rough=0.65, distort=0.4)
    dust_pat = g.math('MULTIPLY', g.ramp(d1, [(0.42, 0.0), (0.66, 1.0)]), g.ramp(d2, [(0.25, 0.25), (0.75, 1.3)]))
    dust = g.math('MULTIPLY', g.math('MULTIPLY', dust_env, dust_pat), 9.0)

    # cor: disco branco-azulado frio, bojo âmbar; nebulosas rosadas (H-alfa) esparsas
    hii = g.ramp(g.noise(pos, 0.5, detail=6, rough=0.6, distort=1.2), [(0.62, 0.0), (0.8, 1.0)])
    col_disk = g.node('ShaderNodeMix', data_type='RGBA')
    col_disk.inputs['A'].default_value = (0.62, 0.68, 0.9, 1)
    col_disk.inputs['B'].default_value = (1.0, 0.36, 0.42, 1)
    g.link(g.math('MULTIPLY', hii, g.math('EXPONENT', g.math('MULTIPLY', az, -2.0))), col_disk.inputs['Factor'])

    w_b = g.math('DIVIDE', bulge, g.math('ADD', g.math('ADD', bulge, emis_disk), 1e-4))
    col = g.node('ShaderNodeMix', data_type='RGBA')
    g.link(w_b, col.inputs['Factor'])
    g.link(col_disk.outputs['Result'], col.inputs['A'])
    col.inputs['B'].default_value = (1.0, 0.72, 0.42, 1)

    vol = g.node('ShaderNodeVolumePrincipled')
    vol.inputs['Color'].default_value = (0.0, 0.0, 0.0, 1)            # sem espalhamento
    vol.inputs['Absorption Color'].default_value = (0.0, 0.0, 0.0, 1)  # poeira quase neutra
    g.link(dust, vol.inputs['Density'])
    g.link(g.math('MULTIPLY', g.math('ADD', emis_disk, bulge), 0.1), vol.inputs['Emission Strength'])
    g.link(col.outputs['Result'], vol.inputs['Emission Color'])
    g.link(vol.outputs[0], out.inputs['Volume'])
    return mat


def galaxy_volume():
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=95, depth=24, location=tuple(C))
    ob = bpy.context.active_object
    ob.data.materials.append(galaxy_material())
    ob.visible_shadow = False
    return ob


# ------------------------------------------------------------------ estrelas
def stars(n):
    n_disk = int(n * 0.7)
    n_far = n - n_disk
    # disco: raio exponencial em volta do centro, altura exponencial
    rr = rng.gamma(2.0, 9.0, n_disk)
    th = rng.uniform(0, 2 * np.pi, n_disk)
    z = rng.laplace(0, 0.9 + 0.025 * rr, n_disk)
    pd = np.stack([C[0] + rr * np.cos(th), C[1] + rr * np.sin(th), z], 1)
    # vizinhança próxima: estrelas brilhantes espalhadas em todas as direções
    nn = int(n * 0.04)
    v = rng.normal(size=(nn, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True)
    pn = v * rng.uniform(2.5, 12, (nn, 1)) ** 1.0
    # fundo distante e isotrópico (fora do volume da galáxia)
    v = rng.normal(size=(n_far, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True)
    pf = v * rng.uniform(140, 200, (n_far, 1))
    p = np.concatenate([pd, pn, pf])
    d = np.linalg.norm(p, axis=1)
    keep = d > 2.0
    p, d = p[keep], d[keep]
    m = len(p)
    # função de luminosidade: lei de potência (muitas fracas, poucas fortes)
    lum = (rng.pareto(1.35, m) + 1.0) ** 1.0
    lum[len(pd):len(pd) + nn] *= 0.25
    lum[-n_far:] *= 220.0                          # longe, mas são muitas e brilham
    # brilho aparente normalizado: o percentil 99,5 vira ~2 (em unidades de pixel
    # no tamanho final), multiplicado pelo ângulo sólido de um pixel a 8192 px
    flux = lum / (d * d)
    flux = np.clip(flux / np.percentile(flux, 99.5) * 2.0, 0, 12.0)
    bright = flux * (2 * np.pi / 8192) ** 2
    # temperatura → cor (anãs vermelhas comuns, azuis raras e fortes)
    t = rng.random(m)
    tint = np.where(t[:, None] < 0.12, [0.66, 0.76, 1.0],
           np.where(t[:, None] < 0.55, [1.0, 0.97, 0.93],
           np.where(t[:, None] < 0.85, [1.0, 0.84, 0.64], [1.0, 0.66, 0.46])))
    k = 4.5e-4                                     # tamanho angular ~0,6 px a 8192 de largura
    radius = k * d
    strength = bright / (np.pi * k * k)

    mesh = bpy.data.meshes.new('estrelas')
    mesh.vertices.add(m)
    mesh.vertices.foreach_set('co', p.astype(np.float32).ravel())
    a_r = mesh.attributes.new('raio', 'FLOAT', 'POINT')
    a_r.data.foreach_set('value', radius.astype(np.float32))
    a_c = mesh.attributes.new('emis', 'FLOAT_COLOR', 'POINT')
    rgba = np.concatenate([tint * strength[:, None], np.ones((m, 1))], 1)
    a_c.data.foreach_set('color', rgba.astype(np.float32).ravel())
    ob = bpy.data.objects.new('estrelas', mesh)
    scene.collection.objects.link(ob)

    # material: emissão lida do atributo
    mat = bpy.data.materials.new('estrela')
    mat.use_nodes = True
    t_ = mat.node_tree
    t_.nodes.clear()
    attr = t_.nodes.new('ShaderNodeAttribute'); attr.attribute_name = 'emis'
    em = t_.nodes.new('ShaderNodeEmission')
    o = t_.nodes.new('ShaderNodeOutputMaterial')
    t_.links.new(attr.outputs['Color'], em.inputs['Color'])
    em.inputs['Strength'].default_value = 1.0
    t_.links.new(em.outputs[0], o.inputs['Surface'])

    # geometry nodes: vértices → pontos (raio do atributo) + material
    gn = bpy.data.node_groups.new('pontos', 'GeometryNodeTree')
    gn.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    gn.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    gi = gn.nodes.new('NodeGroupInput'); go = gn.nodes.new('NodeGroupOutput')
    m2p = gn.nodes.new('GeometryNodeMeshToPoints')
    rd = gn.nodes.new('GeometryNodeInputNamedAttribute'); rd.data_type = 'FLOAT'
    rd.inputs['Name'].default_value = 'raio'
    sm = gn.nodes.new('GeometryNodeSetMaterial'); sm.inputs['Material'].default_value = mat
    gn.links.new(gi.outputs[0], m2p.inputs['Mesh'])
    gn.links.new(rd.outputs['Attribute'], m2p.inputs['Radius'])
    gn.links.new(m2p.outputs[0], sm.inputs['Geometry'])
    gn.links.new(sm.outputs[0], go.inputs[0])
    mod = ob.modifiers.new('pontos', 'NODES'); mod.node_group = gn
    ob.visible_shadow = False
    return ob


def markers():
    for loc, c in (((50, 0, 0), (1, 0, 0)), ((0, 50, 0), (0, 1, 0)), ((0, 0, 50), (0, 0, 1))):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=6, location=loc)
        mt = bpy.data.materials.new('m')
        mt.use_nodes = True
        mt.node_tree.nodes.clear()
        e = mt.node_tree.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*c, 1)
        o = mt.node_tree.nodes.new('ShaderNodeOutputMaterial')
        mt.node_tree.links.new(e.outputs[0], o.inputs['Surface'])
        bpy.context.active_object.data.materials.append(mt)


if args.markers:
    markers()
else:
    galaxy_volume()
    stars(args.stars)

scene.render.filepath = args.out
bpy.ops.render.render(write_still=True)
print('ok', args.out)
