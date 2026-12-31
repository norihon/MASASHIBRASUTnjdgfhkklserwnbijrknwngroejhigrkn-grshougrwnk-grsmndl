// ============================================================
//  ガチャ演出の強化（gacha_fx.js）
//  ・ためる → はじける → （SMMMMRのキャラが出たらカットイン）→ 1枚ずつめくる、の流れにしています
//  ・当たりの強さ（ランク0〜4）に応じて、色・光・音・揺れ・紙吹雪が派手になります
//  ・カットインは SMMMMR のキャラが出たときだけ入ります（キャラの画像・名前・必殺技名を使います）
//  ・画面をタップすると、いまの演出をとばせます（最後のタップで閉じます）
//  ・途中でエラーが起きたときは、元の結果画面（chars2.js の drawGachaRes）に自動で切り替わります
//
//  読み込み順：chars2.js のあとに読み込みます（index.html の script タグの順番）
// ============================================================

// ---------- 設定（ここを書き換えると演出が変わります） ----------
window.GACHA_FX = {
 charge: [.55, .9, 1.3, 1.8, 2.4],   // ため演出の長さ（秒）。出たものの最高ランク 0〜4 ごと
 burst:  [.35, .45, .55, .65, .8],   // はじける演出の長さ（秒）
 cutin: 2.7,                         // カットイン1回の長さ（秒）
 cutinMax: 3,                        // 1回のガチャで流すカットインの最大数（同じキャラは1回だけ）
 flipGap: .22,                       // 10連で1枚ずつめくる間隔（秒）
 tierCol: ['#cfe8ff', '#5cf', '#c78bff', '#ffd23c', '#ffd23c'],   // ランクごとの光の色（ランク4は虹色）
 // キャラごとのカットイン設定（キャラ名 : {line=決めゼリフ, sub=上の小さな英字, c1/c2=背景と帯の色}）
 // 書いていないキャラは、キャラの色と「◯◯が仲間になった！」で自動的に作られます
 cutins: {
  'まっちょまさし': { line: '筋肉は、裏切らない。', sub: 'MUSCLE POWER', c1: '#ffb347', c2: '#ff3b3b' }
 }
};

(function () {
const FX = window.GACHA_FX, TAU = 6.2832, FLIP = .3;
const GF = window.__GF = { on: false, clock: null, bus: null, f: {}, rv: [], flipT: [], rank: [], cuts: [], sk: 0, zm: 0, fl: 0, acc: 0 };
const _orig = drawGachaRes;

// ---------- ちいさな道具 ----------
const nowMs = () => GF.clock ? GF.clock() : performance.now();
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const eo3 = t => 1 - Math.pow(1 - t, 3);
const eoBack = t => { const c = 2.70158; return 1 + c * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2) };
const rbw = (off, l) => 'hsl(' + (((nowMs() / 6) + (off || 0)) % 360 | 0) + ',100%,' + (l || 66) + '%)';
const tierC = (t, off) => t >= 4 ? rbw(off) : FX.tierCol[t];
const rarC = (r, off) => r === 'SMMMMR' ? rbw(off) : ((CFG.rarity && CFG.rarity[r]) ? CFG.rarity[r].col : '#b4bccb');
function hexA(c, a) {
 let s = String(c).replace('#', ''); if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
 const n = parseInt(s, 16) || 0; return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
function tierOf(r) {
 if (r.k === 'char') return r.rar === 'SMMMMR' ? 4 : r.rar === 'SR' ? 3 : r.rar === 'R' ? 2 : 1;
 if (r.k === 'weapon') return 2;
 const l = r.l || 1; return l >= 5 ? 3 : l >= 3 ? 2 : l >= 2 ? 1 : 0;
}
function fitT(s, x, y, maxW, sz, al, c) { let f = sz; g.font = f + 'px Lubri,sans-serif'; while (f > 9 && g.measureText(s).width > maxW) { f--; g.font = f + 'px Lubri,sans-serif' } txt(s, x, y, f, al, c) }
function badge(x, y, w, h, r, fs, al) {
 g.font = fs + 'px Lubri,sans-serif'; w = Math.max(w, g.measureText(r).width + 14);
 if (al === 'right') x -= w; else if (al === 'center') x -= w / 2;
 rr(x, y, w, h, 5); g.fillStyle = 'rgba(8,12,24,.92)'; g.fill(); g.strokeStyle = rarC(r); g.lineWidth = 2; g.stroke(); g.lineWidth = 1;
 txt(r, x + w / 2, y + h / 2 + fs * .36, fs, 'center', rarC(r));
}
function star(x, y, r, rot) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * .7854, d = i % 2 ? r * .3 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) } g.closePath(); g.fill() }
function glowC(x, y, r, col, a) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [m, k] of [[2.4, .09], [1.7, .17], [1.2, .32]]) { g.globalAlpha = a * k * 3; g.fillStyle = col; g.beginPath(); g.arc(x, y, r * m, 0, 7); g.fill() } g.restore() }
function backdrop(a) { g.fillStyle = 'rgba(4,6,16,' + a + ')'; g.fillRect(-30, -30, W + 60, H + 60) }
function rays(cx, cy, n, len, rot, col, al, wd) {
 g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al;
 for (let i = 0; i < n; i++) {
  const a = rot + i * TAU / n; g.fillStyle = col === 'rb' ? 'hsl(' + ((i / n * 360 + nowMs() / 6) % 360 | 0) + ',100%,60%)' : col;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - wd) * len, cy + Math.sin(a - wd) * len); g.lineTo(cx + Math.cos(a + wd) * len, cy + Math.sin(a + wd) * len); g.closePath(); g.fill();
 }
 g.restore();
}
function bolt(x0, y0, a, len, col) {
 g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineWidth = 2.5; g.shadowColor = col; g.shadowBlur = 12; g.beginPath(); g.moveTo(x0, y0);
 let x = x0, y = y0; for (let d = 0; d < len; d += 26) { const j = (Math.random() - .5) * 30; x += Math.cos(a) * 26 - Math.sin(a) * j; y += Math.sin(a) * 26 + Math.cos(a) * j; g.lineTo(x, y) }
 g.stroke(); g.restore();
}
const vib = p => { try { navigator.vibrate && navigator.vibrate(p) } catch (e) { } };

