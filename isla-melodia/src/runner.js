/* ============================================================
   Isla Melodía — Carrera de las Respuestas (modo de acción)
   El personaje corre por la isla: cambia de carril, salta troncos,
   recoge notas y cruza la puerta con la respuesta correcta.
   La pista sale de una «semilla»: con el mismo código de reto,
   dos niños corren exactamente la misma pista (sin servidor).
   ============================================================ */

const RUN_GATES = 8;          // puertas (preguntas) por carrera
const GATE_GAP = 170;         // distancia entre puertas
const READ_ZONE = 150;        // la pregunta aparece a esta distancia
const ZVIS = 115;             // distancia visible
const LANE_VARS = ['--coral', '--sun', '--sea'];
const LANE_NAMES = ['izquierda', 'centro', 'derecha'];
let RUN = { phase: 'menu' };

function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ---------- Códigos de reto: ANIMAL-XXXX-XXXXX (semilla + puntos + animal + control) ---------- */
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const plainName = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
function encodeChallenge(seed, score, av) {
  const ai = Math.max(0, BASES.findIndex(b => b[0] === av));
  const base = (ai * 100000 + Math.min(99999, Math.max(0, Math.round(score)))) * 65536 + seed;
  let v = base * 31 + (base % 31), s = '';
  while (v > 0) { s = B32[v % 32] + s; v = Math.floor(v / 32); }
  s = s.padStart(9, '0');
  return `${plainName(BASES[ai][1])}-${s.slice(0, 4)}-${s.slice(4)}`;
}
function decodeChallenge(code) {
  const raw = String(code || '').toUpperCase().replace(/\s+/g, '').replace(/[^A-Z0-9-]/g, '');
  const parts = raw.split('-').filter(Boolean);
  if (!parts.length) return null;
  const body = (parts.length > 1 && /[A-Z]{3,}/.test(parts[0]) && !/\d/.test(parts[0]) ? parts.slice(1) : parts).join('')
    .replace(/O/g, '0').replace(/[IL]/g, '1');
  if (body.length < 6 || body.length > 10) return null;
  let v = 0;
  for (const ch of body) { const i = B32.indexOf(ch); if (i < 0) return null; v = v * 32 + i; }
  const c = v % 31, base = (v - c) / 31;
  if (!Number.isInteger(base) || base % 31 !== c) return null;
  const seed = base % 65536, rest = Math.floor(base / 65536), score = rest % 100000, ai = Math.floor(rest / 100000);
  if (ai >= BASES.length) return null;
  return { seed, score, av: BASES[ai][0], name: BASES[ai][1] };
}

/* ---------- Pista (determinista según la semilla) ---------- */
function buildTrack(seed) {
  const rng = mulberry32(seed * 7919 + 17), objs = [];
  const gates = Array.from({ length: RUN_GATES }, (_, i) => 130 + i * GATE_GAP);
  const finish = gates[gates.length - 1] + 70;
  const nearGate = d => gates.some(g => d > g - READ_ZONE + 20 && d < g + 14);
  for (let d = 26; d < finish - 10; d += 9 + Math.floor(rng() * 7)) {
    if (nearGate(d)) {
      // en la zona de lectura solo hay notas: el niño se concentra en la pregunta
      if (rng() < 0.35) objs.push({ k: 'coin', lane: Math.floor(rng() * 3) - 1, d });
      continue;
    }
    const r = rng();
    if (r < 0.42) { const lane = Math.floor(rng() * 3) - 1; for (let j = 0; j < 4; j++) objs.push({ k: 'coin', lane, d: d + j * 3 }); d += 9; }
    else if (r < 0.68) objs.push({ k: 'rock', lane: Math.floor(rng() * 3) - 1, d });
    else if (r < 0.86) objs.push({ k: 'log', lane: Math.floor(rng() * 3) - 1, d });
    else { const free = Math.floor(rng() * 3) - 1; [-1, 0, 1].filter(l => l !== free).forEach(l => objs.push({ k: 'rock', lane: l, d })); d += 6; }
  }
  return { objs, gates: gates.map(d => ({ d, q: null, done: false })), finish };
}

