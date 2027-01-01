// ============================================================
//  隠しボス（第一〜第四形態）
//  ・第四形態「★超激マジギレつよつよ最強鬼つよアルティメットスーパーハイパー強すぎ俺S★」：画面に収まらない龍。体は背景の奥までのびる。攻撃は5種類：
//    ①体から出る大量の追尾ミサイル ②体を突き破って子分モンスター召喚 ③壊せない8方向爆弾 ④予測線で画面がうまる連続レーザー ⑤体に囲まれて狭くなった場所でのらせん弾幕
//    数値はこのファイルの C4 にまとめてあります（体力・ミサイル数・子分の数・レーザーの波の数・弾幕の濃さなど）
//    第四形態が始まると、自機に超覚醒の演出が入り、超覚醒剤だけが出るスキル選択になります（超覚醒スキルは別パート sa_part の SUPER_AWAKE）
//  ・プレゼントコード 39386472430 を入力すると、いきなり始まる（ステージ選択には出ません）
//  ・背景は真っ黒。何もいないところへ、画面の外からレーザーと弾幕の不意打ち →
//    終わるとボスが奥からゆっくり現れて、話しかけてくる（画面を押して次へ）→ 戦闘開始
//  ・ボスの見た目は assets/sb_face.png（顔）／sb_armbent.png／sb_armlong.png／sb_hand.png（腕）／sb_blob.png（謎の塊）だけでできています
//  ・攻撃は4種類：①3重らせん弾幕 ②極太レーザー10連撃 ③腕ブーメラン連発 ④迫りくる壁。弾・レーザー・腕・壁はぜんぶ虹色
//  ・攻撃が切り替わるとき、まれに操作が反転する（その攻撃が終わると元に戻る）
//  ・回復アイテムは出ません。ときどき流れてくるプレゼントボックスに触れるとスキルを1つ選べます
//  ・第一形態を倒すと、装甲がはじけて人型の「俺」（第二形態）になる。攻撃は5種類：
//    ①2重らせん交差弾幕 ②薙ぎ払いレーザー12連発 ③壁＋弾幕 ④散弾爆弾（通常攻撃でだけ壊せる） ⑤ロックオン針3本同時
//    第二形態の絵は assets/sb_torso.png（sb_blob.png を起こして切り抜いたもの）と、第一形態と同じ腕のパーツだけでできています
//  ・第二形態を倒すと、第三形態「超アルティメット俺」になる（より人型に近い姿／顔でできた虹色のわっか／虹色に光る目／奥行きのある背景）。攻撃は5種類：
//    ①回転十字レーザー ②弾速がまばらな弾幕の乱射 ③回らないとよけられない連続レーザー ④こわせない8方向散弾爆弾の乱射 ⑤あげたてポテト乱射（油跳ね）
//  ・数値は、下の C（第一形態）と C2（第二形態）と C3（第三形態）にまとめてあります（体力・ダメージ・攻撃の長さ・反転の確率など）
// ============================================================
(function(){
const CODE='39386472430';
const C={
 hp:4000,                                   // ボスの体力（第一形態）
 x:W-215,y:H/2-8,                           // 戦闘中のボスの位置
 r:104,                                     // ボスの当たり判定の半径
 dm:{bullet:11,laser:30,arm:26,wall:24},    // 攻撃ごとのダメージ（ステージの被ダメ倍率 1.2 が掛かります）
 len:{spiral:12.5,laser:0,boom:0,wall:0},   // 攻撃の長さ（秒）。0 は「回数を打ち終わるまで」
 rest:1.7,                                  // 攻撃と攻撃のあいだの秒数
 revP:.2,                                   // 攻撃が切り替わるときに、操作が反転する確率
 lzHw:34,                                   // 極太レーザーの太さ（半分）
 wallV:185,wallN:8,wallGap:1.25,            // 壁：流れる速さ／層の数／層と層のあいだの秒数
 boomN:9,boomT:2.5,                         // 腕ブーメラン：投げる回数／1回の飛ぶ時間
 giftFirst:9,giftEvery:22,                  // プレゼントボックス：最初に出る秒数／出る間隔
 ambEnd:15.6,emerge:4.4                     // 不意打ちの長さ／ボスが現れる演出の長さ
};
const C2={
 hp:5200,                                   // 第二形態の体力
 x:W-200,y:H/2-6,r:112,                    // 戦闘中の位置／当たり判定の半径
 dm:{bullet:12,laser:30,needle:20,wall:24,shrap:15,bomb:18},
 rest:1.5,revP:.14,                         // 攻撃のあいだの秒数／操作反転の確率
 spiral:{len:13,tick:.085,spd:158},         // 2重らせん：長さ／弾を出す間隔／弾の速さ
 sweep:{n:12,gap:.95,wn:.7,fr:1.45,hw:30,span:1.55},   // 薙ぎ払い：本数／間隔／予告の秒数／照射の秒数／太さ(半分)／振る角度
 wall:{n:9,v:200,gap:1.15},                 // 壁：層の数／流れる速さ／層のあいだの秒数
 bomb:{n:6,per:2,spread:.42,hold:1.1,gap:2.1,max:4,hits:5,fuse:5,spd:125,shrapN:30,shrapSp:540,aimN:8,aimSp:760}, // 爆弾：投げる回数／1回に投げる個数／広がる角度／間隔／同時に出る数／壊すのに必要な通常弾の数／導火線の秒数／飛ぶ速さ／散弾の数と速さ
 needle:{volleys:10,gap:.98,lock:.8,hold:.3,spd:800,len:78}  // 針：回数／間隔／ロックオン追尾の秒数／固定してから撃つまで／速さ／長さ
};
const C3={
 hp:6800,                                   // 第三形態の体力
 x:W-190,y:H/2-8,r:104,                    // 戦闘中の位置／当たり判定の半径
 dm:{bullet:13,laser:30,cross:26,shrap:15,fry:14,oil:11},
 rest:1.4,revP:.12,                         // 攻撃のあいだの秒数／操作反転の確率
 cross:{wn:1.3,hw:15,len:1600,starts:[[0,.36,.5,.85,11.5],[3.6,.74,.2,-1,8.6],[7.2,.74,.8,1.1,5.6]]}, // 回転十字レーザー：予告の秒数／太さ(半分)／長さ／[何秒後, 位置x, 位置y(画面に対する割合), 回る速さ(rad/秒), 続く秒数]
 spray:{len:11,tick:.05,n:4,vmin:70,vmax:470},   // 乱射：長さ／間隔／1回の発数／弾の遅い速さ〜速い速さ
 blast:{n:18,gap:.76,gapMin:.5,wn:.88,fr:.34,hw:21,lead:.27,R:430},   // 回って避けるレーザー：回数／間隔／予告／照射の秒数／太さ／狙いを固定する何秒前／出る場所の距離
 b8:{n:24,gap:.34,max:7,fly:.7,fuse:.65,sp1:265,sp2:165},   // 8方向爆弾：個数／間隔／同時に出る数／飛ぶ秒数／導火線／弾の速さ（外側・内側）
 fry:{len:13.5,tick:.07,oil:.05,lob:.14}    // ポテト：長さ／ポテトの間隔／床の油の間隔／油を投げる間隔
};
const LINES=[
 'やあ！こんちんわ！',
 'ﾝ"ﾝ"ﾝ"？何でお↑れ↓がいるかって？',
 '何で逆におれのgameなのに俺がいないと思ッた？',
 'ああああああああああああああああああああああああああああああああああああああああああ！！！！！！！！！！！！！！！！！！！！！！！！！！！１',
 'お貴様みたいな女ヌブchi５６がしてヤruuuuuuuuuuuuuuuuuuuuuuu!!!!!!!!!!!!!!!!!'
];
const SPD=[16,18,20,55,42];                 // 文字が出る速さ（1秒あたりの文字数）
const LINES2=['mnmnmnm!?!???装甲ガ石皮壊??!','第ニ形態niiiiiiiii!!!!!!!!!!!!!!?'];
const SPD2=[22,30];
const LINES3=['いたい！くるしい！かなしい！','教育教育教育教育教育教育教育教育死刑死刑死刑死刑死刑死刑死刑死刑死刑死刑死刑死刑死刑死刑死刑教育教育教育教育'];
const SPD3=[14,62];
const REVLINE='mnnnnnnnmmm!!移重力操SA反転？！o目で十!!!!!';

// ---------------- ステージの登録（ステージ選択には、プレゼントコードを一度入力したあとから「EXTRA ？？？」として出ます） ----------------
const IDX=CFG.stages.length;
CFG.stages.push({n:'？？？',no:'？',bk:'god',boss:99999999,hpm:1,dmm:1.2,spdm:1,xpm:1,spm:1,late:1,minsp:.3,cap:0,
 desc:['何かが、そこで待っている。','引き返すなら、今のうち。'],rw:{coin:0,gem:0,pt:{}}});

// ---------------- 画像 ----------------
const I={};
const IMN=['face','armbent','armlong','hand','blob','torso'];
IMN.forEach(n=>{const im=new Image();im.src='assets/sb_'+n+'.png';I[n]=im});
const imgOk=()=>IMN.every(n=>I[n].complete&&I[n].naturalWidth>0);
const HN=9;
let TT=null;
function tint(img,fill,al,sc){const c=document.createElement('canvas');c.width=Math.max(2,Math.round(img.width*sc));c.height=Math.max(2,Math.round(img.height*sc));const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);x.globalCompositeOperation='source-atop';x.globalAlpha=al;x.fillStyle=fill;x.fillRect(0,0,c.width,c.height);return c}
function hueSet(img,sc,al){const a=[];for(let i=0;i<HN;i++)a.push(tint(img,'hsl('+i*360/HN+',100%,56%)',al,sc));return a}
function prep(){
 if(TT||!imgOk())return;
 TT={fr:tint(I.face,'#ff1a40',.6,.75),fc:tint(I.face,'#10e8ff',.6,.75),fw:tint(I.face,'#ffffff',.85,.75),fn:tint(I.face,'#000000',0,.75),
  armbent:hueSet(I.armbent,.55,.62),hand:hueSet(I.hand,.55,.62),armlong:hueSet(I.armlong,.55,.62),blob:hueSet(I.blob,.6,.55),
  // 第二形態：ダメージを受けたとき白くするための版と、ずれて見える赤・青の版
  tw:{torso:tint(I.torso,'#ffffff',.8,.5),hand:tint(I.hand,'#ffffff',.8,.5),armlong:tint(I.armlong,'#ffffff',.8,.5),armbent:tint(I.armbent,'#ffffff',.8,.5)},
  tr:tint(I.torso,'#ff1a40',.6,.5),tc:tint(I.torso,'#10e8ff',.6,.5)};
 // 見張り用：ブラウザがキャンバスの中身を空にしたら、ここが透明になる（canvas保護 guard.js が確かめて、作り直す）
 {const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,8,8);TT.cn=c}}

// ---------------- 状態 ----------------
const SB={on:false,talk:false,li:0,ci:0,tt:0,done:false,wr:null,swUntil:0,lastAdv:0,rev:false,pick:0,say:null,bl:[],lz:[],wl:[],bo:[],gb:[],err:0,flash:0,
 nd:[],lk:[],bm:[],fr:[],cx:[],b8:[],ms:[],mn:[],bu:[],ar:null,freeze:false,awk:null,ban4:0,api:{},mode:1,sess:0,L:LINES,SPd:SPD,after:null};
window.__secretBoss=SB;
SB.ttBlank=()=>{try{if(!TT||!TT.cn)return false;return TT.cn.getContext('2d').getImageData(4,4,1,1).data[3]===0}catch(e){return false}};
SB.resetTT=()=>{TT=null;prep()};
const rr=(a,b)=>a+Math.random()*(b-a);
const rnd=(i,s)=>{const v=Math.sin(i*12.9898+s*78.233)*43758.5453;return v-Math.floor(v)};
const HC=[];for(let i=0;i<72;i++){const h=i*5;HC.push({core:'hsl('+h+',100%,64%)',glow:'hsla('+h+',100%,60%,.30)'})}
const hcol=h=>HC[(((h%360)+360)%360/5)|0];
const segD=(px,py,x1,y1,x2,y2)=>{const vx=x2-x1,vy=y2-y1,wx=px-x1,wy=py-y1,l=vx*vx+vy*vy,u=l?Math.max(0,Math.min(1,(wx*vx+wy*vy)/l)):0;return Math.hypot(wx-vx*u,wy-vy*u)};
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);

function newSec(){return{god:1,sec:1,x:W+560,y:H/2,r:C.r,hp:C.hp,max:C.hp,t:0,f:0,ik:1e9,ph:'amb',amT:0,ae:0,et:0,al:0,sc:.6,jaw:0,jawT:0,gl:0,pat:null,bag:[],cd:1.3,armOut:[0,0,0,0],revSaid:0,gt:C.giftFirst,rain:0,rainT:0,lastPat:'',
 form:1,fa:1.95,ba:2.7,baT:2.7,aim:null,yo:0,sh:0,shot:0,thr:0,rg:0,eye:0,bgA:0,as:0}}
function init(){
 SB.on=true;SB.talk=false;SB.li=0;SB.ci=0;SB.tt=0;SB.rev=false;SB.pick=0;SB.say=null;SB.bl=[];SB.lz=[];SB.wl=[];SB.bo=[];SB.gb=[];SB.flash=0;SB.swUntil=0;
 SB.nd=[];SB.lk=[];SB.bm=[];SB.fr=[];SB.cx=[];SB.b8=[];SB.ms=[];SB.mn=[];SB.bu=[];SB.ar=null;SB.freeze=false;SB.awk=null;SB.ban4=0;SB.idx=IDX;SB.cleared=0;SB.dx=[];SB.banF=0;setC4(false);SB.mode=1;SB.sess=0;SB.L=LINES;SB.SPd=SPD;SB.after=null;
 S.bt=99999999;S.rot=0;S.rotv=0;S.cx=0;S.cv=0;S.bossOn=false;S.ban=0;
 S.boss=newSec()}

// ---------------- 攻撃のもと ----------------
function edge(side){if(side===0)return{x:-40,y:rr(30,H-30)};if(side===1)return{x:W+40,y:rr(30,H-30)};if(side===2)return{x:rr(30,W-30),y:-40};return{x:rr(30,W-30),y:H+40}}
function laser(x,y,a,wn,hw,o){const L=Object.assign({x,y,a,t:0,wn,fr:.34,hw,hue:Math.random()*360,trk:0},o||{});SB.lz.push(L);se('bc',.3,70);return L}
function aimLaser(side,wn,hw,spread,o){const p=edge(side),tx=P.x+rr(-spread,spread),ty=P.y+rr(-spread,spread);return laser(p.x,p.y,Math.atan2(ty-p.y,tx-p.x),wn,hw,o)}
function bullet(x,y,a,sp,h,o){if(SB.bl.length>1300)return;SB.bl.push(Object.assign({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:5.5,h,dm:(S.boss&&S.boss.form===4?C4.dm.bullet:S.boss&&S.boss.form===3?C3.dm.bullet:S.boss&&S.boss.form===2?C2.dm.bullet:C.dm.bullet)*(S.boss&&S.boss.ph==='amb'?.7:1),w:0},o||{}))}
function ring(x,y,n,sp,off,h0){for(let i=0;i<n;i++)bullet(x,y,off+i*6.2832/n,sp,(h0+i*360/n)%360)}
function curtain(side,n,sp,h0){   // 画面の端から、すき間をひとつ空けた弾の列が流れてくる
 const gap=1+(Math.random()*(n-5)|0);
 for(let i=0;i<n;i++){if(i>=gap&&i<gap+4)continue;const h=(h0+i*14)%360;
  if(side===0)bullet(-30,(i+.5)*H/n,0,sp,h,{r:7});
  else if(side===1)bullet(W+30,(i+.5)*H/n,Math.PI,sp,h,{r:7});
  else if(side===2)bullet((i+.5)*W/n*1,-30,Math.PI/2,sp,h,{r:7});
  else bullet((i+.5)*W/n,H+30,-Math.PI/2,sp,h,{r:7})}}

// ---------------- 不意打ち（最初の約16秒） ----------------
const AMB=[
 [1.6,()=>{for(let i=0;i<4;i++)aimLaser(1,.55,13,60+i*30)}],
 [3.3,()=>curtain(0,15,210,0)],[4.1,()=>curtain(0,15,210,120)],[4.9,()=>curtain(0,15,210,240)],
 [5.7,()=>{for(let i=0;i<6;i++){const x=Math.max(30,Math.min(W-30,P.x+(i-2.5)*92+rr(-20,20)));laser(x,-40,Math.PI/2,.6+i*.04,17)}}],
 [7.3,()=>{for(const [x,y] of [[-30,-30],[W+30,-30],[-30,H+30],[W+30,H+30]])ring(x,y,26,150,rr(0,6),rr(0,360))}],
 [8.1,()=>{for(const [x,y] of [[-30,-30],[W+30,-30],[-30,H+30],[W+30,H+30]])ring(x,y,26,150,rr(0,6),rr(0,360))}],
 [8.9,()=>{curtain(1,15,200,60);for(let i=0;i<3;i++)aimLaser(2+(i&1),.55,14,90)}],
 [10,b=>{b.rain=3.2;b.rainT=0}],
 [10.6,()=>{aimLaser(0,.55,15,60)}],[11.5,()=>{aimLaser(1,.55,15,60)}],[12.4,()=>{aimLaser(3,.55,15,60)}],
 [13.5,()=>{for(let i=0;i<8;i++)aimLaser(i&1,.6+i*.07,18,140);curtain(0,15,230,30);curtain(1,15,230,200)}],
 [14.6,()=>{for(const [x,y] of [[-30,H/2],[W+30,H/2]])ring(x,y,34,170,rr(0,6),rr(0,360))}]
];
function ambTick(b,dt){
 b.amT+=dt;
 while(b.ae<AMB.length&&b.amT>=AMB[b.ae][0]){AMB[b.ae][1](b);b.ae++}
 if(b.rain>0){b.rain-=dt;b.rainT-=dt;while(b.rainT<=0){b.rainT+=.05;bullet(rr(0,W),-30,Math.PI/2+rr(-.12,.12),rr(210,300),rr(0,360))}}
 if(b.amT>=C.ambEnd&&((!SB.bl.length&&!SB.lz.length)||b.amT>=C.ambEnd+3.2)){
  b.ph='emerge';b.et=0;b.x=C.x;b.y=C.y;b.al=0;b.sc=.5;SB.bl=[];SB.lz=[];b.bossShown=1;S.bossOn=true;
  se('beamc',.5,200);S.shake=.3}}
function emergeTick(b,dt){
 b.et+=dt;const k=Math.min(1,b.et/C.emerge),e=smooth(k);
 b.al=Math.min(1,e*1.15);b.sc=.5+.5*e;b.x=C.x+(1-e)*70;b.y=C.y;b.gl=Math.max(b.gl,(1-k)*.9);
 if(Math.random()<dt*2)se('bc',.15,200);
 if(b.et>=C.emerge){b.ph='talk';b.al=1;b.sc=1;b.x=C.x;SB.mode=1;talkStart(LINES,SPD,endTalk1,0)}}

// ---------------- 会話 ----------------
const TB={x:28,y:H-196,w:650,h:176};
function wrapLine(s){
 g.font='24px Lubri,sans-serif';const mw=TB.w-70,rows=[];let cur=[],x=0;
 for(const ch of s){const w=g.measureText(ch).width;if(x+w>mw){rows.push(cur);cur=[];x=0}cur.push({ch,x});x+=w}
 rows.push(cur);return rows}
function startLine(i){SB.li=i;SB.ci=0;SB.tt=0;SB.done=false;SB.wr=wrapLine(SB.L[i]);SB.len=[...SB.L[i]].length}
function talkStart(L,spd,after,sess){SB.L=L;SB.SPd=spd;SB.after=after;SB.sess=sess||0;SB.talk=true;startLine(0)}
function advance(){
 if(!SB.talk||SB.tt<.4)return;const now=performance.now();if(now-SB.lastAdv<220)return;SB.lastAdv=now;
 if(!SB.done){SB.ci=SB.len;SB.done=true;SB.tt=.2}
 else if(SB.li<SB.L.length-1)startLine(SB.li+1);
 else endTalk()}
function endTalk(){SB.talk=false;SB.swUntil=performance.now()+400;const f=SB.after;SB.after=null;if(f)f()}
function endTalk1(){
 const b=S.boss;
 b.ph='battle';b.ik=.9;b.cd=1.3;S.bt1='？？？？？';S.bt2='第一形態';S.ban=3;S.wf=.4;se('bf',.6,100);
 try{firing=false;touchT=null}catch(e){}}
function talkTick(dt){
 const b=S.boss;b.t+=dt;b.f-=dt;secAnim(b,dt);SB.tt+=dt;
 const m2=SB.mode>=2;
 if(m2&&b.form>=2)poseTick(b,dt);
 if(!SB.done){const p=Math.floor(SB.ci);SB.ci=Math.min(SB.len,SB.ci+dt*SB.SPd[SB.li]);if(Math.floor(SB.ci)>p){b.jawT=1;if(m2||SB.li!==3||(Math.floor(SB.ci)%3===0))se('bc',.1,45)}
  if(SB.ci>=SB.len){SB.done=true;SB.tt=Math.max(SB.tt,.1)}}
 if(m2){b.gl=Math.max(b.gl,SB.sess?.95:.8);if(!SB.done)b.jawT=1}
 else{
  if(SB.li===3){b.gl=1;if(!SB.done)b.jawT=1}
  if(SB.li===4&&!SB.done)b.gl=Math.max(b.gl,.55)}}
// マウスを押しっぱなしかどうか（第二形態に切り替わるとき、本体が連射を止めるので、あとで戻すため）
let mouseHeld=false;
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)mouseHeld=true},true);
addEventListener('pointerup',e=>{if(e.pointerType==='mouse')mouseHeld=false},true);
addEventListener('blur',()=>{mouseHeld=false});
// 画面を押す／キーで次へ
function swallow(e){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
['pointerdown','mousedown','touchstart','click'].forEach(ev=>addEventListener(ev,e=>{
 if(!SB.on)return;
 if(SB.talk&&on()&&S.state==='play'){if(ev==='pointerdown'||ev==='touchstart'||ev==='mousedown')advance();swallow(e)}
 else if(performance.now()<SB.swUntil)swallow(e)},{capture:true,passive:false}));
addEventListener('keydown',e=>{if(!SB.on||!SB.talk||!on()||S.state!=='play')return;
 if(e.key===' '||e.key==='Enter'||e.key==='z'||e.key==='Z'||e.key==='x'||e.key==='X'){if(!e.repeat)advance()}
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey)swallow(e)},true);

// ---------------- ボスの動き ----------------
function secAnim(b,dt){
 b.jaw+=(b.jawT-b.jaw)*Math.min(1,dt*16);b.jawT*=Math.pow(.015,dt);
 b.gl=Math.max(0,b.gl-dt*2.2);if(Math.random()<dt*.4)b.gl=Math.max(b.gl,.5+Math.random()*.6)}
function say(s){SB.say={s,i:0,t:0}}
function secUpdate(b,dt){
 b.t+=dt;b.f-=dt;if(b.ik<1e8&&b.ik>0)b.ik-=dt;
 secAnim(b,dt);
 if(b.ph==='amb')ambTick(b,dt);
 else if(b.ph==='emerge')emergeTick(b,dt);
 else if(b.ph==='battle')battleTick(b,dt);
 else if(b.ph==='shatter')shatterTick(b,dt);
 else if(b.ph==='battle2')battle2Tick(b,dt);
 else if(b.ph==='ascend')ascTick(b,dt);
 else if(b.ph==='battle3')battle3Tick(b,dt);
 else if(b.ph==='cocoon4'||b.ph==='rise4'||b.ph==='pick4'||b.ph==='awk2'||b.ph==='battle4'||b.ph==='trans5')phase4Tick(b,dt);
 if(b.form>=2)poseTick(b,dt);
 for(const f of SB.fr){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=520*dt;f.vx*=Math.pow(.5,dt);f.r+=f.vr*dt}
 SB.fr=SB.fr.filter(f=>f.t<f.T);
 hazTick(b,dt);
 if(SB.say){const q=SB.say;q.t+=dt;q.i=Math.min([...q.s].length,q.i+dt*16);if(q.t>[...q.s].length/16+2.6)SB.say=null}}
const PATS=['spiral','laser','boom','wall'];
const PATS2=['dspiral','sweep','wallbar','bomb','needle'];
const PATS3=['cross','spray','blast','bomb8','fries'];
function nextPat(b){
 if(!b.bag.length){b.bag=(b.form===4?(b.fin?PATS5:PATS4):b.form===3?PATS3:b.form===2?PATS2:PATS).slice().sort(()=>Math.random()-.5);if(b.bag[b.bag.length-1]===b.lastPat)b.bag.reverse()}
 return b.bag.pop()}
function battleTick(b,dt){
 const calm=b.pat&&b.pat.k==='spiral'?.25:1;
 b.x=C.x+Math.sin(b.t*.6)*10;b.y+=((C.y+Math.sin(b.t*.9)*48*calm)-b.y)*Math.min(1,dt*3);
 if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage);
 b.gt-=dt;if(b.gt<=0&&!SB.gb.length){b.gt=C.giftEvery;SB.gb.push({x:W+40,y0:rr(80,H-80),t:0,y:0})}
 if(!b.pat){b.cd-=dt;if(b.cd<=0)patStart(b)}
 else if(patRun(b,dt)){patEnd(b)}}
function patStart(b){
 const k=nextPat(b);b.lastPat=k;b.pat={k,t:0,n:0,c1:0,c2:0,c3:0,c4:0,vol:0,wv:0,a:rr(0,6),a2:rr(0,6),dir:1,gc:H/2,rs:0,m:0};
 if(Math.random()<(b.form===4?C4.revP:b.form===3?C3.revP:b.form===2?C2.revP:C.revP)){SB.rev=true;S.wf=.35;S.shake=Math.max(S.shake||0,.4);se('beamf',.5,100);
  if(!b.revSaid){b.revSaid=1;say(REVLINE)}}
 se('bc',.4,100)}
function patEnd(b){b.pat=null;b.cd=b.form===4?C4.rest:b.form===3?C3.rest:b.form===2?C2.rest:C.rest;b.aim=null;b.baT=null;if(SB.rev){SB.rev=false;se('bf',.3,100)}}
function patRun(b,dt){
 if(b.form===4)return patRun4(b,dt);
 if(b.form===3)return patRun3(b,dt);
 if(b.form===2)return patRun2(b,dt);
 const A=b.pat;A.t+=dt;
 switch(A.k){
  case 'spiral':{   // 3重らせん：3本の腕＋逆回りの太い玉＋最後は渦を巻く
   const bx=b.x-34,by=b.y+18;A.c1-=dt;A.dir=(Math.floor(A.t/4.2)%2)?-1:1;const curve=A.t>8.4?.5*A.dir:0;
   while(A.c1<=0){A.c1+=.09;A.n++;A.a+=A.dir*.19;
    for(let k=0;k<3;k++)bullet(bx,by,A.a+k*2.0944,150,(A.n*9+A.t*40+k*24)%360,{w:curve});
    if(A.n%2===0)for(let k=0;k<3;k++)bullet(bx,by,-A.a*.7+k*2.0944+1.0472,100,(A.n*9+180+k*24)%360,{r:7.5,w:-curve*.6})}
   return A.t>=C.len.spiral}
  case 'laser':{    // 極太レーザー10連撃
   A.c1-=dt;
   if(A.c1<=0&&A.n<10){A.c1=.82;A.n++;
    const m=A.n%3;let ox,oy;
    if(m===0){ox=b.x-44;oy=b.y+8}else{const p=edge(m===1?(Math.random()<.5?2:3):(Math.random()<.5?0:2));ox=p.x;oy=p.y}
    const a=Math.atan2(P.y-oy,P.x-ox);
    if(A.n===10){laser(ox,oy,a-.32,1.05,C.lzHw,{trk:1});laser(ox,oy,a+.32,1.05,C.lzHw,{trk:1})}
    else laser(ox,oy,a,1.0,C.lzHw,{trk:1})}
   return (A.n>=10&&!SB.lz.length)||A.t>18}
  case 'boom':{     // 腕ブーメラン連発
   A.c1-=dt;
   if(A.c1<=0&&A.n<C.boomN){const free=[0,1,2,3].filter(i=>!b.armOut[i]),fan=A.n%3===2;
    if(free.length>=(fan?3:1)){A.c1=1.12;
     if(fan){for(let j=0;j<3;j++)throwArm(b,free[j],(j-1)*.5,j%2?1:-1)}else throwArm(b,free[Math.random()*free.length|0],0,A.n%2?1:-1);
     A.n++}else A.c1=.15}
   return (A.n>=C.boomN&&!SB.bo.length)||A.t>22}
  case 'wall':{     // 迫りくる何層もの壁
   A.c1-=dt;
   if(A.c1<=0&&A.n<C.wallN){A.c1=C.wallGap;A.n++;spawnWall(A)}
   return A.n>=C.wallN&&SB.wl.every(w=>w.x<P.x-40)}
 }
 return true}
// ---------------- 第一形態 → 第二形態 ----------------
// 第一形態の体力がなくなっても、本体の「撃破」処理には渡さず、ここで第二形態へつなぐ
function startF2(b){
 S.state='play';S.bd=0;S.wf=.9;S.shake=.9;
 b.hp=C2.hp;b.max=C2.hp;b.ik=1e9;b.ph='shell';b.pat=null;b.cd=1;b.bag=[];b.lastPat='';b.armOut=[0,0,0,0];b.gl=1;
 SB.bl=[];SB.lz=[];SB.wl=[];SB.bo=[];SB.nd=[];SB.lk=[];SB.bm=[];SB.rev=false;SB.say=null;
 se('beamf',.6,100);
 try{firing=false;touchT=null}catch(e){}
 SB.mode=2;talkStart(LINES2.slice(0,1),SPD2.slice(0,1),shatterStart,0)}
