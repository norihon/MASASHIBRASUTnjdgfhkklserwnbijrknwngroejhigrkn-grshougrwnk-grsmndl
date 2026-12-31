// ============================================================
//  ステージ10「大聖堂」― ラスボス「異形の神」（第一〜第三形態）
//  ・最初は柱だけの教会を進む → 卵が見えてくる → 卵を壊すとボス戦が始まる
//  ・ボスの数値・タイミングは、下の GOD にまとめてあります
//  ・ボスの画像は assets/boss_head.png（頭）／boss_body.png（体）／boss_leg.png（脚）／boss_arm.png（腕）
// ============================================================
const GOD={
 hp:6000,                       // 第一〜第三形態の体力（3つの形態の合計）
 ph2:.667,ph3:.333,             // 体力がこの割合を切ると、第二／第三形態になる
 scroll:110,                    // 教会を進むときに柱が流れる速さ（px/秒）
 eggAt:22,                      // 卵が見え始める秒数
 eggNeed:15,                    // 卵を壊すのに必要なダメージ（すぐ壊れる）
 fightScroll:16,                // ボス戦中に柱がゆっくり流れる速さ
 emerge:2.8,                    // 卵から出てくる演出の秒数（この間は無敵）
 trans:3,                       // 形態が変わる演出の秒数（この間は無敵）
 rest:[0,1.7,1.35,1.0],         // 技と技のあいだの秒数（第一／第二／第三形態）
 rotSpd:.1,                     // 第三形態でステージが回る速さ（rad/秒。.1 で約63秒に1周）
 armLen:230,                    // 腕の長さ
 dm:{bullet:12,laser:26,spear:22,missile:20,tent:24,balm:22},   // 攻撃ごとのダメージ（ステージの被ダメ倍率が掛かる）
 box:{every:15,first:7,hp:18,speed:80},         // ボックス：出現間隔／最初に出る秒数／体力／流れる速さ
 x:W-165,y:252,                 // ボスの位置（胴体の中心）
 eggX:W-170,eggY:292,           // 卵の位置
 float:{x:20,y:32,spd:1},       // ゆらゆら浮く大きさ（横／縦）と速さ
 // ---- 第四形態（最終形態）----
 hp4:10000,                     // 第四形態の体力
 ph60:.6,                       // 体力がこの割合以下になると、2つの部位を同時に使って攻撃する
 partHp:{miss:1900,face:2400,arm:1800,belly:2100,tent:1250},   // 部位ごとの体力（触手は1本あたり）
 chip:.7,                       // 部位に与えたダメージのうち、本体の体力にも入る割合（部位を全部壊しても本体は約25%残る）
 dm4:1.3,                       // 第四形態の攻撃ダメージの倍率（dm に掛かる）
 rage:{lost:.55,dead:.07,max:1.8},  // 攻撃の激しさ＝1＋（減った体力割合×lost）＋（壊れた部位数×dead）。上限 max
 flashAt:1.9,                   // 第三形態を倒してから、閃光が走るまでの秒数
 intro4:3.4,                    // 第四形態が現れる演出の秒数（この間は無敵）
 x4:W-212,y4:288,               // 第四形態の位置（中心）
 g4warn:1.0,g4dur:7,g4rest:.7, // 攻撃前に部位が光る秒数／1回の攻撃の長さ／攻撃どうしの間
 g4poison:4                   // 触手の毒の秒数
};
CFG.stages.push({n:'大聖堂',no:10,bk:'god',boss:99999,hpm:1,dmm:1.4,spdm:1,xpm:1,spm:1,late:1,minsp:.3,cap:0,
 desc:['静寂に包まれた教会。柱の立ち並ぶ奥へ進むと、','ひとつの卵が待っている。壊すと、神が目を覚ます。'],
 rw:{coin:300,gem:800,pt:{atk:300,def:300,mob:300}}});
// ステージ7：見た目は黒い原子力発電所（ステージ8と同じ）。ボスは「カマキリ」（下の MAN に数値をまとめています）。配列の最後(番号8)に置き、ステージ選択では7番目に並べる
CFG.stages.push({n:'原子力発電所 外周',no:7,bk:'mantis',boss:90,hpm:1.95,dmm:1.25,spdm:1.18,xpm:.68,spm:1.5,late:1.35,minsp:.27,cap:47,
 desc:['黒く沈んだ原子力発電所の外周。90秒を耐え抜くと','ボスが現れる。巨体の敵と、跳ね回る敵に注意。'],
 rw:{coin:110,gem:300,pt:{def:200}}});
// ============================================================
//  ステージ7のボス「カマキリ」
//  ・画像は assets/mantis_head.png（頭）／mantis_chest.png（胸）／mantis_body.png（体）／mantis_arm.png（鎌）
//  ・技：鎌の薙ぎ払い、突進、弾の扇撃ち。体力が半分を切ると第二形態（速くて二連斬り）
//  ・だんだん近づいてきて、最後まで来ると「即死の斬撃」。溜め中に大ダメージを与えてノックバックさせれば止められる
// ============================================================
const MAN={
 hp:3200,                                   // 体力
 size:.78,                                  // 体の大きさ（1で元の大きさ）
 scythe:{warn:.85,sweep:.45,dmg:34,reach:250,tol:.34},   // 鎌：振り上げる秒数（赤い予告）／振り下ろす秒数／ダメージ／届く距離（体の大きさ換算前）／当たり幅(rad)
 lunge:{speed:1000,dmg:36},                 // 突進の速さとダメージ
 volley:{dmg:18,speed:270},                 // 弾の扇撃ち
 approach:{speed:7,limit:250},              // 近づく速さ(px/秒)／ここまで来ると即死の斬撃（x座標）
 kb:{dmg:350,dist:150,stun:.9},             // このダメージを受けるたびにノックバック／下がる距離(px)／動けない秒数
 fin:{charge:3},                            // 即死の斬撃の溜め秒数（溜め中にノックバックさせると中断）
 dodge:{amp:100,avoid:90}                   // 避ける動き：上下の揺れ幅／プレイヤーの高さに重なったとき逃げる距離
};
const MIM={};
['head','chest','arm','body'].forEach(k=>{const im=new Image();im.onload=()=>{MIM[k]=mkSpr(im)};im.src='assets/mantis_'+k+'.png'});
const MARM={w:144,px:.305,py:.879,th0:-1.666};   // 鎌画像の大きさと肩の位置、画像で手が向いている角度
function newMantis(){return{man:1,x:W+260,y:262,r:Math.round(100*MAN.size),hp:MAN.hp,max:MAN.hp,hm:MAN.hp,base:W-250,stun:0,arr:0,t:0,f:0,cd:2,mi:0,sl:null,dash:null,vol:null,fin:null}}
function manUpdate(b,dt){
 const C=MAN,K=C.size,clp=(v,a,c)=>Math.max(a,Math.min(c,v));b.t+=dt;b.f-=dt;bmTick(dt);
 if(!b.intro){b.intro=1;S.bt1='カマキリ';S.bt2='近づかれる前に倒せ！';S.ban=2.4}
 if(!b.p2&&b.hp<b.max*CFG.boss.phase2Ratio){b.p2=1;b.cd=1.6;b.sl=null;b.dash=null;b.vol=null;S.shake=.6;S.wf=.5;S.bt1='第二形態';S.bt2='カマキリが怒り狂った！';S.ban=2.4;burst(b.x,b.y,40,'#f20a4d',360,.9,6)}
 const p2=!!b.p2,sp=p2?1.3:1,xh=W-250;
 if(!b.arr){b.hm=b.hp;b.x=Math.max(b.base,b.x-110*dt);if(b.x<=b.base)b.arr=1}
 else{
  // 一定以上のダメージでノックバック
  if(b.hm-b.hp>=C.kb.dmg){b.hm=b.hp;b.base=Math.min(xh,b.base+C.kb.dist);b.stun=C.kb.stun;b.sl=null;b.dash=null;b.vol=null;b.cd=Math.max(b.cd,1.2);if(b.fin){b.fin=null;b.cd=2.2}S.shake=.5;burst(b.x,b.y,24,'#fff',320,.5,5);se('exp',.5,40)}
  if(b.stun>0){b.stun-=dt;b.x+=(b.base-b.x)*Math.min(1,6*dt)}
  else{
   // だんだん近づく
   if(!b.dash&&!b.fin)b.base=Math.max(C.approach.limit,b.base-C.approach.speed*dt);
   if(!b.dash&&!b.sl&&!b.fin)b.x+=(b.base+Math.sin(b.t*1.7)*30-b.x)*Math.min(1,3*dt);
   // 当てにくい動き：大きく揺れ、プレイヤーの高さから逃げる
   if(!b.dash){let ty;if(b.sl&&b.sl.t<C.scythe.warn/sp)ty=clp(P.y,170,350);else if(b.sl||b.fin)ty=b.y;else{ty=262+Math.sin(b.t*1.9)*C.dodge.amp+Math.sin(b.t*4.3)*40;if(Math.abs(P.y-b.y)<70)ty+=(b.y>=P.y?1:-1)*C.dodge.avoid;ty=clp(ty,120,420)}b.y+=(ty-b.y)*Math.min(1,(b.sl||b.fin?1.8:4.5)*dt)}
   const busy=b.sl||b.dash||b.vol||b.fin;
   if(!busy&&b.base<=C.approach.limit+1){b.fin={t:0};se('bc',.8)}
   else if(!busy){b.cd-=dt;if(b.cd<=0){b.mi++;const L=p2?[0,2,1,3,0,2,3,1]:[0,2,1,0,2],m=L[b.mi%L.length];
    if(m===0||m===3)b.sl={t:0,n:m===3?2:1,hit:0,f:0};else if(m===1)b.dash={st:0,t:0};else b.vol={n:p2?5:3,t:0,c:0}}}
   if(b.fin){const f=b.fin;f.t+=dt;if(f.t>=C.fin.charge){b.fin=null;S.flash=1;S.shake=1;se('bf',1);burst(P.x,P.y,40,'#f20a4d',420,.9,6);P.hp=0;S.state='over'}}
   if(b.sl){const s=b.sl,Z0=C.scythe,wt=Z0.warn/sp,sw=Z0.sweep/sp;s.t+=dt;
    if(s.t<wt)s.th=-1.45+Math.sin(s.t*30)*.03;
    else{if(!s.f){s.f=1;se('bf',.8);S.shake=Math.max(S.shake,.3)}const u=Math.min(1,(s.t-wt)/sw);s.th=-1.45-3*u;
     const sx=b.x-100*K,sy=b.y+10*K,dx=P.x-sx,dy=P.y-sy,df=Math.atan2(Math.sin(Math.atan2(dy,dx)-s.th),Math.cos(Math.atan2(dy,dx)-s.th));
     if(!s.hit&&Math.hypot(dx,dy)<Z0.reach*K&&Math.abs(df)<Z0.tol){s.hit=1;hurt(Z0.dmg)}
     if(u>=1){const tx=sx+Math.cos(s.th)*215*K,ty=sy+Math.sin(s.th)*215*K;for(let i=-2;i<=2;i++)fire(tx,ty,Math.PI+i*.28,250,18);burst(tx,ty,14,'#fff',260,.4,4);
      if(s.n>1){s.n--;s.t=0;s.hit=0;s.f=0}else{b.sl=null;b.cd=1.2/sp}}}}
   if(b.dash){const d=b.dash;d.t+=dt;
    if(d.st===0){b.y+=(clp(P.y,160,350)-b.y)*Math.min(1,3.2*dt);if(d.t>=.8/sp){d.st=1;d.t=0;se('bf',.8)}}
    else if(d.st===1){b.x-=C.lunge.speed*sp*dt;if(Math.random()<dt*40)Q.push({x:b.x+150*K,y:b.y+(Math.random()-.5)*120*K,vx:200,vy:0,t:.3,m:.3,c:'#fff',s:6});
     if(Math.abs(P.x-b.x)<230*K&&Math.abs(P.y-b.y)<90*K)hurt(C.lunge.dmg);
     if(b.x<=W*.22){b.x=W*.22;d.st=2;d.t=0;S.shake=Math.max(S.shake,.5);burst(b.x-100*K,b.y+60*K,24,'#cde',320,.5,5);se('exp',.6,40)}}
    else if(d.st===2){if(d.t>.35){d.st=3;d.t=0}}
    else{b.x+=420*dt;if(b.x>=b.base){b.x=b.base;b.dash=null;b.cd=1.4/sp}}}
   if(b.vol){const v=b.vol;v.t-=dt;if(v.t<=0){v.t=.5/sp;v.c++;const hx=b.x-150*K,hy=b.y-100*K,a=Math.atan2(P.y-hy,P.x-hx);for(let i=0;i<5;i++)fire(hx,hy,a+(i-2)*.2,C.volley.speed,C.volley.dmg);se('shot',.3,80);if(v.c>=v.n){b.vol=null;b.cd=1.4/sp}}}
   if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage);
  }
 }
}
function manPart(k,v,x,y,w,rot,pxf,pyf,al){const s=MIM[k];if(!s)return;const im=s[v]||s.n,h=w*im.height/im.width;g.save();g.translate(x,y);g.rotate(rot||0);if(al!=null)g.globalAlpha=al;g.drawImage(im,-w*(pxf==null?.5:pxf),-h*(pyf==null?.5:pyf),w,h);g.restore()}
function drawMan(b){
 const dying=S.state==='bossdie',t=b.t,v=b.f>0?'h':b.burn>0&&(S.t*10|0)%2?'o':b.poi>0?'g':'n';
 const K=MAN.size,sp=b.p2?1.3:1,stun=b.stun>0,fin=b.fin;
 g.save();g.translate(b.x,b.y+Math.sin(t*2.2)*4);g.scale(K,K);
 const sx=-100,sy=10;
 if(b.sl&&!dying&&b.sl.t<MAN.scythe.warn/sp){g.save();g.fillStyle='rgba(255,40,60,'+(.12+.1*Math.sin(t*20))+')';g.beginPath();g.moveTo(sx,sy);g.arc(sx,sy,MAN.scythe.reach,-4.5,-1.45);g.closePath();g.fill();g.restore()}
 let th=-1.75+Math.sin(t*2)*.1;if(b.sl&&b.sl.th!=null)th=b.sl.th;else if(b.dash)th=-2.4;else if(fin)th=-1.45+Math.sin(t*40)*.04;else if(stun)th=-2.7;
 manPart('body',v,60,55,328,0);
 manPart('arm',v,sx+45,sy-30,MARM.w,-1.5-MARM.th0+Math.sin(t*2.4)*.1+(b.dash?-.6:0),MARM.px,MARM.py,.8);
 manPart('chest',v,-70,-35,201,-.2);
 manPart('head',v,-120,-120,101,(stun?.35:-.3)+Math.sin(t*3)*.05);
 manPart('arm',v,sx,sy,MARM.w,th-MARM.th0,MARM.px,MARM.py);
 g.restore();
 if(fin&&!dying){const r=Math.min(1,fin.t/MAN.fin.charge);g.save();g.fillStyle='rgba(255,0,40,'+(.08+.18*r*(.6+.4*Math.sin(t*18)))+')';g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(W/2-150,86,300,10);g.fillStyle='#f33';g.fillRect(W/2-150,86,300*r,10);g.restore();txt('即死の斬撃！　大ダメージで止めろ！',W/2,70,20,'center','#f66')}
}
CFG.enemy.box={hp:1,r:26,c:'rgba(0,0,0,0)',pt:0,sp:0};   // ボックス（描画は drawBox で行う）
CFG.enemy.gpart={hp:1,r:50,c:'rgba(0,0,0,0)',pt:0,sp:0};   // 第四形態の部位（描画は drawBoss4 で行う）

