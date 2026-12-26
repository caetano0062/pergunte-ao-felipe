// O pulsar: cada trecho da base é um arco do campo magnético dele, junto dos outros do
// mesmo assunto. A pergunta entra no núcleo e acende os arcos das fontes, ou para num escudo.
import { TRECHOS, GRUPOS } from './nucleo/base.js';

const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const sorteio = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

function nevoa(w, h, cx) {
  const r = sorteio(77), N = 64, g = Float32Array.from({ length: N * N }, r);
  const val = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const p = (a, b) => g[((b % N + N) % N) * N + ((a % N + N) % N)];
    return (p(xi, yi) * (1 - u) + p(xi + 1, yi) * u) * (1 - v) + (p(xi, yi + 1) * (1 - u) + p(xi + 1, yi + 1) * u) * v;
  };
  const fbm = (x, y) => { let s = 0, a = 0.5; for (let i = 0; i < 5; i++) { s += a * val(x, y); x = x * 2.03 + 9; y = y * 2.03 + 4; a *= 0.5; } return s; };
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x / h * 2.6, Y = y / h * 2.6, q = fbm(X + 3, Y + 1), n = fbm(X + q * 2.4, Y + q * 1.8);
    const dx = (x / w - cx) / 0.46, dy = (y / h - 0.5) / 0.62, luz = Math.exp(-(dx * dx + dy * dy));
    const d = Math.max(0, n - 0.34) * 2.3 * luz, quente = Math.max(0, q - 0.5) * 3 * luz * d, i = (y * w + x) * 4;
    img.data[i] = 6 + 100 * d + 120 * quente; img.data[i + 1] = 5 + 80 * d + 84 * quente; img.data[i + 2] = 12 + 172 * d + 20 * quente; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

const INCL_EIXO = 0.42; // o feixe é inclinado em relação ao giro: é isso que faz um pulsar "piscar"
const PONTOS = 48;