/* ---------- Preguntas: siempre 3 opciones (una por carril) ---------- */
function runQ() {
  const p = P(), idx = solvedAll(p) >= 15 ? 6 : 2;
  let q = null;
  for (let i = 0; i < 14; i++) {
    q = makeQ(pick(ZONES), p, idx, RUN.excl);
    if (q.type === 'order') continue;
    if (q.type === 'num') { const n = Number(q.correct); q = { ...q, type: 'choice', correct: fmt(n), wrongs: numWrongs(n) }; }
    const w = [...new Set(q.wrongs)].filter(x => x !== q.correct);
    if (w.length < 2 && i < 13) continue;
    q.opts = shuffle([q.correct, ...shuffle(w).slice(0, 2)]);
    break;
  }
  return q;
}

/* ---------- Inicio / fin ---------- */
function runStart(challenge) {
  const p = P(); ac();
  const seed = challenge ? challenge.seed : R(0, 65535);
  const track = buildTrack(seed);
  RUN = {
    phase: 'play', challenge, seed, track, objs: track.objs.map(o => ({ ...o })),
    t: 0, z: 0, speed: 20, lane: 0, x: 0, jump: 0, stumble: 0, turbo: 0,
    coins: 0, correct: 0, combo: 0, bestCombo: 0, score: 0, gateIdx: 0, excl: new Set(),
    fb: null, paused: false, parts: [], deco: [], decoNext: 0, banner: null, raf: 0, last: 0, earned: 0,
  };
  [p.avatar, '🎵', '🪨', '🪵', '🏁', '🌴', '🌺', '🐚', '🦀', '☀️', '🌙', '☁️', '❄️', ...seasonNow().deco, ...Object.values(p.look || {}).map(id => WEAR[id] && WEAR[id].e)].filter(Boolean).forEach(feImg);
  for (let d = 0; d < ZVIS; d += 14) RUN.deco.push({ d, side: Math.random() < 0.5 ? -1 : 1, e: pick(['🌴', '🌴', '🌺', '🌴', '🪨']) });
  go('run');
}
function runEnd() {
  const p = P(), r = RUN;
  r.phase = 'end';
  stopFiesta();
  r.earned = r.correct * 2 + Math.floor(r.coins / 5) + (r.correct === RUN_GATES ? 5 : 0);
  p.notes += r.earned;
  r.prevBest = p.runBest || 0;
  p.runBest = Math.max(p.runBest || 0, Math.round(r.score));
  p.runs = (p.runs || 0) + 1;
  r.code = encodeChallenge(r.seed, r.score, p.avatar);
  const d = dayStr();
  if (p.streak.last !== d) { p.streak.n = p.streak.last === yesterday() ? p.streak.n + 1 : 1; p.streak.last = d; }
  r.rankUp = checkRank(p);
  save(); sfx.fanfare();
  if (r.correct >= 6 || (r.challenge && r.score > r.challenge.score)) setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 140), 150);
  render();
}

/* ---------- Bucle del juego ---------- */
function runCanvasInit() {
  const cv = document.getElementById('run-cv'); if (!cv) return;
  const wrap = cv.parentElement;
  const W = wrap.clientWidth, H = Math.round(Math.min(W * 1.45, Math.max(360, innerHeight - 250)));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cs = getComputedStyle(document.documentElement), col = n => cs.getPropertyValue(n).trim();
  const dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  RUN.view = { cv, ctx, W, H, dark, c: { sea: col('--sea'), seaDeep: col('--sea-deep'), sand: col('--sand'), sand2: col('--sand-2'), lanes: LANE_VARS.map(col), ink: col('--ink') } };
  bindRunControls(cv);
  runMusic(true);
  RUN.last = performance.now();
  cancelAnimationFrame(RUN.raf);
  const loop = now => {
    if (V.name !== 'run' || RUN.phase !== 'play') { runMusic(false); return; }
    const dt = Math.min(0.05, (now - RUN.last) / 1000); RUN.last = now;
    if (!RUN.paused) runTick(dt);
    if (RUN.phase === 'play') { runDraw(); RUN.raf = requestAnimationFrame(loop); }
  };
  RUN.raf = requestAnimationFrame(loop);
  runHud(true);
}
function runMusic(on) {
  if (!on) { stopFiesta(); return; }
  if (!S.sound) return;
  const a = ac(); if (!a || MUS.on) return;
  MUS.inst = new Set(['🥁', '🎸', '🎹', '🎺']); MUS.bpm = 126;
  MUS.master = a.createGain(); MUS.master.gain.value = 0.45; MUS.master.connect(a.destination);
  MUS.on = true; MUS.step = 0; MUS.next = a.currentTime + 0.08; MUS.timer = setInterval(scheduleMusic, 25);
}

