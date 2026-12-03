// Desenha o título num canvas 2D que vira textura do shader.
// O texto fica num plano atrás do buraco negro e é distorcido pela lente gravitacional.
export function createTitleCanvas(text) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 330;
  const font = (px) => `ultra-expanded 800 ${px}px "Archivo Variable", "Archivo", system-ui, sans-serif`;
  ctx.font = font(size);
  if ('fontStretch' in ctx) ctx.fontStretch = 'ultra-expanded';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-8px';
  // encaixa na largura
  const w = ctx.measureText(text).width;
  if (w > c.width * 0.96) {
    size = Math.floor(size * (c.width * 0.96) / w);
    ctx.font = font(size);
  }
  ctx.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
  return c;
}