// ---------- 粒（パーティクル）と輪 ----------
let PT = [], RG = [];
function emit(n, o) {
 for (let i = 0; i < n && PT.length < 600; i++) {
  const a = o.a === undefined ? Math.random() * TAU : o.a + (Math.random() - .5) * (o.spread || 0), s = o.v0 + Math.random() * (o.v1 - o.v0);
  PT.push({ x: o.x + (Math.random() - .5) * (o.rx || 0), y: o.y + (Math.random() - .5) * (o.ry || 0), vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g || 0, d: o.drag === undefined ? .985 : o.drag, t: 0, m: o.l0 + Math.random() * (o.l1 - o.l0), sz: o.s0 + Math.random() * (o.s1 - o.s0), col: Array.isArray(o.col) ? o.col[Math.random() * o.col.length | 0] : o.col, k: Array.isArray(o.k) ? o.k[Math.random() * o.k.length | 0] : (o.k || 'dot'), r: Math.random() * TAU, vr: (Math.random() - .5) * 10, h: Math.random() * 360 });
 }
}
function ring(x, y, col, max, w, life) { RG.push({ x, y, col, max, w: w || 8, t: 0, m: life || .7 }) }
function stepFx(dt) {
 for (const p of PT) { p.t += dt; const k = Math.pow(p.d, dt * 60); p.vx *= k; p.vy *= k; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt }
 PT = PT.filter(p => p.t < p.m); for (const q of RG) q.t += dt; RG = RG.filter(q => q.t < q.m);
}
function drawFx() {
 g.save(); g.globalCompositeOperation = 'lighter';
 for (const q of RG) { const u = q.t / q.m; g.globalAlpha = (1 - u) * .9; g.strokeStyle = q.col === 'rb' ? rbw(q.x) : q.col; g.lineWidth = q.w * (1 - u) + 1; g.beginPath(); g.arc(q.x, q.y, q.max * eo3(u), 0, 7); g.stroke() }
 for (const p of PT) {
  const u = p.t / p.m, al = Math.max(0, 1 - u * u), col = p.col === 'rb' ? 'hsl(' + ((p.h + nowMs() / 5) % 360 | 0) + ',100%,62%)' : p.col;
  g.globalAlpha = al; g.fillStyle = col; g.strokeStyle = col;
  if (p.k === 'dot') { g.beginPath(); g.arc(p.x, p.y, Math.max(.5, p.sz * (1 - u * .5)), 0, 7); g.fill() }
  else if (p.k === 'star') star(p.x, p.y, p.sz * (1 - u * .4), p.r);
  else if (p.k === 'streak') { g.lineWidth = Math.max(1, p.sz * .4); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .05, p.y - p.vy * .05); g.stroke() }
  else if (p.k === 'conf') { g.save(); g.globalCompositeOperation = 'source-over'; g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 1.7)); g.fillRect(-p.sz, -p.sz * .5, p.sz * 2, p.sz); g.restore() }
 }
 g.restore(); g.lineWidth = 1;
}

