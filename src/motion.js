// Entrada de movimento: mouse (desktop) e giroscópio (celular).
// Produz um vetor de inclinação suave em -1..1 usado pelo shader e pelo parallax do DOM.

const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));

export function createMotion({ onGyroButtonNeeded } = {}) {
  const tilt = { x: 0, y: 0, source: 'none' };
  let base = null; // orientação de referência (como a pessoa segura o celular)

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tilt.x = clamp((e.clientX / innerWidth - 0.5) * 2);
    tilt.y = clamp((e.clientY / innerHeight - 0.5) * 2);
    tilt.source = 'mouse';
  }, { passive: true });

  const onOrient = (e) => {
    if (e.beta == null || e.gamma == null) return;
    // compensa paisagem
    const landscape = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) === 90;
    let b = landscape ? e.gamma : e.beta;
    let g = landscape ? -e.beta : e.gamma;
    if (!base) base = { b, g };
    // a referência "deriva" devagar para a posição atual (evita ficar travado torto)
    base.b += (b - base.b) * 0.004;
    base.g += (g - base.g) * 0.004;
    tilt.x = clamp((g - base.g) / 25);
    tilt.y = clamp((b - base.b) / 25);
    tilt.source = 'gyro';
  };

  const listen = () => addEventListener('deviceorientation', onOrient, { passive: true });

  // iOS 13+ exige permissão disparada por um toque
  const needsPermission = typeof DeviceOrientationEvent !== 'undefined'
    && typeof DeviceOrientationEvent.requestPermission === 'function';

  if (needsPermission && matchMedia('(pointer: coarse)').matches) {
    onGyroButtonNeeded?.(async () => {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') { listen(); return true; }
      } catch { /* negado */ }
      return false;
    });
  } else if ('DeviceOrientationEvent' in window) {
    listen();
  }

  return tilt;
}