function runTick(dt) {
  const r = RUN, p = P();
  r.t += dt;
  const g = r.track.gates[r.gateIdx];
  const ahead = g ? g.d - r.z : Infinity;
  // pregunta nueva cuando la puerta entra en la zona de lectura
  if (g && !g.q && ahead <= READ_ZONE) {
    g.q = runQ();
    const len = g.q.q.length + g.q.opts.join('').length * 0.6;
    g.readTime = Math.min(13, Math.max(5.5, 3.2 + len / 15)) * (p.grade <= 3 ? 1.25 : 1);
    g.readSpeed = READ_ZONE / g.readTime;
    if (g.q.auto) setTimeout(() => speak(g.q.say, 'en'), 250);
    runHud();
  }
  const cruise = 22 + r.gateIdx * 1.6;
  let target = g && g.q && ahead <= READ_ZONE ? g.readSpeed : cruise;
  if (r.turbo > 0) { target = Math.max(target, cruise) * 1.55; r.turbo -= dt; }
  if (r.stumble > 0) { target *= 0.35; r.stumble -= dt; }
  r.speed += (target - r.speed) * Math.min(1, dt * 4);
  r.z += r.speed * dt;
  r.score += r.speed * dt * 0.5;
  r.x += (r.lane - r.x) * Math.min(1, dt * 14);
  if (r.jump > 0) r.jump = Math.max(0, r.jump - dt);

  // objetos: notas, rocas, troncos
  const pl = Math.round(r.x);
  for (const o of r.objs) {
    if (o.hit) continue;
    const z = o.d - r.z;
    if (z < -3) { o.hit = true; continue; }
    if (z <= 1.2 && z > -1.5 && o.lane === pl) {
      if (o.k === 'coin') { o.hit = true; r.coins++; r.score += 10; sfx.play(t => tone(mtof(91), t, 0.07, 'square', 0.035)); sparkle(o); }
      else if (o.k === 'rock' || (o.k === 'log' && r.jump <= 0.12)) { o.hit = true; if (r.stumble <= 0) runStumble(); }
    }
  }
  // puerta de respuesta
  if (g && g.q && ahead <= 0 && !g.done) {
    g.done = true; r.gateIdx++;
    const lane = Math.round(r.x), opt = g.q.opts[lane + 1], ok = opt === g.q.correct;
    recordAnswer(g.q, ok);
    if (ok) {
      r.correct++; r.combo++; r.bestCombo = Math.max(r.bestCombo, r.combo);
      r.turbo = 1.6; r.score += 100 + Math.min(r.combo, 6) * 25;
      sfx.ok(); buzz(25);
      const v = r.view; confettiAt(v.W / 2 + r.x * v.W * 0.3, v.H * 0.78, 60);
      r.fb = { ok: true, text: `${pick(['¡Turbo!', '¡Bien!', '¡Correcto!', '¡Genial!'])}${r.combo >= 2 ? ` Racha x${r.combo} 🔥` : ''}`, until: r.t + 1.6 };
      if (g.q.sayAfter && g.q.lang === 'en') setTimeout(() => speak(g.q.sayAfter, 'en'), 200);
    } else {
      r.combo = 0; runStumble(true);
      r.fb = { ok: false, text: `Era: ${g.q.correct}`, until: r.t + 3.2 };
    }
    save(); runHud();
  }
  if (r.fb && r.t > r.fb.until) { r.fb = null; runHud(); }
  // decorado
  while (r.decoNext < r.z + ZVIS) { r.deco.push({ d: r.decoNext + ZVIS, side: Math.random() < 0.5 ? -1 : 1, e: Math.random() < 0.35 ? pick(seasonNow().deco) : pick(['🌴', '🌴', '🌺', '🌴', '🐚', '🦀']) }); r.decoNext += 9 + Math.random() * 10; }
  r.deco = r.deco.filter(o => o.d - r.z > -5);
  // partículas
  r.parts = r.parts.filter(q => (q.life -= dt) > 0);
  r.parts.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 520 * dt; });
  // HUD numérico
  if (!r.hudT || r.t - r.hudT > 0.15) { r.hudT = r.t; const sc = document.getElementById('run-score'); if (sc) sc.textContent = Math.round(r.score); const cn = document.getElementById('run-coins'); if (cn) cn.textContent = r.coins; }
  if (r.z >= r.track.finish) runEnd();
}
function runStumble(big) {
  RUN.stumble = big ? 1.1 : 0.8; buzz([40, 30, 40]);
  sfx.play(t => { tone(mtof(50), t, 0.15, 'sine', 0.12); tone(mtof(45), t + 0.1, 0.2, 'sine', 0.1); });
}
function sparkle(o) {
  const v = RUN.view; if (!v) return;
  const x = v.W / 2 + o.lane * v.W * 0.3, y = v.H * 0.82;
  for (let i = 0; i < 6; i++) RUN.parts.push({ x, y, vx: (Math.random() - 0.5) * 160, vy: -120 - Math.random() * 160, life: 0.45, c: '#FFD34D', s: 4 });
}
function confettiAt(x, y, n) {
  const cols = RUN.view ? RUN.view.c.lanes.concat(['#FFFFFF', '#7CCB6B']) : ['#FF6B57', '#FFC233', '#13A0AF'];
  for (let i = 0; i < n; i++) RUN.parts.push({ x, y, vx: (Math.random() - 0.5) * 520, vy: -260 - Math.random() * 380, life: 0.9 + Math.random() * 0.5, c: pick(cols), s: 4 + Math.random() * 4 });
}