// ---------- 音（WebAudio でその場で合成。音量は設定のSE音量に従います） ----------
let NB = null;
function vol() { return typeof VOL.se === 'number' ? VOL.se : 1 }
function newBus() { try { if (GF.bus) { GF.bus.gain.setTargetAtTime(0, AC.currentTime, .03) } GF.bus = AC.createGain(); GF.bus.connect(AC.destination) } catch (e) { GF.bus = null } }
function tone(f0, t0, d, type, v, f1) {
 if (vol() <= 0 || !GF.bus) return;
 const o = AC.createOscillator(), n = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t0);
 if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + d);
 n.gain.setValueAtTime(1e-4, t0); n.gain.exponentialRampToValueAtTime(Math.max(1e-4, v * vol()), t0 + Math.min(.03, d * .3)); n.gain.exponentialRampToValueAtTime(1e-4, t0 + d);
 o.connect(n); n.connect(GF.bus); o.start(t0); o.stop(t0 + d + .05);
}
function sweep(f0, f1, t0, d, v, type) {
 if (vol() <= 0 || !GF.bus) return;
 const o = AC.createOscillator(), n = AC.createGain(); o.type = type || 'sawtooth'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + d);
 n.gain.setValueAtTime(1e-4, t0); n.gain.exponentialRampToValueAtTime(Math.max(1e-4, v * vol()), t0 + d * .92); n.gain.exponentialRampToValueAtTime(1e-4, t0 + d);
 o.connect(n); n.connect(GF.bus); o.start(t0); o.stop(t0 + d + .05);
}
function noise(t0, d, v, f0, f1) {
 if (vol() <= 0 || !GF.bus) return;
 if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++)a[i] = Math.random() * 2 - 1 }
 const s = AC.createBufferSource(), f = AC.createBiquadFilter(), n = AC.createGain(); s.buffer = NB; s.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + d);
 n.gain.setValueAtTime(Math.max(1e-4, v * vol()), t0); n.gain.exponentialRampToValueAtTime(1e-4, t0 + d); s.connect(f); f.connect(n); n.connect(GF.bus); s.start(t0); s.stop(t0 + d + .05);
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
function sfxCharge(tier, dur) {
 try {
  const t = AC.currentTime + .02; sweep(180, 1500, t, dur, .06, 'sawtooth'); sweep(90, 700, t, dur, .05, 'triangle');
  const N = 8 + tier * 4; for (let i = 0; i < N; i++) { const ti = dur * (1 - Math.pow(1 - i / N, 2)); tone(1400 + i * 45, t + ti, .05, 'square', .025) }
  if (tier >= 1) tone(1318, t + dur * .5, .35, 'sine', .08);
  if (tier >= 3) sweep(46, 110, t, dur, .22, 'sine');
 } catch (e) { }
}
function sfxBurst(tier) {
 try {
  const t = AC.currentTime + .01; tone(150, t, .5, 'sine', .45, 38); noise(t, .5, .3, 3500, 250);
  const seq = [[880], [660, 990], [523, 659, 784, 1047], [523, 659, 784, 1047, 1319, 1568], [392, 523, 659, 784, 1047, 1319, 1568, 2093]][tier];
  seq.forEach((f, i) => { tone(f, t + .06 + i * .07, .5 + tier * .12, tier >= 3 ? 'triangle' : 'sine', .1); if (tier >= 3) tone(f * 2, t + .06 + i * .07, .3, 'sine', .04) });
  if (tier >= 4) { [392, 494, 587, 784].forEach(f => { tone(f, t + .65, 1.2, 'sawtooth', .05); tone(f * 2, t + .65, 1.2, 'square', .02) }) }
  if (tier >= 1) se('exp', .45 + tier * .1);
 } catch (e) { }
}
function sfxCut() {
 try {
  const t = AC.currentTime + .01; tone(120, t, .7, 'sine', .55, 32); noise(t, .6, .4, 5000, 200); sweep(220, 2400, t, .35, .08, 'sawtooth');
  [262, 392, 523, 659].forEach(f => { tone(f, t + .1, 1.1, 'sawtooth', .05); tone(f * 2, t + .1, .8, 'square', .018) });
  tone(1568, t + .5, .5, 'triangle', .09); tone(2093, t + .62, .6, 'triangle', .07); se('exp', .7);
 } catch (e) { }
}
function sfxFlip(k, n, tier) {
 try {
  const t = AC.currentTime + .005, f = n === 1 ? SCALE[Math.min(9, 2 + tier * 2)] : SCALE[Math.min(9, GF.rank[k])];
  tone(f, t, .28, 'triangle', .12); tone(f * 2, t, .18, 'sine', .05);
  if (tier >= 2) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, t + .05 + i * .05, .3, 'sine', .06)) }
  if (tier >= 3) { tone(110, t, .4, 'sine', .3, 45); noise(t, .35, .18, 4000, 400) }
  if (tier >= 1) se('exp', .25 + tier * .08);
 } catch (e) { }
}

// ---------- 開始 ----------
function gfStart() {
 try {
  const rs = gRes.slice(), n = rs.length, tiers = rs.map(tierOf), best = Math.max(0, ...tiers);
  GF.tiers = tiers; GF.best = best; GF.cuts = []; const seen = {};
  rs.forEach(r => { if (r.k === 'char' && r.rar === 'SMMMMR' && !seen[r.ci] && GF.cuts.length < FX.cutinMax) { seen[r.ci] = 1; GF.cuts.push(r) } });
  GF.Tc = FX.charge[best]; GF.Bd = FX.burst[best]; GF.Tb = GF.Tc + GF.Bd; GF.Tr = GF.Tb + GF.cuts.length * FX.cutin;
  // めくる順：弱いものから先に、いちばん強いものを最後に（強いものの前には少しタメを入れる）
  const order = rs.map((_, i) => i).sort((a, b) => tiers[a] - tiers[b] || a - b); GF.rank = []; GF.flipT = [];
  let tt = n === 1 ? (best >= 3 ? .5 : .25) : .6;
  order.forEach((k, i) => { GF.rank[k] = i; if (n > 1 && tiers[k] >= 3) tt += .35; GF.flipT[k] = tt; tt += FX.flipGap });
  GF.Tdone = GF.Tr + Math.max(...GF.flipT) + FLIP + .4;
  GF.f = {}; GF.rv = []; GF.sk = 0; GF.zm = 0; GF.fl = 0; GF.acc = 0; PT = []; RG = [];
  GF.t0 = nowMs(); GF.last = GF.t0; GF.on = true; newBus(); sfxCharge(best, GF.Tc);
  vib(best >= 3 ? [20, 30, 20, 30, 40] : 15);
 } catch (e) { console.error(e); GF.on = false }
}
gachaPull = function (n) {
 if (VOL.gem < CFG.gacha.cost * n) return;
 VOL.gem -= CFG.gacha.cost * n; gRes = []; for (let i = 0; i < n; i++)gRes.push(gachaOnce()); gT = Date.now(); saveSet();
 gfStart();
};