function shatterStart(){const b=S.boss;b.ph='shatter';b.sh=0;b.shot=0;b.ik=1e9;S.wf=.5;se('bf',.6,100)}
function burstFrags(b){
 const src=['face','armbent','armlong','hand','blob'];
 for(let i=0;i<30;i++){const n=src[i%5],im=I[n],iw=im.naturalWidth,ih=im.naturalHeight,sw=iw*rr(.3,.6),sh=ih*rr(.3,.6),w=rr(50,110),a=rr(0,6.28),v=rr(220,760);
  SB.fr.push({n,sx:rr(0,iw-sw),sy:rr(0,ih-sh),sw,sh,w,h:w*sh/sw,x:b.x+rr(-70,70),y:b.y+rr(-110,110),vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,r:rr(0,6),vr:rr(-9,9),t:0,T:rr(1.4,2.2)})}
 burst(b.x,b.y,60,'#ffffff',520,.9,7);burst(b.x,b.y,40,'#ff7ae0',460,.9,6);burst(b.x,b.y,30,'#6ef',440,.8,5)}
function shatterTick(b,dt){
 b.sh+=dt;const s=b.sh;
 if(!b.shot){b.gl=1;b.jawT=1;
  if(s>=.55){b.shot=1;burstFrags(b);S.wf=1;S.shake=.9;se('exp',.9,0);se('beamf',.7,0);
   b.form=2;b.r=C2.r;b.al=1;b.sc=1;b.x=C2.x;b.y=C2.y;b.yo=-470;b.fa=1.95;b.ba=2.7;b.baT=null;b.aim=null;b.jaw=0;b.jawT=0}}
 else{const k=Math.min(1,(s-.55)/1.5);b.yo=-470*(1-smooth(k));b.gl=Math.max(b.gl,.7*(1-k))}
 if(b.shot&&s>=2.3){b.ph='intro2';b.yo=0;talkStart(LINES2.slice(1),SPD2.slice(1),endTalk2,1)}}
function endTalk2(){
 const b=S.boss;b.ph='battle2';b.ik=.9;b.cd=1.2;S.bt1='俺';S.bt2='第二形態';S.ban=3;S.wf=.4;se('bf',.6,100);
 try{firing=mouseHeld;touchT=null}catch(e){}}
function battle2Tick(b,dt){
 const still=b.pat&&b.pat.k==='needle'?.35:1;
 b.x=C2.x+Math.sin(b.t*.55)*14;b.y+=((C2.y+Math.sin(b.t*.8)*30*still)-b.y)*Math.min(1,dt*3);
 if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage);
 b.gt-=dt;if(b.gt<=0&&!SB.gb.length){b.gt=C.giftEvery;SB.gb.push({x:W+40,y0:rr(80,H-80),t:0,y:0})}
 if(!b.pat){b.cd-=dt;if(b.cd<=0)patStart(b)}
 else if(patRun(b,dt)){patEnd(b)}}
// 人型のポーズ：前の腕（長い腕）は b.aim の向きを指す。うしろの腕は b.baT の角度（0＝まっすぐ上、π＝下）へ
function poseTick(b,dt){
 const t=b.t,k=Math.min(1,dt*8),tf=(b.aim!=null)?b.aim:1.95+Math.sin(t*1.3)*.1;
 b.fa+=Math.atan2(Math.sin(tf-b.fa),Math.cos(tf-b.fa))*k;
 if(b.thr>0)b.thr-=dt;
 let tb=(b.baT!=null)?b.baT:Math.PI-.45+Math.sin(t*1.1)*.12;
 if(b.thr>0&&b.thr<.3)tb=-1.45;
 b.ba+=(tb-b.ba)*Math.min(1,dt*(b.thr>0?16:6))}

// ---------------- 第二形態の攻撃 ----------------
function tipF(b){const by=b.y+Math.sin(b.t*1.3)*4;return{x:b.x-52+Math.cos(b.fa)*233,y:by-24+Math.sin(b.fa)*233}}
const mouthA=b=>({x:b.x-46,y:b.y-108+Math.sin(b.t*1.3)*4}),mouthB=b=>({x:b.x-46,y:b.y+54+Math.sin(b.t*1.3)*4});
function sweepLaser(ox,oy,a0,a1,wn,fr,hw,own){return laser(ox,oy,a0,wn,hw,{swp:1,a0,a1,fr,own:own?1:0})}
function throwBomb(b){
 const B2=C2.bomb,x=b.x-70,y=b.y-60,a0=Math.atan2(P.y-y,P.x-x);
 b.thr=.38;b.jawT=1;
 // 一度に B2.per 個、少し角度をずらして（拡散させて）投げる
 for(let i=0;i<B2.per;i++){const a=a0+(i-(B2.per-1)/2)*B2.spread*2+rr(-.07,.07);
  SB.bm.push({x,y,vx:Math.cos(a)*B2.spd,vy:Math.sin(a)*B2.spd,hp:B2.hits,hm:B2.hits,t:0,fuse:B2.fuse,r:30,sp:0,hf:0,hue:rr(0,360)})}
 se('bf',.35,80)}
function bombBlast(m){
 const B2=C2.bomb;m.dead=1;se('exp',.85,0);S.shake=Math.max(S.shake||0,.5);S.wf=Math.max(S.wf||0,.16);
 burst(m.x,m.y,36,'#ffffff',440,.7,6);burst(m.x,m.y,24,'#ff7ae0',380,.6,5);burst(m.x,m.y,18,'#6ef',340,.6,5);Z.push({x:m.x,y:m.y,r:70,t:.3,k:'b'});
 const off=rr(0,6.28);
 for(let i=0;i<B2.shrapN;i++)bullet(m.x,m.y,off+i*6.2832/B2.shrapN,B2.shrapSp,(i*360/B2.shrapN)%360,{r:5,dm:C2.dm.shrap,sh:1});
 const a=Math.atan2(P.y-m.y,P.x-m.x);
 for(let i=0;i<B2.aimN;i++)bullet(m.x,m.y,a+(i-(B2.aimN-1)/2)*.11,B2.aimSp,rr(0,360),{r:5,dm:C2.dm.shrap,sh:1});
 if(Math.hypot(P.x-m.x,P.y-m.y)<90)hurt(C2.dm.bomb)}
const lockOrigins=b=>{const tp=tipF(b);return[mouthA(b),{x:tp.x,y:tp.y},mouthB(b)]};
function spawnLock(n){SB.lk.push({t:0,T:C2.needle.lock,hold:C2.needle.hold,tx:P.x,ty:P.y,mode:n%2,hue:rr(0,360),lk:0,dead:0});se('bc',.3,100)}
const lockY=(k,i)=>k.ty+(k.mode===0?(i-1)*84:0);
function fireNeedles(b,k){
 const N=C2.needle,og=lockOrigins(b);
 for(let i=0;i<3;i++){const o=og[i],a=Math.atan2(lockY(k,i)-o.y,k.tx-o.x);
  SB.nd.push({x:o.x,y:o.y,a,vx:Math.cos(a)*N.spd,vy:Math.sin(a)*N.spd,len:N.len,hue:k.hue+i*70,t:0})}
 se('bf',.4,40);b.jawT=1}
function patRun2(b,dt){
 const A=b.pat;A.t+=dt;
 switch(A.k){
  case 'dspiral':{   // 2重らせん交差：頭の口とおなかの口から、逆回りのらせんが出て、まん中で交差する
   const Sp=C2.spiral;A.c1-=dt;
   const dir=(Math.floor(A.t/4.4)%2)?-1:1;
   b.aim=Math.PI+Math.sin(A.t*.9)*.15;b.baT=-1.25;
   while(A.c1<=0){A.c1+=Sp.tick;A.n++;
    A.a+=dir*.17;A.a2-=dir*.13;
    const m1=mouthA(b),m2=mouthB(b);
    for(let k=0;k<2;k++){
     bullet(m1.x,m1.y,A.a+k*Math.PI,Sp.spd,(A.n*7+k*180)%360);
     bullet(m2.x,m2.y,A.a2+k*Math.PI+.7,Sp.spd,(A.n*7+90+k*180)%360)}
    if(A.n%16===0){const c=(m1.y+m2.y)/2,off=rr(0,6);for(let i=0;i<20;i++)bullet(b.x-30,c,off+i*6.2832/20,86,i*18,{r:8})}
    b.jawT=Math.max(b.jawT,.55)}
   return A.t>=Sp.len}
  case 'sweep':{   // 薙ぎ払いレーザー12連発：指先と画面のふちから、ぐるっと振り回す
   const Sw=C2.sweep;A.c1-=dt;
   if(A.c1<=0&&A.n<Sw.n){A.c1=Sw.gap;A.n++;
    const dir=A.n%2?1:-1,own=A.n%2===1,h=Sw.span/2;let ox,oy;
    if(own){const tp=tipF(b);ox=tp.x;oy=tp.y}else{const e=edge([0,2,3][Math.random()*3|0]);ox=e.x;oy=e.y}
    const aim=Math.atan2(P.y-oy,P.x-ox),mk=off=>sweepLaser(ox,oy,aim-dir*h+off,aim+dir*h+off,Sw.wn,Sw.fr,Sw.hw,own);
    if(A.n===Sw.n){mk(-.5);mk(0);mk(.5)}else mk(0);
    b.jawT=1}
   const act=SB.lz.find(L=>L.swp&&L.own);
   b.aim=act?act.a:Math.PI;b.baT=-.4;
   return A.n>=Sw.n&&!SB.lz.some(L=>L.swp)}
  case 'wallbar':{   // 迫りくる何層もの壁＋弾幕
   const Wl=C2.wall;A.c1-=dt;
   if(A.c1<=0&&A.n<Wl.n){A.c1=Wl.gap;A.n++;spawnWall(A)}
   A.c2-=dt;
   if(A.c2<=0&&A.n<=Wl.n&&A.n>0){A.c2=.95;A.m++;
    const m1=mouthB(b),a=Math.atan2(P.y-m1.y,P.x-m1.x);
    for(let i=-2;i<=2;i++)bullet(m1.x,m1.y,a+i*.2,185,(A.m*40+i*30+360)%360);
    if(A.m%3===0){const off=rr(0,6);for(let i=0;i<18;i++)bullet(m1.x,m1.y,off+i*6.2832/18,105,i*20,{r:7})}
    b.jawT=Math.max(b.jawT,.5)}
   b.aim=-2.5;b.baT=-.35;
   return A.n>=Wl.n&&SB.wl.every(w=>w.x<P.x-40)}
  case 'bomb':{   // 散弾爆弾連発：通常攻撃で壊さないと爆発して、よけられない弾が飛び散る
   const Bm=C2.bomb;A.c1-=dt;
   if(A.c1<=0&&A.n<Bm.n&&SB.bm.length<=Bm.max-Bm.per){A.c1=Bm.gap;A.n++;throwBomb(b)}
   b.aim=null;b.baT=-.2;
   return A.n>=Bm.n&&!SB.bm.length}
  case 'needle':{   // 針：ロックオン → 固定 → 3本同時発射
   const Nd=C2.needle;A.c1-=dt;
   if(A.c1<=0&&A.n<Nd.volleys){A.c1=Nd.gap;A.n++;spawnLock(A.n)}
   let a=Math.atan2(P.y-b.y,P.x-b.x);if(Math.cos(a)>-.15)a=Math.sin(a)>0?1.75:-1.75;
   b.aim=a;b.baT=-.15;
   return A.n>=Nd.volleys&&!SB.lk.length&&!SB.nd.length}
 }
 return true}
function spawnWall(A){
 const gh=A.n%3===0?124:170,two=A.n%3===0,osc=A.n>=4&&A.n%4===0;
 let c=A.gc+rr(-190,190);c=Math.max(gh/2+46,Math.min(H-gh/2-46,c));
 if(Math.abs(c-A.gc)<50)c=Math.max(gh/2+46,Math.min(H-gh/2-46,A.gc+(Math.random()<.5?-1:1)*110));
 A.gc=c;
 const gaps=two?[{c:Math.max(gh/2+30,c-120),h:gh},{c:Math.min(H-gh/2-30,c+120),h:gh}]:[{c,h:gh}];
 SB.wl.push({x:W+50,w:52,gaps,amp:osc?58:0,f:2.1,ph:Math.random()*6,hue:Math.random()*360,t:0});se('bc',.3,100)}
const wallGaps=w=>w.gaps.map(q=>{const c=Math.max(q.h/2+24,Math.min(H-q.h/2-24,q.c+Math.sin(w.t*w.f+w.ph)*w.amp));return{y0:c-q.h/2,y1:c+q.h/2}}).sort((a,b)=>a.y0-b.y0);
// 腕ブーメラン：自分の腕を投げる（飛んでいるあいだ、その腕は体から消える）
const KIND=['armbent','hand','armlong','armbent'];
const BW=[108,112,190,108],BR=[27,27,24,27];
function throwArm(b,i,off,sg){
 const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx)+off,dist=Math.max(270,Math.min(d+70,640));
 const tx=Math.max(40,Math.min(W-40,b.x+Math.cos(a)*dist)),ty=Math.max(40,Math.min(H-40,b.y+Math.sin(a)*dist));
 const L=Math.hypot(tx-b.x,ty-b.y)||1,ux=(tx-b.x)/L,uy=(ty-b.y)/L;
 b.armOut[i]=1;
 SB.bo.push({i,kind:KIND[i],t:0,T:C.boomT,cx:(b.x+tx)/2,cy:(b.y+ty)/2,ax:L/2,ux,uy,nx:-uy,ny:ux,mb:sg*rr(80,130),sp:rr(0,6),x:b.x,y:b.y,tr:[]});se('bf',.3,80)}

// ---------------- 第三形態「超アルティメット俺」 ----------------
// 第二形態を倒すと、うずくまって「いたい！くるしい！かなしい！」→ はじけて、より人型に近い姿へ → 「教育…死刑…」→ 戦闘
// 背中には顔でできた虹色のわっかが回り、目が虹色に光り、背景には奥へ続くトンネルが現れる。攻撃は5種類：
//  ①回転十字レーザー ②弾速がまばらな弾幕の乱射 ③回らないとよけられない連続レーザー ④こわせない8方向散弾爆弾の乱射 ⑤あげたてポテト乱射（油跳ね）
function startF3(b){
 S.state='play';S.bd=0;S.wf=.9;S.shake=.9;
 b.hp=C3.hp;b.max=C3.hp;b.ik=1e9;b.ph='cocoon';b.pat=null;b.cd=1;b.bag=[];b.lastPat='';b.armOut=[0,0,0,0];b.gl=1;b.baT=null;b.aim=null;
 SB.bl=[];SB.lz=[];SB.wl=[];SB.bo=[];SB.nd=[];SB.lk=[];SB.bm=[];SB.cx=[];SB.b8=[];SB.rev=false;SB.say=null;
 se('beamf',.6,100);
 try{firing=false;touchT=null}catch(e){}
 SB.mode=3;talkStart(LINES3.slice(0,1),SPD3.slice(0,1),ascStart,0)}
function ascStart(){const b=S.boss;b.ph='ascend';b.as=0;b.shot=0;b.ik=1e9;S.wf=.5;se('bf',.6,100)}
const clamp01=v=>v<0?0:v>1?1:v;
function ascTick(b,dt){
 b.as+=dt;const s=b.as;
 if(!b.shot){b.gl=1;b.jawT=1;
  if(s>=1.0){b.shot=1;burstFrags(b);burstFrags(b);S.wf=1;S.shake=1;se('exp',.9,0);se('beamf',.7,0);
   b.form=3;b.r=C3.r;b.al=1;b.sc=1;b.x=C3.x;b.y=C3.y;b.yo=-470;b.fa=1.95;b.ba=2.7;b.baT=null;b.aim=null;b.jaw=0;b.jawT=0;b.rg=0;b.eye=0;b.bgA=0}}
 else{const k=clamp01((s-1)/1.7);b.yo=-470*(1-smooth(k));b.gl=Math.max(b.gl,.7*(1-k));
  b.bgA=smooth(clamp01((s-1)/1.8));b.rg=smooth(clamp01((s-1.3)/1.8));b.eye=smooth(clamp01((s-2)/.9))}
 if(b.shot&&s>=3.4){b.ph='intro3';b.yo=0;b.rg=1;b.bgA=1;b.eye=1;talkStart(LINES3.slice(1),SPD3.slice(1),endTalk3,1)}}
function endTalk3(){
 const b=S.boss;b.ph='battle3';b.ik=.9;b.cd=1.2;S.bt1='超アルティメット俺';S.bt2='第三形態';S.ban=3;S.wf=.4;se('bf',.6,100);
 try{firing=mouseHeld;touchT=null}catch(e){}}
function battle3Tick(b,dt){
 const still=b.pat&&(b.pat.k==='blast'||b.pat.k==='cross')?.45:1;
 b.x=C3.x+Math.sin(b.t*.5)*12;b.y+=((C3.y+Math.sin(b.t*.7)*34*still)-b.y)*Math.min(1,dt*3);
 if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage);
 b.gt-=dt;if(b.gt<=0&&!SB.gb.length){b.gt=C.giftEvery;SB.gb.push({x:W+40,y0:rr(80,H-80),t:0,y:0})}
 if(!b.pat){b.cd-=dt;if(b.cd<=0)patStart(b)}
 else if(patRun(b,dt)){patEnd(b)}}
const mouthA3=b=>({x:b.x-6,y:b.y-86+Math.sin(b.t*1.1)*7}),mouthB3=b=>({x:b.x,y:b.y+14+Math.sin(b.t*1.1)*7});
const cl=(v,a,c)=>v<a?a:v>c?c:v;
function patRun3(b,dt){
 const A=b.pat;A.t+=dt;
 switch(A.k){
  case 'cross':{   // 回転十字レーザー：画面の3か所に十字を置いて回す
   const Cr=C3.cross;
   if(!A.sp)A.sp=[0,0,0];
   Cr.starts.forEach((q,i)=>{if(!A.sp[i]&&A.t>=q[0]){A.sp[i]=1;
    SB.cx.push({x:q[1]*W,y:q[2]*H,a:rr(0,6.28),w:q[3],t:0,wn:Cr.wn,life:q[4],hw:Cr.hw,hue:rr(0,360)});se('bc',.4,90);b.jawT=1}});
   b.aim=-2.2+Math.sin(A.t*1.1)*.2;b.baT=-.3+Math.sin(A.t*1.4)*.2;
   return A.sp[2]&&!SB.cx.length}
  case 'spray':{   // 弾速がまばらな弾幕を大量に乱射
   const Sp=C3.spray;A.c1-=dt;
   b.aim=Math.PI+Math.sin(A.t*.8)*.5;b.baT=-.5+Math.sin(A.t*1.3)*.3;
   while(A.c1<=0){A.c1+=Sp.tick;
    const m=Math.random()<.5?mouthA3(b):mouthB3(b);
    const base=Math.PI+Math.sin(A.t*.9)*1.0+Math.sin(A.t*2.3)*.35;
    for(let i=0;i<Sp.n;i++)bullet(m.x,m.y,base+rr(-.55,.55),rr(Sp.vmin,Sp.vmax),rr(0,360),{r:rr(4,7.5)});
    b.jawT=Math.max(b.jawT,.6)}
   return A.t>=Sp.len}
  case 'blast':{   // 回らないとよけられない連続レーザー：プレイヤーのまわりを回るように、順番にちがう向きから撃ってくる
   const Bl=C3.blast;A.c1-=dt;
   if(!A.di){A.di=1;A.a2=rr(0,6.28);A.dir=Math.random()<.5?1:-1}
   if(A.c1<=0&&A.n<Bl.n){A.n++;A.c1=Math.max(Bl.gapMin,Bl.gap-A.n*.016);
    A.a2+=.95*A.dir;
    const shoot=th=>{let ox=cl(P.x+Math.cos(th)*Bl.R,26,W-26),oy=cl(P.y+Math.sin(th)*Bl.R,26,H-26);
     if(Math.hypot(ox-P.x,oy-P.y)<230){th+=Math.PI;ox=cl(P.x+Math.cos(th)*Bl.R,26,W-26);oy=cl(P.y+Math.sin(th)*Bl.R,26,H-26)}
     laser(ox,oy,Math.atan2(P.y-oy,P.x-ox),Bl.wn,Bl.hw,{fr:Bl.fr,trk:1,ld:Bl.lead,bl:1,dm:C3.dm.laser})};
    shoot(A.a2);
    if(A.n>=9&&A.n%3===0)shoot(A.a2+Math.PI/2);
    b.jawT=1}
   b.aim=null;b.baT=-.2;
   return A.n>=Bl.n&&!SB.lz.length}
  case 'bomb8':{   // こわせない8方向散弾爆弾を乱射（弾の角度はいつも同じ）
   const Bb=C3.b8;A.c1-=dt;
   if(A.c1<=0&&A.n<Bb.n&&SB.b8.length<Bb.max){A.c1=Bb.gap;A.n++;throw8(b)}
   b.aim=null;b.baT=-.2+Math.sin(A.t*6)*.4;
   return A.n>=Bb.n&&!SB.b8.length}
  case 'fries':{   // 揚げたてポテト大好き乱射しまくり・やけくそ・油跳ねまくり
   const Fr=C3.fry;
   if(!A.sd){A.sd=1;say('あげたてポテトだいすきぃぃ！！')}
   A.c1-=dt;A.c2-=dt;A.c3-=dt;A.c4-=dt;
   b.aim=Math.PI+Math.sin(A.t*2.1)*.6;b.baT=-.4+Math.sin(A.t*3.3)*.5;
   while(A.c1<=0){A.c1+=Fr.tick;const m=mouthA3(b);
    bullet(m.x,m.y,Math.PI+Math.sin(A.t*1.4)*.9+rr(-.6,.6),rr(120,430),40,{r:7,fry:1,dm:C3.dm.fry,rot:rr(0,6)});
    if(Math.random()<.35)bullet(m.x,m.y,rr(0,6.28),rr(90,260),40,{r:7,fry:1,dm:C3.dm.fry,rot:rr(0,6)});
    b.jawT=Math.max(b.jawT,.7)}
   while(A.c2<=0){A.c2+=Fr.oil;   // 床からの油跳ね
    bullet(rr(10,W-10),H-8,-Math.PI/2+rr(-.28,.28),rr(300,680),38+rr(-8,8),{r:rr(3.4,5.2),oil:1,gy:760,bn:2,dm:C3.dm.oil})}
   while(A.c3<=0){A.c3+=Fr.lob;   // 口から油をまき散らす
    const m=mouthB3(b);bullet(m.x,m.y,Math.PI+rr(0,1.05),rr(260,560),38+rr(-8,8),{r:rr(3.4,5.2),oil:1,gy:640,bn:1,dm:C3.dm.oil})}
   if(A.c4<=0){A.c4=1.9;const m=mouthA3(b),n=14,off=rr(0,6.28);for(let i=0;i<n;i++)bullet(m.x,m.y,off+i*6.2832/n,rr(110,200),40,{r:7,fry:1,dm:C3.dm.fry,rot:rr(0,6)})}
   return A.t>=Fr.len}
 }
 return true}
function throw8(b){
 const Bb=b.form===4?C4.b8:C3.b8,mo=b.form===4?mouth4(b):{x:b.x-60,y:b.y-30},sx=mo.x,sy=mo.y;let tx,ty;
 if(Math.random()<.55){tx=cl(P.x+rr(-190,190),50,W-50);ty=cl(P.y+rr(-150,150),50,H-50)}
 else{tx=rr(60,W-200);ty=rr(50,H-50)}
 SB.b8.push({x:sx,y:sy,sx,sy,tx,ty,t:0,fly:Bb.fly,fuse:Bb.fuse,hue:rr(0,360),dead:0});
 b.thr=.3;b.jawT=1;se('bf',.25,90)}
function explode8(m){
 const f4=S.boss&&S.boss.form===4,Bb=f4?C4.b8:C3.b8,dmS=f4?C4.dm.shrap:C3.dm.shrap;m.dead=1;se('exp',.6,0);S.shake=Math.max(S.shake||0,.2);
 burst(m.x,m.y,22,'#ffffff',360,.5,5);burst(m.x,m.y,14,'#ff7ae0',300,.5,4);
 for(let k=0;k<8;k++){const a=k*Math.PI/4;   // 角度はいつも同じ（0°・45°・90°…）
  bullet(m.x,m.y,a,Bb.sp1,(k*45)%360,{r:5.5,dm:dmS,sh:1});
  bullet(m.x,m.y,a,Bb.sp2,(k*45+180)%360,{r:5.5,dm:dmS,sh:1})}}

// ---------------- 飛び道具の更新と当たり判定 ----------------
// ================= 第四形態：★超激マジギレつよつよ最強鬼つよアルティメットスーパーハイパー強すぎ俺S★ =================
const C4={
 hp:9500,                                   // 第四形態の体力
 x:W-92,y:H/2+8,r:158,                     // 頭の位置／当たり判定の半径（絵はこれよりずっと大きい）
 dm:{bullet:20,laser:52,missile:26,minion:26,shrap:24,arena:19},
 rest:1.25,revP:.1,                         // 攻撃のあいだの秒数／操作反転の確率
 msl:{n:46,vol:6,gap:.46,spd:215,turn:1.75,home:1.55,life:5.4,r:8},   // ミサイル：総数／1回に出す数／間隔／速さ／曲がる速さ(rad/秒)／追いかける秒数／寿命／当たり判定
 sum:{n:5,waves:4,gap:2.6,hit:4,fuse:1.05},                          // 子分：1回に出す数／回数／間隔／倒すのに必要な通常弾の数／体を突き破るまでの秒数
 b8:{n:30,gap:.3,max:9,fly:.7,fuse:.62,sp1:275,sp2:170},              // 8方向爆弾：個数／間隔／同時に出る数／飛ぶ秒数／導火線／弾の速さ（外側・内側）
 las:{waves:18,gap:.72,wn:1.08,wnMin:.72,fr:.4,hw:23,gw:60},            // レーザー：波の数／波の間隔／予測線の秒数（だんだん短く）／照射の秒数／太さ(半分)／安全なすき間の半分の幅
 arena:{w:480,h:326,len:12,tick:.38,n:10,rot:.2,spd:82}              // 体に囲まれる：広さ／らせん弾幕の長さ／弾を出す間隔／1回の弾数／回転／弾の速さ（弾はおそめ。そのぶん間隔をあけた）
};
const NAME4='★超激マジギレつよつよ最強鬼つよアルティメットスーパーハイパー強すぎ俺S★';
const PATS4=['missile','summon','bomb8','lasers','arena'];
// ================= 最終形態（第五形態）=================
// 第四形態の体力が50%以下になると入る。体力ゲージは2倍の長さになり（受けるダメージ50%軽減）、攻撃が激しくなる。
// 倒すとステージクリア。ここの数値は、第四形態の数値（C4）の上に重ねて使う
const C5o={
 rest:.7,revP:.14,
 dm:{bullet:26,laser:66,missile:34,minion:32,shrap:30,arena:24},
 msl:{n:84,vol:9,gap:.34,spd:245,turn:2.0,home:1.7,life:5.4,r:8},
 sum:{n:8,waves:5,gap:2.1,hit:4,fuse:.95},
 b8:{n:46,gap:.22,max:14,fly:.66,fuse:.58,sp1:300,sp2:185},
 las:{waves:26,gap:.58,wn:1.0,wnMin:.62,fr:.42,hw:24,gw:56},
 arena:{w:460,h:306,len:13,tick:.30,n:12,rot:.26,spd:92}};   // 体に囲まれる弾幕も、弾はおそめのまま。数と密度でふやす
const NOVA={rings:9,gap:.55,cnt:48,spd:155,gapA:.27,off:.5};   // 新しい攻撃「波紋」：口から、すき間のある輪が次々に広がる
const PATS5=['missile','summon','bomb8','lasers','arena','nova','nova'];
const FIN_T=3.0;                                              // 最終形態へ変わる演出の長さ
const C4B=JSON.parse(JSON.stringify(C4));
function setC4(fin){
 for(const k in C4B){const v=C4B[k];if(v&&typeof v==='object')Object.assign(C4[k],v);else C4[k]=v}
 if(fin)for(const k in C5o){const v=C5o[k];if(v&&typeof v==='object')Object.assign(C4[k],v);else C4[k]=v}}
// 最終形態は、体の色が虹から「炎の色」（赤・橙・黄）へ。b.fz は 0（虹）〜1（炎）
const finHue=(h,b)=>{const z=b&&b.fz||0;if(z<=0)return h;const f=((h%70)+70)%70;return z>=1?f:h*(1-z)+f*z};
const angD=d=>Math.atan2(Math.sin(d),Math.cos(d));
const lerp=(a,b,t)=>a+(b-a)*t;
const VP={x:W*.34,y:H*.46};
const NSEG=64;
// 頭（u=0）からしっぽ（u=1）までの、体の1点の画面上の位置と大きさ（奥にいくほど小さくなる）
function dragonPt(b,u,t){
 const s=1/(1+3.4*u),T=t==null?b.t:t,hx=b.x||C4.x,hy=b.y||C4.y;
 const qx=hx-100-760*u+170*Math.sin(2.7*Math.PI*u+T*.9),qy=hy+30-240*Math.sin(Math.PI*u*.9)+190*Math.sin(3.3*Math.PI*u-T*.75);
 return{x:VP.x+(qx-VP.x)*s,y:VP.y+(qy-VP.y)*s,s}}
