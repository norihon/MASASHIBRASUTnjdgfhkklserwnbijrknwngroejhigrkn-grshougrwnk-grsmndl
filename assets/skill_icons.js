// ============================================================
//  スキルのアイコン（skill_icons.js）
//  ・スキル選択画面のカード中央に出るマークです。スキル1つにつき1種類あります
//  ・新しいスキルを足したときは、下の表に「スキル名: c => { 描き方 }」を1つ足してください
//    （足さなくても、系統ごとの共通マークが表示されます）
//  ・座標は中心が (0,0) で、だいたい -17〜17 の範囲に描きます。c はそのカードの基本の色です
// ============================================================
(function () {
const TAU = Math.PI * 2, W_ = '#fff', DK = 'rgba(6,8,20,.9)';
// ---------- 描くための小道具 ----------
const path = (p, close) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (close) g.closePath() };
const line = (p, col, w) => { path(p); g.strokeStyle = col; g.lineWidth = w || 2.4; g.stroke() };
const poly = (p, col) => { path(p, true); g.fillStyle = col; g.fill() };
const dot = (x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill() };
const ring = (x, y, r, col, w, a, b) => { g.beginPath(); g.arc(x, y, r, a || 0, b === undefined ? TAU : b); g.strokeStyle = col; g.lineWidth = w || 2.2; g.stroke() };
const oval = (x, y, rx, ry, rot, col, w) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.strokeStyle = col; g.lineWidth = w || 2; g.stroke() };
const at = (x, y, rot, s, fn) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(); g.restore() };
const bolt = (x, y, s, col) => at(x, y, 0, s, () => poly([[3, -16], [-9, 3], [-2, 3], [-5, 16], [9, -4], [2, -4], [7, -16]], col));
const heart = (x, y, s, col) => at(x, y, 0, s, () => { g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-18, 0, -14, -15, -6, -13); g.bezierCurveTo(-2, -12, 0, -9, 0, -6); g.bezierCurveTo(0, -9, 2, -12, 6, -13); g.bezierCurveTo(14, -15, 18, 0, 0, 12); g.fillStyle = col; g.fill() });
const plus = (x, y, s, col) => { g.fillStyle = col; g.fillRect(x - s / 6, y - s / 2, s / 3, s); g.fillRect(x - s / 2, y - s / 6, s, s / 3) };
const flame = (x, y, s, col, core) => at(x, y, 0, s, () => {
 g.beginPath(); g.moveTo(1, -16); g.bezierCurveTo(4, -7, 13, -3, 10, 6); g.bezierCurveTo(7, 17, -8, 17, -10, 6); g.bezierCurveTo(-12, -2, -5, -3, -5, -9); g.bezierCurveTo(-1, -6, 2, -10, 1, -16); g.fillStyle = col; g.fill();
 if (core) { g.beginPath(); g.moveTo(1, -2); g.bezierCurveTo(7, 4, 5, 12, 0, 12); g.bezierCurveTo(-5, 12, -6, 5, 1, -2); g.fillStyle = core; g.fill() }
});
const flake = (x, y, r, col, w) => {
 for (let i = 0; i < 6; i++) at(x, y, i * Math.PI / 3, 1, () => { line([[0, 0], [0, -r]], col, w); line([[-r * .28, -r * .85], [0, -r * .58], [r * .28, -r * .85]], col, w * .8) });
};
const drop = (x, y, s, col) => at(x, y, 0, s, () => { g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(8, 1, 6, 7, 0, 7); g.bezierCurveTo(-6, 7, -8, 1, 0, -8); g.fillStyle = col; g.fill() });
// 右向きの弾
const bullet = (x, y, s, col) => at(x, y, 0, s, () => { g.beginPath(); g.moveTo(-8, -4); g.lineTo(2, -4); g.quadraticCurveTo(9, -3, 10, 0); g.quadraticCurveTo(9, 3, 2, 4); g.lineTo(-8, 4); g.closePath(); g.fillStyle = col; g.fill() });
// 右向きのミサイル
const missile = (x, y, rot, s, col) => at(x, y, rot, s, () => { poly([[-8, -4], [5, -4], [12, 0], [5, 4], [-8, 4]], col); poly([[-8, -4], [-13, -9], [-3, -4]], col); poly([[-8, 4], [-13, 9], [-3, 4]], col); dot(3, 0, 1.8, DK); poly([[-9, -2.5], [-17, 0], [-9, 2.5]], '#ffb040') });
// 上向きの剣
const sword = (x, y, rot, s, col) => at(x, y, rot, s, () => { poly([[0, -19], [4, -13], [3, 6], [-3, 6], [-4, -13]], col); line([[0, -14], [0, 4]], W_, 1.2); g.fillStyle = col; g.fillRect(-8, 6, 16, 3.5); g.fillRect(-2, 9, 4, 8); dot(0, 18, 2.6, col) });
const disc = (x, y, r, col) => { ring(x, y, r, col, 3.2); ring(x, y, r * .45, W_, 1.8); for (let i = 0; i < 3; i++) at(x, y, i * TAU / 3, 1, () => poly([[r, -2], [r + 4.5, 2], [r - 1, 4]], col)) };
const star = (x, y, r, col, n, inner) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r * (inner || .4) : r; p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]) } poly(p, col) };