// ---------- タップ ----------
function jumpTo(T) {
 const e = (nowMs() - GF.t0) / 1000; if (T <= e) return;
 GF.t0 = nowMs() - T * 1000 - 1; newBus();
 if (T >= GF.Tdone) { gRes.forEach((_, k) => GF.rv[k] = 1) }
}
function close() { gRes = []; GF.on = false; PT = []; RG = []; try { GF.bus && GF.bus.gain.setTargetAtTime(0, AC.currentTime, .05) } catch (e) { } }
function gfTap() {
 const e = (nowMs() - GF.t0) / 1000;
 if (e < GF.Tc) { if (e > .2) jumpTo(GF.Tc) }
 else if (e < GF.Tb) { if (e > GF.Tc + .12) jumpTo(GF.Tb) }
 else if (e < GF.Tr) { const k = ((e - GF.Tb) / FX.cutin) | 0, lt = e - GF.Tb - k * FX.cutin; if (lt > .9) jumpTo(GF.Tb + (k + 1) * FX.cutin) }
 else if (e < GF.Tdone) { if (e - GF.Tr > .25) jumpTo(GF.Tdone) }
 else close();
}
const _uc = uiClick;
uiClick = function (p) {
 if (GF.on) { if (gRes.length) { gfTap(); return } GF.on = false }
 return _uc.apply(this, arguments);
};