const mouth4=b=>({x:b.x-165,y:b.y+62});
function clearHaz(){SB.bl=[];SB.lz=[];SB.wl=[];SB.bo=[];SB.nd=[];SB.lk=[];SB.bm=[];SB.cx=[];SB.b8=[];SB.ms=[];SB.mn=[];SB.bu=[];SB.ar=null}
function startF4(b){
 S.state='play';S.bd=0;S.wf=.9;S.shake=.9;
 setC4(false);b.fin=0;b.fz=0;b.finOn=0;SB.banF=0;SB.dx=[];
 b.hp=C4.hp;b.max=C4.hp;b.ik=1e9;b.ph='cocoon4';b.pat=null;b.cd=1;b.bag=[];b.lastPat='';b.armOut=[0,0,0,0];b.gl=1;b.baT=null;b.aim=null;b.as=0;b.shot=0;b.dg=0;b.cha=0;
 clearHaz();SB.rev=false;SB.say=null;SB.mode=4;SB.freeze=true;SB.awk=null;SB.ban4=0;
 se('beamf',.6,100);try{firing=false;touchT=null}catch(e){}}
function finStart(b){   // 体力が50%以下：最終形態へ。しばらく無敵で、弾もすべて消える
 clearHaz();SB.rev=false;SB.say=null;b.pat=null;b.ph='trans5';b.tr5=0;b.ik=1e9;b.fz=b.fz||0;SB.banF=0;SB.dx=[];
 S.wf=.9;S.shake=1;se('beamf',.9,100);se('bf',.8,60);try{firing=false}catch(e){}}
function finEnter(b){   // 演出おわり：体力ゲージを2倍に（＝受けるダメージ50%軽減）して、最終形態の数値にする
 if(!b.finOn){b.finOn=1;b.hp=Math.max(1,b.hp)*2;b.max=b.max*2}
 b.fin=1;b.fz=1;setC4(true);b.ph='battle4';b.ik=.9;b.cd=.9;b.am=1.4;b.pat=null;b.bag=[];b.lastPat='';b.x=C4.x;
 S.wf=.9;S.shake=1;se('bf',.9,60);se('beamf',.9,0);try{firing=mouseHeld;touchT=null}catch(e){}}
function phase4Tick(b,dt){
 if(SB.banF>0)SB.banF-=dt;
 if(SB.awk)SB.awk.t+=dt;
 if(b.ph==='cocoon4'){   // 第三形態の体がふるえ、光る
  b.as+=dt;b.gl=1;b.jawT=1;
  if(Math.random()<dt*14)burst(b.x+rr(-80,80),b.y+rr(-120,120),3,'#ffffff',200,.4,4);
  if(b.as>=1.9){burstFrags(b);burstFrags(b);burstFrags(b);S.wf=1;S.shake=1;se('exp',.9,0);se('beamf',.8,0);
   b.form=4;b.r=C4.r;b.x=C4.x+470;b.y=C4.y;b.al=1;b.sc=1;b.yo=0;b.jaw=0;b.jawT=0;b.rg=0;b.eye=0;b.bgA=1;b.ph='rise4';b.ri=0;b.dg=0;b.cha=0}}
 else if(b.ph==='rise4'){   // 龍が奥から現れる。プレイヤーに覚醒の演出
  b.ri+=dt;const e=smooth(b.ri/3.8);b.dg=e;b.cha=smooth(b.ri/2.6);b.eye=smooth((b.ri-1.6)/1.2);
  b.x=C4.x+(1-smooth(Math.max(0,(b.ri-.4)/3.4)))*470;b.y=C4.y;b.jawT=Math.max(b.jawT,b.ri>2.4&&b.ri<3.6?.9:0);
  if(Math.random()<dt*3)se('bc',.2,200);
  if(b.ri>=1.3&&!SB.awk){SB.awk={t:0};se('beamc',.8,0)}
  if(b.ri>=4.2){b.ph='pick4';b.pk=0;b.x=C4.x;try{__sa.forcePick()}catch(e2){fail('forcePick',e2);b.ph='awk2';b.aw=0}}}
 else if(b.ph==='pick4'){   // スキル選択（超覚醒剤だけ）から戻ってきた
  b.x=C4.x;
  if(S.saForce){try{__sa.forcePick()}catch(e2){}}
  else{b.ph='awk2';b.aw=0;se('beamc',.8,0);S.wf=.7;S.shake=.5}}
 else if(b.ph==='awk2'){
  b.aw+=dt;b.x=C4.x;b.gl=Math.max(b.gl,.5);
  if(b.aw>=2.6){SB.awk=null;b.ph='battle4';b.ik=.9;b.cd=1.4;SB.freeze=false;SB.ban4=3.4;S.ban=0;S.wf=.5;se('bf',.7,100);se('beamf',.7,0);
   try{firing=mouseHeld;touchT=null}catch(e){}}}
 else if(b.ph==='trans5'){   // 最終形態への変身：体が白く光り、炎の色に染まっていく
  b.tr5+=dt;const T=b.tr5;b.gl=1;b.x=C4.x;b.y+=(C4.y-b.y)*Math.min(1,dt*4);b.jawT=Math.max(b.jawT,.55+.45*Math.sin(T*16));
  b.fz=smooth((T-.3)/1.8);b.cha=1+.4*smooth(T/2);
  if(Math.random()<dt*26){const m=dragonPt(b,Math.random()*.7);burst(m.x,m.y,4,'#ffd070',260,.5,4)}
  if(Math.random()<dt*5)se('bc',.25,160);
  if(T>.8&&!SB.banF&&!b.bnF){b.bnF=1;SB.banF=FIN_T+.6;S.shake=Math.max(S.shake||0,.6);se('exp',.6,0)}
  if(T>=FIN_T){b.bnF=0;finEnter(b)}}
 else if(b.ph==='battle4')battle4Tick(b,dt)}
function battle4Tick(b,dt){
 if(!b.fin&&b.hp>0&&b.hp<=b.max*.5){finStart(b);return}
 const still=b.pat&&(b.pat.k==='lasers'||b.pat.k==='arena')?.4:1;
 b.x=C4.x+Math.sin(b.t*.4)*16;b.y+=((C4.y+Math.sin(b.t*.55)*40*still)-b.y)*Math.min(1,dt*3);
 if(SB.ban4>0)SB.ban4-=dt;
 if(!b.pat&&SB.ar)SB.ar=null;
 if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage);
 b.gt-=dt;if(b.gt<=0&&!SB.gb.length){b.gt=C.giftEvery;SB.gb.push({x:W+40,y0:rr(80,H-80),t:0,y:0})}
 if(b.fin&&b.pat&&b.pat.k!=='arena'&&b.pat.k!=='lasers'&&b.pat.k!=='nova'){   // 最終形態：ほかの攻撃のあいだも、口から3連の狙い弾
  b.am=(b.am==null?1.4:b.am)-dt;
  if(b.am<=0){b.am=1.6;const m=mouth4(b),ap=Math.atan2(P.y-m.y,P.x-m.x);for(let i=-1;i<=1;i++)bullet(m.x,m.y,ap+i*.17,185,(S.t*60+i*20)%360,{dm:C4.dm.bullet});se('bf',.15,150);b.jawT=Math.max(b.jawT,.5)}}
 if(!b.pat){b.cd-=dt;if(b.cd<=0)patStart(b)}
 else if(patRun(b,dt)){patEnd(b)}}
// ---- 攻撃 ----
function spawnMissile(b){
 const u=rr(.28,1),p=dragonPt(b,u);
 const a=Math.atan2(p.y-VP.y,p.x-VP.x)+rr(-1.1,1.1);   // 奥から外へ向かって飛び出す
 SB.ms.push({x:p.x,y:p.y,a,t:0,z:Math.max(.2,p.s*.9),h:rr(0,360),r:C4.msl.r});
 burst(p.x,p.y,4,'#ffffff',120,.3,3)}
function waveLasers(b,i){
 const L4=C4.las,wn=Math.max(L4.wnMin,L4.wn-i*.03),hw=L4.hw,gw=L4.gw,o={fr:L4.fr,dm:C4.dm.laser},kinds=['rows','cols','diag','fan','rows','cols','grid','grid'];
 const kind=kinds[Math.random()*kinds.length|0];
 const ok=(v,c)=>Math.abs(v-c)>=gw;
 if(kind==='rows'){const gy=cl(P.y+rr(-90,90),gw,H-gw);for(let y=26;y<H;y+=58)if(ok(y,gy))laser(-40,y,0,wn,hw,o)}
 else if(kind==='grid'){const gy=cl(P.y+rr(-70,70),gw,H-gw),gx=cl(P.x+rr(-70,70),gw,W-gw);   // 横と縦を同時に。すき間が重なるところだけが安全
  for(let y=26;y<H;y+=58)if(ok(y,gy))laser(-40,y,0,wn*1.12,hw*.8,o);for(let x=34;x<W;x+=82)if(ok(x,gx))laser(x,-40,Math.PI/2,wn*1.12,hw*.8,o)}
 else if(kind==='cols'){const gx=cl(P.x+rr(-90,90),gw,W-gw);for(let x=34;x<W;x+=82)if(ok(x,gx))laser(x,-40,Math.PI/2,wn,hw,o)}
 else if(kind==='diag'){const th=(Math.random()<.5?1:-1)*Math.PI/4,nx=-Math.sin(th),ny=Math.cos(th),dx=Math.cos(th),dy=Math.sin(th);
  const pd=(P.x-W/2)*nx+(P.y-H/2)*ny,gd=pd+rr(-80,80);
  for(let d=-760;d<=760;d+=84)if(ok(d,gd)){const cx=W/2+nx*d,cy=H/2+ny*d;laser(cx-dx*1500,cy-dy*1500,th,wn,hw,o)}}
 else{const m=mouth4(b),ap=Math.atan2(P.y-m.y,P.x-m.x),ag=ap+rr(-.12,.12);   // 口から扇形に（すき間は、プレイヤーのいる向きのそば）
  for(let a=Math.PI-1.05;a<=Math.PI+1.05;a+=.115){const d=Math.abs(angD(a-ag));if(d*Math.max(120,Math.hypot(P.x-m.x,P.y-m.y))>gw*.95)laser(m.x,m.y,a,wn,hw*.9,o)}}
 se('bc',.3,60);b.jawT=1}
function patRun4(b,dt){
 const A=b.pat;A.t+=dt;
 switch(A.k){
  case 'missile':{   // 背景の体から、大量の追尾ミサイル（完全には追いかけてこない）
   const M=C4.msl;A.c1-=dt;
   if(A.n<M.n&&A.c1<=0){A.c1=M.gap;for(let i=0;i<M.vol&&A.n<M.n;i++){A.n++;spawnMissile(b)}se('bf',.3,80);b.jawT=.6}
   return A.n>=M.n&&!SB.ms.length}
  case 'summon':{   // 背景の体を突き破って、子分が出てくる
   const Su=C4.sum;A.c1-=dt;
   if(A.wv<Su.waves&&A.c1<=0){A.c1=Su.gap;A.wv++;
    for(let i=0;i<Su.n;i++)SB.bu.push({u:rr(.3,.92),t:-i*.22,T:Su.fuse,kind:Math.random()<.6?'chase':'shoot',hue:rr(0,360)});se('bf',.4,80);b.jawT=1}
   return (A.wv>=Su.waves&&!SB.mn.length&&!SB.bu.length)||A.t>Su.waves*Su.gap+18}
  case 'bomb8':{   // 壊せない8方向爆弾を乱射
   const Bb=C4.b8;A.c1-=dt;
   if(A.c1<=0&&A.n<Bb.n&&SB.b8.length<Bb.max){A.c1=Bb.gap;A.n++;throw8(b)}
   b.jawT=Math.max(b.jawT,.5);return A.n>=Bb.n&&!SB.b8.length}
  case 'lasers':{   // 予測線で画面がうまる連続レーザー
   const L4=C4.las;A.c1-=dt;
   if(A.n<L4.waves&&A.c1<=0){A.c1=L4.gap;A.n++;waveLasers(b,A.n)}
   return A.n>=L4.waves&&!SB.lz.length}
  case 'nova':{   // （最終形態）口から、すき間のある輪が次々に広がる。すき間は毎回、プレイヤーの向きからずれた場所にできる
   A.c1-=dt;
   if(A.n<NOVA.rings&&A.c1<=0){A.c1=NOVA.gap;A.n++;
    const m=mouth4(b),ap=Math.atan2(P.y-m.y,P.x-m.x),gc=ap+(A.n%2?1:-1)*(NOVA.off+rr(-.08,.1)),rot=A.n*.21;
    for(let i=0;i<NOVA.cnt;i++){const a=rot+i*TAU/NOVA.cnt;if(Math.abs(angD(a-gc))<NOVA.gapA)continue;
     bullet(m.x,m.y,a,NOVA.spd,(A.n*40+i*8)%360,{r:6,dm:C4.dm.bullet})}
    se('bf',.25,120);b.jawT=Math.max(b.jawT,.9);S.shake=Math.max(S.shake||0,.12)}
   return A.n>=NOVA.rings&&A.t>NOVA.rings*NOVA.gap+1.1}
  case 'arena':{   // 体で囲まれて動けるところが狭くなり、らせん弾幕
   const Ar=C4.arena,T0=1.0,T1=2.3;
   if(!A.ar){A.ar=SB.ar={cx:P.x,cy:P.y,e:0,x0:0,y0:64,x1:W,y1:H,fx0:0,fy0:0,fx1:W,fy1:H,lock:0};se('bc',.5,0);S.shake=Math.max(S.shake||0,.3)}
   const R=A.ar;
   if(A.t<T0){R.cx+=(P.x-R.cx)*Math.min(1,dt*6);R.cy+=(P.y-R.cy)*Math.min(1,dt*6)}
   else if(!R.lock){R.lock=1;R.cx=cl(R.cx,Ar.w/2+24,W-Ar.w/2-24);R.cy=cl(R.cy,64+Ar.h/2+10,H-Ar.h/2-14);R.fx0=R.cx-Ar.w/2;R.fx1=R.cx+Ar.w/2;R.fy0=R.cy-Ar.h/2;R.fy1=R.cy+Ar.h/2;se('beamf',.5,0)}
   const end=T1+Ar.len;
   const e=A.t<T0?0:A.t<end?smooth((A.t-T0)/(T1-T0)):1-smooth((A.t-end)/1.1);R.e=e;
   if(R.lock){R.x0=lerp(0,R.fx0,e);R.x1=lerp(W,R.fx1,e);R.y0=lerp(64,R.fy0,e);R.y1=lerp(H,R.fy1,e)}
   if(A.t>=T1&&A.t<end){A.c1-=dt;
    while(A.c1<=0){A.c1+=Ar.tick;A.vol++;
     const ems=[[R.x0+10,R.y0+10,1,0],[R.x1-10,R.y1-10,-1,.4],[R.x1-10,(R.y0+R.y1)/2,1,.8]];
     ems.forEach(([ex,ey,sg,ph],k)=>{const off=A.vol*Ar.rot*sg+ph,n=k===2?Ar.n-5:Ar.n;
      for(let i=0;i<n;i++)bullet(ex,ey,off+i*TAU/n,Ar.spd,(A.vol*13+i*(360/n)+k*70)%360,{r:5.5,ar:1,dm:C4.dm.arena})});
     b.jawT=Math.max(b.jawT,.7)}}
   if(A.t>=end+1.15){SB.ar=null;return true}
   return false}
 }
 return true}
const TAU=Math.PI*2;
// プレイヤーを体のなかに閉じこめる
function clampArena(){const R=SB.ar;if(!R||R.e<=0)return;
 P.x=cl(P.x,R.x0+P.r+4,R.x1-P.r-4);P.y=cl(P.y,R.y0+P.r+4,R.y1-P.r-4)}
// ---- 第四形態のあたり判定（hazTick から呼ぶ）----
function haz4(b,dt){
 // 体から出るミサイル
 const M=C4.msl;
 for(const m of SB.ms){m.t+=dt;m.z=Math.min(1,m.z+dt*.9);
  if(m.t<M.home)m.a+=Math.max(-M.turn*dt,Math.min(M.turn*dt,angD(Math.atan2(P.y-m.y,P.x-m.x)-m.a)));
  const sp=M.spd*(.55+.45*Math.min(1,m.t/.9));m.x+=Math.cos(m.a)*sp*dt;m.y+=Math.sin(m.a)*sp*dt;
  if(((m.t*60|0)&1)===0)Q.push({x:m.x,y:m.y,vx:0,vy:0,t:.32,m:.32,c:'hsl('+m.h+',100%,62%)',s:3+2*m.z});
  if(m.z>.5&&Math.hypot(m.x-P.x,m.y-P.y)<m.r+P.r*.7){hurt(C4.dm.missile);m.dead=1;burst(m.x,m.y,10,'#ffffff',260,.4,4);se('exp',.4,40)}
  if(m.t>M.life||m.x<-140||m.x>W+140||m.y<-140||m.y>H+140)m.dead=1}
 SB.ms=SB.ms.filter(m=>!m.dead);
 // 体を突き破る演出 → 子分
 for(const q of SB.bu){q.t+=dt;
  if(!q.sp&&q.t>=q.T){q.sp=1;const p=dragonPt(b,q.u),im=['face','armbent','armlong','hand','blob'];
   for(let i=0;i<9;i++){const n=im[i%5],I2=I[n],iw=I2.naturalWidth,ih=I2.naturalHeight,sw=iw*rr(.15,.3),sh=ih*rr(.15,.3),w=rr(16,34)*(.5+p.s),a=rr(0,TAU),v=rr(140,420);
    SB.fr.push({n,sx:rr(0,iw-sw),sy:rr(0,ih-sh),sw,sh,w,h:w*sh/sw,x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,r:rr(0,6),vr:rr(-9,9),t:0,T:rr(.9,1.5)})}
   burst(p.x,p.y,26,'#ffffff',360,.6,5);burst(p.x,p.y,18,'#ff4060',320,.6,5);S.shake=Math.max(S.shake||0,.16);se('exp',.5,40);
   const hp=C4.sum.hit*Math.max(1,P.dmg);
   SB.mn.push({mn:1,x:p.x,y:p.y,z:Math.max(.25,p.s),r:18,hp,max:hp,kind:q.kind,t:0,a:Math.atan2(p.y-VP.y,p.x-VP.x)+rr(-.7,.7),h:q.hue,c:.6,v:0,hf:0})}}
 SB.bu=SB.bu.filter(q=>!q.sp);
 for(const m of SB.mn){m.t+=dt;m.hf=Math.max(0,m.hf-dt);m.z=Math.min(1,m.z+dt*1.15);
  if(m.slow>0)m.slow-=dt;const sl=m.slow>0?.5:1;
  if(m.kind==='chase'){
   if(m.t>.45)m.a+=Math.max(-1.4*dt,Math.min(1.4*dt,angD(Math.atan2(P.y-m.y,P.x-m.x)-m.a)));
   const sp=(110+80*Math.min(1,m.t/1.4))*sl;m.x+=Math.cos(m.a)*sp*dt;m.y+=Math.sin(m.a)*sp*dt;
   if(m.z>.6&&Math.hypot(m.x-P.x,m.y-P.y)<m.r*m.z+P.r*.7){hurt(C4.dm.minion);m.dead=1;burst(m.x,m.y,14,'#ffffff',280,.5,5)}
   if(m.t>11)m.dead=1}
  else{
   if(m.tx==null){m.tx=rr(W*.42,W*.84);m.ty=rr(70,H-70)}
   if(m.t<4){const k=Math.min(1,dt*1.8);m.x+=(m.tx-m.x)*k*sl;m.y+=(m.ty-m.y)*k*sl;
    if(m.t>1.1){m.c-=dt;if(m.c<=0&&m.v<4){m.c=1.0;m.v++;const a=Math.atan2(P.y-m.y,P.x-m.x);for(let k2=-1;k2<=1;k2++)bullet(m.x,m.y,a+k2*.3,235,m.h,{r:5.5,dm:C4.dm.bullet});se('bc',.15,80)}}}
   else{m.x+=150*dt;m.y-=36*dt;if(m.x>W+70)m.dead=1}}
  for(const q of B){if(m.dead||q.dead||!q.nm||q.hit.includes(m))continue;
   if(Math.hypot(q.x-m.x,q.y-m.y)<m.r*m.z+(q.hw||8)){q.hit.push(m);if(q.pl>0)q.pl--;else q.dead=1;m.hp-=P.dmg*(q.w||P.pm);m.hf=.09;burst(q.x,q.y,3,'#ffffff',160,.25,3);se('hit',.3,40)}}
  if(m.hp<=0&&!m.dead){m.dead=1;burst(m.x,m.y,18,'#ffffff',300,.5,5);burst(m.x,m.y,12,'#ff7ae0',260,.5,4);se('exp',.35,40)}}
 SB.mn=SB.mn.filter(m=>!m.dead)}

function hazTick(b,dt){
 // 弾
 for(const q of SB.bl){
  if(q.w){const s=Math.hypot(q.vx,q.vy),a=Math.atan2(q.vy,q.vx)+q.w*dt;q.vx=Math.cos(a)*s;q.vy=Math.sin(a)*s}
  if(q.gy)q.vy+=q.gy*dt;
  q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.ar&&SB.ar&&(q.x<SB.ar.x0-6||q.x>SB.ar.x1+6||q.y<SB.ar.y0-6||q.y>SB.ar.y1+6))q.dead=1;
  if(q.bn!=null&&q.y>H-6&&q.vy>0){if(q.bn<=0)q.dead=1;else{q.bn--;q.y=H-6;q.vy=-q.vy*.6;q.vx*=.85}}
  if(Math.abs(q.x-P.x)<q.r+P.r&&Math.abs(q.y-P.y)<q.r+P.r&&Math.hypot(q.x-P.x,q.y-P.y)<q.r+P.r*.7){hurt(q.dm);q.dead=1}}
 SB.bl=SB.bl.filter(q=>!q.dead&&q.x>-160&&q.x<W+160&&q.y>-160&&q.y<H+160);
 // レーザー
 for(const L of SB.lz){L.t+=dt;
  if(L.swp){if(L.own&&b.form===2){const tp=tipF(b);L.x=tp.x;L.y=tp.y}if(L.t>=L.wn)L.a=L.a0+(L.a1-L.a0)*Math.min(1,(L.t-L.wn)/L.fr)}
  if(L.trk&&L.t<L.wn-(L.ld||.38)){let d=Math.atan2(P.y-L.y,P.x-L.x)-L.a;d=Math.atan2(Math.sin(d),Math.cos(d));L.a+=d*Math.min(1,dt*6)}
  if(L.t>=L.wn&&!L.f){L.f=1;se('bf',.45,80);S.shake=Math.max(S.shake||0,.18)}
  if(L.t>=L.wn&&L.t<L.wn+L.fr){const dx=Math.cos(L.a),dy=Math.sin(L.a),rx=P.x-L.x,ry=P.y-L.y;if(rx*dx+ry*dy>-20&&Math.abs(rx*dy-ry*dx)<L.hw+P.r*.5)hurt((L.dm||C.dm.laser)*(b.ph==='amb'?.7:1))}}
 SB.lz=SB.lz.filter(L=>L.t<L.wn+L.fr+.14);
 // 壁
 for(const w of SB.wl){w.t+=dt;w.x-=(b.form===2?C2.wall.v:C.wallV)*dt;
  if(Math.abs(P.x-w.x)<w.w/2+P.r*.55){let safe=false;for(const q of wallGaps(w))if(P.y>q.y0+P.r*.35&&P.y<q.y1-P.r*.35)safe=true;if(!safe)hurt(C.dm.wall)}}
 SB.wl=SB.wl.filter(w=>w.x>-80);
 // 腕ブーメラン
 for(const o of SB.bo){o.t+=dt;const u=Math.min(1,o.t/o.T),th=6.2832*u;
  o.x=o.cx-o.ux*o.ax*Math.cos(th)+o.nx*o.mb*Math.sin(th);o.y=o.cy-o.uy*o.ax*Math.cos(th)+o.ny*o.mb*Math.sin(th);o.sp+=dt*11;
  o.tr.push({x:o.x,y:o.y,t:.32});for(const q of o.tr)q.t-=dt;o.tr=o.tr.filter(q=>q.t>0);
  const ca=Math.cos(o.sp),sa=Math.sin(o.sp),ln=o.kind==='armlong'?54:38,ax=o.kind==='armlong'?ca:-sa,ay=o.kind==='armlong'?sa:ca;
  const r=BR[o.i]+P.r*.6;
  if(Math.hypot(P.x-o.x,P.y-o.y)<r+4||Math.hypot(P.x-(o.x+ax*ln),P.y-(o.y+ay*ln))<r||Math.hypot(P.x-(o.x-ax*ln),P.y-(o.y-ay*ln))<r)hurt(C.dm.arm);
  if(o.t>=o.T){o.dead=1;b.armOut[o.i]=0;se('bc',.3,60)}}
 SB.bo=SB.bo.filter(o=>!o.dead);
 // 散弾爆弾（通常攻撃の弾でだけ壊せる）
 for(const m of SB.bm){
  m.t+=dt;m.sp+=dt*3;m.hf-=dt;m.fuse-=dt;
  const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1;
  let cur=Math.atan2(m.vy,m.vx);const da=Math.atan2(Math.sin(Math.atan2(dy,dx)-cur),Math.cos(Math.atan2(dy,dx)-cur));
  if(m.t>C2.bomb.hold)cur+=Math.max(-.9*dt,Math.min(.9*dt,da));   // 投げた直後は、広がったまま飛ぶ（そのあと追いかけてくる）
  m.vx=Math.cos(cur)*C2.bomb.spd;m.vy=Math.sin(cur)*C2.bomb.spd;
  m.x+=m.vx*dt;m.y+=m.vy*dt;
  if(d<150&&m.fuse>.5)m.fuse=.5;
  for(const q of B){
   if(m.dead||q.dead||!q.nm||q.hit.includes(m))continue;
   if(Math.hypot(q.x-m.x,q.y-m.y)<m.r+(q.hw||8)){
    q.hit.push(m);if(q.pl>0)q.pl--;else q.dead=1;
    m.hp--;m.hf=.09;burst(q.x,q.y,4,'#ffffff',170,.25,3);se('hit',.4,40);
    if(m.hp<=0){m.dead=1;se('bc',.5,0);burst(m.x,m.y,28,'#ffffff',320,.5,5);burst(m.x,m.y,18,'#ffd0f6',260,.5,4)}}}
  if(!m.dead&&(m.fuse<=0||d<m.r+P.r*.8||m.x<10))bombBlast(m)}
 SB.bm=SB.bm.filter(m=>!m.dead);
 // 回転十字レーザー（第三形態）
 for(const c of SB.cx){c.t+=dt;
  if(c.t>=c.wn){const u=c.t-c.wn;c.a+=c.w*dt*Math.min(1,.35+u/.7);
   if(u<c.life&&u>.1){const rx=P.x-c.x,ry=P.y-c.y;
    if(Math.hypot(rx,ry)<c.hw*1.1+P.r*.6)hurt(C3.dm.cross);
    else for(let k=0;k<4;k++){const an=c.a+k*1.5708,dx=Math.cos(an),dy=Math.sin(an);
     if(rx*dx+ry*dy>0&&Math.abs(rx*dy-ry*dx)<c.hw+P.r*.5){hurt(C3.dm.cross);break}}}}
  if(c.t>=c.wn+c.life+.3)c.dead=1}
 SB.cx=SB.cx.filter(c=>!c.dead);
 // こわせない8方向爆弾（第三形態）
 for(const m of SB.b8){m.t+=dt;
  if(m.t<m.fly){const u=m.t/m.fly,e=1-(1-u)*(1-u);m.x=m.sx+(m.tx-m.sx)*e;m.y=m.sy+(m.ty-m.sy)*e-70*Math.sin(Math.PI*u)}
  else{m.x=m.tx;m.y=m.ty;if(!m.dead&&m.t>=m.fly+m.fuse)explode8(m)}}
 SB.b8=SB.b8.filter(m=>!m.dead);
 // 針
 for(const n of SB.nd){n.t+=dt;n.x+=n.vx*dt;n.y+=n.vy*dt;
  if(segD(P.x,P.y,n.x-Math.cos(n.a)*n.len,n.y-Math.sin(n.a)*n.len,n.x,n.y)<4+P.r*.6){hurt(C2.dm.needle);n.dead=1}}
 SB.nd=SB.nd.filter(n=>!n.dead&&n.x>-220&&n.x<W+220&&n.y>-220&&n.y<H+220);
 // ロックオン
 for(const k of SB.lk){k.t+=dt;
  if(k.t<k.T){const f=Math.min(1,dt*9);k.tx+=(P.x-k.tx)*f;k.ty+=(P.y-k.ty)*f}
  else if(!k.lk){k.lk=1;se('bc',.5,0)}
  if(k.t>=k.T+k.hold){k.dead=1;fireNeedles(b,k)}}
 SB.lk=SB.lk.filter(k=>!k.dead);
 haz4(b,dt);
 // プレゼントボックス（触れるとスキルを1つ選べる）
 for(const q of SB.gb){q.t+=dt;q.x-=88*dt;q.y=q.y0+Math.sin(q.t*1.8)*24;
  if(Math.hypot(q.x-P.x,q.y-P.y)<24+P.r*.7){q.dead=1;SB.pick=1;se('heal',.8);burst(q.x,q.y,26,'#ffffff',280,.6,5);burst(q.x,q.y,20,'#ff7ae0',220,.6,5)}}
 SB.gb=SB.gb.filter(q=>!q.dead&&q.x>-50)}

