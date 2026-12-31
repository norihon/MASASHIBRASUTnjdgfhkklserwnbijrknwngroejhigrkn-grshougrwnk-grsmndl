// ============================================================
//  スキル選択画面の演出（skill_fx.js）
//  ・カードが1枚ずつ回転しながら登場／マウスを乗せると浮き上がる／選ぶと中央で弾ける
//  ・進化スキルが出たときは「ためる → 閃光 → 進化スキル出現！！ → 進化カードが落ちてくる」の順で派手に演出します
//  ・選んだあと戦闘に戻ると、自機のまわりに短い余韻エフェクトが出ます（弾が見えるように薄め）
//  ・画面下の「リロール」で3枚を引き直せます（1ゲームにつき2回まで）
//  ・登場演出の途中でタップすると演出をとばせます（誤タップ防止のため、すぐには選べません）
//  ・途中でエラーが起きたときは、元のスキル選択画面に自動で切り替わります
//  ・抽選の重みやスキルの効果は変えていません。リロールは、直前の3枚と違うカードが出るように引き直します
//
//  読み込み順：いちばん最後（index.html の gacha_fx.js のあと）に読み込みます
// ============================================================

// ---------- 設定（ここを書き換えると演出が変わります） ----------
window.SKILL_FX = {
 rerolls: 2,         // 1ゲームで使えるリロールの回数（0でボタンを出しません）
 dim: .8,            // 背景の暗さ（0〜1）
 gap: .09,           // 普通のカードが1枚ずつ出てくる間隔（秒）
 intro: .38,         // 普通のカード1枚の登場にかかる時間（秒）
 evoIntro: 1.0,      // 進化の前ぶれ（ためる → 閃光 → タイトル）の長さ（秒）
 pick: .42,          // 普通のカードを選んだときの演出（秒）
 evoPick: 1.15,      // 進化カードを選んだときの演出（秒）
 shake: 1,           // 画面の揺れの強さ（0で無し。設定画面の「画面の揺れ」がOFFなら揺れません）
 flash: .85          // 閃光の強さ（0〜1。まぶしい場合は下げてください）
};

(function () {
const FX = window.SKILL_FX, TAU = Math.PI * 2;
const _draw = draw, _pickAt = pickAt;
let ses = null, post = null, broken = false, mouse = null;

// ---------- 小さな道具 ----------
const now = () => (FX.clock ? FX.clock() : performance.now()) / 1000;
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - cl(t), 3);
const eIn = t => Math.pow(cl(t), 3);
const back = t => { t = cl(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) };
const hsl = (h, l, a) => 'hsla(' + (((h % 360) + 360) % 360 | 0) + ',100%,' + l + '%,' + a + ')';
const rnd = (a, b) => a + Math.random() * (b - a);
const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) };
const CW = 260, CH_ = 380, CY = 92 + CH_ / 2;
const cardX = i => 80 + i * 290 + CW / 2;

// スキルの系統ごとの色とマーク
function kind(c) {
 const s = c.n + c.d;
 if (/^(体力強化|スピードアップ|シールド)$/.test(c.n)) return { k: 'body', n: '強化スキル', h: 258 };
 if (/炎|業火|火炎/.test(s)) return { k: 'fire', n: '炎スキル', h: 18 };
 if (/氷|凍|冷気/.test(s)) return { k: 'ice', n: '氷スキル', h: 192 };
 if (/回復|メディキット|治癒|ヒール/.test(s)) return { k: 'heal', n: '回復スキル', h: 135 };
 if (/毒|バイオ/.test(s)) return { k: 'venom', n: '毒スキル', h: 88 };
 if (/雷|電/.test(s)) return { k: 'elec', n: '電気スキル', h: 52 };
 if (/レーザー|レールガン|プラズマバレット/.test(c.n)) return { k: 'beam', n: '光線スキル', h: 338 };
 if (/クレイモア|オービット|ナイフ|フォトンディスク/.test(c.n)) return { k: 'blade', n: '刃スキル', h: 295 };
 if (/ミサイル|ドローン|サイクロン|シールド|ボット/.test(c.n)) return { k: 'gear', n: '兵装スキル', h: 165 };
 return { k: 'atk', n: 'スキル', h: 215 };
}
// 進化カードの「元のスキル名」（SK の req の中身から読み取ります）
function baseOf(c) { const m = c.req && String(c.req).match(/S\.got\[\s*['"](.+?)['"]\s*\]/); return m ? m[1] : '' }
// このカードを取ると進化が解放されるか
function unlocksNext(c) {
 if (!c.hasEvo || (S.got[c.n] || 0) !== 1) return false;
 const list = SK.filter(s => s.evo && baseOf(s) === c.n);
 if (list.some(s => S.got[s.n])) return false;
 return list.some(s => (typeof skillOpen !== 'function' || skillOpen(s)) && !(s.bul && P.mel));
}

function fit(s, x, y, maxW, size, col) {
 let f = size; g.font = f + 'px Lubri,sans-serif';
 while (f > 10 && g.measureText(s).width > maxW) { f--; g.font = f + 'px Lubri,sans-serif' }
 txt(s, x, y, f, 'center', col);
}
// 重い絵（光の筋・外枠の光・金文字）は、下絵を作って使い回します（スマホでも重くならないように）
const SPR = new Map();
function sprite(key, w, h, paint) {
 let o = SPR.get(key);
 if (!o) {
  if (SPR.size > 160) SPR.clear();
  const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
  o = { c, x: c.getContext('2d'), f: null }; SPR.set(key, o); if (paint) paint(o.x);
 }
 return o;
}
// 金色（虹色）のグラデーション文字
function goldText(s, x, y, size, t, rainbow) {
 const k = 1.5; g.font = size + 'px Lubri,sans-serif';
 const w = g.measureText(s).width, pad = size * .3, bw = w + pad * 2, bh = size * 1.6;
 const o = sprite('t|' + s + '|' + size + '|' + (rainbow ? 1 : 0), bw * k, bh * k), f = Math.floor(t * 15);
 if (o.f !== f) {
  o.f = f; const q = o.x, tt = f / 15;
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, o.c.width, o.c.height); q.setTransform(k, 0, 0, k, 0, 0);
  q.font = size + 'px Lubri,sans-serif'; q.textAlign = 'center'; q.lineJoin = 'round';
  const cx = bw / 2, cy = size * 1.15, gr = q.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, rainbow ? hsl(i * 60 - tt * 220, 72, 1) : hsl(42 + 12 * Math.sin(i * 1.7 - tt * 6), 62 + 22 * Math.max(0, Math.sin(i * 1.3 - tt * 7)), 1));
  q.strokeStyle = 'rgba(20,0,30,.95)'; q.lineWidth = size / 4.5; q.strokeText(s, cx, cy);
  q.strokeStyle = '#fff'; q.lineWidth = Math.max(1.5, size / 16); q.strokeText(s, cx, cy);
  q.fillStyle = gr; q.fillText(s, cx, cy);
 }
 g.drawImage(o.c, x - bw / 2, y - size * 1.15, o.c.width / k, o.c.height / k);
}
function star4(x, y, r, rot, col) {
 g.fillStyle = col; g.beginPath();
 for (let i = 0; i < 8; i++) { const a = rot + i * TAU / 8, d = i % 2 ? r * .22 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) }
 g.closePath(); g.fill();
}
function rays(x, y, n, len, rot, a, hue, spread) {
 const h = (Math.round(hue / 30) * 30 % 360 + 360) % 360, R = 256;
 const o = sprite('r|' + n + '|' + h + '|' + spread, R * 2, R * 2, q => {
  q.translate(R, R);
  const gr = q.createRadialGradient(0, 0, 4, 0, 0, R);
  gr.addColorStop(0, hsl(h, 75, 1)); gr.addColorStop(1, hsl(h, 55, 0)); q.fillStyle = gr;
  for (let i = 0; i < n; i++) { const d = i * TAU / n, w = spread * (i % 2 ? .55 : 1); q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, R, d - w, d + w); q.closePath(); q.fill() }
 });
 g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= cl(a); g.translate(x, y); g.rotate(rot);
 g.drawImage(o.c, -len, -len, len * 2, len * 2);
 g.restore();
}
function ring(x, y, r, w, col) { if (r <= 0 || w <= 0) return; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = 1 }