// ---------------- 画像 ----------------
const GIM={};
['head','body','leg','arm'].forEach(k=>{const im=new Image();im.onload=()=>{GIM[k]=mkSpr(im)};im.src='assets/boss_'+k+'.png'});
let GL=[],GS=[],GMS=[],GP=[],GBM=[],GB2=[],GB=[];   // レーザー／光の槍／ミサイル／演出の破片

// ---------------- 教会の背景 ----------------
const CHU={top:64,floor:470};
const CHA={};
function mkCv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function mkPillar(w,h,c0,c1,c2){
 const cap=Math.round(w*.3),c=mkCv(w+cap,h),x=c.getContext('2d'),ox=cap/2;
 const gr=x.createLinearGradient(ox,0,ox+w,0);gr.addColorStop(0,c0);gr.addColorStop(.28,c1);gr.addColorStop(.55,c2);gr.addColorStop(1,c0);
 x.fillStyle=gr;x.fillRect(ox,0,w,h);
 x.fillStyle='rgba(0,0,0,.3)';for(let i=1;i<5;i++)x.fillRect(ox+w*i/5-1,26,2,h-52);
 x.fillStyle='rgba(255,255,255,.05)';for(let i=1;i<5;i++)x.fillRect(ox+w*i/5+1,26,1.5,h-52);
 const cg=x.createLinearGradient(0,0,0,26);cg.addColorStop(0,c2);cg.addColorStop(1,c0);
 x.fillStyle=cg;x.fillRect(0,0,w+cap,12);x.fillRect(ox-cap*.3,12,w+cap*.6,14);
 x.fillStyle=c0;x.fillRect(ox-cap*.35,h-30,w+cap*.7,14);x.fillRect(0,h-16,w+cap,16);
 x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,12,w+cap,2);x.fillRect(0,h-16,w+cap,2);
 return c}
function mkWindow(col){
 const w=96,h=250,c=mkCv(w,h),x=c.getContext('2d'),r=w/2-6,cy=w/2+8;
 const path=()=>{x.beginPath();x.moveTo(6,h);x.lineTo(6,cy);x.arc(w/2,cy,r,Math.PI,0);x.lineTo(w-6,h);x.closePath()};
 path();const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,col[0]);gr.addColorStop(.5,col[1]);gr.addColorStop(1,col[2]);x.fillStyle=gr;x.fill();
 x.save();path();x.clip();
 x.strokeStyle='rgba(10,6,14,.85)';x.lineWidth=3;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);
 for(let y=cy+30;y<h;y+=46){x.moveTo(0,y);x.lineTo(w,y)}
 for(let i=-2;i<=2;i++){x.moveTo(w/2,cy);x.lineTo(w/2+i*32,0)}
 x.stroke();
 for(let i=0;i<20;i++){x.fillStyle='rgba('+(i%2?'255,255,255':'0,0,0')+','+(.04+Math.random()*.08)+')';x.fillRect(Math.random()*w,Math.random()*h,10+Math.random()*22,10+Math.random()*30)}
 x.restore();
 path();x.lineWidth=6;x.strokeStyle='#0b0710';x.stroke();
 return c}
try{
 CHA.near=mkPillar(74,CHU.floor-CHU.top,'#9b97ab','#f1eef8','#cfcade');
 CHA.far=mkPillar(34,CHU.floor-CHU.top,'#b4b0c4','#e2deee','#c8c4d6');
 CHA.fore=mkPillar(120,H+160,'#7d7990','#c6c2d4','#9894aa');
 CHA.win=[['#7a0f2a','#c9304f','#4a0a1c'],['#1c2f7a','#3f6cd8','#14224e'],['#7a5410','#e8b034','#4a300a'],['#134a38','#33a077','#0c2e24']].map(mkWindow);
}catch(e){console.error('church assets',e)}
const CHGLOW=['200,40,80','70,110,230','230,170,60','50,170,120'];

