// ============================================================
//  マップ解放・スキル解放  （unlock.js）
//  ・マップ：ステージ番号の順に、前のステージをクリアすると次が出撃できる（クリア済みのステージはいつでも出撃可）
//  ・エンドレス：CFG.mapUnlock.endless の番号のステージをクリアすると解放
//  ・スキル：解放条件は index.html の SK の unl / unlNo（ステージ3・ステージ6のクリア）
//  ・管理者モード中は、すべてのマップとスキルが解放される
//  ・オフにするには：CFG.mapUnlock.enabled / CFG.skillUnlock.enabled を false
//  ※ 画面や処理につなぎ込むので、ほかの assets の js より後（最後）に読み込むこと
// ============================================================
(()=>{
CFG.mapUnlock=Object.assign({enabled:true,endless:3},CFG.mapUnlock);

// ---------- 解放の判定 ----------
const order=()=>STG.map((s,i)=>i).filter(i=>typeof STG[i].no!=='string').sort((a,b)=>(STG[a].no||a+1)-(STG[b].no||b+1));
const noOf=i=>STG[i].no||i+1;
// 出撃できない理由（出撃できるなら null）
function lockReason(i){
 if(!CFG.mapUnlock.enabled||VOL.admin||!STG[i]||VOL.clrs[i])return null;
 if(STG[i].no==='∞')return VOL.endT||stgClr(CFG.mapUnlock.endless)?null:'STAGE '+CFG.mapUnlock.endless+' クリアで解放';
 const o=order(),k=o.indexOf(i);                       // 隠しステージ（k<0）はプレゼントコードで出るので対象外
 return k<=0||VOL.clrs[o[k-1]]?null:'STAGE '+noOf(o[k-1])+' クリアで解放'}
const lockable=s=>s.unl!==undefined||s.unlNo!==undefined;
const needNo=s=>s.unlNo!==undefined?s.unlNo:noOf(s.unl);
const openMaps=()=>STG.map((s,i)=>i).filter(i=>STG[i].no!=='？'&&!lockReason(i));
const openSkills=()=>SK.filter(s=>lockable(s)&&skillOpen(s));
const mapName=i=>(STG[i].no==='∞'?'':'STAGE '+noOf(i)+' ')+STG[i].n;

// ---------- 描画の小道具 ----------
function lockIcon(x,y,s){g.save();g.strokeStyle=g.fillStyle='#cfd6e6';g.lineWidth=s*.16;g.beginPath();g.arc(x,y-s*.12,s*.28,Math.PI,0);g.lineTo(x+s*.28,y+s*.05);g.moveTo(x-s*.28,y-s*.12);g.lineTo(x-s*.28,y+s*.05);g.stroke();g.fillRect(x-s*.42,y,s*.84,s*.56);g.restore()}
function box(x,y,w,h,fill,line){rr(x,y,w,h,10);g.fillStyle=fill;g.fill();if(line){g.strokeStyle=line;g.lineWidth=2;g.stroke();g.lineWidth=1}}
function fit(s,max,size){g.font=size+'px Lubri,sans-serif';while(size>9&&g.measureText(s).width>max){size--;g.font=size+'px Lubri,sans-serif'}return size}

// ---------- ステージ選択：ロック表示 ----------
function stageLocks(){
 for(const b of uiBtns()){
  if(b.idx==null||!lockReason(b.idx))continue;
  box(b.x,b.y,b.w,b.h,'rgba(5,8,16,.72)',b.idx===selStage?'#ffd84a':null);
  lockIcon(b.x+b.w-18,b.y+b.h/2-4,20)}
 const why=lockReason(selStage);
 if(why){box(358,158,240,135,'rgba(5,8,16,.8)');lockIcon(478,200,40);txt(why,478,264,fit(why,224,18),'center','#ffd84a')}
 else if(!VOL.clrs[selStage]&&STG[selStage].no!=='∞'&&STG[selStage].no!=='？'){
  const o=order(),next=o[o.indexOf(selStage)+1],got=[];
  if(CFG.mapUnlock.enabled&&next!==undefined&&lockReason(next))got.push('STAGE '+noOf(next));
  if(CFG.mapUnlock.enabled&&noOf(selStage)===CFG.mapUnlock.endless&&!VOL.endT)got.push('エンドレス');
  const n=SK.filter(s=>lockable(s)&&!skillOpen(s)&&needNo(s)===noOf(selStage)).length;
  if(n)got.push('スキル'+n+'種');
  if(got.length){const t='初クリアで解放：'+got.join('・');txt(t,926,104,fit(t,420,14),'right','#9fd')}}}

// ---------- クリア画面：新しく解放されたもの ----------
let before=null,news=null;
{const _sr=startRun;startRun=function(){before={m:openMaps(),s:openSkills()};news=null;return _sr.apply(this,arguments)}}
function clearNews(){
 if(!before)return;
 if(!news)news={m:openMaps().filter(i=>!before.m.includes(i)),s:openSkills().filter(s=>!before.s.includes(s))};
 if(!news.m.length&&!news.s.length)return;
 const lines=[];
 if(news.m.length)lines.push(['新しいマップ解放！　'+news.m.map(mapName).join('／'),20,'#ffd84a']);
 if(news.s.length)lines.push(['新しいスキル '+news.s.length+'種 解放！（ホームの「スキル一覧」で確認）',18,'#9fd']);
 const h=lines.length*28+12,y=H-h-6;          // 画面の下に出す（上は実績の通知が使う）
 box(150,y,660,h,'rgba(16,24,44,.95)','#6cf');
 lines.forEach((l,i)=>txt(l[0],W/2,y+27+i*28,fit(l[0],636,l[1]),'center',l[2]))}

// ---------- スキル一覧（ホームから開く） ----------
let pick=null;
function skillCells(){
 const r=[];let y=72;
 for(const no of [...new Set(SK.filter(lockable).map(needNo))].sort((a,b)=>a-b)){
  const list=SK.filter(s=>lockable(s)&&needNo(s)===no),open=list.every(skillOpen);
  r.push({head:1,t:'STAGE '+no+' クリアで解放（'+list.length+'種）'+(open?'　解放済み':''),x:40,y:y+18,open});y+=26;
  list.forEach((s,i)=>r.push({s,t:s.n,x:40+(i%4)*222,y:y+Math.floor(i/4)*37,w:214,h:32,fn:()=>{pick=s}}));
  y+=Math.ceil(list.length/4)*37+6}
 return r}
function drawSkillList(){
 txt('スキル一覧',W/2,46,28,'center');
 for(const c of skillCells()){
  if(c.head){txt(c.t,c.x,c.y,16,'left',c.open?'#9fd':'#ffd84a');continue}
  const open=skillOpen(c.s);
  box(c.x,c.y,c.w,c.h,open?'#223052':'#1a1e28',pick===c.s?'#ffd84a':open?'#6cf':'#444c60');
  txt(c.t,c.x+12,c.y+22,fit(c.t,c.w-44,16),'left',open?'#fff':'#778');
  if(!open)lockIcon(c.x+c.w-18,c.y+13,18)}
 const d=pick?pick.n+'：'+pick.d.replace(/\n/g,' '):'スキルを押すと説明が表示されます（ほかの '+SK.filter(s=>!lockable(s)).length+'種は最初から使えます）';
 txt(d,W/2,458,fit(d,900,15),'center','#bcd');
 const y=H-66;g.fillStyle='rgba(10,14,24,.94)';g.fillRect(0,y,W,66);g.fillStyle='rgba(120,200,255,.3)';g.fillRect(0,y,W,2);
 NAV.forEach(([k,n],i)=>{txt(n,i*160+80,y+42,22,'center','#cde')})}
if(!UI.includes('skl'))UI.push('skl');

// ---------- 既存の処理へのつなぎ込み ----------
{const _ub=uiBtns;uiBtns=function(){
 if(S.state==='skl')return skillCells().filter(c=>!c.head);
 const r=_ub.apply(this,arguments);
 if(S.state==='home')r.push({x:20,y:20,w:170,h:40,fs:18,t:'スキル一覧',fn:()=>{pick=null;S.state='skl'}});
 else if(S.state==='stage'&&lockReason(selStage))for(const b of r)if(b.big&&b.t==='出撃')b.dis=true;
 return r}}
{const _du=drawUI;drawUI=function(){if(S.state==='skl'){drawSkillList();return}return _du.apply(this,arguments)}}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);
 try{if(S.state==='stage'&&!GIFT.on)stageLocks();else if(S.state==='clear')clearNews()}catch(e){console.error(e)}
 return r}}
})();