// ---------- 粒子と衝撃波（この画面専用） ----------
function spray(o, x, y, n, speed, hue, life, grav, size) {
 for (let i = 0; i < n && o.parts.length < 240; i++) {
  const a = Math.random() * TAU, v = speed * rnd(.25, 1);
  o.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, m: life * rnd(.6, 1.2), h: hue === null ? Math.random() * 360 : hue + rnd(-14, 14), g: grav || 0, s: (size || 5) * rnd(.5, 1.3), st: Math.random() < .35 });
 }
}
function wave(o, x, y, r, hue, dur) { o.waves.push({ x, y, r, h: hue, t: 0, m: dur || .5 }) }
function drawFx(o, dt) {
 g.save(); g.globalCompositeOperation = 'lighter';
 for (const w of o.waves) { w.t += dt; const u = cl(w.t / w.m); ring(w.x, w.y, w.r * eo(u), 14 * (1 - u) + 1, hsl(w.h, 70, (1 - u) * .85)) }
 o.waves = o.waves.filter(w => w.t < w.m);
 for (const p of o.parts) {
  p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const k = Math.pow(.12, dt); p.vx *= k; p.vy *= k;
  const a = cl(1 - p.t / p.m);
  if (p.st) star4(p.x, p.y, p.s * 1.7 * a, p.t * 5, hsl(p.h, 80, a));
  else { g.strokeStyle = hsl(p.h, 68, a); g.lineWidth = p.s * .6 * a + .5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke() }
 }
 o.parts = o.parts.filter(p => p.t < p.m);
 g.restore(); g.lineWidth = 1;
}
const shakeOn = (o, power, dur) => { o.sh = { p: power, t: dur, m: dur } };

