# Tarefas: texturas do Blender

- [x] Rodar Blender sem interface no ambiente da sessão (`pip install bpy`, Blender 5.3, Cycles na CPU)
- [x] `tools/blender/sky.py`: galáxia volumétrica (emissão + poeira) e ~240 mil estrelas 3D, panorama EXR
- [x] `tools/blender/cubemap.py`: panorama → 6 faces WebP na convenção do WebGL, orientação da galáxia
- [x] `tools/blender/disk.py`: 4 canais do disco em ruído do Blender, histograma igualado ao procedural
- [x] `src/blackhole/baked.js`: carregamento das faces e dos canais, montagem das texturas
- [x] Renderer: abre procedural, troca quando carregar (fade de 2,5 s no céu), `?proc`, falha silenciosa
- [x] Versões por perfil: céu 2048 (PC) / 1024 (celular); disco 4096×1024 / 2048×512
- [ ] Avaliar no celular do João se a troca é perceptível e se o tempo de carga incomoda
- [ ] Talvez: textura de cor/emissão do disco renderizada no Blender (hoje só a densidade)
