// ============================================================
//  ステージ6「緑化研究棟」― レーザーを撃つ敵／ボス「多頭花（たとうか）」
//  ・見た目はステージ4・5と同じ、草の生い茂った研究所
//  ・新しい敵「レーザー頭」：近づいて止まり、赤い予告線のあとに一直線のレーザーを撃つ
//  ・ボス「多頭花」：花の色が「次の技」の合図
//        緑＝地面から蔓／紫＝蔓を伸ばす／青＝回転する十字レーザーを設置／赤＝弾幕
//    体力が半分を切ると第二形態（技が増え・速く・濃くなる）
//    体力が0になって壊れる瞬間、「ゲロビーム」を1発撃つ（当たると最大体力の50%を削る。ダッシュで避けられる）
//  ・数値は下の FLW にまとめてあります
//  ・画像：assets/s6_flower.png（花）／s6_lsr.png（レーザー頭）／s6_pod.png（十字レーザーの発射台）／s6_arm.png・s6_curl.png・s6_vine.png（蔓）
//  ※ このファイルは endless.js より前（stage10.js の次）に読み込むこと（ステージの番号が決まるため）
// ============================================================
(function(){
const FLW={
 // ---------- ボス ----------
 hp:3600,                          // 多頭花の体力
 x:W-172,y:H/2-6,r:170,contact:125, // 位置（中心）／弾が当たる半径／体が触れて痛い半径
 scale:.84,                        // 花の画像の大きさ（1で元の大きさ）
 arrive:130,                       // 登場するときの速さ(px/秒)
 rest:[2.5,1.55],                  // 技と技のあいだの秒数（第一／第二形態）。この間、花の色が次の技を教える
 trans:2.4,                        // 第二形態に変わる演出の秒数（この間は無敵）
 // ---------- 技のダメージ（ステージの被ダメ倍率が掛かる）----------
 dm:{ground:30,reach:32,cross:22,barrage:13,lsr:24},
 // ---------- 技の色（R,G,B）。花の色と、HUDの凡例に使う ----------
 col:{ground:'90,255,90',reach:'205,105,255',cross:'70,215,255',barrage:'255,75,75'},
 nm:{ground:'地面から蔓',reach:'蔓を伸ばす',cross:'十字レーザー',barrage:'弾幕'},
 // ---------- 緑：地面から蔓 ----------
 ground:{
  waves:[[[0,4],[1.25,4]],[[0,5],[.9,5],[1.8,5]]],   // 第一／第二形態：[何秒後に, 何本]。最初の1本はプレイヤーの足元
  tel:[.95,.8],                    // 予告の秒数（第一／第二形態）
  hold:.75,rise:125,hit:24         // 生えている秒数／蔓の高さ／当たり半幅
 },
 // ---------- 紫：蔓を伸ばす ----------
 reach:{
  n:[3,5],                         // 1回に伸ばす本数（第一／第二形態）
  volleys:[1,2],gap:1.45,          // 何回続けて伸ばすか／次までの秒数
  tel:[.95,.8],ext:.34,hold:.4,ret:.4,    // 予告／伸びる／止まる／戻る秒数
  len:900,spread:.4,stag:.12,hit:15       // 長さ／本ごとの角度差(rad)／発射の時間差／当たり半幅
 },
 // ---------- 青：回転する十字レーザー（壊せる発射台）----------
 cross:{
  n:[2,3],max:5,                   // 1回に置く数（第一／第二形態）／同時に置ける上限
  fly:.6,tel:1.0,life:[8,10],      // 飛んでいく秒数／起動までの秒数（予告）／起動してからの秒数
  rot:[.8,1.15],hp:90,beam:9,len:1400      // 回る速さ(rad/秒)／発射台の体力／当たり半幅／長さ
 },
 // ---------- 赤：弾幕 ----------
 barrage:{
  spiral:{dur:[3.4,4.2],every:[.075,.06],arms:[3,4],spd:175,turn:2.3},   // 渦巻き
  ring:{dur:[3.3,3.9],every:[.62,.52],n:[22,30],spd:150},                // 全方位リング（第二形態は狙い撃ちも混ざる）
  fan:{dur:[3.2,3.8],every:[.42,.34],n:[7,9],spread:.17,spd:260}         // 狙い撃ちの扇
 },
 // ---------- ゲロビーム（倒した瞬間に1発）----------
 gero:{
  bloat:1.7,                       // 膨らんで溜める秒数（この間に予告の帯が出る）
  aim:1.0,lock:.45,                // 予告の帯が出ている秒数／発射の何秒前に狙いを固定するか
  fire:1.15,half:80,               // 照射の秒数／ビームの当たり半幅
  rate:.5,                         // 当たったときに削る割合（最大体力の50%）
  spare:false,                     // true にすると、このビームでは死なない（体力1で耐える）
  track:1.7                        // 狙いが追いかける旋回速度(rad/秒)
 },
 // ---------- レーザーを撃つ敵「レーザー頭」----------
 lsr:{
  from:8,max:3,more:60,            // 出始める秒数／同時に出る最大数／この秒数を過ぎると最大数まで（それまでは最大数-1）
  inSpd:150,rest:1.2,              // 入ってくる速さ／撃つ前に漂う秒数
  tel:1.0,track:.65,fire:.5,shots:3,   // 予告の秒数／そのうち狙いを追う秒数／照射秒／撃つ回数（撃ち終えると去る）
  half:13,oy:20,outSpd:180         // 当たり半幅／顔の高さ（体の中心から上）／去るときの速さ
 }
};
// ---------- ステージの登録 ----------
const FI=CFG.stages.length;
CFG.stages.push({n:'緑化研究棟',no:6,bk:'flower',boss:110,hpm:1.9,dmm:1.22,spdm:1.17,xpm:.69,spm:1.47,late:1.33,minsp:.275,cap:46,
 desc:['草に呑まれた研究棟。110秒を耐え抜くとボスが','現れる。レーザーを撃つ敵と、花の色に注意。'],
 rw:{coin:100,gem:280,pt:{mob:180}}});
while(VOL.clrs.length<=FI)VOL.clrs.push(0);
// ---------- 敵の登録 ----------
T.lsr={hp:16,r:26,c:'#8d5',pt:7,sp:0};          // sp:0 …… 動きはこのファイルで決める
T.pod={hp:FLW.cross.hp,r:24,c:'rgba(0,0,0,0)',pt:2,sp:0};   // c が透明 …… 絵はこのファイルで描く
DS.lsr=76;
// ---------- 画像 ----------
const IM={};let PS=null;
['flower','lsr','pod','arm','curl','vine'].forEach(k=>{const im=new Image();im.onload=()=>{IM[k]=im;
 if(k==='lsr')SP.lsr=mkSpr(im);
 if(k==='pod')PS=mkSpr(im);
 if(k==='flower'){FC.width=im.width;FC.height=im.height}};im.src='assets/s6_'+k+'.png'});
const FC=document.createElement('canvas');       // 花を描く作業用の板（揺らす・色を付けるのに使う）
let FS=null;                                      // この出撃での状態（出現タイマーなど）
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const ease=u=>1-(1-u)*(1-u);

// ============================================================
//  敵の出現（ステージ5と同じ顔ぶれ＋レーザー頭）
// ============================================================
function spawnTick(dt){
 if(S.bossOn||S.t>=S.bt||S.ch===1)return;
 FS.sp-=dt;if(FS.sp>0||E.length>=S.cap)return;
 const SN=CFG.spawn,U=SN.unlock,U5=SN.unlock5,L=FLW.lsr,cn=k=>E.filter(e=>e.k===k).length;
 FS.sp=Math.max(S.minsp,(SN.base-S.t/SN.decaySec)*(S.t>SN.midAfter?SN.midMul:1)/(S.t>SN.lateAfter?(S.late||1):1)/(S.spm||1));
 const ks=['drone','drone'];
 if(S.t>U.wave)ks.push('wave');
 if(S.t>U.heavy)ks.push('heavy');
 if(S.t>U.dash)ks.push('dash');
 if(S.t>U.tank&&cn('tank')<2)ks.push('tank');
 if(S.t>U5.frog)ks.push('frog','frog');if(S.t>U5.frog2)ks.push('frog');
 if(S.t>U5.plate&&cn('plate')<2)ks.push('plate');
 if(S.t>U5.kino&&cn('kino')<3)ks.push('kino');
 if(S.t>U5.mukade&&cn('mukade')<(S.t>U5.mukade3?3:2))ks.push('mukade');
 if(S.t>L.from&&cn('lsr')<(S.t>L.more?L.max:L.max-1))ks.push('lsr','lsr','lsr');
 const k=ks[Math.random()*ks.length|0],y=60+Math.random()*(H-120);
 if((k==='drone'||k==='wave')&&Math.random()<.6)formation();
 else if(k==='drone')for(let i=0;i<(S.t>50?6:5)+2;i++){sp(k,y);E[E.length-1].x+=i*50}
 else if(k==='wave')for(let i=0;i<(S.t>50?5:4);i++){sp(k,y);const e=E[E.length-1];e.x+=i*45;e.t=-i*.41}
 else if(k==='dash')for(let i=0;i<(S.t>50?4:3);i++)sp(k,60+Math.random()*(H-120));
 else if(k==='frog')for(let i=0;i<(S.t>40?2:1);i++){sp(k,60+Math.random()*(H-120));E[E.length-1].x+=i*70}
 else if(k==='mukade'){for(let i=0;i<(S.t>U5.mukade3?2:1);i++){sp(k,60+Math.random()*(H-120));E[E.length-1].t=-i*.6}}
 else sp(k,y)}

// ============================================================
//  敵「レーザー頭」：入ってくる → 漂う → 狙う（赤い線）→ 撃つ → …3回撃つと去る
// ============================================================
function lsrTick(e,dt){
 const C=FLW.lsr;let L=e.ls;if(!L)L=e.ls={st:'in',t:0,tx:W-120-Math.random()*260,n:0};
 e.cd=99;   // 本体の「弾を撃つ」動きを止める
 const d=dt*((e.frz>0||e.stn>0)?0:e.slow>0?.55:1);L.t+=d;
 const ty=clamp(P.y,60,H-60);
 if(L.st==='in'){e.x-=C.inSpd*d;e.y+=(ty-e.y)*Math.min(1,1.5*d);if(e.x<=L.tx){L.st='rest';L.t=0}}
 else if(L.st==='rest'){e.y+=(ty-e.y)*Math.min(1,1.8*d);if(L.t>=C.rest){L.st='aim';L.t=0;se('bc',.25,150)}}
 else if(L.st==='aim'){if(L.t<C.track)e.y+=(ty-e.y)*Math.min(1,6*d);if(L.t>=C.tel){L.st='fire';L.t=0;L.hit=0;se('bf',.35,100);S.shake=Math.max(S.shake,.08)}}
 else if(L.st==='fire'){
  if(!L.hit&&S.state==='play'){const oy=e.y-C.oy;if(P.x<e.x&&Math.abs(P.y-oy)<C.half+P.r*.6){L.hit=1;hurt(FLW.dm.lsr)}}
  if(L.t>=C.fire){L.n++;L.st=L.n>=C.shots?'leave':'rest';L.t=0}}
 else{e.y+=(e.y<H/2?-1:1)*C.outSpd*d;e.x-=20*d}}

// ============================================================
//  十字レーザーの発射台「ポッド」（壊せる）
// ============================================================
function podTick(e,dt){
 const pd=e.pd,C=FLW.cross;if(!pd)return;e.cd=99;pd.t+=dt;
 if(pd.t<C.fly){const u=Math.max(0,pd.t)/C.fly;e.x=pd.sx+(pd.tx-pd.sx)*u;e.y=pd.sy+(pd.ty-pd.sy)*u-90*Math.sin(Math.PI*u);e.ik=1}
 else{e.x=pd.tx;e.y=pd.ty;e.ik=pd.t<C.fly+C.tel?1:0}
 pd.on=pd.t>=C.fly+C.tel;
 if(pd.on){pd.a+=pd.w*dt;
  if(S.state==='play')for(let k=0;k<4;k++){const an=pd.a+k*Math.PI/2,dx=Math.cos(an),dy=Math.sin(an),rx=P.x-e.x,ry=P.y-e.y;
   if(rx*dx+ry*dy>0&&Math.abs(rx*dy-ry*dx)<C.beam+P.r*.55){hurt(FLW.dm.cross);break}}
  if(pd.t>=C.fly+C.tel+pd.life){burst(e.x,e.y,16,'#7df',220,.5,5);e.x=-999;e.hp=0}}}
function clearPods(){for(const e of E)if(e.k==='pod'&&e.x>-900){burst(e.x,e.y,14,'#7df',200,.5,5);e.x=-999}}

// ============================================================
//  ボス「多頭花」
// ============================================================
const HEADS=[[-60,-150],[75,-190],[-100,70],[10,-60]];     // 弾を出す頭の位置（花の中心から）
const MOUTH=[-62,128];                                      // ゲロを吐く口（いちばん手前の大きな顔）
const ROOTS=[[-100,50],[-72,112],[-112,-24],[-62,-92],[-124,86]];   // 蔓を伸ばす根もとの位置
function newFlower(){return{god:1,flw:1,revive:1,x:W+300,y:FLW.y,r:FLW.r,hp:FLW.hp,max:FLW.hp,t:0,f:0,ik:0,arr:0,p2:0,tr:0,
 cd:2.6,bag:[],next:null,last:null,act:null,vines:[],reach:[],gero:null,bn:0,seed:Math.random()*9}}
function pickNext(b){
 if(!b.bag.length){let a;do{a=shuf(['ground','reach','cross','barrage'])}while(b.last&&a[a.length-1]===b.last);b.bag=a}
 b.next=b.bag.pop()}
function restTime(b){return FLW.rest[b.p2?1:0]}

// ---- 第二形態へ ----
function startP2(b){b.p2=1;b.tr=FLW.trans;b.ik=1;b.act=null;b.vines=[];b.reach=[];EB=[];clearPods();
 S.shake=.7;S.wf=.5;S.bt1='第二形態';S.bt2='花が満開になった！';S.ban=2.6;se('bf',.6,100);
 burst(b.x,b.y,50,'#f6a',420,1,7);burst(b.x,b.y,30,'#ff9',320,.9,6);Z.push({x:b.x,y:b.y,r:280,t:.5,k:'b'});
 b.cd=restTime(b)+.6;b.bag=[];b.last=null;pickNext(b)}

// ---- 技を始める ----
function startAct(b){
 const k=b.next,p=b.p2?1:0;b.last=k;b.act={k,t:0};const A=b.act;
 if(k==='ground'){A.w=FLW.ground.waves[p].map(w=>({t:w[0],n:w[1],done:0}));A.end=0;se('exp',.25,100)}
 else if(k==='reach'){A.v=0;A.nv=FLW.reach.volleys[p];A.nt=0;se('bc',.4,150)}
 else if(k==='cross'){A.done=0}
 else if(k==='barrage'){const names=['spiral','ring','fan'],v=names[b.bn++%3];A.v=v;const C=FLW.barrage[v];A.dur=C.dur[p];A.sc=0;A.a=Math.random()*6.28;A.ph=0;A.rn=0}}

// 地面から蔓：場所を決めて予告を置く
function groundWave(b,n){const p=b.p2?1:0,C=FLW.ground,pts=[];
 pts.push({x:clamp(P.x+(P.mv&&P.lv?P.lv.x*50:0),40,W-40),y:clamp(P.y+(P.mv&&P.lv?P.lv.y*40:0)+10,70,H-50)});
 for(let i=1;i<n;i++){let q,tr=0;do{const a=Math.random()*6.28,d=rnd(70,300);q={x:clamp(P.x+Math.cos(a)*d,40,W-40),y:clamp(P.y+Math.sin(a)*d*.8,70,H-50)};tr++}
  while(tr<12&&pts.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<78));pts.push(q)}
 pts.forEach((q,i)=>b.vines.push({x:q.x,y:q.y,t:-i*.07,tel:C.tel[p],ph:Math.random()*6,fx:0}));se('bc',.3,200)}

// 蔓を伸ばす：根もとから、プレイヤーの方へ
function reachVolley(b){const p=b.p2?1:0,C=FLW.reach,n=C.n[p];
 for(let i=0;i<n;i++){const r=ROOTS[i%ROOTS.length];b.reach.push({ox:b.x+r[0],oy:b.y+r[1],a:0,off:(i-(n-1)/2)*C.spread*(i%2?1:.8),t:-i*C.stag,tel:C.tel[p],ph:Math.random()*6,lock:0,w:p?1:0})}
 se('bc',.3,200)}

// 十字レーザー：ポッドを飛ばす
function dropPods(b){const p=b.p2?1:0,C=FLW.cross;let have=E.filter(e=>e.k==='pod'&&e.x>-900).length;
 const n=Math.min(C.n[p],C.max-have);
 for(let i=0;i<n;i++){let x,y,tr=0;
  do{x=rnd(110,W-300);y=rnd(80,H-80);tr++}while(tr<20&&(Math.hypot(x-P.x,y-P.y)<170||E.some(e=>e.k==='pod'&&e.x>-900&&Math.hypot(e.x-x,e.y-y)<190)));
  const sx=b.x-70,sy=b.y+20;
  E.push({k:'pod',x:sx,y:sy,y0:sy,hp:C.hp,r:T.pod.r,t:0,ph:0,cd:99,f:0,slow:0,frz:0,burn:0,ik:1,
   pd:{t:-i*.18,sx,sy,tx:x,ty:y,a:Math.random()*6.28,w:(Math.random()<.5?-1:1)*C.rot[p]*rnd(.9,1.1),life:C.life[p],on:0}})}
 if(n>0)se('exp',.3,80)}

// 技の進行
function actTick(b,dt){const A=b.act,p=b.p2?1:0;A.t+=dt;
 if(A.k==='ground'){
  for(const w of A.w)if(!w.done&&A.t>=w.t){w.done=1;groundWave(b,w.n)}
  if(A.w.every(w=>w.done)&&b.vines.length===0)b.act=null}
 else if(A.k==='reach'){
  if(A.t>=A.v*FLW.reach.gap&&A.nt<A.nv){A.nt++;A.v++;reachVolley(b)}
  if(A.nt>=A.nv&&b.reach.length===0)b.act=null}
 else if(A.k==='cross'){
  if(!A.done&&A.t>.5){A.done=1;dropPods(b)}
  if(A.t>1.5)b.act=null}
 else if(A.k==='barrage'){barrageTick(b,dt)}
 if(!b.act){b.cd=restTime(b);pickNext(b)}}

function barrageTick(b,dt){const A=b.act,p=b.p2?1:0,C=FLW.barrage[A.v],dm=FLW.dm.barrage;A.sc-=dt;
 if(A.v==='spiral'){A.a+=dt*C.turn*(A.t>C.dur[p]*.5?-1:1);
  if(A.sc<=0){A.sc=C.every[p];const n=C.arms[p];
   for(let i=0;i<n;i++){const h=HEADS[(i+(A.rn|0))%HEADS.length];fireH(b.x+h[0],b.y+h[1],A.a+i*6.2832/n,C.spd,dm,(i*50+A.t*60)%360)}
   if(p)for(let i=0;i<2;i++){const h=HEADS[(i+2)%HEADS.length];fireH(b.x+h[0],b.y+h[1],-A.a*1.3+i*3.1416,C.spd*.85,dm,200+i*60)}
   A.rn+=.25}}
 else if(A.v==='ring'){
  if(A.sc<=0){A.sc=C.every[p];const n=C.n[p],o=(A.ph++%2)*Math.PI/n,mx=b.x-70,my=b.y+10;
   for(let i=0;i<n;i++)fireH(mx,my,o+i*6.2832/n,C.spd,dm,(A.ph*40+i*8)%360);
   if(p){const a=Math.atan2(P.y-my,P.x-mx);for(let i=-2;i<=2;i++)fireH(mx,my,a+i*.15,C.spd*1.8,dm,10)}
   se('shot',.2,100)}}
 else{
  if(A.sc<=0){A.sc=C.every[p];const n=C.n[p],h=HEADS[(A.ph++)%HEADS.length],ox=b.x+h[0],oy=b.y+h[1],a=Math.atan2(P.y-oy,P.x-ox);
   for(let i=0;i<n;i++)fireH(ox,oy,a+(i-(n-1)/2)*C.spread,C.spd,dm,(i*30)%360);
   if(p)for(let i=0;i<6;i++)fireH(b.x-60,b.y,Math.PI+rnd(-.9,.9),rnd(130,220),dm,120);
   se('shot',.2,100)}}
 if(A.t>=A.dur)b.act=null}

// ---- 蔓の更新（技とは別に、出ている間ずっと動く）----
function vineTick(b,dt){const Cg=FLW.ground,Cr=FLW.reach;
 for(const v of b.vines){v.t+=dt;
  const gr=.18,act0=v.tel+gr*.5,act1=v.tel+gr+Cg.hold,end=act1+.28;
  v.rise=v.t<v.tel?0:v.t<v.tel+gr?Cg.rise*ease((v.t-v.tel)/gr):v.t<act1?Cg.rise:Cg.rise*Math.max(0,1-(v.t-act1)/.28);
  if(v.t>=v.tel&&!v.fx){v.fx=1;burst(v.x,v.y,12,'#4a3',220,.5,5);burst(v.x,v.y,8,'#7b4a25',200,.4,4);se('hit',.25,60);S.shake=Math.max(S.shake,.07)}
  if(v.t>=act0&&v.t<act1&&S.state==='play'&&Math.abs(P.x-v.x)<Cg.hit+P.r*.5&&P.y>v.y-Math.max(20,v.rise)-6&&P.y<v.y+16)hurt(FLW.dm.ground);
  v.dead=v.t>=end}
 b.vines=b.vines.filter(v=>!v.dead);
 for(const r of b.reach){r.t+=dt;
  if(r.t<0)continue;
  const p=r.w;
  if(r.t<r.tel-.3)r.a=Math.atan2(P.y-r.oy,P.x-r.ox)+r.off;   // 予告のあいだはプレイヤーを追い、直前に固定する
  else{r.lock=1;if(p&&r.t>=r.tel&&r.t<r.tel+Cr.ext){const d=Math.atan2(P.y-r.oy,P.x-r.ox)+r.off-r.a;r.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,2.2*dt)}}   // 第二形態は伸びながら少し曲がる
  const t1=r.tel+Cr.ext,t2=t1+Cr.hold,t3=t2+Cr.ret;
  r.L=r.t<r.tel?0:r.t<t1?Cr.len*ease((r.t-r.tel)/Cr.ext):r.t<t2?Cr.len:Cr.len*Math.max(0,1-(r.t-t2)/Cr.ret);
  r.pts=null;
  if(r.L>8){const pts=reachPath(r);r.pts=pts;
   if(r.t>=r.tel&&r.t<t2&&S.state==='play')for(let i=2;i<pts.length;i++)if(Math.hypot(pts[i][0]-P.x,pts[i][1]-P.y)<Cr.hit+P.r*.6){hurt(FLW.dm.reach);break}}
  if(r.t>=r.tel&&!r.fx){r.fx=1;se('bf',.25,120);S.shake=Math.max(S.shake,.06)}
  r.dead=r.t>=t3}
 b.reach=b.reach.filter(r=>!r.dead)}
