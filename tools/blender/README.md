# tools/blender

Scripts que geram, no Blender (Cycles) e sem interface, as texturas usadas pelo site.
Detalhes e motivos em [specs/texturas-blender](../../specs/texturas-blender/).

## Preparar

```bash
python3.13 -m venv .venv-blender
.venv-blender/bin/pip install bpy pillow      # bpy = Blender 5.x como módulo Python
```

## Gerar

```bash
PY=.venv-blender/bin/python
# céu: panorama 8192×4096 (~40 min em 4 núcleos) → faces de 2048 (PC) e 1024 (celular)
$PY tools/blender/sky.py --out /tmp/sky.exr --width 8192 --samples 32
$PY tools/blender/cubemap.py /tmp/sky.exr src/assets/tex/sky 2048 1024 --black 0.008 --exposure 8 --stars 3 --preview /tmp/sky.png
# disco: 4096×1024 (PC) e 2048×512 (celular), ~3 min
$PY tools/blender/disk.py --out src/assets/tex/disk --sizes 4096 2048
```

Para testar rápido, use `--width 1024 --samples 16` no céu (~20 s).
`cubemap.py` também define a orientação da galáxia no site (`GAL_N`, `GAL_C`).

`cubemap.py` separa estrelas e gás antes do ajuste: `--black` tira o véu de gás longe do
plano da galáxia, `--exposure` define o brilho geral e `--stars` reforça só as estrelas.

| Arquivo | PC | Celular |
|---|---|---|
| Céu (6 faces) | 2048², 1,7 MB | 1024², 0,7 MB |
| Disco (4 canais) | 4096×1024, 1,1 MB | 2048×512, 0,4 MB |