// ---------- 演出の画面 ----------
function chargeScene(e) {
 const tier = GF.best, u = clamp01(e / GF.Tc), cx = W / 2, cy = H / 2 - 16, tc = FX.tierCol[tier], dt = GF.dt;
 const shown = tier >= 1 && u > .5, col = shown ? tierC(tier) : '#cfe8ff';
 backdrop(.94);
 if (shown) rays(cx, cy, 14 + tier * 4, W, e * (.4 + tier * .25), tier >= 4 ? 'rb' : tc, .1 + .24 * (u - .5) * 2, .05 + .02 * tier);
 glowC(cx, cy, 80 + 120 * u, col, .08 + .16 * u);
 GF.acc += dt * (40 + u * 140) * (1 + tier * .35);
 while (GF.acc >= 1) { GF.acc -= 1; const a = Math.random() * TAU, d = 420 + Math.random() * 200, sp = d / .55; emit(1, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, a: a + Math.PI, v0: sp, v1: sp, l0: .5, l1: .5, s0: 3, s1: 5, col: shown && tier >= 4 ? 'rb' : (Math.random() < .5 ? '#fff' : col), k: 'streak', drag: 1 }) }
 const r = 10 + 58 * Math.pow(u, 1.6) + Math.sin(e * (10 + u * 40)) * 2.5 * u;
 for (let j = 0; j < 2; j++) { const ph = (e * 1.3 + j * .5) % 1, rad = 300 * (1 - ph) + r; g.save(); g.globalAlpha = ph * .5 * u; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, rad, 0, 7); g.stroke(); g.restore() }
 glowC(cx, cy, r, col, .6 + .4 * u);
 g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, r * .72, 0, 7); g.fill(); g.restore();
 if (tier >= 3 && u > .55 && Math.random() < .55) for (let i = 0; i < 2; i++)bolt(cx, cy, Math.random() * TAU, 120 + Math.random() * 180, tier >= 4 ? rbw(i * 90) : tc);
 txt('タップでスキップ', W - 20, H - 16, 13, 'right', 'rgba(255,255,255,.45)');
}
function burstScene(b) {
 const tier = GF.best, cx = W / 2, cy = H / 2 - 16, tc = tierC(tier);
 backdrop(.9); rays(cx, cy, 18 + tier * 4, W * 1.2, b * 1.2, tier >= 4 ? 'rb' : FX.tierCol[tier], (1 - b) * .55, .06);
 glowC(cx, cy, 70 * (1 - b) + 30, tc, (1 - b) * .9);
 g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
 for (let k = 0; k < 20; k++) { const an = k * .3142 + .15, len = Math.min(1, b * 3) * 520; g.strokeStyle = tier >= 4 ? 'hsl(' + ((k * 18 + nowMs() / 5) % 360 | 0) + ',100%,70%)' : 'rgba(255,255,255,' + (1 - b) * .85 + ')'; g.globalAlpha = 1 - b; g.lineWidth = 9 * (1 - b) + 1; g.beginPath(); g.moveTo(cx + Math.cos(an) * 40, cy + Math.sin(an) * 40); g.lineTo(cx + Math.cos(an) * len, cy + Math.sin(an) * len); g.stroke() }
 g.restore(); g.lineCap = 'butt'; g.lineWidth = 1;
}
function cutScene(r, t) {
 const c = CHR[r.ci] || { n: r.n, col: '#ffd23c', type: '', ab: '' }, cu = Object.assign({ line: (c.type || '') + 'が仲間になった！', sub: 'NEW CHARACTER', c1: c.col || '#ffd23c', c2: '#ff4dd2' }, FX.cutins[c.n] || {});
 const cx = W / 2, cy = H / 2, D = FX.cutin;
 g.fillStyle = '#04040c'; g.fillRect(-30, -30, W + 60, H + 60);
 const bg = g.createRadialGradient(cx, cy, 30, cx, cy, W * .7); bg.addColorStop(0, hexA(cu.c1, .65)); bg.addColorStop(.55, hexA(cu.c2, .28)); bg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bg; g.fillRect(-30, -30, W + 60, H + 60);
 // 集中線
 g.save(); g.globalCompositeOperation = 'lighter'; g.translate(cx, cy);
 for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + t * .18 + Math.sin(i * 12.9) * .05, inn = 150 + (i % 4) * 45 + Math.sin(t * 20 + i) * 12, wd = .012 + (i % 3) * .01; g.fillStyle = 'rgba(255,255,255,' + (.10 + (i % 5) * .045) + ')'; g.beginPath(); g.moveTo(Math.cos(a) * inn, Math.sin(a) * inn); g.lineTo(Math.cos(a - wd) * W, Math.sin(a - wd) * W); g.lineTo(Math.cos(a + wd) * W, Math.sin(a + wd) * W); g.closePath(); g.fill() }
 g.restore();
 // 傾いた帯
 g.save(); g.translate(cx, cy - 30); g.rotate(-.1);
 g.font = '130px Lubri,sans-serif'; g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.07)';
 for (let j = -2; j <= 2; j++) { if (j === 0) continue; const dir = j % 2 ? 1 : -1, off = (((t * (70 + Math.abs(j) * 30) * dir) % 700) + 700) % 700; for (let x = -W - 700 + off; x < W; x += 700)g.fillText('SMMMMR', x, j * 150 + 45) }
 const bk = eoBack(clamp01((t - .04) / .3)), bh = 220 * Math.max(0, bk), L = -W / 2 + 40;
 const bgr = g.createLinearGradient(-W / 2, 0, W / 2, 0); bgr.addColorStop(0, cu.c2); bgr.addColorStop(.55, cu.c1); bgr.addColorStop(1, cu.c2);
 g.globalAlpha = .95; g.fillStyle = bgr; g.fillRect(-W, -bh / 2, W * 2, bh); g.globalAlpha = 1;
 g.save(); g.beginPath(); g.rect(-W, -bh / 2, W * 2, bh); g.clip(); g.fillStyle = 'rgba(255,255,255,.1)';
 for (let x = -W - 200 + ((t * 160) % 60); x < W; x += 60) { g.beginPath(); g.moveTo(x, bh / 2); g.lineTo(x + 30, bh / 2); g.lineTo(x + 70, -bh / 2); g.lineTo(x + 40, -bh / 2); g.closePath(); g.fill() }
 g.restore();
 for (const s of [-1, 1]) { const lg = g.createLinearGradient(-W / 2, 0, W / 2, 0); for (let i = 0; i <= 6; i++)lg.addColorStop(i / 6, 'hsl(' + ((i * 60 + t * 200) % 360 | 0) + ',100%,65%)'); g.fillStyle = lg; g.fillRect(-W, s < 0 ? -bh / 2 - 6 : bh / 2, W * 2, 6) }
 if (bk > .5) {
  // 名前
  let fs = 92; g.font = fs + 'px Lubri,sans-serif'; while (fs > 34 && g.measureText(r.n).width > 540) { fs -= 2; g.font = fs + 'px Lubri,sans-serif' }
  const nx = L - (1 - eo3(clamp01((t - .2) / .35))) * 700; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#150a24'; g.strokeText(r.n, nx, fs * .34); g.lineWidth = 1;
  g.save(); g.shadowColor = '#000'; g.shadowBlur = 16; g.fillStyle = '#fff'; g.fillText(r.n, nx, fs * .34); g.restore();
  // 上：レア度と英字
  const bx = L - (1 - eo3(clamp01((t - .15) / .3))) * 500; g.font = '44px Lubri,sans-serif'; g.lineWidth = 8; g.strokeStyle = '#150a24'; g.strokeText('SMMMMR', bx, -bh / 2 - 14); g.lineWidth = 1;
  g.fillStyle = rbw(0); g.fillText('SMMMMR', bx, -bh / 2 - 14); const sw = g.measureText('SMMMMR').width; txt(cu.sub, bx + sw + 18, -bh / 2 - 16, 20, 'left', '#fff');
  // 下：必殺技と決めゼリフ
  const sx = L - (1 - eo3(clamp01((t - .45) / .3))) * 600; if (c.ab) txt('必殺技「' + c.ab + '」', sx, bh / 2 + 44, 30, 'left', '#fff');
  const lc = Math.max(0, Math.min(cu.line.length, Math.floor((t - .75) / .045)));
  if (lc > 0) txt(cu.line.slice(0, lc), L, bh / 2 + 82, 26, 'left', cu.c1);
 }
 g.restore();
 // ビリビリ
 if (t < .6) for (let i = 0; i < 3; i++)if (Math.random() < .5) bolt(Math.random() * W, Math.random() * H * .3, Math.PI / 2 + (Math.random() - .5), 220 + Math.random() * 200, '#fff');
 // キャラ
 const sp = chSpr(r.ci), im = sp && sp.n;
 if (im && im.width) {
  const SH = H * 1.04, k = SH / im.height, SW = im.width * k, prog = eo3(clamp01((t - .08) / .42)), tx = W * .72, x0 = W + SW, x = x0 + (tx - x0) * prog, yb = H + 16 + Math.sin(t * 2) * 3;
  const imp = t > .5 ? 1 + .10 * Math.exp(-(t - .5) * 7) * Math.cos((t - .5) * 22) : 1;
  if (prog < 1) { for (let j = 4; j >= 1; j--) { g.globalAlpha = .16 * (1 - j / 5); g.drawImage(im, x + j * (1 - prog) * 70 - SW / 2, yb - SH, SW, SH) } g.globalAlpha = 1 }
  g.save(); g.translate(x, yb); g.scale(imp, imp); g.shadowColor = cu.c1; g.shadowBlur = 36; g.drawImage(im, -SW / 2, -SH, SW, SH); g.restore();
 }
 // 上下の黒帯
 const bb = 38 * eo3(clamp01(t / .2)); g.fillStyle = '#000'; g.fillRect(-30, -30, W + 60, bb + 30); g.fillRect(-30, H - bb, W + 60, bb + 30);
 if (t > .9) txt('タップで進む', W - 20, H - bb - 8, 13, 'right', 'rgba(255,255,255,.55)');
}

