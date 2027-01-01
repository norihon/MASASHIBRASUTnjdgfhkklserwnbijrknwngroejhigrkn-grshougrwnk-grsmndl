// ============================================================
//  スマホの操作ボタンの調整画面  （pad.js）
//  ・設定画面の「ボタンの配置・大きさを調整」から開く
//  ・ボタンはドラッグで移動。押して選ぶと、大きさを変えられる
//  ・初期値は index.html の PAD_DEF。保存先は VOL.pad
// ============================================================
(()=>{
const NAME={fire:'発射',dodge:'回避',ab:'アビリティ',stick:'スティック'};
const COL={fire:'255,110,90',dodge:'120,200,255',ab:'255,200,80',stick:'170,215,255'};
const TOP=170;                          // これより上は設定の操作パネル
let sel='fire',drag=null,cur=null;      // cur = 編集中の内容（操作のたびに保存）
const isStick=()=>VOL.ctrl==='stick';
const keys=()=>['fire','dodge','ab'].concat(isStick()&&cur.fixed?['stick']:[]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const store=()=>{VOL.pad=JSON.parse(JSON.stringify(cur));saveSet()};
function keepIn(b){b.x=Math.round(clamp(b.x,b.r,W-b.r));b.y=Math.round(clamp(b.y,TOP+b.r,H-b.r))}
function open_(){cur=Object.assign(JSON.parse(JSON.stringify(PAD_DEF)),JSON.parse(JSON.stringify(VOL.pad||{})));sel='fire';drag=null}
const size=d=>{const k=keys().includes(sel)||sel==='stick'?sel:'fire',b=cur[k],st=k==='stick';b.r=clamp(b.r+d,st?40:28,st?100:80);keepIn(b);store()};
const step=(k,d,a,b)=>{cur[k]=+clamp(cur[k]+d,a,b).toFixed(1);store()};

// 「－ 値 ＋」の1組
const pair=(x,y,label,val,minus,plus)=>({x,y,label,val,btns:[{x,y,w:44,h:38,t:'－',fn:minus},{x:x+150,y,w:44,h:38,t:'＋',fn:plus}]});
function panel(){
 const pairs=[pair(30,72,'大きさ（'+NAME[sel]+'）',cur[sel].r,()=>size(-4),()=>size(4)),
  pair(250,72,'ボタンの濃さ',Math.round(cur.alpha*100)+'%',()=>step('alpha',-.1,.3,1),()=>step('alpha',.1,.3,1))];
 const btns=[{x:W-330,y:14,w:170,h:38,t:'初期状態に戻す',fn:()=>{cur=JSON.parse(JSON.stringify(PAD_DEF));sel='fire';store()}},
  {x:W-146,y:14,w:120,h:38,t:'完了',big:0,fn:()=>{S.state='set'}}];
 if(isStick()){
  pairs.push(pair(470,72,'デッドゾーン',cur.dead,()=>step('dead',-2,0,36),()=>step('dead',2,0,36)));
  btns.push({x:690,y:72,w:240,h:38,t:'位置：'+(cur.fixed?'固定':'押した場所'),fn:()=>{cur.fixed=cur.fixed?0:1;sel=cur.fixed?'stick':'fire';store()}});
  if(!cur.fixed)pairs.push(pair(30,130,'大きさ（スティック）',cur.stick.r,()=>{cur.stick.r=clamp(cur.stick.r-4,40,100);store()},()=>{cur.stick.r=clamp(cur.stick.r+4,40,100);store()}))}
 else pairs.push(pair(470,72,'指と自機の距離',cur.offx,()=>step('offx',-10,0,160),()=>step('offx',10,0,160)));
 return{pairs,btns:btns.concat(...pairs.map(p=>p.btns))}}

function draw_(){
 const{pairs,btns}=panel();
 g.fillStyle='rgba(8,12,26,.9)';g.fillRect(0,0,W,H);
 g.fillStyle='rgba(28,40,68,.95)';g.fillRect(0,0,W,TOP);g.fillStyle='rgba(120,200,255,.4)';g.fillRect(0,TOP,W,2);
 txt('ボタンの調整',26,41,24,'left');txt('ボタンはドラッグで移動できます',220,40,14,'left','#9ab');
 for(const p of pairs){txt(p.label,p.x+97,p.y-7,14,'center','#bcd');txt(String(p.val),p.x+97,p.y+26,20,'center')}
 for(const b of btns)drawBtn(Object.assign({},b,{fs:b.w<60?22:17}));
 for(const k of keys()){const b=cur[k];g.save();g.globalAlpha=cur.alpha;
  g.fillStyle='rgba('+COL[k]+',.3)';g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill();
  g.strokeStyle='rgba('+COL[k]+',.9)';g.lineWidth=3;g.stroke();
  if(k==='stick'){g.fillStyle='rgba(190,225,255,.6)';g.beginPath();g.arc(b.x,b.y,b.r*.43,0,7);g.fill();
   if(cur.dead){g.setLineDash([4,4]);g.lineWidth=2;g.strokeStyle='#fff';g.beginPath();g.arc(b.x,b.y,cur.dead,0,7);g.stroke();g.setLineDash([])}}
  g.restore();
  if(k!=='stick')txt(NAME[k],b.x,b.y+6,Math.min(20,Math.round(b.r*(k==='ab'?.34:.42))),'center');
  if(k===sel){g.strokeStyle='#ffd84a';g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();g.arc(b.x,b.y,b.r+7,0,7);g.stroke();g.setLineDash([]);g.lineWidth=1}}}

function click(p){
 for(const b of panel().btns)if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h){b.fn();return}
 for(const k of keys().slice().reverse()){const b=cur[k];if(Math.hypot(p.x-b.x,p.y-b.y)<=b.r+8){sel=k;drag={dx:b.x-p.x,dy:b.y-p.y};return}}}

const cv=document.getElementById('c');
cv.addEventListener('pointermove',e=>{if(S.state!=='pad'||!drag)return;const p=pos(e),b=cur[sel];b.x=p.x+drag.dx;b.y=p.y+drag.dy;keepIn(b)});
const drop=()=>{if(drag&&S.state==='pad')store();drag=null};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);

if(!UI.includes('pad'))UI.push('pad');
{const _uc=uiClick;uiClick=function(p){if(S.state==='pad'){click(p);return}const was=S.state;_uc.apply(this,arguments);if(was!=='pad'&&S.state==='pad')open_()}}
{const _du=drawUI;drawUI=function(){if(S.state==='pad'){draw_();return}return _du.apply(this,arguments)}}
})();