// ---------- カード中央のマーク ----------
// スキルごとのマークは skill_icons.js にあります。無いスキルは系統ごとの共通マークになります
function emblem(c, K, y, t) {
 const col = c.evo ? hsl(46 + 10 * Math.sin(t * 4), 66, 1) : hsl(K.h, 72, 1), R = c.evo ? 35 : 31;
 g.save(); g.translate(0, y);
 g.globalCompositeOperation = 'lighter';
 const gr = g.createRadialGradient(0, 0, 2, 0, 0, R * 1.7);
 gr.addColorStop(0, c.evo ? 'rgba(255,220,90,.55)' : hsl(K.h, 60, .38)); gr.addColorStop(1, 'rgba(0,0,0,0)');
 g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * 1.7, 0, TAU); g.fill();
 g.globalCompositeOperation = 'source-over';
 g.fillStyle = 'rgba(8,10,24,.78)'; g.beginPath(); g.arc(0, 0, R - 4, 0, TAU); g.fill();
 g.strokeStyle = col; g.lineWidth = 1.5;
 g.beginPath(); for (let i = 0; i < 6; i++) { const a = t * .8 + i * TAU / 6; g.lineTo(Math.cos(a) * (R + 2), Math.sin(a) * (R + 2)) } g.closePath(); g.stroke();
 g.beginPath(); g.arc(0, 0, R - 4, 0, TAU); g.stroke();
 if (c.evo) for (let i = 0; i < 3; i++) { const a = -t * 1.6 + i * TAU / 3; star4(Math.cos(a) * (R + 3), Math.sin(a) * (R + 3), 7, a, '#fff') }
 const draw1 = window.SKILL_ICONS && window.SKILL_ICONS[c.n], pulse = 1 + .05 * Math.sin(t * 5), k = (R - 6) / 21 * pulse;
 g.save(); g.scale(k, k); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 2.5; g.lineCap = 'round'; g.lineJoin = 'round';
 if (draw1) draw1(col);
 else {
 if (c.evo) { star4(0, 0, 21, -Math.PI / 2 + Math.sin(t * 2) * .2, col); star4(0, 0, 9, t * 3, '#fff') }
 else if (K.k === 'fire') { g.beginPath(); g.moveTo(0, -13); g.bezierCurveTo(3, -5, 12, -2, 9, 7); g.bezierCurveTo(6, 15, -6, 15, -9, 7); g.bezierCurveTo(-11, 0, -4, -2, -4, -7); g.bezierCurveTo(0, -4, 2, -8, 0, -13); g.fill() }
 else if (K.k === 'ice') { g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.lineTo(-Math.cos(a) * 12, -Math.sin(a) * 12) } g.stroke(); g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill() }
 else if (K.k === 'heal') { g.fillRect(-4, -12, 8, 24); g.fillRect(-12, -4, 24, 8) }
 else if (K.k === 'venom') { g.beginPath(); g.moveTo(0, -13); g.bezierCurveTo(12, 3, 9, 12, 0, 12); g.bezierCurveTo(-9, 12, -12, 3, 0, -13); g.fill() }
 else if (K.k === 'body') { g.beginPath(); for (const d of [-6, 5]) { g.moveTo(-9, d + 6); g.lineTo(0, d - 4); g.lineTo(9, d + 6) } g.stroke() }
 else { g.beginPath(); g.moveTo(13, 0); g.lineTo(-3, -10); g.lineTo(1, -3); g.lineTo(-13, -3); g.lineTo(-13, 3); g.lineTo(1, 3); g.lineTo(-3, 10); g.closePath(); g.fill() }
 }
 g.restore();
 g.restore(); g.lineWidth = 1; g.lineCap = 'butt';
}