function reachPath(r){const n=22,pts=[],dx=Math.cos(r.a),dy=Math.sin(r.a),px=-dy,py=dx;
 for(let i=0;i<=n;i++){const u=i/n,l=r.L*u,w=Math.sin(u*8-(S.t+r.ph)*9)*14*u+(r.w?Math.sin(u*3+S.t*2)*26*u*u:0);pts.push([r.ox+dx*l+px*w,r.oy+dy*l+py*w])}
 return pts}

// ---- ゲロビーム（倒した瞬間）----
function startGero(b){b.p3=1;b.hp=1;b.ik=1;b.act=null;b.vines=[];b.reach=[];EB=[];BM=[];clearPods();
 b.gero={t:0,a:Math.PI,lock:0,fired:0,hit:0};b.gerot=0;S.shake=.5;se('bc',.8,100);burst(b.x,b.y,24,'#bd3',260,.7,6)}
function geroUpdate(b,dt){const G=b.gero,C=FLW.gero;G.t+=dt;
 const mx=b.x+MOUTH[0],my=b.y+MOUTH[1],tf=C.bloat,tw=tf-C.aim;
 if(!G.fired){
  const want=Math.atan2(P.y-my,P.x-mx);
  if(G.t<tf-C.lock){const d=Math.atan2(Math.sin(want-G.a),Math.cos(want-G.a)),m=C.track*dt;G.a+=clamp(d,-m,m)}
  if(G.t>=tf){G.fired=1;G.ft=0;S.wf=.7;S.shake=1;se('bf',.9,100);se('exp',.7,100);burst(mx,my,40,'#9c2',460,.9,8);burst(mx,my,24,'#e8e060',380,.8,6)}}
 else{G.ft+=dt;S.shake=Math.max(S.shake,.3);
  if(Math.random()<dt*40)burst(mx+Math.cos(G.a)*rnd(60,500),my+Math.sin(G.a)*rnd(60,500),2,'#9c2',160,.5,6);
  if(!G.hit&&S.state==='play'){const dx=Math.cos(G.a),dy=Math.sin(G.a),rx=P.x-mx,ry=P.y-my;
   if(rx*dx+ry*dy>-20&&Math.abs(rx*dy-ry*dx)<C.half+P.r*.6){G.hit=1;
    let n=P.max*C.rate/(P.arm*(S.dmm||1));
    if(C.spare)n=Math.min(n,Math.max(0,(P.hp-1)/(P.arm*(S.dmm||1))));
    hurt(n)}}
  if(G.ft>=C.fire){b.hp=0;b.ik=0;b.gero.done=1;b.gero=null;b.dying=1}}}