// ---------------- 描画 ----------------
function faceLayer(src,fw,jaw,gl,seed,ox){
 const sw=src.width,sh=src.height,fh=fw*sh/sw,sp=.62,topH=fh*sp,N=9,nh=sh*sp/N,dh=topH/N,gap=jaw*fh*.17,stre=1+jaw*.3;
 for(let i=0;i<N;i++){const o=gl>0?(rnd(i,seed)-.5)*gl*50:0;g.drawImage(src,0,i*nh,sw,nh+.6,-fw/2+o+ox,-fh/2+i*dh,fw,dh+.7)}
 const M=4,lh=sh*(1-sp)/M,ldh=fh*(1-sp)/M*stre;
 for(let i=0;i<M;i++){const o=gl>0?(rnd(i+20,seed)-.5)*gl*50:0;g.drawImage(src,0,sh*sp+i*lh,sw,lh+.6,-fw/2+o+ox,-fh/2+topH+gap+i*ldh,fw,ldh+.7)}}
function drawHead(b,fw,t,eyeA){
 const src=TT.fn,fh=fw*src.height/src.width,sp=.62,gap=b.jaw*fh*.17,seed=Math.floor(t*(7+b.gl*12));
 g.save();g.rotate(Math.sin(t*.7)*.045+Math.sin(t*3.1)*.01*b.gl);
 // 残像（でかく、うすく、ずれて）
 for(let k=3;k>=1;k--){g.save();g.globalAlpha*=.13;g.scale(1+k*.13,1+k*.1);g.rotate(Math.sin(t*.9+k)*.07);g.drawImage(k%2?TT.fr:TT.fc,-fw/2,-fh/2,fw,fh);g.restore()}
 // 口の中
 if(gap>1){const y0=-fh/2+fh*sp-1,gr=g.createLinearGradient(0,y0,0,y0+gap);gr.addColorStop(0,'#000');gr.addColorStop(.5,'#2a0010');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(-fw*.42,y0,fw*.84,gap+2)}
 const gx=2.5+b.gl*11;
 g.save();g.globalAlpha*=.55;faceLayer(TT.fr,fw,b.jaw,b.gl,seed,-gx);faceLayer(TT.fc,fw,b.jaw,b.gl,seed+3,gx);g.restore();
 faceLayer(I.face,fw,b.jaw,b.gl,seed,0);
 if(b.f>0){g.globalAlpha*=.22;faceLayer(TT.fw,fw,b.jaw,b.gl,seed,0)}
 if(eyeA>0)drawEyes(fw,fh,eyeA,t);
 g.restore()}
function armAt(img,w,pv,ax,ay,rot,fx,fy){g.save();g.translate(ax,ay);g.rotate(rot);g.scale(fx?-1:1,fy?-1:1);const h=w*img.height/img.width;g.drawImage(img,-pv[0]*w,-pv[1]*h,w,h);g.restore()}
function drawBody(b){
 if(b.al<=0)return;
 prep();
 const t=b.t,cx=b.x,cy=b.y+Math.sin(t*1.3)*5;
 g.save();g.globalAlpha=b.al;g.translate(cx,cy);g.scale(b.sc,b.sc);
 if(!TT){g.fillStyle='#caa';g.beginPath();g.arc(0,0,80,0,7);g.fill();g.restore();return}
 const hp=Math.floor(t*10)%HN;
 // 糸（上から垂れている）
 g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=1.2;
 for(const [tx,ty,sx] of [[0,-130,0],[-96,28,-150],[104,70,150],[-40,170,-60],[48,150,70],[-150,-40,-190],[160,-30,200]]){
  g.beginPath();g.moveTo(sx+Math.sin(t*.8+tx)*6,-(cy+40)/b.sc);g.lineTo(tx+Math.sin(t*1.7+ty)*3,ty);g.stroke()}
 // 謎の塊（うしろで輪になって回る）
 for(let i=0;i<8;i++){const a=i*.7854+t*.25+Math.sin(t*.7+i)*.18,rad=148+Math.sin(t*1.1+i*1.7)*14,im=TT.blob[(hp+i)%HN];
  g.save();g.globalAlpha*=.62;g.translate(Math.cos(a)*rad*1.12,Math.sin(a)*rad*.95);g.rotate(a+1.57+Math.sin(t*1.6+i)*.25);const w=150,h=w*im.height/im.width;g.drawImage(im,-w/2,-h/2,w,h);g.restore()}
 // 腕（ぶらさがる）
 const sw=Math.sin(t*1.5);
 // 腕を投げているあいだも、体のほうには薄い影を残す（腕が消えたように見えない）
 const ghost=(i,fn)=>{if(!b.armOut[i]){fn();return}g.save();g.globalAlpha*=.22+.08*Math.sin(t*9+i);fn();g.restore()};
 ghost(0,()=>armAt(I.armbent,124,[.1,.03],-64,58,.12+sw*.05,false,false));
 ghost(3,()=>armAt(I.armbent,118,[.1,.03],66,92,-.1-sw*.05,true,false));
 ghost(1,()=>armAt(I.hand,128,[.03,.84],86,150,-.45+Math.sin(t*2.2)*.12,false,false));
 {let ang=Math.PI+Math.sin(t*1.1)*.2;
  if(b.ph==='battle'&&!b.revSay&&!b.armOut[2]){const wx=cx-30*b.sc,wy=cy-8*b.sc;ang=Math.atan2(P.y-wy,P.x-wx);const d=Math.atan2(Math.sin(ang-Math.PI),Math.cos(ang-Math.PI));ang=Math.PI+Math.max(-.85,Math.min(.85,d))}
  ghost(2,()=>armAt(I.armlong,240,[.02,.33],-70,-12,ang,false,Math.cos(ang)<0))}
 // 胴（塊）と小さな顔
 {const im=TT.blob[(hp+3)%HN],w=190,h=w*im.height/im.width;g.save();g.translate(0,176);g.rotate(.5+Math.sin(t*.9)*.08);g.drawImage(im,-w/2,-h/2,w,h);g.restore()}
 for(const [x,y,s,r] of [[-62,150,.3,2.9],[58,168,.26,-2.7],[-6,228,.22,3.3],[-150,98,.2,2.4]]){g.save();g.translate(x,y+Math.sin(t*1.7+x)*4);g.rotate(r+Math.sin(t*1.3+y)*.15);const w=I.face.width*s*.62,h=w*I.face.height/I.face.width;g.drawImage(I.face,-w/2,-h/2,w,h);g.restore()}
 // 頭
 g.save();g.translate(0,-18);drawHead(b,172,t);g.restore();
 g.restore()}
function limb(img,tw,w,pv,x,y,rot,fx,fy,fl){armAt(img,w,pv,x,y,rot,fx,fy);if(fl){g.save();g.globalAlpha*=.22;armAt(tw,w,pv,x,y,rot,fx,fy);g.restore()}}
// 第二形態：人型。頭＝顔、胴＝sb_torso、腕＝長い腕と手、足＝曲がった腕、おなかに口。糸で吊られている
function drawHuman(b){
 if(b.al<=0)return;
 prep();
 const t=b.t,by=b.y+Math.sin(t*1.3)*4+(b.yo||0),fl=b.f>0;
 g.save();g.globalAlpha=b.al;g.translate(b.x,by);g.scale(b.sc,b.sc);
 if(!TT||!TT.tw){g.fillStyle='#caa';g.beginPath();g.arc(0,0,90,0,7);g.fill();g.restore();return}
 const gx=b.gl*7,fa=b.fa,ba=b.ba;
 // 糸
 const tf={x:-52+Math.cos(fa)*233,y:-24+Math.sin(fa)*233},tb={x:54+Math.sin(ba)*150,y:-22-Math.cos(ba)*150},sy=-(by+40)/b.sc;
 g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=1.2;
 for(const [tx,ty,sx] of [[-4,-186,-4],[tf.x,tf.y,tf.x*.6],[tb.x,tb.y,tb.x*.6+30],[-34,160,-40],[44,160,50],[-58,-30,-90],[62,-30,90]]){
  g.beginPath();g.moveTo(sx+Math.sin(t*.8+tx)*5,sy);g.lineTo(tx+Math.sin(t*1.7+ty)*2,ty);g.stroke()}
 // うしろの腕（手）
 limb(I.hand,TT.tw.hand,118,[.03,.84],54,-22,ba,false,false,fl);
 // 足（曲がった腕をぶらさげる）
 const lw=Math.sin(t*1.8);
 limb(I.armbent,TT.tw.armbent,100,[.1,.03],-30,92,.1+.12*lw,false,false,fl);
 limb(I.armbent,TT.tw.armbent,100,[.1,.03],34,92,-.1-.12*Math.sin(t*1.8+1.2),true,false,fl);
 // 胴
 const tw=130,th=150;
 g.save();g.translate(0,30);g.rotate(Math.sin(t*.9)*.03);
 if(b.gl>.2){g.save();g.globalAlpha*=.55;g.drawImage(TT.tr,-tw/2-gx,-th/2,tw,th);g.drawImage(TT.tc,-tw/2+gx,-th/2,tw,th);g.restore()}
 g.drawImage(I.torso,-tw/2,-th/2,tw,th);
 if(fl){g.save();g.globalAlpha*=.22;g.drawImage(TT.tw.torso,-tw/2,-th/2,tw,th);g.restore()}
 // おなかの口
 {const f=I.face,fw=f.naturalWidth,fh=f.naturalHeight,sy0=fh*.64,sh0=fh*.34,mw=66,mh=mw*sh0/fw,gp=2+b.jaw*15;
  g.save();g.translate(0,-16);
  g.fillStyle='#1a0008';g.fillRect(-mw/2+5,-mh/2+mh*.38,mw-10,gp+mh*.22);
  g.drawImage(f,0,sy0,fw,sh0*.45,-mw/2,-mh/2-gp/2,mw,mh*.45);
  g.drawImage(f,0,sy0+sh0*.45,fw,sh0*.55,-mw/2,-mh/2+mh*.45+gp/2,mw,mh*.55);
  g.restore()}
 g.restore();
 // ひざの小さな顔
 for(const [x,y,s,r] of [[-26,165,.26,2.9+.1*lw],[34,172,.22,-2.8]]){g.save();g.translate(x,y);g.rotate(r);const w=I.face.width*s*.62,h=w*I.face.height/I.face.width;g.drawImage(I.face,-w/2,-h/2,w,h);g.restore()}
 // 頭
 g.save();g.translate(-4,-112);g.rotate(Math.sin(t*.7)*.04);drawHead(b,104,t);g.restore();
 // 前の腕（長い腕）：指先が b.fa の向き
 {const flip=Math.cos(fa)<0;limb(I.armlong,TT.tw.armlong,230,[.02,.32],-52,-24,fa+(flip?-.292:.292),false,flip,fl)}
 g.restore()}
// ---------------- 第三形態の描画 ----------------
function drawEyes(fw,fh,a,t){   // 虹色に光る目
 if(a<=0)return;
 g.save();g.globalCompositeOperation='lighter';
 for(const [fx,fy] of [[.33,.5],[.74,.52]]){
  const x=(fx-.5)*fw,y=(fy-.5)*fh,h=(t*260+fx*200)%360,r=fw*.24;
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'hsla('+h+',100%,85%,'+a+')');gr.addColorStop(.3,'hsla('+((h+70)%360)+',100%,62%,'+.75*a+')');gr.addColorStop(1,'hsla('+((h+150)%360)+',100%,50%,0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.fillStyle='rgba(255,255,255,'+a+')';g.beginPath();g.ellipse(x,y,fw*.085,fw*.026,-.12,0,7);g.fill();
  const sg=g.createLinearGradient(x-fw*.7,y,x+fw*.7,y);
  for(let i=0;i<=6;i++)sg.addColorStop(i/6,'hsla('+((i*60+t*220)%360)+',100%,62%,'+(i===3?.9*a:.3*a)+')');
  g.fillStyle=sg;g.fillRect(x-fw*.7,y-1.6,fw*1.4,3.2)}
 g.restore()}
function drawRing(cx,cy,t,k){   // 背中で回る、顔でできた虹色のわっか
 if(!TT.rf){TT.rf=[];TT.rgl=[];
  for(let i=0;i<12;i++){TT.rf.push(tint(I.face,'hsl('+i*30+',100%,60%)',.3,.17));
   const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),gr=x.createRadialGradient(48,48,6,48,48,48);gr.addColorStop(0,'hsla('+i*30+',100%,62%,.55)');gr.addColorStop(1,'hsla('+i*30+',100%,55%,0)');x.fillStyle=gr;x.fillRect(0,0,96,96);TT.rgl.push(c)}}
 const sets=[{R:208,n:22,sp:.5,ph:Math.sin(t*.37)*.95,ty:.2,fs:1},{R:138,n:14,sp:-.8,ph:Math.sin(t*.51+2)*1.1,ty:-.3,fs:.78}];
 g.save();g.translate(cx,cy);g.globalAlpha*=k;
 for(const S3 of sets){
  const R=S3.R*(.55+.45*k),cp=Math.cos(S3.ph),sp=Math.sin(S3.ph),pts=[];
  for(let i=0;i<S3.n;i++){const th=i*6.2832/S3.n+t*S3.sp,x3=R*Math.cos(th),y3=R*Math.sin(th);
   const x=x3*cp,z=x3*sp,y=y3*Math.cos(S3.ty)+z*Math.sin(S3.ty);
   pts.push({x,y,z:z*Math.cos(S3.ty)-y3*Math.sin(S3.ty),i,th})}
  // 輪の光
  g.save();g.globalCompositeOperation='lighter';g.lineWidth=3;
  const lg=g.createLinearGradient(-R,0,R,0);for(let i=0;i<=6;i++)lg.addColorStop(i/6,'hsla('+((i*60+t*90)%360)+',100%,60%,.34)');
  g.strokeStyle=lg;g.beginPath();
  for(let j=0;j<=64;j++){const th=j*6.2832/64+t*S3.sp,x3=R*Math.cos(th),y3=R*Math.sin(th),x=x3*cp,z=x3*sp,y=y3*Math.cos(S3.ty)+z*Math.sin(S3.ty);j?g.lineTo(x,y):g.moveTo(x,y)}
  g.stroke();g.restore();
  pts.sort((a,b)=>a.z-b.z);
  for(const q of pts){const im=TT.rf[(q.i+Math.floor(t*4))%12],sc=(1+q.z/(R*2.6))*S3.fs,w=im.width*sc,h=im.height*sc;
   g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.y,q.x)+1.5708);g.globalAlpha*=.5+.5*clamp01(.5+q.z/(R*1.5));
   {const gl=TT.rgl[(q.i+Math.floor(t*4))%12],gw=w*1.9;g.save();g.globalCompositeOperation='lighter';g.drawImage(gl,-gw/2,-gw/2,gw,gw);g.restore()}
   g.drawImage(im,-w/2,-h/2,w,h);g.restore()}}
 g.restore()}
function drawDeep(b){   // 背景：奥へ続く、ねじれたトンネル。ゆっくり近づいてくる顔と、奥行きのちがうちり
 const a=b.bgA,t=S.t,vx=W*.42,vy=H*.5;
 g.save();g.globalAlpha=a;
 const gr=g.createRadialGradient(vx,vy,8,vx,vy,680);gr.addColorStop(0,'#2a1060');gr.addColorStop(.3,'#0e0630');gr.addColorStop(1,'#000');
 g.fillStyle=gr;g.fillRect(0,0,W,H);
 const N=15;
 for(let i=0;i<N;i++){const k=((i/N)+t*.075)%1,s=Math.pow(k,2.4),R=10+s*860,rot=(i%2?1:-1)*(k*1.9)+t*.06*(i%2?1:-1),al=Math.sin(Math.PI*Math.min(1,k*1.05))*.36;
  g.strokeStyle='hsl('+((k*320+t*35)%360)+',90%,58%)';g.globalAlpha=a*al;g.lineWidth=1+s*4;
  g.beginPath();for(let j=0;j<=6;j++){const an=rot+j*1.0472;const x=vx+Math.cos(an)*R,y=vy+Math.sin(an)*R*.8;j?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 g.globalAlpha=a*.1;
 for(let i=0;i<12;i++){const an=i*.5236+t*.04;g.strokeStyle='hsl('+(i*30+t*30)%360+',90%,60%)';g.lineWidth=1;g.beginPath();g.moveTo(vx+Math.cos(an)*40,vy+Math.sin(an)*32);g.lineTo(vx+Math.cos(an)*1100,vy+Math.sin(an)*880);g.stroke()}
 // 近づいてくる顔
 for(let i=0;i<7;i++){const k=(t*.05+i/7)%1,s=k*k,an=i*.9+.4,r=s*760,x=vx+Math.cos(an)*r,y=vy+Math.sin(an)*r*.8,w=18+s*150,h=w*I.face.height/I.face.width;
  g.save();g.globalAlpha=a*Math.sin(Math.PI*k)*.3;g.translate(x,y);g.rotate(an+1.57+Math.sin(t*.5+i)*.3);g.drawImage(I.face,-w/2,-h/2,w,h);g.restore()}
 // 奥行きのちがうちり
 for(let i=0;i<70;i++){const z=.15+.85*((i*.6180339)%1),x=(((i*173.3)%W)-t*(10+60*z)+W*4)%W,y=(i*97.1+Math.sin(t*.4+i)*14*z)%H;
  g.globalAlpha=a*(.12+.4*z);g.fillStyle='hsl('+((i*37+t*20)%360)+',100%,'+(60+20*z)+'%)';const sz=.7+2.4*z;g.fillRect(x,y,sz,sz)}
 g.restore()}
function drawUltra(b){   // 第三形態：より人型に近い体。顔でできた輪を背負い、目が虹色に光る
 if(b.al<=0)return;prep();
 const t=b.t,by=b.y+Math.sin(t*1.1)*7+(b.yo||0),fl=b.f>0;
 g.save();g.globalAlpha=b.al;
 if(!TT||!TT.tw){g.fillStyle='#caa';g.beginPath();g.arc(b.x,by,100,0,7);g.fill();g.restore();return}
 if(b.rg>0)drawRing(b.x-2,by-52,t,b.rg);
 g.translate(b.x,by);g.scale(b.sc,b.sc);
 if(b.rg>0){g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const h=(t*70+i*120)%360,gr=g.createRadialGradient(0,-40,10,0,-40,250);gr.addColorStop(0,'hsla('+h+',100%,60%,'+.13*b.rg+')');gr.addColorStop(1,'hsla('+h+',100%,50%,0)');g.fillStyle=gr;g.fillRect(-260,-300,520,520)}
  g.restore()}
 const gx=b.gl*7,fa=b.fa,ba=b.ba,lw=Math.sin(t*1.5),sy=-(by+40)/b.sc;
 g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=1.2;
 for(const [tx,ty,sx] of [[-4,-205,-4],[-62,-60,-120],[66,-60,120],[-30,230,-40],[36,230,50]]){g.beginPath();g.moveTo(sx+Math.sin(t*.8+tx)*5,sy);g.lineTo(tx+Math.sin(t*1.7+ty)*2,ty);g.stroke()}
 // うしろの腕（手）
 limb(I.hand,TT.tw.hand,132,[.03,.84],62,-56,ba,false,false,fl);
 // 足：長い腕をまっすぐ下ろす（空中に浮いている）
 limb(I.armlong,TT.tw.armlong,176,[.02,.33],-36,72,1.5708+.15+.06*lw,false,false,fl);
 limb(I.armlong,TT.tw.armlong,176,[.02,.33],38,72,1.5708-.15-.06*Math.sin(t*1.5+1.4),false,true,fl);
 // 胴
 const tw=140,th=166;
 g.save();g.rotate(Math.sin(t*.9)*.025);
 if(b.gl>.2){g.save();g.globalAlpha*=.55;g.drawImage(TT.tr,-tw/2-gx,-th/2,tw,th);g.drawImage(TT.tc,-tw/2+gx,-th/2,tw,th);g.restore()}
 g.drawImage(I.torso,-tw/2,-th/2,tw,th);
 if(fl){g.save();g.globalAlpha*=.22;g.drawImage(TT.tw.torso,-tw/2,-th/2,tw,th);g.restore()}
 {const f=I.face,fw=f.naturalWidth,fh=f.naturalHeight,sy0=fh*.64,sh0=fh*.34,mw=70,mh=mw*sh0/fw,gp=2+b.jaw*15;
  g.save();g.translate(0,-14);
  g.fillStyle='#1a0008';g.fillRect(-mw/2+5,-mh/2+mh*.38,mw-10,gp+mh*.22);
  g.drawImage(f,0,sy0,fw,sh0*.45,-mw/2,-mh/2-gp/2,mw,mh*.45);
  g.drawImage(f,0,sy0+sh0*.45,fw,sh0*.55,-mw/2,-mh/2+mh*.45+gp/2,mw,mh*.55);
  g.restore()}
 g.restore();
 // 頭
 g.save();g.translate(-2,-128);g.rotate(Math.sin(t*.7)*.04);drawHead(b,100,t,b.eye);g.restore();
 // 前の腕（長い腕）
 {const flip=Math.cos(fa)<0;limb(I.armlong,TT.tw.armlong,226,[.02,.32],-60,-56,fa+(flip?-.292:.292),false,flip,fl)}
 g.restore()}
function drawCross(c){   // 回転十字レーザー
 const len=C3.cross.len,warn=c.t<c.wn;
 g.save();g.translate(c.x,c.y);
 if(warn){const k=Math.min(1,c.t/.25),bl=.5+.5*Math.sin(c.t*30);
  for(let i=0;i<4;i++){g.save();g.rotate(c.a+i*1.5708);
   g.strokeStyle='hsl('+((i*90+S.t*300)%360)+',100%,66%)';g.globalAlpha=.65*k;g.lineWidth=1.5;g.setLineDash([14,10]);
   g.beginPath();g.moveTo(0,-c.hw);g.lineTo(len,-c.hw);g.moveTo(0,c.hw);g.lineTo(len,c.hw);g.stroke();g.setLineDash([]);
   g.globalAlpha=(.4+.4*bl)*k;g.fillStyle='#fff';g.fillRect(0,-1,len,2);g.restore()}
  g.fillStyle='rgba(255,255,255,'+(.4*k+.3*bl)+')';g.beginPath();g.arc(0,0,11+8*bl,0,7);g.fill()}
 else{const u=c.t-c.wn,f=Math.min(1,u/.18,(c.life+.3-u)/.3),fk=u>c.life-.7?.55+.45*Math.sin(u*40):1,hw=c.hw*1.55;
  g.globalAlpha=Math.max(0,f)*fk;
  for(let i=0;i<4;i++){g.save();g.rotate(c.a+i*1.5708);
   const gr=g.createLinearGradient(0,-hw,0,hw);for(let j=0;j<=8;j++)gr.addColorStop(j/8,'hsl('+((c.hue+j*45+S.t*260+i*50)%360)+',100%,58%)');
   g.globalAlpha*=.9;g.fillStyle=gr;g.fillRect(0,-hw,len,hw*2);
   g.globalAlpha=Math.max(0,f)*fk;g.fillStyle='rgba(255,255,255,.92)';g.fillRect(0,-c.hw*.42,len,c.hw*.84);g.restore()}
  g.globalAlpha=Math.max(0,f)*fk;g.fillStyle='#fff';g.beginPath();g.arc(0,0,c.hw*1.1,0,7);g.fill();
  const hg=g.createRadialGradient(0,0,0,0,0,c.hw*3);hg.addColorStop(0,'rgba(255,255,255,.7)');hg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=hg;g.beginPath();g.arc(0,0,c.hw*3,0,7);g.fill()}
 g.restore()}
function drawB8(m){   // こわせない8方向爆弾
 const fl=m.t>=m.fly,ft=fl?Math.max(0,1-(m.t-m.fly)/m.fuse):1,bl=.5+.5*Math.sin(m.t*(fl?28:7)),r=17,c=hcol(m.t*200+m.hue);
 g.save();g.translate(m.x,m.y);
 if(fl){g.strokeStyle='rgba(255,255,255,'+(.2+.35*bl)+')';g.lineWidth=1.4;g.setLineDash([5,6]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(Math.cos(a)*(r+6),Math.sin(a)*(r+6));g.lineTo(Math.cos(a)*(r+110),Math.sin(a)*(r+110));g.stroke()}g.setLineDash([])}
 g.fillStyle=c.glow;g.beginPath();g.arc(0,0,r*(1.9+.2*bl),0,7);g.fill();
 g.fillStyle='#d8dce8';for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(Math.cos(a-.28)*r*.9,Math.sin(a-.28)*r*.9);g.lineTo(Math.cos(a)*r*1.55,Math.sin(a)*r*1.55);g.lineTo(Math.cos(a+.28)*r*.9,Math.sin(a+.28)*r*.9);g.fill()}
 const mg=g.createRadialGradient(-r*.3,-r*.3,1,0,0,r);mg.addColorStop(0,'#aeb4c8');mg.addColorStop(1,'#33384a');g.fillStyle=mg;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(0,0,r*.58,0,7);g.stroke();
 g.strokeStyle='hsl('+(ft*120)+',100%,60%)';g.lineWidth=3;g.beginPath();g.arc(0,0,r*1.28,-1.5708,-1.5708+6.2832*ft);g.stroke();
 g.restore()}
function drawOilFloor(){
 const t=S.t,gr=g.createLinearGradient(0,H-50,0,H);gr.addColorStop(0,'rgba(255,170,30,0)');gr.addColorStop(1,'rgba(255,170,30,.42)');
 g.fillStyle=gr;g.fillRect(0,H-50,W,50);
 g.fillStyle='rgba(255,225,130,.55)';
 for(let i=0;i<34;i++){const x=(i*29.7+Math.sin(t*2+i)*8)%W,u=((t*38+i*11)%34)/34,r=2.4+2.4*Math.sin(i*1.7+t*3)*Math.sin(i*1.7+t*3);g.globalAlpha=.7*(1-u);g.beginPath();g.arc(x,H-6-u*34,r,0,7);g.fill()}
 g.globalAlpha=1}
function drawFry(q){
 g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.vy,q.vx));
 g.fillStyle='rgba(255,200,60,.28)';g.beginPath();g.arc(0,0,q.r*2.3,0,7);g.fill();
 const gr=g.createLinearGradient(0,-5,0,5);gr.addColorStop(0,'#fff0a0');gr.addColorStop(.5,'#ffd23c');gr.addColorStop(1,'#e8961c');
 g.fillStyle=gr;g.fillRect(-15,-4.5,30,9);g.fillStyle='#c4730f';g.fillRect(-15,-4.5,3,9);g.fillRect(12,-4.5,3,9);
 g.fillStyle='rgba(255,255,255,.9)';g.fillRect(-7,-2.5,2,2);g.fillRect(2,1,2,2);g.fillRect(8,-3,1.6,1.6);g.fillRect(-11,1.5,1.6,1.6);
 g.restore()}
function drawOil(q){
 g.save();g.translate(q.x,q.y);
 g.fillStyle='rgba(255,170,30,.3)';g.beginPath();g.arc(0,0,q.r*2.2,0,7);g.fill();
 const gr=g.createRadialGradient(-q.r*.3,-q.r*.3,1,0,0,q.r);gr.addColorStop(0,'#fff6b0');gr.addColorStop(.45,'#ffc02a');gr.addColorStop(1,'#d56a05');
 g.fillStyle=gr;g.beginPath();g.arc(0,0,q.r,0,7);g.fill();g.restore()}
function drawBomb(m){
 const r=m.r,ft=Math.max(0,m.fuse/C2.bomb.fuse),bl=.5+.5*Math.sin(m.t*(8+(1-ft)*30)),c=hcol(m.t*220+m.hue);
 g.save();g.translate(m.x,m.y);
 g.fillStyle=c.glow;g.beginPath();g.arc(0,0,r*(1.9+.15*bl),0,7);g.fill();
 g.save();g.rotate(m.sp);
 g.fillStyle='#14061c';for(let i=0;i<10;i++){const a=i*.6283;g.beginPath();g.moveTo(Math.cos(a-.17)*r*.9,Math.sin(a-.17)*r*.9);g.lineTo(Math.cos(a)*r*1.42,Math.sin(a)*r*1.42);g.lineTo(Math.cos(a+.17)*r*.9,Math.sin(a+.17)*r*.9);g.fill()}
 const gr=g.createLinearGradient(-r,0,r,0);for(let i=0;i<=6;i++)gr.addColorStop(i/6,'hsl('+((i*60+S.t*200)%360)+',100%,58%)');
 g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 g.restore();
 g.fillStyle='#10061a';g.beginPath();g.arc(0,0,r*.76,0,7);g.fill();
 {const w=30,h=w*I.face.height/I.face.width;g.globalAlpha=.9;g.drawImage(I.face,-w/2,-h/2,w,h);g.globalAlpha=1}
 // 壊すのに必要な残り（めもり）
 g.lineWidth=4;for(let i=0;i<m.hm;i++){const a=-1.5708+i*6.2832/m.hm;g.strokeStyle=i<m.hp?'#ffffff':'rgba(255,255,255,.16)';g.beginPath();g.arc(0,0,r*.62,a+.1,a+6.2832/m.hm-.1);g.stroke()}
 // 導火線の残り
 g.strokeStyle='hsl('+(ft*120)+',100%,60%)';g.lineWidth=3;g.beginPath();g.arc(0,0,r*1.62,-1.5708,-1.5708+6.2832*ft);g.stroke();
 if(m.hf>0){g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(0,0,r*1.05,0,7);g.fill()}
 g.lineWidth=1;g.restore()}
