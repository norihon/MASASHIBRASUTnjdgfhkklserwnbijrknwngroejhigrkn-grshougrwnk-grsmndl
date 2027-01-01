// ============================================================
//  実績（アチーブメント）
//  ・ホーム画面の「実績」ボタンから開く。条件を満たすと「受取可」になり、「受け取る」を押すと報酬がもらえる
//  ・種類は3つ
//     1) ボス撃破 ……… 各ステージのボスを倒す（ステージ1〜5・7〜10）＋ 全ボス撃破
//     2) 累計 ……… 倒した敵の数・出撃回数・回避の回数などが、合計でいくつを超えたか（この実績の追加以降の分から数える）
//     3) 1回の戦闘 ……… 1回の出撃の中で、敵を○体倒す・ノーダメージでクリアする、など（達成した記録は残る）
//  ・達成した瞬間に、画面の上に「実績達成！」が出る。すでにクリア済みのステージのボス撃破は、最初から「受取可」になる
//  ・報酬は gem（ガチャ石）／coin（コイン）／pt（開発ポイント。atk 攻撃・def 防衛・mob 機動）。数値は下の表で変えられる
//  ・保存：受け取り済み VOL.ach.claimed ／ 累計の数 VOL.ach.stat ／ 1回の戦闘の達成記録 VOL.ach.got（データの初期化で消える）
//  ・実績を足すときは、下の ACH_BOSS / ACH_CUM / ACH_RUN の表に1行足すだけ
// ============================================================
(function(){
const ACH_CFG={perPage:8,toastMs:4500,saveEvery:10};   // 1ページの件数／達成の表示時間(ms)／戦闘中に累計を保存する間隔(秒)

// ---------- 1) ボス撃破：[ステージの番号, VOL.clrs の番号（＝CFG.stages の並び順）, ボスの名前, 報酬] ----------
const ACH_BOSS=[
 [1,0,'巨大な手',{gem:100,coin:50}],
 [2,1,'ワーム',{gem:120,coin:60}],
 [3,2,'深淵の異形',{gem:150,coin:80}],
 [4,3,'カタツムリ',{gem:150,coin:80}],
 [5,4,'プラナリア',{gem:200,coin:100}],
 [6,9,'多頭花',{gem:200,coin:100,pt:{mob:100}}],
 [7,8,'カマキリ',{gem:200,coin:100,pt:{def:100}}],
 [8,5,'ミサイルゆうくん',{gem:250,coin:120,pt:{atk:100}}],
 [9,6,'原子炉蜘蛛',{gem:250,coin:120,pt:{def:100}}],
 [10,7,'異形の神',{gem:500,coin:300,pt:{atk:150,def:150,mob:150}}]];
const ACH_ALL={gem:1000,coin:500,pt:{atk:300,def:300,mob:300}};   // 全ステージのボスを倒したときの報酬

// ---------- 2) 累計：[数える項目, 目標の数, 名前, 説明, 報酬] ----------
//   kills＝倒した敵の数（ボスは含まない）／runs＝出撃した回数／clears＝ステージのボスを倒した回数／dashes＝回避した回数／picks＝取ったスキルの数
const ACH_CUM=[
 ['kills',100,'敵を100体倒す（累計）','倒した敵の数が、合計100体を超える',{gem:50,coin:50}],
 ['kills',1000,'敵を1,000体倒す（累計）','倒した敵の数が、合計1,000体を超える',{gem:150,coin:100}],
 ['kills',5000,'敵を5,000体倒す（累計）','倒した敵の数が、合計5,000体を超える',{gem:300,coin:200}],
 ['kills',10000,'敵を10,000体倒す（累計）','倒した敵の数が、合計10,000体を超える',{gem:600,coin:400,pt:{atk:100,def:100,mob:100}}],
 ['runs',10,'10回出撃する','出撃した回数が、合計10回になる',{gem:50,coin:50}],
 ['runs',50,'50回出撃する','出撃した回数が、合計50回になる',{gem:150,coin:100}],
 ['clears',10,'ボスを10回倒す（累計）','ステージのボスを倒した回数が、合計10回になる',{gem:100,coin:80}],
 ['clears',50,'ボスを50回倒す（累計）','ステージのボスを倒した回数が、合計50回になる',{gem:300,coin:200}],
 ['dashes',100,'回避を100回する（累計）','回避した回数が、合計100回になる',{gem:60,coin:40}],
 ['dashes',1000,'回避を1,000回する（累計）','回避した回数が、合計1,000回になる',{gem:200,coin:150}],
 ['picks',100,'スキルを100個取る（累計）','レベルアップで取ったスキルが、合計100個になる',{gem:80,coin:60}],
 ['picks',500,'スキルを500個取る（累計）','レベルアップで取ったスキルが、合計500個になる',{gem:250,coin:150}]];

// ---------- 3) 1回の戦闘：[ID, 名前, 説明, 達成の条件（その出撃の数 r を使う）, 報酬] ----------
//   r.kills 倒した敵 ／ r.picks 取ったスキル ／ r.dashes 回避 ／ r.dmg 受けたダメージの合計 ／ r.cleared ボスを倒してクリアしたか ／ r.hpRate クリアしたときの体力の割合
//   S.en があるときはエンドレス（S.t＝生き残った秒数、S.en.kills＝倒したボスの数）
const ACH_RUN=[
 ['k100','1回の戦闘で敵を100体倒す','1回の出撃で、敵を100体倒す',r=>r.kills>=100,{gem:60,coin:40}],
 ['k200','1回の戦闘で敵を200体倒す','1回の出撃で、敵を200体倒す',r=>r.kills>=200,{gem:120,coin:80}],
 ['k400','1回の戦闘で敵を400体倒す','1回の出撃で、敵を400体倒す',r=>r.kills>=400,{gem:250,coin:150}],
 ['p10','1回の戦闘でスキルを10個取る','1回の出撃で、レベルアップのスキルを10個取る',r=>r.picks>=10,{gem:60,coin:40}],
 ['p20','1回の戦闘でスキルを20個取る','1回の出撃で、レベルアップのスキルを20個取る',r=>r.picks>=20,{gem:150,coin:100}],
 ['d30','1回の戦闘で回避を30回する','1回の出撃で、回避を30回使う',r=>r.dashes>=30,{gem:60,coin:40}],
 ['d60','1回の戦闘で回避を60回する','1回の出撃で、回避を60回使う',r=>r.dashes>=60,{gem:150,coin:100}],
 ['nodmg','ノーダメージでクリア','一度もダメージを受けずに、ボスを倒す',r=>r.cleared&&r.dmg===0,{gem:300,coin:200,pt:{def:100}}],
 ['pinch','ギリギリでクリア','体力10%以下の状態で、ボスを倒す',r=>r.cleared&&r.hpRate<=.1,{gem:200,coin:120}],
 ['en300','エンドレスで5分生き残る','エンドレスで、5分間生き残る',r=>!!S.en&&S.t>=300,{gem:150,coin:100}],
 ['en600','エンドレスで10分生き残る','エンドレスで、10分間生き残る',r=>!!S.en&&S.t>=600,{gem:400,coin:250}],
 ['enb3','エンドレスでボスを3体倒す','エンドレスの1回の挑戦で、ボスを3体倒す',r=>!!S.en&&S.en.kills>=3,{gem:250,coin:150}]];

// ---------- 実績の一覧を作る ----------
const nf=n=>String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const STAT_KEYS=['kills','runs','clears','dashes','picks'];
const ens=()=>{let a=VOL.ach;if(!a||typeof a!=='object')a=VOL.ach={};
 for(const k of ['claimed','got','stat'])if(!a[k]||typeof a[k]!=='object')a[k]={};
 for(const k of STAT_KEYS)if(typeof a.stat[k]!=='number')a.stat[k]=0;return a};
const stat=()=>ens().stat;
const bossN=()=>ACH_BOSS.filter(b=>VOL.clrs[b[1]]).length;
const ACH=ACH_BOSS.map(([no,ci,boss,rw])=>({id:'boss'+no,n:'STAGE '+no+'　'+boss+'を倒す',d:'ステージ'+no+'のボスを撃破する',ok:()=>!!VOL.clrs[ci],rw}));
ACH.push({id:'bossAll',n:'全ボス撃破',d:'すべてのステージのボスを倒す',ok:()=>bossN()>=ACH_BOSS.length,prog:()=>bossN()+' / '+ACH_BOSS.length,rw:ACH_ALL});
for(const [key,goal,n,d,rw] of ACH_CUM)ACH.push({id:'cum_'+key+goal,n,d,ok:()=>stat()[key]>=goal,prog:()=>'現在 '+nf(Math.min(goal,stat()[key]))+' / '+nf(goal),rw});
for(const [id,n,d,fn,rw] of ACH_RUN)ACH.push({id:'run_'+id,n,d,run:fn,ok:()=>!!ens().got['run_'+id],rw});

// ---------- 状態の取り出し ----------
const done=a=>{try{return !!a.ok()}catch(e){return false}};
const claimed=a=>!!ens().claimed[a.id];
const ready=()=>ACH.filter(a=>done(a)&&!claimed(a));
const PN={atk:'攻撃',def:'防衛',mob:'機動'};
function rwText(rw){const p=[];if(rw.gem)p.push('ガチャ石 '+rw.gem);if(rw.coin)p.push('コイン '+rw.coin);
 if(rw.pt){const ks=Object.keys(rw.pt).filter(k=>rw.pt[k]);if(ks.length){const v=rw.pt[ks[0]];p.push(ks.length>1&&ks.every(k=>rw.pt[k]===v)?'開発Pt 各'+v:ks.map(k=>PN[k]+'Pt '+rw.pt[k]).join('・'))}}
 return p.join('／')}

// ---------- 受け取り ----------
let page=0,msg='',msgT=0;
const say=m=>{msg=m;msgT=Date.now()+4000};
function grant(rw){VOL.gem+=rw.gem||0;VOL.coin+=rw.coin||0;if(rw.pt)for(const k in rw.pt)VOL.pt[k]=(VOL.pt[k]||0)+rw.pt[k]}
function claim(a,quiet){if(!done(a)||claimed(a))return false;ens().claimed[a.id]=1;grant(a.rw);if(!quiet){saveSet();se('heal',.6);say('報酬を受け取りました！　'+rwText(a.rw))}return true}
function claimAll(){let n=0;const t={gem:0,coin:0,pt:{}};
 for(const a of ACH)if(claim(a,true)){n++;t.gem+=a.rw.gem||0;t.coin+=a.rw.coin||0;if(a.rw.pt)for(const k in a.rw.pt)t.pt[k]=(t.pt[k]||0)+a.rw.pt[k]}
 if(n){saveSet();se('heal',.6);say(n+'件の報酬を受け取りました！　'+rwText({gem:t.gem,coin:t.coin}))}}

// ---------- 戦闘中の数え上げ ----------
const newRun=()=>({kills:0,picks:0,dashes:0,dmg:0,cleared:0,hpRate:1});
let run=newRun(),dirty=0,saveT=0;
function flush(){if(dirty){dirty=0;saveT=0;saveSet()}}
function scan(){   // 1回の戦闘の実績：条件を満たしたら、達成の記録を残す
 const got=ens().got;
 for(const a of ACH)if(a.run&&!got[a.id]){let ok=false;try{ok=!!a.run(run)}catch(e){}if(ok){got[a.id]=1;dirty=1}}
 sync()}

// ---------- 達成の通知（画面の上に出る） ----------
let prev={};const toasts=[];
function sync(silent){for(const a of ACH){const d=done(a);if(d&&!prev[a.id]&&!silent)toasts.push({a,t:Date.now()});prev[a.id]=d}}
function drawToasts(){const now=Date.now();
 while(toasts.length&&now-toasts[0].t>ACH_CFG.toastMs)toasts.shift();
 if(UI.includes(S.state))return;   // ホームなどのメニュー画面では出さない（実績画面・ホームのバッジで確認できる）
 toasts.slice(0,3).forEach((o,i)=>{const age=now-o.t,k=Math.min(1,age/250),al=Math.min(1,(ACH_CFG.toastMs-age)/400),y=84+i*58-(1-k)*18;
  g.save();g.globalAlpha=Math.max(0,al)*k;
  rr(W/2-230,y,460,50,12);g.fillStyle='rgba(30,24,8,.88)';g.fill();g.strokeStyle='#fc4';g.lineWidth=2;g.stroke();
  txt('実績達成！',W/2-210,y+21,13,'left','#fc4');
  txt(o.a.n,W/2-210,y+41,18,'left','#fff');
  g.restore();g.lineWidth=1})}

// ---------- 実績画面 ----------
const pages=()=>Math.max(1,Math.ceil(ACH.length/ACH_CFG.perPage));
const curPage=()=>(page=Math.max(0,Math.min(pages()-1,page)));
const rowRect=i=>({x:40,y:76+i*44,w:880,h:40});
function drawBtn2(b){rr(b.x,b.y,b.w,b.h,10);g.fillStyle=b.dis?'#262b36':b.hl?'#2a7a4a':'#223052';g.fill();g.strokeStyle=b.dis?'#555':b.hl?'#6f8':'#6cf';g.lineWidth=2;g.stroke();g.lineWidth=1;
 txt(b.t,b.x+b.w/2,b.y+b.h/2+6,b.fs||18,'center',b.dis?'#889':'#fff')}
function drawAch(){
 txt('実績',W/2,46,28,'center');
 txt('ガチャ石 '+VOL.gem,W-30,46,20,'right','#8df');txt('コイン '+VOL.coin,W-30,70,18,'right','#fc4');
 const per=ACH_CFG.perPage,pg=curPage();
 for(let i=0;i<per;i++){const a=ACH[pg*per+i];if(!a)break;
  const R=rowRect(i),d=done(a),c=claimed(a);
  rr(R.x,R.y,R.w,R.h,8);g.fillStyle=c?'rgba(24,32,46,.9)':d?'rgba(70,54,16,.92)':'rgba(20,28,50,.92)';g.fill();
  g.strokeStyle=d&&!c?'#fc4':'#456';g.lineWidth=2;g.stroke();g.lineWidth=1;
  g.beginPath();g.arc(R.x+26,R.y+20,12,0,7);g.fillStyle=c?'#3a8a55':d?'#fc4':'#2a3550';g.fill();
  if(d){g.save();g.strokeStyle=c?'#fff':'#432';g.lineWidth=3;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(R.x+20,R.y+20);g.lineTo(R.x+24,R.y+25);g.lineTo(R.x+32,R.y+14);g.stroke();g.restore();g.lineWidth=1}
  txt(a.n,R.x+54,R.y+18,17,'left',c?'#9ab':'#fff');
  txt(a.d+(a.prog&&!d?'（'+a.prog()+'）':''),R.x+54,R.y+35,12,'left','#9ab');
  txt(rwText(a.rw),R.x+R.w-150,R.y+25,13,'right',c?'#876':'#fc4');
  if(c)txt('受取済み',R.x+R.w-72,R.y+26,15,'center','#7c9');
  else if(!d)txt('未達成',R.x+R.w-72,R.y+26,15,'center','#789')}
 for(const b of uiBtns())drawBtn2(b);
 if(pages()>1)txt((pg+1)+' / '+pages(),W/2,455,16,'center','#9ab');
 if(Date.now()<msgT)txt(msg,W/2,70,15,'center','#9f9');
 const y=H-66;g.fillStyle='rgba(10,14,24,.94)';g.fillRect(0,y,W,66);g.fillStyle='rgba(120,200,255,.3)';g.fillRect(0,y,W,2);
 NAV.forEach(([k,n],i)=>{txt(n,i*160+80,y+42,22,'center','#cde')})}

// ---------- 既存の処理へのつなぎ込み ----------
if(!UI.includes('ach'))UI.push('ach');
{const _ub=uiBtns;uiBtns=function(){const r=_ub.apply(this,arguments),st=S.state;
 if(st==='home'){const n=ready().length,d=ACH.filter(done).length;
  r.push({x:480,y:400,w:380,h:58,t:'実績',sub:'達成 '+d+' / '+ACH.length+(n?'　受取可 '+n+'件':''),go:'ach'})}
 else if(st==='ach'){const n=ready().length,per=ACH_CFG.perPage,pg=curPage();
  r.push({x:24,y:22,w:200,h:36,fs:16,t:'まとめて受け取る',fn:claimAll,dis:!n,hl:n>0});
  for(let i=0;i<per;i++){const a=ACH[pg*per+i];if(!a)break;
   if(done(a)&&!claimed(a)){const R=rowRect(i);r.push({x:R.x+R.w-134,y:R.y+6,w:124,h:28,fs:16,t:'受け取る',hl:1,fn:()=>{claim(a)}})}}
  if(pages()>1)r.push({x:360,y:436,w:90,h:34,fs:16,t:'前へ',dis:pg<=0,fn:()=>{page=Math.max(0,page-1)}},{x:510,y:436,w:90,h:34,fs:16,t:'次へ',dis:pg>=pages()-1,fn:()=>{page=Math.min(pages()-1,page+1)}})}
 return r}}
{const _du=drawUI;drawUI=function(){
 if(S.state==='ach'){drawAch();return}
 const r=_du.apply(this,arguments);
 if(S.state==='home'){const n=ready().length;
  if(n){g.fillStyle='#e33';g.beginPath();g.arc(846,406,14,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.lineWidth=1;txt(String(n),846,412,15,'center')}}
 return r}}
// 出撃：その回の数え直し＋出撃回数
{const _sr=startRun;startRun=function(){const r=_sr.apply(this,arguments);run=newRun();stat().runs++;dirty=1;scan();return r}}
// 戦闘中：敵を倒した数・受けたダメージ・回避・スキル取得を、1フレームごとの変化から数える
{const _u=update;update=function(dt){
 const before=E.slice(),hp0=P.hp,dd0=P.dd,st0=S.state,s=stat();
 const r=_u.apply(this,arguments);
 for(const e of before)if(e.dd&&!e._ak){e._ak=1;if(e.k!=='box'&&e.k!=='gpart'){run.kills++;s.kills++;dirty=1}}   // 倒した敵（壊せる箱やボスの部位は数えない）
 if(P.hp<hp0){run.dmg+=hp0-P.hp}                                  // 体力が減った分（毒なども含む）
 if(P.dd>dd0&&dd0<=0){run.dashes++;s.dashes++;dirty=1}            // 回避の開始
 if(st0==='play'&&S.state==='pick'){run.picks++;s.picks++;dirty=1} // レベルアップ（スキル選択）
 scan();
 saveT+=dt;if(dirty&&saveT>=ACH_CFG.saveEvery)flush();
 return r}}
// ボスを倒してクリア
{const _bd=bossDie;bossDie=function(){const r=_bd.apply(this,arguments);
 if(S.state==='clear'&&!run.cleared){run.cleared=1;run.hpRate=P.max>0?P.hp/P.max:1;stat().clears++;dirty=1;flush()}
 scan();return r}}
// 画面の更新：戦闘が終わったら累計を保存し、達成の表示を重ねる
{const _d=draw;draw=function(){_d.apply(this,arguments);
 if(dirty&&S.state!=='play'&&S.state!=='bossdie'&&S.state!=='pick')flush();   // 戦闘が終わった（やられた・クリアした・メニューに戻った）ら保存
 try{drawToasts()}catch(err){console.error(err)}}}
{const _rd=resetData;resetData=function(){const r=_rd.apply(this,arguments);VOL.ach={};ens();run=newRun();prev={};toasts.length=0;page=0;dirty=0;sync(true);saveSet();return r}}
addEventListener('visibilitychange',()=>{if(document.hidden)flush()});addEventListener('pagehide',flush);

ens();sync(true);
})();