const CHB={};
function chBlack(ci){   // 窓は常に真っ黒（形はステンドグラスのまま）
 let c=CHB[ci];if(c)return c;const w=CHA.win[ci];c=mkCv(w.width,w.height);const x=c.getContext('2d');
 x.drawImage(w,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#07050c';x.fillRect(0,0,c.width,c.height);return CHB[ci]=c}
// 第四形態：背景がバグったように、ずれ・色ずれ・ノイズが走る
function g4Glitch(){
 const cv=g.canvas,k=cv.width/W,tk=Math.floor(S.t*9),R=g4Rng(tk*7919+13),ph=Math.sin(S.t*.7)>.2?1:.55;
 const n=5+(R()*7|0);
 for(let i=0;i<n;i++){const y=R()*H|0,h=6+R()*60|0,dx=(R()-.5)*(R()<.2?260:90)*ph;
  g.drawImage(cv,0,y*k,cv.width,h*k,dx,y,W,h)}
 g.save();
 g.globalCompositeOperation='lighter';
 for(let i=0;i<4;i++){const y=R()*H,h=3+R()*30;g.fillStyle=['rgba(255,0,90,.22)','rgba(0,255,230,.2)','rgba(60,255,60,.17)','rgba(90,60,255,.22)'][i];g.fillRect((R()-.5)*50,y,W,h)}
 for(let i=0;i<9;i++){const bw=20+R()*150,bh=6+R()*40;g.fillStyle='hsla('+(R()*360|0)+',100%,55%,'+(.25+R()*.3)*ph+')';g.fillRect(R()*W,R()*H,bw,bh)}
 g.restore();
 if(R()<.4){g.save();g.globalCompositeOperation='difference';g.fillStyle='rgb(200,200,200)';g.fillRect(0,R()*H,W,4+R()*26);g.restore()}
 g.fillStyle='rgba(0,0,0,.16)';for(let y=(tk%3);y<H;y+=3)g.fillRect(0,y,W,1);
 // 砂嵐のブロック
 for(let i=0;i<40;i++){const v=R()*255|0;g.fillStyle='rgba('+v+','+v+','+v+',.35)';g.fillRect(R()*W,R()*H,2+R()*10,2+R()*3)}}
function drawChurch(pre){
 const cx=pre?170:(S.cx||0),rot=pre?0:(S.rot||0),t=pre?0:S.t,big=rot!==0;
 const xa=big?-1300:-300,xb=big?W+1300:W+300,ya=big?-1300:0,yb=big?H+1300:H;
 g.save();
 if(rot){const pv=S.rotPv||{x:GOD.x-20,y:GOD.y-30};g.translate(pv.x,pv.y);g.rotate(rot);g.translate(-pv.x,-pv.y)}
 // 奥の壁と天井
 let gr=g.createLinearGradient(0,CHU.top,0,CHU.floor);gr.addColorStop(0,'#d6d2e4');gr.addColorStop(.55,'#f3f1fa');gr.addColorStop(1,'#e4deee');
 g.fillStyle=gr;g.fillRect(xa,ya,xb-xa,yb-ya);
 g.fillStyle='#4f495f';g.fillRect(xa,ya,xb-xa,CHU.top-ya);
 if(!CHA.near){g.restore();return}
 // ステンドグラスと、床へ落ちる光
 const wp=300,wo=(cx*.3)%wp;
 for(let k=Math.floor(xa/wp)-1;k<=Math.ceil(xb/wp)+1;k++){
  const wx=k*wp+wp/2-wo,ci=((k%4)+4)%4;
  if(wx<xa-80||wx>xb+80)continue;
  const gl=.5+.1*Math.sin(t*.8+k*1.7);
  g.drawImage(chBlack(ci),wx-48,CHU.top+42)}
 // 奥の柱と天井のリブ
 const fp=280,fo=(cx*.5)%fp,fa=Math.floor(xa/fp)-1,fb=Math.ceil(xb/fp)+1;
 g.strokeStyle='rgba(150,142,172,.9)';g.lineWidth=5;g.beginPath();
 for(let k=fa;k<=fb;k++){const x0=k*fp-fo;g.moveTo(x0,CHU.top+6);g.quadraticCurveTo(x0+fp/2,CHU.top-52,x0+fp,CHU.top+6)}
 g.stroke();
 for(let k=fa;k<=fb;k++)g.drawImage(CHA.far,k*fp-fo-CHA.far.width/2,CHU.top);
 // 床
 const fg=g.createLinearGradient(0,CHU.floor,0,CHU.floor+90);fg.addColorStop(0,'#d2cbdd');fg.addColorStop(1,'#8f87a2');
 g.fillStyle=fg;g.fillRect(xa,CHU.floor,xb-xa,yb-CHU.floor);
 g.strokeStyle='rgba(90,76,112,.2)';g.lineWidth=2;g.beginPath();
 const tp=96,to=cx%tp;for(let x=Math.floor(xa/tp)*tp-to;x<xb;x+=tp){g.moveTo(x,CHU.floor);g.lineTo(x-30,H)}
 g.moveTo(xa,CHU.floor+30);g.lineTo(xb,CHU.floor+30);g.moveTo(xa,CHU.floor+68);g.lineTo(xb,CHU.floor+68);g.stroke();
 g.fillStyle='rgba(255,255,255,.7)';g.fillRect(xa,CHU.floor,xb-xa,2);
 // 手前の柱（映り込み付き）
 const np=380,no=cx%np,na=Math.floor(xa/np)-1,nb=Math.ceil(xb/np)+1,nw=CHA.near.width;
 for(let k=na;k<=nb;k++){const x=k*np-no;
  g.drawImage(CHA.near,x-nw/2,CHU.top);
  g.save();g.translate(x,CHU.floor);g.scale(1,-1);g.globalAlpha=.1;g.drawImage(CHA.near,0,CHA.near.height-84,nw,84,-nw/2,0,nw,84);g.restore()}
 // 近景の巨大な柱（ゆっくり重なって通り過ぎる）
 const pp=1300,po=(cx*1.9)%pp,fw=CHA.fore.width;
 for(let k=Math.floor(xa/pp)-1;k<=Math.ceil(xb/pp)+1;k++){const x=k*pp+700-po;g.globalAlpha=.9;g.drawImage(CHA.fore,x-fw/2,-80);g.globalAlpha=1}
 g.restore();
 // 教会の明かりを落とす
 g.fillStyle='rgba(6,4,16,.58)';g.fillRect(0,0,W,H);
 // 画面全体の雰囲気
 const vg=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,W*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(30,20,50,.32)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 if(!pre){
  g.fillStyle='rgba(206,172,104,.55)';
  for(let i=0;i<26;i++){const mx=((i*173.3-t*(8+i%5*4))%W+W)%W,my=(i*89.7+Math.sin(t*.6+i)*26+H)%H;g.beginPath();g.arc(mx,my,1+i%3*.5,0,7);g.fill()}
  const bk=S.bk||0,b=S.boss;
  if(bk>0){const f3=b&&b.god&&b.form===3?1:0;g.fillStyle='rgba('+(f3?'110,10,70':'130,20,50')+','+(.09+.05*f3)*bk+')';g.fillRect(0,0,W,H);
   const rg=g.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(1,'rgba(220,0,50,'+(.11+.05*Math.sin(S.t*4))*bk+')');g.fillStyle=rg;g.fillRect(0,0,W,H)}
  if(b&&b.god&&b.form===4)g4Glitch()}
}
function churchPrev(){g.save();g.translate(80,118);g.scale(340/W,191/H);drawChurch(true);g.restore()}

// ---------------- ステージの進行 ----------------
function churchInit(){
 S.cx=0;S.cv=GOD.scroll;S.rot=0;S.rotv=0;S.bt=99999;S.boxT=GOD.box.first;GL=[];GS=[];GMS=[];GP=[];GBM=[];GB2=[];GB=[];
 S.ban=3;S.bt1='大聖堂';S.bt2='静寂の奥に、何かが眠っている…'}
function spawnEgg(){
 S.bt=S.t;   // 通常BGMを静かにする
 const ex0=W+170;
 S.boss={god:1,egg:1,x:ex0,y:GOD.eggY,r:64,hp:1e6,max:1e6,t:0,f:0,ik:1,et:0,ex0,cx0:S.cx,T:2*(ex0-GOD.eggX)/GOD.scroll,arr:0,crack:0};
 S.bt1='鼓動';S.bt2='巨大な卵が、闇の奥で脈打っている';S.ban=2.8;se('beamc',.4,200)}
function churchTick(dt){
 const b=S.boss;
 if(!b){S.cv=GOD.scroll;if(S.t>=GOD.eggAt)spawnEgg()}
 else if(b.egg){if(!b.arr){b.et+=dt;S.cv=GOD.scroll*Math.max(0,1-b.et/b.T);if(b.et>=b.T){b.arr=1;S.cv=0;b.ik=0}}else S.cv=0}
 else S.cv=GOD.fightScroll;
 S.cx+=S.cv*dt;
 const b2=S.boss;
 if(b2&&b2.egg)b2.x=b2.arr?GOD.eggX:b2.ex0-(S.cx-b2.cx0);
 // ボックス（戦闘中、右から流れてくる。壊すと回復アイテム＋スキル1つ）
 if(b2&&b2.god&&!b2.egg&&b2.em>=1&&b2.tr<=0){S.boxT-=dt;if(S.boxT<=0){S.boxT=GOD.box.every;spawnBox()}}
 for(const e of E)if(e.k==='box'){e.x-=GOD.box.speed*dt;e.y=e.y0+Math.sin(e.t*1.7+e.ph)*16}
 // 第三形態：ステージがボスを中心にゆっくり回る
 const rt=(b2&&b2.god&&!b2.egg&&b2.form===3)?GOD.rotSpd:0;
 if(b2&&b2.god&&b2.form===4){   // 第四形態：回転は止まり、ゆっくり元の向きに戻る
  S.rotv=0;const tg=S.rot>Math.PI?6.2832:0;S.rot+=(tg-S.rot)*Math.min(1,dt*1.1);if(Math.abs(tg-S.rot)<.004)S.rot=0}
 else{S.rotv+=(rt-S.rotv)*Math.min(1,dt*.6);S.rot=(S.rot+S.rotv*dt)%6.2832}
 g4Blood(dt);
 for(const p of GP){p.t-=dt;if(p.k==='shard'){p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt}}
 GP=GP.filter(p=>p.t>0)}
function spawnBox(){
 const y=130+Math.random()*(H-260);
 E.push({k:'box',x:W+40,y,y0:y,hp:GOD.box.hp,r:26,t:0,ph:Math.random()*6,cd:1e9,f:0,slow:0,frz:0,burn:0});se('heal',.3,100)}
function boxBreak(e){
 se('exp',.5,40);burst(e.x,e.y,28,'#ffe9a0',380,.7,6);burst(e.x,e.y,14,'#fff',260,.5,5);Z.push({x:e.x,y:e.y,r:64,t:.3,k:'b'});
 for(let i=0;i<10;i++){const a=Math.random()*6.283,v=100+Math.random()*260;GP.push({k:'shard',x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,a:Math.random()*6,va:(Math.random()-.5)*12,s:5+Math.random()*6,t:.9,m:.9})}
 I.push({x:e.x,y:e.y,hm:1});   // 回復アイテム
 if(S.state==='play'){S.state='pick';firing=false;cards=pickCards()}   // スキルを1つ（レベルアップと同じ3択）
}

// ---------------- ボス ----------------
const GARMS=[[200,-42,-62,0],[160,-42,-36,2.8],[235,-35,-82,1.5],[125,-35,-10,4],[250,-26,-92,.9],[110,-26,6,5.3]];  // [向き(度),肩のx,肩のy,ゆれの位相]
function newGod(x,y){
 const arms=GARMS.map(d=>({base:d[0]*Math.PI/180,ang:d[0]*Math.PI/180,ax:d[1],ay:d[2],ph:d[3],gt:0,pt:null}));
 arms[0].gt=1;arms[1].gt=1;
 return{god:1,x,y,sx:x,sy:y,r:118,hp:1e6+GOD.hp,max:1e6+GOD.hp,off:1e6,t:0,f:0,form:1,ik:GOD.emerge+.2,em:0,tr:0,arms,cd:1,atk:null,last:''}}
function hatch(b){
 const x=b.x,y=b.y;
 S.wf=1.1;S.shake=.9;se('exp',.9,0);se('beamf',.6,100);
 for(let i=0;i<48;i++){const a=Math.random()*6.283,v=120+Math.random()*440;GP.push({k:'shard',x:x+(Math.random()-.5)*60,y:y+(Math.random()-.5)*80,vx:Math.cos(a)*v,vy:Math.sin(a)*v-140,a:Math.random()*6,va:(Math.random()-.5)*14,s:8+Math.random()*16,t:1.6+Math.random()*1.2,m:2})}
 GP.push({k:'ring',x,y,t:1,m:1,c:'255,240,190'});
 burst(x,y,50,'#fff4c0',460,1,7);burst(x,y,30,'#ff9060',380,.8,6);Z.push({x,y,r:320,t:.5,k:'b'});
 S.boss=newGod(x,y);S.bossOn=true;S.bt1='第一形態';S.bt2='異形の神、降臨';S.ban=3.2}
function godForm(b,f){
 b.form=f;b.tr=GOD.trans;b.ik=GOD.trans+.3;b.atk=null;b.cd=.8;
 EB=[];BM=[];GL=[];GS=[];GMS=[];for(const A of b.arms)A.pt=null;
 S.shake=.9;S.wf=.85;S.bt1=f===2?'第二形態':'第三形態';S.bt2=f===2?'神は、さらに腕を生やした':'堂が軋み、世界が回り始める';S.ban=3;
 se('beamf',.6,200);se('exp',.7,0);burst(b.x,b.y,60,f===2?'#ff8060':'#d080ff',480,1,7);Z.push({x:b.x,y:b.y,r:340,t:.5,k:'b'});
 GP.push({k:'ring',x:b.x,y:b.y,t:1,m:1,c:f===2?'255,110,80':'200,120,255'})}
function godArms(b,dt){
 const n=b.form*2;
 for(let i=0;i<6;i++){const A=b.arms[i];
  if(i<n)A.gt=Math.min(1,A.gt+dt/1.1);else A.gt=0;
  const aim=A.pt!==null;
  const tg=aim?A.pt:A.base+Math.sin(b.t*(.7+i*.13)+A.ph)*.16;
  const d=Math.atan2(Math.sin(tg-A.ang),Math.cos(tg-A.ang));A.ang+=d*Math.min(1,dt*(aim?9:3.5))}}
function gTip(b,i){const A=b.arms[i],L=GOD.armLen*Math.max(.05,A.gt);return{x:b.x+A.ax+Math.cos(A.ang)*L,y:b.y+A.ay+Math.sin(A.ang)*L}}

// 技の一覧（形態ごと）
const GLIST={1:['bar','las','mis'],2:['barlas','spear','mismix'],3:['ring','spearmis']};
function godStart(b){
 const L=GLIST[b.form];let k;do{k=L[Math.random()*L.length|0]}while(L.length>1&&k===b.last);
 b.last=k;b.atk={k,t:0,k1:0,k2:0,k3:0,k4:0,k5:0,k6:0,n:0,ns:0,sa:Math.random()*6.28,ang0:Math.atan2(P.y-b.y,P.x-b.x)};se('bc',.4,100)}
const gOx=b=>b.x-34,gOy=b=>b.y-34;   // 胸の位置（弾の出る場所）
// 弾幕：らせん＋リング＋腕からの狙い撃ち。p は濃さ（1 = 通常）
function gBarrage(b,dt,A,p,turn){
 const ox=gOx(b),oy=gOy(b),dmg=GOD.dm.bullet;
 A.k1-=dt;if(A.k1<=0){A.k1=.1/p;A.sa+=.37;const n=b.form>=2?4:3;for(let k=0;k<n;k++){const a=A.sa+k*6.2832/n;
   fireH(ox,oy,a,150,dmg,(a*57.3+A.t*40)%360,turn?[{t:.7,da:(k%2?1:-1)*1,sm:.85}]:null)}}
 A.k2-=dt;if(A.k2<=0){A.k2=1.3/Math.max(.6,p);const n=24,o=Math.random()*6.28;for(let k=0;k<n;k++){const a=o+k*6.2832/n,sg=k%2?1:-1;
   fireH(ox,oy,a,125,dmg,(k*15+A.t*50)%360,turn?[{t:.55,da:sg*.9,sm:.8},{t:1.3,da:-sg*.9,sm:1.35}]:null)}se('shot',.3,80)}
 A.k3-=dt;if(A.k3<=0){A.k3=1.1/p;for(let i=0;i<b.form*2;i++){const tp=gTip(b,i),a=Math.atan2(P.y-tp.y,P.x-tp.x);for(let k=-1;k<=1;k++)fireH(tp.x,tp.y,a+k*.14,230,dmg,50,null)}}}
// 連続レーザー（いろんな方向から、いろんな方向へ）
function gLaserOrigin(){
 const s=Math.random()*4|0;let x,y;
 if(s===0){x=-30;y=Math.random()*H}else if(s===1){x=W+30;y=Math.random()*H}else if(s===2){x=Math.random()*W;y=-30}else{x=Math.random()*W;y=H+30}
 const aimP=Math.random()<.55,tx=aimP?P.x+(Math.random()-.5)*150:Math.random()*W,ty=aimP?P.y+(Math.random()-.5)*150:Math.random()*H;
 return{x,y,a:Math.atan2(ty-y,tx-x)}}
function gLaserSpawn(b,dt,A,gap,wn,max){
 A.k4-=dt;if(A.k4<=0&&A.n<max){A.k4=gap;A.n++;const o=gLaserOrigin();GL.push({x:o.x,y:o.y,a:o.a,t:0,wn,fr:.32,hw:15,form:b.form});se('bc',.4,60)}}
// 光の槍（腕の先でプレイヤーを狙ってから、一直線に飛んでくる）
function gSpearSpawn(b,dt,A,gap,max,aim){
 A.k5-=dt;if(A.k5<=0&&A.ns<max){A.k5=gap;const n=b.form*2,i=A.ns%n,tp=gTip(b,i);A.ns++;
  GS.push({x:tp.x,y:tp.y,a:Math.atan2(P.y-tp.y,P.x-tp.x),t:0,aim,st:0,arm:i,sp:1000});se('bc',.35,60)}}
// 上から降ってくるミサイル
function gMissileSpawn(b,dt,A,gap){
 A.k6-=dt;if(A.k6<=0){A.k6=gap;const x=Math.random()<.4?Math.max(30,Math.min(W-30,P.x+(Math.random()-.5)*260)):30+Math.random()*(W-60);
  GMS.push({x,y:-30,vx:(Math.random()-.5)*50,vy:300+Math.random()*130,t:-.55,a:1.5708});if(Math.random()<.3)se('bc',.2,80)}}
function gMissileBoom(m){
 se('exp',.3,40);burst(m.x,m.y,14,'#ff9a40',300,.5,5);burst(m.x,m.y,6,'#fff',220,.35,4);Z.push({x:m.x,y:m.y,r:46,t:.25,k:'b'});
 if(Math.hypot(P.x-m.x,P.y-m.y)<46)hurt(GOD.dm.missile*.6)}
// ----- 技の実行（終わったら true）-----
function godRun(b,dt){
 const A=b.atk;A.t+=dt;
 switch(A.k){
  case 'bar':gBarrage(b,dt,A,1,false);return A.t>8;
  case 'las':gLaserSpawn(b,dt,A,.5,.9,11);return A.n>=11&&GL.length===0;
  case 'mis':gMissileSpawn(b,dt,A,.115);return A.t>7;
  case 'barlas':gBarrage(b,dt,A,.6,false);gLaserSpawn(b,dt,A,.8,.85,11);return A.t>9;
  case 'spear':gSpearSpawn(b,dt,A,.25,14,.55);return A.ns>=14&&GS.length===0;
  case 'mismix':gMissileSpawn(b,dt,A,.15);gBarrage(b,dt,A,.8,true);return A.t>8.5;
  case 'ring':{   // レーザーが円を描くように、連続で撃たれる（時計回り→反時計回り）
   A.k4-=dt;if(A.k4<=0&&A.n<64){A.k4=.1;const pass=A.n<32?0:1,i=A.n%32,a=A.ang0+(pass?Math.PI/32:0)+(pass?-1:1)*i*6.2832/32;
    GL.push({x:gOx(b),y:gOy(b),a,t:0,wn:.8,fr:.28,hw:13,form:3});A.n++;se('bc',.25,60)}
   return A.n>=64&&GL.length===0}
  case 'spearmis':gSpearSpawn(b,dt,A,.2,16,.5);gMissileSpawn(b,dt,A,.15);return A.t>9;
 }
 return true}
// 飛び道具（レーザー・槍・ミサイル）の動きと当たり判定
function godHaz(b,dt){
 for(const L of GL){L.t+=dt;
  if(L.t>=L.wn&&!L.f){L.f=1;se('bf',.45,80);S.shake=Math.max(S.shake,.16)}
  if(L.t>=L.wn&&L.t<L.wn+L.fr){const dx=Math.cos(L.a),dy=Math.sin(L.a),rx=P.x-L.x,ry=P.y-L.y;if(rx*dx+ry*dy>-20&&Math.abs(rx*dy-ry*dx)<L.hw+P.r*.5)hurt(GOD.dm.laser)}}
 GL=GL.filter(L=>L.t<L.wn+L.fr+.12);
 for(const s of GS){s.t+=dt;
  if(s.st===0){const A=b.arms[s.arm],tp=gTip(b,s.arm);s.x=tp.x;s.y=tp.y;
   const ta=Math.atan2(P.y-s.y,P.x-s.x),d=Math.atan2(Math.sin(ta-s.a),Math.cos(ta-s.a));s.a+=d*Math.min(1,dt*7);A.pt=s.a;
   if(s.t>=s.aim){s.st=1;s.t=0;A.pt=null}}
  else if(s.st===1){if(s.t>=.12){s.st=2;s.t=0;se('bf',.3,100)}}
  else{s.x+=Math.cos(s.a)*s.sp*dt;s.y+=Math.sin(s.a)*s.sp*dt;
   const L=120,tx=s.x-Math.cos(s.a)*L,ty=s.y-Math.sin(s.a)*L,vx=s.x-tx,vy=s.y-ty,wx=P.x-tx,wy=P.y-ty,u=Math.max(0,Math.min(1,(wx*vx+wy*vy)/(vx*vx+vy*vy))),qx=wx-vx*u,qy=wy-vy*u;
   if(qx*qx+qy*qy<(9+P.r*.7)*(9+P.r*.7)){hurt(GOD.dm.spear);s.dead=1;burst(P.x,P.y,10,'#ffe9a0',240,.4,4)}}}
 GS=GS.filter(s=>!s.dead&&(s.st<2||(s.x>-300&&s.x<W+300&&s.y>-300&&s.y<H+300)));
 for(const m of GMS){
  if(m.t<0){m.t+=dt;continue}
  m.x+=m.vx*dt;m.y+=m.vy*dt;m.a=Math.atan2(m.vy,m.vx);
  if(Math.random()<dt*40)Q.push({x:m.x-Math.cos(m.a)*10,y:m.y-Math.sin(m.a)*10,vx:0,vy:0,t:.3,m:.3,c:Math.random()<.5?'#fa6':'#ddd',s:4});
  if(Math.hypot(P.x-m.x,P.y-m.y)<11+P.r*.7){hurt(GOD.dm.missile);m.dead=1;gMissileBoom(m);continue}
  if(m.y>=H-16){m.dead=1;gMissileBoom(m)}}
 GMS=GMS.filter(m=>!m.dead)}
// ボスの毎フレーム処理（update から呼ばれる）
function godUpdate(b,dt){
 b.t+=dt;b.f-=dt;
 if(b.egg){   // 卵：必要なだけダメージを受けると割れる
  b.crack=b.arr?Math.min(1,(b.max-b.hp)/GOD.eggNeed):0;
  if(b.arr&&b.max-b.hp>=GOD.eggNeed)hatch(b);
  return}
 if(b.ik>0)b.ik-=dt;
 if(b.form===4){g4Update(b,dt);return}
 const fl=GOD.float;
 if(b.em<1){b.em=Math.min(1,b.em+dt/GOD.emerge);const k=1-Math.pow(1-b.em,3);b.x=b.sx+(GOD.x-b.sx)*k;b.y=b.sy+(GOD.y-b.sy)*k}
 else{b.x=GOD.x+Math.sin(b.t*.55*fl.spd)*fl.x;b.y=GOD.y+Math.sin(b.t*.9*fl.spd)*fl.y+Math.sin(b.t*1.9*fl.spd)*4}   // ゆらゆら浮く
 S.rotPv={x:b.x-20,y:b.y-30};
 godArms(b,dt);
 if(Math.random()<dt*10)Q.push({x:b.x+(Math.random()-.5)*130,y:b.y+30,vx:0,vy:80,t:.8,m:.8,c:b.form===1?'#ffe9a0':'#f20a4d',s:4});
 if(b.evo){evoTick(b,dt);return}
 if(b.em<1)return;
 if(b.tr>0){b.tr-=dt;return}
 const r=(b.hp-b.off)/GOD.hp;
 if(b.form===1&&r<GOD.ph2){godForm(b,2);return}
 if(b.form===2&&r<GOD.ph3){godForm(b,3);return}
 if(b.form===3&&r<=0){evoStart(b);return}
 godHaz(b,dt);
 if(!b.atk){b.cd-=dt;if(b.cd<=0)godStart(b)}
 else if(godRun(b,dt)){b.atk=null;b.cd=GOD.rest[b.form];for(const A of b.arms)A.pt=null}
 if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage)}

// ---------------- 描画 ----------------
const GCOL=['255,236,170','255,90,70','190,80,255'];
function drawEgg(b){
 const t=b.t,k=b.crack||0,x=b.x+(b.f>0?(Math.random()-.5)*5:0),y=b.y,pu=1+.03*Math.sin(t*5)+.012*Math.sin(t*13);
 g.save();g.translate(x,y);
 if(b.arr){const lg=g.createLinearGradient(0,-y,0,0);lg.addColorStop(0,'rgba(255,240,190,.0)');lg.addColorStop(1,'rgba(255,240,190,'+(.2+.08*Math.sin(t*3))+')');g.fillStyle=lg;g.beginPath();g.moveTo(-40,-y);g.lineTo(40,-y);g.lineTo(90,70);g.lineTo(-90,70);g.closePath();g.fill()}
 const rg=g.createRadialGradient(0,0,20,0,0,240);rg.addColorStop(0,'rgba(255,220,140,'+(.4+.14*Math.sin(t*5)+.3*k)+')');rg.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,240,0,7);g.fill();
 g.scale(pu,pu);
 const path=()=>{g.beginPath();g.moveTo(0,-86);g.bezierCurveTo(46,-86,62,-20,62,18);g.bezierCurveTo(62,58,34,82,0,82);g.bezierCurveTo(-34,82,-62,58,-62,18);g.bezierCurveTo(-62,-20,-46,-86,0,-86);g.closePath()};
 path();const eg=g.createRadialGradient(-20,-30,6,0,0,110);eg.addColorStop(0,b.f>0?'#fff':'#fffdf2');eg.addColorStop(.5,b.f>0?'#fff':'#e4d8bc');eg.addColorStop(.85,'#9c8a6c');eg.addColorStop(1,'#3a2c26');g.fillStyle=eg;g.fill();
 g.save();path();g.clip();
 g.strokeStyle='rgba(120,20,40,.32)';g.lineWidth=2;g.beginPath();
 for(let i=0;i<6;i++){const a=i*1.05+.4;g.moveTo(Math.cos(a)*10,Math.sin(a)*10-8);g.bezierCurveTo(Math.cos(a)*30+12,Math.sin(a)*40,Math.cos(a)*50-10,Math.sin(a)*50+20,Math.cos(a)*62,Math.sin(a)*86)}
 g.stroke();
 const CR=[[[0,-84],[6,-50],[-4,-24],[8,0],[0,24]],[[-60,10],[-34,18],[-20,36],[-4,30]],[[58,22],[34,14],[22,40],[6,36]],[[-20,80],[-14,52],[-26,30],[-8,14]],[[24,76],[18,48],[30,28],[10,16]],[[-40,-60],[-26,-36],[-34,-14],[-12,-6]],[[42,-52],[28,-30],[38,-8],[12,-4]]];
 for(let i=0;i<CR.length;i++){const u=Math.max(0,Math.min(1,(k-i*.1)/.3));if(u<=0)continue;const pts=CR[i],n=(pts.length-1)*u;
  g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let j=1;j<=Math.floor(n);j++)g.lineTo(pts[j][0],pts[j][1]);if(n%1>0&&Math.floor(n)+1<pts.length){const p0=pts[Math.floor(n)],p1=pts[Math.floor(n)+1],f=n%1;g.lineTo(p0[0]+(p1[0]-p0[0])*f,p0[1]+(p1[1]-p0[1])*f)}
  g.strokeStyle='rgba(255,200,90,.35)';g.lineWidth=9;g.stroke();g.strokeStyle='#fff3c0';g.lineWidth=2.5;g.stroke()}
 g.restore();
 path();g.strokeStyle='rgba(30,16,16,.9)';g.lineWidth=3;g.stroke();
 g.restore()}