// ---- ボスの毎フレームの動き ----
function flowerUpdate(b,dt){
 b.t+=dt;b.f-=dt;
 if(!b.intro){b.intro=1;S.bt1='多頭花';S.bt2='花の色が次の技の合図！';S.ban=2.8}
 if(!b.arr){b.ik=1;b.x=Math.max(FLW.x,b.x-FLW.arrive*dt);if(b.x<=FLW.x){b.arr=1;b.ik=0;pickNext(b)}return}
 const p2=b.p2;
 b.y=FLW.y+Math.sin(b.t*(p2?1.15:.8))*(p2?32:20);
 b.x=FLW.x+(p2?Math.sin(b.t*.55)*22:0);
 if(S.state==='play'&&Math.hypot(b.x-P.x,b.y-P.y)<FLW.contact+P.r*.8)hurt(CFG.boss.contactDamage);
 if(b.gero){geroUpdate(b,dt);return}
 if(b.dying)return;
 if(!p2&&b.hp<b.max*CFG.boss.phase2Ratio)startP2(b);
 if(b.tr>0){b.tr-=dt;if(b.tr<=0)b.ik=0;return}
 vineTick(b,dt);
 if(b.act)actTick(b,dt);
 else{b.cd-=dt;if(b.cd<=0)startAct(b)}}