// ---------- 結果のカード ----------
function cardBack(cw, ch, tier, rt) {
 const col = tierC(tier), pul = .5 + .5 * Math.sin(rt * (4 + tier * 2));
 g.save(); if (tier >= 2) { g.shadowColor = col; g.shadowBlur = 10 + 14 * pul + tier * 3 }
 rr(0, 0, cw, ch, 12); const gr = g.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, '#1b2140'); gr.addColorStop(1, '#0c1024'); g.fillStyle = gr; g.fill();
 g.strokeStyle = col; g.lineWidth = tier >= 3 ? 5 : 3; g.stroke(); g.lineWidth = 1; g.restore();
 glowC(cw / 2, ch / 2, Math.min(cw, ch) * (.16 + .03 * pul), col, .5 + tier * .1);
 g.fillStyle = '#fff'; g.beginPath(); g.arc(cw / 2, ch / 2, Math.min(cw, ch) * .1, 0, 7); g.fill();
}
function cardFront(r, cw, ch, n, tier, rt) {
 const big = n === 1, cc = r.k === 'char' ? rarC(r.rar) : (r.col || tierC(tier));
 g.save(); if (tier >= 2) { g.shadowColor = cc; g.shadowBlur = tier >= 4 ? 30 : tier === 3 ? 22 : 14 }
 rr(0, 0, cw, ch, 12); g.fillStyle = r.k === 'char' && r.rar === 'SMMMMR' ? '#40305a' : r.rare ? '#3a3050' : '#1c2440'; g.fill();
 g.strokeStyle = cc; g.lineWidth = tier >= 3 ? 6 : r.rare ? 4 : 2; g.stroke(); g.lineWidth = 1; g.restore();
 const tx = r.k === 'char' ? cw / 2 + (big ? 64 : 28) : cw / 2;
 if (r.k === 'char') drawChSpr(r.ci, big ? 12 : 4, big ? 40 : 34, big ? 124 : 58, big ? 160 : 70);
 if (r.k === 'char') badge(tx, big ? 8 : 6, big ? 68 : 48, big ? 26 : 20, r.rar, big ? 17 : 13, 'center'); else txt(r.k === 'chip' ? 'チップ' : '武器', tx, 26, big ? 18 : 13, 'center', r.col);
 fitT(r.n, tx, ch / 2 - (big ? 0 : 2), r.k === 'char' ? (big ? 150 : 96) : cw - 12, big ? 30 : 15, 'center', '#fff');
 if (r.l) txt('Lv ' + r.l, cw / 2, ch / 2 + (big ? 42 : 24), big ? 24 : 16, 'center', r.l >= 2 ? '#ff6' : '#fff');
 if (r.dup && r.dup !== 'NEW!') txt(r.dup, cw / 2, ch - 16, big ? 15 : 11, 'center', '#9ab');
 if (tier >= 2) { // きらっと光る帯
  const per = tier >= 3 ? 1.8 : 2.6, k = ((rt % per) / per), x = -cw * .4 + k * cw * 1.8;
  g.save(); rr(0, 0, cw, ch, 12); g.clip(); g.globalCompositeOperation = 'lighter'; const sg = g.createLinearGradient(x - 40, 0, x + 40, ch); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,' + (tier >= 3 ? .35 : .2) + ')'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, cw, ch); g.restore();
 }
}
function revealScene(rt) {
 const n = gRes.length, best = GF.best, cx = W / 2, cy = H * .45;
 backdrop(.9);
 if (best >= 2) rays(cx, cy, 18, W, rt * .25, best >= 4 ? 'rb' : FX.tierCol[best], .07 + .04 * best, .045);
 txt('ガチャ結果', W / 2, 56, 28, 'center', best >= 3 ? tierC(best) : '#fff');
 let doneAll = true;
 gRes.forEach((r, k) => {
  const tier = GF.tiers[k], big = n === 1, cw = big ? 300 : 170, ch = big ? 240 : 130, col = k % 5, row = (k / 5) | 0, x = big ? 330 : 40 + col * 182, y = big ? 110 : 96 + row * 150;
  const ap = eoBack(clamp01((rt - .04 * k) / .28)); if (ap <= 0) return;
  const ft = GF.flipT[k], f = clamp01((rt - ft) / FLIP), front = f >= .5; if (f < 1) doneAll = false;
  const sx = Math.max(.03, Math.abs(Math.cos(f * Math.PI))), since = rt - ft - FLIP, pop = 1 + (front && since > 0 ? (tier >= 2 ? .12 : .05) * Math.max(0, 1 - since / .25) : 0);
  g.save(); g.translate(x + cw / 2, y + ch / 2); g.scale(sx * ap * pop, ap * pop); g.translate(-cw / 2, -ch / 2);
  if (front) cardFront(r, cw, ch, n, tier, rt); else cardBack(cw, ch, tier, rt);
  if (front && f < .85) { rr(0, 0, cw, ch, 12); g.fillStyle = 'rgba(255,255,255,' + ((.85 - f) / .35 * .8) + ')'; g.fill() }
  if (front && r.dup === 'NEW!' && since > 0) {
   if (big) { const s = 1 + 2.2 * Math.max(0, 1 - since / .18); g.save(); g.translate(40, 40); g.rotate(-.22); g.scale(s, s); g.font = '40px Lubri,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#a01020'; g.strokeText('NEW!', 0, 14); g.fillStyle = '#ffe94a'; g.fillText('NEW!', 0, 14); g.restore(); g.lineWidth = 1 }
   else { rr(-4, -4, 46, 20, 6); g.fillStyle = '#e8283a'; g.fill(); txt('NEW!', 19, 11, 13, 'center', '#ffe94a') }
  }
  g.restore();
 });
 if (best >= 3) { // 紙吹雪
  GF.acc += GF.dt * (best >= 4 ? 70 : 36);
  while (GF.acc >= 1) { GF.acc -= 1; emit(1, { x: Math.random() * W, y: -10, a: Math.PI / 2, spread: .5, v0: 120, v1: 260, g: 60, l0: 2.2, l1: 3.4, s0: 4, s1: 7, col: best >= 4 ? 'rb' : ['#ffd23c', '#fff', '#ffb347', '#ff8a3c'], k: 'conf', drag: 1 }) }
 }
 if (doneAll && rt > GF.flipT.reduce((a, b) => Math.max(a, b), 0) + FLIP + .3) {
  if (n > 1) {
   const nw = gRes.filter(r => r.dup === 'NEW!').length, bi = GF.tiers.indexOf(best), br = gRes[bi];
   const lab = br.k === 'char' ? br.rar + '　' + br.n : br.k === 'weapon' ? '武器　' + br.n : 'チップ Lv' + (br.l || 1);
   txt('最高：' + lab, W / 2, 424, 18, 'center', best >= 2 ? tierC(best) : '#bcd'); if (nw) txt('NEW! ×' + nw, W / 2, 446, 15, 'center', '#ff6');
  }
  if (Math.sin(rt * 5) > -.3) txt('タップで閉じる', W / 2, 482, 16, 'center', '#bcd');
 } else txt('タップでスキップ', W - 20, H - 16, 13, 'right', 'rgba(255,255,255,.4)');
}