function drawBox(e){
 g.save();g.translate(e.x,e.y);g.rotate(Math.sin(e.t*2+e.ph)*.08);
 const rg=g.createRadialGradient(0,0,10,0,0,56);rg.addColorStop(0,'rgba(255,230,140,.45)');rg.addColorStop(1,'rgba(255,230,140,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,56,0,7);g.fill();
 const fl=e.f>0;g.fillStyle=fl?'#6a5236':'#3b2a1a';g.fillRect(-24,-20,48,40);
 g.fillStyle=fl?'#ffd27a':'#e8b64a';g.fillRect(-24,-4,48,8);g.fillRect(-4,-20,8,40);
 g.strokeStyle=fl?'#fff2c4':'#ffe08a';g.lineWidth=3;g.strokeRect(-24,-20,48,40);
 g.fillStyle='#fffbe0';g.beginPath();g.arc(0,0,6,0,7);g.fill();g.strokeStyle='#7a5410';g.lineWidth=1.5;g.stroke();
 const f=Math.max(0,e.hp)/GOD.box.hp;if(f<1){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(-22,26,44,5);g.fillStyle='#ffd24a';g.fillRect(-22,26,44*f,5)}
 g.restore();g.lineWidth=1}
function drawLaser(L){
 const len=2300,c=GCOL[Math.max(0,L.form-1)];
 g.save();g.translate(L.x,L.y);g.rotate(L.a);
 if(L.t<L.wn){const bl=.5+.5*Math.sin(L.t*30),k=Math.min(1,L.t/.15);
  g.fillStyle='rgba('+c+','+(.16+.1*bl)*k+')';g.fillRect(0,-L.hw*1.3,len,L.hw*2.6);
  g.fillStyle='rgba('+c+','+(.8+.2*bl)*k+')';g.fillRect(0,-3,len,6);
  g.fillStyle='rgba(255,255,255,'+(.7+.3*bl)*k+')';g.fillRect(0,-1.5,len,3);
  g.fillStyle='rgba(255,255,255,'+.9*k+')';g.beginPath();g.arc(0,0,10+6*bl,0,7);g.fill()}
 else{const f=Math.max(0,Math.min(1,(L.t-L.wn)/.05,(L.wn+L.fr-L.t)/.12));
  g.fillStyle='rgba('+c+','+.35*f+')';g.fillRect(0,-L.hw*2.1,len,L.hw*4.2);
  g.fillStyle='rgba('+c+','+.7*f+')';g.fillRect(0,-L.hw*1.25,len,L.hw*2.5);
  g.fillStyle='rgba(255,255,255,'+f+')';g.fillRect(0,-L.hw*.5,len,L.hw)}
 g.restore()}
function drawSpear(s){
 const c=GCOL[1];g.save();g.translate(s.x,s.y);g.rotate(s.a);
 if(s.st===0){const k=Math.min(1,s.t/s.aim);g.strokeStyle='rgba(255,230,160,'+(.25+.3*k)+')';g.lineWidth=2;g.setLineDash([10,10]);g.lineDashOffset=-S.t*60;g.beginPath();g.moveTo(0,0);g.lineTo(1400,0);g.stroke();g.setLineDash([]);
  g.fillStyle='rgba(255,240,200,'+(.5+.4*k)+')';g.beginPath();g.arc(0,0,6+10*k,0,7);g.fill();
  g.strokeStyle='rgba(255,255,255,'+(.6)+')';g.lineWidth=2;g.beginPath();g.arc(0,0,14+(1-k)*22,0,7);g.stroke()}
 else if(s.st===1){g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(0,0,16,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(1400,0);g.stroke()}
 else{const L=120,gr=g.createLinearGradient(-L,0,16,0);gr.addColorStop(0,'rgba(255,200,120,0)');gr.addColorStop(.7,'rgba(255,235,170,.75)');gr.addColorStop(1,'rgba(255,255,255,1)');
  g.fillStyle=gr;g.beginPath();g.moveTo(18,0);g.lineTo(-L*.12,-7);g.lineTo(-L,-1.5);g.lineTo(-L,1.5);g.lineTo(-L*.12,7);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;g.beginPath();g.moveTo(14,0);g.lineTo(-L*.7,0);g.stroke();
  g.fillStyle='rgba(255,160,90,.18)';g.beginPath();g.ellipse(-L*.3,0,L*.7,14,0,0,7);g.fill()}
 g.restore();g.lineWidth=1}
function drawMissile(m){
 if(m.t<0){const a=Math.min(1,(m.t+.55)/.15),bl=.5+.5*Math.sin(S.t*26+m.x);g.strokeStyle='rgba(255,70,60,'+(.35+.3*bl)*a+')';g.lineWidth=2;g.beginPath();g.moveTo(m.x,0);g.lineTo(m.x,52);g.stroke();
  g.fillStyle='rgba(255,90,70,'+(.6+.4*bl)*a+')';g.beginPath();g.moveTo(m.x-9,56);g.lineTo(m.x+9,56);g.lineTo(m.x,72);g.closePath();g.fill();g.lineWidth=1;return}
 g.save();g.translate(m.x,m.y);g.rotate(m.a);
 g.fillStyle='rgba(255,150,60,.9)';g.beginPath();g.moveTo(-8,0);g.lineTo(-24-Math.random()*8,-4);g.lineTo(-24-Math.random()*8,4);g.closePath();g.fill();
 g.fillStyle='#e8e4ee';g.strokeStyle='#2a2430';g.lineWidth=1.5;g.fillRect(-9,-4,18,8);g.strokeRect(-9,-4,18,8);
 g.fillStyle='#d83a3a';g.beginPath();g.moveTo(9,-4);g.lineTo(18,0);g.lineTo(9,4);g.closePath();g.fill();g.stroke();
 g.fillStyle='#a02a2a';g.fillRect(-9,-7,5,3);g.fillRect(-9,4,5,3);
 g.restore();g.lineWidth=1}
function drawGP(){
 for(const p of GP){
  if(p.k==='shard'){g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=Math.max(0,Math.min(1,p.t/.5));g.fillStyle='#efe3c4';g.strokeStyle='#6a5a44';g.lineWidth=1.5;g.beginPath();g.moveTo(-p.s,-p.s*.4);g.lineTo(p.s*.8,-p.s*.6);g.lineTo(p.s*.3,p.s*.7);g.closePath();g.fill();g.stroke();g.restore()}
  else if(p.k==='ring'){const u=1-p.t/p.m;g.strokeStyle='rgba('+p.c+','+(1-u)+')';g.lineWidth=8*(1-u)+1;g.beginPath();g.arc(p.x,p.y,40+u*(p.rm||520),0,7);g.stroke();g.lineWidth=1}}
 g.globalAlpha=1}
function drawGodBody(b,dead){
 const t=b.t,form=b.form,em=b.em,k=1-Math.pow(1-em,3),sc=.3+.7*k;
 const fl=b.f>0||dead||(b.evo&&(b.evo.t*14|0)%2===1),v=dead||(b.evo&&(b.evo.t*14|0)%2===1)?'w':b.f>0?'h':b.burn>0&&(S.t*10|0)%2?'o':b.poi>0?'g':'n';
 const col=GCOL[form-1];
 let al=Math.min(1,em*3);if(dead)al*=Math.max(0,1-S.bd/4.4);
 const sh=b.evo?Math.min(1,b.evo.t/GOD.flashAt)*7:0;
 g.save();g.translate(b.x+(dead?(Math.random()-.5)*8:0)+(Math.random()-.5)*sh,b.y+(dead?(Math.random()-.5)*8:0)+(Math.random()-.5)*sh);g.scale(sc,sc);g.rotate(Math.sin(t*.7)*.05);
 // 後光のような光の筋とオーラ（画像は足していない。光の演出だけ）
 g.globalAlpha=al;
 for(let i=0;i<14;i++){const a=i*.4488+t*(form===3?-.25:.12),w=.05+.02*Math.sin(t+i);g.fillStyle='rgba('+col+','+(.03+.02*Math.sin(t*2+i))+')';g.beginPath();g.moveTo(0,-20);g.lineTo(Math.cos(a-w)*620,-20+Math.sin(a-w)*620);g.lineTo(Math.cos(a+w)*620,-20+Math.sin(a+w)*620);g.closePath();g.fill()}
 const ag=g.createRadialGradient(0,-20,30,0,-20,300+20*Math.sin(t*3));ag.addColorStop(0,'rgba('+col+',.38)');ag.addColorStop(1,'rgba('+col+',0)');g.fillStyle=ag;g.beginPath();g.arc(0,-20,330,0,7);g.fill();
 if(!(GIM.head&&GIM.body&&GIM.leg&&GIM.arm)){g.fillStyle='#ddd';g.beginPath();g.arc(0,0,b.r,0,7);g.fill();g.restore();return}
 // 腕（胴体の後ろから生える。第二形態で4本、第三形態で6本）
 for(let i=5;i>=0;i--){const A=b.arms[i],u=i<form*2?Math.min(1,A.gt):0;if(u<=.02)continue;
  const L=GOD.armLen*u,Hd=L*96/450;
  g.save();g.translate(A.ax,A.ay);g.rotate(A.ang-Math.PI);g.drawImage(GIM.arm[v],-L+8,-Hd/2,L,Hd);g.restore()}
 // 脚
 g.save();g.translate(0,82);g.rotate(Math.sin(t*1.1)*.035+Math.sin(t*.8)*.07);g.drawImage(GIM.leg[v],-39.5,0,79,190);g.restore();
 // 体
 const br=1+.012*Math.sin(t*2.6);g.save();g.scale(br,br);g.drawImage(GIM.body[v],-79.5,-100,159,200);g.restore();
 // 頭（ときどきカクッと傾く。第二形態からは残像がずれて重なる）
 const tw=Math.pow(Math.max(0,Math.sin(t*1.7)),30)*(Math.sin(t*.37)>0?1:-1)*.35;
 g.save();g.translate(0,-88);g.rotate(Math.sin(t*.9)*.05+tw);
 if(form>=2){g.globalAlpha=al*(.14+.06*form);for(const sg of [-1,1])g.drawImage(GIM.head[v],-45+sg*(10+8*Math.sin(t*3+sg)),-99+sg*3,90,100);g.globalAlpha=al}
 g.drawImage(GIM.head[v],-45,-99,90,100);
 g.restore();
 if(b.evo){const e=Math.min(1,b.evo.t/GOD.flashAt),gr=g.createRadialGradient(0,-20,10,0,-20,260+200*e);gr.addColorStop(0,'rgba(255,255,255,'+.9*e+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,-20,460,0,7);g.fill()}
 g.restore();g.globalAlpha=1}
function drawGod(b){
 const dead=S.state==='bossdie';
 for(const e of E)if(e.k==='box'&&!dead)drawBox(e);
 if(!dead)for(const L of GL)drawLaser(L);
 if(b.egg)drawEgg(b);else if(b.form===4)drawBoss4(b,dead);else drawGodBody(b,dead);
 if(!dead){for(const m of GMS)drawMissile(m);for(const s of GS)drawSpear(s);if(b.form===4)g4DrawHaz()}
 drawGP();g4DrawBlood()}
function godHud(b){
 if(b.egg){if(b.arr)txt('卵を壊せ！',W/2,44,22,'center','rgba(255,233,160,'+(.7+.3*Math.sin(S.t*6))+')');return}
 if(b.form===4){g4Hud(b);return}
 const r=Math.max(0,b.hp-b.off)/GOD.hp,x=250,w=460,cl=['#e8c24a','#e0503a','#c020ff'][b.form-1];
 g.fillStyle='rgba(10,6,20,.5)';g.fillRect(x-8,8,w+16,46);
 g.fillStyle='#333';g.fillRect(x,14,w,14);g.fillStyle=cl;g.fillRect(x,14,w*r,14);
 g.fillStyle='rgba(0,0,0,.85)';g.fillRect(x+w*GOD.ph3-1,12,2,18);g.fillRect(x+w*GOD.ph2-1,12,2,18);
 txt('異形の神　第'+['一','二','三'][b.form-1]+'形態',W/2,46,13,'center')}

// ---------------- 既存の処理へのつなぎ込み ----------------
{const _u0=update;update=function(dt){if(S.stg===7&&S.state==='play')churchTick(dt);return _u0.call(this,dt)}}
{const _sr0=startRun;startRun=function(){_sr0();if(S.stg===7)churchInit()}}
{const _ub0=uiBtns;uiBtns=function(){
 const r=_ub0();
 if(S.state==='stage'){let i=0;for(const b of r)if(b.t&&String(b.t).startsWith('STAGE ')){b.x=10+i*104;b.w=100;b.fs=10;i++}
  r.push({x:10+i*104,y:56,w:100,h:36,fs:10,t:'STAGE 10 大聖堂',fn:()=>{selStage=7},sel:selStage===7})}
 return r}}
{const _bd0=bossDie;bossDie=function(dt){if(S.stg===7)g4DeadTick(dt);return _bd0.call(this,dt)}}

// ============================================================
//  第四形態（最終形態）― 顔パーツの寄せ集めでできた、巨大でカラフルなボス
//  ・部位：肩(オレンジ)／顔(ピンク)／腕(水色)／触手(黄緑)／腹(紫)。部位ごとに体力があり、壊すと攻撃できなくなる
//  ・攻撃するとき、使う部位が光る。体力が60%以下になると2つの部位を同時に使う
//  ・数値は GOD（hp4 / partHp / chip / g4warn / g4dur / g4rest）で調整できます
// ============================================================
const G4D={};for(const k in GOD.dm)G4D[k]=Math.round(GOD.dm[k]*GOD.dm4);
function g4In(b){let d=0;for(const e of b.pp||[])if(!e.alive)d++;return Math.min(GOD.rage.max,1+(1-Math.max(0,b.hp)/b.max)*GOD.rage.lost+d*GOD.rage.dead)}
const G4C={miss:'255,140,30',face:'255,90,170',arm:'90,200,255',tent:'170,230,40',belly:'175,85,235'};
const G4N={miss:'肩',face:'顔',arm:'腕',tent:'触手',belly:'腹'};
const G4CI={miss:8,face:9,arm:10,tent:11,belly:12};
const G4RGB=['240,60,60','255,150,40','245,225,60','90,210,90','60,210,220','70,100,240','160,70,220','240,70,190','255,140,30','255,90,170','90,200,255','170,230,40','175,85,235','0,0,0'];
// 部位の位置（ボス中心からの距離。マイナスがプレイヤー側）
const PSPEC=[
 {type:'miss',x:-150,y:-75,r:85},
 {type:'face',x:-80,y:-195,r:90},
 {type:'arm',x:-175,y:58,r:72},
 {type:'belly',x:-70,y:138,r:78},
 {type:'tent',x:-270,y:170,ax:-110,ay:190,r:52},
 {type:'tent',x:-290,y:-125,ax:-150,ay:-140,r:52}];
// 目の位置（own = その部位に付いている目。-1 は胴体）
const G4EYE=[
 {x:20,y:-70,r:32,own:-1},{x:-20,y:30,r:22,own:-1},{x:95,y:-15,r:36,own:-1},{x:120,y:95,r:26,own:-1},{x:55,y:165,r:30,own:-1},
 {x:130,y:-125,r:24,own:-1},{x:-35,y:-30,r:17,own:-1},{x:160,y:40,r:20,own:-1},{x:25,y:225,r:23,own:-1},{x:75,y:60,r:19,own:-1},
 {x:-122,y:-222,r:28,own:1},{x:-45,y:-224,r:28,own:1},
 {x:-178,y:-100,r:20,own:0},{x:-118,y:-52,r:16,own:0},
 {x:-196,y:38,r:16,own:2},{x:-92,y:118,r:19,own:3},{x:-46,y:158,r:14,own:3},
 {x:-62,y:-118,r:15,own:-1},{x:172,y:-58,r:14,own:-1},{x:62,y:-196,r:16,own:-1},{x:104,y:172,r:15,own:-1},{x:-8,y:102,r:13,own:-1},{x:152,y:150,r:17,own:-1}];
const G4IR=[['#f4ee3c','#c4440e'],['#ff7a3a','#7a1208'],['#b6f23c','#2e6a10'],['#e8f0d8','#7a8a9a'],['#ff4a6a','#6a0820']];
// 肩のミサイル発射台（18本）
const G4L=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++)G4L.push({ox:-55+c*22,oy:-40+r*32,a:(c-2.5)*.12,fl:0});

// ---- 顔パーツの素材（assets/boss_parts.png に切り出した、髪・眉・鼻・口・頬・あご）と、色を付けたコピー ----
const GAR={hair:[0,0,230,144],hairL:[232,0,57,230],hairR:[291,0,58,230],brow:[351,0,200,53],nose:[553,0,230,220],mouth:[0,232,260,130],cheekL:[262,232,223,230],cheekR:[487,232,223,230],chin:[712,232,180,82]};
const GA=new Image();let GAok=false;GA.onload=()=>{GAok=true};GA.src='assets/boss_parts.png';
const G4T={};
function g4Get(n,ci){
 if(!GAok)return null;const k=n+ci;let c=G4T[k];if(c)return c;
 const r=GAR[n];c=mkCv(r[2],r[3]);const x=c.getContext('2d');
 x.drawImage(GA,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);
 x.globalCompositeOperation=ci===13?'multiply':'color';x.fillStyle='rgb('+G4RGB[ci]+')';x.fillRect(0,0,r[2],r[3]);
 if(ci<8){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(10,0,20,.28)';x.fillRect(0,0,r[2],r[3])}
 x.globalCompositeOperation='destination-in';x.drawImage(GA,r[0],r[1],r[2],r[3],0,0,r[2],r[3]);
 G4T[k]=c;return c}
function g4P(n,ci,x,y,w,rot,fl){
 const c=g4Get(n,ci);if(!c)return;const h=w*c.height/c.width;
 g.save();g.translate(x,y);g.rotate(rot);if(fl)g.scale(-1,1);g.drawImage(c,-w/2,-h/2,w,h);g.restore()}
function g4Rng(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const G4PN=['hair','hairL','hairR','brow','nose','mouth','cheekL','cheekR','chin'];
function g4Gen(rn,cx,cy,rx,ry,n,w0,w1,cis){
 const a=[];let tr=0;
 while(a.length<n&&tr<n*40){tr++;const x=rn()*2-1,y=rn()*2-1;if(x*x+y*y>1)continue;
  a.push({n:G4PN[rn()*G4PN.length|0],x:cx+x*rx,y:cy+y*ry,w:w0+rn()*(w1-w0),r:rn()*6.283,ci:cis[rn()*cis.length|0],ph:rn()*6.283,fl:rn()<.5})}
 return a.sort((p,q)=>q.w-p.w)}
function g4Pcs(list,t,wob){
 for(const p of list){
  const ox=Math.sin(t*(.9+p.ph*.12)+p.ph)*wob,oy=Math.cos(t*(.8+p.ph*.09)+p.ph*2)*wob,rr=p.r+Math.sin(t*1.1+p.ph)*.08;
  g4P(p.n,13,p.x+ox,p.y+oy,p.w*1.12,rr,p.fl);
  g4P(p.n,p.ci,p.x+ox,p.y+oy,p.w,rr,p.fl)}}
const G4PC={};
{const rn=g4Rng(20261122);
 G4PC.core=g4Gen(rn,20,-10,185,235,46,70,170,[0,1,2,3,4,5,6,7]);
 G4PC.miss=g4Gen(rn,-150,-75,60,50,13,50,95,[8]);
 G4PC.arm=g4Gen(rn,-170,25,40,70,12,55,95,[10]);
 G4PC.belly=g4Gen(rn,-70,138,52,48,12,50,95,[12]);}
// 胴体の肉の塊（最初に1回だけ描いて使い回す）
let G4K=null;
function g4Cache(){
 if(G4K)return G4K;
 const c=mkCv(700,760),x=c.getContext('2d'),ox=350,oy=380,rn=g4Rng(77);
 for(let i=0;i<10;i++){const a=i/10*6.283+rn()*.4;x.fillStyle='#e8dcc4';x.strokeStyle='#2a1a22';x.lineWidth=3;
  const bx=ox+20+Math.cos(a)*205,by=oy-10+Math.sin(a)*255;x.beginPath();x.moveTo(bx+Math.cos(a+1.57)*18,by+Math.sin(a+1.57)*18);x.lineTo(bx+Math.cos(a)*54,by+Math.sin(a)*54);x.lineTo(bx+Math.cos(a-1.57)*18,by+Math.sin(a-1.57)*18);x.closePath();x.fill();x.stroke()}
 for(let i=0;i<24;i++){const a=rn()*6.283,d=Math.sqrt(rn()),bx=ox+20+Math.cos(a)*d*165,by=oy-10+Math.sin(a)*d*215,r=62+rn()*72,h=rn()*360;
  const gr=x.createRadialGradient(bx-r*.25,by-r*.25,r*.1,bx,by,r);gr.addColorStop(0,'hsl('+h+',55%,40%)');gr.addColorStop(1,'hsl('+h+',60%,13%)');
  x.fillStyle=gr;x.beginPath();x.arc(bx,by,r,0,7);x.fill();x.strokeStyle='#150a1c';x.lineWidth=5;x.stroke()}
 x.lineCap='round';x.lineJoin='round';
 for(let i=0;i<28;i++){x.strokeStyle='rgba(150,10,50,'+(.25+rn()*.3)+')';x.lineWidth=2+rn()*4;x.beginPath();let px=ox+20+(rn()-.5)*320,py=oy-10+(rn()-.5)*420;x.moveTo(px,py);for(let j=0;j<5;j++){px+=(rn()-.5)*90;py+=(rn()-.5)*90;x.lineTo(px,py)}x.stroke()}
 G4K={c,ox,oy};return G4K}

// ---- 目（ところどころに付いていて、黒目がせわしなく動く。ときどきまばたきする）----
function g4DrawEye(E){
 // つり上がった細い目：腫れたまぶた・血走った白目・小さな瞳・濁った虹彩
 const c=E.c,R=E.r*1.22,ry=Math.max(1.2,E.r*.56*(1-.94*c)),tm=performance.now()/1000;
 g.save();g.translate(E.x,E.y+(E.tw?Math.sin(tm*13+E.vs*3)*E.tw:0));g.scale(E.sd,1);g.rotate(E.tl);
 const shape=()=>{g.beginPath();g.moveTo(-R,-ry*.5);g.bezierCurveTo(-R*.4,-ry*1.9,R*.35,-ry*1.5,R*.92,ry*.5);g.bezierCurveTo(R*.4,ry*1.5,-R*.4,ry*.7,-R,-ry*.5);g.closePath()};
 // 腫れた肉と目の下のクマ
 g.fillStyle='#7a2b4a';g.strokeStyle='#1c0814';g.lineWidth=3;g.beginPath();g.ellipse(0,0,R+9,ry*1.5+10,0,0,7);g.fill();g.stroke();
 g.fillStyle='rgba(28,0,24,.6)';g.beginPath();g.ellipse(R*.05,ry*.95+3,R*.85,ry*.6+5,0,0,Math.PI);g.fill();
 g.strokeStyle='rgba(30,4,20,.65)';g.lineWidth=1.4;g.beginPath();for(let i=-1;i<=1;i++){g.moveTo(-R*.6+i*R*.5,-ry*1.5-7);g.lineTo(-R*.45+i*R*.5,-ry*1.5-2)}g.stroke();
 g.save();shape();g.clip();
 let gr=g.createRadialGradient(0,0,2,0,0,R);gr.addColorStop(0,'#efe6a8');gr.addColorStop(1,'#bda24c');g.fillStyle=gr;g.fillRect(-R-3,-ry*2.4,R*2+6,ry*4.8);
 // 血管
 g.strokeStyle='rgba(205,16,40,'+(.6+.25*Math.sin(tm*3+E.vs))+')';g.lineWidth=1.3;g.beginPath();
 for(let i=0;i<10;i++){const a=E.vs+i*.63,ex=Math.cos(a)*R*1.1,ey=Math.sin(a)*ry*1.7;g.moveTo(ex,ey);
  for(let j=1;j<=3;j++)g.lineTo(ex*(1-j*.22)+Math.sin(a*5+j*2.1)*4,ey*(1-j*.22)+Math.cos(a*3+j*1.7)*3)}g.stroke();
 if(c<.8){
  // 虹彩（大きく、まぶたに半分隠れる）と、小さな瞳
  const ir=E.r*.64,ix=E.px*(R-ir*.45),iy=E.py*ry*.6,ic=G4IR[E.ic];
  gr=g.createRadialGradient(ix,iy,2,ix,iy,ir);gr.addColorStop(0,ic[0]);gr.addColorStop(.75,ic[1]);gr.addColorStop(1,'#1c0814');
  g.fillStyle=gr;g.beginPath();g.arc(ix,iy,ir,0,7);g.fill();
  g.strokeStyle='rgba(40,8,20,.5)';g.lineWidth=1;g.beginPath();for(let i=0;i<14;i++){const a=i*.449+E.vs;g.moveTo(ix+Math.cos(a)*ir*.35,iy+Math.sin(a)*ir*.35);g.lineTo(ix+Math.cos(a)*ir*.92,iy+Math.sin(a)*ir*.92)}g.stroke();
  const pr=ir*(.28+.05*Math.sin(tm*7+E.vs));g.fillStyle='#050207';g.beginPath();
  if(E.sl)g.ellipse(ix,iy,pr*.42,ir*.82,0,0,7);else g.arc(ix,iy,pr,0,7);g.fill();
  if(E.dbl){g.beginPath();g.arc(ix-ir*.5,iy+ry*.15,pr*.62,0,7);g.fill()}
  g.fillStyle='rgba(255,250,220,.22)';g.beginPath();g.ellipse(ix-ir*.3,iy-ir*.35,ir*.22,ir*.1,-.5,0,7);g.fill()}
 // 怒ったような上まぶた（外側が高く、内側へ斜めに垂れる）
 g.fillStyle='#4a1630';g.beginPath();g.moveTo(-R-6,-ry*3);g.lineTo(R+6,-ry*3);g.lineTo(R+6,-ry*.05);g.lineTo(-R-6,-ry*.95);g.closePath();g.fill();
 g.strokeStyle='#14040c';g.lineWidth=3.4;g.beginPath();g.moveTo(-R-6,-ry*.95);g.lineTo(R+6,-ry*.05);g.stroke();
 g.restore();
 shape();g.strokeStyle='#14040c';g.lineWidth=3.6;g.stroke();
 // 下まぶたからたれる粘液
 if(E.dr){const L=8+E.r*.5+9*(.5+.5*Math.sin(tm*1.4+E.vs)),x0=R*.15;g.strokeStyle='rgba(150,205,40,.8)';g.lineWidth=2.4;g.beginPath();g.moveTo(x0,ry*.8+2);g.lineTo(x0+Math.sin(tm*2+E.vs)*1.5,ry*.8+2+L);g.stroke();
  g.fillStyle='rgba(170,220,60,.85)';g.beginPath();g.arc(x0+Math.sin(tm*2+E.vs)*1.5,ry*.8+3+L,2.8,0,7);g.fill()}
 g.restore()}
function g4Eyes(b,dt){
 for(const E of b.eyes){
  E.ts-=dt;
  if(E.ts<=0){E.ts=.07+Math.random()*.38;
   if(Math.random()<.4){const dx=P.x-(b.x+E.x),dy=P.y-(b.y+E.y),l=Math.hypot(dx,dy)||1;E.tx=dx/l;E.ty=dy/l}
   else{const a=Math.random()*6.283,r=Math.sqrt(Math.random());E.tx=Math.cos(a)*r;E.ty=Math.sin(a)*r}}
  const k=Math.min(1,dt*20);E.px+=(E.tx-E.px)*k;E.py+=(E.ty-E.py)*k;
  E.nb-=dt;if(E.nb<=0&&E.bl<=0){E.bl=.2;E.nb=1.4+Math.random()*4;if(Math.random()<.25)E.nb=.25}
  if(E.bl>0){E.bl-=dt;E.c=Math.max(0,Math.sin(Math.PI*(1-Math.max(0,E.bl)/.2)))}else E.c=0}}

// ---- 部位の作成・破壊 ----
const G4S=.86;   // 第四形態の大きさ
function g4Sc(b){return G4S*(b.intro<1?.38+.62*(1-Math.pow(1-b.intro,3)):1)}
function g4MakeParts(b){
 b.pp=PSPEC.map((s,i)=>{const hp=GOD.partHp[s.type];
  const e={k:'gpart',gk:s.type,gid:i,gx:s.x,gy:s.y,x:b.x+s.x,y:b.y+s.y,r:s.r,hp,gmx:hp,glast:hp,t:0,ph:Math.random()*6,cd:1e9,f:0,slow:0,frz:0,burn:0,ik:GOD.intro4+.4,alive:true,spec:s,
   tm:'idle',tt:0,tlx:s.x,tly:s.y,aimx:s.x,aimy:s.y,fx:0,fy:0,hit:0,lockT:.9};
  E.push(e);return e});
 b.eyes=G4EYE.map(e=>{const cx0=e.own>=0?PSPEC[e.own].x:20;return Object.assign({px:0,py:0,tx:0,ty:0,ts:Math.random()*.4,bl:0,c:0,nb:.5+Math.random()*4,vs:Math.random()*6,
  sd:e.x<cx0?1:-1,tl:.3+Math.random()*.3,ic:Math.random()*G4IR.length|0,sl:Math.random()<.55,dbl:Math.random()<.14,dr:Math.random()<.4,tw:Math.random()<.3?1.1:0},e)})}
function g4Alive(b,k){for(const e of b.pp)if(e.alive&&e.gk===k)return true;return false}
function g4BloodBurst(x,y,n,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.2+Math.random()*.8);GB.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.25,t:1.2+Math.random()*1.2,m:2.4,h:Math.random()*360,s:2.5+Math.random()*4})}}
function partBreak(e){
 const b=S.boss;e.alive=false;e.hp=0;
 se('exp',.7,0);S.shake=Math.max(S.shake,.6);S.wf=Math.max(S.wf||0,.2);
 if(!b||!b.pp)return;
 const sc=g4Sc(b),x=e.gk==='tent'?b.x+e.tlx*sc:b.x+e.gx*sc,y=e.gk==='tent'?b.y+e.tly*sc:b.y+e.gy*sc;
 g4BloodBurst(x,y,110,520);burst(x,y,26,'#fff',420,.7,6);Z.push({x,y,r:e.r*1.6,t:.35,k:'b'});
 GP.push({k:'ring',x,y,t:.7,m:.7,c:G4C[e.gk],rm:260});
 for(const A of b.atks||[])if(A.k===e.gk&&!g4Alive(b,e.gk))A.done=1;
 S.bt1=G4N[e.gk]+'を破壊！';S.bt2='虹色の血が噴き出した';S.ban=1.2}