// ---------- カード本体（中心を原点にして描く） ----------
function card(c, i, t, hv) {
 const K = kind(c), x = -CW / 2, y = -CH_ / 2, n = S.got[c.n] || 0, evo = !!c.evo, next = unlocksNext(c);
 // 外側の光
 const pulse = .5 + .5 * Math.sin(t * (evo ? 5.5 : 3) + i), gh = evo ? 46 : K.h, M = 30;
 const glow = sprite('g|' + (evo ? 'e' : K.h), CW + M * 2, CH_ + M * 2, q => {
  for (const [w, a] of evo ? [[34, .1], [22, .19], [12, .36]] : [[18, .07], [10, .12]]) {
   q.beginPath(); if (q.roundRect) q.roundRect(M, M, CW, CH_, 14); else q.rect(M, M, CW, CH_);
   q.strokeStyle = hsl(gh, 60, a); q.lineWidth = w; q.stroke();
  }
 });
 g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= cl(.65 + .35 * pulse + hv * .5);
 const gw = (evo ? 7 * pulse : 2 * pulse) + hv * 5;
 g.drawImage(glow.c, x - M - gw, y - M - gw, CW + (M + gw) * 2, CH_ + (M + gw) * 2); g.restore();
 // 地の色
 rr(x, y, CW, CH_, 14);
 const bg = g.createLinearGradient(0, y, 0, y + CH_);
 if (evo) { bg.addColorStop(0, '#6a3a08'); bg.addColorStop(.35, '#3a1650'); bg.addColorStop(1, '#12081f') }
 else { bg.addColorStop(0, 'hsl(' + K.h + ',55%,23%)'); bg.addColorStop(.4, '#1c2440'); bg.addColorStop(1, '#0e1326') }
 g.fillStyle = bg; g.fill();
 g.save(); rr(x, y, CW, CH_, 14); g.clip();
 if (evo) {
  rays(0, y + 108, 18, 330, t * .45, .2, 45, .08);
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 26; k++) {
   const u = (hash(k + i * 40) + t * (.12 + .22 * hash(k * 3))) % 1, px = x + hash(k * 7 + 1) * CW + Math.sin(t * 2 + k) * 8, py = y + CH_ - u * CH_;
   star4(px, py, 2 + 4 * hash(k * 5), t * 2 + k, hsl(36 + 30 * hash(k), 70, .75 * Math.sin(u * Math.PI)));
  }
  g.globalCompositeOperation = 'source-over';
 } else {
  g.strokeStyle = hsl(K.h, 70, .07); g.lineWidth = 10;
  const off = (t * 18) % 36; g.beginPath(); for (let k = -CH_; k < CW + 36; k += 36) { g.moveTo(x + k + off, y + CH_); g.lineTo(x + k + off + CH_, y) } g.stroke(); g.lineWidth = 1;
 }
 // 光がなでる
 const per = evo ? 1.7 : 3.4, u = ((t + i * .45) % per) / (evo ? .75 : .7);
 if (u < 1 || hv > .5) {
  const q = u < 1 ? u : (t * 1.6) % 1, sx = x - 150 + q * (CW + 300);
  const sh = sprite('s', 110, 1, c => { const gr = c.createLinearGradient(0, 0, 110, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 110, 1) });
  g.globalCompositeOperation = 'lighter'; g.globalAlpha *= evo ? .32 : .14; g.transform(1, 0, -.35, 1, 0, 0); g.drawImage(sh.c, sx - 55, y - 10, 110, CH_ + 20);
 }
 g.restore();
 // 枠
 rr(x, y, CW, CH_, 14);
 if (evo) {
  const a = t * 2.4, gr = g.createLinearGradient(Math.cos(a) * 190, Math.sin(a) * 230, -Math.cos(a) * 190, -Math.sin(a) * 230);
  ['#fff3a0', '#ffb300', '#ff4fd8', '#6ee7ff', '#ffb300', '#fff3a0'].forEach((col, k) => gr.addColorStop(k / 5, col));
  g.strokeStyle = gr; g.lineWidth = 6; g.stroke(); rr(x + 7, y + 7, CW - 14, CH_ - 14, 9); g.strokeStyle = 'rgba(255,225,130,.65)'; g.lineWidth = 1; g.stroke();
 } else { g.strokeStyle = hsl(K.h, 66 + hv * 18, 1); g.lineWidth = 2 + hv * 2; g.stroke() }
 g.lineWidth = 1;
 // 見出し
 if (evo) {
  const s = 1 + .08 * Math.max(0, Math.sin(t * 6));
  g.save(); g.translate(0, y + 38); g.scale(s, s);
  goldText('★ 進化 ★', 0, 11, 32, t, false); g.restore();
 } else {
  fit(c.hasEvo ? '◆ 進化あり ◆' : K.n, 0, y + 40, CW - 30, 16, c.hasEvo ? '#e6b8ff' : hsl(K.h, 80, 1));
 }
 emblem(c, K, y + 99, t + i);
 // スキル名と説明
 if (evo) { let f = 30; g.font = f + 'px Lubri,sans-serif'; while (f > 16 && g.measureText(c.n).width > CW - 28) { f--; g.font = f + 'px Lubri,sans-serif' } goldText(c.n, 0, y + 165, f, t * .6, false) }
 else fit(c.n, 0, y + 163, CW - 24, 27, '#fff');
 const lg = g.createLinearGradient(x + 20, 0, x + CW - 20, 0), lc = evo ? 'rgba(255,210,90,.95)' : hsl(K.h, 70, .8);
 lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(.5, lc); lg.addColorStop(1, 'rgba(0,0,0,0)');
 g.fillStyle = lg; g.fillRect(x + 20, y + 182, CW - 40, 2);
 c.d.split('\n').forEach((l, j) => fit(l, 0, y + 214 + j * 25, CW - 22, 16, evo ? '#fff4d6' : '#cfdcf0'));
 const bs = evo ? baseOf(c) : '';
 if (bs) fit(bs + ' ▶ 進化', 0, y + CH_ - 58, CW - 30, 15, '#ffcf66');
 if (next) {
  const a = .65 + .35 * Math.sin(t * 7);
  rr(x + 22, y + CH_ - 84, CW - 44, 30, 8); g.fillStyle = 'rgba(120,40,170,' + (.45 + .25 * a) + ')'; g.fill(); g.strokeStyle = 'rgba(240,190,255,' + a + ')'; g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1;
  fit('取ると進化が解放！', 0, y + CH_ - 64, CW - 54, 15, '#fff');
 }
 // 所持数
 if (n) fit('現在 ×' + n + ' ▶ ×' + (n + 1), 0, y + CH_ - 26, CW - 20, 18, '#a8d4ff');
 else { const s = 1 + .1 * Math.max(0, Math.sin(t * 5 + i)); g.save(); g.translate(0, y + CH_ - 26); g.scale(s, s); txt('NEW', 0, 0, 20, 'center', evo ? '#fff' : '#ff6'); g.restore() }
 // 進化カードのふちを回るきらめき
 if (evo) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const L = 2 * (CW + CH_);
  for (let k = 0; k < 4; k++) for (let j = 0; j < 7; j++) {
   let d = ((t * 330 + k * L / 4 - j * 13) % L + L) % L, px, py;
   if (d < CW) { px = x + d; py = y } else if ((d -= CW) < CH_) { px = x + CW; py = y + d } else if ((d -= CH_) < CW) { px = x + CW - d; py = y + CH_ } else { d -= CW; px = x; py = y + CH_ - d }
   star4(px, py, (j ? 5 : 11) * (1 - j / 8), t * 4 + k, hsl(46 + j * 4, 90 - j * 6, 1 - j / 7));
  }
  g.restore();
 }
}

// ---------- 画面の状態 ----------
function begin() {
 const F = FX, hasEvo = cards.some(c => c.evo), base = hasEvo ? F.evoIntro : .04;
 let normal = 0;
 const start = cards.map(c => c.evo ? 0 : base - (hasEvo ? .05 : 0) + (normal++) * F.gap);
 let at = hasEvo ? base + normal * F.gap + .16 : 0, ne = 0;
 cards.forEach((c, i) => { if (c.evo) start[i] = at + (ne++) * .17 });
 const dur = cards.map(c => c.evo ? .3 : F.intro);
 const ready = Math.max(.4, ...start.map((s, i) => s + dur[i]));
 const t = now();
 ses = { cards, t0: t, last: t, start, dur, ready, hasEvo, done: {}, chosen: -1, ct: 0, lock: 0, hv: cards.map(() => 0), parts: [], waves: [], sh: null };
 post = null; mouse = null;
 if (hasEvo) se('bc', .45, 0); else se('sword', .22, 60);
}
const once = (k, fn) => { if (!ses.done[k]) { ses.done[k] = 1; fn() } };