function drawNeedle(n){
 const tx=n.x-Math.cos(n.a)*n.len,ty=n.y-Math.sin(n.a)*n.len;
 g.save();g.lineCap='round';
 const gr=g.createLinearGradient(tx,ty,n.x,n.y);for(let i=0;i<=4;i++)gr.addColorStop(i/4,'hsl('+((n.hue+S.t*300+i*55)%360)+',100%,'+(i===4?'90%':'60%')+')');
 g.strokeStyle=gr;g.globalAlpha=.3;g.lineWidth=12;g.beginPath();g.moveTo(tx-Math.cos(n.a)*50,ty-Math.sin(n.a)*50);g.lineTo(n.x,n.y);g.stroke();
 g.globalAlpha=.45;g.lineWidth=7;g.beginPath();g.moveTo(tx,ty);g.lineTo(n.x,n.y);g.stroke();
 g.globalAlpha=1;g.lineWidth=3;g.beginPath();g.moveTo(tx,ty);g.lineTo(n.x,n.y);g.stroke();
 g.fillStyle='#fff';g.beginPath();g.arc(n.x,n.y,3.4,0,7);g.fill();
 g.restore()}
function drawLock(k,b){
 const og=lockOrigins(b),locked=k.t>=k.T,f=Math.min(1,k.t/.15),bl=(Math.floor(S.t*18)%2)===0;
 g.save();
 for(let i=0;i<3;i++){const o=og[i],tx=k.tx,ty=lockY(k,i);
  g.strokeStyle=locked?(bl?'#ffffff':'#ff4060'):'hsl('+((k.hue+i*80+S.t*240)%360)+',100%,64%)';
  g.globalAlpha=(locked?.95:.55)*f;g.lineWidth=locked?3:1.5;if(!locked)g.setLineDash([14,9]);g.lineDashOffset=-S.t*140;
  g.beginPath();g.moveTo(o.x,o.y);g.lineTo(tx,ty);g.stroke();g.setLineDash([]);
  const r=locked?20:34-14*Math.min(1,k.t/k.T);g.lineWidth=2;g.beginPath();g.arc(tx,ty,r,0,7);g.stroke();
  g.beginPath();g.moveTo(tx-r-8,ty);g.lineTo(tx-r+6,ty);g.moveTo(tx+r-6,ty);g.lineTo(tx+r+8,ty);g.moveTo(tx,ty-r-8);g.lineTo(tx,ty-r+6);g.moveTo(tx,ty+r-6);g.lineTo(tx,ty+r+8);g.stroke()}
 g.restore()}
function drawFrag(f){
 const im=I[f.n],al=1-Math.pow(f.t/f.T,2);if(al<=0)return;
 g.save();g.globalAlpha=al;g.translate(f.x,f.y);g.rotate(f.r);g.drawImage(im,f.sx,f.sy,f.sw,f.sh,-f.w/2,-f.h/2,f.w,f.h);g.restore()}
function drawLaser(L){
 const len=2500;g.save();g.translate(L.x,L.y);g.rotate(L.a);
 if(L.t<L.wn){const k=Math.min(1,L.t/.12),bl=.5+.5*Math.sin(L.t*34),c=hcol(L.hue+L.t*300);
  g.fillStyle='rgba(255,255,255,'+.05*k+')';g.fillRect(0,-L.hw,len,L.hw*2);
  if(L.swp){g.fillStyle='rgba(255,255,255,'+.045*k+')';g.beginPath();g.moveTo(0,0);g.arc(0,0,len,L.a0-L.a,L.a1-L.a,L.a1<L.a0);g.closePath();g.fill()}
  g.strokeStyle=c.core;g.globalAlpha=.55*k;g.lineWidth=1.5;g.setLineDash([16,10]);g.beginPath();g.moveTo(0,-L.hw);g.lineTo(len,-L.hw);g.moveTo(0,L.hw);g.lineTo(len,L.hw);g.stroke();g.setLineDash([]);g.globalAlpha=1;
  g.fillStyle=c.core;g.globalAlpha=(.7+.3*bl)*k;g.fillRect(0,-2.5,len,5);g.fillStyle='#fff';g.fillRect(0,-1,len,2);g.globalAlpha=1;
  g.fillStyle='rgba(255,255,255,'+.9*k+')';g.beginPath();g.arc(0,0,9+5*bl,0,7);g.fill()}
 else{const f=Math.max(0,Math.min(1,(L.t-L.wn)/.05,(L.wn+L.fr-L.t)/.12)),hw=L.hw*1.55,gr=g.createLinearGradient(0,-hw,0,hw);
  for(let i=0;i<=8;i++)gr.addColorStop(i/8,'hsl('+((L.hue+i*45+S.t*260)%360)+',100%,58%)');
  g.globalAlpha=.9*f;g.fillStyle=gr;g.fillRect(0,-hw,len,hw*2);
  g.globalAlpha=f;g.fillStyle='rgba(255,255,255,.92)';g.fillRect(0,-L.hw*.42,len,L.hw*.84);
  g.fillStyle='#fff';g.beginPath();g.arc(0,0,L.hw*.8,0,7);g.fill();g.globalAlpha=1}
 if(L.bl){const k=Math.min(1,L.t/.15);g.save();g.rotate(-1.5708);g.globalAlpha=k;
  const w=52,h=w*I.face.height/I.face.width;
  g.fillStyle='rgba(255,255,255,'+(.16+.12*Math.sin(L.t*30))+')';g.beginPath();g.arc(0,-h*.2,w*.85,0,7);g.fill();
  g.drawImage(I.face,-w/2,-h/2-h*.3,w,h);g.restore()}
 g.restore()}
function drawWall(w){
 const gp=wallGaps(w),x0=w.x-w.w/2;let y=0;const segs=[];for(const q of gp){segs.push([y,q.y0]);y=q.y1}segs.push([y,H]);
 const gr=g.createLinearGradient(0,0,0,H);for(let i=0;i<=8;i++)gr.addColorStop(i/8,'hsl('+((w.hue+i*45+S.t*140)%360)+',100%,56%)');
 for(const s of segs){const h=s[1]-s[0];if(h<1)continue;
  g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x0-9,s[0],w.w+18,h);
  g.fillStyle=gr;g.fillRect(x0,s[0],w.w,h);
  g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x0,s[0],3,h);g.fillRect(x0+w.w-3,s[0],3,h);
  g.fillStyle='rgba(0,0,0,.22)';for(let yy=s[0]+((S.t*60)%28);yy<s[1];yy+=28)g.fillRect(x0+8,yy,w.w-16,6)}
 g.fillStyle='#fff';for(const q of gp){g.fillRect(x0-6,q.y0-3,w.w+12,3);g.fillRect(x0-6,q.y1,w.w+12,3)}}
function drawBoom(o){
 if(!TT)return;
 {const b=S.boss;if(b&&b.sec&&b.form===1){const AN=[[-64,58],[86,150],[-70,-12],[66,92]][o.i],sc=b.sc||1,sx=b.x+AN[0]*sc,sy=b.y+AN[1]*sc;g.save();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.setLineDash([6,6]);g.beginPath();g.moveTo(sx,sy);g.lineTo(o.x,o.y);g.stroke();g.restore()}}
 for(const q of o.tr){const c=hcol(o.t*300+q.t*600);g.fillStyle=c.glow;g.beginPath();g.arc(q.x,q.y,26*(q.t/.32)+4,0,7);g.fill()}
 const arr=TT[o.kind],im=arr[Math.floor((S.t*14+o.i*2)%HN)],w=BW[o.i],h=w*im.height/im.width;
 g.save();g.translate(o.x,o.y);g.rotate(o.sp);if(o.i===3)g.scale(-1,1);
 const c=hcol(o.t*300);g.fillStyle=c.glow;g.beginPath();g.arc(0,0,w*.42,0,7);g.fill();
 g.drawImage(im,-w/2,-h/2,w,h);g.restore()}
function drawGift(q){
 const t=q.t,x=q.x,y=q.y,pu=.5+.5*Math.sin(t*5);
 g.save();g.translate(x,y);
 g.fillStyle='rgba(255,255,255,'+(.1+.1*pu)+')';g.beginPath();g.arc(0,0,34+6*pu,0,7);g.fill();
 const gr=g.createLinearGradient(-18,0,18,0);for(let i=0;i<=5;i++)gr.addColorStop(i/5,'hsl('+((t*160+i*60)%360)+',100%,60%)');
 g.fillStyle=gr;g.fillRect(-18,-12,36,28);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-20,-18,40,9);g.fillStyle=gr;g.fillRect(-20,-19,40,9);
 g.fillStyle='#fff';g.fillRect(-3,-19,6,35);g.fillRect(-20,-6,40,5);
 g.beginPath();g.ellipse(-9,-24,9,6,-.5,0,7);g.ellipse(9,-24,9,6,.5,0,7);g.fill();
 g.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<4;i++){const a=t*2+i*1.57;g.fillRect(Math.cos(a)*30-1.5,Math.sin(a)*26-1.5,3,3)}
 g.restore()}