// ---- 進化の演出（第三形態を倒した直後）----
function evoStart(b){
 b.evo={t:0,rn:0,fl:0};b.ik=99;b.atk=null;b.tr=0;
 for(const A of b.arms)A.pt=null;
 EB=[];BM=[];GL=[];GS=[];GMS=[];GBM=[];GB2=[];
 S.bt1='……';S.bt2='神の身体が、ざわめき始める';S.ban=2.6;se('beamc',.6,100)}
function evoTick(b,dt){
 const e=b.evo;e.t+=dt;
 S.shake=Math.max(S.shake,.25+.5*Math.min(1,e.t/GOD.flashAt));
 if(Math.random()<dt*45)Q.push({x:b.x+(Math.random()-.5)*180,y:b.y+(Math.random()-.5)*300,vx:(Math.random()-.5)*60,vy:-120-Math.random()*160,t:.7,m:.7,c:Math.random()<.5?'#fff':'#fd8',s:5});
 if((e.t*2.2|0)!==e.rn){e.rn=e.t*2.2|0;GP.push({k:'ring',x:b.x,y:b.y,t:.9,m:.9,c:'255,255,255',rm:620});se('bc',.5,80)}
 if(!e.fl&&e.t>=GOD.flashAt){e.fl=1;g4Swap(b)}}
