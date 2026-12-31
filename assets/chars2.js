// ============================================================
//  新キャラクター6体・レア度・必殺技・新アビリティ  （chars2.js）
//  ・キャラの名前／体力／画像／レア度は index.html の CFG.characters に並んでいます（rar = レア度）
//  ・ここには、レア度のガチャ確率、新しい必殺技の数値、新アビリティの数値、
//    そして「必殺技・アビリティを実際に動かす処理」が入っています
//  ・時間の単位は秒、割合は 1 = 100%、ダメージは「自機の攻撃力」に掛かる倍率です
// ============================================================

// ---------- レア度（w = ガチャで出る重み／dup = ダブり時にもらえる開発ポイント／col = 表示色） ----------
CFG.rarity={
 N:{col:'#b4bccb',w:50,dup:200},
 R:{col:'#5cf',w:30,dup:300},
 SR:{col:'#c78bff',w:16,dup:450},
 SMMMMR:{col:'#ffd23c',w:4,dup:800}      // いちばん高いレア度（表示は虹色）。名前を変えたいときは、ここと CFG.characters の rar を書き換えてください
};

// ---------- 新しい必殺技の数値 ----------
CFG.ability2={
 protein:{heal:.35,dur:8,atk:.3,rate:.2},            // プロテインバー：体力の回復割合／強化の秒数／攻撃力アップ／連射間隔の短縮
 hose:{dur:3,hw:62,dps:10,push:420,slow:.7},         // 消防士：放水の秒数／放水の当たり半幅／毎秒ダメージ／押し戻す速さ／減速の秒数
 arson:{n:16,gap:.1,fall:.45,r:66,dmg:4,zt:5,burn:3},// 放火魔：火炎瓶の本数／投げる間隔／落ちるまでの秒／炎の半径／着弾ダメージ／炎の持続秒／着火の秒
 skate:{dur:3.5,spd:1.7,trail:.07,zr:36,zt:2.4},     // スケート：滑走の秒数／移動速度の倍率／氷を置く間隔／氷の半径／氷の持続秒
 tank:{speed:1700,dmg:40,r:190,knock:520,recoil:34}, // 戦車：砲弾の速さ／爆発ダメージ／爆発半径／吹き飛ばす勢い／反動で下がる距離
 macho:{dur:8,atk:.6,arm:.4,grow:.4,slam:12,slamGap:.3,blast:10,blastR:210}   // まっちょ：パンプの秒数／攻撃力アップ／被ダメ軽減／巨大化の割合／体当たりダメージ・間隔／発動時の衝撃波ダメージ・半径
};

// ---------- 新しいアビリティ（キャラLv5で選べる3種類）の数値 ----------
CFG.passive2={
 nutriMed:1.5,                // 栄養満点：メディキット相当の個数（回復アイテムの回復量 +60%、ドロップ率も少しUP）
 wheyKill:.004,               // ホエイの力：敵を倒すたびに回復する最大体力の割合
 habitCd:.25,                 // プロテイン習慣：必殺技のクールダウン短縮
 fireproof:.15,               // 防火服：被ダメージ軽減
 rescueHp:.3,rescueCut:.4,    // 救助隊魂：体力がこの割合以下のとき被ダメージを軽減する割合
 soakKb:2.5,                  // ずぶ濡れ：通常弾のノックバック量(px)
 pyroBurn:.3,                 // 炎の使い手：炎上ダメージ増加
 spreadR:150,                 // 延焼：燃えている敵を倒したとき燃え移る範囲
 blazeStep:.03,blazeMax:.3,   // 火事場の馬鹿力：燃えている敵1体あたりの攻撃力アップ／上限
 slideDash:1.6,               // ロングスライド：回避の移動時間の倍率
 landInv:.6,                  // 華麗な着氷：被弾後の無敵時間の追加(秒)
 axelCd:.35,                  // トリプルアクセル：回避のクールダウン短縮
 heavy:.18,                   // 重装甲：被ダメージ軽減
 subCd:2.2,                   // 副砲：ミサイルを撃つ間隔
 reactCd:2,reactR:150,reactDmg:5,   // 反応装甲：発動の間隔／衝撃波の半径／ダメージ
 trustAtk:.25,trustHp:.15,    // 筋肉は裏切らない：攻撃力アップ／最大体力アップ
 bicepsPierce:2,bicepsHw:5,   // ダブルバイセップス：貫通力の追加／弾の太さの追加
 steelCap:.15                 // 鋼の肉体：1回に受けるダメージの上限（最大体力の割合）
};