// ============================================================
//  描画
// ============================================================
// ---- 蔓：網目の入った腕の画像を、曲線に沿って貼る ----
function drawVine(pts,w0,w1){
 const n=pts.length;if(n<2)return;
 g.save();g.lineCap='round';g.lineJoin='round';
 g.strokeStyle='#17300f';g.lineWidth=w0+5;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();
 const vi=IM.vine;let acc=0;
 for(let i=1;i<n;i++){const a=pts[i-1],c=pts[i],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,u=i/(n-1),w=w0+(w1-w0)*u;
  if(vi){const sw=vi.width,sl=Math.min(sw*.2,18),sx=(acc*.8)%(sw-sl);g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(dy,dx));g.drawImage(vi,sx,0,sl,vi.height,-1,-w/2,l+2,w);g.restore()}
  else{g.strokeStyle='#cda';g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke()}
  acc+=l}
 g.strokeStyle='rgba(60,170,50,.42)';g.lineWidth=w0*.9;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();
 g.strokeStyle='rgba(215,255,170,.28)';g.lineWidth=2;g.beginPath();pts.forEach((q,i)=>{const o=-w0*.25;i?g.lineTo(q[0],q[1]+o):g.moveTo(q[0],q[1]+o)});g.stroke();
 g.restore()}

