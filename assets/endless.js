// ============================================================
//  エンドレスモード
//  ・ステージ選択に「∞ ENDLESS」が加わる。やられるまで続く
//  ・時間がたつほど敵が強くなる（体力・攻撃力・速さ・数・出現する敵の種類）
//  ・一定時間ごとに、既存のボスの中からランダムでボスが出現（同じボスが続かないよう袋から引く）
//  ・ボスを倒すと体力が回復し、スキルを1つ選べる。ボスの体力は倒すたびに増える
//  ・やられると、生き残った時間とボス撃破数に応じて報酬がもらえる（ベスト記録も保存）
//  ・数値は、下の CFG.endless にまとめてあります（時間の単位は秒。m = 経過した分）
// ============================================================
CFG.endless={
 boss:{
  first:75,                          // 最初のボスが出る秒数
  interval:90,                       // ボスを倒してから、次のボスが出るまでの秒数
  clearAfter:3,                      // ボス出現の合図から、残っている敵を一掃するまでの秒数
  hp:{start:.6,perBoss:.3,perMin:.04}, // ボスの体力倍率 = start + perBoss×撃破数 + perMin×経過分（ステージ攻略時のボスの体力に掛かる）
  reward:{heal:.5,levels:1}          // ボスを倒したとき：体力の回復割合／もらえるスキル選択の回数
 },
 scale:{                             // 敵の強さ（m = 経過した分）
  hp:[1,.45,.035],                   // 敵の体力倍率 = a + b×m + c×m²（もともとある「時間で体力が増える」効果にさらに掛かる）
  dmg:{base:1,perMin:.07,max:2.2},   // 受けるダメージの倍率
  spd:{base:1,perMin:.04,max:1.5},   // 敵の移動・行動の速さ
  spawn:{base:1,perMin:.09,max:2.6}, // 出現の頻度
  cap:{base:30,perMin:4,max:70},     // 画面に同時にいられる敵の数
  minsp:{base:.42,perMin:.03,min:.14}, // 出現間隔の下限（秒）
  xp:{base:1,perMin:.08,max:2.2}     // 倒したときのスキルポイントの倍率（敵が硬くなる分を補う）
 },
 formation:{first:20,base:15,perMin:1.2,min:6},   // 隊列で攻めてくる敵：最初／間隔の基本／1分ごとの短縮／下限（秒）
 special:{first:35,base:12,perMin:.9,min:4.5,     // 特殊な敵：最初／間隔の基本／1分ごとの短縮／下限（秒）
  unlock:{plate:40,angel:55,frog:70,kino:85,zig:105,golem:140,mukade:170}},   // 各敵が出始める秒数
 reward:{coinMin:15,gemMin:30,coinBoss:40,gemBoss:80,ptBoss:40}   // やられたときの報酬：1分あたり／ボス1体あたり（開発ポイントは種類がランダム）
};
(function(){
const EN=CFG.endless;
const BOSSES=[
 {k:'hand',n:'巨大な手'},{k:'worm',n:'ワーム'},{k:'abyss',n:'深淵の異形'},{k:'snail',n:'カタツムリ'},
 {k:'plan',n:'プラナリア'},{k:'nuc',n:'ミサイルゆうくん'},{k:'spider',n:'原子炉蜘蛛'},{k:'mantis',n:'カマキリ'}];
const IDX=CFG.stages.length;
CFG.stages.push({n:'エンドレス',no:'∞',bk:'hand',boss:999999,hpm:1,dmm:1,spdm:1,xpm:1,spm:1,late:1,minsp:.42,cap:30,
 desc:['時間とともに敵は強くなり、約90秒ごとに','ランダムなボスが出現。どこまで耐えられる？'],
 rw:{coin:'成績で変動',gem:'成績で変動',pt:{atk:'成績で変動'}}});
const STG=CFG.stages;

// ---- ボスの体力（元の値を覚えておき、ボスが出る前に倍率を掛ける。他のステージに入るときは元に戻す） ----
const B0={hand:CFG.boss.hand.hp,worm:CFG.boss.worm.hp,abyss:CFG.boss.abyss.hp,snail:CFG.boss.snail.hp,shell:CFG.boss.snail.shell,
 plan:CFG.boss.plan.hp,nuc:CFG.boss.nuc.hp,spider:CFG.boss.spider.hp,mantis:(typeof MAN!=='undefined')?MAN.hp:0};
function setBossHp(m){
 const r=v=>Math.max(1,Math.round(v*m));
 CFG.boss.hand.hp=r(B0.hand);CFG.boss.worm.hp=r(B0.worm);CFG.boss.abyss.hp=r(B0.abyss);
 CFG.boss.snail.hp=r(B0.snail);CFG.boss.snail.shell=r(B0.shell);CFG.boss.plan.hp=r(B0.plan);
 CFG.boss.nuc.hp=r(B0.nuc);CFG.boss.spider.hp=r(B0.spider);if(B0.mantis)MAN.hp=r(B0.mantis)}

const fmt=t=>{t=Math.max(0,Math.floor(t));return String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};

// ---- 敵を強くする（毎フレーム、時間に応じて倍率を更新。敵の体力は出現した瞬間の倍率で決まる） ----
function scale(){
 const m=S.t/60,D=EN.scale;
 S.hpm=D.hp[0]+D.hp[1]*m+D.hp[2]*m*m;
 S.dmm=Math.min(D.dmg.max,D.dmg.base+D.dmg.perMin*m);
 S.spdm=Math.min(D.spd.max,D.spd.base+D.spd.perMin*m);
 S.spm=Math.min(D.spawn.max,D.spawn.base+D.spawn.perMin*m);
 S.cap=Math.min(D.cap.max,Math.round(D.cap.base+D.cap.perMin*m));
 S.minsp=Math.max(D.minsp.min,D.minsp.base-D.minsp.perMin*m);
 S.xpm=Math.min(D.xp.max,D.xp.base+D.xp.perMin*m);
 S.late=1}

// ---- 次のボスを決める（8体を一巡するまで同じボスは出ない） ----
function nextBoss(){
 const e=S.en;
 if(!e.bag.length){e.bag=shuf(BOSSES);if(e.last&&e.bag[e.bag.length-1].k===e.last.k)e.bag.unshift(e.bag.pop())}
 e.next=e.bag.pop();STG[IDX].bk=e.next.k}

// ---- 特殊な敵を出す ----
function special(){
 const t=S.t,U=EN.special.unlock,cn=k=>E.filter(x=>x.k===k).length,yy=()=>60+Math.random()*(H-120),pool=[];
 if(t>U.plate&&cn('plate')<3)pool.push('plate');
 if(t>U.angel&&cn('angel')<2)pool.push('angel');
 if(t>U.frog)pool.push('frog');
 if(t>U.kino&&cn('kino')<3)pool.push('kino');
 if(t>U.zig)pool.push('zig');
 if(t>U.golem&&cn('golem')<3)pool.push('golem');
 if(t>U.mukade&&cn('mukade')<3)pool.push('mukade');
 if(!pool.length||E.length>=S.cap+6)return;
 const k=pool[Math.random()*pool.length|0];
 if(k==='frog')for(let i=0;i<(t>150?3:2);i++){sp('frog',yy());E[E.length-1].x+=i*70}
 else if(k==='zig'){const zy=150+Math.random()*(H-300),za=150+Math.random()*60,zf=4+Math.random()*2.5;
  for(let i=0;i<(t>200?5:4);i++){sp('zig',zy);const z=E[E.length-1];z.x+=i*48;z.ph=i*.55;z.za=za;z.zf=zf}}
 else if(k==='mukade'){for(let i=0;i<(t>240?2:1);i++){sp('mukade',yy());E[E.length-1].t=-i*.6}}
 else sp(k,yy())}

// ---- 毎フレームの処理（本体の update の前） ----
function pre(dt){
 const e=S.en,m=S.t/60;
 scale();
 if(!S.bossOn&&S.bk>0)S.bk=Math.max(0,S.bk-dt*.5);
 if(S.bossOn)return;
 {const b=EN.boss.hp;setBossHp(b.start+b.perBoss*e.kills+b.perMin*m)}
 if(S.t<S.bt){
  e.fT-=dt;e.sT-=dt;
  if(e.fT<=0){const F=EN.formation;e.fT=Math.max(F.min,F.base-F.perMin*m);if(E.length<S.cap-9)formation()}
  if(e.sT<=0){const P2=EN.special;e.sT=Math.max(P2.min,P2.base-P2.perMin*m);special()}
 }else{
  if(!e.warned){e.warned=1;e.dueT=S.t;S.bt1='WARNING';S.bt2='ボスが接近している…';S.ban=2.4;se('bc',.5)}
  else if(S.t-e.dueT>EN.boss.clearAfter&&E.length){
   for(const x of E)burst(x.x,x.y,10,'#f66',220,.4,4);
   se('exp',.4,0);E=[];EB=[];S.shake=Math.max(S.shake,.2)}
 }}

// ---- 本体の update の後：ボスが出た瞬間に名前を出す ----
function post(){
 const e=S.en;
 if(S.bossOn&&S.boss&&e.curBoss!==S.boss){
  e.curBoss=S.boss;e.cur=e.next;e.warned=0;
  S.bt1='BOSS';S.bt2=e.cur.n+' 出現！';S.ban=2.6}}

// ---- ボスを倒したとき（本体の「ステージクリア」にはせず、続きを遊べるようにする） ----
function finishBoss(){
 const e=S.en,R=EN.boss.reward;
 e.kills++;e.last=e.cur;
 S.boss=null;S.bossOn=false;S.bd=0;S.state='play';S.wf=.8;S.shake=0;
 EB=[];E=[];
 heal(P.max*R.heal);se('heal',.7);
 S.xp+=S.need*R.levels;
 S.bt=S.t+EN.boss.interval;e.warned=0;e.curBoss=null;e.fT=EN.formation.first;e.sT=EN.special.first;
 nextBoss();
 S.bt1='BOSS DEFEATED';S.bt2='ボス撃破！（'+e.kills+'体目）';S.ban=2.4}

// ---- やられたとき：報酬とベスト記録（1回だけ） ----
function finishRun(){
 const e=S.en;if(e.done)return;e.done=1;
 const t=S.t,k=e.kills,R=EN.reward,pt={};
 const coin=Math.round(t/60*R.coinMin+k*R.coinBoss),gem=Math.round(t/60*R.gemMin+k*R.gemBoss);
 for(let i=0;i<k;i++){const ty=['atk','def','mob'][Math.random()*3|0];pt[ty]=(pt[ty]||0)+R.ptBoss}
 VOL.coin+=coin;VOL.gem+=gem;for(const q in pt)VOL.pt[q]+=pt[q];
 e.rw={coin,gem,pt};e.rec=t>(VOL.endT||0);
 if(e.rec){VOL.endT=Math.floor(t);VOL.endB=k}
 saveSet()}

// ---- 画面表示 ----
function drawHud(){
 if(S.state!=='play'&&S.state!=='bossdie')return;
 const e=S.en,x=W-236,y=8,w=224,h=72;
 rr(x,y,w,h,8);g.fillStyle='rgba(8,12,26,.95)';g.fill();g.strokeStyle='rgba(102,204,255,.7)';g.lineWidth=1.5;g.stroke();g.lineWidth=1;
 txt('∞ ENDLESS',x+10,y+20,15,'left','#6cf');txt(fmt(S.t),x+w-10,y+20,16,'right','#fff');
 txt('ボス撃破 '+e.kills+'　敵の強さ ×'+(S.hpm*(1+S.t/CFG.enemyCommon.hpGrowthSec)).toFixed(1),x+10,y+42,13,'left','#cde');
 if(S.bossOn||S.state==='bossdie')txt('BOSS：'+(e.cur?e.cur.n:''),x+10,y+62,14,'left','#f88');
 else if(S.t>=S.bt)txt('ボス接近中…',x+10,y+62,14,'left',(S.t*6|0)%2?'#f44':'#fc6');
 else txt('次のボスまで '+Math.ceil(S.bt-S.t)+'秒',x+10,y+62,14,'left','#fc6')}
function drawOver(){
 const e=S.en,rw=e.rw;if(!rw)return;
 txt('ENDLESS　生存 '+fmt(S.t)+'　ボス撃破 '+e.kills+'体',W/2,346,22,'center','#fff');
 txt(e.rec?'★ 新記録！':'ベスト記録 '+fmt(VOL.endT||0)+'（ボス '+(VOL.endB||0)+'体）',W/2,374,18,'center',e.rec?'#ff6':'#9ab');
 txt('コイン +'+rw.coin+'　ガチャ石 +'+rw.gem,W/2,408,22,'center','#fc4');
 const ps=Object.keys(rw.pt).map(q=>PTN[q].replace('開発ポイント','Pt')+' +'+rw.pt[q]).join('　');
 if(ps)txt(ps,W/2,438,18,'center','#8df')}
function drawStageInfo(){
 g.fillStyle='#141c32';g.fillRect(78,319,358,20);
 txt('ベスト記録：'+(VOL.endT?fmt(VOL.endT)+'　ボス撃破 '+(VOL.endB||0)+'体':'なし'),80,332,14,'left','#9ab')}

// ---- 既存の処理へのつなぎ込み ----
{const _sr=startRun;startRun=function(){
 setBossHp(1);_sr();
 if(S.stg===IDX){
  S.en={kills:0,bag:[],last:null,next:null,cur:null,curBoss:null,warned:0,dueT:0,fT:EN.formation.first,sT:EN.special.first,done:0,rw:null,rec:false};
  nextBoss();S.bt=EN.boss.first;scale()}}}
{const _u=update;update=function(dt){
 const on=S.stg===IDX&&S.en&&S.state==='play';
 if(on)pre(dt);
 const r=_u.call(this,dt);
 if(on)post();
 return r}}
{const _bd=bossDie;bossDie=function(dt){
 if(S.stg===IDX&&S.en&&S.boss){const b=S.boss,lim=b.snail?3.4:b.god?4.4:2.4;
  if(S.bd+dt>lim){finishBoss();return}}
 return _bd.call(this,dt)}}
{const _ub=uiBtns;uiBtns=function(){
 const r=_ub();
 if(S.state==='stage'){
  const bs=r.filter(b=>b.t&&String(b.t).startsWith('STAGE ')),n=bs.length+1,step=Math.floor(944/n),w=step-4;
  bs.forEach((b,i)=>{b.x=8+i*step;b.w=w});
  r.push({x:8+bs.length*step,y:56,w,h:36,t:'∞ ENDLESS',fn:()=>{selStage=IDX},sel:selStage===IDX});
  for(const b of r)if(b.y===56&&b.h===36){let f=12;g.font=f+'px Lubri,sans-serif';while(f>8){g.font=f+'px Lubri,sans-serif';if(g.measureText(b.t).width<=w-8)break;f--}b.fs=f}}
 return r}}
{const _d=draw;draw=function(){
 _d.apply(this,arguments);
 try{
  if(S.state==='stage'&&selStage===IDX)drawStageInfo();
  else if(S.stg===IDX&&S.en){
   if(S.state==='over'){finishRun();drawOver()}
   else drawHud()}
 }catch(err){console.error(err)}}}
})();