function skip() {
 const t = now();
 ses.t0 = t - Math.max(ses.ready + .05, t - ses.t0);
 ses.cards.forEach((c, i) => { ses.done['in' + i] = 1 });
 if (ses.hasEvo) { once('boom', () => se('heal', .6, 0)); seFade('bc', .12) }
 ses.lock = t + .25;
}

// ---------- 進化の前ぶれとタイトル ----------
function evoOpening(t) {
 const P0 = FX.evoIntro, hit = P0 * .45;
 if (t < hit) {
  const u = t / hit;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 56; k++) {
   const a = hash(k) * TAU, v = (hash(k + 9) + t * (1.4 + u * 2.6)) % 1, r = 580 * (1 - v) + 12;
   g.strokeStyle = hsl(34 + 30 * hash(k + 3), 66, .25 + .7 * v); g.lineWidth = 1 + 3.5 * v * u;
   g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a) * (r + 30 + 110 * u), H / 2 + Math.sin(a) * (r + 30 + 110 * u)); g.stroke();
  }
  const R = 12 + 70 * eIn(u), gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, R * 2.2);
  gr.addColorStop(0, 'rgba(255,255,255,' + (.6 + .4 * u) + ')'); gr.addColorStop(.35, 'rgba(255,200,70,' + .75 * u + ')'); gr.addColorStop(1, 'rgba(255,60,200,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(W / 2, H / 2, R * 2.2, 0, TAU); g.fill();
  for (let k = 0; k < 3; k++) { const v = (u * 2.4 + k / 3) % 1; ring(W / 2, H / 2, 300 * (1 - v), 2 + 3 * v, 'rgba(255,225,130,' + v * .8 + ')') }
  g.restore(); g.lineWidth = 1;
  return;
 }
 once('boom', () => {
  seFade('bc', .12); se('exp', .6, 0); se('heal', .8, 0);
  spray(ses, W / 2, H / 2, 90, 1100, null, .9, 0, 7); spray(ses, W / 2, H / 2, 50, 700, 45, 1, 160, 6);
  wave(ses, W / 2, H / 2, 620, 45, .6); wave(ses, W / 2, H / 2, 420, 310, .5); shakeOn(ses, 13, .35);
 });
}
function evoTitle(t, vis) {
 const P0 = FX.evoIntro, hit = P0 * .45; if (t < hit || vis <= 0) return;
 g.save(); g.globalAlpha = vis;
 const a = t - hit, mv = eo((t - P0 * .9) / .26), y = lerp(H / 2, 50, mv), s = lerp(lerp(2.2, 1, back(a / .28)), .56, mv);
 // 中央の帯
 if (mv < 1) {
  const h = 128 * eo(a / .16) * (1 - mv);
  const gr = g.createLinearGradient(0, H / 2 - h / 2, 0, H / 2 + h / 2);
  gr.addColorStop(0, 'rgba(255,190,40,0)'); gr.addColorStop(.18, 'rgba(70,10,80,.9)'); gr.addColorStop(.82, 'rgba(70,10,80,.9)'); gr.addColorStop(1, 'rgba(255,190,40,0)');
  g.fillStyle = gr; g.fillRect(-20, H / 2 - h / 2, W + 40, h);
  g.fillStyle = 'rgba(255,220,100,.9)'; for (const d of [-1, 1]) g.fillRect(-20, H / 2 + d * h * .39, W + 40, 3);
  for (let k = 0; k < 22; k++) { const lx = ((hash(k) * W + t * (700 + 900 * hash(k + 2)) * (k % 2 ? 1 : -1)) % W + W) % W; g.fillStyle = 'rgba(255,240,190,' + .4 * (1 - mv) + ')'; g.fillRect(lx, H / 2 - h * .36 + hash(k + 5) * h * .72, 40 + 90 * hash(k + 7), 2) }
 }
 g.save(); g.translate(W / 2, y); g.scale(s, s);
 goldText('進化スキル出現！！', 0, 22, 66, t, false);
 g.restore();
 if (mv > .5) { g.globalAlpha = vis * cl((mv - .5) * 2); txt('スキルを選んでください', W / 2, 81, 15, 'center', '#ffe9b0') }
 g.restore();
}

// ---------- リロール（引き直し） ----------
const RB = { x: W / 2 - 140, y: 481, w: 280, h: 50 };
// 残り回数。使った回数は S に持たせ、出撃するたびに 0 に戻します
const rerollLeft = () => Math.max(0, FX.rerolls - (S.rerollUsed || 0));
const onBtn = p => p && p.x > RB.x && p.x < RB.x + RB.w && p.y > RB.y && p.y < RB.y + RB.h;
// 直前の3枚となるべく重ならないように引き直す
function rollNew() {
 const old = cards.map(c => c.n); let best = null, min = 99;
 for (let k = 0; k < 80 && min > 0; k++) {
  const r = pickCards(), same = r.filter(c => old.includes(c.n)).length;
  if (same < min) { min = same; best = r }
 }
 return best;
}
function rerollBtn(t, al) {
 if (FX.rerolls <= 0 || al <= 0) return;
 const n = rerollLeft(), ok = n > 0, hv = ok && !ses.rr && onBtn(mouse) ? 1 : 0, cx = RB.x + RB.w / 2, cy = RB.y + RB.h / 2;
 g.save(); g.globalAlpha = al; g.translate(cx, cy); g.scale(1 + .05 * hv, 1 + .05 * hv);
 rr(-RB.w / 2, -RB.h / 2, RB.w, RB.h, 25);
 const bg = g.createLinearGradient(0, -RB.h / 2, 0, RB.h / 2);
 bg.addColorStop(0, ok ? (hv ? '#3aa0c8' : '#25708f') : '#2a2e3a'); bg.addColorStop(1, ok ? '#102c48' : '#171a24');
 g.fillStyle = bg; g.fill();
 g.strokeStyle = ok ? hsl(190, 68 + 10 * Math.sin(t * 4) + 10 * hv, 1) : '#555b6b'; g.lineWidth = 2 + hv; g.stroke();
 // 回る矢印
 const col = ok ? '#fff' : '#777d8c', a = ses.rr ? (now() - ses.rr) * 22 : hv ? t * 6 : 0;
 g.save(); g.translate(-100, 0); g.rotate(a); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3;
 g.beginPath(); g.arc(0, 0, 10, .5, TAU - .55); g.stroke();
 g.beginPath(); g.moveTo(13, -1); g.lineTo(4, -4); g.lineTo(12, -12); g.closePath(); g.fill(); g.restore();
 txt('リロール', -22, 7, 21, 'center', col);
 txt('残り ' + n + '回', 78, 6, 17, 'center', ok ? '#ffe680' : '#777d8c');
 g.restore(); g.lineWidth = 1;
}