function drawGroundVines(b){
 for(const v of b.vines){if(v.t<0)continue;const C=FLW.ground;
  if(v.t<v.tel){const f=v.t/v.tel,bl=.5+.5*Math.sin(v.t*22);
   g.fillStyle='rgba(120,255,90,'+(.05+.1*f)+')';g.fillRect(v.x-C.hit,v.y-C.rise,C.hit*2,C.rise+8);
   g.fillStyle='rgba(18,40,10,.6)';g.beginPath();g.ellipse(v.x,v.y+4,34,12,0,0,7);g.fill();
   g.strokeStyle='rgba(140,255,100,'+(.35+.45*bl*f)+')';g.lineWidth=3;g.beginPath();g.ellipse(v.x,v.y+4,34*(1-.35*f),12*(1-.35*f),0,0,7);g.stroke();
   g.strokeStyle='rgba(60,150,40,.9)';g.lineWidth=3;for(let k=0;k<4;k++){const x=v.x-24+k*16,h=6+10*f+4*Math.sin(S.t*14+k);g.beginPath();g.moveTo(x,v.y+6);g.lineTo(x+Math.sin(S.t*9+k)*3,v.y+6-h);g.stroke()}
   g.lineWidth=1}
  else if(v.rise>1){const sw=Math.sin(S.t*5+v.ph)*7,pts=[];for(let i=0;i<=9;i++){const u=i/9;pts.push([v.x+sw*u*u+Math.sin(u*5+S.t*6+v.ph)*3,v.y-v.rise*u])}
   g.fillStyle='rgba(18,40,10,.55)';g.beginPath();g.ellipse(v.x,v.y+4,30,10,0,0,7);g.fill();
   drawVine(pts,24,15);
   const tp=pts[9],ar=IM.arm;if(ar){const w=52,h=w*ar.height/ar.width;g.save();g.translate(tp[0],tp[1]);g.rotate(Math.sin(S.t*7+v.ph)*.12);g.drawImage(ar,-w*.34,-h*.86,w,h);g.restore()}}}}