export function criarCeu(tela, rotulos, aoEscolher) {
  const ctx = tela.getContext('2d');
  const r = sorteio(2027), nomes = Object.keys(GRUPOS);
  const rotulo = (texto, classe) => { const s = document.createElement('span'); s.textContent = texto; s.className = classe; rotulos.append(s); return s; };
  const setor = Math.PI * 2 / nomes.length;
  const arcos = TRECHOS.map((t) => {
    const g = nomes.indexOf(t.grupo), irmas = TRECHOS.filter((x) => x.grupo === t.grupo), i = irmas.indexOf(t);
    return { t, az: g * setor + ((i + 0.5) / irmas.length - 0.5) * setor * 0.8, L: 0.8 + ((i * 0.618) % 1) * 0.62, luz: 0, alvo: 0, corre: 1, el: rotulo(t.titulo, ''), pts: [], x: 0, y: 0, z: 0 };
  });
  const grupos = nomes.map((g, i) => ({ az: i * setor, el: rotulo(GRUPOS[g], 'grupo') }));
  const po = Array.from({ length: 70 }, () => [r(), r(), r() ** 3]);

  let W, H, dpr, fundo, giro = 0.5, incl = 0.3, spin = 0, arrasto = null, sobre = null, sinal = null, escudo = null, antes = 0, espera = 0, conversa = 0, clarao = 0, ondas = [], proxOnda = 0, pensando = false;
  const celular = () => W <= 820;
  const foco = () => (celular() ? [W * 0.5, H * (0.46 - 0.255 * conversa), Math.min(W * 0.26, H * 0.2) * (1 - conversa) + Math.min(W * 0.21, H * 0.075) * conversa] : [W * 0.735, H * 0.5, Math.min(W * 0.165, H * 0.29)]);
  const origem = () => (celular() ? [W * 0.06, H * 0.3] : [W * 0.47, H * 0.86]);

  function medir() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    tela.width = W * dpr; tela.height = H * dpr;
    fundo = nevoa(celular() ? 180 : 420, Math.round((celular() ? 180 : 420) * H / W), celular() ? 0.5 : 0.68);
  }
  // Do espaço do pulsar (y é o eixo magnético) para a tela.
  let centro = [0, 0, 1];
  const projetar = ([x, y, z], preso = true) => {
    if (preso) { // inclina o eixo magnético e gira em volta do eixo de rotação
      const ci = Math.cos(INCL_EIXO), si = Math.sin(INCL_EIXO), x1 = x * ci + y * si, y1 = -x * si + y * ci, c = Math.cos(spin), s = Math.sin(spin);
      x = x1 * c - z * s; z = x1 * s + z * c; y = y1;
    }
    const c = Math.cos(giro), s = Math.sin(giro), X = x * c - z * s, z0 = x * s + z * c, Y = y * Math.cos(incl) - z0 * Math.sin(incl), Z = y * Math.sin(incl) + z0 * Math.cos(incl), k = 4.5 / (4.5 + Z);
    return [centro[0] + X * k * centro[2], centro[1] - Y * k * centro[2], Z];
  };
  // Linha de campo de um ímã: r = L · sen²θ.
  const linha = (az, L, th) => { const q = L * Math.sin(th) ** 2, p = q * Math.sin(th); return [p * Math.cos(az), q * Math.cos(th), p * Math.sin(az)]; };
  const brilho = (x, y, raio, cor, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, raio); g.addColorStop(0, `rgba(${cor},${a})`); g.addColorStop(1, `rgba(${cor},0)`); ctx.fillStyle = g; ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2); };

  function feixe(sinalY) {
    const [cx, cy, esc] = centro, fim = projetar([0, sinalY * 2.1, 0]), dx = fim[0] - cx, dy = fim[1] - cy, tam = Math.hypot(dx, dy) || 1, nx = -dy / tam, ny = dx / tam;
    // De frente para quem olha, o feixe encurta e o núcleo brilha mais: é o pulso.
    const frente = Math.max(0, -fim[2] / 2.1), forca = 0.55 + frente * 0.35 + clarao * 0.5;
    for (let i = 0; i < 9; i++) { // muitas camadas fracas: a borda some em vez de cortar
      const larg = 0.36 * (1 - i / 9) ** 1.5 + 0.012, a = 0.045 + i * 0.011;
      const g = ctx.createLinearGradient(cx, cy, fim[0], fim[1]); g.addColorStop(0, `rgba(226,222,255,${a * forca * 1.6})`); g.addColorStop(0.35, `rgba(172,163,255,${a * forca})`); g.addColorStop(1, 'rgba(140,125,240,0)');
      ctx.fillStyle = g; const l = larg * esc; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(fim[0] + nx * l, fim[1] + ny * l); ctx.lineTo(fim[0] - nx * l, fim[1] - ny * l); ctx.fill();
    }
    return frente;
  }
  function anel(raio, alfa) {
    ctx.strokeStyle = `rgba(233,220,174,${alfa})`; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, p = projetar([Math.cos(a) * raio, 0, Math.sin(a) * raio], false); ctx.lineTo(p[0], p[1]); } ctx.stroke();
  }

  function quadro(agora) {
    requestAnimationFrame(quadro);
    if (document.hidden) return;
    const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
    if (!calmo.matches) spin += dt * (arrasto || sobre ? 0.02 : 0.22);
    conversa += ((document.body.classList.contains('conversando') ? 1 : 0) - conversa) * (calmo.matches ? 1 : Math.min(1, dt * 4));
    clarao *= Math.exp(-dt * 1.8); if (pensando && !calmo.matches) clarao = Math.max(clarao, 0.3 + 0.25 * Math.sin(agora / 420)); centro = foco(); const [cx, cy, esc] = centro;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(fundo, 0, 0, W, H);
    for (const [x, y, t] of po) { ctx.fillStyle = `rgba(222,214,240,${(x < 0.46 || celular() ? 0.3 : 1) * (0.08 + t * 0.35)})`; ctx.fillRect(x * W, y * H, 0.8 + t, 0.8 + t); }

    ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1;
    // Vento do pulsar: ondas que saem devagar pelo equador.
    proxOnda -= dt; if (proxOnda < 0 && !calmo.matches) { proxOnda = 3.2; ondas.push({ r: 0.1, v: 0.2, a: 0.2 }); }
    ondas = ondas.filter((o) => { o.r += o.v * dt; const f = 1 - o.r / 2; if (f > 0) anel(o.r, o.a * f * Math.min(1, o.r * 4)); return f > 0; });
    if (calmo.matches) [0.6, 1.1, 1.6].forEach((q) => anel(q, 0.08));

    arcos.forEach((e) => {
      e.luz += (e.alvo - e.luz) * Math.min(1, dt * 5); e.corre = Math.min(1, e.corre + dt / 0.9);
      e.pts = Array.from({ length: PONTOS + 1 }, (_, i) => projetar(linha(e.az, e.L, 0.12 + (Math.PI - 0.24) * i / PONTOS))); [e.x, e.y, e.z] = e.pts[PONTOS / 2];
    });
    const traco = (e, cor, larg, de, ate) => { ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath(); for (let i = de; i <= ate; i++) ctx.lineTo(e.pts[i][0], e.pts[i][1]); ctx.stroke(); };
    arcos.forEach((e) => {
      const perto = (1.5 - e.z) / 3, dentro = e === sobre;
      traco(e, `rgba(185,179,255,${0.12 + perto * 0.24 + (dentro ? 0.5 : 0)})`, dentro ? 2 : 1, 0, PONTOS);
      if (e.luz < 0.02) return;
      const n = Math.max(1, Math.round(PONTOS * e.corre));
      traco(e, `rgba(233,200,130,${0.2 * e.luz})`, Math.max(4, esc * 0.035), 0, n); traco(e, `rgba(255,238,196,${0.95 * e.luz})`, 2, 0, n);
      if (!calmo.matches) { const u = (agora / 2600 + e.az) % 1 * PONTOS, i = Math.floor(u), f = u - i, a = e.pts[i], b = e.pts[Math.min(PONTOS, i + 1)]; if (e.corre === 1) brilho(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 9, '255,244,214', 0.9 * e.luz); }
    });

    const pulso = feixe(1) + feixe(-1);
    brilho(cx, cy, esc * (0.62 + clarao * 0.5), '150,136,255', 0.42 + pulso * 0.14 + clarao * 0.3); brilho(cx, cy, esc * (0.2 + pulso * 0.05 + clarao * 0.14), '226,221,255', 0.75);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, esc * 0.045), 0, 7); ctx.fill();

    const [ox, oy] = origem();
    if (sinal) {
      sinal.t += dt / 0.7; const t = Math.min(1, sinal.t), q = t * t;
      const g = ctx.createLinearGradient(ox, oy, cx, cy); g.addColorStop(Math.max(0, q - 0.35), 'rgba(233,220,174,0)'); g.addColorStop(q, 'rgba(255,240,200,.8)'); g.addColorStop(Math.min(1, q + 0.001), 'rgba(255,240,200,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(cx, cy); ctx.stroke(); brilho(ox + (cx - ox) * q, oy + (cy - oy) * q, 12, '255,240,200', 0.9);
      if (t === 1) { sinal.lista.forEach((e, i) => { e.alvo = 1; e.corre = -i * 0.16; }); clarao = 1; ondas.push({ r: 0.1, v: 1.1, a: 0.6 }); sinal = null; }
    }
    if (escudo) {
      escudo.t += dt / 1.6; const t = escudo.t, a = Math.atan2(oy - cy, ox - cx), R = esc * 1.55, bx = cx + Math.cos(a) * R, by = cy + Math.sin(a) * R, u = Math.min(1, t * 2.4); ctx.lineWidth = 1.5;
      if (u < 1) brilho(ox + (bx - ox) * u, oy + (by - oy) * u, 11, '255,190,110', 0.9);
      else { const f = Math.max(0, 1 - (t - 0.42) / 1.6); ctx.strokeStyle = `rgba(255,171,61,${0.75 * f})`; ctx.beginPath(); ctx.arc(cx, cy, R, a - 0.75, a + 0.75); ctx.stroke(); brilho(bx, by, 46, '255,171,61', 0.45 * f); if (f === 0) escudo = null; }
    }
    posicionar();
  }
  // Nomes: o do mouse, os acesos e depois os assuntos. Quem bate em outro some.
  function posicionar() {
    const [cx, cy, esc] = centro, cel = celular(), postas = [[cx - esc * 0.2, cy, esc * 0.4]], esquerda = cel ? 4 : Math.min(600, W * 0.48) + 8, cima = cel ? H * 0.12 : 4, baixo = cel ? H * (0.72 - 0.41 * conversa) : H;
    const por = (el, x, y, op) => {
      const w = el.offsetWidth, h = 17; x += (x - cx) * 0.06; y += (y - cy) * 0.12;
      const fora = x > cx ? [[x + 8, y], [x - w / 2, y + 16], [x - w / 2, y - 16], [x - w - 8, y]] : [[x - w - 8, y], [x - w / 2, y + 16], [x - w / 2, y - 16], [x + 8, y]];
      const vaga = fora.find(([px, py]) => px > esquerda && px + w < W - 8 && py - 8 > cima && py + 8 < baixo && !postas.some(([a, b, c]) => px < a + c + 6 && px + w + 6 > a && Math.abs(py - b) < h));
      el.style.opacity = vaga ? op : 0; if (vaga) { postas.push([...vaga, w]); el.style.transform = `translate(${vaga[0].toFixed(1)}px,${(vaga[1] - 8).toFixed(1)}px)`; }
    };
    if (sobre) por(sobre.el, sobre.x, sobre.y, 1);
    [...arcos].sort((a, b) => b.luz - a.luz).forEach((e) => { e.el.className = e.luz > 0.3 || e === sobre ? 'acesa' : ''; if (e !== sobre) { if (e.luz > 0.3) por(e.el, e.x, e.y, 1); else e.el.style.opacity = 0; } });
    grupos.forEach((g) => { if (cel && conversa > 0.05) { g.el.style.opacity = 0; return; } const [x, y, z] = projetar(linha(g.az, 1.5, Math.PI / 2)); por(g.el, x, y, 0.6 + (1.5 - z) * 0.13); });
  }

  // O arco mais perto do ponto, medido em toda a linha e não só na ponta.
  const achar = (x, y) => { let m = null, d = 13; arcos.forEach((e) => e.pts.forEach((p, i) => { if (i < 9 || i > PONTOS - 9) return; const q = Math.hypot(p[0] - x, p[1] - y) - e.luz * 3; if (q < d) { d = q; m = e; } })); return m; };
  tela.addEventListener('pointerdown', (ev) => { arrasto = { x: ev.clientX, y: ev.clientY, g: giro, i: incl, andou: 0 }; tela.setPointerCapture(ev.pointerId); });
  tela.addEventListener('pointermove', (ev) => {
    if (arrasto) { const dx = ev.clientX - arrasto.x, dy = ev.clientY - arrasto.y; arrasto.andou = Math.max(arrasto.andou, Math.hypot(dx, dy)); giro = arrasto.g - dx * 0.005; incl = Math.max(-0.9, Math.min(1.1, arrasto.i + dy * 0.004)); return; }
    sobre = achar(ev.clientX, ev.clientY); tela.style.cursor = sobre ? 'pointer' : 'grab';
  });
  tela.addEventListener('pointerup', (ev) => { const a = arrasto; arrasto = null; if (a && a.andou < 6) { const e = achar(ev.clientX, ev.clientY); if (e) aoEscolher(e.t.id); } if (ev.pointerType !== 'mouse') sobre = null; });
  tela.addEventListener('pointercancel', () => { arrasto = null; });
  tela.addEventListener('pointerleave', () => { sobre = null; });
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(medir, 120); });
  medir(); requestAnimationFrame(quadro);

  const apagar = () => { arcos.forEach((e) => { e.alvo = 0; }); sinal = null; escudo = null; };
  return {
    acender(ids) {
      apagar(); const lista = ids.map((id) => arcos.find((e) => e.t.id === id)).filter(Boolean);
      if (calmo.matches) lista.forEach((e) => { e.alvo = 1; e.corre = 1; }); else sinal = { t: 0, lista };
    },
    pensar(sim) { pensando = sim; if (sim) apagar(); }, // o núcleo respira enquanto a nuvem trabalha
    bloquear() { apagar(); if (!calmo.matches) escudo = { t: 0 }; },
    apontar(id) { sobre = id ? arcos.find((e) => e.t.id === id) : null; },
    apagar,
  };
}