// ---------- 選択画面を1コマ描く ----------
function screen() {
 const t0 = now(), dt = Math.min(.05, Math.max(0, t0 - ses.last)); ses.last = t0;
 const t = t0 - ses.t0, ch = ses.chosen, ct = ch >= 0 ? t0 - ses.ct : 0, evoSel = ch >= 0 && !!cards[ch].evo, D = evoSel ? FX.evoPick : FX.pick;
 g.save();
 g.fillStyle = 'rgba(4,5,16,' + FX.dim * cl(t / .18) + ')'; g.fillRect(0, 0, W, H);
 if (ses.sh) { ses.sh.t -= dt; if (ses.sh.t > 0) { const p = ses.sh.p * ses.sh.t / ses.sh.m * FX.shake * (VOL.shk ? 1 : 0); g.translate(rnd(-p, p), rnd(-p, p)) } else ses.sh = null }
 // 背景の流れる光
 g.save(); g.globalCompositeOperation = 'lighter';
 for (let k = 0; k < 40; k++) {
  const u = (hash(k) + t * (.04 + .09 * hash(k + 1))) % 1, px = hash(k + 2) * W + Math.sin(t + k) * 14, py = H - u * H;
  star4(px, py, 1.5 + 3 * hash(k + 4), t + k, hsl(ses.hasEvo ? 30 + 50 * hash(k) : 200 + 60 * hash(k), 70, .5 * Math.sin(u * Math.PI) * cl(t / .4)));
 }
 g.restore();
 if (ses.hasEvo) {
  evoOpening(t);
  const a = cl((t - FX.evoIntro * .45) / .5);
  if (a > 0) {
   rays(W / 2, H / 2, 24, 700, t * .16, .11 * a, 44, .06); rays(W / 2, H / 2, 14, 650, -t * .1, .07 * a, 300, .05);
   const gr = g.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 560);
   gr.addColorStop(0, 'rgba(255,170,30,0)'); gr.addColorStop(1, 'rgba(255,150,20,' + (.2 + .08 * Math.sin(t * 4)) * a + ')'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  }
 } else {
  const a = cl(t / .2), s = back(t / .3);
  g.globalAlpha = a; g.save(); g.translate(W / 2, 60); g.scale(s, s); txt('スキルを選んでください', 0, 0, 30, 'center'); g.restore();
  const lw = 330 * eo((t - .08) / .35), lg = g.createLinearGradient(W / 2 - lw, 0, W / 2 + lw, 0);
  lg.addColorStop(0, 'rgba(90,200,255,0)'); lg.addColorStop(.5, 'rgba(150,230,255,.95)'); lg.addColorStop(1, 'rgba(90,200,255,0)');
  if (lw > 1) { g.fillStyle = lg; g.fillRect(W / 2 - lw, 73, lw * 2, 2) } g.globalAlpha = 1;
 }
 // マウスが乗っているカード
 cards.forEach((c, i) => {
  const on = ch < 0 && t >= ses.ready && mouse && Math.abs(mouse.x - cardX(i)) < CW / 2 && Math.abs(mouse.y - CY) < CH_ / 2;
  ses.hv[i] += ((on ? 1 : 0) - ses.hv[i]) * Math.min(1, dt * 14);
 });
 // 進化カードの後ろの後光
 cards.forEach((c, i) => {
  if (!c.evo || (ch >= 0 && ch !== i)) return;
  const a = cl((t - ses.start[i] - ses.dur[i]) / .25); if (a <= 0) return;
  const x = ch === i ? lerp(cardX(i), W / 2, eo(ct / .3)) : cardX(i);
  rays(x, CY, 16, 380 + 30 * Math.sin(t * 3), t * .7, .34 * a, 45, .085);
  if (cards.filter(k => k.evo).length === 1 || ch === i) rays(x, CY, 11, 300, -t * 1.05, .2 * a, t * 90, .06);   // 進化が2枚以上のときは軽くする
 });
 // カード
 const order = cards.map((_, i) => i).sort((a, b) => (a === ch) - (b === ch) || !!cards[a].evo - !!cards[b].evo);
 for (const i of order) {
  const c = cards[i], u = (t - ses.start[i]) / ses.dur[i]; if (u <= 0) continue;
  const hv = ses.hv[i];
  let x = cardX(i), y = CY, sx = 1, sy = 1, al = 1, rot = 0, white = 0;
  if (u < 1) {
   if (c.evo) { const k = eIn(u), s = lerp(2.1, 1, k); sx = sy = s; y = lerp(CY - 170, CY, k); rot = lerp(-.22, 0, k); al = cl(u * 2.5) }
   else { const k = back(u); y = lerp(CY + 330, CY, k); sx = Math.max(.04, Math.abs(Math.cos((1 - eo(u)) * Math.PI * 1.5))); rot = (1 - eo(u)) * (i - 1) * .22; al = cl(u * 3); white = (1 - u) * .5 }
  } else {
   once('in' + i, () => {
    const K = kind(c);
    if (c.evo) {
     se('sword', .75, 0); se('exp', .45, 0); shakeOn(ses, 10, .3);
     spray(ses, x, CY + CH_ / 2 - 20, 40, 650, 45, .8, 300, 7); spray(ses, x, CY, 40, 850, null, .75, 0, 6); wave(ses, x, CY, 330, 45, .55);
    } else { se('shot', .16, 30); spray(ses, x, CY + CH_ / 2, 10, 280, K.h, .45, 250, 4) }
   });
   const since = t - ses.start[i] - ses.dur[i];
   white = Math.max(0, 1 - since / (c.evo ? .35 : .2)) * (c.evo ? .9 : .35);
   if (c.evo) { const wob = Math.exp(-since * 9) * Math.sin(since * 34) * .07; sx = 1 + wob; sy = 1 - wob; const p = .01 + .01 * Math.sin(t * 4.5); sx += p; sy += p; y += Math.sin(t * 2.6) * 2 }
   else y += Math.sin(t * 2 + i * 2) * 2.5;
  }
  sx *= 1 + .045 * hv; sy *= 1 + .045 * hv; y -= 7 * hv;
  if (ch >= 0) {
   if (i === ch) {
    x = lerp(x, W / 2, eo(ct / .3));
    if (evoSel) {
     const charge = cl(ct / (D * .5)), out = cl((ct - D * .5) / .14);
     const s = 1 + .1 * eo(ct / .3) + .06 * charge; sx = s * (1 - out); sy = s * (1 + out * .5); al = 1 - out; white = Math.max(white, eIn(charge));
     x += rnd(-5, 5) * charge * (1 - out); y += rnd(-5, 5) * charge * (1 - out);
    } else {
     const s = 1 + .13 * back(ct / .22); sx = sy = s; white = Math.max(white, .85 * (1 - cl(ct / .2))); al = 1 - cl((ct - D * .72) / (D * .28));
     const v = cl((ct - D * .72) / (D * .28)); sx *= 1 + v * .2; sy *= 1 + v * .2;
    }
   } else { const k = eIn(ct / .32); y += k * 420; rot += k * (i < ch ? -.45 : .45); al *= 1 - cl(ct / .3) }
  }
  if (ses.rr) { const k = cl((t0 - ses.rr - i * .04) / .2); sx *= 1 - k; y -= 30 * k; white = Math.max(white, k) }
  if (al <= 0 || sx <= 0) continue;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.globalAlpha = al;
  card(c, i, t, hv);
  if (white > 0) { rr(-CW / 2, -CH_ / 2, CW, CH_, 14); g.fillStyle = 'rgba(255,255,255,' + cl(white) * al + ')'; g.fill() }
  g.restore();
 }
 if (ses.hasEvo) evoTitle(t, ch >= 0 ? 1 - cl(ct / .18) : 1);
 // 進化カードを選んだとき：ためて、はじけて、名前がドーン
 if (evoSel) {
  const half = D * .5, c = cards[ch];
  if (ct < half) {
   const u = ct / half; g.save(); g.globalCompositeOperation = 'lighter';
   for (let k = 0; k < 44; k++) { const a = hash(k) * TAU, v = (hash(k + 11) + ct * 3.2) % 1, r = 470 * (1 - v) + 30; g.strokeStyle = hsl(k * 23 + t * 200, 70, v * u); g.lineWidth = 1 + 4 * v; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r, CY + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a) * (r + 80), CY + Math.sin(a) * (r + 80)); g.stroke() }
   g.restore(); g.lineWidth = 1;
  } else {
   once('burst', () => {
    se('bf', .6, 0); se('exp', .85, 0); shakeOn(ses, 17, .45);
    spray(ses, W / 2, CY, 120, 1250, null, .85, 0, 8); wave(ses, W / 2, CY, 700, 50, .5); wave(ses, W / 2, CY, 520, 300, .45); wave(ses, W / 2, CY, 340, 190, .4);
   });
   const a = ct - half;
   rays(W / 2, H / 2, 28, 760, t * .9, .34, t * 140, .06); rays(W / 2, H / 2, 16, 640, -t * .7, .24, 45, .07);
   const s = lerp(3, 1, back(a / .22));
   g.save(); g.translate(W / 2, H / 2 - 12); g.scale(s, s); goldText('進化！！', 0, 8, 96, t, true); g.restore();
   const k = eo((a - .1) / .2);
   if (k > 0) { g.globalAlpha = k; let f = 44; g.font = f + 'px Lubri,sans-serif'; while (f > 20 && g.measureText(c.n).width > W - 120) { f--; g.font = f + 'px Lubri,sans-serif' } goldText(c.n, W / 2, H / 2 + 76 + (1 - k) * 30, f, t, false); g.globalAlpha = 1 }
  }
 } else if (ch >= 0) {
  once('sel', () => { const h = kind(cards[ch]).h; spray(ses, cardX(ch), CY, 55, 800, h, .6, 0, 6); wave(ses, cardX(ch), CY, 310, h, .4) });
 }
 rerollBtn(t, cl((t - ses.ready + .15) / .2) * (ch >= 0 ? 1 - cl(ct / .18) : 1));
 drawFx(ses, dt);
 // 閃光
 let fl = 0;
 if (ses.hasEvo) { const a = t - FX.evoIntro * .45; if (a >= 0 && a < .3 && !ses.done.skipped) fl = 1 - a / .3 }
 if (evoSel) { const a = ct - D * .5; if (a >= 0 && a < .3) fl = 1 - a / .3 }
 if (fl > 0) { g.fillStyle = 'rgba(255,250,230,' + fl * FX.flash + ')'; g.fillRect(-30, -30, W + 60, H + 60) }
 g.restore();
 g.globalAlpha = 1; g.lineWidth = 1;
 if (ch >= 0 && ct >= D) finish();
 else if (ses.rr && t0 - ses.rr >= .3) cards = rollNew();   // 次のコマで、新しいカードの登場演出が始まります
}