function drawReachVines(b){
 for(const r of b.reach){if(r.t<0)continue;
  if(r.t<r.tel){const f=r.t/r.tel,bl=.5+.5*Math.sin(r.t*20),x2=r.ox+Math.cos(r.a)*FLW.reach.len,y2=r.oy+Math.sin(r.a)*FLW.reach.len;
   g.strokeStyle='rgba(205,105,255,'+(.15+.4*f*bl+.15*(r.lock?1:0))+')';g.lineWidth=r.lock?4:2;g.setLineDash([12,9]);g.lineDashOffset=-S.t*50;g.beginPath();g.moveTo(r.ox,r.oy);g.lineTo(x2,y2);g.stroke();g.setLineDash([]);g.lineWidth=1;
   g.fillStyle='rgba(205,105,255,'+(.3+.4*bl)+')';g.beginPath();g.arc(r.ox,r.oy,8+6*f,0,7);g.fill()}
  else if(r.pts){drawVine(r.pts,22,12);const pts=r.pts,tp=pts[pts.length-1],pv=pts[pts.length-2],an=Math.atan2(tp[1]-pv[1],tp[0]-pv[0]),cu=IM.curl;
   if(cu){const w=58,h=w*cu.height/cu.width;g.save();g.translate(tp[0],tp[1]);g.rotate(an-Math.PI);g.drawImage(cu,-3,-h/2,w,h);g.restore()}}}}

// ---- 花の絵（揺らして、色を付ける）----
function renderFlower(b,tint,ta,wh,dying){
 const im=IM.flower;if(!im||!FC.width)return false;
 const c=FC.getContext('2d'),w=FC.width,h=FC.height,amp=(b.p2?9:5.5)*(dying?2:1);
 c.clearRect(0,0,w,h);
 for(let y=0;y<h;y+=4){const u=y/h,off=Math.sin(b.t*(dying?9:1.9)+y*.021+(b.p2?1.3:0))*amp*(1-u)*(1-u*.4);c.drawImage(im,0,y,w,4,off,y,w,4)}
 c.globalCompositeOperation='source-atop';
 if(ta>0){c.fillStyle='rgba('+tint+','+ta+')';c.fillRect(0,0,w,h)}
 if(wh>0){c.fillStyle='rgba(255,255,255,'+wh+')';c.fillRect(0,0,w,h)}
 c.globalCompositeOperation='source-over';return true}