function drawHaz(){
 for(const f of SB.fr)drawFrag(f);
 for(const w of SB.wl)drawWall(w);
 for(const o of SB.bo)drawBoom(o);
 if(S.boss&&S.boss.pat&&S.boss.pat.k==='fries')drawOilFloor();
 for(const c of SB.cx)drawCross(c);
 for(const L of SB.lz)drawLaser(L);
 for(const m of SB.bm)drawBomb(m);
 for(const m of SB.b8)drawB8(m);
 for(const q of SB.bl){const c=hcol(q.h);
  if(q.fry){drawFry(q);continue}
  if(q.oil){drawOil(q);continue}
  if(q.sh){g.save();g.lineCap='round';g.strokeStyle=c.glow;g.lineWidth=q.r*2.8;g.beginPath();g.moveTo(q.x-q.vx*.04,q.y-q.vy*.04);g.lineTo(q.x,q.y);g.stroke();g.strokeStyle=c.core;g.lineWidth=q.r*1.2;g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(q.x,q.y,q.r*.55,0,7);g.fill();g.restore();continue}
  g.fillStyle=c.glow;g.beginPath();g.arc(q.x,q.y,q.r*2.1,0,7);g.fill();g.fillStyle=c.core;g.beginPath();g.arc(q.x,q.y,q.r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(q.x,q.y,q.r*.45,0,7);g.fill()}
 for(const n of SB.nd)drawNeedle(n);
 for(const m of SB.ms)drawMissile(m);
 for(const m of SB.mn)drawMinion(m);
 if(S.boss)for(const k of SB.lk)drawLock(k,S.boss);
 for(const q of SB.gb)drawGift(q)}
// ================= 第四形態の描画 =================
function segSprite(h){
 const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');
 const gr=x.createRadialGradient(62,58,6,80,80,80);gr.addColorStop(0,'hsl('+h+',55%,36%)');gr.addColorStop(.55,'hsl('+h+',70%,15%)');gr.addColorStop(1,'hsl('+h+',80%,6%)');
 x.fillStyle=gr;x.beginPath();x.arc(80,80,77,0,7);x.fill();
 x.strokeStyle='hsla('+h+',90%,64%,.38)';x.lineWidth=2;
 for(let r=0;r<4;r++)for(let k=0;k<9;k++){const a=k*.7+r*.35,rad=18+r*15;x.beginPath();x.arc(80+Math.cos(a)*rad,80+Math.sin(a)*rad*.9,10,a-1.4,a+1.4);x.stroke()}
 x.strokeStyle='hsla('+h+',100%,68%,.85)';x.lineWidth=4;x.beginPath();x.arc(80,80,75,0,7);x.stroke();
 return c}
function bodyAt(b,u,t){const p=dragonPt(b,u,t);return{x:p.x,y:p.y,s:p.s,R:132*(1-.55*u)*p.s}}
function drawDragonBody(b,dg){
 if(!TT.sg){TT.sg=[];for(let i=0;i<12;i++)TT.sg.push(segSprite(i*30))}
 g.save();
 for(let i=NSEG-1;i>=0;i--){const u=i/(NSEG-1);if(u>dg)continue;
  const p=bodyAt(b,u),p2=bodyAt(b,Math.min(1,u+.02)),ang=Math.atan2(p2.y-p.y,p2.x-p.x),hue=finHue(((u*330+S.t*38)%360+360)%360,b);
  let k=1,bump=0;for(const q of SB.bu)if(q.t>0&&Math.abs(q.u*(NSEG-1)-i)<2.2){bump=Math.max(bump,Math.min(1,q.t/q.T))}
  if(bump>0)k=1+.55*bump*Math.abs(Math.sin(bump*14));
  const R=p.R*k,fog=.45+.55*p.s;
  // 背びれ
  if(i%2===0){g.save();g.translate(p.x,p.y);g.rotate(ang-1.5708);g.globalAlpha=Math.min(1,fog);g.fillStyle='hsl('+hue+',90%,'+(40+bump*20)+'%)';g.beginPath();g.moveTo(-R*.28,-R*.8);g.lineTo(0,-R*(1.35+.2*Math.sin(S.t*3+i)));g.lineTo(R*.28,-R*.8);g.closePath();g.fill();g.restore()}
  g.globalAlpha=Math.min(1,fog);g.drawImage(TT.sg[Math.floor(hue/30)%12],p.x-R,p.y-R,R*2,R*2);
  if(bump>0){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.8*bump;g.strokeStyle='#ff3050';g.lineWidth=3*p.s+1.5;
   g.beginPath();for(let c=0;c<5;c++){const a=c*1.26+i;g.moveTo(p.x+Math.cos(a)*R*.1,p.y+Math.sin(a)*R*.1);g.lineTo(p.x+Math.cos(a+.3)*R*.55,p.y+Math.sin(a+.3)*R*.55);g.lineTo(p.x+Math.cos(a)*R*.95,p.y+Math.sin(a)*R*.95)}g.stroke();
   g.fillStyle='rgba(255,40,70,'+.3*bump+')';g.beginPath();g.arc(p.x,p.y,R,0,7);g.fill();g.restore()}}
 g.restore()}
// 画面のふちをはう、手前の体（画面に収まりきらない大きさ）
function drawCoils(b,dg){
 if(!TT.sg||dg<.3)return;g.save();
 for(const side of [0,1]){
  for(let k=0;k<13;k++){const x=W+120-k*112+Math.sin(S.t*.7+k*.6)*18,y=(side?H+10:-10)+(side?-1:1)*(26+14*Math.sin(S.t*.9+k*.8+side*2)),R=84-(k%2)*6,hue=finHue((k*40+S.t*30+side*90)%360,b);
   g.globalAlpha=.92*Math.min(1,(dg-.3)*3);g.drawImage(TT.sg[Math.floor(hue/30)%12],x-R,y-R,R*2,R*2)}}
 g.restore()}
// 体に囲まれる（動けるところが狭くなる）
function drawArenaBars(b){
 const R=SB.ar;if(!R||R.e<=.001)return;
 const x0=R.x0,x1=R.x1,y0=R.y0,y1=R.y1,e=R.e;
 g.save();
 const wall=(x,y,w,h)=>{if(w<=0||h<=0)return;const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#0a0414');gr.addColorStop(1,'#16062a');g.fillStyle=gr;g.fillRect(x,y,w,h)};
 wall(0,64,W,y0-64);wall(0,y1,W,H-y1);wall(0,y0,x0,y1-y0);wall(x1,y0,W-x1,y1-y0);
 if(!TT.sg)return;
 const row=(x,y,dx,dy,n)=>{for(let k=0;k<n;k++){const hue=finHue((k*26+S.t*50)%360,b),R2=44+(k%3)*3,xx=x+dx*k+Math.sin(S.t*2+k)*3,yy=y+dy*k+Math.cos(S.t*1.7+k)*3;g.globalAlpha=Math.min(1,e*1.6);g.drawImage(TT.sg[Math.floor(hue/30)%12],xx-R2,yy-R2,R2*2,R2*2)}};
 const nx=Math.ceil(W/52)+1,ny=Math.ceil((y1-y0)/52)+1;
 row(0,y0-30,52,0,nx);row(0,y1+30,52,0,nx);row(x0-30,y0,0,52,ny);row(x1+30,y0,0,52,ny);
 g.globalAlpha=Math.min(1,e*2);g.strokeStyle='hsl('+(S.t*120%360)+',100%,62%)';g.lineWidth=3;g.shadowColor='#ff5ad0';g.shadowBlur=14;g.strokeRect(x0,y0,x1-x0,y1-y0);g.shadowBlur=0;
 g.restore()}
// 頭（画面に収まりきらない大きさ）
function drawDragonHead(b){
 const t=b.t,fw=400,fh=fw*I.face.height/I.face.width;
 g.save();g.translate(b.x,b.y+(b.yo||0)+Math.sin(t*1.1)*5);
 // 最終形態：頭のうしろに、燃える光の輪と放射状の光
 if(b.fz>0){const z=b.fz,pu=1+.08*Math.sin(t*5);g.save();g.globalCompositeOperation='lighter';
  const gr0=g.createRadialGradient(0,0,40,0,0,430*pu);gr0.addColorStop(0,'rgba(255,240,200,'+.5*z+')');gr0.addColorStop(.35,'rgba(255,130,40,'+.28*z+')');gr0.addColorStop(1,'rgba(255,40,10,0)');g.fillStyle=gr0;g.beginPath();g.arc(0,0,430*pu,0,7);g.fill();
  for(let i=0;i<14;i++){const a=i*TAU/14+t*.5,l=540+80*Math.sin(t*3+i);g.save();g.rotate(a);g.globalAlpha=.17*z;g.fillStyle='#ffd070';g.beginPath();g.moveTo(0,-10);g.lineTo(l,0);g.lineTo(0,10);g.closePath();g.fill();g.restore()}
  g.restore()}
 // たてがみ
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<24;i++){const a=i*TAU/24+Math.sin(t*.6+i)*.07,l=270+100*Math.sin(t*1.7+i*1.3),w=15+8*Math.sin(t*2+i);
  g.save();g.rotate(a);const hh=finHue((i*15+t*80)%360,b),gr=g.createLinearGradient(0,0,l,0);gr.addColorStop(0,'hsla('+hh+',100%,60%,0)');gr.addColorStop(.4,'hsla('+hh+',100%,62%,.5)');gr.addColorStop(1,'hsla('+(hh+60)%360+',100%,60%,0)');
  g.fillStyle=gr;g.beginPath();g.moveTo(0,-w);g.lineTo(l,0);g.lineTo(0,w);g.closePath();g.fill();g.restore()}
 g.restore();
 // 角
 const horn=(bx,by,tx,ty,wd,hue)=>{const gr=g.createLinearGradient(bx,by,tx,ty);gr.addColorStop(0,'#5a2a8a');gr.addColorStop(1,'hsl('+hue+',100%,70%)');g.fillStyle=gr;
  g.beginPath();g.moveTo(bx-wd,by);g.quadraticCurveTo((bx+tx)/2-wd*2.4,(by+ty)/2+10,tx,ty);g.quadraticCurveTo((bx+tx)/2+wd*.4,(by+ty)/2+34,bx+wd,by);g.closePath();g.fill();
  g.strokeStyle='hsla('+hue+',100%,70%,.9)';g.lineWidth=2.5;g.stroke()};
 // ひげ
 g.save();g.lineCap='round';
 for(let s=0;s<2;s++){g.strokeStyle='hsla('+finHue((t*90+s*140)%360,b)+',100%,64%,.8)';g.lineWidth=6;g.beginPath();
  for(let k=0;k<=24;k++){const u=k/24,x=-fw*.36-u*330,y=(s?fh*.14:-fh*.02)+Math.sin(u*9-t*3+s)*30*u+u*(s?90:-40);k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 g.restore();
 prep();{const j0=b.jaw;b.jaw=0;drawHead(b,fw,t,b.eye||0);b.jaw=j0}
 if(b.fin&&S.state==='bossdie'){const w=smooth(((S.bd||0)-4.4)/2.6);if(w>0){g.save();g.globalCompositeOperation='lighter';const R=120+w*620,gr=g.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,'rgba(255,255,255,'+Math.min(1,w*1.4)+')');gr.addColorStop(.5,'rgba(255,200,120,'+.6*w+')');gr.addColorStop(1,'rgba(255,80,40,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,R,0,7);g.fill();g.restore()}}
 horn(-fw*.16,-fh*.28,-fw*.66,-fh*.42+Math.sin(t*1.2)*8,34,finHue((t*70)%360,b));horn(fw*.2,-fh*.3,fw*.02,-fh*.47+Math.sin(t*1.1)*8,30,finHue((t*70+120)%360,b));
 horn(-fw*.36,-fh*.14,-fw*.92,-fh*.22+Math.sin(t*1.3)*10,26,finHue((t*70+240)%360,b));
 g.restore()}
function drawDragon(b){}   // 龍は背景の層（自機や弾の奥）に描くので、ここでは何も描かない
function drawDragonAll(b){
 prep();if(!TT)return;
 const dg=b.dg==null?1:b.dg;
 g.save();g.globalAlpha=Math.min(1,b.al==null?1:b.al);
 drawDragonBody(b,dg);drawCoils(b,dg);if(SB.ar)drawArenaBars(b);drawDragonHead(b);
 g.restore()}
// 背景：さらにカオス
function drawChaos(b){
 const k=b.cha==null?1:b.cha,t=S.t;
 b.bgA=1;drawDeep(b);
 g.save();g.globalCompositeOperation='lighter';
 // ねじれる渦
 for(let a=0;a<9;a++){g.globalAlpha=.1*k;g.strokeStyle='hsl('+finHue((a*40+t*60)%360,b)+',100%,60%)';g.lineWidth=2+a%3*2;g.beginPath();
  for(let j=0;j<=44;j++){const u=j/44,an=a*.7+u*9+t*(.35+a*.03),r=20+u*820;const x=VP.x+Math.cos(an)*r,y=VP.y+Math.sin(an)*r*.78;j?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 // 虹色のいなずま
 const fzz=b.fz||0;for(let i=0;i<4+(fzz>.5?5:0);i++){if(((t*3+i*.77)%1)>.18)continue;g.globalAlpha=.55*k;g.strokeStyle='hsl('+finHue((i*90+t*300)%360,b)+',100%,70%)';g.lineWidth=2;g.beginPath();let x=rnd(i,Math.floor(t*3))*W,y=0;g.moveTo(x,y);while(y<H){y+=26+rnd(y,i)*30;x+=(rnd(y,i+9)-.5)*90;g.lineTo(x,y)}g.stroke()}
 if(fzz>0){g.globalAlpha=fzz*(.1+.06*Math.sin(t*6));g.fillStyle='#ff2810';g.fillRect(0,0,W,H)}
 g.restore();
 // 落ちてくる文字
 g.save();g.font='18px Lubri,sans-serif';g.textAlign='center';const chs=['教','育','死','刑','俺','■','Ж','ガ','ア','S','?','!'];
 for(let c=0;c<26;c++){const x=(c*37.7+13)%W,sp=60+rnd(c,1)*140,y=((t*sp+c*91)%(H+80))-40;for(let r=0;r<5;r++){g.globalAlpha=(.34-r*.06)*k;g.fillStyle=r?'hsl('+((c*30+t*40)%360)+',100%,62%)':'#fff';g.fillText(chs[(c*7+r*3+Math.floor(t*(2+rnd(c,2)*3)))%chs.length],x,y-r*20)}}
 g.restore();
 // ずれる横縞（ノイズ）
 g.save();for(let i=0;i<3;i++){if(rnd(i,Math.floor(t*9))<.55)continue;const y=rnd(i,Math.floor(t*9)+5)*H,h=6+rnd(i,3)*30,dx=(rnd(i,Math.floor(t*9)+2)-.5)*90*k;g.drawImage(g.canvas,0,y,g.canvas.width,h,dx,y,W,h)}g.restore()}
// ミサイルと子分
function drawMissile(m){
 const c=hcol(m.h),sc=.45+.55*m.z;g.save();g.translate(m.x,m.y);g.rotate(m.a);g.scale(sc,sc);
 g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(-60,0,0,0);gr.addColorStop(0,'rgba(255,120,40,0)');gr.addColorStop(1,'rgba(255,200,120,.75)');g.fillStyle=gr;g.beginPath();g.moveTo(0,-7);g.lineTo(-62,0);g.lineTo(0,7);g.closePath();g.fill();
 g.fillStyle=c.glow;g.beginPath();g.arc(0,0,16,0,7);g.fill();g.globalCompositeOperation='source-over';
 g.fillStyle='#e7eaf4';g.beginPath();g.moveTo(-12,-6);g.lineTo(8,-6);g.lineTo(18,0);g.lineTo(8,6);g.lineTo(-12,6);g.closePath();g.fill();
 g.fillStyle=c.core;g.fillRect(-9,-6,6,12);g.beginPath();g.moveTo(-12,-6);g.lineTo(-19,-12);g.lineTo(-6,-6);g.closePath();g.fill();g.beginPath();g.moveTo(-12,6);g.lineTo(-19,12);g.lineTo(-6,6);g.closePath();g.fill();
 g.fillStyle='#fff';g.fillRect(0,-1.5,12,3);g.restore()}
function drawMinion(m){
 const z=m.z,w=(40+12*z)*z+6,h=w*I.face.height/I.face.width;
 g.save();g.translate(m.x,m.y);
 g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,2,0,0,w*.95);gr.addColorStop(0,'hsla('+m.h+',100%,60%,.55)');gr.addColorStop(1,'hsla('+m.h+',100%,55%,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,w*.95,0,7);g.fill();g.globalCompositeOperation='source-over';
 const fl=Math.sin(m.t*13)*.5;g.fillStyle='hsl('+m.h+',80%,22%)';
 for(const sg of [-1,1]){g.beginPath();g.moveTo(sg*w*.3,-h*.05);g.lineTo(sg*w*1.0,-h*(.5+fl*.3));g.lineTo(sg*w*.8,h*.1);g.lineTo(sg*w*.35,h*.2);g.closePath();g.fill();g.strokeStyle='hsl('+m.h+',100%,66%)';g.lineWidth=1.5;g.stroke()}
 g.rotate(Math.sin(m.t*5)*.12);g.drawImage(I.face,-w/2,-h/2,w,h);
 if(m.hf>0&&TT&&TT.fw){g.globalAlpha=.22;g.drawImage(TT.fw,-w/2,-h/2,w,h);g.globalAlpha=1}
 g.globalCompositeOperation='lighter';g.fillStyle='hsl('+((m.h+180)%360)+',100%,75%)';for(const sg of [-1,1]){g.beginPath();g.arc(sg*w*.17,-h*.04,w*.05,0,7);g.fill()}
 g.restore()}
// プレイヤーの超覚醒の演出と、形態の名前・メッセージ
function drawAwk(b){
 const a=SB.awk;if(!a||b.ph==='battle4')return;const t=a.t,px=P.x,py=P.y;
 g.save();g.globalCompositeOperation='lighter';
 const k=Math.min(1,t/1.4),aur=26+60*smooth(Math.min(1,t/2.2))+Math.sin(t*9)*5;
 // 集まってくる光
 if(t<2.6)for(let i=0;i<26;i++){const ph=((t*.9+i*.173)%1),an=i*2.399+t*.5,r=(1-ph)*(380+i%5*30),x=px+Math.cos(an)*r,y=py+Math.sin(an)*r*.8;g.globalAlpha=Math.sin(ph*Math.PI)*.75*k;g.fillStyle='hsl('+((i*25+t*200)%360)+',100%,68%)';g.beginPath();g.arc(x,y,2.5+ph*3,0,7);g.fill();
  g.strokeStyle=g.fillStyle;g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(px+Math.cos(an)*(r-26),py+Math.sin(an)*(r-26)*.8);g.stroke()}
 // 光の柱と衝撃波
 if(t>1.5){const u=Math.min(1,(t-1.5)/.5),fade=t>3.4?Math.max(0,1-(t-3.4)/1.2):1,w=30*u*fade;if(w>0){const gr=g.createLinearGradient(px-w,0,px+w,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=.8;g.fillStyle=gr;g.fillRect(px-w,0,w*2,H)}
  for(let r=0;r<3;r++){const q=((t-1.5)*.9+r*.33)%1;g.globalAlpha=(1-q)*.8*fade;g.strokeStyle='hsl('+((q*300+t*100)%360)+',100%,66%)';g.lineWidth=5*(1-q)+1;g.beginPath();g.arc(px,py,30+q*520,0,7);g.stroke()}}
 // 虹色のオーラ
 for(let i=0;i<6;i++){g.globalAlpha=.55*k;g.strokeStyle='hsl('+((i*60+t*140)%360)+',100%,62%)';g.lineWidth=4;g.beginPath();g.arc(px,py,aur-i*3,i+t*3,i+t*3+1.5);g.stroke()}
 g.globalAlpha=.4*k;const gr2=g.createRadialGradient(px,py,2,px,py,aur*1.5);gr2.addColorStop(0,'rgba(255,255,255,.9)');gr2.addColorStop(1,'rgba(255,120,255,0)');g.fillStyle=gr2;g.beginPath();g.arc(px,py,aur*1.5,0,7);g.fill();
 g.restore();
 // 文字
 if(t>2.0){const u=Math.min(1,(t-2.0)/.4),fade=b.ph==='awk2'?Math.max(0,1-Math.max(0,(b.aw-1.9)/.7)):1;
  g.save();g.globalAlpha=u*fade;g.translate(W/2,H/2-86);g.scale(1+(1-u)*.8,1+(1-u)*.8);
  g.font='76px Lubri,sans-serif';g.textAlign='center';const gr=g.createLinearGradient(-200,0,200,0);for(let i=0;i<=6;i++)gr.addColorStop(i/6,'hsl('+((i*60+S.t*200)%360)+',100%,64%)');
  g.lineWidth=9;g.strokeStyle='rgba(0,0,0,.8)';g.strokeText('超覚醒',0,0);g.fillStyle=gr;g.fillText('超覚醒',0,0);
  g.restore()}
 if(b.ph==='awk2'){const u=Math.min(1,b.aw/.5),fade=Math.max(0,1-Math.max(0,(b.aw-2.0)/.6));g.save();g.globalAlpha=u*fade;
  txt('超覚醒剤を手に入れた！',W/2,H/2-6,30,'center','#ffffff');
  txt('対応する進化スキルを持っていると、超覚醒進化が出現する',W/2,H/2+34,17,'center','#ffd9f6');g.restore()}}
function drawBanner4(){
 if(SB.ban4<=0)return;const a=Math.min(1,SB.ban4*1.4),z=1+(3.4-SB.ban4)*.04;
 g.save();g.translate(W/2,H/2-30);g.scale(z,z);g.globalAlpha=a;
 const l1='★超激マジギレつよつよ最強鬼つよ',l2='アルティメットスーパーハイパー強すぎ俺S★';
 for(const [s,y,f] of [[l1,-22,0],[l2,32,0]]){let fs=38;g.font=fs+'px Lubri,sans-serif';while(fs>16&&g.measureText(s).width>W-60){fs--;g.font=fs+'px Lubri,sans-serif'}
  g.textAlign='center';g.lineWidth=7;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(s,0,y);const gr=g.createLinearGradient(-420,0,420,0);for(let i=0;i<=8;i++)gr.addColorStop(i/8,'hsl('+((i*45+S.t*260)%360)+',100%,62%)');g.fillStyle=gr;g.fillText(s,0,y)}
 txt('第四形態',0,76,24,'center','#ffe0ea');g.restore()}
function drawBannerF(){
 if(!(SB.banF>0))return;const a=Math.min(1,SB.banF*1.4),z=1+(FIN_T+.6-SB.banF)*.045;
 g.save();g.translate(W/2,H/2-30);g.scale(z,z);g.globalAlpha=a;g.textAlign='center';
 const s='★ 最 終 形 態 ★';g.font='66px Lubri,sans-serif';g.lineWidth=10;g.strokeStyle='rgba(50,0,0,.92)';g.strokeText(s,0,0);
 const gr=g.createLinearGradient(-300,-50,300,50);gr.addColorStop(0,'#ff3b1a');gr.addColorStop(.5,'#fff2a0');gr.addColorStop(1,'#ff3b1a');g.fillStyle=gr;g.fillText(s,0,0);
 txt('第五形態　受けるダメージ 50% 軽減',0,50,22,'center','#ffe0c8');g.restore()}
function drawAura(){   // 超覚醒剤を持っているあいだ、ほんのり虹色
 const x=S.sx&&S.sx.drug;if(!x||S.state!=='play')return;g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<3;i++){g.globalAlpha=.28;g.strokeStyle='hsl('+((i*120+S.t*120)%360)+',100%,64%)';g.lineWidth=2;g.beginPath();g.arc(P.x,P.y,22+i*3+Math.sin(S.t*6+i)*2,i+S.t*2,i+S.t*2+2);g.stroke()}g.restore()}

// ---- 最終形態を倒したときの演出：体が尾から燃え落ち、爆発が連鎖し、虹の光の柱と花火、最後は画面が真っ白に ----
const DIE_T=9.2;
const fxPush=q=>{if(SB.dx.length<900)SB.dx.push(q)};
function boom(x,y,R,h){const hh=h==null?rr(0,60):h;
 fxPush({k:'ring',x,y,r:R*.2,vr:R*3.4,t:0,T:.6,h:hh,w:6});fxPush({k:'flash',x,y,r:R*1.1,t:0,T:.32});
 burst(x,y,7,'hsl('+(hh|0)+',100%,62%)',R*5,.7,4);se('exp',.3,60)}
function sparks(x,y,n,sp,h0,g0){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.35+Math.random()*.65);fxPush({k:'sp',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:g0==null?260:g0,t:0,T:rr(.9,1.9),h:h0==null?rr(0,360):h0+rr(-20,20),s:rr(2.2,4.6),rot:rr(0,6),rv:rr(-9,9)})}}
function finDieStart(b){SB.dx=[];b.dg=1;b.fdx=0;b.fdp=0;b.fdh=0;b.fdl=0;b.fdw=0;SB.ar=null;clearHaz();S.wf=1;S.shake=1;se('beamf',1,0);se('exp',1,0)}
function finDie(b,dt){
 const d=S.bd||0,burnT=5.4;
 b.fz=1;b.cha=1.4;b.gl=1;b.al=1;
 b.dg=d<burnT?1-smooth(d/burnT)*.96:.04;
 b.yo=(Math.random()-.5)*(8+d*3);b.x=C4.x+(Math.random()-.5)*(6+d*1.5);
 S.shake=Math.max(S.shake||0,.5+Math.min(.5,d*.1));
 const hx=b.x,hy=b.y+(b.yo||0);
 // 体：燃え落ちていく先端と、体じゅうの連鎖爆発
 if(d<burnT+.8){
  b.fdx-=dt;if(b.fdx<=0){b.fdx=.045;const fr=dragonPt(b,Math.max(.03,b.dg)),R0=70*fr.s+30;boom(fr.x+rr(-30,30),fr.y+rr(-30,30),R0,rr(0,60));
   for(let k=0;k<2;k++){const u=Math.random()*Math.max(.04,b.dg),p=dragonPt(b,u),R=48*p.s+22;boom(p.x+rr(-R,R)*.5,p.y+rr(-R,R)*.5,R)}}
  b.fdp-=dt;if(b.fdp<=0){b.fdp=.22;const fr=dragonPt(b,Math.max(.03,b.dg));sparks(fr.x,fr.y,26,320,rr(0,60),420)}}
 // 頭：しだいに強まる爆発と光
 b.fdh-=dt;if(b.fdh<=0){b.fdh=d<burnT?.16:.07;const R=rr(80,150);boom(hx+rr(-170,110),hy+rr(-130,130),R);if(d>burnT)boom(hx+rr(-220,160),hy+rr(-170,170),R*1.4,rr(0,360))}
 // 虹の光の柱と放射する光線
 b.fdl-=dt;if(b.fdl<=0){b.fdl=d<2?.5:.22;fxPush({k:'pil',x:rr(20,W-20),w:rr(16,46),t:0,T:.8,h:rr(0,360)});
  if(d>1.6)for(let k=0;k<2;k++)fxPush({k:'beam',x:hx,y:hy,a:rr(0,TAU),vr:rr(-.8,.8),len:rr(700,1400),w:rr(12,32),t:0,T:rr(.7,1.3),h:rr(0,360)})}
 // 花火
 if(d>2.4){b.fdw-=dt;if(b.fdw<=0){b.fdw=d<7?.28:.16;const fx=rr(70,W-70),fy=rr(50,H-150),h=rr(0,360);sparks(fx,fy,34,260,h,150);fxPush({k:'ring',x:fx,y:fy,r:6,vr:260,t:0,T:.7,h,w:4});se('exp',.25,120)}}
 // 頭の大きな波紋・紙吹雪
 b.fdr=(b.fdr||0)-dt;if(d>burnT&&b.fdr<=0){b.fdr=.16;fxPush({k:'ring',x:hx,y:hy,r:30,vr:900,t:0,T:1.1,h:(S.t*200)%360,w:12});sparks(hx,hy,18,520,(S.t*200)%360,300)}
 if(d>burnT&&Math.random()<dt*14)sparks(rr(0,W),-10,3,60,rr(0,360),380);
 // 画面の白い点滅・音
 b.fdf=(b.fdf||0)-dt;if(b.fdf<=0){b.fdf=d<burnT?.9:.45;S.wf=Math.max(S.wf,d<burnT?.25:.55);se('beamf',.35,200)}
 if(d>burnT&&!b.fdg){b.fdg=1;S.wf=1;se('exp',1,0);se('beamf',1,0);for(let k=0;k<3;k++)fxPush({k:'ring',x:hx,y:hy,r:20,vr:700+k*380,t:0,T:1.5,h:k*120,w:18})}
 if(d>7.4&&!b.fdz){b.fdz=1;for(let k=0;k<5;k++)fxPush({k:'ring',x:hx,y:hy,r:20,vr:900+k*320,t:0,T:1.7,h:k*72,w:22});se('exp',1,0);se('beamc',1,0)}
 // 演出の部品を進める
 const X=SB.dx;for(const q of X){q.t+=dt;if(q.k==='ring')q.r+=q.vr*dt*(1-q.t/q.T*.5);else if(q.k==='sp'){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;q.vx*=Math.pow(.6,dt)}}
 SB.dx=X.filter(q=>q.t<q.T)}
{const _bd=bossDie;bossDie=function(dt){
 const b=S.boss;
 if(!(b&&b.sec&&b.fin&&b.form===4&&on()))return _bd.apply(this,arguments);
 try{finDie(b,dt)}catch(e){fail('die',e)}
 S.bd+=dt;b.f=0;
 if(S.bd>DIE_T){S.bd=99;SB.dx=[];return _bd.call(this,0)}}}
function drawFinFx(){
 const X=SB.dx;if(!X.length)return;g.save();g.globalCompositeOperation='lighter';
 for(const q of X){const u=q.t/q.T,a=1-u;if(a<=0)continue;
  if(q.k==='ring'){g.globalAlpha=a*.9;g.lineWidth=q.w*(1-u*.6)+1;g.strokeStyle='hsl('+(q.h|0)+',100%,'+(55+a*20|0)+'%)';g.beginPath();g.arc(q.x,q.y,q.r,0,7);g.stroke()}
  else if(q.k==='flash'){g.globalAlpha=a*.85;const gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,190,80,.7)');gr.addColorStop(1,'rgba(255,60,20,0)');g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,q.r,0,7);g.fill()}
  else if(q.k==='beam'){g.save();g.translate(q.x,q.y);g.rotate(q.a+q.t*q.vr);g.globalAlpha=a*.7;const w=q.w*(.4+.6*Math.sin(Math.min(1,u*3)*1.57)),gr=g.createLinearGradient(0,0,q.len,0);gr.addColorStop(0,'hsla('+(q.h|0)+',100%,85%,1)');gr.addColorStop(1,'hsla('+(q.h|0)+',100%,60%,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,-w);g.lineTo(q.len,-w*.2);g.lineTo(q.len,w*.2);g.lineTo(0,w);g.closePath();g.fill();g.restore()}
  else if(q.k==='pil'){g.globalAlpha=a*.55;const gr=g.createLinearGradient(q.x-q.w,0,q.x+q.w,0);gr.addColorStop(0,'hsla('+(q.h|0)+',100%,60%,0)');gr.addColorStop(.5,'hsla('+(q.h|0)+',100%,75%,1)');gr.addColorStop(1,'hsla('+(q.h|0)+',100%,60%,0)');g.fillStyle=gr;g.fillRect(q.x-q.w,0,q.w*2,H)}
  else if(q.k==='sp'){g.globalAlpha=Math.min(1,a*1.6);g.fillStyle='hsl('+(q.h|0)+',100%,'+(60+20*a|0)+'%)';g.save();g.translate(q.x,q.y);g.rotate(q.rot+q.t*q.rv);g.fillRect(-q.s,-q.s*.5,q.s*2,q.s);g.restore()}}
 g.restore()}
function secDraw(b){
 const dead=S.state==='bossdie';
 if(dead){SB.rev=false;b.f=0;b.gl=1;b.jawT=Math.max(b.jawT,.7+.3*Math.sin(S.t*30));b.jaw=b.jawT;b.al=b.fin?1:Math.max(0,1-(S.bd||0)/4.1);b.t+=1/60;
  g.save();g.translate((Math.random()-.5)*10,(Math.random()-.5)*10);drawFig(b);g.restore();if(b.fin)drawFinFx();return}
 if(b.ph==='shell'||b.ph==='cocoon'||(b.ph==='shatter'&&!b.shot)||(b.ph==='ascend'&&!b.shot)||b.ph==='cocoon4'){const j=b.ph==='shatter'?8+b.sh*30:b.ph==='ascend'?8+b.as*34:b.ph==='cocoon4'?10+b.as*30:b.ph==='cocoon'?9:5;g.save();g.translate((Math.random()-.5)*j,(Math.random()-.5)*j);drawFig(b);g.restore()}
 else drawFig(b);
 drawHaz()}
const drawFig=b=>b.form===4?drawDragon(b):b.form===3?drawUltra(b):b.form===2?drawHuman(b):drawBody(b);
function secHud(b){
 if(b.ph==='battle'||b.ph==='battle2'||b.ph==='battle3'||b.ph==='battle4'||b.ph==='trans5'||S.state==='bossdie'){
  const r=Math.max(0,b.hp)/b.max,x=250,w=460;
  g.fillStyle='rgba(10,6,20,.55)';g.fillRect(x-8,8,w+16,46);g.fillStyle='#222';g.fillRect(x,14,w,14);
  const gr=g.createLinearGradient(x,0,x+w,0);for(let i=0;i<=6;i++)gr.addColorStop(i/6,b.fz>=1?'hsl('+((i*10+S.t*60)%70)+',100%,'+(52+8*Math.sin(S.t*6+i))+'%)':'hsl('+((i*60+S.t*120)%360)+',100%,56%)');
  g.fillStyle=gr;g.fillRect(x,14,w*r,14);if(b.fin){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x+w*.5,12,2,18)}
  let nm=b.form===4?(b.fin?'【最終形態】'+NAME4:NAME4):b.form===3?'超アルティメット俺　第三形態':b.form===2?'俺　第二形態':'？？？？？　第一形態';if(Math.random()<.04){const a=[...nm];a[Math.random()*a.length|0]=['■','#','?','Ж'][Math.random()*4|0];nm=a.join('')}
  {let fs=13;g.font=fs+'px Lubri,sans-serif';while(fs>8&&g.measureText(nm).width>w-12){fs--;g.font=fs+'px Lubri,sans-serif'}txt(nm,W/2,46,fs,'center')}
  if(b.fin&&S.state!=='bossdie')txt('受けるダメージ 50% 軽減',x+w,64,12,'right','#ffd9a0')}
 if(SB.rev&&S.state==='play'){const bl=(S.t*6|0)%2;txt('◀▲▼▶　操作が反転している！',W/2,78,17,'center',bl?'#ff6bd0':'#6bf0ff')}}
function sayBox(){
 const q=SB.say;if(!q)return;const s=[...q.s].slice(0,Math.floor(q.i)).join(''),x=W/2-250,y=90,w=500,h=50;
 g.fillStyle='rgba(0,0,0,.85)';g.fillRect(x,y,w,h);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(x,y,w,h);
 g.font='22px Lubri,sans-serif';g.textAlign='left';let cx=x+16;
 for(const ch of s){g.fillStyle=Math.random()<.1?'hsl('+(Math.random()*360|0)+',100%,70%)':'#fff';g.fillText(ch,cx+(Math.random()-.5)*2,y+33+(Math.random()-.5)*2);cx+=g.measureText(ch).width}
 g.lineWidth=1}
function talkBox(){
 const x=TB.x,y=TB.y,w=TB.w,h=TB.h;
 g.save();g.fillStyle='rgba(0,0,0,.93)';g.fillRect(x,y,w,h);
 const gr=g.createLinearGradient(x,0,x+w,0);for(let i=0;i<=6;i++)gr.addColorStop(i/6,'hsl('+((i*60+S.t*150)%360)+',100%,60%)');
 g.strokeStyle=gr;g.lineWidth=4;g.strokeRect(x,y,w,h);g.strokeStyle='#fff';g.lineWidth=1.5;g.strokeRect(x+7,y+7,w-14,h-14);
 g.font='24px Lubri,sans-serif';g.textAlign='left';
 const n=Math.floor(SB.ci),wild=SB.mode>=2?1:SB.li>=3?1:SB.li===1?.35:.15;let k=0;
 for(let r=0;r<SB.wr.length;r++)for(const c of SB.wr[r]){if(k++>=n)break;
  const j=Math.random()<wild?2.6:0;
  g.fillStyle=(SB.mode===3&&SB.sess===1&&Math.random()<.5)?'#ff2848':((SB.mode>=2||SB.li>=3)&&Math.random()<.14)?'hsl('+(Math.random()*360|0)+',100%,66%)':'#fff';
  g.fillText(c.ch,x+34+c.x+(Math.random()-.5)*j,y+48+r*34+(Math.random()-.5)*j)}
 if(SB.done&&Math.floor(performance.now()/350)%2===0){g.fillStyle='#fff';g.beginPath();g.moveTo(x+w-44,y+h-34);g.lineTo(x+w-22,y+h-34);g.lineTo(x+w-33,y+h-18);g.closePath();g.fill()}
 g.restore();g.lineWidth=1}
function overlay(){
 const b=S.boss;
 if(b&&b.form===4&&S.state!=='bossdie'){try{drawAwk(b);drawBanner4();drawBannerF()}catch(e){fail('ov4',e)}}
 if(S.sx&&S.sx.drug)drawAura();
 // 本体の「形態名」の表示は、ボスの絵に隠れてしまうので、いちばん上に描き直す
 if(S.ban>0&&b&&b.form===3&&S.state==='play'){const a=Math.min(1,S.ban*1.5),z=1+(2.4-S.ban)*.05;g.save();g.translate(W/2,H/2-20);g.scale(z,z);txt(S.bt1||'',0,0,64,'center','rgba(255,70,110,'+a+')');txt(S.bt2||'',0,46,22,'center','rgba(255,220,230,'+a+')');g.restore()}
 if(S.state==='bossdie'){const d=S.bd||0;
  if(d>.6){g.save();g.globalAlpha=Math.min(1,(d-.6)/.8)*(b&&b.fin?1-smooth((d-6.4)/.8):1);txt((b&&b.form===4?(b.fin?'最終形態':'第四形態'):b&&b.form===3?'第三形態':b&&b.form===2?'第二形態':'第一形態')+'　撃破',W/2,H/2-8,34,'center','#fff');g.restore()}
  if(b&&b.fin){const w=smooth((d-6.9)/2);if(w>0){g.save();g.globalAlpha=Math.min(1,w);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.restore()}}
  if(d>(b&&b.fin?4.6:2.6)&&b&&b.form===4){g.save();g.globalAlpha=Math.min(1,(d-(b.fin?4.6:2.6))/1)*(b.fin?1-smooth((d-6.4)/.8):1);txt('超覚醒スキルが、すべてのステージで使えるようになった',W/2,H/2+40,20,'center','#ffd9f6');g.restore()}
  if(d>2.1&&!(b&&b.form>=3)){g.save();g.globalAlpha=Math.min(1,(d-2.1)/1);txt('…つづく',W/2,H/2+40,22,'center','#ff9ae8');g.restore()}return}
 if(SB.talk){talkBox();if(((SB.mode===1&&SB.li===3)||(SB.mode>=2&&SB.sess===1))&&SB.tt<.35){g.fillStyle='rgba(255,255,255,'+(.6*(1-SB.tt/.35))+')';g.fillRect(0,0,W,H)}}
 else if(S.state==='play')sayBox()}


// ---------------- 管理者モード用：形態スキップ ----------------
function forceForm(n){
 const b=S.boss;if(!b||!b.sec)return;
 setC4(false);b.fin=0;b.fz=0;b.finOn=0;SB.banF=0;SB.dx=[];
 clearHaz();SB.talk=false;SB.rev=false;SB.say=null;SB.freeze=false;SB.awk=null;SB.ban4=0;S.state='play';S.bd=0;S.ban=0;S.bt1='';S.bt2='';
 const Cn=[null,C,C2,C3,C4][n];SB.mode=Math.min(n,3);
 b.form=n;b.hp=Cn.hp;b.max=Cn.hp;b.r=Cn.r;b.x=Cn.x;b.y=Cn.y;b.al=1;b.sc=1;b.yo=0;b.jaw=0;b.jawT=0;b.pat=null;b.cd=1.2;b.bag=[];b.lastPat='';b.armOut=[0,0,0,0];b.baT=null;b.aim=null;b.gl=0;b.f=0;
 b.rg=n>=3?1:0;b.eye=n>=3?1:0;b.bgA=n>=3?1:0;b.dg=1;b.cha=1;b.bossShown=1;S.bossOn=true;b.ik=.9;
 b.ph=n===1?'battle':'battle'+n;
 try{firing=mouseHeld;touchT=null}catch(e){}}
SB.api.skipTo=n=>{const b=S.boss;if(!b||!b.sec)return;if(n===5){forceForm(4);b.hp=Math.floor(b.max*.5);finStart(b)}else if(n===4){forceForm(3);startF4(b)}else forceForm(n)};
SB.api.hp1=()=>{const b=S.boss;if(b&&b.hp>1){b.hp=1;b.ik=0}};
// ---------------- 既存の処理へのつなぎ込み ----------------
const on=()=>SB.on&&S.stg===IDX&&S.boss&&S.boss.sec;
// 本体側の処理でエラーが出ても、この戦闘が止まらないようにする（エラーは画面の左上に小さく出ます）
const fail=(w,e)=>{if(!SB.err++)console.error(e);SB.errMsg=w+': '+(e&&e.message||e)};
// ---- 描画の後始末：描いている途中でエラーが出ても、canvasの状態（透明度・合成・変形・save の積み残し）を次の画面に持ち越さない ----
const GD={d:0,leaks:0};
if(!g.__gd){g.__gd=1;const _s=g.save,_r=g.restore;g.save=function(){GD.d++;return _s.call(this)};g.restore=function(){if(GD.d>0)GD.d--;return _r.call(this)}}
const gUnwind=d0=>{let n=0;while(GD.d>d0&&n++<400)g.restore()};
const gBase=()=>{   // 1フレームの最初：基準の状態にもどす
 if(GD.d>0||g.globalAlpha!==1||g.globalCompositeOperation!=='source-over'||g.shadowBlur!==0)GD.leaks++;
 gUnwind(0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.shadowBlur=0;g.shadowOffsetX=0;g.shadowOffsetY=0;g.setLineDash([]);g.lineDashOffset=0;g.filter='none';g.setTransform(1,0,0,1,0,0)};
SB.gd=GD;
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);SB.talk=false;SB.rev=false;SB.errMsg='';if(S.stg===IDX)init();else SB.on=false;return r}}
// 操作反転：本体は「押した向きに」動かすので、そこで動いた分をそのまま裏返すと、画面の端で（本体が動かない分も含めて）離れられなくなる。
// なので「押した向きに動こうとした量」を自分で計算し、その逆向きに動かす（ダッシュなどの上乗せ分は、動いた分を裏返す）
function reverseMove(px,py,dt){
 const clx=v=>Math.min(W-20,Math.max(20,v)),cly=v=>Math.min(H-20,Math.max(20,v));
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 try{if(touchT){const vx=touchT.x-px,vy=touchT.y-py,l=Math.hypot(vx,vy);if(l>8){dx=vx/l;dy=vy/l}}}catch(e){}
 if(S.ch===1){dx=0;dy=Math.abs(dy)>.15?Math.sign(dy):0}
 const l=Math.hypot(dx,dy)||1,mf=P.mu>0?CFG.player.mudSpeedRate:1,sx=dx/l*P.spd*mf*dt,sy=dy/l*P.spd*mf*dt;
 const ex=(P.x-px)-(clx(px+sx)-px),ey=(P.y-py)-(cly(py+sy)-py);   // 通常の移動以外（ダッシュなど）で動いた分
 P.x=clx(px-sx-ex);P.y=cly(py-sy-ey)}
{const _u=update;update=function(dt){
 if(!on()||S.state!=='play')return _u.apply(this,arguments);
 if(SB.talk){try{talkTick(dt)}catch(e){fail('talk',e)}return}
 const px=P.x,py=P.y,rev=SB.rev;
 let r;try{r=_u.apply(this,arguments)}catch(e){fail('update',e)}
 try{
  if(S.state==='bossdie'&&S.boss&&S.boss.sec){const bb=S.boss;
   if(bb.form===1&&bb.ph==='battle')startF2(bb);
   else if(bb.form===2&&bb.ph==='battle2')startF3(bb)
   else if(bb.form===3&&bb.ph==='battle3')startF4(bb)
   else if(bb.form===4&&bb.ph==='battle4'&&!SB.cleared){
    if(!bb.fin){S.state='play';S.bd=0;bb.hp=Math.max(1,Math.floor(bb.max*.5));finStart(bb)}   // 一撃で倒しきってしまった場合も、最終形態へ
    else{SB.cleared=1;VOL.sbClr=1;try{saveSet()}catch(e){}finDieStart(bb)}}}
  if(S.state==='play'){
   if(rev)reverseMove(px,py,dt);
   secUpdate(S.boss,dt);
   if(SB.ar)clampArena();
   if(SB.pick&&S.state==='play'){SB.pick=0;S.state='pick';firing=false;cards=pickCards()}}
 }catch(e){fail('boss',e)}
 return r}}
// ボスの動き・描画・体力ゲージは、ここ（update／draw）から直接呼ぶ。本体側の「god」用の処理には任せない
{const _gu=godUpdate;godUpdate=function(b){if(b&&b.sec)return;return _gu.apply(this,arguments)}}
{const _dg=drawGod;drawGod=function(b){if(b&&b.sec)return;return _dg.apply(this,arguments)}}
{const _gh=godHud;godHud=function(b){if(b&&b.sec)return;return _gh.apply(this,arguments)}}
{const _bg=drawBG;drawBG=function(){const d0=GD.d;if(on()&&S.state!=='title'&&!UI.includes(S.state)){g.fillStyle='#000';g.fillRect(0,0,W,H);const bb=S.boss;if(bb.form===4&&bb.dg>=0&&bb.ph!=='cocoon4'){try{drawChaos(bb);drawDragonAll(bb)}catch(e){fail('bg',e);gUnwind(d0)}}else if(bb.form>=3&&bb.bgA>0){try{drawDeep(bb)}catch(e){fail('bg',e);gUnwind(d0)}}return}return _bg.apply(this,arguments)}}
// ---------------- ステージ選択画面（見やすく作り直し） ----------------
// 左：ステージの一覧（2列）／右：選んだステージの説明／下：出撃・装備。ボタンの位置は uiBtns で決めるので、押せる場所と見た目が一致する
const rrect=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const fmtT=t=>{t=Math.max(0,Math.floor(t));return String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const stLabel=(sc,i)=>typeof sc.no==='number'?'STAGE '+sc.no:sc.no==='∞'?'∞ ENDLESS':sc.no==='？'?'EXTRA':'STAGE '+(i+1);
const fitF=(s,mw,f,mn)=>{while(f>mn){g.font=f+'px Lubri,sans-serif';if(g.measureText(s).width<=mw)break;f--}return f};
{const _ub=uiBtns;uiBtns=function(){
 const r=_ub.apply(this,arguments);
 if(S.state!=='stage')return r;
 const lst=[],oth=[];
 for(const b of r){if(b.y===56&&b.h===36&&b.fn&&b.t)lst.push(b);else oth.push(b)}
 const old=selStage;
 for(const b of lst){b.fn();b.idx=selStage;selStage=old}
 if(VOL.sbUnlock)lst.push({t:'？？？',idx:IDX,fn:()=>{selStage=IDX},sel:selStage===IDX,ex:1});
 const rows=Math.ceil(lst.length/2),st=Math.min(52,Math.floor(306/Math.max(1,rows))),bh=st-6;
 lst.forEach((b,i)=>{b.x=14+(i%2)*160;b.y=70+Math.floor(i/2)*st;b.w=152;b.h=bh;b.fs=0});
 for(const b of oth){
  if(b.big&&b.t==='出撃'){b.x=340;b.y=392;b.w=300;b.h=64}
  else if(b.go==='equip'){b.x=656;b.y=392;b.w=288;b.h=64}}
 return oth.concat(lst)}}
function drawStageScreen(){
 const uis=uiBtns();
 g.save();
 try{g.drawImage(BG,0,0,W,H)}catch(e){}
 g.fillStyle='rgba(6,10,24,.86)';g.fillRect(0,0,W,H-66);
 txt('ステージ選択',30,48,28,'left');
 txt('ガチャ石 '+VOL.gem,W-200,46,20,'right','#8df');txt('コイン '+VOL.coin,W-30,46,20,'right','#fc4');
 // 右：説明パネル
 const sc=STG[selStage]||STG[0],ex=selStage===IDX,end=sc.no==='∞';
 rrect(340,68,604,310,14);g.fillStyle='rgba(20,28,50,.95)';g.fill();g.strokeStyle=ex?'#c4a':'#6cf';g.lineWidth=2;g.stroke();g.lineWidth=1;
 txt(stLabel(sc,selStage),360,104,18,'left',ex?'#f9d':'#6cf');
 {const f=fitF(sc.n,560,36,20);txt(sc.n,360,146,f,'left')}
 const px=358,py=158,pw=240,ph=135;
 g.save();rrect(px,py,pw,ph,8);g.clip();
 if(ex){g.fillStyle='#000';g.fillRect(px,py,pw,ph);const j=Math.sin(performance.now()/90)*2;txt('？？？',px+pw/2+j,py+ph/2+14,44,'center','#a33')}
 else if(selStage===7){try{g.save();g.translate(px,py);g.scale(pw/W,ph/H);drawChurch(true);g.restore()}catch(e){g.fillStyle='#222';g.fillRect(px,py,pw,ph)}}
 else{try{g.drawImage(sc.bk==='flower'?BG2:selStage>=5?BG8:selStage>=3?BG2:BG,0,0,W,H,px,py,pw,ph)}catch(e){}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(px,py,pw,ph)}
 g.restore();rrect(px,py,pw,ph,8);g.strokeStyle='rgba(255,255,255,.25)';g.stroke();
 // 説明文・装備
 const tx=616,mw=316;let y=182;
 for(const d of sc.desc){const f=fitF(d,mw,15,10);txt(d,tx,y,f,'left','#bcd');y+=22}
 g.fillStyle='rgba(120,200,255,.3)';g.fillRect(tx,236,mw,1);
 {const L=['キャラ：'+CHR[VOL.ch].n+' Lv'+VOL.lv[VOL.ch]+'（'+CHR[VOL.ch].type+'）','武器：'+WP[selW].n,'チップ：'+(VOL.eq.length?eqNames():'なし')];
  L.forEach((s,i)=>{const f=fitF(s,mw,15,10);txt(s,tx,262+i*26,f,'left','#fff')})}
 // 下：履歴と報酬
 if(end)txt('ベスト記録：'+(VOL.endT?fmtT(VOL.endT)+'　ボス撃破 '+(VOL.endB||0)+'体':'なし'),360,322,15,'left','#9ab');
 else txt('クリア履歴：'+(VOL.clrs[selStage]?'あり':'なし'),360,322,15,'left','#9ab');
 {const rw=sc.rw||{},s=ex?'報酬：？？？':'報酬：コイン '+(rw.coin||0)+'／ガチャ石 '+(rw.gem||0)+(rw.pt&&Object.keys(rw.pt).length?'／'+Object.keys(rw.pt).map(k=>PNAME[k]+' '+rw.pt[k]).join('・'):'');
  const f=fitF(s,570,15,10);txt(s,360,352,f,'left','#fc4')}
 // ボタン
 for(const b of uis){
  if(b.idx==null){drawBtn(b);continue}
  const q=STG[b.idx]||{},sel=b.idx===selStage;
  rrect(b.x,b.y,b.w,b.h,10);g.fillStyle=sel?(b.ex?'#5a2048':'#2a4a7a'):(b.ex?'#2a1424':'#1b2640');g.fill();
  g.strokeStyle=sel?'#ffd84a':(b.ex?'#a4a':'#4a6a9a');g.lineWidth=sel?3:1.5;g.stroke();g.lineWidth=1;
  txt(stLabel(q,b.idx),b.x+12,b.y+b.h*.38,11,'left',sel?'#ffe':(b.ex?'#d9c':'#8cf'));
  const nm=b.ex?'？？？':q.n||b.t,f=fitF(nm,b.w-40,18,10);txt(nm,b.x+12,b.y+b.h*.78,f,'left','#fff');
  if(VOL.clrs[b.idx])txt('★',b.x+b.w-12,b.y+b.h*.5+6,16,'right','#fc4')}
 g.restore()}
// スキル選択のとき：本体は「暗くする＋カード」を描くので、ボスはその手前（武器表示の直前）に描いておく
{const _wh=drawWeaponHud;drawWeaponHud=function(){
 if(on()&&(S.state==='pick'||S.state==='over'||S.state==='clear')){const d0=GD.d;try{g.save();secDraw(S.boss);g.restore();secHud(S.boss)}catch(e){fail('pick',e);gUnwind(d0)}}
 return _wh.apply(this,arguments)}}
// ボスの絵は、本体が「画面の赤フラッシュ・ダメージの数字・回避／アビリティのボタン」を描く直前（S.flash を最初に読むとき）に描く。
// こうするとボスはボタンやダメージ表示の下になり、重ならずに見える。
const secBossPass=()=>{const b=S.boss;if(!b)return;const d0=GD.d;try{g.save();
 if(S.shake>0){const k=(typeof VOL!=='undefined'&&VOL.shk!=null)?VOL.shk:1;g.translate((Math.random()-.5)*14*S.shake/.35*k,(Math.random()-.5)*14*S.shake/.35*k)}
 secDraw(b);g.restore()}catch(e){fail('draw3',e);gUnwind(d0)}};
const hookFlash=()=>{const d=Object.getOwnPropertyDescriptor(S,'flash');if(d&&d.get&&d.get.__sb)return;let v=S.flash||0;
 const get=function(){if(SB.hk&&GD.d===0&&on()){SB.hk=0;secBossPass()}return v};get.__sb=1;
 Object.defineProperty(S,'flash',{get,set(x){v=x},configurable:true,enumerable:true})};
{const _d=draw;draw=function(){gBase();let r;
 try{SB.hk=0;if(on()&&S.state!=='title'&&S.state!=='pick'&&S.state!=='over'&&S.state!=='clear'&&S.state!=='stage'&&!UI.includes(S.state)){hookFlash();SB.hk=1}}catch(e){fail('hook',e)}
 try{r=_d.apply(this,arguments)}catch(e){fail('draw',e);gUnwind(0)}
 try{if(S.state==='stage'&&!GIFT.on)drawStageScreen();
  else if(on()&&S.state!=='title'&&S.state!=='pick'&&S.state!=='over'&&S.state!=='clear'&&!UI.includes(S.state)){
  const b=S.boss;
  if(SB.hk){SB.hk=0;secBossPass()}   // ふつうは本体の描画の途中（ボタンや数字より手前）で描き終わっている。まだなら、ここで描く
  secHud(b);overlay();
  if(SB.errMsg){g.save();g.font='12px sans-serif';g.textAlign='left';g.fillStyle='#f66';g.fillText(SB.errMsg.slice(0,110),6,H-6);g.restore()}}
 }catch(e){fail('draw2',e);gUnwind(0)}
 return r}}
// BGM：ボスが現れるまでは消す（本体の BGM 切り替えには「静かにする」状態があるので、それを使う）
{const _bm=bgmSync;bgmSync=function(){
 if(on()&&!S.boss.bossShown&&(S.state==='play'||S.state==='pick')){const o=S.bt;S.bt=0;try{return _bm.apply(this,arguments)}finally{S.bt=o}}
 return _bm.apply(this,arguments)}}
// プレゼントコード：11けたまで打てるようにして、このコードのときだけボス戦を始める
{const _gp=giftPress;giftPress=function(k){
 if(typeof k==='string'&&/^[0-9]$/.test(k)&&GIFT.buf.length>=6&&GIFT.buf.length<CODE.length&&CODE.startsWith(GIFT.buf+k)){GIFT.buf+=k;return}
 return _gp.apply(this,arguments)}}
{const _gr=giftRedeem;giftRedeem=function(){
 if(GIFT.buf===CODE){VOL.sbUnlock=1;try{saveSet()}catch(e){}GIFT.buf='';GIFT.on=false;selStage=IDX;startRun();return}
 return _gr.apply(this,arguments)}}
})();

// ============================================================
//  超覚醒スキル（クワトロサーベル／アルマゲドン）と 管理者モード
//  ・超覚醒剤：スキル選択で出る。裏ボス第四形態の開始時は強制で手に入る。他のステージでは、裏ボスを倒したあとから出る
//  ・超覚醒進化：超覚醒剤を持っていて、対応する進化スキルを持っているとき、スキル選択に進化カードが出る
//  ・管理者コード（プレゼントコード）で管理者モードが入／切。ゲーム中の右上「ADMIN」から、スキル取得・無敵・ボスの形態スキップができる
//  ・数値は下の SA（超覚醒）にまとめてあります
// ============================================================
(function(){
const SBx=window.__secretBoss;
const ADMIN_CODE='5963820174';
const TAU=Math.PI*2,rr=(a,b)=>a+Math.random()*(b-a);
const SA=window.SUPER_AWAKE={
 drugP:.2,                                     // 超覚醒剤が通常のスキル選択に出る確率（出せる条件がそろっているとき）
 red:{cd:2.4,n:3,gap:.15,dmg:8,spd:780,r:50,life:1.15},      // 赤い剣：飛ぶ斬撃を3連続（間隔・ダメージ・速さ）
 blue:{cd:1.7,dmg:30,r:225,arc:Math.PI/2},                    // 青い剣：90度・範囲は小さい・高ダメージ
 green:{cd:3.4,dmg:12,r:300,spin:.8},                        // 緑の剣：720度（2回転）・弾幕を消す
 yellow:{cd:2.6,dmg:36,len:1000,hw:46},                        // 黄色の剣：一直線の斬撃・高ダメージ
 ag:{cd:10.5,n:3,bigDmg:26,smDmg:10,boomR:46,fuse:.8,smLife:2.3,bh:{life:3.4,r:125}}   // アルマゲドン：クールダウン／大型の数／ダメージ／爆発の半径／ブラックホール
};
const SRC_Q=['時空斬クレイモア','プラズマクレイモア','ガーディアン','死神の鎌','死神の窯'];
const SRC_A=['凍結ミサイル','マルチミサイル','インフェルノ'];
const owns=n=>(S.got[n]||0)>0;
const srcQ=()=>SRC_Q.some(owns),srcA=()=>SRC_A.some(owns);
const SX=()=>S.sx||(S.sx={drug:0});
const secretOn=()=>SBx.on&&S.stg===SBx.idx&&S.boss&&S.boss.sec;
const saUsable=()=>!!VOL.sbClr||(secretOn()&&S.boss.form>=4);
const mul=()=>(P.dmg/P.base)||1;
let errN=0;const fail=(w,e)=>{if(!errN++)console.error(e);SBx.errMsg=w+': '+(e&&e.message||e)};

// ---------------- スキルの登録 ----------------
function consumeQ(){
 if(P.cmE||P.cmP){P.cm=0;P.cmE=0;P.cmP=0;P.cmq=[];try{C=[]}catch(e){}['クレイモア','時空斬クレイモア','プラズマクレイモア'].forEach(n=>delete S.got[n])}
 else if(P.orG||P.orE){P.orb=0;P.orE=0;P.orG=0;P.sc=null;['オービット','死神の鎌','死神の窯','ガーディアン'].forEach(n=>delete S.got[n])}}
function consumeA(){
 if(P.msE||P.msM||SRC_A.some(owns)){P.ms=0;P.msE=0;P.msM=0;['ホーミングミサイル','凍結ミサイル','マルチミサイル','インフェルノ'].forEach(n=>delete S.got[n])}}
SK.push({n:'超覚醒剤',d:'超覚醒進化スキルを解放する\n対応する進化スキルを持っていると\n「超覚醒進化」が出現する',f:()=>{SX().drug=1;S.saForce=0},req:()=>false,evo:1});
SK.push({n:'クワトロサーベル',d:'4本の剣が追従して自動攻撃\n赤:3連斬撃　青:90度高威力\n緑:720度・弾消し　黄:直線斬撃',f:()=>{consumeQ();SX().qs=1;initQ()},req:()=>SX().drug&&!SX().qs&&srcQ()&&saUsable(),evo:1});
SK.push({n:'アルマゲドン',d:'回る八面体ポッドが大型ミサイルを\n3発同時に発射。中の8本が分離して\n色ごとのデバフを与える',f:()=>{consumeA();SX().ag=1;initA()},req:()=>SX().drug&&!SX().ag&&srcA()&&saUsable(),evo:1});
{const _pc=pickCards;pickCards=function(){
 if(S.saForce){const c=SK.find(s=>s.n==='超覚醒剤');return[c,c,c]}
 const r=_pc.apply(this,arguments);
 try{if(r.length&&!SX().drug&&saUsable()&&(srcQ()||srcA())&&Math.random()<SA.drugP){const c=SK.find(s=>s.n==='超覚醒剤'),i=r.findIndex(s=>!s.evo);r[i<0?r.length-1:i]=c}}catch(e){fail('pick',e)}
 return r}}
// 裏ボス第四形態のはじまり：超覚醒剤だけのスキル選択を出す
function forcePick(){S.saForce=1;firing=false;try{touchT=null}catch(e){}cards=pickCards();S.state='pick'}
// 取得（管理者・通常）
function grant(s){s.f();S.got[s.n]=(S.got[s.n]||0)+1;S.lv++}
// ---------------- 小さな道具 ----------------
function targets(){const t=[];for(const e of E)if(e.hp>0&&!e.dd&&e.x<W+20&&e.x>-30)t.push(e);
 const b=S.boss;if(b&&b.hp>0&&!b.dd&&b.x<W+260&&!b.pla)t.push(b);
 if(SBx.mn)for(const m of SBx.mn)if(m.hp>0&&!m.dead)t.push(m);return t}
function near(x,y,R){let m=null,d=1e9;for(const e of targets()){if(e.x>W+40)continue;const k=Math.hypot(e.x-x,e.y-y)-(R?(e.r||12):0);if(k<d&&(!R||k<R)){d=k;m=e}}return m}
function hitT(e,u,col){const v=u*mul();if(e.mn){e.hp-=v;e.hf=.1}else{ad(e,v);e.f=.06}burst(e.x,e.y,3,col||'#fff',150,.25,3)}
function bulletsNear(x,y,r){let n=0;for(const q of EB)if(!q.dead&&Math.hypot(q.x-x,q.y-y)<r)n++;if(SBx.bl)for(const q of SBx.bl)if(!q.dead&&Math.hypot(q.x-x,q.y-y)<r)n++;return n}
function erase(x,y,r){let n=0;
 for(const q of EB)if(!q.dead&&Math.hypot(q.x-x,q.y-y)<r+(q.r||4)){q.dead=1;n++}
 for(const arr of [SBx.bl,SBx.ms])if(arr)for(const q of arr)if(!q.dead&&Math.hypot(q.x-x,q.y-y)<r+(q.r||5)){q.dead=1;n++}
 return n}
const segDist=(px,py,x1,y1,x2,y2)=>{const vx=x2-x1,vy=y2-y1,wx=px-x1,wy=py-y1,l=vx*vx+vy*vy,u=l?Math.max(0,Math.min(1,(wx*vx+wy*vy)/l)):0;return Math.hypot(wx-vx*u,wy-vy*u)};
const hsl=(h,l,a)=>'hsla('+(((h%360)+360)%360|0)+',100%,'+l+'%,'+(a==null?1:a)+')';
// ---------------- クワトロサーベル ----------------
const QS={on:0,t:0,sw:[],fl:[],fx:[]};
function initQ(){QS.on=1;QS.t=0;QS.fl=[];QS.fx=[];
 QS.sw=[['#ff4d5e'],['#4aa8ff'],['#44e37e'],['#ffd83d']].map(([c],k)=>({k,c,x:P.x,y:P.y,a:-1.57,cd:.5+k*.45,bn:0,bt:0}))}
function tickQ(dt){
 QS.t+=dt;const tg=targets();
 QS.sw.forEach((w,i)=>{
  const a=QS.t*1.25+i*TAU/4,R=84+10*Math.sin(QS.t*2+i),tx=P.x-12+Math.cos(a)*R,ty=P.y+Math.sin(a)*R*.8,f=Math.min(1,dt*9);
  w.x+=(tx-w.x)*f;w.y+=(ty-w.y)*f;w.a=Math.atan2(w.y-P.y,w.x-P.x);w.cd-=dt;(w.tr=w.tr||[]).push({x:w.x,y:w.y,a:w.a});if(w.tr.length>7)w.tr.shift();
  if(w.k===0){
   if(w.bn>0){w.bt-=dt;if(w.bt<=0){w.bt=SA.red.gap;w.bn--;const e=near(w.x,w.y),an=e?Math.atan2(e.y-w.y,e.x-w.x):0;QS.fl.push({x:w.x,y:w.y,a:an,t:0,hit:[]});se('sword',.5,40)}}
   else if(w.cd<=0){if(near(P.x,P.y)){w.bn=SA.red.n;w.bt=0;w.cd=SA.red.cd}else w.cd=.3}}
  else if(w.k===1){
   if(w.cd<=0){const e=near(P.x,P.y,SA.blue.r+30);
    if(e){const dir=Math.atan2(e.y-P.y,e.x-P.x);w.cd=SA.blue.cd;QS.fx.push({k:'arc',x:P.x,y:P.y,a:dir,t:0,life:.3});se('sword',.7,40);
     for(const t of tg){const dx=t.x-P.x,dy=t.y-P.y,d=Math.hypot(dx,dy),tr=t.r||14;if(d<SA.blue.r+tr){let da=Math.atan2(dy,dx)-dir;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<=SA.blue.arc/2+Math.asin(Math.min(1,tr/Math.max(d,1))))hitT(t,SA.blue.dmg,w.c)}}
    }else w.cd=.2}}
  else if(w.k===2){
   if(w.cd<=0){if(near(P.x,P.y,SA.green.r+20)||bulletsNear(P.x,P.y,SA.green.r*.9)>=3){w.cd=SA.green.cd;QS.fx.push({k:'spin',t:0,life:SA.green.spin,h1:0,h2:0});se('sword',.8,40);se('beamf',.3,100)}else w.cd=.2}}
  else{
   if(w.cd<=0){const e=near(P.x,P.y);if(e){w.cd=SA.yellow.cd;QS.fx.push({k:'line',x:P.x,y:P.y,a:Math.atan2(e.y-P.y,e.x-P.x),t:0,life:.42,h:0});se('beamf',.5,60)}else w.cd=.3}}
 });
 for(const s of QS.fl){s.t+=dt;s.x+=Math.cos(s.a)*SA.red.spd*dt;s.y+=Math.sin(s.a)*SA.red.spd*dt;
  for(const t of tg)if(!s.hit.includes(t)&&Math.hypot(t.x-s.x,t.y-s.y)<SA.red.r+(t.r||12)*.9){s.hit.push(t);hitT(t,SA.red.dmg,'#ff4d5e')}}
 QS.fl=QS.fl.filter(s=>s.t<SA.red.life&&s.x>-60&&s.x<W+60&&s.y>-60&&s.y<H+60);
 for(const f of QS.fx){f.t+=dt;
  if(f.k==='spin'){f.x=P.x;f.y=P.y;erase(P.x,P.y,SA.green.r);
   const hit=()=>{for(const t of targets())if(Math.hypot(t.x-P.x,t.y-P.y)<SA.green.r+(t.r||12))hitT(t,SA.green.dmg,'#44e37e')};
   if(!f.h1&&f.t>=f.life*.5){f.h1=1;hit()}if(!f.h2&&f.t>=f.life*.97){f.h2=1;hit()}}
  else if(f.k==='line'&&!f.h&&f.t>=.08){f.h=1;const x2=f.x+Math.cos(f.a)*SA.yellow.len,y2=f.y+Math.sin(f.a)*SA.yellow.len;
   for(const t of targets())if(segDist(t.x,t.y,f.x,f.y,x2,y2)<SA.yellow.hw+(t.r||12))hitT(t,SA.yellow.dmg,'#ffd83d')}}
 QS.fx=QS.fx.filter(f=>f.t<f.life)}
function swordShape(x,y,a,len,col,glow,tr){
 if(tr)for(let k=0;k<tr.length-1;k++){const q=tr[k],u=(k+1)/tr.length;g.save();g.translate(q.x,q.y);g.rotate(q.a);g.globalCompositeOperation='lighter';g.globalAlpha=.34*u*u;g.fillStyle=col;
  g.beginPath();g.moveTo(0,-8*u);g.lineTo(len,0);g.lineTo(0,8*u);g.closePath();g.fill();g.restore()}
 g.save();g.translate(x,y);g.rotate(a);
 g.globalCompositeOperation='lighter';
 g.globalAlpha=.3*glow;g.fillStyle=col;g.beginPath();g.ellipse(len*.4,0,len*.85,18,0,0,TAU);g.fill();
 g.globalAlpha=.22*glow;g.beginPath();g.arc(0,0,20,0,TAU);g.fill();
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // 刃（太く、先がとがる）
 g.fillStyle=col;g.beginPath();g.moveTo(-6,-7);g.lineTo(len*.66,-9);g.lineTo(len,0);g.lineTo(len*.66,9);g.lineTo(-6,7);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.moveTo(0,-2.4);g.lineTo(len*.94,0);g.lineTo(0,2.4);g.closePath();g.fill();
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;g.beginPath();g.moveTo(-6,-7);g.lineTo(len*.66,-9);g.lineTo(len,0);g.stroke();
 // つば・つか・宝石
 g.fillStyle='#f4f1e6';g.beginPath();g.moveTo(-8,-17);g.lineTo(-1,-10);g.lineTo(-1,10);g.lineTo(-8,17);g.lineTo(-12,0);g.closePath();g.fill();
 g.fillStyle='#2a2d40';g.fillRect(-26,-4.5,15,9);g.fillStyle=col;g.fillRect(-26,-2,15,4);
 g.fillStyle='#fff';g.beginPath();g.arc(-5,0,3.4,0,TAU);g.fill();
 g.restore()}
function drawQ(){
 const sh=(a,r0,r1,w,col)=>{g.beginPath();g.arc(0,0,r1,-w/2,w/2);g.arc(0,0,r0,w/2,-w/2,true);g.closePath();g.fillStyle=col;g.fill()};
 g.save();
 for(const s of QS.fl){const a=Math.min(1,(SA.red.life-s.t)*4);g.save();g.translate(s.x,s.y);g.rotate(s.a);g.globalCompositeOperation='lighter';
  for(let k=1;k<6;k++){g.globalAlpha=.2*a*(1-k/6);g.beginPath();g.arc(-k*26,0,46,-1.0,1.0);g.lineWidth=12;g.strokeStyle='#ff4d5e';g.stroke()}
  g.globalAlpha=a*.5;g.beginPath();g.arc(-16,0,50,-1.15,1.15);g.lineWidth=22;g.strokeStyle='#ff2a45';g.stroke();
  g.globalAlpha=a;g.beginPath();g.arc(-16,0,48,-1.1,1.1);g.lineWidth=13;g.strokeStyle='#ff4d5e';g.stroke();g.beginPath();g.arc(-16,0,48,-1.0,1.0);g.lineWidth=4.5;g.strokeStyle='#fff';g.stroke();g.restore()}
 for(const f of QS.fx){const u=f.t/f.life;
  if(f.k==='arc'){g.save();g.translate(f.x,f.y);g.rotate(f.a);g.globalCompositeOperation='lighter';const gr=Math.min(1,u*5),R=SA.blue.r*(.55+.45*gr);g.globalAlpha=(1-u)*.95;sh(0,R*.35,R,SA.blue.arc,'rgba(60,150,255,.5)');sh(0,R*.6,R,SA.blue.arc,'rgba(120,200,255,.5)');
   g.beginPath();g.arc(0,0,R,-SA.blue.arc/2,SA.blue.arc/2);g.lineWidth=11;g.strokeStyle='#cfe8ff';g.stroke();g.beginPath();g.arc(0,0,R,-SA.blue.arc/2,SA.blue.arc/2);g.lineWidth=4;g.strokeStyle='#fff';g.stroke();
   g.lineWidth=2.5;g.strokeStyle='rgba(200,235,255,.8)';for(let k=-3;k<=3;k++){const aa=k*SA.blue.arc/7;g.beginPath();g.moveTo(Math.cos(aa)*R*.35,Math.sin(aa)*R*.35);g.lineTo(Math.cos(aa)*R*1.04,Math.sin(aa)*R*1.04);g.stroke()}g.restore()}
  else if(f.k==='spin'){g.save();g.translate(P.x,P.y);g.globalCompositeOperation='lighter';const a=u*TAU*2;
   g.globalAlpha=(1-u*.6)*.5;g.beginPath();g.arc(0,0,SA.green.r,0,TAU);g.lineWidth=5;g.strokeStyle='#7dffa8';g.stroke();g.globalAlpha=(1-u*.6)*.12;g.fillStyle='#44e37e';g.beginPath();g.arc(0,0,SA.green.r,0,TAU);g.fill();
   g.rotate(a);g.globalAlpha=.9*(1-u*.5);for(let k=0;k<2;k++){g.rotate(Math.PI);g.beginPath();g.arc(0,0,SA.green.r*.92,-1.5,0);g.lineWidth=26;g.strokeStyle='rgba(68,227,126,.55)';g.stroke();g.beginPath();g.arc(0,0,SA.green.r*.92,-1.2,0);g.lineWidth=14;g.strokeStyle='#44e37e';g.stroke();g.beginPath();g.arc(0,0,SA.green.r*.92,-1.1,0);g.lineWidth=4.5;g.strokeStyle='#fff';g.stroke()}g.restore()}
  else if(f.k==='line'){const w=SA.yellow.hw*(u<.2?u/.2:1-(u-.2)/.8)*1.1;g.save();g.translate(f.x,f.y);g.rotate(f.a);g.globalCompositeOperation='lighter';
   if(u<.2){g.globalAlpha=.5;g.fillStyle='#ffd83d';g.fillRect(0,-1.5,SA.yellow.len,3)}
   g.globalAlpha=.55;g.fillStyle='rgba(255,170,30,.6)';g.fillRect(0,-w*1.4,SA.yellow.len,w*2.8);g.globalAlpha=.9;g.fillStyle='rgba(255,216,61,.7)';g.fillRect(0,-w,SA.yellow.len,w*2);g.fillStyle='#fff';g.fillRect(0,-w*.38,SA.yellow.len,w*.76);
   g.globalAlpha=.9*(1-u);g.beginPath();g.arc(0,0,w*1.6,0,TAU);g.fillStyle='#fff';g.fill();g.restore()}}
 QS.sw.forEach(w=>{const near2=w.bn>0||w.cd>0&&w.cd<.15?1:0;swordShape(w.x,w.y,w.a,64,w.c,.8+near2*.7,w.tr)});
 g.restore()}
// ---------------- アルマゲドン ----------------
const COLS=[['red','#ff4a3a'],['blue','#3aa0ff'],['yellow','#ffe04a'],['green','#46e07a'],['purple','#b062ff'],['white','#ffffff']];
const AG={on:0,t:0,cd:3,x:0,y:0,big:[],sm:[],bh:[],fx:[]};
function initA(){AG.on=1;AG.t=0;AG.cd=3;AG.x=P.x;AG.y=P.y-60;AG.big=[];AG.sm=[];AG.bh=[];AG.fx=[]}
const turnTo=(m,e,rate,dt)=>{if(!e)return;let d=Math.atan2(e.y-m.y,e.x-m.x)-m.a;d=Math.atan2(Math.sin(d),Math.cos(d));m.a+=Math.max(-rate*dt,Math.min(rate*dt,d))};
function boom(m){
 m.dead=1;const x=m.x,y=m.y,c=m.col[1],A=SA.ag;
 Z.push({x,y,r:A.boomR+14,t:.28,k:'b'});burst(x,y,10,c,200,.4,4);se('exp',.5,40);
 const hits=[];for(const t of targets())if(Math.hypot(t.x-x,t.y-y)<A.boomR+(t.r||12)){hits.push(t);hitT(t,A.smDmg,c)}
 switch(m.col[0]){
  case 'red':for(const t of targets())if(Math.hypot(t.x-x,t.y-y)<95+(t.r||12)){t.burn=Math.max(t.burn>0?t.burn:0,4);burst(t.x,t.y,5,'#ff8a2a',120,.4,4)}break;
  case 'blue':for(const t of hits)t.slow=Math.max(t.slow>0?t.slow:0,3.5);break;
  case 'yellow':{let cur=hits[0]||near(x,y,140),pts=[[x,y]],used=[];
   for(let k=0;k<4&&cur;k++){used.push(cur);pts.push([cur.x,cur.y]);if(k)hitT(cur,A.smDmg*.9,'#ffe04a');let nx=null,d=230;for(const t of targets())if(!used.includes(t)){const q=Math.hypot(t.x-cur.x,t.y-cur.y);if(q<d){d=q;nx=t}}cur=nx}
   if(pts.length>1)Z.push({pts,t:.35,k:'l'});break}
  case 'green':for(const t of hits)t.poi=Math.max(t.poi>0?t.poi:0,4.5);break;
  case 'purple':AG.bh.push({x,y,t:0,life:A.bh.life,r:A.bh.r});se('bf',.4,100);break}}
function splitBig(m){
 m.dead=1;const A=SA.ag;Z.push({x:m.x,y:m.y,r:70,t:.3,k:'b'});burst(m.x,m.y,18,'#ffffff',320,.5,5);se('exp',.7,30);
 for(const t of targets())if(Math.hypot(t.x-m.x,t.y-m.y)<70+(t.r||12))hitT(t,A.bigDmg,'#ffd0a0');
 const a0=rr(0,TAU);for(let i=0;i<8;i++){const col=COLS[Math.random()*COLS.length|0];AG.sm.push({x:m.x,y:m.y,a:a0+i*TAU/8,t:0,col,sp:200,ph:rr(0,6)})}}
function tickA(dt){
 AG.t+=dt;const f=Math.min(1,dt*6);AG.x+=(P.x-40-AG.x)*f;AG.y+=(P.y-92-AG.y)*f;AG.cd-=dt;const A=SA.ag;
 if(AG.cd<=0){const e0=near(AG.x,AG.y);if(e0){AG.cd=A.cd;const base=Math.atan2(e0.y-AG.y,e0.x-AG.x);
   [-.6,0,.6].slice(0,A.n).forEach((o,i)=>AG.big.push({x:AG.x,y:AG.y,a:base+o,t:0,fuse:A.fuse+i*.05}));se('exp',.8,0);se('beamf',.4,0);AG.fl=.25}else AG.cd=.3}
 if(AG.fl>0)AG.fl-=dt;
 for(const m of AG.big){m.t+=dt;const e=near(m.x,m.y);turnTo(m,m.t>.35?e:null,2.6,dt);const sp=430;m.x+=Math.cos(m.a)*sp*dt;m.y+=Math.sin(m.a)*sp*dt;
  Q.push({x:m.x,y:m.y,vx:0,vy:0,t:.35,m:.35,c:'#ffb070',s:6});
  if(m.t>=m.fuse||(e&&Math.hypot(e.x-m.x,e.y-m.y)<(e.r||12)+16)||m.x>W+30||m.y<-20||m.y>H+20)splitBig(m)}
 AG.big=AG.big.filter(m=>!m.dead);
 let k=0;for(const m of AG.sm){m.t+=dt;const e=m.t>.18?near(m.x,m.y):null;turnTo(m,e,6.5,dt);m.sp=Math.min(360,m.sp+620*dt);
  m.x+=Math.cos(m.a)*m.sp*dt;m.y+=Math.sin(m.a)*m.sp*dt;if(((k++)&1)===0||m.t<.3)Q.push({x:m.x,y:m.y,vx:0,vy:0,t:.22,m:.22,c:m.col[1],s:3});
  if(e&&Math.hypot(e.x-m.x,e.y-m.y)<(e.r||12)+7)boom(m);
  else if(m.t>A.smLife||m.x<-40||m.x>W+40||m.y<-40||m.y>H+40)boom(m)}
 AG.sm=AG.sm.filter(m=>!m.dead);
 for(const h of AG.bh){h.t+=dt;const pull=(arr)=>{if(arr)for(const q of arr){if(q.dead)continue;const dx=h.x-q.x,dy=h.y-q.y,d=Math.hypot(dx,dy);if(d<h.r){const s=(240+(h.r-d)*3)*dt;q.x+=dx/(d||1)*s;q.y+=dy/(d||1)*s;if(d<16)q.dead=1}}};pull(EB);pull(SBx.bl);pull(SBx.ms)}
 AG.bh=AG.bh.filter(h=>h.t<h.life)}
function drawOcta(x,y,s,t){
 const V=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],F=[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]];
 const cy=Math.cos(t*2.1),sy=Math.sin(t*2.1),ax=.6+.35*Math.sin(t*1.3),cx=Math.cos(ax),sx=Math.sin(ax);
 const Pp=V.map(([a,b,c])=>{const x1=a*cy+c*sy,z1=-a*sy+c*cy,y2=b*cx-z1*sx,z2=b*sx+z1*cx;return[x+x1*s,y+y2*s,z2]});
 const fs=F.map((f,i)=>({f,i,z:(Pp[f[0]][2]+Pp[f[1]][2]+Pp[f[2]][2])/3})).sort((a,b)=>a.z-b.z);
 for(const o of fs){const[a,b,c]=o.f.map(k=>Pp[k]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();
  g.fillStyle=hsl(o.i*45+t*90,52+o.z*12,.85);g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.3;g.stroke()}}
function drawA(){
 g.save();
 for(const h of AG.bh){const u=h.t/h.life,a=Math.min(1,h.t*3)*Math.min(1,(1-u)*4);g.save();g.translate(h.x,h.y);
  g.globalAlpha=.5*a;const gr=g.createRadialGradient(0,0,2,0,0,h.r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.5,'rgba(90,20,160,.5)');gr.addColorStop(1,'rgba(140,60,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,h.r,0,TAU);g.fill();
  g.globalAlpha=a;g.fillStyle='#000';g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){g.rotate(h.t*3+k*2);g.beginPath();g.arc(0,0,24+k*14,0,2.2);g.lineWidth=3;g.strokeStyle='rgba(190,120,255,'+(.8-k*.2)+')';g.stroke()}g.restore()}
 for(const m of AG.sm){g.save();g.translate(m.x,m.y);g.rotate(m.a);g.globalCompositeOperation='lighter';g.fillStyle=m.col[1];g.globalAlpha=.4;g.beginPath();g.arc(0,0,9,0,TAU);g.fill();g.globalAlpha=1;
  g.fillStyle=m.col[1];g.beginPath();g.moveTo(-9,-3);g.lineTo(5,-3);g.lineTo(11,0);g.lineTo(5,3);g.lineTo(-9,3);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-4,-1,9,2);g.restore()}
 for(const m of AG.big){g.save();g.translate(m.x,m.y);g.rotate(m.a);g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,170,90,.45)';g.beginPath();g.ellipse(-8,0,26,10,0,0,TAU);g.fill();g.globalCompositeOperation='source-over';
  g.fillStyle='#d8dde8';g.beginPath();g.moveTo(-18,-6);g.lineTo(8,-7);g.lineTo(22,0);g.lineTo(8,7);g.lineTo(-18,6);g.closePath();g.fill();g.fillStyle='#ff5a3a';g.fillRect(-12,-7,7,14);
  g.fillStyle='#fff';g.fillRect(-4,-2,14,4);g.restore()}
 if(AG.on){const k=AG.cd<2&&AG.cd>0?1+(2-AG.cd)*.35:1;g.save();g.translate(AG.x,AG.y);g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,210,150,'+(.18+(AG.fl||0))+')';g.beginPath();g.arc(0,0,64,0,TAU);g.fill();g.restore();
  drawOcta(AG.x,AG.y,34*(k>1?1+(k-1)*.35:1),AG.t*(k>1?1.8:1))}
 g.restore()}