// 選んだカードを本体に渡して、戦闘へ戻る
function finish() {
 const i = ses.chosen, c = cards[i];
 ses = null;
 _pickAt({ x: cardX(i), y: CY });
 const t = now();
 post = { t0: t, last: t, m: c.evo ? 1.5 : .55, evo: !!c.evo, n: c.n, h: c.evo ? 45 : kind(c).h, parts: [], waves: [] };
 if (c.evo) { spray(post, P.x, P.y, 46, 520, null, .8, 0, 6); wave(post, P.x, P.y, 250, 45, .6); wave(post, P.x, P.y, 160, 300, .45) }
 else { spray(post, P.x, P.y, 14, 260, post.h, .45, 0, 4); wave(post, P.x, P.y, 80, post.h, .35) }
}

// ---------- 戦闘に戻ったあとの余韻（弾が見えるように薄め） ----------
function after() {
 const t = now(), dt = Math.min(.05, Math.max(0, t - post.last)); post.last = t;
 const a = t - post.t0; if (a >= post.m || S.state !== 'play') { post = null; return }
 const fade = cl((post.m - a) / .4);
 g.save();
 if (post.evo) {
  rays(P.x, P.y, 14, 150, a * 3, .2 * fade, 45, .08);
  const w = 46 * (1 - cl(a / .6));
  if (w > 0) { g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(P.x - w, 0, P.x + w, 0); gr.addColorStop(0, 'rgba(255,200,60,0)'); gr.addColorStop(.5, 'rgba(255,245,200,.55)'); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.fillRect(P.x - w, 0, w * 2, H); g.globalCompositeOperation = 'source-over' }
  g.globalAlpha = fade * cl(a / .12);
  goldText(post.n + ' 解放！', W / 2, 104 - 10 * eo(a / .5), 30, t, false);
 } else {
  g.globalAlpha = fade;
  const ty = Math.max(30, P.y - 46 - 26 * eo(a / post.m)), nx = Math.max(90, P.x);
  g.font = '19px Lubri,sans-serif'; const nw = g.measureText('+ ' + post.n).width + 20;
  rr(nx - nw / 2, ty - 20, nw, 28, 8); g.fillStyle = 'rgba(10,14,30,.78)'; g.fill(); g.strokeStyle = hsl(post.h, 65, 1); g.lineWidth = 1.5; g.stroke(); g.lineWidth = 1;
  txt('+ ' + post.n, nx, ty, 19, 'center', '#fff');
 }
 g.globalAlpha = 1;
 drawFx(post, dt);
 g.restore();
}

