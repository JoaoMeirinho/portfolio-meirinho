// Texturas pré-renderizadas no Blender (Cycles), ver tools/blender/ e
// specs/texturas-blender/. O site abre com o céu e o disco procedurais (prontos na
// hora) e troca por estas quando terminam de baixar.
//
// - Céu: 6 faces de cubemap WebP, mesma codificação do procedural (sqrt(cor/4)).
// - Disco: 4 canais em WebP cinza separados (WebP com cor guarda o croma em
//   meia resolução, o que borraria canais independentes). Aqui são juntados em
//   uma textura RGBA, com o mesmo histograma por canal do procedural.

const FACES = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
const CHANNELS = ['streak', 'fine', 'turb', 'puff'];

// Vite resolve cada arquivo para uma URL (no build de arquivo único, vira data URL).
const files = import.meta.glob('../assets/tex/*.webp', { eager: true, query: '?url', import: 'default' });
const url = (name) => files[`../assets/tex/${name}.webp`];

function load(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`falha ao carregar ${src?.slice(0, 60)}`));
    img.src = src;
  });
}

/** Cubemap do céu (RGBA8 com mipmaps) a partir das 6 faces. */
export async function loadSky(gl, size) {
  const imgs = await Promise.all(FACES.map((f) => load(url(`sky-${size}-${f}`))));
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, tex);
  gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  imgs.forEach((img, f) => {
    gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img);
  });
  gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

/** Textura polar do disco: junta os 4 canais cinza em RGBA. */
export async function loadDisk(gl, w, h) {
  const imgs = await Promise.all(CHANNELS.map((c) => load(url(`disk-${w}-${c}`))));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  const rgba = new Uint8Array(w * h * 4);
  imgs.forEach((img, c) => {
    ctx.drawImage(img, 0, 0, w, h);                    // o canal "puff" vem em meia resolução
    const px = ctx.getImageData(0, 0, w, h).data;
    for (let i = 0, j = c; i < px.length; i += 4, j += 4) rgba[j] = px[i];
  });
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}