// ---------- 演出のきっかけ（時間をまたいだ瞬間に1回だけ動く） ----------
function events(e) {
 const f = GF.f, tier = GF.best, cx = W / 2, cy = H / 2 - 16;
 if (GF.best >= 1 && !f.col && e >= GF.Tc * .5) { f.col = 1; ring(cx, cy, tierC(tier), 220, 10, .5); emit(16, { x: cx, y: cy, v0: 150, v1: 420, l0: .5, l1: .9, s0: 3, s1: 7, col: tierC(tier), k: ['star', 'dot'] }) }
 if (e >= GF.Tc && !f.b) {
  f.b = 1; const cols = tier >= 4 ? 'rb' : [FX.tierCol[tier], '#fff'];
  emit(24 + tier * 22, { x: cx, y: cy, v0: 200, v1: 760, l0: .6, l1: 1.3, s0: 3, s1: 8, col: cols, k: ['dot', 'star', 'streak'] });
  ring(cx, cy, tier >= 4 ? 'rb' : FX.tierCol[tier], 620, 16, .7); if (tier >= 2) ring(cx, cy, '#fff', 420, 8, .5);
  GF.sk = 8 + tier * 4; sfxBurst(tier); vib(tier >= 3 ? [60, 40, 90] : tier >= 1 ? 30 : 10);
 }
 GF.cuts.forEach((r, k) => {
  const s = GF.Tb + k * FX.cutin;
  if (e >= s && !f['c' + k]) { f['c' + k] = 1; newBus(); sfxCut(); GF.sk = 16; vib([0, 80, 40, 160, 40, 80]) }
  if (e >= s + .5 && e < s + FX.cutin && !f['i' + k]) { f['i' + k] = 1; const px = W * .72, py = H * .5, c = (FX.cutins[(CHR[r.ci] || {}).n] || {}).c1 || (CHR[r.ci] || {}).col || '#ffd23c'; emit(46, { x: px, y: py, v0: 200, v1: 800, l0: .5, l1: 1, s0: 3, s1: 8, col: [c, '#fff', 'rb'], k: ['star', 'dot'] }); ring(px, py, '#fff', 420, 14, .6); GF.sk = 12 }
 });
 if (e >= GF.Tr) {
  const rt = e - GF.Tr;
  if (!f.r) { f.r = 1; newBus(); if (GF.best >= 3) GF.sk = Math.max(GF.sk, 6) }
  gRes.forEach((r, k) => { if (!GF.rv[k] && rt >= GF.flipT[k] + FLIP * .5) { GF.rv[k] = 1; fireFlip(k) } });
 }
}
function fireFlip(k) {
 const n = gRes.length, tier = GF.tiers[k], big = n === 1, x = big ? 480 : 40 + (k % 5) * 182 + 85, y = big ? 230 : 96 + ((k / 5) | 0) * 150 + 65;
 if (GF.skipped) return;
 const col = tier >= 4 ? 'rb' : [FX.tierCol[tier], '#fff'];
 emit([8, 16, 28, 48, 80][tier], { x, y, v0: 100, v1: 140 + tier * 120, l0: .5, l1: .8 + tier * .15, s0: 2, s1: 4 + tier * 1.5, col, k: tier >= 1 ? ['dot', 'star'] : 'dot' });
 if (tier >= 2) ring(x, y, tier >= 4 ? 'rb' : FX.tierCol[tier], 160 + tier * 40, 8, .6);
 if (tier >= 3) { GF.sk = 6 + (tier - 3) * 4; GF.zm = .025; vib([40, 30, 80]) } else if (tier >= 2) GF.sk = Math.max(GF.sk, 3);
 sfxFlip(k, n, tier);
}