function g4Swap(b){
 S.wf=2;S.shake=1.4;se('exp',1,0);se('beamf',.8,100);
 b.evo=null;b.form=4;b.hp=GOD.hp4;b.max=GOD.hp4;b.off=0;b.r=120;b.intro=0;b.ik=GOD.intro4+.4;
 b.x=GOD.x4;b.y=GOD.y4;b.atks=[];b.cd=1.4;b.lastk=null;b.gl={miss:0,face:0,arm:0,tent:0,belly:0};b.mo=0;b.bo=0;
 g4MakeParts(b);
 g4BloodBurst(b.x,b.y,220,640);
 GP.push({k:'ring',x:b.x,y:b.y,t:1.1,m:1.1,c:'255,255,255',rm:900},{k:'ring',x:b.x,y:b.y,t:1.4,m:1.4,c:'255,90,170',rm:760},{k:'ring',x:b.x,y:b.y,t:1.7,m:1.7,c:'90,200,255',rm:640});
 burst(b.x,b.y,60,'#fff',520,1,7);Z.push({x:b.x,y:b.y,r:420,t:.6,k:'b'});
 S.bt1='最終形態';S.bt2='異形の神、真の姿';S.ban=3.6}

// ---- 毎フレームの処理 ----
function g4Update(b,dt){
 if(b.intro<1)b.intro=Math.min(1,b.intro+dt/GOD.intro4);
 b.x=GOD.x4+Math.sin(b.t*.5)*14;b.y=GOD.y4+Math.sin(b.t*.85)*22+Math.sin(b.t*1.9)*3;b.r=120*g4Sc(b);
 S.rotPv={x:b.x-20,y:b.y-30};
 g4Parts(b,dt);g4Eyes(b,dt);
 for(const k in b.gl){const tg=b.atks.some(A=>!A.done&&A.k===k)?1:0;b.gl[k]+=(tg-b.gl[k])*Math.min(1,dt*(tg?8:4))}
 b.mo+=((b.gl.face>.5?1:0)-b.mo)*Math.min(1,dt*6);b.bo+=((b.gl.belly>.5?1:0)-b.bo)*Math.min(1,dt*6);
 for(const L of G4L)if(L.fl>0)L.fl-=dt*4;
 // 部位へのダメージは、一部が本体の体力にも入る
 let chip=0;for(const e of b.pp){const d=e.glast-e.hp;if(d>0)chip+=d*GOD.chip;e.glast=e.hp}
 if(chip>0&&b.ik<=0)b.hp-=chip;
 if(b.intro<1)return;
 g4Bounce();
 if(!b.atks.length){b.cd-=dt;if(b.cd<=0)g4Start(b)}
 else{let all=true;for(const A of b.atks){if(!A.done&&g4Run(b,A,dt))A.done=1;if(!A.done)all=false}if(all){b.atks=[];b.cd=GOD.g4rest}}
 g4Haz(b,dt);
 const sc=1;
 if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r*.8)hurt(CFG.boss.contactDamage);
 for(const e of b.pp)if(e.alive&&e.gk!=='tent'&&Math.hypot(e.x-P.x,e.y-P.y)<e.r*.85+P.r*.8)hurt(CFG.boss.contactDamage)}
function g4Parts(b,dt){
 const sc=g4Sc(b);
 for(const e of b.pp){
  if(e.ik>0)e.ik-=dt;
  if(!e.alive){if(Math.random()<dt*22){const sx=e.gk==='tent'?e.tlx:e.gx,sy=e.gk==='tent'?e.tly:e.gy;GB.push({x:b.x+sx*sc+(Math.random()-.5)*20,y:b.y+sy*sc+(Math.random()-.5)*20,vx:(Math.random()-.5)*140,vy:-60-Math.random()*220,t:1.2+Math.random(),m:2.2,h:Math.random()*360,s:2.5+Math.random()*3.5})}continue}
  e.t+=dt;e.r=e.spec.r*sc;
  if(e.gk!=='tent'){e.x=b.x+e.gx*sc+Math.sin(b.t*1.2+e.ph)*4;e.y=b.y+e.gy*sc+Math.cos(b.t*1.0+e.ph)*4;continue}
  // 触手：待機 → ロックオン → 固定 → 突き刺し → 戻る
  const s=e.spec,ix=s.x+Math.sin(b.t*1.3+e.ph)*24,iy=s.y+Math.cos(b.t*1.1+e.ph*1.7)*28;
  if(e.tm==='idle'){const k=Math.min(1,dt*3);e.tlx+=(ix-e.tlx)*k;e.tly+=(iy-e.tly)*k}
  else if(e.tm==='lock'){e.tt+=dt;const gx=(P.x-b.x)/sc,gy=(P.y-b.y)/sc,k=Math.min(1,dt*7);e.aimx+=(gx-e.aimx)*k;e.aimy+=(gy-e.aimy)*k;
   const px=s.ax+(e.aimx-s.ax)*.5,py=s.ay+(e.aimy-s.ay)*.5,k2=Math.min(1,dt*5);e.tlx+=(px-e.tlx)*k2;e.tly+=(py-e.tly)*k2;
   if(e.tt>=e.lockT){e.tm='frz';e.tt=0;se('bc',.5,60)}}
  else if(e.tm==='frz'){e.tt+=dt;if(e.tt>=.26){e.tm='strike';e.tt=0;e.fx=e.tlx;e.fy=e.tly;e.hit=0;se('bf',.5,60);
   const bx=b.x+e.aimx*sc,by=b.y+e.aimy*sc,o=Math.random()*6.283;for(let k=0;k<10;k++)fireH(bx,by,o+k*.6283,150+g4In(b)*20,G4D.bullet,95,null)}}
  else if(e.tm==='strike'){e.tt+=dt;const u=Math.min(1,e.tt/.15),k=1-Math.pow(1-u,3);e.tlx=e.fx+(e.aimx-e.fx)*k;e.tly=e.fy+(e.aimy-e.fy)*k;
   if(!e.hit&&u>=.55){const ax=b.x+s.ax*sc,ay=b.y+s.ay*sc,tx=b.x+e.tlx*sc,ty=b.y+e.tly*sc;
    if(g4SegD(P.x,P.y,ax,ay,tx,ty)<22+P.r*.6){e.hit=1;hurt(G4D.tent);if(!(P.poi>0))P.pk=0;P.poi=Math.max(P.poi||0,GOD.g4poison);burst(P.x,P.y,12,'#9d4',240,.5,5)}}
   if(e.tt>=.5){e.tm='ret';e.tt=0}}
  else if(e.tm==='ret'){e.tt+=dt;const k=Math.min(1,dt*5);e.tlx+=(ix-e.tlx)*k;e.tly+=(iy-e.tly)*k;if(e.tt>=.4)e.tm='idle'}
  e.x=b.x+e.tlx*sc;e.y=b.y+e.tly*sc}}