// ---------- 本体へのつなぎ込み ----------
function fail(err) {
 console.error(err); broken = true; ses = null; post = null;
 for (let i = 0; i < 12; i++) g.restore();   // 描きかけの状態を元に戻す
}

draw = function () {
 if (broken || S.state !== 'pick') {
  _draw.apply(this, arguments);
  if (!broken) { ses = null; if (post) try { g.save(); try { after() } finally { g.restore() } } catch (err) { fail(err) } }
  return;
 }
 // 元の選択画面は描かせずに、戦闘画面だけを描いてもらう
 S.state = 'pickfx';
 try { _draw.apply(this, arguments) } finally { if (S.state === 'pickfx') S.state = 'pick' }
 try {
  if (!ses || ses.cards !== cards) begin();
  g.save(); try { screen() } finally { g.restore() }
 } catch (err) { fail(err) }
};

pickAt = function (p) {
 if (broken) return _pickAt(p);
 try {
  if (!ses || ses.cards !== cards) { begin(); return }
  const t = now();
  if (ses.chosen >= 0 || ses.rr) return;
  if (t - ses.t0 < ses.ready) { if (t - ses.t0 > .15) skip(); return }
  if (t < ses.lock) return;
  if (FX.rerolls > 0 && onBtn(p)) {
   if (rerollLeft() > 0) { S.rerollUsed = (S.rerollUsed || 0) + 1; ses.rr = t; se('sword', .5, 0); spray(ses, W / 2, RB.y + RB.h / 2, 26, 420, 190, .5, 0, 4) }
   return;
  }
  const i = cards.findIndex((c, k) => Math.abs(p.x - cardX(k)) < CW / 2 && p.y > 92 && p.y < 92 + CH_);
  if (i < 0) return;
  ses.chosen = i; ses.ct = t;
  if (cards[i].evo) { se('bc', .6, 0); setTimeout(() => seFade('bc', .12), FX.evoPick * 500) }
  else { se('heal', .55, 0); se('sword', .35, 0) }
 } catch (err) { fail(err); _pickAt(p) }
};

// 出撃のたびにリロール回数を元に戻す
{ const _sr = startRun; startRun = function () { const r = _sr.apply(this, arguments); S.rerollUsed = 0; ses = null; post = null; return r } }

const cv_ = document.getElementById('c');
cv_.addEventListener('pointermove', e => {
 if (e.pointerType !== 'mouse') { mouse = null; return }
 const r = cv_.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
});
cv_.addEventListener('pointerleave', () => { mouse = null });
})();