window.SKILL_ICONS = {
 // ---------- 基本の強化 ----------
 '連射強化': c => { for (const [x, y] of [[4, -9], [8, 0], [4, 9]]) { bullet(x, y, .95, c); line([[x - 11, y], [x - 20, y]], W_, 1.6) } },
 '攻撃力アップ': c => { sword(-4, 0, 0, .9, c); poly([[10, -14], [17, -5], [13, -5], [13, 8], [7, 8], [7, -5], [3, -5]], W_) },
 'マルチショット': c => { for (const a of [-.55, 0, .55]) at(-12, 0, a, 1, () => { line([[3, 0], [20, 0]], c, 2.6); poly([[28, 0], [18, -5], [18, 5]], c) }); dot(-12, 0, 4, W_) },
 '貫通弾': c => { g.fillStyle = c; g.fillRect(-3, -16, 6, 10); g.fillRect(-3, 6, 6, 10); line([[-17, 0], [8, 0]], W_, 2.6); poly([[18, 0], [6, -6], [6, 6]], W_); line([[5, -9], [10, -13]], c, 2); line([[5, 9], [10, 13]], c, 2) },
 '体力強化': c => { heart(0, 1, 1.15, c); plus(0, -1, 11, W_) },
 'スピードアップ': c => { poly([[-4, -14], [6, -14], [6, -2], [16, 4], [16, 10], [-4, 10]], c); g.fillStyle = W_; g.fillRect(-5, 11, 22, 3); for (const y of [-9, -2, 5]) line([[-9, y], [-17, y]], W_, 2) },
 // ---------- 自動攻撃の武器 ----------
 'ホーミングミサイル': c => { g.setLineDash([3, 4]); g.beginPath(); g.moveTo(-16, 12); g.quadraticCurveTo(-14, -8, 0, -9); g.strokeStyle = W_; g.lineWidth = 1.8; g.stroke(); g.setLineDash([]); missile(3, -5, .35, .85, c); ring(10, 10, 5, W_, 1.5); line([[10, 2], [10, 18]], W_, 1); line([[2, 10], [18, 10]], W_, 1) },
 'オービット': c => { dot(0, 0, 4.5, W_); oval(0, 0, 16, 9, -.5, c, 1.6); for (const [x, y, a] of [[13, -8, .6], [-13, 8, 3.74]]) at(x, y, a, 1, () => poly([[0, -8], [5, 4], [0, 1], [-5, 4]], c)) },
 '雷撃': c => { bolt(0, 0, 1.1, c); line([[-14, -8], [-9, -2], [-15, 4]], W_, 1.5); line([[14, -6], [10, 1], [16, 9]], W_, 1.5) },
 'タレットドローン': c => { line([[-13, -9], [-7, -3]], c, 2.4); line([[13, -9], [7, -3]], c, 2.4); oval(-13, -11, 7, 2, 0, W_, 1.6); oval(13, -11, 7, 2, 0, W_, 1.6); dot(0, 1, 8.5, c); dot(0, 1, 3.5, DK); dot(1, 0, 1.5, W_); g.fillStyle = c; g.fillRect(4, 7, 13, 4); poly([[-4, 9], [-8, 16], [-1, 10]], c) },
 'クレイモア': c => { ring(-4, 5, 19, W_, 2, -1.7, .2); sword(-2, 1, .75, .95, c) },
 'レーザー': c => { poly([[-18, -9], [-8, -6], [-8, 6], [-18, 9]], c); g.fillStyle = c; g.fillRect(-8, -5, 26, 10); g.fillStyle = W_; g.fillRect(-8, -1.8, 26, 3.6); dot(-7, 0, 5, W_) },
 'フォトンディスク': c => { disc(4, 0, 9, c); for (const y of [-6, 0, 6]) line([[-9, y], [-18, y]], W_, 1.8) },
 'ヒールボット': c => { line([[0, -9], [0, -15]], c, 2); dot(0, -16, 2.4, W_); g.fillStyle = c; g.fillRect(-13, -9, 26, 20); dot(-6, -3, 2.6, DK); dot(6, -3, 2.6, DK); plus(0, 5, 9, W_); g.fillStyle = c; g.fillRect(-17, -4, 3, 9); g.fillRect(14, -4, 3, 9); g.fillRect(-8, 13, 16, 3) },
 'サイクロン': c => { [[0, -13, 16], [-2, -7, 13], [1, -1, 10], [-1, 5, 7], [2, 10, 4.5], [0, 15, 2]].forEach(([x, y, r], i) => oval(x, y, r, r * .22 + .8, i % 2 ? .08 : -.08, i % 2 ? W_ : c, 2.2)) },
 'レールガン': c => { g.fillStyle = c; g.fillRect(-14, -12, 24, 4); g.fillRect(-14, 8, 24, 4); g.fillRect(-18, -12, 6, 24); dot(0, 0, 6, W_); ring(0, 0, 9, c, 1.5); poly([[6, -3], [19, 0], [6, 3]], W_) },
 'ナイフ': c => { at(-1, -2, .8, 1, () => { poly([[0, -17], [4, -9], [3.5, 3], [-3.5, 3], [-3, -10]], W_); g.fillStyle = c; g.fillRect(-6, 3, 12, 3); g.fillRect(-2.5, 6, 5, 10) }); drop(11, 8, 1, c) },
 'シールド': c => { poly([[0, -17], [15, -11], [13, 5], [0, 17], [-13, 5], [-15, -11]], c); poly([[0, -11], [9, -7], [8, 3], [0, 11], [-8, 3], [-9, -7]], DK); poly([[0, -6], [5, 0], [0, 6], [-5, 0]], W_) },
 // ---------- 炎 ----------
 '火炎弾': c => { at(-3, 0, -Math.PI / 2, 1, () => flame(0, -3, .95, c)); dot(8, 0, 7, c); dot(9, 0, 3.8, W_) },
 '業火': c => { flame(-10, 5, .65, c); flame(10, 5, .65, c); flame(0, -1, 1.1, c, W_) },
 '火炎瓶': c => { at(-2, 4, .35, 1, () => { g.fillStyle = c; g.fillRect(-7, -3, 14, 16); g.fillRect(-3, -10, 6, 8); g.fillStyle = W_; g.fillRect(-4, 2, 8, 5); flame(1, -16, .48, '#ffb040', W_) }) },
 // ---------- 氷 ----------
 '氷結弾': c => { poly([[18, 0], [6, -8], [-3, 0], [6, 8]], c); poly([[13, 0], [6, -4], [1, 0], [6, 4]], W_); line([[-6, 0], [-18, 0]], c, 2.4); line([[-4, -7], [-13, -9]], W_, 1.8); line([[-4, 7], [-13, 9]], W_, 1.8) },
 '凍結': c => { poly([[0, -17], [15, -9], [0, -1], [-15, -9]], W_); poly([[-15, -9], [0, -1], [0, 17], [-15, 9]], c); g.save(); g.globalAlpha *= .6; poly([[15, -9], [0, -1], [0, 17], [15, 9]], c); g.restore(); line([[0, -1], [0, 17]], W_, 1.4); line([[-11, -2], [-5, 8]], W_, 1.4) },
 '冷気オーラ': c => { flake(0, 0, 10, W_, 2); g.setLineDash([6, 4]); ring(0, 0, 16, c, 2.4); g.setLineDash([]) },
 '氷砕き': c => { poly([[-15, 16], [-8, 0], [-2, 8], [3, 2], [9, 16]], c); line([[-5, 8], [-3, 16]], DK, 1.6); at(7, -6, .75, 1, () => { g.fillStyle = W_; g.fillRect(-9, -9, 18, 9); g.fillRect(-2, 0, 4, 15) }); line([[-12, -5], [-17, -9]], W_, 1.8); line([[-9, -10], [-11, -16]], W_, 1.8) },
 // ---------- 回復 ----------
 '撃破回復': c => { dot(-5, -5, 10, W_); g.fillStyle = W_; g.fillRect(-10, 1, 10, 8); dot(-9, -5, 2.8, DK); dot(-1, -5, 2.8, DK); line([[-7, 4], [-7, 9]], DK, 1); line([[-3, 4], [-3, 9]], DK, 1); dot(9, 8, 9, DK); plus(9, 8, 15, c) },
 '自己再生': c => { for (const a of [0, Math.PI]) at(0, 0, a, 1, () => { ring(0, 0, 14, c, 3, -2.7, -.55); poly([[16, -3], [6, -6], [15, -13]], c) }); plus(0, 0, 13, W_) },
 'メディキット': c => { ring(0, -8, 6, c, 3, Math.PI, TAU); g.fillStyle = c; g.fillRect(-16, -8, 32, 23); g.fillStyle = W_; g.fillRect(-16, -1, 32, 1.4); plus(0, 5, 15, W_) },
 '治癒の波動': c => { plus(0, 0, 13, W_); for (const r of [11, 16.5]) { ring(0, 0, r, c, 2.6, -.75, .75); ring(0, 0, r, c, 2.6, Math.PI - .75, Math.PI + .75) } },
 // ---------- 特殊 ----------
 'プラズマバレット': c => { dot(-5, 5, 9, c); dot(-5, 5, 4.5, W_); oval(-5, 5, 13, 5, -.6, W_, 1.2); g.beginPath(); g.moveTo(1, -5); g.quadraticCurveTo(6, -17, 14, -8); g.strokeStyle = c; g.lineWidth = 2.4; g.stroke(); poly([[17, -2], [8, -8], [17, -13]], c) },
 '漏電ブレイカー': c => { for (const [x, y] of [[-8, 8], [8, -8]]) at(x, y, -.78, 1, () => oval(0, 0, 10, 5.5, 0, c, 3)); bolt(0, 0, .8, W_) },
 '避雷針': c => { line([[0, -7], [0, 14]], c, 3.2); line([[-10, 16], [0, 8], [10, 16]], c, 2.6); for (const [y, w] of [[2, 6], [-3, 5]]) line([[-w, y], [w, y]], W_, 2); dot(0, -9, 4.2, W_); line([[0, -13], [0, -18]], c, 2); line([[-17, -17], [-10, -12], [-13, -9], [-5, -9]], W_, 1.8); line([[17, -3], [10, -7], [12, -10], [5, -9]], W_, 1.8) },
 'バイオハザード': c => {
  for (let i = 0; i < 3; i++) at(0, 1, i * TAU / 3, 1, () => { g.beginPath(); g.arc(0, -8, 9, 0, TAU); g.arc(0, -11.5, 6.6, 0, TAU, true); g.fillStyle = c; g.fill() });
  dot(0, 1, 3.6, DK); ring(0, 1, 8, c, 2.4); dot(0, 1, 1.6, W_);
 },
 'グロウ': c => { g.beginPath(); g.moveTo(-3, 17); g.bezierCurveTo(8, 8, -9, -1, 3, -13); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); for (const [x, y, a] of [[-8, 5, .5], [9, -3, -.6], [-6, -10, .75]]) { g.beginPath(); g.ellipse(x, y, 8, 3.8, a, 0, TAU); g.fillStyle = c; g.fill(); line([[x - Math.cos(a) * 6, y - Math.sin(a) * 6], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], DK, 1) } dot(4, -14, 3.4, W_) },
 // ---------- 進化 ----------
 '超圧縮レーザー': c => { for (const a of [-.6, 0, .6]) at(-12, 0, a, 1, () => { g.fillStyle = c; g.fillRect(0, -3, 30, 6); g.fillStyle = W_; g.fillRect(0, -1, 30, 2) }); dot(-12, 0, 7, W_); ring(-12, 0, 9.5, c, 1.5) },
 '死神の鎌': c => { line([[10, -13], [-12, 17]], W_, 3.2); g.beginPath(); g.moveTo(13, -11); g.bezierCurveTo(3, -22, -14, -15, -18, 1); g.bezierCurveTo(-9, -9, 0, -10, 8, -5); g.closePath(); g.fillStyle = c; g.fill(); drop(11, 9, .9, '#a6f070') },
 'ブラスタービット': c => { dot(0, 0, 5, W_); ring(0, 0, 8.5, c, 1.5); for (let i = 0; i < 8; i++) at(0, 0, i * TAU / 8, 1, () => poly([[18, 0], [13.5, -3.4], [10.5, 0], [13.5, 3.4]], c)) },
 '凍結ミサイル': c => { flake(7, -7, 9, W_, 1.8); missile(-3, 6, -.7, .95, c) },
 'マルチミサイル': c => { missile(-6, -9, -.35, .62, c); missile(5, 0, .05, .75, c); missile(-5, 10, .5, .62, c); star(14, 11, 6, W_, 6) },
 '時空斬クレイモア': c => { ring(0, 0, 15.5, c, 3, .35, TAU - .55); poly([[18, -2], [11, -13], [8, -3]], c); ring(0, 0, 11, W_, 1.2, 2, 5.2); sword(0, 0, .75, .72, W_) },
 'プラズマクレイモア': c => { sword(0, 1, -.75, .88, c); sword(0, 1, .75, .88, c); bolt(0, -8, .55, W_) },
 'ガーディアン': c => { dot(0, 0, 6, W_); ring(0, 0, 3, c, 1.6); for (let i = 0; i < 6; i++) at(0, 0, i * TAU / 6, 1, () => poly([[0, -18], [6, -9], [0, -11], [-3, -7]], c)) },
 'ブラックホール': c => { for (let i = 0; i < 3; i++) at(0, 0, i * TAU / 3, 1, () => { g.beginPath(); g.moveTo(8, 0); g.bezierCurveTo(12, 9, 2, 18, -10, 14); g.strokeStyle = c; g.lineWidth = 2.8; g.stroke() }); dot(0, 0, 8, '#000'); ring(0, 0, 8.5, W_, 1.8) },
 'フォトンディスク改': c => { g.fillStyle = W_; g.fillRect(-18, -16, 3, 32); g.fillRect(-18, 14, 34, 3); line([[10, -16], [-14, -4], [-4, 11]], c, 2); disc(5, 3, 7, c) },
 'ラグナロク': c => { g.fillStyle = c; g.fillRect(-8, -18, 16, 28); g.fillStyle = W_; g.fillRect(-3.5, -18, 7, 28); star(0, 10, 15, c, 8, .45); star(0, 10, 7, W_, 8, .5) },
 '連鎖タレット': c => { dot(-9, 8, 7, c); dot(-9, 8, 2.8, DK); g.fillStyle = c; g.fillRect(-6, 3, 9, 4); line([[1, 2], [3, -7], [8, -3], [11, -11]], W_, 2.4); dot(11, -12, 4, c); line([[11, -12], [14, -1], [10, 3], [14, 12]], W_, 1.8); dot(14, 12, 3.4, c) },
 'クナイ': c => { at(1, -1, .8, 1, () => { poly([[0, -19], [6.5, -6], [0, 2], [-6.5, -6]], c); line([[0, -16], [0, 0]], W_, 1.2); line([[0, 2], [0, 11]], W_, 3.4); ring(0, 15, 4, c, 2.4) }); ring(-1, 1, 16, W_, 1.6, 1.9, 3.6); poly([[-17, -11], [-18, -1], [-10, -6]], W_) },
 '疾風迅雷': c => { bolt(6, 0, 1.05, c); bolt(-8, 3, .6, W_); for (const [y, x] of [[-12, -3], [-5, -9]]) { g.beginPath(); g.moveTo(-18, y); g.lineTo(x, y); g.quadraticCurveTo(x + 5, y, x + 3, y - 4); g.strokeStyle = W_; g.lineWidth = 1.8; g.stroke() } },
 'インフェルノ': c => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; flame(Math.cos(a) * 11.5, Math.sin(a) * 11.5, .46, c) } dot(0, 1, 4.5, W_) },
 'ライフスティール': c => { heart(0, 4, 1.05, c); poly([[-11, -17], [-3, -17], [-6.5, -3]], W_); poly([[3, -17], [11, -17], [6.5, -3]], W_); line([[-13, -17], [13, -17]], W_, 2) },
 // ---------- 進化第3弾 ----------
 'ダイナモモーター': c => { const p = []; for (let i = 0; i < 32; i++) { const a = i * TAU / 32, r = i % 4 < 2 ? 17.5 : 13; p.push([Math.cos(a) * r, Math.sin(a) * r]) } poly(p, c); dot(0, 0, 9.5, DK); bolt(0, 0, .52, W_) },
 '上振れシューティング': c => { bullet(-7, 7, 1, c); bullet(9, 7, 1, W_); line([[-17, 4], [-18, 4]], W_, 2); line([[-17, 11], [-18, 11]], W_, 2); poly([[0, -18], [11, -7], [4.5, -7], [4.5, -1], [-4.5, -1], [-4.5, -7], [-11, -7]], c) },
 '激おこぷんぷん丸': c => { for (let i = 0; i < 4; i++) at(-1, 2, i * Math.PI / 2 + Math.PI / 4, 1, () => { g.beginPath(); g.moveTo(14, -7); g.quadraticCurveTo(3, 0, 14, 7); g.strokeStyle = c; g.lineWidth = 4.2; g.stroke() }); dot(11, -13, 3.6, W_); dot(15.5, -8, 2.4, W_) },
 '瞬足': c => { poly([[-3, -12], [6, -12], [6, -2], [17, 3], [17, 9], [-3, 9]], c); g.fillStyle = W_; g.fillRect(-4, 10, 22, 3); for (const [y, x] of [[-11, -17], [-5, -15], [1, -13]]) poly([[-3, y], [x, y - 5], [x + 4, y + 1], [-3, y + 4]], W_); dot(-8, 15, 2.6, c); dot(0, 17, 2.6, c) },
 'フロストキャッスル': c => { for (const [x, w, h] of [[-12, 8, 20], [12, 8, 20], [0, 11, 28]]) poly([[x - w / 2, 16], [x - w / 2, 16 - h * .68], [x, 16 - h], [x + w / 2, 16 - h * .68], [x + w / 2, 16]], c); poly([[-3, 16], [-3, 9], [0, 6], [3, 9], [3, 16]], DK); flake(11, -12, 6.5, W_, 1.4); line([[-17, 16], [17, 16]], W_, 2) }
};
})();