/* ---------- Ilustraciones para el lienzo ---------- */
const FE_IMG = new Map();
function feImg(e) {
  if (!FE_IMG.has(e)) {
    const src = feSrc(e); if (!src) { FE_IMG.set(e, null); return null; }
    const im = new Image(); im.decoding = 'async'; im.src = src; im.onerror = () => FE_IMG.set(e, null); FE_IMG.set(e, im);
  }
  const im = FE_IMG.get(e);
  return im && im.complete && im.naturalWidth ? im : null;
}

/* ---------- Dibujo en perspectiva ---------- */
function runDraw() {
  const r = RUN, v = r.view, ctx = v.ctx, W = v.W, H = v.H, p = P();
  const hy = H * 0.27, laneW = W * 0.3, cx = W / 2;
  const sc = z => 1 / (1 + Math.max(-0.9, z) / 11);
  const Y = z => hy + (H - hy) * sc(z);
  const X = (lane, z) => cx + lane * laneW * sc(z);
  // cielo
  const sky = ctx.createLinearGradient(0, 0, 0, hy);
  if (v.dark) { sky.addColorStop(0, '#0B1630'); sky.addColorStop(1, '#2A3D6B'); } else { sky.addColorStop(0, '#7FD3F0'); sky.addColorStop(1, '#FFE4B0'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hy + 1);
  // sol o luna y nubes
  ctx.font = `${Math.round(W * 0.13)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(v.dark ? '🌙' : '☀️', W * 0.8, hy * 0.45);
  ctx.font = `${Math.round(W * 0.09)}px serif`;
  ctx.fillText('☁️', ((W * 0.2 - r.t * 8) % (W + 80) + W + 80) % (W + 80) - 40, hy * 0.3);
  ctx.fillText('☁️', ((W * 0.62 - r.t * 5) % (W + 80) + W + 80) % (W + 80) - 40, hy * 0.62);
  if (seasonNow().fx === 'snow') { ctx.font = `${Math.round(W * 0.04)}px serif`; for (let i = 0; i < 14; i++) { const x = (i * 97 + Math.sin(r.t + i) * 20) % W, y = ((i * 53 + r.t * 40) % (H * 0.95)); ctx.fillStyle = '#000'; ctx.fillText('❄️', x, y); } }
  // mar
  ctx.fillStyle = v.c.sea; ctx.fillRect(0, hy, W, H - hy);
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const z = ((i * 13 - r.z * 0.6) % 117 + 117) % 117, y = Y(z), w = 26 * sc(z) * 3;
    for (const side of [-1, 1]) { const x = cx + side * (laneW * 1.9 + i * 6) * sc(z) + side * 30 * sc(z); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 6 * sc(z), x + w, y); ctx.stroke(); }
  }
  // camino de arena con franjas
  const seg = 5, off = r.z % (seg * 2);
  for (let z = ZVIS - off; z > -seg * 2; z -= seg) {
    const z2 = z + seg, y1 = Y(Math.max(z, -1)), y2 = Y(z2);
    const w1 = laneW * 1.62 * sc(Math.max(z, -1)), w2 = laneW * 1.62 * sc(z2);
    ctx.fillStyle = Math.floor((z + r.z) / seg) % 2 ? v.c.sand : v.c.sand2;
    ctx.beginPath(); ctx.moveTo(cx - w1, y1); ctx.lineTo(cx + w1, y1); ctx.lineTo(cx + w2, y2); ctx.lineTo(cx - w2, y2); ctx.fill();
  }
  // líneas de carril
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let z = ZVIS - (r.z % 10); z > 0; z -= 10) {
    for (const b of [-0.5, 0.5]) { const s1 = sc(z), s2 = sc(z + 4); ctx.beginPath(); ctx.moveTo(cx + b * laneW * s1 - 2 * s1, Y(z)); ctx.lineTo(cx + b * laneW * s1 + 2 * s1, Y(z)); ctx.lineTo(cx + b * laneW * s2 + 2 * s2, Y(z + 4)); ctx.lineTo(cx + b * laneW * s2 - 2 * s2, Y(z + 4)); ctx.fill(); }
  }
  // lista de cosas a dibujar (de lejos a cerca)
  const list = [];
  for (const o of r.deco) { const z = o.d - r.z; if (z < ZVIS && z > -4) list.push({ z, f: () => emoji(o.e, cx + o.side * laneW * 2.15 * sc(z), Y(z), laneW * 1.05 * sc(z), true) }); }
  for (const o of r.objs) {
    if (o.hit) continue; const z = o.d - r.z; if (z >= ZVIS || z < -3) continue;
    const e = o.k === 'coin' ? '🎵' : o.k === 'rock' ? '🪨' : '🪵';
    const size = laneW * (o.k === 'coin' ? 0.42 : o.k === 'log' ? 0.62 : 0.66) * sc(z);
    const bob = o.k === 'coin' ? Math.sin(r.t * 6 + o.d) * size * 0.12 + size * 0.3 : 0;
    list.push({ z, f: () => emoji(e, X(o.lane, z), Y(z) - bob, size, true) });
  }
  const g = r.track.gates[r.gateIdx];
  if (g && g.q) { const z = g.d - r.z; if (z < ZVIS) list.push({ z, f: () => drawGate(g, z) }); }
  const fz = r.track.finish - r.z;
  if (fz < ZVIS) list.push({ z: fz, f: () => { const s = sc(fz); ctx.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#222' : '#fff'; ctx.fillRect(cx - laneW * 1.6 * s + i * laneW * 3.2 * s / 12, Y(fz) - 8 * s, laneW * 3.2 * s / 12, 8 * s); } emoji('🏁', cx - laneW * 1.7 * s, Y(fz) - laneW * 0.4 * s, laneW * 0.7 * s); emoji('🏁', cx + laneW * 1.7 * s, Y(fz) - laneW * 0.4 * s, laneW * 0.7 * s); } });
  list.sort((a, b) => b.z - a.z).forEach(o => o.f());
  // jugador
  const pz = 2.5, ps = sc(pz), size = laneW * 0.95 * ps;
  const px = cx + r.x * laneW * ps, gy = Y(pz);
  const jumpH = r.jump > 0 ? Math.sin(Math.PI * (1 - r.jump / 0.75)) * size * 1.1 : 0;
  const bobY = r.stumble > 0 ? 0 : Math.abs(Math.sin(r.t * 14)) * size * 0.08;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(px, gy, size * 0.42 * (1 - jumpH / (size * 3)), size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(px, gy - size * 0.55 - jumpH - bobY);
  if (r.stumble > 0) ctx.rotate(Math.sin(r.t * 26) * 0.5); else ctx.rotate((r.lane - r.x) * -0.35);
  emoji(p.avatar, 0, 0, size);
  const L = p.look || {};
  if (L.head && WEAR[L.head]) emoji(WEAR[L.head].e, 0, -size * 0.52, size * 0.5);
  if (L.hand && WEAR[L.hand]) emoji(WEAR[L.hand].e, size * 0.48, size * 0.22, size * 0.42);
  ctx.restore();
  if (r.turbo > 0) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = Math.random() * W, y = hy + Math.random() * (H - hy); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x - cx) * 0.12, y + 40); ctx.stroke(); } }
  // partículas
  for (const q of r.parts) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = q.c; ctx.fillRect(q.x, q.y, q.s, q.s * 1.4); }
  ctx.globalAlpha = 1;

  function emoji(e, x, y, s, base) {
    if (s < 3) return;
    const img = feImg(e);
    if (img) { const w = s * 1.12; ctx.globalAlpha = 1; ctx.drawImage(img, x - w / 2, base ? y - w : y - w / 2, w, w); return; }
    ctx.font = `${Math.round(s)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = base ? 'bottom' : 'middle';
    ctx.fillStyle = '#000'; ctx.globalAlpha = 1;
    ctx.fillText(e, x, y);
  }
  function drawGate(g, z) {
    const s = sc(z), y = Y(z), h = laneW * 0.62 * s, post = laneW * 0.55 * s;
    for (let i = 0; i < 3; i++) {
      const x = X(i - 1, z), w = laneW * 0.9 * s, opt = g.q.opts[i];
      if (opt == null) continue;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x - w / 2 + 2, y - post - h + 3, w, h);
      ctx.fillStyle = v.c.lanes[i]; roundRect(x - w / 2, y - post - h, w, h, 8 * s); ctx.fill();
      ctx.fillStyle = '#5A3B1E'; ctx.fillRect(x - w / 2 + 3 * s, y - post, 5 * s, post); ctx.fillRect(x + w / 2 - 8 * s, y - post, 5 * s, post);
      ctx.fillStyle = '#16323F';
      const emo = g.q.emojiOpts;
      const fs = Math.max(7, (emo ? 0.42 : 0.15) * laneW * s);
      ctx.font = `800 ${Math.round(fs)}px Nunito, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (emo && feImg(opt)) { const sz = Math.min(w * 0.7, h * 0.8); ctx.drawImage(feImg(opt), x - sz / 2, y - post - h / 2 - sz / 2, sz, sz); continue; }
      const lines = wrapText(String(opt), w * 0.88, 3);
      lines.forEach((ln, k) => ctx.fillText(ln, x, y - post - h / 2 + (k - (lines.length - 1) / 2) * fs * 1.08));
    }
  }
  function roundRect(x, y, w, h, rr) { ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }
  function wrapText(t, maxW, maxL) {
    const words = t.split(' '), out = []; let cur = '';
    for (const wd of words) { const tryS = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tryS).width > maxW && cur) { out.push(cur); cur = wd; } else cur = tryS; }
    if (cur) out.push(cur);
    return out.slice(0, maxL);
  }
}

/* ---------- Controles: botones, deslizar y teclado ---------- */
function runMove(d) { if (RUN.phase !== 'play' || RUN.paused) return; RUN.lane = Math.max(-1, Math.min(1, RUN.lane + d)); runLaneHud(); sfx.play(t => tone(mtof(79 + d * 2), t, 0.05, 'sine', 0.04)); }
function runJump() { if (RUN.phase !== 'play' || RUN.paused || RUN.jump > 0) return; RUN.jump = 0.75; sfx.play(t => { tone(mtof(72), t, 0.08, 'triangle', 0.08); tone(mtof(84), t + 0.06, 0.1, 'triangle', 0.07); }); }
function bindRunControls(cv) {
  let sx = 0, sy = 0, st = 0;
  cv.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = performance.now(); });
  cv.addEventListener('pointerup', e => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) runMove(dx > 0 ? 1 : -1);
    else if (dy < -28) runJump();
    else if (performance.now() - st < 300) { const rect = cv.getBoundingClientRect(), fx = (e.clientX - rect.left) / rect.width; if (fx < 0.33) runMove(-1); else if (fx > 0.67) runMove(1); else runJump(); }
  });
  document.querySelectorAll('[data-run]').forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault(); const k = b.dataset.run;
    if (k === 'L') runMove(-1); else if (k === 'R') runMove(1); else if (k === 'J') runJump();
  }));
}
document.addEventListener('keydown', e => {
  if (V.name !== 'run' || RUN.phase !== 'play') return;
  if (e.key === 'ArrowLeft') runMove(-1); else if (e.key === 'ArrowRight') runMove(1); else if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); runJump(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && RUN.phase === 'play') { RUN.paused = true; runHud(); } });

/* ---------- HUD (HTML encima del lienzo) ---------- */
function runHud() {
  const el = document.getElementById('run-banner'); if (!el) return;
  const r = RUN, g = r.track.gates[r.gateIdx];
  document.getElementById('run-dots').innerHTML = r.track.gates.map((x, i) => `<i class="${i < r.gateIdx ? 'done' : i === r.gateIdx ? 'now' : ''}"></i>`).join('');
  if (r.paused) { el.innerHTML = `<div class="rb-pause"><b>Pausa</b><button class="btn primary" data-a="runResume">Seguir corriendo</button><button class="btn ghost" data-a="runQuit">Salir</button></div>`; el.hidden = false; return; }
  if (r.fb) { el.innerHTML = `<div class="rb-fb ${r.fb.ok ? 'ok' : 'ko'}">${esc(r.fb.text)}</div>`; fluentize(el); el.hidden = false; return; }
  if (g && g.q) {
    const q = g.q, subj = SUBJECTS[q.s];
    el.innerHTML = `<div class="rb-q"><span class="chip">${subj.icon} ${subj.name}</span><button class="icon-btn small" data-a="runSpeak" aria-label="Escuchar">🔊</button>
      ${q.big ? `<div class="rb-big">${esc(q.big)}</div>` : ''}<p lang="${q.lang}">${fmtQ(q.q)}</p>
      <div class="rb-opts ${q.emojiOpts ? 'emo' : ''}">${q.opts.map((o, i) => `<button type="button" class="rb-opt ${Math.round(r.lane) === i - 1 ? 'on' : ''}" data-lane="${i - 1}" style="--lc:var(${LANE_VARS[i]})" aria-label="Elegir: ${esc(o)} (carril ${LANE_NAMES[i]})">${esc(o)}</button>`).join('')}</div>
      <p class="rb-help">Toca tu respuesta o corre hacia su puerta</p></div>`;
    fluentize(el); el.hidden = false;
    // Tocar una respuesta lleva al personaje a su carril
    el.querySelectorAll('[data-lane]').forEach(b => b.addEventListener('pointerdown', e => {
      e.preventDefault(); if (RUN.paused) return;
      const to = +b.dataset.lane; if (to !== RUN.lane) { RUN.lane = to; sfx.play(t => tone(mtof(79 + to * 2), t, 0.06, 'sine', 0.05)); }
      runLaneHud();
    }));
    return;
  }
  el.hidden = true; el.innerHTML = '';
}
function runLaneHud() { document.querySelectorAll('.rb-opt').forEach(b => b.classList.toggle('on', +b.dataset.lane === RUN.lane)); }
function recordAnswer(q, ok) {
  const p = P();
  const st = p.stats[q.s] || (p.stats[q.s] = { ok: 0, ko: 0, t: {} });
  const tt = st.t[q.t] || (st.t[q.t] = [0, 0]);
  if (ok) { st.ok++; tt[0]++; } else { st.ko++; tt[1]++; reviewAdd(p, q); }
  if (q.id && !/^(m|n\d):/.test(q.id)) p.seen[q.id] = (p.seen[q.id] || 0) + 1;
}

/* ---------- Pantalla ---------- */
function vRun(p) {
  const r = RUN;
  if (r.phase === 'play') {
    return `<main class="screen run-screen">
      <div class="run-top"><button class="icon-btn" data-a="runPause" aria-label="Pausa">⏸</button>
        <div class="run-dots" id="run-dots" aria-label="Puertas"></div>
        <span class="pill">⭐ <b id="run-score">0</b></span><span class="pill notes">🎵 <b id="run-coins">0</b></span></div>
      ${r.challenge ? `<p class="run-vs">Reto de ${r.challenge.av} ${esc(r.challenge.name)}: <b>${r.challenge.score}</b> puntos</p>` : ''}
      <div class="run-wrap"><canvas id="run-cv" aria-label="Pista de la carrera: desliza para cambiar de carril y hacia arriba para saltar"></canvas>
        <div class="run-banner" id="run-banner" aria-live="polite" hidden></div></div>
      <div class="run-ctrl"><button data-run="L" aria-label="Carril izquierdo">◀</button><button data-run="J" aria-label="Saltar">⤒</button><button data-run="R" aria-label="Carril derecho">▶</button></div>
    </main>`;
  }
  if (r.phase === 'end') {
    const ch = r.challenge, won = ch && r.score > ch.score, best = Math.round(r.score) > (r.prevBest || 0);
    return `<main class="screen">
      <section class="card run-end">
        <div class="duo">${charHTML(p, 'l', { dance: true })}<div class="burst" aria-hidden="true">🏁</div></div>
        <h2>${ch ? (won ? `¡Le has ganado a ${esc(ch.name)}!` : `${esc(ch.name)} gana esta vez`) : best ? '¡Nuevo récord!' : '¡Carrera terminada!'}</h2>
        <div class="run-stats">
          <div><b>${Math.round(r.score)}</b><span>puntos</span></div>
          <div><b>${r.correct}/${RUN_GATES}</b><span>puertas correctas</span></div>
          <div><b>${r.coins}</b><span>notas recogidas</span></div>
          <div><b>x${r.bestCombo}</b><span>mejor racha</span></div>
        </div>
        ${ch ? `<p class="fine">${esc(ch.name)} hizo ${ch.score} puntos. ${won ? `Le ganaste por ${Math.round(r.score) - ch.score}.` : `Te faltaron ${ch.score - Math.round(r.score) + 1} puntos. ¡Inténtalo otra vez!`}</p>` : `<p class="fine">Tu récord: ${p.runBest} puntos</p>`}
        <p class="gain">+${r.earned} notas ♪</p>
        ${r.rankUp != null ? `<div class="gift rankup"><span aria-hidden="true">🏅</span><div><b>¡Nuevo rango: ${RANKS[r.rankUp].n}!</b></div></div>` : ''}
      </section>
      <section class="card challenge">
        <h3>Reta a un amigo 🤝</h3>
        <p class="fine">Dale este código. Correrá la misma pista e intentará superar tus ${Math.round(r.score)} puntos.</p>
        <div class="code-box" id="ch-code">${esc(r.code)}</div>
        <button class="btn" data-a="shareCode">📤 Compartir código</button>
      </section>
      <div class="row"><button class="btn big primary" data-a="runAgain">🏃 Otra carrera</button>${ch ? `<button class="btn big" data-a="runRetry">Repetir el reto</button>` : ''}</div>
    </main>`;
  }
  return `<main class="screen">
    <section class="card run-menu">
      <div class="run-hero-art" aria-hidden="true">${charHTML(p, 'l', { dance: true })}<span class="rh-gates"><i style="--lc:var(--coral)">A</i><i style="--lc:var(--sun)">B</i><i style="--lc:var(--sea)">C</i></span></div>
      <h2>Carrera de las Respuestas</h2>
      <p>Corre por la isla, esquiva las rocas 🪨, salta los troncos 🪵 y recoge notas 🎵. Cuando llegue una pregunta, ¡cruza la puerta con la respuesta correcta para ganar un turbo!</p>
      <ul class="how"><li>◀ ▶ Desliza o toca los lados para cambiar de carril</li><li>⤒ Desliza hacia arriba para saltar</li></ul>
      ${p.runBest ? `<p class="fine">Tu récord: <b>${p.runBest}</b> puntos</p>` : ''}
      <button class="btn big primary" data-a="runGo">🏃 ¡A correr!</button>
    </section>
    <section class="card challenge">
      <h3>¿Tienes un código de reto?</h3>
      <p class="fine">Escribe el código que te dio tu amigo para correr su misma pista.</p>
      <label for="ch-input" class="sr">Código de reto</label>
      <input id="ch-input" placeholder="Por ejemplo: ZORRO-7K3P-Q2X4A" autocomplete="off" autocapitalize="characters" maxlength="24">
      <button class="btn" data-a="runChallenge">Aceptar el reto</button>
    </section>
  </main>`;
}

Object.assign(ACT, {
  runGo() { runStart(null); },
  runAgain() { runStart(null); },
  runRetry() { runStart(RUN.challenge); },
  runChallenge() {
    const c = decodeChallenge(document.getElementById('ch-input')?.value);
    if (!c) { toast('Ese código no es válido. Revisa que esté completo.'); return; }
    runStart(c);
  },
  runPause() { RUN.paused = !RUN.paused; RUN.last = performance.now(); runHud(); },
  runResume() { RUN.paused = false; RUN.last = performance.now(); runHud(); },
  runQuit() { cancelAnimationFrame(RUN.raf); RUN = { phase: 'menu' }; stopFiesta(); go('run'); },
  runSpeak() { const g = RUN.track.gates[RUN.gateIdx]; if (g && g.q) speak(g.q.say || g.q.q, g.q.say ? 'en' : g.q.lang); },
  shareCode() {
    const code = RUN.code, txt = `¡Te reto en la Carrera de Isla Melodía! Mi código: ${code}`;
    if (navigator.share) { navigator.share({ text: txt }).catch(() => {}); return; }
    try { navigator.clipboard.writeText(code).then(() => toast('Código copiado.'), () => toast('Apunta el código: ' + code)); } catch (e) { toast('Apunta el código: ' + code); }
  },
});

boot();