// ---------------- 毎フレームの処理と描画 ----------------
const frozen=()=>ADM.open||(SBx.on&&(SBx.talk||SBx.freeze)&&secretOn());
{const _u=update;update=function(dt){
 const r=_u.apply(this,arguments);
 if(S.state==='play'&&!frozen()){try{if(QS.on)tickQ(dt);if(AG.on)tickA(dt);if(ADM.god){P.hp=P.max;P.poi=0;P.mp=0}}catch(e){fail('sa',e)}}
 return r}}
{const _wh=drawWeaponHud;drawWeaponHud=function(){
 const r=_wh.apply(this,arguments);
 if(!UI.includes(S.state)&&S.state!=='title'){try{if(QS.on)drawQ();if(AG.on||AG.big.length||AG.sm.length||AG.bh.length)drawA()}catch(e){fail('sadraw',e)}}
 return r}}
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);S.sx=null;S.saForce=0;QS.on=0;QS.fl=[];QS.fx=[];AG.on=0;AG.big=[];AG.sm=[];AG.bh=[];ADM.open=false;return r}}
// ---------------- アイコン（スキル選択のカードに出るマーク） ----------------
const IC={
 '超覚醒剤':c=>{for(let i=0;i<6;i++){g.beginPath();g.arc(0,0,14,i*1.0472,i*1.0472+.95);g.lineWidth=4.5;g.strokeStyle=hsl(i*60,60,1);g.stroke()}
  g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=i%2?3.2:9;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()},
 'クワトロサーベル':c=>{['#ff4d5e','#4aa8ff','#44e37e','#ffd83d'].forEach((col,k)=>{g.save();g.rotate(k*Math.PI/2+Math.PI/4);g.fillStyle=col;g.beginPath();g.moveTo(3,-2.5);g.lineTo(15,-2);g.lineTo(19,0);g.lineTo(15,2);g.lineTo(3,2.5);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(1,-5,2.6,10);g.restore()});g.fillStyle='#fff';g.beginPath();g.arc(0,0,3,0,TAU);g.fill()},
 'アルマゲドン':c=>{const V=[[0,-17],[13,0],[0,17],[-13,0]];g.beginPath();V.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=c;g.globalAlpha=.55;g.fill();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2;g.stroke();
  g.beginPath();g.moveTo(-13,0);g.lineTo(13,0);g.moveTo(0,-17);g.lineTo(0,17);g.stroke();['#ff4a3a','#3aa0ff','#ffe04a','#46e07a','#b062ff'].forEach((col,i)=>{g.fillStyle=col;g.beginPath();g.arc(-8+i*4,15-Math.abs(i-2)*0,2.2,0,TAU);g.fill()})}};
{let v;Object.defineProperty(window,'SKILL_ICONS',{configurable:true,enumerable:true,get(){return v},set(o){v=o;try{Object.assign(o,IC)}catch(e){}}})}
// ============================================================
//  管理者モード
// ============================================================
const ADM={open:false,god:false,tab:0,pg:0,msg:'',msgT:0};
const say=m=>{ADM.msg=m;ADM.msgT=performance.now()+2200};
function admAwake(){const x=SX();x.drug=1;S.saForce=0;if(!x.qs)SK.find(s=>s.n==='クワトロサーベル').f();if(!x.ag)SK.find(s=>s.n==='アルマゲドン').f();say('超覚醒スキルを解放した')}
const admGrant=s=>{try{grant(s);se('heal',.6);say(s.n+' を取得')}catch(e){say('失敗: '+s.n)}};
function admBtns(){
 const B=[],tabs=['スキル','自機','ボス'];
 tabs.forEach((n,i)=>B.push({x:60+i*130,y:52,w:122,h:34,t:n,fn:()=>{ADM.tab=i;ADM.pg=0},sel:ADM.tab===i}));
 B.push({x:W-140,y:52,w:80,h:34,t:'閉じる',fn:()=>{ADM.open=false}});
 if(ADM.tab===0){
  const per=40,pages=Math.max(1,Math.ceil(SK.length/per));ADM.pg=Math.min(ADM.pg,pages-1);
  SK.slice(ADM.pg*per,ADM.pg*per+per).forEach((s,i)=>{const c=i%5,r=i/5|0;B.push({x:60+c*172,y:98+r*45,w:166,h:39,t:s.n+(S.got[s.n]?' ×'+S.got[s.n]:''),fn:()=>admGrant(s),evo:s.evo,sm:1})});
  B.push({x:60,y:462,w:80,h:30,t:'◀',fn:()=>{ADM.pg=(ADM.pg+pages-1)%pages}});B.push({x:150,y:462,w:100,h:30,t:(ADM.pg+1)+' / '+pages,fn:()=>{}});B.push({x:260,y:462,w:80,h:30,t:'▶',fn:()=>{ADM.pg=(ADM.pg+1)%pages}});
  B.push({x:420,y:462,w:270,h:30,t:'超覚醒をまとめて解放',fn:admAwake,evo:1})}
 else if(ADM.tab===1){
  [['無敵　'+(ADM.god?'ON':'OFF'),()=>{ADM.god=!ADM.god;say('無敵 '+(ADM.god?'ON':'OFF'))},ADM.god],
   ['体力を全回復',()=>{P.hp=P.max;say('体力を回復')}],
   ['弾幕を全消し',()=>{for(const q of EB)q.dead=1;for(const a of [SBx.bl,SBx.ms,SBx.lz,SBx.nd,SBx.b8,SBx.bm,SBx.wl])if(a)for(const q of a)q.dead=1;say('弾幕を消した')}],
   ['スキルのレベルを上げる（+1）',()=>{S.lv++;say('スキルレベル +1')}],
   ['ポイントを貯める（次のスキル選択まで）',()=>{S.xp=S.need;say('次の更新でスキル選択')}]].forEach((b,i)=>B.push({x:60+(i%2)*420,y:110+(i/2|0)*60,w:400,h:46,t:b[0],fn:b[1],on:b[2]}))}
 else{
  const so=secretOn();
  [['第1形態から（会話を飛ばす）',1],['第2形態へスキップ',2],['第3形態へスキップ',3],['第4形態へスキップ（演出つき）',4],['最終形態（第5形態）へスキップ',5]].forEach((b,i)=>B.push({x:60+(i%2)*420,y:110+(i/2|0)*60,w:400,h:46,t:b[0],fn:()=>{if(!so)return say('裏ボスのステージでだけ使えます');ADM.open=false;SBx.api.skipTo(b[1])},off:!so}));
  B.push({x:60,y:300,w:400,h:46,t:'ボスの体力を1にする',fn:()=>{if(!so)return say('裏ボスのステージでだけ使えます');const b=S.boss;if(b.hp>1)b.hp=1;b.ik=0;say('ボスの体力 = 1')},off:!so});
  B.push({x:480,y:300,w:400,h:46,t:'ボスの体力を全回復',fn:()=>{if(!so)return say('裏ボスのステージでだけ使えます');S.boss.hp=S.boss.max;say('ボスの体力を回復')},off:!so});
  if(!so)B.push({x:60,y:366,w:820,h:30,t:'※ ボスの操作は、裏ボスのステージ（EXTRA）の中でだけ使えます',fn:()=>{},note:1})}
 return B}