function g4SegD(px,py,x1,y1,x2,y2){const vx=x2-x1,vy=y2-y1,wx=px-x1,wy=py-y1,l=vx*vx+vy*vy,u=l?Math.max(0,Math.min(1,(wx*vx+wy*vy)/l)):0;return Math.hypot(wx-vx*u,wy-vy*u)}
// 壁で1回だけ跳ね返る弾
function g4Bounce(){
 for(const q of EB)if(q.bn>0){
  if(q.y<5&&q.vy<0){q.vy=-q.vy;q.bn--}else if(q.y>H-5&&q.vy>0){q.vy=-q.vy;q.bn--}
  else if(q.x<5&&q.vx<0){q.vx=-q.vx;q.bn--}else if(q.x>W-5&&q.vx>0){q.vx=-q.vx;q.bn--}}}
function g4Blood(dt){
 for(const p of GB){p.t-=dt;p.vy+=640*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 GB=GB.filter(p=>p.t>0&&p.y<H+20)}

// ---- 攻撃の選択と実行 ----
function g4Start(b){
 const ty=[];for(const e of b.pp)if(e.alive&&!ty.includes(e.gk))ty.push(e.gk);
 let list;
 if(!ty.length)list=['panic'];
 else{
  const dual=b.hp/b.max<=GOD.ph60&&ty.length>=2;
  let pool=ty.filter(k=>!(b.lastk||[]).includes(k));if(pool.length<(dual?2:1))pool=ty.slice();
  for(let i=pool.length-1;i>0;i--){const j=Math.random()*(i+1)|0,t=pool[i];pool[i]=pool[j];pool[j]=t}
  list=pool.slice(0,dual?2:1)}
 b.lastk=list;
 const dn=list.length>1?.85:1;
 b.atks=list.map(k=>({k,t:0,dur:GOD.g4dur,dn,k1:0,k2:0,k3:0,k4:0,k5:0,k6:0,n:0,sa:Math.random()*6.28,done:0}));
 const sc=1;
 for(const A of b.atks)for(const e of b.pp)if(e.alive&&e.gk===A.k)GP.push({k:'ring',x:e.x,y:e.y,t:.7,m:.7,c:G4C[A.k],rm:170});
 se('beamc',.4,100)}
function g4Part(b,k){for(const e of b.pp)if(e.alive&&e.gk===k)return e;return null}
function g4Run(b,A,dt){
 A.t+=dt;
 if(A.k!=='panic'&&!g4Alive(b,A.k))return true;
 if(A.t<GOD.g4warn)return false;
 const it=g4In(b),dn=A.dn*it,sv=1+(it-1)*.3,dm=G4D;   // 体力が減る／部位が壊れるほど、攻撃が激しくなる
 switch(A.k){
  case 'miss':{   // 肩：弾道ミサイル（打ち上げて、プレイヤーの位置へ落ちる）＋上からのミサイル
   const sh=g4Part(b,'miss'),sc=g4Sc(b);
   A.k1-=dt;if(A.k1<=0&&sh){A.k1=.15/dn;const i=A.n++%18,L=G4L[i],px=sh.x+L.ox*sc,py=sh.y+L.oy*sc,sp0=A.n%4===0?0:1,
     tx=Math.max(40,Math.min(W-40,P.x+(Math.random()-.5)*280*sp0)),ty=Math.max(40,Math.min(H-40,P.y+(Math.random()-.5)*200*sp0));
    L.fl=1;GBM.push({x:px+Math.sin(L.a)*36*sc,y:py-Math.cos(L.a)*36*sc,vx:Math.sin(L.a)*260+(Math.random()-.5)*80,vy:-560,ph:0,t:0,tx,ty,a:-1.5708});se('bc',.25,60)}
   gMissileSpawn(b,dt,A,.16/dn);break}
  case 'face':{   // 顔：口から壁で1回跳ね返るレーザー（ときどき3本まとめて）
   const fc=g4Part(b,'face');
   A.k4-=dt;if(A.k4<=0&&fc){A.k4=.42/dn;A.n++;const mx=fc.x-5,my=fc.y+52*g4Sc(b);let a;
    if(Math.random()<.5)a=Math.atan2(P.y-my,P.x-mx)+(Math.random()-.5)*.45;else a=Math.PI+(Math.random()*2-1)*1.3;
    const os=A.n%3===0?[-.42,0,.42]:[0];
    for(const o of os)GB2.push({segs:g4Laser(mx,my,a+o),t:0,wn:.85,fr:.34,hw:14});se('bc',.4,50)}break}
  case 'arm':{    // 腕：壁で跳ね返る弾幕＋途中で向きが変わる弾幕
   const ar=g4Part(b,'arm'),hx=ar?ar.x-12*g4Sc(b):b.x,hy=ar?ar.y+14*g4Sc(b):b.y;
   A.k1-=dt;if(A.k1<=0){A.k1=.085/dn;const a=Math.PI+Math.sin(A.t*1.7)*1.15,n0=EB.length;fireH(hx,hy,a,230*sv,dm.bullet,195,null);if(EB.length>n0)EB[EB.length-1].bn=1}
   A.k2-=dt;if(A.k2<=0){A.k2=.8/dn;const o=Math.random()*6.283;for(let k=0;k<18;k++){const a=o+k*6.2832/18,sg=k%2?1:-1;fireH(hx,hy,a,150*sv,dm.bullet,200,[{t:.5,da:sg*1.1,sm:1.25}])}se('shot',.3,80)}
   A.k3-=dt;if(A.k3<=0){A.k3=1.1/dn;const a0=Math.atan2(P.y-hy,P.x-hx);for(let k=-3;k<=3;k++){const n0=EB.length;fireH(hx,hy,a0+k*.15,205*sv,dm.bullet,185,null);if(EB.length>n0)EB[EB.length-1].bn=1}}
   break}
  case 'tent':{   // 触手：プレイヤーをロックオンしてから突き刺す（毒）＋毒の種
   A.k5-=dt;if(A.k5<=0){A.k5=.5/dn;const c=b.pp.filter(e=>e.alive&&e.gk==='tent'&&e.tm==='idle');if(c.length){const e=c[Math.random()*c.length|0];e.tm='lock';e.tt=0;e.lockT=.7;e.aimx=(P.x-b.x)/g4Sc(b);e.aimy=(P.y-b.y)/g4Sc(b);se('bc',.35,60)}}
   A.k4-=dt;if(A.k4<=0){A.k4=1.1/dn;const ts=b.pp.filter(e=>e.alive&&e.gk==='tent');if(ts.length){const e=ts[Math.random()*ts.length|0],a0=Math.atan2(P.y-e.y,P.x-e.x);for(let k=-1;k<=1;k++)fireH(e.x,e.y,a0+k*.22,125*sv,dm.bullet,95,null)}}
   break}
  case 'belly':{  // 腹：胃袋から雑魚敵を大量に排出
   const bl=g4Part(b,'belly');
   A.k4-=dt;if(A.k4<=0&&bl){A.k4=.4/dn;let cnt=0;for(const e of E)if(e.k!=='gpart'&&e.k!=='box')cnt++;
    if(cnt<20){const ks=['drone','wave','dash','gun','drone','gun'],k=ks[Math.random()*ks.length|0];sp(k,bl.y);const e=E[E.length-1];e.x=bl.x-16;e.y=bl.y+(Math.random()-.5)*20;e.y0=e.y;e.kvx=-260;e.ik=.4;burst(e.x,e.y,8,'#b6f',200,.4,4);se('die',.15,80)}}
   break}
  case 'panic':{  // 部位をすべて失った本体：やけくその弾幕
   A.k1-=dt;if(A.k1<=0){A.k1=.09;A.sa+=.41;for(let k=0;k<5;k++)fireH(b.x-40,b.y,A.sa+k*1.2566,175,dm.bullet,(A.t*90+k*80)%360,null)}
   A.k2-=dt;if(A.k2<=0){A.k2=.95;const o=Math.random()*6.283;for(let k=0;k<30;k++)fireH(b.x-40,b.y,o+k*6.2832/30,135,dm.bullet,300,null)}
   A.k3-=dt;if(A.k3<=0){A.k3=1.4;const mx=b.x-60,my=b.y;for(let k=0;k<2;k++)GB2.push({segs:g4Laser(mx,my,Math.atan2(P.y-my,P.x-mx)+(k?.3:-.3)),t:0,wn:.85,fr:.34,hw:14});se('bc',.4,50)}
   break}
 }
 return A.t>=A.dur+GOD.g4warn}
// 壁で1回跳ね返るレーザーの線分
function g4Ray(x,y,a){
 const dx=Math.cos(a),dy=Math.sin(a);let t=1e9,wall=0;
 if(dx>1e-6){const k=(W-x)/dx;if(k<t){t=k;wall=1}}else if(dx<-1e-6){const k=(0-x)/dx;if(k<t){t=k;wall=1}}
 if(dy>1e-6){const k=(H-y)/dy;if(k<t){t=k;wall=2}}else if(dy<-1e-6){const k=(0-y)/dy;if(k<t){t=k;wall=2}}
 return{t:Math.max(0,t),wall,dx,dy}}
function g4Laser(x,y,a){
 const r1=g4Ray(x,y,a),x1=x+r1.dx*r1.t,y1=y+r1.dy*r1.t,dx2=r1.wall===1?-r1.dx:r1.dx,dy2=r1.wall===2?-r1.dy:r1.dy;
 const r2=g4Ray(x1+dx2*.5,y1+dy2*.5,Math.atan2(dy2,dx2));
 return[{x1:x,y1:y,x2:x1,y2:y1},{x1:x1,y1:y1,x2:x1+dx2*(r2.t+.5),y2:y1+dy2*(r2.t+.5)}]}
// 飛び道具（弾道ミサイル・跳ね返るレーザー）
function g4Haz(b,dt){
 for(const m of GBM){m.t+=dt;
  if(m.ph===0){m.x+=m.vx*dt;m.y+=m.vy*dt;m.a=Math.atan2(m.vy,m.vx);if(Math.random()<dt*40)Q.push({x:m.x,y:m.y+8,vx:0,vy:30,t:.3,m:.3,c:Math.random()<.5?'#fa6':'#ddd',s:4});if(m.y<-40){m.ph=1;m.x=m.tx;m.y=-40;m.a=1.5708}}
  else{m.y+=800*dt;if(Math.random()<dt*40)Q.push({x:m.x,y:m.y-12,vx:0,vy:-20,t:.3,m:.3,c:Math.random()<.5?'#fa6':'#ddd',s:4});
   if(m.y>=m.ty){m.dead=1;se('exp',.35,40);burst(m.tx,m.ty,16,'#ff9a40',320,.5,5);burst(m.tx,m.ty,7,'#fff',240,.35,4);Z.push({x:m.tx,y:m.ty,r:64,t:.28,k:'b'});if(Math.hypot(P.x-m.tx,P.y-m.ty)<62)hurt(G4D.balm)}}}
 GBM=GBM.filter(m=>!m.dead);
 for(const L of GB2){L.t+=dt;
  if(L.t>=L.wn&&!L.f){L.f=1;se('bf',.45,70);S.shake=Math.max(S.shake,.18)}
  if(L.t>=L.wn&&L.t<L.wn+L.fr){for(const s of L.segs)if(g4SegD(P.x,P.y,s.x1,s.y1,s.x2,s.y2)<L.hw+P.r*.5){hurt(G4D.laser);break}}}
 GB2=GB2.filter(L=>L.t<L.wn+L.fr+.12)}
function g4DeadTick(dt){
 const b=S.boss;if(!b)return;
 g4Blood(dt);
 if(b.form===4){for(let i=0;i<5;i++)GB.push({x:b.x+(Math.random()-.5)*380,y:b.y+(Math.random()-.5)*480,vx:(Math.random()-.5)*300,vy:-80-Math.random()*340,t:1+Math.random(),m:2,h:Math.random()*360,s:3+Math.random()*4})}
 for(const p of GP){p.t-=dt;if(p.k==='shard'){p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt}}
 GP=GP.filter(p=>p.t>0)}

// ---- 第四形態の描画 ----
function g4Glow(x,y,r,col,gl,t){
 if(gl<.03)return;const a=Math.min(1,gl*(.6+.4*Math.sin(t*16))),gr=g.createRadialGradient(x,y,r*.2,x,y,r*1.9);
 gr.addColorStop(0,'rgba('+col+','+a*.7+')');gr.addColorStop(1,'rgba('+col+',0)');
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.arc(x,y,r*1.9,0,7);g.fill();
 g.strokeStyle='rgba('+col+','+a+')';g.lineWidth=6;g.beginPath();g.arc(x,y,r*.98,0,7);g.stroke();g.restore()}
function g4Stump(x,y,r,t){
 const gr=g.createRadialGradient(x,y,2,x,y,r*.7);gr.addColorStop(0,'#fff0f8');gr.addColorStop(.35,'#a01848');gr.addColorStop(1,'#2a0818');
 g.fillStyle=gr;g.beginPath();g.arc(x,y,r*.62,0,7);g.fill();g.strokeStyle='#14040c';g.lineWidth=4;g.stroke();
 for(let i=0;i<7;i++){const a=i*.9+t,rr=r*.34;g.fillStyle='hsl('+((t*120+i*50)%360)+',100%,62%)';g.beginPath();g.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,5,0,7);g.fill()}}
function g4DrawShoulder(e,t){
 g4Pcs(G4PC.miss,t,2.4);
 for(let i=0;i<18;i++){const L=G4L[i],px=e.gx+L.ox,py=e.gy+L.oy,fa=Math.max(0,L.fl);
  g.save();g.translate(px,py);g.rotate(L.a);
  g.fillStyle='#17121c';g.fillRect(-8,-30,16,32);g.fillStyle='#4a4254';g.fillRect(-6,-30,12,30);g.fillStyle='#ff8c1e';g.fillRect(-6,-30,12,5);g.fillStyle='#ffe0a0';g.fillRect(-6,-18,12,3);
  g.fillStyle='#ff6a10';g.beginPath();g.moveTo(-4.5,-30);g.lineTo(0,-43-fa*7);g.lineTo(4.5,-30);g.closePath();g.fill();
  if(fa>0){g.fillStyle='rgba(255,230,140,'+fa+')';g.beginPath();g.arc(0,-34,11*fa+3,0,7);g.fill()}
  g.restore()}}