(function(){
const A2=CFG.ability2,P2=CFG.passive2,RAR=CFG.rarity;
const NEWSTART=4;                                  // CFG.characters の 4番目以降が新キャラ（0始まり）
const PH0=CHR.map(c=>c.ph);
const apc2=v=>Math.round(v*100);

// ---- 新キャラの画像を読み込む（CSP は本体の「キャラごとの見た目」の入れ物） ----
CHR.forEach((c,i)=>{if(i>=NEWSTART&&c.img){const im=new Image();im.onload=()=>{CSP[i]=mkSpr(im)};im.src=c.img}});

// ---- 新キャラの必殺技の説明（1行は全角22文字くらいまで／2行） ----
const DESC={
 'プロテインバーまさし':()=>'体力'+apc2(A2.protein.heal)+'%回復＋'+A2.protein.dur+'秒間、攻撃力\n+'+apc2(A2.protein.atk)+'%・連射速度+'+apc2(A2.protein.rate)+'%。',
 '消防士まさし':()=>'前方に'+A2.hose.dur+'秒間、高圧放水。敵を\n押し戻して減速、敵の弾も消す。',
 '放火魔まさし':()=>'画面全体に火炎瓶'+A2.arson.n+'本を投げ\n込み、火の海にして燃やし尽くす。',
 'スケートまさし':()=>A2.skate.dur+'秒間、移動速度+'+apc2(A2.skate.spd-1)+'%で滑走。\n通り道が凍り、敵を凍結させる。',
 '戦車まさし':()=>'主砲を発射し、着弾点で大爆発。\n敵を吹き飛ばし、敵の弾も消す。',
 'まっちょまさし':()=>A2.macho.dur+'秒間パンプアップ。攻撃+'+apc2(A2.macho.atk)+'%\n被ダメ-'+apc2(A2.macho.arm)+'%、体当たりで敵を粉砕。'};
CHR.forEach(c=>{if(DESC[c.n])c.desc=DESC[c.n]});

// ---- 新アビリティ（PAS[キャラ番号] に3つずつ。id が実際の処理と結びつく） ----
const NP=[
 [{id:'nutri',n:'栄養満点',d:['回復アイテムの回復量','+60%（落とす確率も','少しUP）']},
  {id:'whey',n:'ホエイの力',d:['敵を倒すたびに','最大体力の'+(P2.wheyKill*100).toFixed(1)+'%回復']},
  {id:'habit',n:'プロテイン習慣',d:['必殺技のクールダウン','-'+apc2(P2.habitCd)+'%']}],
 [{id:'fireproof',n:'防火服',d:['受けるダメージ','-'+apc2(P2.fireproof)+'%']},
  {id:'rescue',n:'救助隊魂',d:['体力'+apc2(P2.rescueHp)+'%以下のとき','受けるダメージ -'+apc2(P2.rescueCut)+'%']},
  {id:'soak',n:'ずぶ濡れ',d:['通常弾が敵を減速させ','少しノックバックする']}],
 [{id:'pyro',n:'炎の使い手',d:['通常弾が敵を燃やす','炎上ダメージ +'+apc2(P2.pyroBurn)+'%']},
  {id:'spread',n:'延焼',d:['燃えている敵を倒すと','周囲の敵に燃え移る']},
  {id:'blaze',n:'火事場の馬鹿力',d:['燃えている敵1体ごとに','攻撃力 +'+apc2(P2.blazeStep)+'%（最大+'+apc2(P2.blazeMax)+'%）']}],
 [{id:'slide',n:'ロングスライド',d:['回避の移動距離 +'+apc2(P2.slideDash-1)+'%','通った道が凍る']},
  {id:'land',n:'華麗な着氷',d:['被弾後の無敵時間','+'+P2.landInv+'秒']},
  {id:'axel',n:'トリプルアクセル',d:['回避のクールダウン','-'+apc2(P2.axelCd)+'%']}],
 [{id:'heavy',n:'重装甲',d:['受けるダメージ','-'+apc2(P2.heavy)+'%']},
  {id:'sub',n:'副砲',d:[P2.subCd+'秒ごとに、追尾','ミサイルを自動発射']},
  {id:'reactive',n:'反応装甲',d:['被弾すると周囲に衝撃波','敵を吹き飛ばし、弾を消す']}],
 [{id:'trust',n:'筋肉は裏切らない',d:['攻撃力 +'+apc2(P2.trustAtk)+'%','最大体力 +'+apc2(P2.trustHp)+'%']},
  {id:'biceps',n:'ダブルバイセップス',d:['通常弾の貫通 +'+P2.bicepsPierce,'弾が太くなる']},
  {id:'steel',n:'鋼の肉体',d:['1回に受けるダメージは','最大体力の'+apc2(P2.steelCap)+'%まで']}]];
NP.forEach((a,k)=>{PAS[NEWSTART+k]=a});

// ============================================================
//  共通の小道具
// ============================================================
const tgt=()=>S.boss?E.concat(S.boss):E;
const movable=e=>!(e===S.boss||e.worm||e.snail||e.pla||e.k==='plan'||e.ik>0||(e.k==='kid'&&!e.ks));
const live=e=>e.hp>0&&!e.dd&&e.x<W+30&&e.k!=='box'&&e.k!=='gpart';
const dm=()=>P.dmg/P.base;
const pop=(txt2,s,dy)=>S.dn.push({x:P.x,y:P.y-(dy||34),v:txt2,t:1.1,c:1,p:1,s:s||0});
function shove(e,fx,fy,push,kv){          // fx,fy = 吹き飛ばす中心。冷蔵庫まさしのフロストブラストと同じ動き
 if(!movable(e))return;const dx=e.x-fx,dy=e.y-fy,d=Math.hypot(dx,dy)||1,px=dx/d*push,py=dy/d*push;
 e.x=Math.max(10,Math.min(W+30,e.x+px));e.y=Math.max(20,Math.min(H-20,e.y+py));
 if(e.y0!==undefined)e.y0+=py;if(e.by!==undefined)e.by+=py;
 e.kvx=Math.max(e.kvx||0,Math.max(0,dx/d)*kv);e.pkb=1}
function boom(x,y,R,dmg,kn,col,loud){       // 爆発：範囲ダメージ＋吹き飛ばし＋敵弾消去
 se('exp',loud?.9:.5,0);if(loud)se('beamf',.3,0);S.shake=Math.max(S.shake,loud?.5:.3);S.wf=Math.max(S.wf||0,loud?.18:.08);
 Z.push({x,y,r:R,t:.45,k:'b'});burst(x,y,loud?50:28,col||'#fc6',520,.8,6);burst(x,y,loud?24:12,'#fff',380,.5,5);
 for(const e of tgt()){if(!live(e))continue;const d=Math.hypot(e.x-x,e.y-y);if(d>R+e.r)continue;
  ad(e,dmg*dm());e.f=.06;shove(e,x,y,40,kn)}
 for(const q of EB)if(Math.hypot(q.x-x,q.y-y)<R)q.dead=1}
function spreadFire(e){
 burst(e.x,e.y,16,'#fa4',260,.5,5);
 for(const o of E)if(o!==e&&live(o)&&Math.hypot(o.x-e.x,o.y-e.y)<P2.spreadR){o.burn=Math.max(o.burn>0?o.burn:0,2.5);burst(o.x,o.y,6,'#f92',140,.4,4)}}

// ============================================================
//  ラン開始時の設定（本体の applyChar の後に呼ばれる）
// ============================================================
function applyNew(){
 const i=P.ci;
 Object.assign(P,{cx:i>=NEWSTART?1:0,cxF:1,pT:0,pF:1,pR:1,hoT:0,arQ:0,arT:0,arB:[],skT:0,skK:0,shells:[],muT:0,reT:0,subT:P2.subCd,rsOn:0,dtm:1,dcf:1,hiv:0,cap:0,kp:0,spr:0,sdT:0,slmT:0});
 CHR.forEach((c,k)=>{c.ph=PH0[k]});
 if(i<NEWSTART)return;
 const a=P.pa;
 if(a==='nutri')P.med+=P2.nutriMed;
 else if(a==='whey')P.kp=P2.wheyKill;
 else if(a==='habit')P.amax*=1-P2.habitCd;
 else if(a==='fireproof')P.arm*=1-P2.fireproof;
 else if(a==='soak'){P.ice++;P.kb+=P2.soakKb}
 else if(a==='pyro'){P.fire++;P.burnm+=P2.pyroBurn}
 else if(a==='spread')P.spr=1;
 else if(a==='slide')P.dtm=P2.slideDash;
 else if(a==='land')P.hiv=P2.landInv;
 else if(a==='axel')P.dcf=1-P2.axelCd;
 else if(a==='heavy')P.arm*=1-P2.heavy;
 else if(a==='trust'){P.dmg*=1+P2.trustAtk;P.max=Math.round(P.max*(1+P2.trustHp));P.hp=P.max}
 else if(a==='biceps'){P.pierce+=P2.bicepsPierce;P.hw=(P.hw||8)+P2.bicepsHw}
 else if(a==='steel')P.cap=P2.steelCap}

// ============================================================
//  必殺技
// ============================================================
function cast(){
 const i=P.ci-NEWSTART;
 if(i===0)castProtein();else if(i===1)castHose();else if(i===2)castArson();
 else if(i===3)castSkate();else if(i===4)castTank();else if(i===5)castMacho()}

function castProtein(){const A=A2.protein;
 heal(P.max*A.heal);
 if(P.pT<=0){P.pF=1+A.atk;P.dmg*=P.pF;const r0=P.rate;P.rate=Math.max(CFG.skill.rateMin,P.rate*(1-A.rate));P.pR=P.rate/r0}
 P.pT=A.dur;se('heal',.8);S.wf=Math.max(S.wf||0,.12);
 burst(P.x,P.y,30,'#fb4',320,.6,5);burst(P.x,P.y,16,'#8f8',240,.6,4);pop('ごっくん！',3)}

function castHose(){const A=A2.hose;P.hoT=A.dur;se('beamc',.7,0);S.shake=Math.max(S.shake,.2);burst(P.x+20,P.y,20,'#bdf',420,.5,5);pop('放水開始！',2)}

function castArson(){const A=A2.arson;P.arQ=A.n;P.arT=0;se('exp',.6,0);S.shake=Math.max(S.shake,.3);S.wf=Math.max(S.wf||0,.15);burst(P.x,P.y,26,'#f93',380,.6,6);pop('大炎上！',1)}

function castSkate(){const A=A2.skate;
 if(P.skT<=0)P.spd*=A.spd;
 P.skT=A.dur;P.skK=0;se('heal',.6);burst(P.x,P.y,24,'#bdf',300,.5,4);pop('スケーティング！',2)}

function castTank(){const A=A2.tank;
 P.shells.push({x:P.x+34,y:P.y,vx:A.speed});
 P.x=Math.max(20,P.x-A.recoil);
 se('exp',.9,0);S.shake=Math.max(S.shake,.4);S.wf=Math.max(S.wf||0,.1);
 burst(P.x+42,P.y,22,'#fd8',520,.4,5);burst(P.x+42,P.y,10,'#fff',420,.3,4);pop('主砲、発射！',1)}

function castMacho(){const A=A2.macho;
 if(P.muT<=0){P.dmg*=1+A.atk;P.arm*=1-A.arm}
 P.muT=A.dur;
 boom(P.x,P.y,A.blastR,A.blast,560,'#f96',1);
 pop('パンプアップ！！',1,44)}

// ============================================================
//  毎フレームの処理（本体の update の後）
// ============================================================
function tick(dt){
 if(P.cx!==1)return;
 const tg=tgt();
 // --- プロテインバー：強化の効果が切れる ---
 if(P.pT>0){P.pT-=dt;if(Math.random()<dt*40)Q.push({x:P.x+(Math.random()-.5)*30,y:P.y+14,vx:(Math.random()-.5)*40,vy:-90,t:.5,m:.5,c:Math.random()<.5?'#fb4':'#fe8',s:4});
  if(P.pT<=0){P.dmg/=P.pF;P.rate/=P.pR;P.pF=1;P.pR=1}}
 // --- 消防士：放水 ---
 if(P.hoT>0){const A=A2.hose;P.hoT-=dt;
  for(const e of tg){if(!live(e)||e.x<P.x-10||Math.abs(e.y-P.y)>A.hw+e.r*.6)continue;
   ad(e,A.dps*dt*dm());e.f=.05;e.slow=Math.max(e.slow>0?e.slow:0,A.slow);
   if(movable(e))e.x=Math.min(W-12,e.x+A.push*dt);
   if(Math.random()<dt*14)burst(e.x,e.y,3,'#bdf',160,.3,3)}
  for(const q of EB)if(q.x>P.x&&Math.abs(q.y-P.y)<A.hw)q.dead=1;
  for(let k=0;k<3;k++)if(Math.random()<dt*70)Q.push({x:P.x+20,y:P.y+(Math.random()-.5)*10,vx:700+Math.random()*500,vy:(Math.random()-.5)*160,t:.5,m:.5,c:Math.random()<.5?'#cef':'#fff',s:4})}
 // --- 放火魔：火炎瓶を次々に投げる／着弾 ---
 if(P.arQ>0){const A=A2.arson;P.arT-=dt;
  while(P.arT<=0&&P.arQ>0){P.arT+=A.gap;P.arQ--;const x0=Math.max(110,P.x-90);
   P.arB.push({x:x0+Math.random()*(W-30-x0),y:36+Math.random()*(H-72),t:0})}}
 if(P.arB.length){const A=A2.arson;
  for(const b of P.arB){b.t+=dt;if(b.t>=A.fall){b.dead=1;
   Z.push({x:b.x,y:b.y,r:A.r+8*P.mol,t:A.zt,k:'f'});burst(b.x,b.y,16,'#f33',220,.5,5);burst(b.x,b.y,8,'#fd4',160,.4,4);se('exp',.35,50);S.shake=Math.max(S.shake,.08);
   for(const e of tg){if(!live(e))continue;if(Math.hypot(e.x-b.x,e.y-b.y)<A.r+e.r){ad(e,A.dmg*dm());e.f=.06;e.burn=Math.max(e.burn>0?e.burn:0,A.burn)}}}}
  P.arB=P.arB.filter(b=>!b.dead)}
 // --- スケート：滑走中、通った道が凍る ---
 if(P.skT>0){const A=A2.skate;P.skT-=dt;P.skK-=dt;
  if(P.skK<=0){P.skK=A.trail;if(Z.length<320)Z.push({x:P.x-8,y:P.y,r:A.zr,t:A.zt,k:'i'})}
  if(Math.random()<dt*50)Q.push({x:P.x-10,y:P.y+(Math.random()-.5)*30,vx:-160,vy:(Math.random()-.5)*60,t:.4,m:.4,c:Math.random()<.5?'#cff':'#fff',s:4});
  if(P.skT<=0)P.spd/=A.spd}
 if(P.pa==='slide'&&P.dd>0){P.sdT-=dt;if(P.sdT<=0){P.sdT=.05;if(Z.length<320)Z.push({x:P.x,y:P.y,r:30,t:1.8,k:'i'})}}
 // --- 戦車：主砲の弾 ---
 if(P.shells.length){const A=A2.tank;
  for(const s of P.shells){s.x+=s.vx*dt;
   Q.push({x:s.x-16,y:s.y+(Math.random()-.5)*6,vx:-60,vy:(Math.random()-.5)*40,t:.25,m:.25,c:Math.random()<.5?'#fd8':'#fff',s:5});
   let hit=s.x>W+10;
   if(!hit)for(const e of tg){if(live(e)&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+16){hit=true;break}}
   if(hit){s.dead=1;boom(Math.min(s.x,W-20),s.y,A.r,A.dmg,A.knock,'#fc6',1)}}
  P.shells=P.shells.filter(s=>!s.dead)}
 // --- まっちょ：巨大化と体当たり ---
 if(P.muT>0){const A=A2.macho;P.muT-=dt;
  const k=Math.min(1,P.muT/.35,(A2.macho.dur-P.muT)/.2);CHR[P.ci].ph=PH0[P.ci]*(1+A.grow*Math.max(0,k));
  P.slmT-=dt;
  for(const e of E){if(!live(e)||Math.hypot(e.x-P.x,e.y-P.y)>=e.r+P.r*2.4)continue;
   if(e.slm>S.t)continue;e.slm=S.t+A.slamGap;
   ad(e,A.slam*dm());e.f=.06;shove(e,P.x-30,P.y,46,520);burst(e.x,e.y,10,'#fb6',300,.35,5);S.shake=Math.max(S.shake,.18);se('exp',.35,70)}
  if(Math.random()<dt*50)Q.push({x:P.x+(Math.random()-.5)*34,y:P.y+(Math.random()-.5)*50,vx:(Math.random()-.5)*60,vy:-100,t:.45,m:.45,c:Math.random()<.5?'#f84':'#fc4',s:5});
  if(P.muT<=0){P.dmg/=1+A.atk;P.arm/=1-A.arm;CHR[P.ci].ph=PH0[P.ci]}}
 // --- アビリティ（持続的な効果） ---
 if(P.pa==='rescue'){const low=P.hp>0&&P.hp<=P.max*P2.rescueHp;
  if(low&&!P.rsOn){P.arm*=1-P2.rescueCut;P.rsOn=1;pop('救助隊魂！',2)}else if(!low&&P.rsOn){P.arm/=1-P2.rescueCut;P.rsOn=0}}
 let want=1;
 if(P.pa==='blaze'){let n=0;for(const e of tg)if(e.burn>0&&e.hp>0&&e.x<W)n++;want=1+Math.min(P2.blazeMax,n*P2.blazeStep)}
 if(want!==P.cxF){P.dmg*=want/P.cxF;P.cxF=want}
 if(P.pa==='sub'){P.subT-=dt;if(P.subT<=0){P.subT=P2.subCd;M.push({x:P.x,y:P.y,a:(Math.random()-.5)*2.4,t:0});se('pshot',.14,50)}}
 if(P.reT>0)P.reT-=dt}

// ---- 敵を倒したとき ----
function onKill(e){
 if(P.cx!==1||e.k==='box'||e.k==='gpart')return;
 if(P.kp)heal(P.max*P.kp);
 if(P.spr&&e.burn>0)spreadFire(e)}

// ============================================================
//  本体へのつなぎ込み
// ============================================================
{const _ac=applyChar;applyChar=function(){_ac();applyNew()}}

{const _u=update;update=function(dt){
 if(S.state!=='play'||!P||P.cx!==1)return _u.call(this,dt);
 if(P.areq){P.areq=0;if(P.acd<=0){P.acd=P.amax;cast()}}      // 新キャラの必殺技は、本体に渡さずここで発動
 const ds=(P.dtm!==1||P.dcf!==1)&&P.dreq&&P.dc-dt<=0,snap=E.slice();
 const r=_u.call(this,dt);
 for(const e of snap)if(e.dd&&!e.cxd){e.cxd=1;onKill(e)}
 if(ds&&P.dd>0){P.dd*=P.dtm;P.dc=P.dcm=(P.dcm||CFG.player.dodge.cooldown)*P.dcf}
 tick(dt);
 return r}}

{const _h=hurt;hurt=function(n){
 if(P.cx===1&&P.muT>0&&Math.abs(n-CFG.enemyCommon.contactDamage)<.5)return;      // パンプ中は、敵に触れてもダメージなし
 const hp0=P.hp,st0=S.state;
 _h(n);
 if(P.cx===1&&P.hp<hp0){
  if(P.cap){const lim=Math.max(1,Math.round(P.max*P.cap));if(hp0-P.hp>lim){P.hp=hp0-lim;if(S.state==='over'&&P.hp>0)S.state=st0}}
  if(P.hiv)P.inv+=P.hiv;
  if(P.pa==='reactive'&&P.reT<=0){P.reT=P2.reactCd;boom(P.x,P.y,P2.reactR,P2.reactDmg,380,'#9cf',0);pop('反応装甲！',2)}}}}

// ============================================================
//  レア度の表示・キャラ選択画面・ガチャ
// ============================================================
const rarCol=r=>r==='SMMMMR'?'hsl('+((Date.now()/6)%360|0)+',100%,66%)':(RAR[r]||RAR.N).col;
function rarBadge(x,y,w,h,r,fs,al){g.font=fs+'px Lubri,sans-serif';w=Math.max(w,g.measureText(r).width+14);if(al==='right')x-=w;else if(al==='center')x-=w/2;rr(x,y,w,h,5);g.fillStyle='rgba(8,12,24,.92)';g.fill();g.strokeStyle=rarCol(r);g.lineWidth=2;g.stroke();g.lineWidth=1;txt(r,x+w/2,y+h/2+fs*.36,fs,'center',rarCol(r))}
function fitTxt(s,x,y,maxW,sz,al,c){let f=sz;g.font=f+'px Lubri,sans-serif';while(f>9&&g.measureText(s).width>maxW){f--;g.font=f+'px Lubri,sans-serif'}txt(s,x,y,f,al,c)}
const GRID={cols:5,w:170,h:72,gx:6,gy:6,x0:40,y0:56};
const cardXY=i=>({x:GRID.x0+(i%GRID.cols)*(GRID.w+GRID.gx),y:GRID.y0+((i/GRID.cols)|0)*(GRID.h+GRID.gy)});

drawChars=function(){
 const UL=CFG.passive.unlockLv;
 CHR.forEach((c,i)=>{const {x,y}=cardXY(i),w=GRID.w,h=GRID.h,sel=VOL.ch===i,lv=VOL.lv[i],rar=c.rar||'N';
  rr(x,y,w,h,10);g.fillStyle=sel?'#2a4a7a':'#1c2440';g.fill();g.strokeStyle=sel?'#ff6':rarCol(rar);g.lineWidth=sel?3:(rar==='N'?1.5:2.5);g.stroke();g.lineWidth=1;
  drawChSpr(i,x+4,y+4,40,h-8);
  g.font='16px Lubri,sans-serif';
  if(g.measureText(c.n).width<=w-54)txt(c.n,x+48,y+24,16,'left','#fff');
  else{const m=Math.ceil(c.n.length/2);fitTxt(c.n.slice(0,m),x+48,y+20,w-54,14,'left','#fff');fitTxt(c.n.slice(m),x+48,y+36,w-54,14,'left','#fff')}
  txt('Lv '+lv,x+50,y+60,13,'left','#bcd');
  rarBadge(x+w-6,y+42,48,22,rar,13,'right');
  if(!VOL.ownC[i]){rr(x,y,w,h,10);g.fillStyle='rgba(0,0,0,.62)';g.fill();txt('未所持',x+w/2,y+h/2+8,22,'center','#99a')}});
 const i=VOL.ch,c=CHR[i],lv=VOL.lv[i],s2=chS(i,lv),pt=VOL.pt[c.pt],cost=chCost(lv),rar=c.rar||'N';
 rr(40,228,880,238,12);g.fillStyle='rgba(20,28,50,.92)';g.fill();drawChSpr(i,410,236,190,126);g.strokeStyle=rarCol(rar);g.lineWidth=1.5;g.stroke();g.lineWidth=1;
 rarBadge(60,238,64,22,rar,14);fitTxt(c.n,134,255,270,20,'left','#fff');
 fitTxt('必殺技「'+c.ab+'」',60,282,340,17,'left','#ff9');
 (c.desc?c.desc(lv):abDesc(i,lv)).split('\n').forEach((l,j)=>txt(l,60,306+j*22,15,'left','#cde'));
 txt('HP '+s2.hp+'　速度 '+s2.spd+'　攻撃 ×'+s2.atk.toFixed(2)+'　CD '+s2.cd+'秒',60,352,13,'left','#9ab');
 txt(c.type+'　'+PTN[c.pt]+'：'+pt,760,254,16,'center',c.col);
 if(lv<CFG.character.maxLevel){const n=chS(i,lv+1);txt('次のLv：HP '+n.hp+' / 速度 '+n.spd,760,278,14,'center','#bcd');txt('攻撃力 ×'+n.atk.toFixed(2)+' / CD '+n.cd+'秒',760,298,14,'center','#bcd');
  drawBtn({x:650,y:308,w:220,h:46,t:'強化　'+cost,sub:pt>=cost?'':'ポイント不足',dis:pt<cost})}
 else drawBtn({x:650,y:308,w:220,h:46,t:'最大レベル',dis:1});
 txt('所持：攻撃 '+VOL.pt.atk+'　防衛 '+VOL.pt.def+'　機動 '+VOL.pt.mob,760,372,12,'center','#9ab');
 txt('アビリティ',60,376,15,'left','#ff9');txt(lv>=UL?'1つだけ選んで有効化（もう一度タップで解除）':'キャラLv'+UL+'で3種類のアビリティを獲得します',150,376,13,'left','#9ab');
 PAS[i].forEach((a,k)=>{const x=54+k*288,y=384,w=276,h=80,on=lv>=UL&&VOL.ab[i]===k;
  rr(x,y,w,h,10);g.fillStyle=on?'#2a4a7a':'#161d30';g.fill();g.strokeStyle=on?'#ff6':'#456';g.lineWidth=on?3:1;g.stroke();g.lineWidth=1;
  fitTxt(a.n,x+12,y+22,150,17,'left',lv<UL?'#789':on?'#ff6':'#fff');
  a.d.forEach((l,j)=>fitTxt(l,x+12,y+40+j*16,w-24,13,'left',lv<UL?'#678':'#bcd'));
  if(on)txt('選択中',x+w-12,y+22,13,'right','#ff6');
  if(lv<UL){rr(x,y,w,h,10);g.fillStyle='rgba(0,0,0,.45)';g.fill();txt('Lv'+UL+'で解放',x+w-12,y+22,13,'right','#9ab')}})};

charClick=function(p){
 CHR.forEach((c,i)=>{const {x,y}=cardXY(i);if(p.x>x&&p.x<x+GRID.w&&p.y>y&&p.y<y+GRID.h&&VOL.ownC[i]){VOL.ch=i;saveSet()}});
 {const i=VOL.ch,lv=VOL.lv[i];if(lv>=CFG.passive.unlockLv&&p.y>384&&p.y<464)PAS[i].forEach((a,k)=>{const x=54+k*288;if(p.x>x&&p.x<x+276){VOL.ab[i]=VOL.ab[i]===k?-1:k;saveSet();se('heal',.5)}})}
 if(p.x>650&&p.x<870&&p.y>308&&p.y<354){const i=VOL.ch,c=CHR[i],lv=VOL.lv[i],cost=chCost(lv);if(lv<CFG.character.maxLevel&&VOL.pt[c.pt]>=cost){VOL.pt[c.pt]-=cost;VOL.lv[i]=lv+1;saveSet();se('heal',.5)}}};

// ---- ガチャ：キャラはレア度の重みで抽選（N > R > SR > SMMMMR の順に出にくい） ----
function pickChar(){
 const has={};CHR.forEach(c=>{has[c.rar||'N']=1});let tot=0;
 for(const r in has)tot+=(RAR[r]?RAR[r].w:1);
 let x=Math.random()*tot,pick='N';for(const r in has){x-=(RAR[r]?RAR[r].w:1);if(x<=0){pick=r;break}}
 const list=[];CHR.forEach((c,i)=>{if((c.rar||'N')===pick)list.push(i)});
 return list[Math.random()*list.length|0]}
gachaOnce=function(){const r=Math.random(),GC=CFG.gacha;
 if(r<GC.chipRate){const t=Math.random()*CH.length|0;let l=1;if(Math.random()<GC.chipRareRate){const q=Math.random();l=q<GC.chipRareLv[0]?2:q<GC.chipRareLv[1]?3:q<GC.chipRareLv[2]?4:5}VOL.chips.push({id:VOL.nid++,t,l});return{k:'chip',n:CH[t].n,l,col:CCOL[t],rare:l>=2}}
 if(r<GC.chipRate+GC.weaponRate){const i=Math.random()*WP.length|0,dup=!!VOL.ownW[i];if(dup)for(const k in VOL.pt)VOL.pt[k]+=GC.dupWeaponPt;else VOL.ownW[i]=1;return{k:'weapon',n:WP[i].n,col:'#c6f',rare:true,dup:dup?'ダブり → 開発Pt 各+'+GC.dupWeaponPt:'NEW!'}}
 const i=pickChar(),c=CHR[i],rar=c.rar||'N',pts=(RAR[rar]||RAR.N).dup,dup=!!VOL.ownC[i];
 if(dup)VOL.pt[c.pt]+=pts;else VOL.ownC[i]=1;
 return{k:'char',n:c.n,ci:i,rar,col:rarCol(rar),rare:true,dup:dup?'ダブり → '+PTN[c.pt]+'+'+pts:'NEW!'}};

drawGachaRes=function(){g.fillStyle='rgba(0,0,0,.82)';g.fillRect(0,0,W,H);txt('ガチャ結果',W/2,56,28,'center');
 const n=gRes.length,cw=n===1?300:170,ch=n===1?240:130,cols=n===1?1:5;
 gRes.forEach((r,k)=>{const col=k%cols,row=k/cols|0,x=n===1?330:40+col*182,y=n===1?110:96+row*150,t=Math.max(0,Math.min(1,(Date.now()-gT-k*70)/260));if(t<=0)return;
  g.save();g.globalAlpha=t;g.translate(x+cw/2,y+ch/2);g.scale(.6+.4*t,.6+.4*t);g.translate(-cw/2,-ch/2);
  const top=r.k==='char'&&(r.rar==='SR'||r.rar==='SMMMMR');
  if(top){g.shadowColor=rarCol(r.rar);g.shadowBlur=r.rar==='SMMMMR'?28:16}
  rr(0,0,cw,ch,12);g.fillStyle=r.k==='char'&&r.rar==='SMMMMR'?'#40305a':r.rare?'#3a3050':'#1c2440';g.fill();
  const tx=r.k==='char'?cw/2+(n===1?64:28):cw/2;if(r.k==='char')drawChSpr(r.ci,n===1?12:4,n===1?40:34,n===1?124:58,n===1?160:70);
  g.strokeStyle=r.k==='char'?rarCol(r.rar):r.col;g.lineWidth=top?6:r.rare?4:2;g.stroke();g.lineWidth=1;g.shadowBlur=0;
  if(r.k==='char')rarBadge(tx,n===1?8:6,n===1?68:48,n===1?26:20,r.rar,n===1?17:13,'center');
  else txt(r.k==='chip'?'チップ':'武器',tx,26,n===1?18:13,'center',r.col);
  fitTxt(r.n,tx,ch/2-(n===1?0:2),(r.k==='char'?(n===1?150:96):cw-12),n===1?30:15,'center','#fff');
  if(r.l)txt('Lv '+r.l,cw/2,ch/2+(n===1?42:24),n===1?24:16,'center',r.l>=2?'#ff6':'#fff');
  if(r.dup)txt(r.dup,cw/2,ch-16,n===1?15:11,'center',r.dup==='NEW!'?'#ff6':'#9ab');
  g.restore()});
 txt('タップで閉じる',W/2,462,16,'center','#bcd')};

// ---- 設定画面のテスト用ボタン：冷蔵庫まさしだけ → 全キャラ入手 ----
{const _ub=uiBtns;uiBtns=function(){const r=_ub();
 for(const b of r)if(b.t==='冷蔵庫まさし入手（テスト用）'){b.t='全キャラ入手（テスト用）';b.fn=()=>{CHR.forEach((_,i)=>{VOL.ownC[i]=1});saveSet();se('heal',.5)}}
 return r}}

// ============================================================
//  画面の演出（本体の draw の後に重ねる）
// ============================================================
function fxDraw(){
 const st=S.state;
 if(st==='gacha'&&!gRes.length){
  let x=W/2-250;txt('キャラのレア度：',x,468,13,'left','#9ab');x+=108;
  const tot=Object.keys(RAR).reduce((s,r)=>s+(CHR.some(c=>(c.rar||'N')===r)?RAR[r].w:0),0)||1;
  for(const r in RAR){if(!CHR.some(c=>(c.rar||'N')===r))continue;const s=r+' '+(RAR[r].w/tot*100).toFixed(0)+'%';txt(s,x,468,13,'left',rarCol(r));x+=g.measureText(s).width+18}
  return}
 if(!(st==='play'||st==='bossdie')||!P||P.cx!==1)return;
 const t=Date.now()/1000;
 g.save();
 // 強化中のオーラ（プロテイン／パンプアップ）
 if(P.pT>0){g.strokeStyle='rgba(255,190,70,'+(.5+.3*Math.sin(t*14))+')';g.lineWidth=3;g.beginPath();g.arc(P.x,P.y,(CHR[P.ci].ph||80)*.5+4+3*Math.sin(t*10),0,7);g.stroke();g.lineWidth=1}
 if(P.muT>0){const R=(CHR[P.ci].ph||80)*.55,gr=g.createRadialGradient(P.x,P.y,R*.3,P.x,P.y,R*1.5);gr.addColorStop(0,'rgba(255,120,40,0)');gr.addColorStop(1,'rgba(255,90,30,'+(.35+.15*Math.sin(t*16))+')');g.fillStyle=gr;g.beginPath();g.arc(P.x,P.y,R*1.5,0,7);g.fill()}
 // 放水
 if(P.hoT>0){const A=A2.hose,x0=P.x+16,y0=P.y,a=Math.min(1,P.hoT*5,(A.dur-P.hoT)*10),len=W-x0;
  g.globalAlpha=.9*a;const gr=g.createLinearGradient(x0,0,W,0);gr.addColorStop(0,'rgba(215,243,255,.9)');gr.addColorStop(.6,'rgba(120,190,255,.55)');gr.addColorStop(1,'rgba(90,160,255,.3)');
  g.fillStyle=gr;g.beginPath();g.moveTo(x0,y0-5);g.lineTo(W,y0-A.hw);g.lineTo(W,y0+A.hw);g.lineTo(x0,y0+5);g.closePath();g.fill();
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;
  for(let k=0;k<7;k++){const f=((t*1.6+k/7)%1),xx=x0+f*len,sp=(5+(A.hw-5)*f)*Math.sin(k*2.1+t*7)*.8;g.beginPath();g.moveTo(xx,y0+sp);g.lineTo(xx+46,y0+sp*1.06);g.stroke()}
  g.lineWidth=1;g.globalAlpha=1}
 // 落ちてくる火炎瓶と着弾予告
 for(const b of P.arB){const A=A2.arson,k=Math.min(1,b.t/A.fall),yy=b.y-(1-k)*(1-k)*340,xx=b.x-(1-k)*90;
  g.strokeStyle='rgba(255,110,40,'+(.25+.4*k)+')';g.lineWidth=2;g.beginPath();g.arc(b.x,b.y,A.r*k,0,7);g.stroke();g.lineWidth=1;
  g.save();g.translate(xx,yy);g.rotate(t*9+b.x);g.fillStyle='#2c6';g.fillRect(-6,-3,12,17);g.fillRect(-3,-11,6,9);g.fillStyle='#fa3';g.beginPath();g.ellipse(0,-14,4,7,0,0,7);g.fill();g.fillStyle='#ffd24a';g.beginPath();g.ellipse(0,-13,2,4,0,0,7);g.fill();g.restore()}
 // 主砲の弾
 for(const s of P.shells){const gr=g.createRadialGradient(s.x,s.y,2,s.x,s.y,30);gr.addColorStop(0,'rgba(255,240,170,.95)');gr.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=gr;g.beginPath();g.arc(s.x,s.y,30,0,7);g.fill();
  g.fillStyle='#fff7d0';g.beginPath();g.ellipse(s.x,s.y,22,6,0,0,7);g.fill();g.fillStyle='#e94';g.beginPath();g.ellipse(s.x+8,s.y,10,5,0,0,7);g.fill()}
 g.restore();
 // 状態表示（体力ゲージの下）
 let ty=78;
 if(P.pT>0){txt('プロテイン！ 攻撃・連射UP '+Math.ceil(P.pT)+'秒',14,ty,12,'left','#fc6');ty+=16}
 if(P.muT>0){txt('パンプアップ！ '+Math.ceil(P.muT)+'秒',14,ty,12,'left','#f96');ty+=16}
 if(P.skT>0){txt('スケーティング '+Math.ceil(P.skT)+'秒',14,ty,12,'left','#9df');ty+=16}
 if(P.pa==='blaze'&&P.cxF>1)txt('火事場！ 攻撃力 +'+apc2(P.cxF-1)+'%',14,ty,12,'left','#f96')}

{const _d=draw;draw=function(){_d.apply(this,arguments);try{fxDraw()}catch(err){console.error(err)}}}
})();
