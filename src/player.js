// Player do pitch (v1.5). Mostra só a capa; o iframe do YouTube entra no clique, então a
// página não carrega nada pesado nem grava cookies antes disso. Quando o vídeo acaba,
// volta para a capa em vez das sugestões do YouTube.
const HOST = 'https://www.youtube-nocookie.com';
let active = null;   // { fig, frame, audio }

export function stopPitch({ focus = false } = {}) {
  if (!active) return;
  const { fig, frame, audio } = active;
  active = null;
  frame.remove();
  fig.classList.remove('is-playing');
  const btn = fig.querySelector('.pt-play');
  btn.hidden = false;
  if (focus) btn.focus({ preventScroll: true });
  audio.duck(false);
}

function play(fig, audio) {
  stopPitch();
  const frame = document.createElement('iframe');
  frame.className = 'pt-video';
  frame.title = fig.dataset.title;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';   // o YouTube recusa (erro 153) sem referrer
  const q = new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, color: 'white', hl: 'pt-BR', enablejsapi: 1, origin: location.origin });
  frame.src = `${HOST}/embed/${fig.dataset.video}?${q}`;
  // pede ao player que avise as mudanças de estado (fim, pausa)
  frame.addEventListener('load', () => frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), HOST));
  fig.querySelector('.pt-screen').append(frame);
  fig.querySelector('.pt-play').hidden = true;
  fig.classList.add('is-playing');
  active = { fig, frame, audio };
  audio.duck(true);
  frame.focus({ preventScroll: true });
  fig.scrollIntoView({ behavior: 'smooth', block: 'nearest' });   // só rola se o vídeo estiver cortado
}

addEventListener('message', (e) => {
  if (!active || e.origin !== HOST || e.source !== active.frame.contentWindow) return;
  let d; try { d = JSON.parse(e.data); } catch { return; }
  const state = d.event === 'onStateChange' ? d.info : d.info?.playerState;
  if (state === 0) stopPitch({ focus: document.activeElement === active.frame });
  else if (state === 1 || state === 2) active.audio.duck(state === 1);
});

export function attachPitch(root, audio) {
  const fig = root.querySelector('.pitch');
  if (!fig) return;
  const img = fig.querySelector('.pt-poster');
  img.addEventListener('error', () => { img.hidden = true; }, { once: true });
  fig.querySelector('.pt-play').addEventListener('click', () => play(fig, audio));
}
