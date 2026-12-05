// Logo do canto (v1). Animações em WAAPI, e não em CSS :hover, por dois motivos:
//  - a entrada e o hover mexiam na mesma propriedade `animation`; ao tirar o mouse, a
//    entrada recomeçava do zero (as barras sumiam de repente e demoravam a voltar);
//  - uma animação de hover em CSS é cortada no meio quando o mouse sai. Aqui ela
//    sempre termina, e um novo hover só começa quando a anterior acabou.

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function attachLogo(link) {
  const svg = link?.querySelector('.logo');
  if (!svg) return { intro() {} };
  const cap = svg.querySelector('.lg-cap');
  const bars = [...svg.querySelectorAll('.lg-bar')];
  const colored = bars.filter((b) => b.classList.contains('lg-m'));
  const shine = svg.querySelector('.lg-shine');
  let playing = false;

  function intro() {
    if (reduced.matches) return;
    cap.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 900, delay: 200, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    bars.forEach((b, i) => b.animate(
      [{ opacity: 0, transform: 'translateY(14px) scaleY(0.6)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, delay: 450 + i * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }

  // hover: cada barra colorida desce, some, volta de cima e acende (reflexo), uma de cada vez
  function play() {
    if (playing || reduced.matches) return;
    playing = true;
    const anims = colored.map((b, i) => b.animate([
      { transform: 'translateY(0)', opacity: 1, filter: 'brightness(1)' },
      { transform: 'translateY(9px)', opacity: 0, filter: 'brightness(1)', offset: 0.32, easing: 'step-end' },
      { transform: 'translateY(-4px)', opacity: 0, filter: 'brightness(1)', offset: 0.34 },
      { transform: 'translateY(0)', opacity: 1, filter: 'brightness(1.5) drop-shadow(0 0 4px #e9c4a0)', offset: 0.72 },
      { transform: 'translateY(0)', opacity: 1, filter: 'brightness(1)' },
    ], { duration: 1100, delay: i * 140, easing: 'cubic-bezier(.45,0,.25,1)' }));
    // reflexo de luz atravessando a logo junto
    shine?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(150px)' }],
      { duration: 1000, delay: 380, easing: 'cubic-bezier(.45,0,.25,1)' });
    Promise.all(anims.map((a) => a.finished)).catch(() => {}).then(() => { playing = false; });
  }
  link.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') play(); });
  link.addEventListener('focus', play);
  return { intro, play };
}