// ---------- 毎フレーム ----------
drawGachaRes = function () {
 if (!GF.on) return _orig.apply(this, arguments);
 try {
  const nw = nowMs(), dt = Math.min(.05, Math.max(0, (nw - GF.last) / 1000)); GF.last = nw; GF.dt = dt; const e = (nw - GF.t0) / 1000;
  events(e); stepFx(dt); GF.sk = Math.max(0, GF.sk - dt * 40); GF.zm = Math.max(0, GF.zm - dt * .12);
  let amp = GF.sk, flash = 0, tint = '#fff';
  g.save();
  if (e < GF.Tc) { amp = Math.max(amp, Math.pow(clamp01(e / GF.Tc), 2.2) * (1 + GF.best) * 2.4) }
  else if (e < GF.Tb) { amp = Math.max(amp, (1 - (e - GF.Tc) / GF.Bd) * (8 + GF.best * 5)) }
  if (VOL.shk && amp > .3) g.translate((Math.random() - .5) * amp * 2, (Math.random() - .5) * amp * 2);
  if (GF.zm > 0) { g.translate(W / 2, H / 2); g.scale(1 + GF.zm, 1 + GF.zm); g.translate(-W / 2, -H / 2) }
  if (e < GF.Tc) chargeScene(e);
  else if (e < GF.Tb) { const b = (e - GF.Tc) / GF.Bd; burstScene(b); flash = Math.pow(1 - b, 2) * .95; tint = GF.best >= 2 ? FX.tierCol[GF.best] : '#fff' }
  else if (e < GF.Tr) { const k = ((e - GF.Tb) / FX.cutin) | 0, t = e - GF.Tb - k * FX.cutin; cutScene(GF.cuts[k], t); flash = t < .25 ? Math.pow(1 - t / .25, 1.5) : (t > FX.cutin - .3 ? (t - (FX.cutin - .3)) / .3 : 0) }
  else { const rt = e - GF.Tr; revealScene(rt); if (GF.cuts.length && rt < .3) flash = 1 - rt / .3 }
  drawFx();
  g.restore();
  flash = Math.max(flash, GF.fl); if (flash > .01) { g.save(); g.globalAlpha = Math.min(1, flash); g.fillStyle = tint === '#fff' ? '#fff' : '#fff'; g.fillRect(0, 0, W, H); if (tint !== '#fff') { g.globalAlpha = Math.min(1, flash) * .35; g.fillStyle = tint; g.fillRect(0, 0, W, H) } g.restore() }
 } catch (err) {
  console.error('gacha_fx:', err); GF.on = false; PT = []; RG = [];   // うまく動かなかったら、元の結果画面に切り替える
  try { g.restore() } catch (e2) { } return _orig.apply(this, arguments);
 }
};
})();
