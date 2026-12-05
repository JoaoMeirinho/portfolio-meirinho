// Entrada de movimento: mouse (desktop) e giroscópio (celular).
// Produz um vetor de inclinação suave em -1..1 usado pelo shader e pelo parallax do DOM.
//
// Giroscópio (v0.6):
// - Navegadores só entregam DeviceOrientation em contexto seguro (HTTPS ou localhost).
//   Por isso o servidor de desenvolvimento roda em HTTPS (ver vite.config.js).
// - iOS 13+ exige permissão disparada por um toque: pedimos no primeiro toque (v0.11, sem botão).
// - Android entrega os eventos direto; se nada chegar em ~2,5 s, avisamos que não há sensor.
// - Cada situação é informada por onStatus(estado, ação?) para a interface mostrar um aviso.

const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));

// ajustes do giroscópio (fáceis de calibrar)
// v0.11 (João: "levemente mais sensível"): curso 40°→32°, amplitude 0,6→0,75,
// zona morta 2°→1,5°, filtro um pouco mais rápido
const GYRO = {
  filter: 0.075,     // passa-baixa por evento (~60/s): menor = mais suave
  dead: 1.5,         // zona morta em graus
  range: 32,         // graus de inclinação para chegar ao máximo
  max: 0.75,         // amplitude máxima (1 = igual ao mouse)
  // v0.11.1 (João: "na vertical há pouco movimento"): o eixo vertical (frente/trás)
  // pesa bem menos na câmera que o lateral, então ganha curso menor e amplitude cheia
  rangeY: 22,
  maxY: 1.0,
};
// graus → -max..max, com zona morta e curva suave (smoothstep)
function shape(deg, range = GYRO.range, max = GYRO.max) {
  const s = Math.sign(deg);
  const d = Math.max(0, Math.abs(deg) - GYRO.dead) / (range - GYRO.dead);
  const t = Math.min(1, d);
  return s * t * t * (3 - 2 * t) * max;
}

export function createMotion({ onStatus } = {}) {
  const tilt = { x: 0, y: 0, source: 'none' };
  let base = null;          // orientação de referência (como a pessoa segura o celular)
  let smooth = null;        // ângulos filtrados
  let gotEvent = false;
  const touch = matchMedia('(pointer: coarse)').matches;
  const status = (s, action) => onStatus?.(s, action);

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tilt.x = clamp((e.clientX / innerWidth - 0.5) * 2);
    tilt.y = clamp((e.clientY / innerHeight - 0.5) * 2);
    tilt.source = 'mouse';
  }, { passive: true });

  const onOrient = (e) => {
    if (e.beta == null || e.gamma == null) return;
    if (!gotEvent) { gotEvent = true; status('active'); }
    // compensa paisagem
    const angle = screen.orientation?.angle ?? window.orientation ?? 0;
    const landscape = Math.abs(angle) === 90;
    const sign = angle === -90 || angle === 270 ? -1 : 1;
    const b = landscape ? e.gamma * sign : e.beta;
    const g = landscape ? -e.beta * sign : e.gamma;
    if (!base) { base = { b, g }; smooth = { b, g }; }
    // a referência acompanha MUITO devagar a posição atual (~20 s), só para não
    // ficar travada torta se a pessoa mudar o jeito de segurar o celular
    base.b += (b - base.b) * 0.0008;
    base.g += (g - base.g) * 0.0008;
    // v0.7 (João: "altamente sensível"): resposta bem mais suave
    //  - filtro passa-baixa nos ângulos brutos (tira tremor da mão);
    //  - zona morta de ~2° em volta do centro;
    //  - curso maior (±40° para o máximo) com curva suave (começa devagar);
    //  - amplitude máxima limitada a 60% da do mouse.
    smooth.b += (b - smooth.b) * GYRO.filter;
    smooth.g += (g - smooth.g) * GYRO.filter;
    tilt.x = shape(smooth.g - base.g);
    tilt.y = shape(smooth.b - base.b, GYRO.rangeY, GYRO.maxY);
    tilt.source = 'gyro';
  };

  const listen = () => {
    addEventListener('deviceorientation', onOrient, { passive: true });
    // alguns Androids só disparam a versão "absolute"
    setTimeout(() => {
      if (gotEvent) return;
      addEventListener('deviceorientationabsolute', onOrient, { passive: true });
      setTimeout(() => { if (!gotEvent) status('unavailable'); }, 1200);
    }, 1300);
  };

  // re-centraliza ao tocar duas vezes rápido (útil se o celular "pegar" torto)
  let lastTap = 0;
  addEventListener('touchend', () => {
    const now = performance.now();
    if (now - lastTap < 300) base = null;
    lastTap = now;
  }, { passive: true });

  if (!touch) return tilt;                     // desktop: só mouse

  if (!window.isSecureContext) {               // http://IP-do-PC → navegador bloqueia o sensor
    status('insecure');
    return tilt;
  }
  if (typeof DeviceOrientationEvent === 'undefined') {
    status('unavailable');
    return tilt;
  }
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    // iOS: a permissão só pode ser pedida dentro de um gesto. v0.11: sem botão; o
    // primeiro toque em qualquer lugar da página pede (o iOS mostra o diálogo dele)
    let asked = false;
    const ask = async () => {
      if (asked) return;
      asked = true;
      removeEventListener('touchend', ask, true);
      removeEventListener('click', ask, true);
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') { listen(); return; }
      } catch { /* negado ou fora de um gesto */ }
      status('denied');
    };
    addEventListener('touchend', ask, { capture: true, passive: true });
    addEventListener('click', ask, { capture: true, passive: true });
  } else {
    listen();
  }
  return tilt;
}