function petals(b,col,a,n){
 g.save();g.translate(b.x-10,b.y+15);const R=b.p2?170:150;
 for(let i=0;i<n;i++){const an=i*6.2832/n+S.t*(b.p2?.35:.2);g.save();g.rotate(an);g.translate(R,0);
  const gr=g.createRadialGradient(0,0,4,0,0,66);gr.addColorStop(0,'rgba('+col+','+a+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;
  g.beginPath();g.ellipse(0,0,b.p2?78:66,b.p2?34:30,0,0,7);g.fill();g.restore()}
 g.restore()}
function drawFlower(b){
 const dying=S.state==='bossdie',p2=b.p2;
 let col='150,110,190',ta=0,pa=.0;
 // 次の技の色
 if(b.arr&&!dying&&!b.gero&&!b.tr){const k=b.act?b.act.k:b.next;if(k){col=FLW.col[k];const rt=restTime(b),f=b.act?1:1-clamp(b.cd/rt,0,1);ta=.18+.34*f+(b.act?.08:0)+.06*Math.sin(S.t*9);pa=.28+.4*f}}
 if(b.tr>0&&!dying){col='255,120,200';ta=.3+.2*Math.sin(S.t*20);pa=.6}
 let sx=1,sy=1,jx=0,jy=0,al=1,gz=0;
 if(b.gero){const G=b.gero,u=clamp(G.t/FLW.gero.bloat,0,1);col='190,215,50';ta=.25+.45*u;pa=.3+.5*u;sx=sy=1+.2*u*u;jx=(Math.random()-.5)*10*u;jy=(Math.random()-.5)*8*u;gz=1}
 if(dying){col='170,200,60';ta=.35;pa=.0;jx=(Math.random()-.5)*14;jy=(Math.random()-.5)*10;al=1-clamp((S.bd-3.3)/1.1,0,1);sx=sy=1.08+.06*Math.sin(S.bd*30)}
 // 花びら（色で次の技を知らせる）
 if(!dying&&pa>0)petals(b,col,pa,p2?14:9);
 else if(!dying){petals(b,'120,90,150',.18,p2?14:9)}
 if(ta>0&&!dying){const gr=g.createRadialGradient(b.x,b.y,40,b.x,b.y,270);gr.addColorStop(0,'rgba('+col+','+(.18+.14*Math.sin(S.t*8))+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.fillRect(b.x-300,b.y-300,600,600)}
 // 第二形態：頭が増える
 if(p2&&!dying&&IM.lsr){for(let i=0;i<3;i++){const an=-1.9+i*.55,bx=b.x+Math.cos(an)*40-20,by=b.y-150,tx=b.x+Math.cos(an)*(140+i*10)+Math.sin(S.t*1.7+i*2)*14-30,ty=b.y-215-i*8+Math.sin(S.t*2.1+i)*8;
  const pts=[];for(let k=0;k<=8;k++){const u=k/8;pts.push([bx+(tx-bx)*u+Math.sin(u*4+S.t*2+i)*8*u,by+(ty-by)*u])}
  drawVine(pts,12,9);const im=IM.lsr,w=62,h=w*im.height/im.width,hh=h*.52;g.drawImage(im,0,0,im.width,im.height*.52,tx-w/2,ty-hh+6,w,hh)}}
 // 蔓（花の後ろから）
 if(!dying){drawGroundVines(b);drawReachVines(b)}
 // 花本体
 const fl=b.f>0&&!dying,pulse=1+.02*Math.sin(b.t*2.4);
 if(renderFlower(b,col,ta,fl?.18:0,dying)){const W2=FC.width*FLW.scale*sx*pulse,H2=FC.height*FLW.scale*sy*pulse;
  g.save();g.globalAlpha=al;g.drawImage(FC,b.x-W2/2+jx,b.y-H2/2+jy,W2,H2);g.restore()}
 else{g.fillStyle='#546';g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}
 if(b.gero)drawGero(b);
 // ゲロ・撃破の演出
 if(dying){for(let i=0;i<3;i++)if(Math.random()<.5){g.fillStyle='rgba(150,190,40,.5)';g.beginPath();g.arc(b.x+(Math.random()-.5)*220,b.y+(Math.random()-.5)*300,rnd(8,26),0,7);g.fill()}}}

function drawGero(b){const G=b.gero,C=FLW.gero,mx=b.x+MOUTH[0],my=b.y+MOUTH[1],tf=C.bloat;
 const L=1500,dx=Math.cos(G.a),dy=Math.sin(G.a),ex=mx+dx*L,ey=my+dy*L;
 if(!G.fired){
  if(G.t>=tf-C.aim){const f=(G.t-(tf-C.aim))/C.aim,lk=G.t>=tf-C.lock,bl=.5+.5*Math.sin(G.t*(lk?34:18));
   g.save();g.lineCap='butt';
   g.strokeStyle='rgba(200,255,60,'+(.07+.13*f)+')';g.lineWidth=C.half*2;g.beginPath();g.moveTo(mx,my);g.lineTo(ex,ey);g.stroke();
   g.strokeStyle='rgba(255,70,50,'+(lk?.55+.35*bl:.3+.2*bl)+')';g.lineWidth=3;g.setLineDash([16,10]);g.lineDashOffset=-S.t*80;
   for(const s of [-1,1]){g.beginPath();g.moveTo(mx-dy*C.half*s,my+dx*C.half*s);g.lineTo(ex-dy*C.half*s,ey+dx*C.half*s);g.stroke()}
   g.setLineDash([]);g.restore()}
  // 口に溜まる光
  const u=clamp(G.t/tf,0,1);g.fillStyle='rgba(190,230,50,'+(.25+.45*u)+')';g.beginPath();g.arc(mx,my,14+34*u,0,7);g.fill();g.fillStyle='rgba(255,255,200,'+.5*u+')';g.beginPath();g.arc(mx,my,6+14*u,0,7);g.fill()}
 else{const u=G.ft/C.fire,a=u>.82?Math.max(0,1-(u-.82)/.18):1,wv=1+.06*Math.sin(S.t*60);
  g.save();g.lineCap='round';
  for(const [lw,col] of [[C.half*2.3*wv,'rgba(110,150,20,'+.38*a+')'],[C.half*1.8*wv,'rgba(160,200,30,'+.62*a+')'],[C.half*1.15,'rgba(215,235,70,'+.9*a+')'],[C.half*.5,'rgba(255,255,215,'+a+')']]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(mx,my);g.lineTo(ex,ey);g.stroke()}
  for(let i=0;i<26;i++){const s=((S.t*520+i*83)%L),o=Math.sin(i*7.3+S.t*9)*C.half*.85;g.fillStyle='rgba('+(i%3?'150,190,40':'235,230,120')+','+.75*a+')';g.beginPath();g.arc(mx+dx*s-dy*o,my+dy*s+dx*o,5+(i%4)*3,0,7);g.fill()}
  g.restore()}}

// ---- 体力ゲージ＋色の凡例 ----
function flowerHud(b){
 const hpv=Math.max(0,b.hp)/b.max;
 g.fillStyle='#333';g.fillRect(280,14,400,12);g.fillStyle=b.p2?'#e4a':'#d6e';g.fillRect(280,14,400*hpv,12);
 g.fillStyle='rgba(255,255,255,.55)';g.fillRect(280+400*CFG.boss.phase2Ratio-1,12,2,16);
 txt('多頭花'+(b.p2?'　第二形態':''),480,40,12,'center');
 const ks=['ground','reach','cross','barrage'],cur=b.arr&&!b.gero&&!b.tr?(b.act?b.act.k:b.next):null;
 ks.forEach((k,i)=>{const x=300+i*100,on=k===cur;g.fillStyle='rgba('+FLW.col[k]+','+(on?1:.55)+')';g.beginPath();g.arc(x,56,on?7:5,0,7);g.fill();
  if(on){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,56,10,0,7);g.stroke();g.lineWidth=1}
  txt(FLW.nm[k],x+12,60,11,'left',on?'#fff':'rgba(220,225,235,.75)')})}

// ---- ポッド・レーザー頭のレーザー（敵より後ろに描く）----
function drawHazards(){
 const C=FLW.cross,Lc=FLW.lsr;
 for(const e of E){
  if(e.k==='pod'&&e.pd&&e.x>-900){const pd=e.pd;if(pd.t<0)continue;
   const fly=pd.t<C.fly,tel=!fly&&!pd.on;
   g.save();g.translate(e.x,e.y);
   if(tel){const f=(pd.t-C.fly)/C.tel,bl=.5+.5*Math.sin(S.t*24);
    g.strokeStyle='rgba(70,215,255,'+(.12+.25*f)+')';g.lineWidth=2;for(let k=0;k<4;k++){const an=pd.a+k*Math.PI/2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(an)*C.len,Math.sin(an)*C.len);g.stroke()}
    g.strokeStyle='rgba(140,240,255,'+(.4+.4*bl)+')';g.lineWidth=3;g.beginPath();g.arc(0,0,48*(1-.5*f),0,7);g.stroke()}
   if(pd.on){const a=Math.min(1,(pd.t-C.fly-C.tel)/.2)*(pd.t>C.fly+C.tel+pd.life-.6?.5+.5*Math.sin(S.t*30):1);g.lineCap='round';
    for(let k=0;k<4;k++){const an=pd.a+k*Math.PI/2,x2=Math.cos(an)*C.len,y2=Math.sin(an)*C.len;
     for(const [lw,col] of [[C.beam*3,'rgba(40,180,255,'+.22*a+')'],[C.beam*1.9,'rgba(90,225,255,'+.7*a+')'],[C.beam*.8,'rgba(255,255,255,'+.95*a+')']]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(0,0);g.lineTo(x2,y2);g.stroke()}}
    g.fillStyle='rgba(120,235,255,'+.4*a+')';g.beginPath();g.arc(0,0,30,0,7);g.fill();g.lineCap='butt'}
   g.rotate(pd.on?pd.a*.5:S.t*.8);
   const sp=PS;if(sp){const v=e.f>0?'h':e.frz>0?'c':e.slow>0?'b':'n',im=sp[v],w=fly?44:60,h=w*im.height/im.width;g.globalAlpha=tel?.6+.3*Math.sin(S.t*20):1;g.drawImage(im,-w/2,-h/2,w,h)}
   g.restore();g.lineWidth=1}
  else if(e.k==='lsr'&&e.ls){const L=e.ls,ox=e.x-26,oy=e.y-Lc.oy;
   if(L.st==='aim'){const f=L.t/Lc.tel,lk=L.t>=Lc.track,bl=.5+.5*Math.sin(S.t*(lk?36:18));
    g.strokeStyle='rgba(255,60,50,'+(lk?.55+.35*bl:.18+.3*f)+')';g.lineWidth=lk?3:1.5;g.setLineDash([14,8]);g.lineDashOffset=-S.t*70;g.beginPath();g.moveTo(ox,oy);g.lineTo(0,oy);g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(255,230,120,'+(.3+.5*f)+')';g.beginPath();g.arc(ox,oy,5+10*f,0,7);g.fill();g.lineWidth=1}
   else if(L.st==='fire'){const u=L.t/Lc.fire,a=Math.max(0,1-Math.max(0,u-.6)*2.5);g.lineCap='round';
    for(const [lw,col] of [[Lc.half*2.8,'rgba(255,60,30,'+.28*a+')'],[Lc.half*1.7,'rgba(255,130,60,'+.75*a+')'],[Lc.half*.7,'rgba(255,255,230,'+a+')']]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(ox,oy);g.lineTo(0,oy);g.stroke()}
    g.fillStyle='rgba(255,240,180,'+.7*a+')';g.beginPath();g.arc(ox,oy,16,0,7);g.fill();g.lineCap='butt';g.lineWidth=1}}}}

// ============================================================
//  既存の処理へのつなぎ込み
// ============================================================
// 背景：ステージ5（草の研究所）と同じ絵
{const _bg=drawBG;drawBG=function(){
 if(S.stg===FI&&S.state!=='title'&&!UI.includes(S.state)){const o=S.stg;S.stg=4;try{return _bg.apply(this,arguments)}finally{S.stg=o}}
 return _bg.apply(this,arguments)}}
// ステージ選択の画像
{const _du=drawUI;drawUI=function(){const r=_du.apply(this,arguments);
 if(S.state==='stage'&&selStage===FI){g.save();rr(80,118,340,191,8);g.clip();g.drawImage(BG2,0,0,W,H,80,118,340,191);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(80,118,340,191);g.restore()}
 return r}}
// ステージ選択のボタン（STAGE 6 を 5 と 7 のあいだに並べる）
{const _ub=uiBtns;uiBtns=function(){const r=_ub.apply(this,arguments);
 if(S.state==='stage'){
  r.push({x:0,y:56,w:100,h:36,fs:10,t:'STAGE 6 緑化研究棟',fn:()=>{selStage=FI},sel:selStage===FI});
  const idx=[];r.forEach((b,i)=>{if(b.t&&String(b.t).startsWith('STAGE '))idx.push(i)});
  const bs=idx.map(i=>r[i]).sort((a,b)=>parseInt(String(a.t).slice(6))-parseInt(String(b.t).slice(6)));
  const step=Math.floor(944/(bs.length+1));idx.forEach((i,k)=>{r[i]=bs[k];bs[k].x=8+k*step;bs[k].w=step-4})}
 return r}}
// 出撃
{const _sr=startRun;startRun=function(){_sr.apply(this,arguments);FS=S.stg===FI?{sp:1.2}:null}}
// 毎フレーム：敵の出現・レーザー頭・ポッドの動き、ボスの登場
{const _u=update;update=function(dt){
 if(S.stg===FI&&FS&&S.state==='play'){
  S.spawn=1e9;                                  // 本体の出現処理は止めて、このファイルの出現処理を使う
  spawnTick(dt);
  for(const e of E){if(e.hp<=0)continue;if(e.k==='lsr')lsrTick(e,dt);else if(e.k==='pod')podTick(e,dt)}
  if(S.t>=S.bt&&!S.bossOn&&E.length===0){S.bossOn=true;S.boss=newFlower()}}
 return _u.apply(this,arguments)}}
// ボスの動き・描き・ゲージ（本体の「god」用の窓口を借りる。他のボスの処理はそのまま通す）
{const _gu=godUpdate;godUpdate=function(b){if(b&&b.flw){flowerUpdate(b,arguments[1]);return}return _gu.apply(this,arguments)}}
{const _dg=drawGod;drawGod=function(b){if(b&&b.flw){drawFlower(b);return}return _dg.apply(this,arguments)}}
{const _gh=godHud;godHud=function(b){if(b&&b.flw){flowerHud(b);return}return _gh.apply(this,arguments)}}
// 体力が0になったとき、ゲロビームを撃ってから倒れる（本体の「復活」の窓口を借りる）
{const _rv=reviveBoss;reviveBoss=function(b){if(b&&b.flw){startGero(b);return}return _rv.apply(this,arguments)}}
// レーザー・ポッドの描画
{const _bm=drawBM;drawBM=function(){_bm.apply(this,arguments);if(S.stg===FI)drawHazards()}}
// データ初期化のあとも、クリア記録の長さを保つ
{const _rd=resetData;resetData=function(){const r=_rd.apply(this,arguments);while(VOL.clrs.length<=FI)VOL.clrs.push(0);saveSet();return r}}
})();
