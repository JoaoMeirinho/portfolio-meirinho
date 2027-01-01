// Som ambiente gerado na hora com Web Audio (nenhum arquivo de áudio).
// Desligado por padrão; o botão no HUD liga/desliga e a escolha fica salva.
//  - drone: ruído marrom filtrado (o "vento" do espaço) + duas senoides graves
//    que respiram devagar, passando por um eco longo;
//  - transição: um "whoosh" que sobe e cai + um baque grave no clarão;
//  - menu: um toque curto e baixo ao focar um item.

const KEY = 'pm-som';

export function createAudio(button) {
  let ctx = null, master = null, droneBus = null, on = false, ducked = false;
  const short = matchMedia('(max-width: 760px)').matches;

  const save = (v) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* sem storage */ } };
  const saved = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

  function noiseBuffer(seconds, brown) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // eco longo para dar "espaço"
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.9;
    const fb = ctx.createGain();
    fb.gain.value = 0.45;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    delay.connect(fb).connect(delay);
    delay.connect(wet).connect(master);

    droneBus = ctx.createGain();
    droneBus.gain.value = 1;
    droneBus.connect(master);
    droneBus.connect(delay);

    // vento: ruído marrom num passa-baixa que abre e fecha devagar
    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer(8, true);
    wind.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 220;
    lp.Q.value = 0.7;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 120;
    lfo.connect(lfoAmt).connect(lp.frequency);
    const windGain = ctx.createGain();
    windGain.gain.value = 0.5;
    wind.connect(lp).connect(windGain).connect(droneBus);
    wind.start();
    lfo.start();

    // duas senoides graves (lá 55 Hz e mi 82,4 Hz) respirando
    for (const [f, g, rate] of [[55, 0.09, 0.07], [82.41, 0.05, 0.043], [110.2, 0.018, 0.031]]) {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      const og = ctx.createGain();
      og.gain.value = g;
      const l = ctx.createOscillator();
      l.frequency.value = rate;
      const la = ctx.createGain();
      la.gain.value = g * 0.8;
      l.connect(la).connect(og.gain);
      o.connect(og).connect(droneBus);
      o.start();
      l.start();
    }
  }

  function setOn(v) {
    on = v;
    save(v);
    button.setAttribute('aria-pressed', String(v));
    button.textContent = short ? 'som' : v ? 'som ligado' : 'som desligado';
    button.setAttribute('aria-label', v ? 'Desligar som ambiente' : 'Ligar som ambiente');
    if (v && !ctx) build();
    if (!ctx) return;
    if (v) ctx.resume();
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(level(), now, v ? 1.2 : 0.25);
  }
  const level = () => (on ? (ducked ? 0 : 0.55) : 0);

  button.hidden = false;
  button.addEventListener('click', () => setOn(!on));
  button.textContent = short ? 'som' : 'som desligado';
  button.setAttribute('aria-pressed', 'false');
  // navegadores só deixam tocar depois de um gesto: se a pessoa já tinha ligado,
  // religa no primeiro toque/clique
  if (saved()) {
    const first = () => { if (!on) setOn(true); };
    addEventListener('pointerdown', first, { once: true });
    addEventListener('keydown', first, { once: true });
  }

  return {
    /** silencia o ambiente enquanto um vídeo toca */
    duck(v) {
      if (ducked === v) return;
      ducked = v;
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(level(), ctx.currentTime, 0.4);
    },
    /** whoosh de queda + baque grave no meio */
    transition() {
      if (!on || !ctx) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(3, false);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(180, t);
      bp.frequency.exponentialRampToValueAtTime(1600, t + 1.1);
      bp.frequency.exponentialRampToValueAtTime(90, t + 2.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 1.0);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.7);
      src.connect(bp).connect(g).connect(master);
      src.start(t);
      src.stop(t + 3);
      // baque grave quando a página "some" no buraco
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(70, t + 1.15);
      o.frequency.exponentialRampToValueAtTime(28, t + 2.4);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t + 1.1);
      og.gain.exponentialRampToValueAtTime(0.5, t + 1.2);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(og).connect(master);
      o.start(t + 1.1);
      o.stop(t + 2.7);
    },
    /** toque curto ao focar item do menu */
    tick() {
      if (!on || !ctx) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(660, t);
      o.frequency.exponentialRampToValueAtTime(990, t + 0.08);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.3);
    },
  };
}