function g4DrawFace(e,t,mo){
 const x=e.gx,y=e.gy,ci=9;
 let gr=g.createRadialGradient(x-20,y-20,10,x,y,115);gr.addColorStop(0,'#ff9ccf');gr.addColorStop(1,'#a02068');
 g.fillStyle=gr;g.strokeStyle='#2a0618';g.lineWidth=6;g.beginPath();g.ellipse(x,y,102,114,0,0,7);g.fill();g.stroke();
 const bw=Math.sin(t*2)*2;
 g4P('hairL',ci,x-98,y-8,50,.05+bw*.01);g4P('hairR',ci,x+98,y-8,50,-.05-bw*.01);
 g4P('cheekL',ci,x-62,y+36,92,.2);g4P('cheekR',ci,x+62,y+36,92,-.2);
 g4P('nose',ci,x,y+8,76,0);
 g4P('brow',ci,x-40,y-56,84,-.14+bw*.01);g4P('brow',ci,x+40,y-56,84,.14,true);
 g4P('hair',ci,x,y-88,200,0);
 // くそでかい口
 const cy=y+60,ry=10+38*mo,rx=66+10*mo;
 gr=g.createRadialGradient(x,cy,4,x,cy,rx);gr.addColorStop(0,'#3a0010');gr.addColorStop(1,'#7a0828');
 g.fillStyle=gr;g.beginPath();g.ellipse(x,cy,rx,ry,0,0,7);g.fill();
 g.fillStyle='#ff6a9a';g.beginPath();g.ellipse(x,cy+ry*.45,rx*.5,ry*.5,0,0,Math.PI);g.fill();
 g4P('mouth',ci,x,cy-ry*.75,rx*2.1,0);
 g4P('chin',ci,x,cy+ry+18,108,0);
 g.fillStyle='#fffbe6';g.strokeStyle='#3a0818';g.lineWidth=1.5;
 for(let i=-4;i<=4;i++){const tx=x+i*(rx/4.6);g.beginPath();g.moveTo(tx-6,cy-ry*.9);g.lineTo(tx,cy-ry*.9+8+9*mo);g.lineTo(tx+6,cy-ry*.9);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(tx-6,cy+ry*.9);g.lineTo(tx,cy+ry*.9-7-8*mo);g.lineTo(tx+6,cy+ry*.9);g.closePath();g.fill();g.stroke()}}
function g4DrawArm(e,t){
 g4Pcs(G4PC.arm,t,2.6);
 const hx=e.gx-12,hy=e.gy+14;
 for(let i=0;i<5;i++){const a=2.3+i*.32+Math.sin(t*3+i)*.08;g4P('brow',10,hx+Math.cos(a)*38,hy+Math.sin(a)*34,74,a)}
 g4P('nose',10,hx+6,hy-8,58,Math.sin(t*2)*.1)}
function g4DrawBelly(e,t,bo){
 g4Pcs(G4PC.belly,t,2.4);
 const x=e.gx,y=e.gy,ry=12+24*bo;
 const gr=g.createRadialGradient(x,y,2,x,y,44);gr.addColorStop(0,'#10001c');gr.addColorStop(1,'#5a1288');
 g.fillStyle=gr;g.strokeStyle='#1a0626';g.lineWidth=5;g.beginPath();g.ellipse(x,y,40,ry,0,0,7);g.fill();g.stroke();
 g.fillStyle='#fffbe6';for(let i=0;i<9;i++){const a=i/9*6.283,tx=x+Math.cos(a)*40,ty=y+Math.sin(a)*ry;g.beginPath();g.arc(tx,ty,3.2,0,7);g.fill()}
 if(bo>.2){g.fillStyle='rgba(200,120,255,'+bo*.5+')';g.beginPath();g.ellipse(x,y,28,ry*.6,0,0,7);g.fill()}}
function g4DrawTent(e,t,b){
 const s=e.spec,ax=s.ax,ay=s.ay,tx=e.tlx,ty=e.tly,dx=tx-ax,dy=ty-ay,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 const ext=e.tm==='strike'?1:0,wv=Math.sin(t*3+e.ph)*(34*(1-ext*.9))+(e.tm==='lock'?Math.sin(t*9)*8:0);
 const cx=(ax+tx)/2+nx*wv,cy=(ay+ty)/2+ny*wv,N=16,pts=[];
 for(let i=0;i<=N;i++){const u=i/N,v=1-u;pts.push([v*v*ax+2*u*v*cx+u*u*tx,v*v*ay+2*u*v*cy+u*u*ty,u])}
 g.lineCap='round';
 for(let pass=0;pass<3;pass++){
  for(let i=0;i<N;i++){const p=pts[i],q=pts[i+1],w=(21-12*p[2]);
   g.strokeStyle=pass===0?'#14260a':pass===1?(e.f>0?'#fff':'#92d12c'):'#e0ff8a';
   g.lineWidth=pass===0?w+7:pass===1?w:w*.28;
   g.beginPath();g.moveTo(p[0]-(pass===2?w*.18:0),p[1]-(pass===2?w*.18:0));g.lineTo(q[0]-(pass===2?w*.18:0),q[1]-(pass===2?w*.18:0));g.stroke()}}
 for(let i=2;i<N;i+=3){const p=pts[i];g.fillStyle='#56a020';g.beginPath();g.arc(p[0]+3,p[1]+2,4+(1-p[2])*2,0,7);g.fill()}
 g4P('nose',11,pts[6][0],pts[6][1],34,t+e.ph);g4P('cheekL',11,pts[11][0],pts[11][1],30,-t*.7);
 g4P('mouth',11,tx,ty,70,Math.atan2(dy,dx)+Math.PI);
 if(e.tm==='lock'||e.tm==='frz'||e.tm==='strike'){g.fillStyle='rgba(120,255,80,.5)';g.beginPath();g.arc(tx+(Math.random()-.5)*14,ty+(Math.random()-.5)*14,6,0,7);g.fill()}
 g.lineCap='butt'}
function g4DrawLock(b,e){
 // ロックオンの表示（プレイヤーの位置）
 if(e.tm!=='lock'&&e.tm!=='frz')return;
 const px=b.x+e.aimx,py=b.y+e.aimy,fz=e.tm==='frz',k=fz?1:Math.min(1,e.tt/e.lockT),rr=26+(1-k)*46;
 g.save();g.strokeStyle=fz?'rgba(255,60,60,.95)':'rgba(190,255,90,.9)';g.lineWidth=3;g.beginPath();g.arc(px,py,rr,0,7);g.stroke();
 g.beginPath();g.moveTo(px-rr-10,py);g.lineTo(px-rr+14,py);g.moveTo(px+rr+10,py);g.lineTo(px+rr-14,py);g.moveTo(px,py-rr-10);g.lineTo(px,py-rr+14);g.moveTo(px,py+rr+10);g.lineTo(px,py+rr-14);g.stroke();
 g.setLineDash([8,8]);g.strokeStyle='rgba(190,255,90,.45)';g.beginPath();g.moveTo(b.x+e.tlx,b.y+e.tly);g.lineTo(px,py);g.stroke();g.setLineDash([]);g.restore();g.lineWidth=1}
function drawBoss4(b,dead){
 const t=b.t,sc=g4Sc(b),al=dead?Math.max(0,1-S.bd/4.4):1,K=g4Cache();
 g.save();g.translate(b.x+(dead?(Math.random()-.5)*10:0),b.y+(dead?(Math.random()-.5)*10:0));g.scale(sc,sc);g.rotate(Math.sin(t*.6)*.025);
 g.globalAlpha=al;
 // 後ろの虹色の光
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<16;i++){const a=i*.3927+t*.2,w=.06,h=(t*40+i*23)%360;g.fillStyle='hsla('+h+',100%,60%,.07)';g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-w)*760,Math.sin(a-w)*760);g.lineTo(Math.cos(a+w)*760,Math.sin(a+w)*760);g.closePath();g.fill()}
 g.restore();
 // 胴体
 const br=1+.012*Math.sin(t*2.4);g.save();g.scale(br,br*(1+.01*Math.sin(t*3.1)));g.drawImage(K.c,-K.ox,-K.oy);g.restore();
 g4Pcs(G4PC.core,t,3.2);
 const pp=b.pp||[],alive=e=>e.alive;
 // 触手 → 腕 → 腹 → 肩 → 顔 の順に重ねる
 for(const e of pp)if(e.gk==='tent'){if(e.alive)g4DrawTent(e,t,b);else g4Stump(e.spec.ax,e.spec.ay,e.spec.r*.7,t)}
 for(const e of pp)if(e.gk==='arm'){if(e.alive)g4DrawArm(e,t);else g4Stump(e.gx,e.gy,e.spec.r,t)}
 for(const e of pp)if(e.gk==='belly'){if(e.alive)g4DrawBelly(e,t,b.bo);else g4Stump(e.gx,e.gy,e.spec.r,t)}
 for(const e of pp)if(e.gk==='miss'){if(e.alive)g4DrawShoulder(e,t);else g4Stump(e.gx,e.gy,e.spec.r,t)}
 for(const e of pp)if(e.gk==='face'){if(e.alive)g4DrawFace(e,t,b.mo);else g4Stump(e.gx,e.gy,e.spec.r,t)}
 // 目
 for(const E of b.eyes||[]){if(E.own>=0&&!(pp[E.own]&&pp[E.own].alive))continue;g4DrawEye(E)}
 // 部位の輪郭・光・体力
 for(const e of pp){if(!e.alive)continue;
  const x=e.gk==='tent'?e.tlx:e.gx,y=e.gk==='tent'?e.tly:e.gy,col=G4C[e.gk];
  const R=e.spec.r;g.strokeStyle='rgba('+col+',.5)';g.lineWidth=4;g.beginPath();g.arc(x,y,R*.96,0,7);g.stroke();
  g4Glow(x,y,R,col,b.gl[e.gk],t);
  if(e.f>0){g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(x,y,R,0,7);g.fill()}
  const hr=Math.max(0,e.hp)/e.gmx;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-31,y+R+3,62,6);g.fillStyle='rgb('+col+')';g.fillRect(x-30,y+R+4,60*hr,4)}
 g.globalAlpha=1;
 for(const e of pp)if(e.alive&&e.gk==='tent')g4DrawLock(Object.assign({},b,{x:0,y:0}),e);
 g.restore()}
function g4Hud(b){
 const x=250,w=460,r=Math.max(0,b.hp)/b.max;
 g.fillStyle='rgba(10,6,20,.55)';g.fillRect(x-8,8,w+16,66);
 g.fillStyle='#333';g.fillRect(x,14,w,14);
 const lg=g.createLinearGradient(x,0,x+w,0);for(let i=0;i<=6;i++)lg.addColorStop(i/6,'hsl('+(i*55+S.t*60)%360+',90%,58%)');
 g.fillStyle=lg;g.fillRect(x,14,w*r,14);
 g.fillStyle='rgba(0,0,0,.85)';g.fillRect(x+w*GOD.ph60-1,12,2,18);
 txt('異形の神　最終形態',W/2,46,13,'center');
 const ks=['miss','face','arm','tent','belly'];
 ks.forEach((k,i)=>{let hp=0,mx=0;for(const e of b.pp||[])if(e.gk===k){mx+=e.gmx;if(e.alive)hp+=Math.max(0,e.hp)}
  const cx=x+i*(w/5)+2,cw=w/5-6;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(cx,52,cw,14);
  g.fillStyle=hp>0?'rgb('+G4C[k]+')':'#444';g.fillRect(cx+1,53,(cw-2)*(mx?hp/mx:0),12);
  g.font='11px Lubri,sans-serif';g.fillStyle=hp>0?'#fff':'#999';g.textAlign='center';g.fillText(G4N[k]+(hp>0?'':'×'),cx+cw/2,63);g.textAlign='left'})}
// 飛び道具などの描画
function g4DrawHaz(){
 for(const m of GBM){
  const k=Math.min(1,m.t/1.0),rr=46+(1-k)*30,bl=.5+.5*Math.sin(S.t*20);
  g.strokeStyle='rgba(255,130,30,'+(.55+.35*bl)+')';g.lineWidth=2.5;g.beginPath();g.arc(m.tx,m.ty,rr,0,7);g.stroke();g.beginPath();g.arc(m.tx,m.ty,10,0,7);g.stroke();
  g.beginPath();g.moveTo(m.tx-rr-8,m.ty);g.lineTo(m.tx-rr+10,m.ty);g.moveTo(m.tx+rr+8,m.ty);g.lineTo(m.tx+rr-10,m.ty);g.moveTo(m.tx,m.ty-rr-8);g.lineTo(m.tx,m.ty-rr+10);g.moveTo(m.tx,m.ty+rr+8);g.lineTo(m.tx,m.ty+rr-10);g.stroke();
  g.save();g.translate(m.x,m.y);g.rotate(m.a);
  g.fillStyle='rgba(255,150,60,.9)';g.beginPath();g.moveTo(-8,0);g.lineTo(-26-Math.random()*8,-4);g.lineTo(-26-Math.random()*8,4);g.closePath();g.fill();
  g.fillStyle='#f4e8d8';g.strokeStyle='#2a2430';g.lineWidth=1.5;g.fillRect(-10,-4.5,20,9);g.strokeRect(-10,-4.5,20,9);
  g.fillStyle='#ff7a1a';g.beginPath();g.moveTo(10,-4.5);g.lineTo(20,0);g.lineTo(10,4.5);g.closePath();g.fill();g.stroke();g.restore()}
 g.lineWidth=1;
 for(const L of GB2){
  const c='255,90,170';
  if(L.t<L.wn){const bl=.5+.5*Math.sin(L.t*30),k=Math.min(1,L.t/.15);
   L.segs.forEach((s,i)=>{g.save();g.lineCap='round';
    g.strokeStyle='rgba('+c+','+(i?.45:.9)*k*(.6+.4*bl)+')';g.lineWidth=i?3:5;if(i)g.setLineDash([12,10]);
    g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(s.x2,s.y2);g.stroke();g.setLineDash([]);g.restore()});
   const s=L.segs[0];g.strokeStyle='rgba(255,255,255,'+.8*k+')';g.lineWidth=2;g.beginPath();g.arc(s.x2,s.y2,10+8*bl,0,7);g.stroke()}
  else{const f=Math.max(0,Math.min(1,(L.t-L.wn)/.05,(L.wn+L.fr-L.t)/.12));
   g.save();g.lineCap='round';
   for(const s of L.segs){
    g.strokeStyle='rgba('+c+','+.35*f+')';g.lineWidth=L.hw*3.6;g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(s.x2,s.y2);g.stroke();
    g.strokeStyle='rgba('+c+','+.8*f+')';g.lineWidth=L.hw*2.1;g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(s.x2,s.y2);g.stroke();
    g.strokeStyle='rgba(255,255,255,'+f+')';g.lineWidth=L.hw*.9;g.beginPath();g.moveTo(s.x1,s.y1);g.lineTo(s.x2,s.y2);g.stroke()}
   const s0=L.segs[0];g.fillStyle='rgba(255,255,255,'+f+')';g.beginPath();g.arc(s0.x2,s0.y2,L.hw*1.6,0,7);g.fill();g.restore()}}
 g.lineWidth=1}
function g4DrawBlood(){
 for(const p of GB){g.globalAlpha=Math.max(0,Math.min(1,p.t/.5));g.fillStyle='hsl('+p.h+',100%,60%)';g.beginPath();g.arc(p.x,p.y,p.s*(.5+.5*Math.min(1,p.t/p.m*2)),0,7);g.fill()}
 g.globalAlpha=1}
