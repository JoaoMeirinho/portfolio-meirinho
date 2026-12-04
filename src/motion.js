// Entrada de movimento: mouse (desktop) e giroscópio (celular).
// Produz um vetor de inclinação suave em -1..1 usado pelo shader e pelo parallax do DOM.
//
// Giroscópio (v0.6):
// - Navegadores só entregam DeviceOrientation em contexto seguro (HTTPS ou localhost).
//   Por isso o servidor de desenvolvimento roda em HTTPS (ver vite.config.js).
// - iOS 13+ exige permissão disparada por um toque: mostramos um botão.
// - Android entrega os eventos direto; se nada chegar em ~2,5 s, avisamos que não há sensor.
// - Cada situação é informada por onStatus(estado, ação?) para a interface mostrar um aviso.

const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));

export function createMotion({ onStatus } = {}) {
  const tilt = { x: 0, y: 0, source: 'none' };
  let base = null;          // orientação de referência (como a pessoa segura o celular)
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
    if (!base) base = { b, g };
    // a referência acompanha MUITO devagar a posição atual (~20 s), só para não
    // ficar travada torta se a pessoa mudar o jeito de segurar o celular
    base.b += (b - base.b) * 0.0008;
    base.g += (g - base.g) * 0.0008;
    // ±20° de inclinação = curso completo (mesmo alcance do mouse indo de ponta a ponta)
    tilt.x = clamp((g - base.g) / 20);
    tilt.y = clamp((b - base.b) / 20);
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
    // iOS: precisa de um toque para pedir permissão
    status('need-permission', async () => {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') { listen(); return true; }
      } catch { /* negado ou fora de um gesto */ }
      status('denied');
      return false;
    });
  } else {
    listen();
  }
  return tilt;
}
