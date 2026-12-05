# Decisões: texturas do Blender

- **Híbrido em vez de vídeo.** Mantém a interação e o peso baixo; o Blender entra só onde
  é muito melhor (volume e ruído).
- **Blender como módulo Python (`bpy` do PyPI)**, sem instalar o aplicativo. Roda na CPU
  da sessão; o céu em 8192×4096 com 32 amostras leva ~40 min.
- **Céu modelado como uma galáxia 3D com a câmera dentro**, e não como uma imagem
  pintada: a poeira escurece de verdade o gás e as estrelas atrás dela, e o brilho das
  estrelas cai com a distância. Sem denoiser (borraria as estrelas); 2×2 de
  superamostragem na conversão para faces de 2048.
- **Mesma codificação do céu procedural** (sqrt(cor/4) em 8 bits) e mesma convenção de
  faces: o shader principal não mudou, só ganhou um segundo cubemap durante o fade.
- **Disco em 4 WebP cinza separados.** WebP com perda guarda a cor em 4:2:0, o que
  borraria canais independentes; em cinza só a luminância conta. O canal "puff" (baixa
  frequência) vai em meia resolução. Juntados num canvas 2D no navegador.
- **Histograma igualado ao procedural** (por quantis): os limiares do shader
  (smoothstep) foram afinados para aquela distribuição; assim a troca muda a forma do
  gás, não o brilho/quantidade.
- **Procedural continua existindo** como abertura instantânea e reserva se o download falhar.
- Descartado: EXR/HDR no navegador (pesado, sem suporte a float em todo celular);
  equiretangular direto no shader (emenda e mipmap piores que cubemap).