const ABTN={x:W-94,y:62,w:86,h:26};
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
const cv=document.getElementById('c');
function pt(e){const r=cv.getBoundingClientRect(),s=(e.changedTouches&&e.changedTouches[0])||e;return{x:(s.clientX-r.left)*W/r.width,y:(s.clientY-r.top)*H/r.height}}
const admVisible=()=>!!VOL.admin&&(S.state==='play'||ADM.open);
function admClick(p){
 if(!ADM.open){if(inR(p,ABTN)){ADM.open=true;firing=false;try{touchT=null}catch(e){}return true}return false}
 const bs=admBtns();for(let i=bs.length-1;i>=0;i--){if(inR(p,bs[i])){if(!bs[i].note)bs[i].fn();return true}}return true}
let lastT=0;
['pointerdown','mousedown','touchstart','click'].forEach(ev=>addEventListener(ev,e=>{
 if(!admVisible())return;const p=pt(e);
 if(ADM.open||inR(p,ABTN)){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();
  if(ev==='pointerdown'||(ev==='touchstart'&&!window.PointerEvent)){const t=performance.now();if(t-lastT>120){lastT=t;admClick(p)}}}},{capture:true,passive:false}));
addEventListener('keydown',e=>{
 if(!VOL.admin)return;
 if(e.key==='F2'||e.key==='`'){e.preventDefault();e.stopImmediatePropagation();if(S.state==='play'||ADM.open){ADM.open=!ADM.open;firing=false}return}
 if(ADM.open){if(e.key==='Escape')ADM.open=false;if(!e.ctrlKey&&!e.metaKey&&!e.altKey){e.stopImmediatePropagation();e.preventDefault()}}},true);
function admDraw(){
 if(!admVisible())return;
 g.save();g.textBaseline='alphabetic';
 if(!ADM.open){const r=ABTN;g.fillStyle='rgba(20,0,30,.65)';g.fillRect(r.x,r.y,r.w,r.h);g.strokeStyle=ADM.god?'#ffd84a':'#c8a0ff';g.lineWidth=1.5;g.strokeRect(r.x,r.y,r.w,r.h);txt(ADM.god?'ADMIN★':'ADMIN',r.x+r.w/2,r.y+18,13,'center',ADM.god?'#ffd84a':'#e8d0ff');g.restore();return}
 g.fillStyle='rgba(0,0,0,.84)';g.fillRect(0,0,W,H);g.fillStyle='rgba(22,14,40,.97)';g.fillRect(40,36,W-80,H-72);g.strokeStyle='#b890ff';g.lineWidth=2;g.strokeRect(40,36,W-80,H-72);
 txt('管理者モード',W-250,76,16,'right','#b890ff');
 for(const b of admBtns()){
  g.fillStyle=b.note?'rgba(0,0,0,0)':b.sel?'#4a3a8a':b.on?'#7a5a10':b.off?'#2a2a34':b.evo?'#4a3a10':'#262a4c';g.fillRect(b.x,b.y,b.w,b.h);
  if(!b.note){g.strokeStyle=b.sel?'#ffd84a':b.evo?'#c9a030':'#6a78c0';g.lineWidth=1;g.strokeRect(b.x,b.y,b.w,b.h)}
  let f=b.sm?14:17;g.font=f+'px Lubri,sans-serif';while(f>9&&g.measureText(b.t).width>b.w-8){f--;g.font=f+'px Lubri,sans-serif'}
  txt(b.t,b.x+b.w/2,b.y+b.h/2+f*.35,f,'center',b.off?'#777':b.note?'#c8b0ff':'#fff')}
 if(performance.now()<ADM.msgT)txt(ADM.msg,W/2,H-52,18,'center','#9fffb0');
 txt('F2 または ` キーでも開閉',W-62,H-52,12,'right','#9a90c0');
 g.restore()}
// 管理者コード：プレゼントコード欄で入力する（オン／オフが切り替わる）
{const _gp=giftPress;giftPress=function(k){
 if(typeof k==='string'&&/^[0-9]$/.test(k)&&GIFT.buf.length>=6&&GIFT.buf.length<ADMIN_CODE.length&&ADMIN_CODE.startsWith(GIFT.buf+k)){GIFT.buf+=k;return}
 return _gp.apply(this,arguments)}}
{const _gr=giftRedeem;giftRedeem=function(){
 if(GIFT.buf===ADMIN_CODE){VOL.admin=VOL.admin?0:1;try{saveSet()}catch(e){}GIFT.buf='';se('heal',.6);giftMsg(VOL.admin?'管理者モード ON（ゲーム中、右上の ADMIN から使えます）':'管理者モード OFF',1);return}
 return _gr.apply(this,arguments)}}
// 無敵
{const _h=hurt;hurt=function(){if(ADM.god)return;return _h.apply(this,arguments)}}
{const _ph=poisonHit;poisonHit=function(){if(ADM.god)return;return _ph.apply(this,arguments)}}
// ほかのスクリプトのあとに（いちばん外側で）止める・描く
addEventListener('load',()=>{
 const _u=update;update=function(dt){if(ADM.open&&S.state==='play'){firing=false;return}return _u.apply(this,arguments)};
 const _d=draw;draw=function(){const r=_d.apply(this,arguments);try{admDraw()}catch(e){fail('adm',e)}return r};
 window.__sa.ready=1});
window.__sa={forcePick,saUsable,ADM,SA,QS,AG,SX,grant,admAwake};
})();

// ============================================================
//  キャンバス保護
//  ブラウザがメモリ不足などでオフスクリーンキャンバス（背景・柱・色付きの腕・虹の輪…）の中身を
//  空にしてしまうことがある。そうなると、背景が真っ黒／ボスの腕やエフェクトが消える。
//  ・起動後、キャンバスの中身をPNGで控えておく（メモリ上のBlob）
//  ・1秒ごとに「中身が消えていないか」を確かめ、消えていたら控えから描き戻す
// ============================================================
;(function(){
'use strict';
const NAMES=["A2", "AB", "ABI", "ACH", "ACH_ALL", "ACH_BOSS", "ACH_CFG", "ACH_CUM", "ACH_RUN", "B0", "BC", "BG", "BG2", "BG3", "BG8", "BGMD", "BI", "BOSSES", "BSP", "C3", "CC", "CCOL", "CH", "CHA", "CHB", "CHGLOW", "CHR", "CHU", "CR", "CSP", "CURE", "CW", "Cg", "DC", "DESC", "DS", "EN", "FB", "FC", "FI", "FLW", "FS", "FX", "G4C", "G4CI", "G4D", "G4EYE", "G4IR", "G4K", "G4L", "G4N", "G4PC", "G4PN", "G4RGB", "G4S", "G4T", "GA", "GAR", "GARMS", "GAok", "GC", "GCOL", "GF", "GIFT", "GIM", "GKEYS", "GL", "GLIST", "GOD", "GRID", "GU", "HEADS", "HND", "IDX", "IM", "M2", "MAN", "MARM", "MIM", "MM", "MOUTH", "NAV", "NB", "NEWSTART", "NP", "NS", "NW", "OFFX", "P0", "P2", "PAS", "PH0", "PIMG", "PLD", "PN", "PNAME", "PS", "PSP", "PSPEC", "PT", "PTN", "RB", "ROOTS", "SCALE", "SEH", "SH", "SK", "SN", "SP", "SPD", "SPI", "SPL", "SPR", "SPV", "SPX", "STAT_KEYS", "STG", "TAU", "UI", "UL", "VOL", "W2", "WP", "WSP", "WSPI", "_ac", "_bd", "_bd0", "_bg", "_bm", "_d", "_dg", "_draw", "_du", "_gh", "_gu", "_h", "_orig", "_rd", "_rv", "_sr", "_sr0", "_u", "_u0", "_ub", "_ub0", "_uc", "a0", "a1", "abSel", "ac", "acc", "ad", "ag", "age", "aim", "aimA", "aimP", "al", "all", "amp", "amt", "an", "ang", "ap", "apc", "apc2", "ar", "arm", "arms", "at", "ax", "b2", "back", "bb", "bd", "before", "best", "bg", "bgc", "bgmCur", "bgmQEnd", "bgr", "bi", "big", "bk", "bl", "blade", "blink", "bm", "bo", "bolt", "bossN", "br", "bs", "bullet", "busy", "bw", "bx", "bx0", "by", "cap", "cardX", "cardXY", "cd", "cg", "chCost", "chPage", "chS", "chSpr", "charge", "chip", "ci", "cl", "claimed", "clamp", "clamp01", "clampN", "cnt", "co", "coin", "col", "cols", "cur", "curPage", "cv_", "cx", "cx0", "cy", "da", "dash", "ddx", "dead", "del", "dir", "disc", "dk", "dm", "dm2", "dmg", "dn", "done", "doneAll", "dot", "draw1", "drop", "ds", "dt", "dual", "dur", "dx", "dy", "dyM", "dying", "eIn", "ease", "eg", "el", "end", "ens", "eo", "eo3", "eoBack", "eqNames", "eqTab", "es", "ev", "ex", "ex0", "ext", "ey", "eyes", "f3", "fade", "fc", "fern", "fg", "fire", "fl", "fl2", "flake", "flame", "flushD", "fly", "fmt", "fn", "fp", "fr", "fs", "ft", "full", "fv", "fx", "g2", "gOx", "gg", "giftMsg", "gkRect", "gl", "glow", "go", "goal", "got", "gp", "gr", "grn", "gw", "gx", "half", "has", "hash", "have", "haz", "hb", "hd", "heart", "held", "hf", "hit", "hp", "hp0", "hpv", "hr", "hs", "hsl", "ht", "hu", "hue", "hv", "hx", "id", "idx", "im", "imp", "inA", "inAsf", "inv", "invS", "ir", "it", "ix", "key", "knock", "ks", "kx", "lab", "last", "lc", "leaf", "leg", "len", "lerp", "lf", "lg", "lim", "line", "list", "live", "low", "lw", "lx", "lz", "mf", "missile", "mn", "movable", "moving", "mv", "mx", "n0", "names", "near", "near2", "newRun", "nf", "nk", "nm", "normal", "now", "nowMs", "np", "nt", "nw", "nx", "off", "ok", "old", "on", "onBtn", "once", "order", "os", "oval", "ox", "oy", "p0", "p2", "page", "pages", "par", "pass", "path", "pd", "per", "ph", "planDesc", "planHp", "plus", "pn2", "poison2", "poly", "pool", "pop", "pos", "pp", "pr", "prev", "ps", "pt", "pts", "pu", "pulse", "pv", "px", "r0", "r1", "r2", "ra", "rarC", "rarCol", "rbw", "rd", "reach", "ready", "rel", "rem", "rerollLeft", "rg", "ring", "rn", "rnd", "rowRect", "rs", "rt", "run", "rw", "rx", "s0", "s2", "say", "sc", "seen", "seg", "selStage", "selW", "seq", "ses", "sg", "sh", "shSel", "shakeOn", "shape", "shopTabRect", "shown", "shroom", "shuf", "since", "skillOpen", "skillsUnlockedBy", "sl", "sp", "sp2", "span", "src", "st", "star", "start", "stat", "step", "stgClr", "sw", "sword", "sx", "sy", "t0", "t1", "ta", "tb", "tf", "tg", "tg0", "tgt", "th", "ti", "tier", "tierC", "tips", "tl", "toasts", "top", "tot", "touchMode", "tp", "tr", "trk", "ts", "tt", "tuft", "tw", "tx", "txt", "ty", "uu", "ux", "vessel", "vg", "vi", "vib", "vul", "vx", "want", "weaponShopRect", "wing", "wob", "wp", "wpPrice", "wr", "wt", "ww", "wx", "x0", "xa", "xh", "xs", "y0", "y1", "yt", "yy", "zy"];
const SB=window.__secretBoss||{};
const G=SB.guard={reg:0,snap:0,lost:0,fixed:0,err:0,last:''};
const main=()=>document.getElementById('c');
const REG=new Map();          // canvas -> {b:Blob|null, t:登録時刻, n:控えを試した回数}
const SKIP=new WeakSet();
const sc=document.createElement.call(document,'canvas');sc.width=sc.height=32;
const sx=sc.getContext('2d',{willReadFrequently:true});
const safe=(w,f)=>{try{return f()}catch(e){G.err++;G.last=w+': '+(e&&e.message||e)}};
function reg(c){
 if(!(c instanceof HTMLCanvasElement)||REG.has(c)||SKIP.has(c)||c===main())return;
 if(c.width<2||c.height<2)return;
 REG.set(c,{b:null,t:performance.now(),n:0});G.reg=REG.size}
// ---- 中身が空かどうか（絵がどこかに1ピクセルでもあれば false）----
function isBlank(c){
 return safe('blank',()=>{
  if(c.width*c.height<=40000){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i])return false;return true}
  sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='copy';sx.imageSmoothingEnabled=true;sx.drawImage(c,0,0,32,32);
  const d=sx.getImageData(0,0,32,32).data;for(let i=3;i<d.length;i+=4)if(d[i])return false;return true})===true}
// ---- 見張り用：不透明に塗ったカナリア（これが透明になったら、キャンバスが空にされた合図）----
const cn=document.createElement.call(document,'canvas');cn.width=cn.height=16;SKIP.add(cn);
const paintCn=()=>safe('cn',()=>{const x=cn.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(0,0,16,16)});
paintCn();
const alphaAt=(c,px,py)=>safe('alpha',()=>c.getContext('2d').getImageData(px,py,1,1).data[3]);
// ---- 登録：作られるキャンバスを拾う／名前から既存のものを探す ----
{const _ce=document.createElement;document.createElement=function(t){const e=_ce.apply(this,arguments);try{if(typeof t==='string'&&t.toLowerCase()==='canvas')reg(e)}catch(_){}return e}}
// 名前からは見つからないキャンバス（関数の中にしまわれたもの）も、描画に使われた時点で拾う
{const P=CanvasRenderingContext2D.prototype,_di=P.drawImage;
 P.drawImage=function(s){if(s!==undefined&&s.nodeName==='CANVAS'&&!REG.has(s)&&!SKIP.has(s))reg(s);return _di.apply(this,arguments)}}
const ev=(0,eval);
function walk(v,d,seen){
 if(!v||typeof v!=='object'||seen.has(v))return;
 if(v instanceof HTMLCanvasElement){reg(v);return}
 if(d>3||v instanceof Node||v instanceof Event)return;
 seen.add(v);
 let n=0;
 if(Array.isArray(v)){for(const x of v){if(++n>400)break;walk(x,d+1,seen)}return}
 const pr=Object.getPrototypeOf(v);if(pr!==Object.prototype&&pr!==null)return;
 for(const k in v){if(++n>400)break;let x;try{x=v[k]}catch(_){continue}walk(x,d+1,seen)}}
let GET=null;
function scan(){
 const seen=new WeakSet();
 if(!GET){GET=[];for(const n of NAMES){let f;try{f=ev('(function(){return '+n+'})')}catch(_){continue}try{f()}catch(_){continue}GET.push(f)}}   // 大域に無い名前は捨てる
 for(const f of GET){let v;try{v=f()}catch(_){continue}walk(v,0,seen)}
 try{if(typeof BLK!=='undefined')for(const b of BLK)SKIP.add(b.c),REG.delete(b.c)}catch(_){}
 G.reg=REG.size}
// ---- 控えを取る（少しずつ、描画をじゃましないように）----
function snapSome(){
 const now=performance.now();let k=0;
 for(const [c,i] of REG){
  if(i.b||now-i.t<1200||i.n>=6||(i.n>0&&now-i.t<i.n*4000))continue;
  if(k++>=3)break;
  i.n++;
  if(isBlank(c))continue;           // まだ何も描かれていない：あとでもう一度
  safe('snap',()=>c.toBlob(b=>{if(b){i.b=b;G.snap++}},'image/png'))}}
// ---- 戻す ----
let busy=0;
function restore(){
 if(busy)return;busy=1;G.lost++;
 paintCn();
 const jobs=[];
 for(const [c,i] of REG){if(!i.b)continue;if(!isBlank(c))continue;
  jobs.push(createImageBitmap(i.b).then(bm=>{const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.drawImage(bm,0,0,c.width,c.height);x.restore();bm.close&&bm.close();G.fixed++}).catch(e=>{G.err++;G.last='restore: '+(e&&e.message||e)}))}
 // 裏ボスの色付き画像は、元の画像から作り直せる（控えが間に合わなかったときの保険）
 safe('tt',()=>{if(SB.ttBlank&&SB.ttBlank())SB.resetTT&&SB.resetTT()});
 Promise.all(jobs).finally(()=>{busy=0})}
function check(){
 safe('check',()=>{
  let bad=alphaAt(cn,8,8)===0;
  if(!bad)for(const n of ['BG','BG2','BG8']){let c;try{c=ev(n)}catch(_){continue}if(c instanceof HTMLCanvasElement&&alphaAt(c,c.width>>1,c.height>>1)===0){bad=true;break}}
  if(!bad&&SB.ttBlank&&SB.ttBlank())bad=true;
  if(bad)restore()})}
SB.guardRestore=restore;SB.guardScan=scan;
SB.guardHas=c=>REG.has(c);SB.guardDump=()=>[...REG].filter(([c,i])=>!i.b).map(([c,i])=>c.width+'x'+c.height+(isBlank(c)?' blank':' DRAWN')+' n'+i.n);
addEventListener('load',()=>{setTimeout(()=>{safe('scan',scan);setInterval(()=>safe('scan',scan),5000);setInterval(()=>safe('snap',snapSome),700);setInterval(check,1000)},1500)});
// 画面を見ていなかった（別タブなど）あとにもどったとき、すぐ確かめる
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(check,300)});
}).call(this);
