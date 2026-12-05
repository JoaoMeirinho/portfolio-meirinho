// Tela de carregamento 2D (v0.12). Este arquivo é a fonte; o conteúdo é injetado
// inline no index.html pelo plugin `inlineLoader` (vite.config.js) para rodar antes
// de qualquer módulo: no primeiro acesso o bundle demora e a página aparecia crua.
//
// Inspiração (não cópia): telas de carregamento de jogo feitas de traços finos que se
// transformam uns nos outros. Aqui as formas são do próprio site: o monograma JM, o
// buraco negro com o disco e o arco lenteado, órbitas, uma galáxia espiral e a estrela
// de 4 pontas do menu. Cada forma é um conjunto de traços reamostrados no mesmo número
// de pontos, então a transição é uma interpolação ponto a ponto.
//
// API: window.__loader.progress(0..1) e window.__loader.done() → Promise (resolve
// quando a saída termina; a abertura do site começa no meio da saída).
(function () {
  var root = document.getElementById('loader');
  var cv = document.getElementById('loader-cv');
  if (!root || !cv) return;
  var ctx = cv.getContext('2d');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = 7, P = 72;                       // traços por forma, pontos por traço
  var TAU = Math.PI * 2;
  var INK = '237,227,218', EMBER = '233,196,160', VIOLET = '185,167,255';

  // ------------------------------------------------------------ formas
  function poly(pts, closed) {           // reamostra uma polilinha em P pontos
    var seg = [], L = 0, i;
    var src = closed ? pts.concat([pts[0]]) : pts;
    for (i = 1; i < src.length; i++) { var d = Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]); seg.push(d); L += d; }
    var out = [], k = 0, acc = 0;
    for (i = 0; i < P; i++) {
      var t = (i / (P - 1)) * L;
      while (k < seg.length - 1 && acc + seg[k] < t) { acc += seg[k]; k++; }
      var f = seg[k] ? (t - acc) / seg[k] : 0;
      out.push([src[k][0] + (src[k + 1][0] - src[k][0]) * f, src[k][1] + (src[k + 1][1] - src[k][1]) * f]);
    }
    return out;
  }
  function ellipse(cx, cy, rx, ry, rot, a0, a1) {
    var pts = [], n = 90, c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    a0 = a0 || 0; a1 = a1 == null ? TAU : a1;
    for (var i = 0; i <= n; i++) {
      var a = a0 + (a1 - a0) * (i / n), x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return poly(pts, false);
  }
  function dot(x, y) { var p = []; for (var i = 0; i < P; i++) p.push([x, y]); return p; }
  function spiral(rot, turns) {
    var pts = [];
    for (var i = 0; i <= 120; i++) {
      var t = i / 120, a = rot + t * turns * TAU, r = 0.12 + t * 0.78;
      pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.62]);
    }
    return poly(pts, false);
  }

  var shapes = [
    { label: 'J · M', strokes: [
      ellipse(0, 0, 0.92, 0.92),
      poly([[-0.12, -0.5], [-0.12, 0.22], [-0.17, 0.4], [-0.32, 0.48], [-0.47, 0.42], [-0.52, 0.28]]),   // J
      poly([[0.06, 0.48], [0.06, -0.5], [0.3, 0.06], [0.54, -0.5], [0.54, 0.48]]),                       // M
      ellipse(0, 0, 0.78, 0.78, 0, -2.6, -0.55),
      poly([[-0.9, 0.0], [-0.98, 0.0]]),
      poly([[0.9, 0.0], [0.98, 0.0]]),
      dot(0, -0.78),
    ] },
    { label: 'singularidade', strokes: [
      ellipse(0, 0, 0.34, 0.34),                                  // sombra
      ellipse(0, 0, 0.42, 0.42, 0, 0, TAU),                       // anel de fótons
      ellipse(0, 0.02, 0.96, 0.2, -0.18, 0.15, Math.PI - 0.15),   // disco (frente)
      ellipse(0, -0.02, 0.96, 0.2, -0.18, Math.PI + 0.55, TAU - 0.55), // disco (atrás, interrompido pela sombra)
      ellipse(0, -0.08, 0.56, 0.5, -0.18, Math.PI + 0.25, TAU - 0.25), // arco lenteado por cima
      ellipse(0, 0.08, 0.5, 0.4, -0.18, 0.4, Math.PI - 0.4),      // arco por baixo
      dot(0.74, -0.62),
    ] },
    { label: 'órbita', strokes: [
      ellipse(0, 0, 0.1, 0.1),
      ellipse(0, 0, 0.36, 0.36),
      ellipse(0, 0, 0.62, 0.62),
      ellipse(0, 0, 0.9, 0.32, 0.5),
      ellipse(0.36 * Math.cos(-0.9), 0.36 * Math.sin(-0.9), 0.05, 0.05),
      ellipse(0.62 * Math.cos(2.3), 0.62 * Math.sin(2.3), 0.07, 0.07),
      ellipse(0.9 * Math.cos(0.5) * 0.98, 0.9 * Math.sin(0.5) * 0.98 * 0.36 + 0.43, 0.035, 0.035),
    ] },
    { label: 'galáxia', strokes: [
      ellipse(0, 0, 0.13, 0.08),
      spiral(0, 1.15),
      spiral(Math.PI, 1.15),
      spiral(Math.PI / 2, 0.8),
      spiral(-Math.PI / 2, 0.8),
      ellipse(0, 0, 0.96, 0.6, 0, 0.3, 1.6),
      ellipse(0, 0, 0.96, 0.6, 0, Math.PI + 0.3, Math.PI + 1.6),
    ] },
    { label: 'horizonte', strokes: [
      poly([[0, -0.92], [0.09, -0.09], [0.92, 0], [0.09, 0.09], [0, 0.92], [-0.09, 0.09], [-0.92, 0], [-0.09, -0.09]], true),  // estrela de 4 pontas
      ellipse(0, 0, 0.5, 0.5, 0, 0.35, 1.22),
      ellipse(0, 0, 0.5, 0.5, 0, 0.35 + Math.PI / 2, 1.22 + Math.PI / 2),
      ellipse(0, 0, 0.5, 0.5, 0, 0.35 + Math.PI, 1.22 + Math.PI),
      ellipse(0, 0, 0.5, 0.5, 0, 0.35 + 1.5 * Math.PI, 1.22 + 1.5 * Math.PI),
      ellipse(0, 0, 0.14, 0.14),
      dot(0, 0),
    ] },
  ];

  // ------------------------------------------------------------ desenho
  var W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  }
  resize();
  addEventListener('resize', resize);

  var HOLD = 1050, MORPH = 750, CYCLE = HOLD + MORPH;
  var t0 = performance.now(), prog = 0, shown = 0, exiting = 0, exitT = 0, raf = 0, label = document.getElementById('loader-label');
  var pct = document.getElementById('loader-pct');
  var ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var lastIdx = -1;

  function strokeLen(s) { var L = 0; for (var i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return L; }

  function frame(now) {
    var t = Math.max(0, now - t0);
    var cyc = Math.floor(t / CYCLE), ph = t % CYCLE;
    var a = shapes[cyc % shapes.length], b = shapes[(cyc + 1) % shapes.length];
    var m = reduced ? 0 : ph < HOLD ? 0 : ease((ph - HOLD) / MORPH);
    var li = (cyc + (m > 0.5 ? 1 : 0)) % shapes.length;   // o nome troca no meio da transformação
    if (li !== lastIdx && label) { lastIdx = li; label.textContent = shapes[li].label; }
    shown += (prog - shown) * 0.08;

    var R = Math.min(W, H) * (W < H ? 0.24 : 0.16);   // raio da forma (maior em retrato)
    var cx = W / 2, cy = H / 2 - R * 0.15;
    // saída: tudo é puxado para o centro, girando, e some
    var ex = exiting ? Math.min(1, (now - exitT) / 900) : 0;
    var pull = ex * ex;
    var spin = t * 0.00012 + pull * 2.2;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // anel de marcações girando devagar
    var rr = R * 1.55 * (1 - pull * 0.8);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.00008);
    for (var i = 0; i < 120; i++) {
      var big = i % 10 === 0, ang = (i / 120) * TAU;
      var l = big ? 9 : 4;
      ctx.strokeStyle = 'rgba(' + INK + ',' + ((big ? 0.32 : 0.12) * (1 - ex)) + ')';
      ctx.lineWidth = big ? 1 : 0.7;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      ctx.lineTo(Math.cos(ang) * (rr + l), Math.sin(ang) * (rr + l));
      ctx.stroke();
    }
    // arco de progresso
    ctx.strokeStyle = 'rgba(' + EMBER + ',' + (0.75 * (1 - ex)) + ')';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, rr - 6, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.02, shown)); ctx.stroke();
    ctx.restore();

    // anel tracejado no sentido contrário
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-t * 0.00016);
    ctx.setLineDash([2, 7]); ctx.strokeStyle = 'rgba(' + INK + ',' + (0.14 * (1 - ex)) + ')'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.28 * (1 - pull * 0.7), 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    // três pontinhos orbitando
    for (var k = 0; k < 3; k++) {
      var oa = t * 0.0009 * (k + 1) * 0.6 + k * 2.1, orr = R * (1.12 + k * 0.08) * (1 - pull);
      ctx.fillStyle = 'rgba(' + (k === 1 ? VIOLET : EMBER) + ',' + (0.8 * (1 - ex)) + ')';
      ctx.beginPath(); ctx.arc(Math.cos(oa) * orr, Math.sin(oa) * orr, k === 1 ? 1.4 : 1.8, 0, TAU); ctx.fill();
    }
    ctx.restore();

    // forma principal (interpolada), com leve brilho
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
    var scale = R * (1 - pull * 0.97);
    for (var s = 0; s < S; s++) {
      var A = a.strokes[s], B = b.strokes[s];
      // cada traço começa a se transformar com um pequeno atraso: o desenho "desmonta"
      var ms = Math.max(0, Math.min(1, m * 1.5 - s * 0.07));
      ms = ease(ms);
      var pts = [];
      for (var j = 0; j < P; j++) pts.push([A[j][0] + (B[j][0] - A[j][0]) * ms, A[j][1] + (B[j][1] - A[j][1]) * ms]);
      var len = strokeLen(pts);
      var col = s === 0 ? INK : s === 1 || s === 2 ? EMBER : INK;
      var alpha = (len < 0.02 ? 0.9 : s < 3 ? 0.9 : 0.55) * (1 - ex);
      for (var pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = 'rgba(' + col + ',' + (pass ? alpha : alpha * 0.18) + ')';
        ctx.lineWidth = pass ? 1.25 : 5;
        ctx.beginPath();
        if (len < 0.02) { ctx.arc(pts[0][0] * scale, pts[0][1] * scale, 1.6, 0, TAU); }
        else { ctx.moveTo(pts[0][0] * scale, pts[0][1] * scale); for (j = 1; j < P; j++) ctx.lineTo(pts[j][0] * scale, pts[j][1] * scale); }
        ctx.stroke();
      }
    }
    ctx.restore();

    // colchetes nos cantos da área central
    var bx = rr + 26, bl = 10;
    ctx.strokeStyle = 'rgba(' + INK + ',' + (0.22 * (1 - ex)) + ')'; ctx.lineWidth = 1;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
      var x = cx + q[0] * bx, y = cy + q[1] * bx;
      ctx.beginPath(); ctx.moveTo(x, y - q[1] * bl); ctx.lineTo(x, y); ctx.lineTo(x - q[0] * bl, y); ctx.stroke();
    });
    // clarão final no centro
    if (ex > 0) {
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * (0.4 + ex * 2));
      g.addColorStop(0, 'rgba(255,244,228,' + 0.5 * Math.sin(ex * Math.PI) + ')');
      g.addColorStop(1, 'rgba(255,244,228,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (pct) pct.textContent = String(Math.round(shown * 100)).padStart(2, '0');
    if (ex < 1) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  var MIN = 1500;                           // mostra pelo menos uma transformação
  window.__loader = {
    progress: function (p) { prog = Math.max(prog, Math.min(1, p)); },
    done: function () {
      prog = 1;
      var wait = Math.max(0, MIN - (performance.now() - t0));
      return new Promise(function (resolve) {
        setTimeout(function () {
          exiting = 1; exitT = performance.now();
          root.classList.add('out');
          // a abertura do site começa no meio da saída
          setTimeout(resolve, 380);
          setTimeout(function () { cancelAnimationFrame(raf); root.remove(); }, 1300);
        }, wait + 250);
      });
    },
  };
  window.__loader.progress(0.08);
})();
