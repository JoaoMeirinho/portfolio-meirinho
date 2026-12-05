# Estado: texturas do Blender

- Scripts: `tools/blender/sky.py`, `tools/blender/cubemap.py`, `tools/blender/disk.py`
  (como rodar no topo de cada um e em `tools/blender/README.md`).
- Arquivos gerados: `src/assets/tex/sky-{2048,1024}-{px,nx,py,ny,pz,nz}.webp` e
  `src/assets/tex/disk-{4096,2048}-{streak,fine,turb,puff}.webp`. O Vite gera uma URL
  por arquivo; no build de arquivo único vira data URL.
- Carregamento: `src/blackhole/baked.js` (`loadSky`, `loadDisk`), chamado por
  `#loadBaked()` em `src/blackhole/renderer.js`. Céu novo na unidade 5 (`uSky2`) com
  `uSkyMix` 0→1; no fim vai para a unidade 1 e o antigo é apagado.
- `?proc` desliga; `?debug` mostra `texturas blender (N ms)`.
- Peso: disco 1,1 MB (PC) / 0,4 MB (celular); céu 1,7 MB (PC) / 0,7 MB (celular).
- Orientação atual: bojo da galáxia logo acima do buraco, então o núcleo aparece lenteado
  em volta da sombra (anel quente com a faixa de poeira); estrela forte atrás forma anel de Einstein fino.
- Conhecido: a junção dos canais do disco roda na thread principal (~100–200 ms no PC,
  uma vez); em SwiftShader a carga completa levou ~4 s.
