(() => {
'use strict';

const KEY='KAZINO_DEEP_V1', COOKIE_KEY='KAZINO_COOKIE_CONSENT';
const JACKPOT_SEED=250000, MAX_BET=1e9;
const $=id=>document.getElementById(id);
const fmt=n=>Math.floor(Number(n)||0).toLocaleString('ru-RU');
const num=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const nowTime=()=>new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
const COIN='<i class="coin"></i>';
const vibrate=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

/* ---------- monochrome icons ---------- */
const S=b=>`<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const SYM={
  cherry:{name:'Вишни',svg:S(`<path d="M16 25c0-8 5-13 12-17M32 25c0-6-1-11-3-15"/><circle cx="15" cy="33" r="8"/><circle cx="33" cy="33" r="8"/><path d="M28 8c4-2 8-1 10 2-4 2-8 1-10-2z" fill="#fff" stroke="none"/>`)},
  lemon:{name:'Лимоны',svg:S(`<ellipse cx="24" cy="24" rx="16" ry="11"/><path d="M8 24h32M24 13v22"/>`)},
  bell:{name:'Колокола',svg:S(`<path d="M24 7c-7 0-11 6-11 13l-2 8h26l-2-8c0-7-4-13-11-13z"/><circle cx="24" cy="36" r="3" fill="#fff" stroke="none"/><path d="M24 4v4"/>`)},
  clover:{name:'Клевер',svg:S(`<circle cx="24" cy="15" r="6"/><circle cx="16" cy="24" r="6"/><circle cx="32" cy="24" r="6"/><circle cx="24" cy="32" r="6"/><path d="M24 34c0 5-1 8-3 10"/>`)},
  diamond:{name:'Алмазы',svg:S(`<path d="M12 18l7-10h10l7 10-12 22z"/><path d="M12 18h24M19 8l5 10 5-10"/>`)},
  seven:{name:'Семёрки',svg:S(`<rect x="7" y="7" width="34" height="34" rx="8"/><text x="24" y="34" text-anchor="middle" font-size="23" font-weight="900" fill="#fff" stroke="none" font-family="Unbounded,sans-serif">7</text>`)},
  crown:{name:'Короны',svg:S(`<path d="M8 34l3-18 7 7 6-12 6 12 7-7 3 18z"/><path d="M8 36h32v5H8z"/>`)},
  coin:{name:'Монеты',svg:S(`<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><path d="M24 17v14M19 21h10M19 27h10"/>`)},
  bolt:{name:'Молния',svg:S(`<path d="M27 5L11 26h10l-3 17 17-22H25z" fill="#fff" stroke="none"/>`)},
  star:{name:'Звезда',svg:S(`<path d="M24 6l5.5 11.5 12.5 1.7-9 8.8 2.1 12.5L24 34.4 12.9 40.5 15 28 6 19.2l12.5-1.7z"/>`)},
  heart:{name:'Сердце',svg:S(`<path d="M24 40C9 30 6 20 11 14c5-6 13-2 13 5 0-7 8-11 13-5 5 6 2 16-13 26z"/>`)},
  flame:{name:'Пламя',svg:S(`<path d="M24 5c6 8 12 13 12 22 0 8-5 14-12 14S12 35 12 27c0-4 2-8 5-11 0 4 3 6 4 3 2-4 2-9 3-14z"/><path d="M24 27c2 4 3 6 3 9 0 3-1 5-3 5s-3-2-3-5c0-3 1-5 3-9z" fill="#fff" stroke="none"/>`)},
  sakura:{name:'Сакура',svg:S(`<ellipse cx="24" cy="13" rx="5" ry="8"/><ellipse cx="33.5" cy="20" rx="5" ry="8" transform="rotate(72 33.5 20)"/><ellipse cx="30" cy="32" rx="5" ry="8" transform="rotate(144 30 32)"/><ellipse cx="18" cy="32" rx="5" ry="8" transform="rotate(216 18 32)"/><ellipse cx="14.5" cy="20" rx="5" ry="8" transform="rotate(288 14.5 20)"/><circle cx="24" cy="24" r="3" fill="#fff" stroke="none"/>`)},
  petal:{name:'Лепесток',svg:S(`<path d="M24 6c8 7 12 15 12 23 0 7-5 12-12 12s-12-5-12-12c0-8 4-16 12-23z"/><path d="M24 12v24"/>`)},
  torii:{name:'Тории',svg:S(`<path d="M7 13h34v4H7zM11 19h26v4H11z"/><path d="M14 23v18M34 23v18M6 9h36v3H6z"/>`)},
  lantern:{name:'Фонарь',svg:S(`<rect x="11" y="13" width="26" height="26" rx="6"/><path d="M11 20h26M11 32h26M20 7h8v6h-8zM20 39h8v3h-8z"/>`)}
};

const TASK_SVG={
  tg:S(`<circle cx="12" cy="12" r="10"/><path d="M7 12l9-3-2 8-3-2-1 2z"/>`),
  max:S(`<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M7 9h10M7 12.5h7M7 16h4"/>`),
  sakura:SYM.sakura.svg,
  trophy:S(`<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3M12 14v4M8 21h8M10 18h4v3h-4z"/>`),
  diamond:SYM.diamond.svg
};

const AVATARS={
  user:S(`<circle cx="24" cy="17" r="9"/><path d="M7 42c0-9 7.5-13 17-13s17 4 17 13"/>`),
  crown:SYM.crown.svg, diamond:SYM.diamond.svg, clover:SYM.clover.svg, coin:SYM.coin.svg,
  seven:SYM.seven.svg, bell:SYM.bell.svg, cherry:SYM.cherry.svg, lemon:SYM.lemon.svg,
  bolt:SYM.bolt.svg, star:SYM.star.svg, heart:SYM.heart.svg, flame:SYM.flame.svg,
  sakura:SYM.sakura.svg, petal:SYM.petal.svg, torii:SYM.torii.svg, lantern:SYM.lantern.svg
};

const MODES={
  classic:{name:'Classic',sub:'CLASSIC',icon:SYM.crown.svg,pair:1.6,speed:650,symbols:[['cherry',24,5500],['lemon',22,16000],['bell',20,45000],['clover',18,110000],['diamond',14,550000],['seven',10,2750000],['crown',6,27500000],['coin',4,275000000]]},
  turbo:{name:'Turbo',sub:'TURBO',icon:SYM.bolt.svg,pair:1.6,speed:300,symbols:[['bolt',30,12000],['bell',26,45000],['diamond',22,550000],['seven',16,2750000],['coin',10,275000000]]},
  mega:{name:'Mega',sub:'MEGA',icon:SYM.star.svg,pair:1.6,speed:600,symbols:[['diamond',32,550000],['star',26,90000],['seven',20,2750000],['crown',14,27500000],['coin',8,275000000]]},
  lucky:{name:'Lucky',sub:'LUCKY',icon:SYM.clover.svg,pair:1.8,speed:600,symbols:[['clover',34,110000],['heart',26,140000],['star',20,90000],['cherry',14,5500],['coin',10,275000000]]},
  jackpot:{name:'Jackpot',sub:'JACKPOT',icon:SYM.flame.svg,pair:1.5,speed:600,symbols:[['flame',34,8000000],['seven',26,2750000],['diamond',20,550000],['crown',13,27500000],['coin',7,275000000]]},
  sakura:{name:'Сакура',sub:'SAKURA',icon:SYM.sakura.svg,pair:1.8,speed:600,symbols:[['sakura',34,50000000],['petal',26,10000000],['torii',20,5000000],['lantern',13,1000000],['coin',7,275000000]]}
};
const MODE_ORDER=['classic','turbo','mega','lucky','jackpot','sakura'];

const GAMES=[
  {id:'slot',name:'Барабаны',desc:'Вишни, колокола, семёрки и джекпот',icon:S(`<rect x="6" y="10" width="36" height="28" rx="7"/><path d="M15 17v14M24 17v14M33 17v14"/>`)},
  {id:'blackjack',name:'Блэкджек',desc:'Набери 21 и обыграй дилера',icon:S(`<rect x="8" y="6" width="22" height="34" rx="5"/><rect x="17" y="10" width="22" height="34" rx="5"/>`)},
  {id:'roulette',name:'Рулетка',desc:'37 секторов, зеро ×14',icon:S(`<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="6"/><path d="M24 7v12M41 24H29M24 41V29M7 24h12"/>`)},
  {id:'mines',name:'Мины',desc:'5×5 клеток, множитель растёт',icon:S(`<circle cx="24" cy="26" r="13"/><path d="M24 12V6M18 8l6 4 6-4"/>`)},
  {id:'crash',name:'Обвал',desc:'Забери до взрыва',icon:S(`<path d="M6 12l12 14 8-8 16 18"/><path d="M42 36h-10M42 36v-10"/>`)},
  {id:'dice',name:'Кости',desc:'Угадай сумму двух кубиков',icon:S(`<rect x="7" y="7" width="34" height="34" rx="9"/><circle cx="17" cy="17" r="2.6" fill="#fff" stroke="none"/><circle cx="31" cy="31" r="2.6" fill="#fff" stroke="none"/><circle cx="31" cy="17" r="2.6" fill="#fff" stroke="none"/><circle cx="17" cy="31" r="2.6" fill="#fff" stroke="none"/>`)}
];
const GAME_NAMES={slot:'Барабаны',blackjack:'Блэкджек',roulette:'Рулетка',mines:'Мины',crash:'Обвал',dice:'Кости'};

const PAYTABLE={};
for(const [id,m] of Object.entries(MODES)){
  const T=m.symbols.reduce((a,[,w])=>a+w,0), triple={};
  for(const [sid,,x] of m.symbols) triple[sid]=x;
  PAYTABLE[id]={triple,pair:m.pair,totalW:T};
}

const SAKURA_TASKS=[
  {id:'tg',icon:TASK_SVG.tg,title:'Подписаться на Telegram «SAKURA EDITION»',reward:1000000,url:'https://t.me/sakura_edition',btn:'ПЕРЕЙТИ'},
  {id:'max',icon:TASK_SVG.max,title:'Вступить в MAX «SAKURA»',reward:1000000,url:'https://max.ru/join/66EJWtZzoxZy8xjPkdNO2rgUQvpOLfggXrMH4pxTG84',btn:'ПЕРЕЙТИ'},
  {id:'spins',icon:TASK_SVG.sakura,title:'Сделать 10 спинов в «Сакуре»',reward:1500000,need:10,key:'sakuraSpins'},
  {id:'wins',icon:TASK_SVG.trophy,title:'Выиграть 5 раз в «Сакуре»',reward:2000000,need:5,key:'sakuraWins'},
  {id:'triple',icon:TASK_SVG.diamond,title:'Собрать 3 сакуры подряд',reward:3000000,need:1,key:'sakuraTriple'}
];
const TASK_TYPES=[['spins','Спины'],['wins','Победы']];

const defaultState={
  name:'Player',avatar:'preset:user',balance:100000,spins:0,wins:0,best:0,lastWin:0,lastTier:'',winStreak:0,
  totalBet:0,totalWon:0,jackpot:JACKPOT_SEED,xp:0,level:1,history:[],mode:'classic',activeGame:'slot',
  bonusStreak:0,lastBonusClaim:0,taskCycle:1,taskProgress:{spins:0,wins:0},
  settings:{sound:true,animations:true,notifications:true,volume:.7},
  balanceHistory:[],topSpins:[],
  sakuraTasksDone:{},sakuraSpins:0,sakuraWins:0,sakuraTriple:0,
  modePlays:{slot:0,classic:0,blackjack:0,roulette:0,mines:0,crash:0,dice:0},
  joinedAt:Date.now(),jackpotHits:0,maxWinStreak:0,bonusesClaimed:0,tasksDone:0,biggestBet:0,rouletteHistory:[]
};

function load(){
  try{
    const raw=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('KAZINO_DROP_V94')||'{}')||{};
    const st={...defaultState,...raw,
      settings:{...defaultState.settings,...(raw.settings||{})},
      taskProgress:{...defaultState.taskProgress,...(raw.taskProgress||{})},
      modePlays:{...defaultState.modePlays,...(raw.modePlays||{})},
      history:Array.isArray(raw.history)?raw.history:[],
      balanceHistory:Array.isArray(raw.balanceHistory)?raw.balanceHistory:[],
      topSpins:Array.isArray(raw.topSpins)?raw.topSpins:[],
      rouletteHistory:Array.isArray(raw.rouletteHistory)?raw.rouletteHistory:[],
      sakuraTasksDone:raw.sakuraTasksDone||{},
      sakuraSpins:num(raw.sakuraSpins),sakuraWins:num(raw.sakuraWins),sakuraTriple:num(raw.sakuraTriple),
      joinedAt:num(raw.joinedAt,Date.now()),jackpotHits:num(raw.jackpotHits),maxWinStreak:num(raw.maxWinStreak),
      bonusesClaimed:num(raw.bonusesClaimed),tasksDone:num(raw.tasksDone),biggestBet:num(raw.biggestBet)
    };
    st.balance=Math.max(0,Math.floor(num(st.balance,100000)));
    st.jackpot=clamp(Math.floor(num(st.jackpot,JACKPOT_SEED)),JACKPOT_SEED,1e9);
    for(const k of ['spins','wins','best','lastWin','winStreak','totalBet','totalWon','xp','bonusStreak']) st[k]=Math.max(0,Math.floor(num(st[k])));
    st.level=Math.max(1,Math.floor(num(st.level,1)));
    st.taskCycle=Math.max(1,Math.floor(num(st.taskCycle,1)));
    st.settings.volume=clamp(num(st.settings.volume,.7),0,1);
    if(!MODES[st.mode]) st.mode='classic';
    if(!GAMES.some(g=>g.id===st.activeGame)) st.activeGame='slot';
    if(typeof st.name!=='string'||!st.name.trim()) st.name='Player';
    return st;
  }catch(e){ return {...defaultState,history:[],balanceHistory:[],topSpins:[]}; }
}
let s=load();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const totalGames=()=>(s.spins||0)+((s.modePlays.blackjack||0)+(s.modePlays.roulette||0)+(s.modePlays.mines||0)+(s.modePlays.crash||0)+(s.modePlays.dice||0));

/* ---------- splash ---------- */
function initSplash(){
  const el=$('splash'); if(!el) return;
  const logo=el.querySelector('.splash-logo'), stage=$('splashStage'), final=$('splashFinal'), sub=$('splashSub');
  const words=['HELLO','ПРИВЕТ','こんにちは','BONJOUR','HOLA','CIAO'];
  const start=Date.now(); let done=false;
  const close=()=>{ if(done)return; done=true; el.classList.add('hide'); setTimeout(()=>el.remove(),750); };
  el.addEventListener('click',()=>{ if(Date.now()-start>350) close(); });
  setTimeout(()=>logo&&logo.classList.add('show'),60);
  words.forEach((w,i)=>{
    const sp=document.createElement('span'); sp.className='splash-word'; sp.textContent=w; stage.appendChild(sp);
    setTimeout(()=>sp.classList.add('show'), 180+i*260);
    setTimeout(()=>sp.classList.remove('show'), 180+i*260+220);
  });
  const t=180+words.length*260+80;
  setTimeout(()=>{ if(done)return; stage.style.display='none'; final.classList.add('show'); }, t);
  setTimeout(()=>sub.classList.add('show'), t+350);
  setTimeout(close, t+1500);
}

/* ---------- audio ---------- */
let ac=null;
function tone(f=440,d=.08,t='sine',g=.08,delay=0){
  if(!s.settings.sound||s.settings.volume<=0) return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const st=ac.currentTime+delay,o=ac.createOscillator(),gn=ac.createGain();
    o.type=t; o.frequency.value=f;
    gn.gain.setValueAtTime(g*s.settings.volume,st);
    gn.gain.exponentialRampToValueAtTime(.001,st+d);
    o.connect(gn); gn.connect(ac.destination); o.start(st); o.stop(st+d);
  }catch(e){}
}
function play(k){
  if(!s.settings.sound) return;
  if(k==='spin'){tone(180,.06,'square',.06);tone(220,.06,'square',.05,.07);tone(260,.05,'square',.04,.14)}
  else if(k==='tick') tone(720,.03,'square',.045);
  else if(k==='win'){tone(520,.1,'triangle',.08);tone(660,.1,'triangle',.07,.09);tone(780,.16,'triangle',.07,.18)}
  else if(k==='big'){[523,659,784,1047].forEach((f,i)=>tone(f,.12,'triangle',.08,i*.08))}
  else if(k==='mega'){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.14,'triangle',.09,i*.07))}
  else if(k==='jackpot'){[523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,.18,'triangle',.1,i*.07));tone(200,.5,'sine',.12,.5)}
  else if(k==='bonus'){tone(660,.1,'triangle',.07);tone(880,.16,'triangle',.07,.1)}
  else if(k==='lose') tone(220,.15,'sine',.04);
}

/* ---------- fx canvas ---------- */
const cv=$('fx'), cx=cv.getContext('2d');
let parts=[], raf=0;
function fit(){const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';cx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',fit); fit();
function burst(x,y,n=28){
  for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=2+Math.random()*5.5;parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,size:2+Math.random()*3,life:1,rot:Math.random()*6,vr:(Math.random()-.5)*.3})}
  if(!raf) raf=requestAnimationFrame(tick);
}
function tick(){
  cx.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>p.life>0);
  for(const p of parts){
    p.vy+=.18; p.x+=p.vx; p.y+=p.vy; p.vx*=.98; p.vy*=.98; p.life-=.018; p.rot+=p.vr;
    cx.save(); cx.globalAlpha=Math.max(0,p.life); cx.translate(p.x,p.y); cx.rotate(p.rot);
    cx.fillStyle=p.life>.5?'#fff':'#888'; cx.fillRect(-p.size/2,-p.size/2,p.size,p.size); cx.restore();
  }
  raf=parts.length?requestAnimationFrame(tick):0;
  if(!raf) cx.clearRect(0,0,innerWidth,innerHeight);
}
function floatNum(t,x,y){const el=document.createElement('div');el.className='float-num';el.textContent=t;el.style.left=x+'px';el.style.top=y+'px';document.body.appendChild(el);setTimeout(()=>el.remove(),1100)}
let toastT;
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),1800)}

const tierText=k=>({JACKPOT:'ДЖЕКПОТ','EPIC WIN':'ЭПИК ВИН','MEGA WIN':'МЕГА ВИН','BIG WIN':'БИГ ВИН',WIN:'ВЫИГРЫШ','CRASH WIN':'ОБВАЛ ВИН',BLACKJACK:'БЛЭКДЖЕК 21','ROULETTE WIN':'РУЛЕТКА ВИН','MINES WIN':'МИНЫ ВИН','DICE WIN':'КОСТИ ВИН'})[k]||'МИМО';
function playerTitle(){
  const b=s.balance;
  if(b>=1e9)return 'КОСМИЧЕСКИЙ ИМПЕРАТОР';
  if(b>=1e8)return 'БОЖЕСТВЕННЫЙ МАГНАТ';
  if(b>=1e7)return 'ЛЕГЕНДАРНЫЙ МАГНАТ';
  if(b>=1e6)return 'ИМПЕРАТОР';
  if(b>=500000)return 'МАГНАТ';
  if(b>=250000)return 'ХАЙРОЛЛЕР';
  if(b>=100000)return 'ВЕТЕРАН';
  if(b>=50000)return 'ПРО';
  if(b>=20000)return 'ИГРОК';
  if(b>=5000)return 'НОВИЧОК';
  return 'ДЕБЮТАНТ';
}
const xpNeed=()=>Math.max(100,s.level*100);
function addXp(n){
  s.xp+=Math.max(0,Math.floor(n||0));
  while(s.xp>=xpNeed()){s.xp-=xpNeed();s.level++;const rw=s.level*6000;s.balance+=rw;toast('Уровень '+s.level+' · +'+fmt(rw));vibrate([10,30,10])}
}
const maxStreak=()=>{s.maxWinStreak=Math.max(s.maxWinStreak||0,s.winStreak||0)};

let islandT;
function showIsland(kind,amount,symId){
  $('islandTitle').textContent=tierText(kind);
  $('islandMoney').innerHTML='+'+fmt(amount)+COIN;
  $('islandSym').innerHTML=(SYM[symId]||SYM.coin).svg;
  $('island').classList.add('show');
  clearTimeout(islandT); islandT=setTimeout(()=>$('island').classList.remove('show'),3800);
  burst(innerWidth/2,90,kind==='JACKPOT'?70:40);
  play(kind==='JACKPOT'?'jackpot':kind==='MEGA WIN'?'mega':'big');
  vibrate([20,30,20]);
}

/* ---------- avatars ---------- */
const avatarHtml=()=>{
  if(s.avatar&&s.avatar.startsWith('preset:')) return AVATARS[s.avatar.slice(7)]||AVATARS.user;
  if(s.avatar&&s.avatar.startsWith('data:')) return '<img src="'+s.avatar+'" alt="">';
  return AVATARS.user;
};
function renderAvatars(){
  const g=$('avaGrid'); if(!g) return; g.innerHTML='';
  Object.keys(AVATARS).forEach(k=>{
    const b=document.createElement('button'); b.type='button';
    b.className='ava-pick'+(s.avatar==='preset:'+k?' selected':'');
    b.innerHTML=AVATARS[k];
    b.onclick=()=>{s.avatar='preset:'+k;save();renderAvatars();render()};
    g.append(b);
  });
}
function compressAvatar(src,cb){
  const img=new Image();
  img.onload=()=>{try{const z=128,side=Math.min(img.width||z,img.height||z),c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,z,z);x.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,z,z);cb(c.toDataURL('image/jpeg',.82))}catch(e){cb('')}};
  img.onerror=()=>cb(''); img.src=src;
}

/* ---------- slot ---------- */
const clampBet=v=>clamp(Math.floor(Number(v)||0),100,MAX_BET);
const pickSymbol=(m,pt)=>{let r=Math.random()*pt.totalW;for(const [id,w] of m.symbols){r-=w;if(r<=0)return id}return m.symbols[0][0]};
function spinResult(m,pt){
  const a=pickSymbol(m,pt),b=pickSymbol(m,pt),c=pickSymbol(m,pt);
  let mult=0,kind='LOSS';
  if(a===b&&b===c){mult=pt.triple[a]||0;kind=a==='coin'?'JACKPOT':mult>=1e7?'EPIC WIN':mult>=1e6?'MEGA WIN':mult>=50000?'BIG WIN':'WIN'}
  else if(a===b||a===c||b===c){mult=pt.pair;kind='WIN'}
  return {arr:[a,b,c],mult,kind};
}
function resetReels(){
  const m=MODES[s.mode]||MODES.classic, pt=PAYTABLE[s.mode]||PAYTABLE.classic;
  for(let i=0;i<3;i++){const ic=$('r'+i)?.querySelector('.reel-icon'); if(ic) ic.innerHTML=SYM[pickSymbol(m,pt)].svg}
}
function pushBalance(){s.balanceHistory.push(s.balance);if(s.balanceHistory.length>60)s.balanceHistory.shift()}
function pushTop(amount,arr,kind){if(!amount)return;s.topSpins.push({amount,arr:arr.slice(),kind});s.topSpins.sort((a,b)=>b.amount-a.amount);s.topSpins=s.topSpins.slice(0,3)}

let lastBonusAt=0;
function ensureBet(id='bet'){
  const inp=$(id); let bet=clampBet(inp.value); inp.value=bet;
  if(s.balance>=bet) return bet;
  if(Date.now()-lastBonusAt>60000){
    lastBonusAt=Date.now(); const bonus=Math.max(5000,bet);
    s.balance+=bonus; s.history.unshift({time:nowTime(),text:'Спасательный бонус',amount:bonus}); s.history=s.history.slice(0,30);
    toast('+'+fmt(bonus)+' — спасательный бонус'); save(); render(); return bet;
  }
  if(s.balance>=100){bet=Math.max(100,Math.floor(s.balance/100)*100);inp.value=bet;toast('Ставка снижена до '+fmt(bet));return bet}
  toast('Мало монет — забери бонус'); return 0;
}

let spinning=false;
function finishSpin(r,bet){
  const payout=Math.floor(bet*r.mult), reels=[$('r0'),$('r1'),$('r2')];
  const rc=$('r1').getBoundingClientRect(), px=rc.left+rc.width/2, py=rc.top+rc.height/2;
  if(payout>0){
    let total=payout;
    s.balance+=payout; s.totalWon+=payout; s.wins++; s.winStreak++; maxStreak();
    s.taskProgress.wins=(s.taskProgress.wins||0)+1;
    if(r.kind==='JACKPOT'){total+=s.jackpot;s.balance+=s.jackpot;s.jackpot=JACKPOT_SEED;s.jackpotHits=(s.jackpotHits||0)+1}
    s.best=Math.max(s.best,total); s.lastWin=total; s.lastTier=r.kind;
    addXp(r.kind==='JACKPOT'?100:r.kind==='EPIC WIN'?50:r.kind==='MEGA WIN'?25:r.kind==='BIG WIN'?12:5);
    s.history.unshift({time:nowTime(),text:tierText(r.kind),amount:total}); s.history=s.history.slice(0,30);
    pushTop(total,r.arr,r.kind); pushBalance();
    $('status').innerHTML=tierText(r.kind)+' · +'+fmt(total)+COIN;
    const pl=$('payline'); pl.classList.remove('flash'); void pl.offsetWidth; pl.classList.add('flash');
    reels.forEach(el=>el.classList.add('win'));
    setTimeout(()=>reels.forEach(el=>el.classList.remove('win')),1400);
    floatNum('+'+fmt(total),px,py);
    if(['BIG WIN','MEGA WIN','EPIC WIN','JACKPOT'].includes(r.kind)){
      burst(px,py,r.kind==='JACKPOT'?90:55);
      if(s.settings.notifications) showIsland(r.kind,total,r.arr[0]);
    } else { play('win'); burst(px,py,18); vibrate(10) }
    if(s.mode==='sakura'){
      s.sakuraSpins++; s.sakuraWins++;
      if(r.arr.every(x=>x==='sakura')) s.sakuraTriple++;
    }
  } else {
    s.winStreak=0; s.lastTier='LOSS';
    $('status').textContent='Мимо · попробуй ещё раз';
    s.history.unshift({time:nowTime(),text:'Мимо',amount:-bet}); s.history=s.history.slice(0,30);
    pushBalance(); addXp(1); play('lose');
    if(s.mode==='sakura') s.sakuraSpins++;
  }
  save(); render();
  setTimeout(()=>reels.forEach(el=>el.classList.remove('hit')),500);
  spinning=false; $('spinBtn').disabled=false;
}
function spin(){
  if(spinning) return;
  const bet=ensureBet('bet'); if(!bet||s.balance<bet) return;
  spinning=true; const btn=$('spinBtn'); btn.disabled=true;
  const lv=$('lever'); lv.classList.remove('pull'); void lv.offsetWidth; lv.classList.add('pull');
  const m=MODES[s.mode], pt=PAYTABLE[s.mode], r=spinResult(m,pt);
  s.balance-=bet; s.totalBet+=bet; s.spins++; s.biggestBet=Math.max(s.biggestBet,bet);
  s.modePlays.slot++; s.modePlays[s.mode]++;
  s.jackpot=Math.min(1e9,s.jackpot+Math.max(1,Math.floor(bet*.05)));
  s.taskProgress.spins++;
  const reels=[$('r0'),$('r1'),$('r2')];
  reels.forEach(el=>{el.classList.remove('hit','win');el.classList.add('spin')});
  play('spin'); render();
  const stg=Math.max(100,Math.round(m.speed*.24));
  reels.forEach((el,i)=>setTimeout(()=>{
    el.querySelector('.reel-icon').innerHTML=SYM[r.arr[i]].svg;
    el.classList.remove('spin'); el.classList.add('hit'); play('tick');
    if(i===2) setTimeout(()=>finishSpin(r,bet),60);
  },m.speed+i*stg));
}

/* ---------- blackjack ---------- */
const bj={player:[],dealer:[],deck:[],active:false,bet:0};
const SUITS=['♠','♥','♦','♣'], RANKS=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
function newDeck(){const d=[];for(const su of SUITS)for(const rk of RANKS)d.push({rk,su});for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d}
const cardVal=c=>c.rk==='A'?11:['K','Q','J','10'].includes(c.rk)?10:Number(c.rk);
function handTotal(cs){let t=cs.reduce((a,c)=>a+cardVal(c),0),ac=cs.filter(c=>c.rk==='A').length;while(t>21&&ac>0){t-=10;ac--}return t}
function drawCards(el,cs,hide=-1){
  el.innerHTML=cs.map((c,i)=>i===hide?'<div class="pcard back"><b>?</b><i>★</i></div>':`<div class="pcard"><b>${c.rk}</b><i>${c.su}</i></div>`).join('');
}
function bjUI(rev=false){
  drawCards($('bjDealerCards'),bj.dealer,rev?-1:1);
  drawCards($('bjPlayerCards'),bj.player);
  const pv=handTotal(bj.player), dv=rev?handTotal(bj.dealer):(bj.dealer[0]?cardVal(bj.dealer[0]):0);
  $('bjPlayerVal').textContent=pv; $('bjDealerVal').textContent=dv; $('bjScore').textContent=pv+' / '+dv;
}
function bjSettle(msg,mult){
  bj.active=false; $('bjActions').style.display='none'; $('bjDeal').disabled=false; bjUI(true);
  if(mult>0){
    const p=Math.floor(bj.bet*mult);
    s.balance+=p; s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
    s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier=mult>=2.5?'BLACKJACK':'WIN';
    s.history.unshift({time:nowTime(),text:msg,amount:p}); pushBalance(); addXp(6);
    $('bjStatus').innerHTML=msg+' · +'+fmt(p)+COIN;
    showIsland(mult>=2.5?'BLACKJACK':'WIN',p,'diamond');
  } else if(mult===0&&msg==='Ничья'){
    s.balance+=bj.bet; s.history.unshift({time:nowTime(),text:'Блэкджек · Ничья',amount:0});
    $('bjStatus').textContent='Ничья — ставка возвращена';
  } else {
    s.winStreak=0; s.history.unshift({time:nowTime(),text:msg,amount:-bj.bet});
    $('bjStatus').textContent=msg+' · -'+fmt(bj.bet); play('lose');
  }
  s.history=s.history.slice(0,30); save(); render();
}
function bjDeal(){
  if(bj.active) return;
  const bet=ensureBet('bjBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.blackjack++;
  bj.bet=bet; bj.deck=newDeck(); bj.player=[bj.deck.pop(),bj.deck.pop()]; bj.dealer=[bj.deck.pop(),bj.deck.pop()]; bj.active=true;
  $('bjActions').style.display='grid'; $('bjDeal').disabled=true;
  $('bjStatus').textContent='Ход игрока'; play('tick'); bjUI(); render();
  if(handTotal(bj.player)===21) setTimeout(()=>bjSettle('БЛЭКДЖЕК 21!',2.5),300);
}
function bjHit(){if(!bj.active)return;bj.player.push(bj.deck.pop());play('tick');bjUI();if(handTotal(bj.player)>21)setTimeout(()=>bjSettle('Перебор',0),280)}
function bjStand(){
  if(!bj.active) return;
  let p=handTotal(bj.player), d=handTotal(bj.dealer);
  while(d<17){bj.dealer.push(bj.deck.pop());d=handTotal(bj.dealer)}
  if(d>21||p>d) bjSettle('Победа!',2); else if(d>p) bjSettle('Дилер выиграл',0); else bjSettle('Ничья',0);
}
function bjDouble(){
  if(!bj.active) return;
  if(s.balance<bj.bet) return toast('Недостаточно средств');
  s.balance-=bj.bet; s.totalBet+=bj.bet; bj.bet*=2; s.biggestBet=Math.max(s.biggestBet,bj.bet);
  bj.player.push(bj.deck.pop()); play('tick'); bjUI();
  if(handTotal(bj.player)>21) setTimeout(()=>bjSettle('Перебор',0),280); else setTimeout(bjStand,300);
}

/* ---------- roulette ---------- */
const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
let rlType='red', rlAngle=0, rlBusy=false;
function polar(cx,cy,r,a){const d=a*Math.PI/180;return [cx+r*Math.sin(d),cy-r*Math.cos(d)]}
function sector(cx,cy,r1,r2,a0,a1){
  const [x0,y0]=polar(cx,cy,r2,a0),[x1,y1]=polar(cx,cy,r2,a1),[x2,y2]=polar(cx,cy,r1,a1),[x3,y3]=polar(cx,cy,r1,a0);
  const L=(a1-a0)>180?1:0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r2} ${r2} 0 ${L} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r1} ${r1} 0 ${L} 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
}
function buildWheel(){
  const step=360/37, rO=110, rI=62, c=120;
  let svg=`<svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="118" fill="#050505" stroke="#333" stroke-width="2"/>`;
  WHEEL.forEach((n,i)=>{
    const a0=i*step, a1=(i+1)*step, mid=(a0+a1)/2;
    const fill=n===0?'#666':(RED.has(n)?'#fff':'#141414');
    const col=n===0?'#fff':(RED.has(n)?'#000':'#fff');
    svg+=`<path d="${sector(c,rO,rI,a0,a1)}" fill="${fill}" stroke="#3a3a3a" stroke-width=".7"/>`;
    svg+=`<text x="${c}" y="${c-rO+14}" transform="rotate(${mid} ${c} ${c})" text-anchor="middle" font-size="7" font-weight="800" fill="${col}" font-family="Inter,sans-serif">${n}</text>`;
  });
  svg+=`<circle cx="120" cy="120" r="${rI}" fill="#000" stroke="#333" stroke-width="1.5"/></svg>`;
  $('rlWheel').innerHTML=svg;
}
function renderRlHist(){
  const arr=s.rouletteHistory||[], w=$('rlHistory');
  w.innerHTML=arr.length?arr.map(n=>`<span class="h-dot ${n===0?'h-z':(RED.has(n)?'h-w':'h-k')}">${n}</span>`).join(''):'<span class="muted" style="font-size:11px">История чисел появится после спина</span>';
}
function rouletteSpin(){
  if(rlBusy) return;
  const bet=ensureBet('rlBet'); if(!bet||s.balance<bet) return;
  rlBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.roulette++;
  $('rlSpin').disabled=true;
  const n=Math.floor(Math.random()*37), idx=WHEEL.indexOf(n), step=360/37;
  const target=(360-((idx+.5)*step)%360)%360, cur=((rlAngle%360)+360)%360;
  rlAngle+=360*5+((target-cur+360)%360);
  $('rlWheel').style.transform=`rotate(${rlAngle}deg)`;
  $('rlBall').style.transform=`rotate(${-360*6}deg)`;
  $('rlCenter').textContent='…';
  play('spin'); render();
  setTimeout(()=>{
    const red=RED.has(n), black=n!==0&&!red, even=n!==0&&n%2===0, odd=n!==0&&n%2===1, low=n>=1&&n<=18, high=n>=19&&n<=36;
    let mult=0,win=false;
    if(rlType==='red'&&red){win=true;mult=2} else if(rlType==='black'&&black){win=true;mult=2}
    else if(rlType==='zero'&&n===0){win=true;mult=14} else if(rlType==='even'&&even){win=true;mult=2}
    else if(rlType==='odd'&&odd){win=true;mult=2} else if(rlType==='low'&&low){win=true;mult=2}
    else if(rlType==='high'&&high){win=true;mult=2}
    $('rlCenter').textContent=String(n);
    s.rouletteHistory=[n,...s.rouletteHistory].slice(0,10); renderRlHist();
    if(win){
      const p=Math.floor(bet*mult);
      s.balance+=p; s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
      s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='ROULETTE WIN';
      s.history.unshift({time:nowTime(),text:'Рулетка ('+n+')',amount:p});
      $('rlStatus').innerHTML='Выпало '+n+' · +'+fmt(p)+COIN;
      burst(innerWidth/2,innerHeight/2,30); play('win');
    } else {
      s.winStreak=0; s.history.unshift({time:nowTime(),text:'Рулетка ('+n+')',amount:-bet});
      $('rlStatus').textContent='Выпало '+n+' · мимо'; play('lose');
    }
    s.history=s.history.slice(0,30); pushBalance(); addXp(3);
    rlBusy=false; $('rlSpin').disabled=false; save(); render();
  },4200);
}

/* ---------- mines ---------- */
let mnActive=false, mnMines=3, mnBet=0, mnGrid=[], mnOpen=0;
const MN=25;
function mnMult(o){if(o<=0)return 1;let m=1;for(let i=0;i<o;i++){m*=(MN-i)/Math.max(1,MN-mnMines-i);m*=.97}return Math.max(1,Math.floor(m*100)/100)}
function buildMines(){
  $('mnGrid').innerHTML=Array.from({length:MN},(_,i)=>`<button class="mine" data-i="${i}" type="button"></button>`).join('');
}
function mnLabel(){
  const m=mnMult(mnOpen); $('mnMult').textContent='Множитель ×'+m.toFixed(2);
  if(mnActive) $('mnCash').textContent='ЗАБРАТЬ '+fmt(Math.floor(mnBet*m));
}
function mnStart(){
  if(mnActive) return;
  const bet=ensureBet('mnBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.mines++;
  mnBet=bet; mnActive=true; mnOpen=0; mnGrid=Array(MN).fill(false);
  let placed=0; while(placed<mnMines){const i=Math.floor(Math.random()*MN);if(!mnGrid[i]){mnGrid[i]=true;placed++}}
  buildMines(); $('mnStart').disabled=true; $('mnMinesBtn').disabled=true;
  $('mnCash').disabled=false; $('mnCash').textContent='ЗАБРАТЬ '+fmt(bet);
  $('mnStatus').textContent='Открывай клетки и увеличивай множитель'; mnLabel(); render();
}
function mnPick(i,cell){
  if(!mnActive||cell.classList.contains('opened')) return;
  cell.classList.add('opened');
  if(mnGrid[i]){
    cell.classList.add('bomb'); cell.textContent='✕'; mnActive=false;
    $('mnStart').disabled=false; $('mnMinesBtn').disabled=false; $('mnCash').disabled=true;
    $('mnStatus').textContent='Мина! Ставка сгорела'; s.winStreak=0;
    s.history.unshift({time:nowTime(),text:'Мины · взрыв',amount:-mnBet}); s.history=s.history.slice(0,30); pushBalance();
    play('lose'); vibrate([30,30,30]);
    document.querySelectorAll('.mine').forEach((c,j)=>{if(mnGrid[j]){c.classList.add('opened','bomb');c.textContent='✕'}else c.classList.add('opened')});
    save(); render(); return;
  }
  cell.classList.add('gem'); cell.textContent='◆'; mnOpen++; play('tick'); mnLabel();
  if(mnOpen>=MN-mnMines) mnCashout();
}
function mnCashout(){
  if(!mnActive) return;
  const m=mnMult(mnOpen), p=Math.floor(mnBet*m); mnActive=false;
  s.balance+=p; s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
  s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='MINES WIN';
  s.history.unshift({time:nowTime(),text:'Мины ×'+m.toFixed(2),amount:p}); s.history=s.history.slice(0,30);
  pushBalance(); addXp(5);
  $('mnStart').disabled=false; $('mnMinesBtn').disabled=false; $('mnCash').disabled=true;
  $('mnStatus').innerHTML='Забрано '+fmt(p)+COIN+' · ×'+m.toFixed(2);
  burst(innerWidth/2,innerHeight/2,30); play('win'); save(); render();
}

/* ---------- crash ---------- */
let crashT=null, crashR=null;
const crashPoint=()=>Math.max(1.01,Math.min(100,Math.floor((.97/(1-Math.random()))*100)/100));
function renderCrash(){
  const on=!!crashR;
  $('crashStart').disabled=on; $('crashCashout').disabled=!on; $('crashBet').disabled=on;
  $('crashBal').innerHTML=fmt(s.balance)+COIN;
  $('crashCashout').textContent=on?'ЗАБРАТЬ '+fmt(Math.floor(crashR.bet*crashR.mult)):'ЗАБРАТЬ 0';
}
function startCrash(){
  if(crashR) return;
  const bet=ensureBet('crashBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.crash++;
  s.jackpot=Math.min(1e9,s.jackpot+Math.max(1,Math.floor(bet*.05)));
  crashR={bet,point:crashPoint(),mult:1,start:performance.now()};
  $('crashMult').classList.remove('crashed'); $('crashMult').textContent='1.00×';
  $('crashStatus').textContent='Раунд идёт — забери вовремя'; $('crashWin').innerHTML=fmt(bet)+COIN;
  renderCrash(); render();
  crashT=setInterval(()=>{
    if(!crashR) return;
    crashR.mult=Math.max(1,Math.floor(Math.pow(Math.E,(performance.now()-crashR.start)/1000*.23)*100)/100);
    if(crashR.mult>=crashR.point){
      const p=crashR.point, lost=crashR.bet;
      clearInterval(crashT); crashT=null; crashR=null;
      $('crashMult').textContent=p.toFixed(2)+'×'; $('crashMult').classList.add('crashed');
      $('crashWin').innerHTML='0'+COIN; $('crashStatus').textContent='ОБВАЛ на '+p.toFixed(2)+'×';
      s.winStreak=0; s.history.unshift({time:nowTime(),text:'Обвал · '+p.toFixed(2)+'×',amount:-lost});
      s.history=s.history.slice(0,30); pushBalance(); play('lose'); vibrate([30,30,30]);
      save(); renderCrash(); render(); return;
    }
    $('crashMult').textContent=crashR.mult.toFixed(2)+'×';
    $('crashWin').innerHTML=fmt(Math.floor(crashR.bet*crashR.mult))+COIN;
    $('crashCashout').textContent='ЗАБРАТЬ '+fmt(Math.floor(crashR.bet*crashR.mult));
  },60);
}
function cashCrash(){
  if(!crashR) return;
  const r=crashR; clearInterval(crashT); crashT=null; crashR=null;
  const p=Math.floor(r.bet*r.mult);
  s.balance+=p; s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
  s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='CRASH WIN'; addXp(5);
  s.history.unshift({time:nowTime(),text:'Обвал · '+r.mult.toFixed(2)+'×',amount:p}); s.history=s.history.slice(0,30);
  pushBalance(); save();
  $('crashStatus').textContent='Забрано '+fmt(p)+' · '+r.mult.toFixed(2)+'×';
  $('crashMult').textContent=r.mult.toFixed(2)+'×'; $('crashWin').innerHTML=fmt(p)+COIN;
  const rc=$('crashMult').getBoundingClientRect();
  floatNum('+'+fmt(p),rc.left+rc.width/2,rc.top+rc.height/2);
  burst(rc.left+rc.width/2,rc.top+rc.height/2,30);
  play(p>=r.bet*5?'big':'win'); vibrate(15); renderCrash(); render();
}

/* ---------- dice ---------- */
let diceType='high', diceBusy=false;
function rollDice(){
  if(diceBusy) return;
  const bet=ensureBet('diceBet'); if(!bet||s.balance<bet) return;
  diceBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.dice++;
  $('diceRoll').disabled=true; $('die1').classList.add('rolling'); $('die2').classList.add('rolling');
  play('spin'); render();
  let n=0;
  const iv=setInterval(()=>{
    $('die1').textContent=1+Math.floor(Math.random()*6); $('die2').textContent=1+Math.floor(Math.random()*6);
    if(++n>9){
      clearInterval(iv);
      const a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6), sum=a+b;
      $('die1').textContent=a; $('die2').textContent=b; $('die1').classList.remove('rolling'); $('die2').classList.remove('rolling');
      let win=false, mult=2;
      if(diceType==='high'&&sum>7) win=true;
      if(diceType==='low'&&sum<7) win=true;
      if(diceType==='seven'&&sum===7){win=true;mult=5}
      if(diceType==='even'&&sum%2===0) win=true;
      if(win){
        const p=Math.floor(bet*mult);
        s.balance+=p; s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
        s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='DICE WIN';
        s.history.unshift({time:nowTime(),text:'Кости ('+a+'+'+b+'='+sum+')',amount:p});
        $('diceStatus').innerHTML='Выпало '+a+'+'+b+'='+sum+' · +'+fmt(p)+COIN;
        burst(innerWidth/2,innerHeight/2,30); play('win');
      } else {
        s.winStreak=0; s.history.unshift({time:nowTime(),text:'Кости ('+a+'+'+b+'='+sum+')',amount:-bet});
        $('diceStatus').textContent='Выпало '+a+'+'+b+'='+sum+' · мимо'; play('lose');
      }
      s.history=s.history.slice(0,30); pushBalance(); addXp(3);
      diceBusy=false; $('diceRoll').disabled=false; save(); render();
    }
  },55);
}

/* ---------- bonus & tasks ---------- */
const bonusReady=()=>Date.now()-s.lastBonusClaim>=86400000;
const bonusReward=()=>Math.floor(10000*(1+s.bonusStreak)*Math.pow(1.06,Math.min(s.bonusStreak,50)));
const fmtTime=ms=>{const t=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),sc=t%60;return(h?h+' ч ':'')+((h||m)?m+' мин ':'')+sc+' с'};
function renderBonus(){
  const ready=bonusReady(), txt=ready?'Бонус готов — забирай!':'Следующий через '+fmtTime(86400000-(Date.now()-s.lastBonusClaim));
  $('bonusStreakLabel').textContent=s.bonusStreak; $('bonusReward').innerHTML=fmt(bonusReward())+COIN;
  $('bonusTimer').textContent=txt; $('claimBonus').disabled=!ready;
  $('homeBonusVal').innerHTML=fmt(bonusReward())+COIN; $('homeBonusTimer').textContent=txt; $('homeClaimBonus').disabled=!ready;
}
function claimBonus(){
  if(!bonusReady()) return toast('Бонус ещё не готов');
  s.bonusStreak++; const n=bonusReward(); s.balance+=n; s.lastBonusClaim=Date.now(); s.bonusesClaimed++;
  s.history.unshift({time:nowTime(),text:'Бонус · серия '+s.bonusStreak,amount:n}); s.history=s.history.slice(0,30);
  pushBalance(); save(); play('bonus'); vibrate(20); burst(innerWidth/2,innerHeight/2,40);
  toast('Бонус +'+fmt(n)); render();
}
const taskTarget=()=>10+s.taskCycle*5;
const taskReward=()=>taskTarget()*300;
function renderTasks(){
  $('sakuraTasksWrap').innerHTML=SAKURA_TASKS.map(t=>{
    const done=!!s.sakuraTasksDone[t.id]; let pr=0,pct=0,txt='';
    if(t.need&&t.key){pr=Math.min(t.need,Number(s[t.key])||0);txt=' ('+pr+'/'+t.need+')';pct=Math.round(pr/t.need*100)}
    const can=done?false:(t.need?pr>=t.need:true);
    return `<div class="task"><div class="task-top"><span><span class="task-ico">${t.icon||''}</span>${t.title}${txt}</span><b>+${fmt(t.reward)}${COIN}</b></div>${t.need?`<div class="prog"><div class="prog-fill" style="width:${pct}%"></div></div>`:''}<div class="task-bottom"><span>${done?'✓ Выполнено':(can?'Готово к получению':'Награда: '+fmt(t.reward))}</span><button class="btn-line btn-sm" data-sk="${t.id}" ${done?'disabled':''}>${done?'ПОЛУЧЕНО':(t.url?t.btn:(can?'ЗАБРАТЬ':'В ПРОЦЕССЕ'))}</button></div></div>`;
  }).join('');
  const t=taskTarget(), p=s.taskProgress;
  $('tasksWrap').innerHTML=TASK_TYPES.map(([k,n])=>{
    const v=Math.min(t,Number(p[k])||0), done=v>=t, pct=Math.round(v/t*100);
    return `<div class="task"><div class="task-top"><span>${n}</span><b>${fmt(v)} / ${fmt(t)}</b></div><div class="prog"><div class="prog-fill" style="width:${pct}%"></div></div><div class="task-bottom"><span>Награда: ${fmt(taskReward())} · цикл ${s.taskCycle}</span><button class="btn-line btn-sm" data-tk="${k}" ${done?'':'disabled'}>${done?'ЗАБРАТЬ':'В ПРОЦЕССЕ'}</button></div></div>`;
  }).join('');
}

/* ---------- wrapped ---------- */
function renderWrapped(){
  const tg=totalGames(), wins=s.wins||0, losses=Math.max(0,tg-wins);
  const wr=tg?Math.min(100,Math.round(wins/tg*100)):0;
  const profit=s.totalWon-s.totalBet, roi=s.totalBet?Math.round(profit/s.totalBet*100):0;
  const avg=tg?Math.round(s.totalBet/tg):0;
  const days=Math.max(1,Math.ceil((Date.now()-s.joinedAt)/86400000));
  const entries=GAMES.map(g=>({name:g.name,id:g.id,c:s.modePlays[g.id]||0})).sort((a,b)=>b.c-a.c);
  const fav=entries[0]&&entries[0].c?entries[0]:{name:'Барабаны',c:0,id:'slot'};
  const favPct=tg?Math.round(fav.c/tg*100):0;
  const modes=MODE_ORDER.map(id=>({name:MODES[id].name,c:s.modePlays[id]||0})).sort((a,b)=>b.c-a.c);
  const favMode=modes[0]&&modes[0].c?modes[0]:{name:MODES[s.mode].name,c:0};
  const streak=Math.max(s.maxWinStreak||0,s.winStreak||0);
  const arch=s.totalBet>=500000?'ХАЙРОЛЛЕР':wr>=45?'СНАЙПЕР СТОЛОВ':tg<15?'НОВИЧОК УДАЧИ':'ИСКАТЕЛЬ УДАЧИ';
  const archDesc=arch==='ХАЙРОЛЛЕР'?'Крупные ставки и любовь к джекпотам.':arch==='СНАЙПЕР СТОЛОВ'?'Точные заходы и холодный расчёт.':arch==='НОВИЧОК УДАЧИ'?'Только начало — впереди много иксов.':'Упорство ведёт к большим множителям.';
  const totalB=Math.max(1,entries.reduce((a,b)=>a+b.c,0));
  const top=s.topSpins||[];
  const topHtml=top.length?top.map((x,i)=>`<div class="strip" style="margin-top:8px"><div style="display:flex;align-items:center;gap:8px"><span class="h-dot h-w">${i+1}</span>${x.arr.map(id=>`<span class="reel-icon" style="width:22px;height:22px">${(SYM[id]||SYM.coin).svg}</span>`).join('')}</div><b>+${fmt(x.amount)}</b></div>`).join(''):'<div class="muted" style="padding:6px 0;font-size:12px">Лучшие спины появятся после выигрышей.</div>';

  $('wrappedContent').innerHTML=`
  <div class="wr-hero plx"><span class="wr-badge">ИТОГИ ГОДА</span><div class="wr-big">${fmt(tg)}</div><div style="font-weight:700;font-size:13px">спинов и раундов за всё время</div><div class="muted" style="font-size:12px;margin-top:8px">Дней в игре: ${fmt(days)} · Уровень ${s.level} · ${playerTitle()}</div></div>
  <div class="wr-card wide plx" style="margin-bottom:12px"><div class="wr-lbl">ВИНРЕЙТ И АРХЕТИП</div><div class="wr-ring-wrap"><svg class="wr-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="none" stroke="#1e1e1e" stroke-width="10"/><circle cx="60" cy="60" r="46" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="${289-(289*wr/100)}" transform="rotate(-90 60 60)"/><text x="60" y="65" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Unbounded,sans-serif">${wr}%</text></svg><div style="flex:1;min-width:0"><div class="wr-lbl">ТВОЙ АРХЕТИП</div><div class="wr-val" style="font-size:clamp(15px,4.6vw,19px)">${arch}</div><div class="muted" style="font-size:11.5px;margin-top:4px">${archDesc}</div><div class="muted" style="font-size:11px;margin-top:4px">Побед: ${fmt(wins)} · Поражений: ${fmt(losses)}</div></div></div></div>
  <div class="wr-grid">
    <div class="wr-card plx"><div class="wr-lbl">ПРОФИТ</div><div class="wr-val">${profit>=0?'+':''}${fmt(profit)}${COIN}</div><div class="wr-sub">ROI: ${roi>=0?'+':''}${roi}%</div></div>
    <div class="wr-card plx"><div class="wr-lbl">ЛУЧШИЙ ВЫИГРЫШ</div><div class="wr-val">${fmt(s.best)}${COIN}</div><div class="wr-sub">${s.lastTier?tierText(s.lastTier):'—'}</div></div>
    <div class="wr-card plx"><div class="wr-lbl">ЛЮБИМАЯ ИГРА</div><div class="wr-val" style="font-size:clamp(15px,4.6vw,19px)">${fav.name}</div><div class="wr-sub">${fmt(fav.c)} · ${favPct}%</div></div>
    <div class="wr-card plx"><div class="wr-lbl">БАРАБАНЫ</div><div class="wr-val" style="font-size:clamp(15px,4.6vw,19px)">${favMode.name}</div><div class="wr-sub">${fmt(favMode.c)} спинов</div></div>
    <div class="wr-card plx"><div class="wr-lbl">СРЕДНЯЯ СТАВКА</div><div class="wr-val">${fmt(avg)}${COIN}</div><div class="wr-sub">за игру</div></div>
    <div class="wr-card plx"><div class="wr-lbl">МАКС. СТАВКА</div><div class="wr-val">${fmt(s.biggestBet)}${COIN}</div><div class="wr-sub">самая смелая</div></div>
    <div class="wr-card plx"><div class="wr-lbl">МАКС. ВИНСТРИК</div><div class="wr-val">×${fmt(streak)}</div><div class="wr-sub">побед подряд</div></div>
    <div class="wr-card plx"><div class="wr-lbl">ДЖЕКПОТОВ</div><div class="wr-val">${fmt(s.jackpotHits)}</div><div class="wr-sub">3 монеты подряд</div></div>
    <div class="wr-card plx"><div class="wr-lbl">БОНУСОВ</div><div class="wr-val">${fmt(s.bonusesClaimed)}</div><div class="wr-sub">ежедневные</div></div>
    <div class="wr-card plx"><div class="wr-lbl">ЗАДАНИЙ</div><div class="wr-val">${fmt(s.tasksDone)}</div><div class="wr-sub">выполнено</div></div>
    <div class="wr-card plx"><div class="wr-lbl">ПОСТАВЛЕНО</div><div class="wr-val" style="font-size:clamp(15px,4.6vw,19px)">${fmt(s.totalBet)}${COIN}</div></div>
    <div class="wr-card plx"><div class="wr-lbl">ВЫИГРАНО</div><div class="wr-val" style="font-size:clamp(15px,4.6vw,19px)">${fmt(s.totalWon)}${COIN}</div></div>
  </div>
  <div class="wr-card wide plx" style="margin-bottom:12px"><div class="wr-lbl">РАЗБИВКА ПО ИГРАМ</div><div class="wr-bars">${entries.map(g=>{const p=Math.round(g.c/totalB*100);return `<div><div class="wr-bar-top"><span>${g.name}</span><span>${fmt(g.c)} · ${p}%</span></div><div class="wr-track"><div class="wr-fill" style="width:${p}%"></div></div></div>`}).join('')}</div></div>
  <div class="wr-card wide plx" style="margin-bottom:12px"><div class="wr-lbl">ТОП-3 СПИНОВ</div>${topHtml}</div>`;
  refreshPlx();
}

/* ---------- stats / charts / profile ---------- */
let shownBal=s.balance, balRaf=0, lastTopBal=null;
function animBal(target){
  if(shownBal===target) return;
  const from=shownBal, delta=target-from, t0=performance.now();
  cancelAnimationFrame(balRaf);
  const f=now=>{
    const t=Math.min(1,(now-t0)/360), e=1-Math.pow(1-t,3);
    shownBal=from+delta*e;
    $('mainBal').innerHTML=fmt(shownBal)+COIN;
    if(t<1) balRaf=requestAnimationFrame(f);
  };
  balRaf=requestAnimationFrame(f);
}
function renderHistory(){
  const l=$('historyList');
  l.innerHTML=s.history.length?s.history.map(h=>{const pos=(h.amount||0)>=0;return `<div class="hist-row"><span><span class="hist-time">${h.time||''}</span>${h.text||''}</span><span class="${pos?'pos':'neg'}">${pos?'+':''}${fmt(h.amount)}</span></div>`}).join(''):'<div class="hist-row"><span class="muted">Пока пусто — сыграй раунд</span></div>';
}
function renderStats(){
  const tg=totalGames(), profit=s.totalWon-s.totalBet;
  $('stSpins').textContent=fmt(tg); $('stWins').textContent=fmt(s.wins);
  $('stStreak').textContent='×'+fmt(s.winStreak); $('stBest').textContent=fmt(s.best);
  $('stBet').textContent=fmt(s.totalBet); $('stWon').textContent=fmt(s.totalWon);
  const p=$('stProfit'); p.textContent=(profit>=0?'+':'')+fmt(profit); p.style.color=profit<0?'#777':'#fff';
  $('stLevel').textContent=s.level;
  $('xpFill').style.width=Math.min(100,Math.round(s.xp/xpNeed()*100))+'%';
  $('xpText').textContent=fmt(s.xp)+'/'+fmt(xpNeed());
}
function renderProfile(){
  $('profName').textContent=s.name; $('profTitle').textContent=playerTitle();
  $('profLevel').textContent=s.level; $('profXp').textContent=fmt(s.xp)+'/'+fmt(xpNeed());
  $('profXpFill').style.width=Math.min(100,Math.round(s.xp/xpNeed()*100))+'%';
  const ni=$('nickInput'); if(document.activeElement!==ni) ni.value=s.name;
  $('swSound').checked=s.settings.sound; $('swAnim').checked=s.settings.animations; $('swNotify').checked=s.settings.notifications;
  $('volSlider').value=Math.round(s.settings.volume*100); $('volLabel').textContent=Math.round(s.settings.volume*100)+'%';
}
function drawCharts(){
  const pie=$('pieChart'), line=$('lineChart');
  if(pie){
    const c=pie.getContext('2d'), w=pie.width, h=pie.height, r=Math.min(w,h)/2-4;
    c.clearRect(0,0,w,h);
    let wins=0, losses=0;
    s.history.forEach(x=>{if(x.amount>0)wins++;else if(x.amount<0)losses++});
    const total=wins+losses, cx=w/2, cy=h/2;
    if(!total){c.beginPath();c.arc(cx,cy,r,0,6.283);c.fillStyle='#161616';c.fill();c.fillStyle='#777';c.font='700 11px Inter,sans-serif';c.textAlign='center';c.fillText('НЕТ ДАННЫХ',cx,cy+4)}
    else{
      const wa=wins/total*6.283;
      c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+wa);c.closePath();c.fillStyle='#fff';c.fill();
      c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,-Math.PI/2+wa,-Math.PI/2+6.283);c.closePath();c.fillStyle='#1e1e1e';c.fill();
      c.beginPath();c.arc(cx,cy,r*.56,0,6.283);c.fillStyle='#0b0b0b';c.fill();
      c.fillStyle='#fff';c.font='800 18px Unbounded,sans-serif';c.textAlign='center';c.fillText(Math.round(wins/total*100)+'%',cx,cy+2);
      c.fillStyle='#888';c.font='700 8px Inter,sans-serif';c.fillText('ПОБЕД',cx,cy+15);
    }
  }
  if(line){
    const c=line.getContext('2d'), w=line.width, h=line.height;
    c.clearRect(0,0,w,h);
    const arr=s.balanceHistory||[];
    if(arr.length<2){c.fillStyle='#666';c.font='700 11px Inter,sans-serif';c.textAlign='center';c.fillText('СДЕЛАЙ ПАРУ СТАВОК',w/2,h/2+4)}
    else{
      const min=Math.min(...arr), max=Math.max(...arr), range=Math.max(1,max-min), pad=8;
      c.beginPath();
      arr.forEach((v,i)=>{const x=pad+(w-pad*2)*(i/(arr.length-1)), y=h-pad-(v-min)/range*(h-pad*2);i?c.lineTo(x,y):c.moveTo(x,y)});
      c.strokeStyle='#fff'; c.lineWidth=2; c.lineJoin='round'; c.stroke();
      const lx=w-pad, ly=h-pad-(arr[arr.length-1]-min)/range*(h-pad*2);
      c.beginPath(); c.arc(lx,ly,3.5,0,6.283); c.fillStyle='#fff'; c.fill();
    }
  }
  const top=$('topSpins');
  top.innerHTML=s.topSpins.length?s.topSpins.map((x,i)=>`<div class="strip"><div style="display:flex;align-items:center;gap:8px"><span class="h-dot h-w">${i+1}</span>${x.arr.map(id=>`<span class="reel-icon" style="width:22px;height:22px">${(SYM[id]||SYM.coin).svg}</span>`).join('')}</div><b>+${fmt(x.amount)}</b></div>`).join(''):'<div class="muted" style="font-size:12px;padding:4px 0">Лучшие спины появятся после выигрышей</div>';
}

/* ---------- home / more / game ui ---------- */
function renderHome(){
  const tg=totalGames();
  $('homeLevel').textContent='Ур. '+s.level; $('homeTitle').textContent=playerTitle();
  $('homeXpFill').style.width=Math.min(100,Math.round(s.xp/xpNeed()*100))+'%';
  $('homeXpText').textContent=fmt(s.xp)+'/'+fmt(xpNeed());
  $('homeWins').textContent=fmt(s.wins);
  $('homeWinrate').textContent=(tg?Math.min(100,Math.round(s.wins/tg*100)):0)+'%';
  $('homeBest').innerHTML=fmt(s.best)+COIN;
  $('homeStreak').textContent='×'+fmt(s.winStreak);
  $('jackpotVal').innerHTML=fmt(s.jackpot)+COIN;
  $('homeGames').textContent=fmt(tg);
  $('homeWrappedSpins').textContent=fmt(tg);
}
function buildMore(){
  const wrap=$('gamesList'); if(!wrap) return;
  wrap.innerHTML=GAMES.map(g=>{
    const chips=g.id==='slot'?`<div class="slot-chips">${MODE_ORDER.map(id=>`<button class="slot-chip ${s.mode===id?'active':''}" data-chip="${id}">${MODES[id].name}</button>`).join('')}</div>`:'';
    return `<button class="game-row" data-game="${g.id}"><span class="game-ico">${g.icon}</span><span class="game-info"><b>${g.name}</b><span>${g.desc}</span>${chips}</span><span class="game-arrow">→</span></button>`;
  }).join('');
}
function updateChips(){
  document.querySelectorAll('[data-chip]').forEach(b=>b.classList.toggle('active',b.dataset.chip===s.mode));
}
function buildSubModes(){
  const w=$('subModes'); if(!w) return;
  w.innerHTML=MODE_ORDER.map(id=>`<button class="submode ${s.mode===id?'active':''}" data-sub="${id}">${MODES[id].icon}${MODES[id].name}</button>`).join('');
}
function applySlotUI(){
  const m=MODES[s.mode]||MODES.classic;
  $('slotTitle').textContent='Барабаны · '+m.name;
  $('slotSub').textContent='×'+m.pair+' пара · '+m.sub;
  $('slotIco').innerHTML=m.icon;
}
function setSlotMode(id){
  if(!MODES[id]) return;
  s.mode=id; save();
  if(s.activeGame==='slot') document.body.dataset.theme=id;
  applySlotUI(); buildSubModes(); updateChips(); resetReels(); updateMini();
  vibrate(8);
}
function openGame(id){
  const g=GAMES.find(x=>x.id===id)||GAMES[0];
  s.activeGame=g.id; save();
  document.body.dataset.theme=(g.id==='slot'?s.mode:'black');
  document.querySelectorAll('.slide').forEach(sl=>sl.classList.toggle('active',sl.dataset.game===g.id));
  $('gameTitle').textContent=g.id==='slot'?('Барабаны · '+(MODES[s.mode]?.name||'Classic')):g.name;
  if(g.id==='slot'){buildSubModes();applySlotUI();resetReels()}
  else if(g.id==='roulette'){buildWheel();renderRlHist()}
  else if(g.id==='mines' && !$('mnGrid').children.length) buildMines();
  updateMini();
  switchPage('game');
}
function updateMini(){
  const id=s.activeGame||'slot', g=GAMES.find(x=>x.id===id)||GAMES[0];
  if(id==='slot'){
    const m=MODES[s.mode]||MODES.classic;
    $('mpTitle').textContent='Барабаны · '+m.name;
    $('mpSub').textContent='Баланс '+fmt(s.balance)+' · Джекпот '+fmt(s.jackpot);
    $('mpThumb').innerHTML=m.icon;
  } else {
    $('mpTitle').textContent=g.name;
    $('mpSub').textContent='Баланс '+fmt(s.balance)+' · нажми ▶ для игры';
    $('mpThumb').innerHTML=g.icon;
  }
}

/* ---------- pages & dock ---------- */
const MAIN=['home','stats','profile'];
let currentPage='home';
function switchPage(page){
  currentPage=page;
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.dataset.page===page));
  document.querySelectorAll('.dock-btn').forEach((b,i)=>{
    const on=b.dataset.tab===page;
    if(on){b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');setTimeout(()=>b.classList.remove('tap'),560)}
    b.classList.toggle('active',on);
    if(on) $('dockInd').style.setProperty('--i',i);
  });
  const more=$('dockMore');
  if(more) more.classList.toggle('open',!MAIN.includes(page));
  window.scrollTo(0,0);
  if(page==='home') renderHome();
  if(page==='more'){buildMore();updateChips()}
  if(page==='stats'){renderStats();renderHistory();drawCharts()}
  if(page==='profile'){renderProfile();renderAvatars()}
  if(page==='rewards'){renderTasks();renderBonus()}
  if(page==='wrapped') renderWrapped();
  updateMini();
  refreshPlx();
}

/* ---------- render all ---------- */
function render(){
  const bal=fmt(s.balance);
  $('topBal').textContent=bal;
  $('mainBal').innerHTML=bal+COIN;
  if(lastTopBal!==bal){const b=$('topBalBtn');if(lastTopBal!==null){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}lastTopBal=bal}
  if(shownBal!==s.balance) animBal(s.balance);
  const av=avatarHtml(); $('miniAva').innerHTML=av; $('bigAva').innerHTML=av;
  $('streakVal').textContent='×'+fmt(s.winStreak);
  $('lastWin').innerHTML=s.lastWin?'+'+fmt(s.lastWin)+COIN:'—';
  $('lastTier').textContent=s.lastTier?tierText(s.lastTier):'—';
  renderHome(); renderCrash(); renderBonus(); renderTasks(); updateMini();
  if(currentPage==='stats'){renderStats();renderHistory();drawCharts()}
  if(currentPage==='profile') renderProfile();
  if(currentPage==='wrapped') renderWrapped();
  if(currentPage==='more'){buildMore();updateChips()}
}

/* ---------- lightweight parallax ---------- */
let plxEls=[], plxTicking=false;
function refreshPlx(){
  plxEls=[...document.querySelectorAll('.plx')].filter(el=>el.offsetParent);
  plxEls.forEach(el=>{
    el.style.transform='none';
    const r=el.getBoundingClientRect();
    el._top=r.top+scrollY; el._h=r.height;
  });
}
function onScroll(){
  if(plxTicking) return;
  plxTicking=true;
  requestAnimationFrame(()=>{
  function onScroll(){
  if(plxTicking) return;
  plxTicking=true;
  requestAnimationFrame(()=>{
    plxTicking=false;
    const noAnim=document.body.classList.contains('no-anim');

    // фон чуть плывёт при скролле (макс 18px)
    const bg=document.querySelector('.bg-deep');
    if(bg && !noAnim){
      const y=clamp(-scrollY*0.035, -18, 18);
      bg.style.setProperty('--bg-y', y.toFixed(1)+'px');
    }

    if(noAnim) return;
    const vh=innerHeight;
    for(const el of plxEls){
      const mid=el._top+el._h/2-scrollY-vh/2;
      if(Math.abs(mid)>vh) continue;
      const y=clamp(mid*-0.018,-7,7);
      el.style.transform='translate3d(0,'+y.toFixed(2)+'px,0)';
    }
  });
}
    plxTicking=false;
    if(document.body.classList.contains('no-anim')) return;
    const vh=innerHeight;
    for(const el of plxEls){
      const mid=el._top+el._h/2-scrollY-vh/2;
      if(Math.abs(mid)>vh) continue;
      const y=clamp(mid*-0.018,-7,7);
      el.style.transform='translate3d(0,'+y.toFixed(2)+'px,0)';
    }
  });
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{refreshPlx();fit()});

/* ---------- cookie & misc ---------- */
function initCookie(){
  const el=$('cookie');
  const ok=()=>{try{localStorage.setItem(COOKIE_KEY,'1')}catch(e){};el.classList.remove('show')};
  if(!localStorage.getItem(COOKIE_KEY)) setTimeout(()=>el.classList.add('show'),900);
  $('cookieOk').onclick=ok;
  $('cookiePolicy').onclick=()=>{ok();switchPage('docs')};
}

/* ---------- init ---------- */
function init(){
  initSplash();
  document.querySelectorAll('img[src="favicon.png"]').forEach(i=>i.onerror=()=>i.remove());
  initCookie();
  buildMines(); buildWheel(); renderRlHist();
  applySlotUI(); buildSubModes();
  openGame(s.activeGame);
  renderAvatars();
  render();
  resetReels();
  renderStats(); renderHistory(); renderProfile(); drawCharts();

  /* dock */
  document.querySelectorAll('.dock-btn').forEach(b=>b.onclick=()=>switchPage(b.dataset.tab));
  $('dockMore').onclick=()=>switchPage('more');
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>switchPage(b.dataset.go));

  /* top & mini */
  $('miniProfile').onclick=()=>switchPage('profile');
  $('topBalBtn').onclick=()=>switchPage('profile');
  $('mpInfo').onclick=()=>openGame(s.activeGame);
  $('mpQuick').onclick=()=>{
    openGame(s.activeGame);
    ({slot:spin,blackjack:bjDeal,roulette:rouletteSpin,mines:mnStart,crash:startCrash,dice:rollDice})[s.activeGame]();
  };
  $('mpMax').onclick=()=>{
    const m=Math.max(100,Math.min(MAX_BET,Math.floor(s.balance/100)*100));
    ['bet','bjBet','rlBet','mnBet','crashBet','diceBet'].forEach(id=>{const el=$(id);if(el)el.value=m});
    toast('Ставка: '+fmt(m));
  };

  /* home */
  $('homeContinue').onclick=()=>openGame(s.activeGame);
  $('homeAllGames').onclick=()=>switchPage('more');
  $('homeWrappedBtn').onclick=()=>switchPage('wrapped');
  $('homeClaimBonus').onclick=claimBonus;

  /* more list delegation */
  $('gamesList').onclick=e=>{
    const chip=e.target.closest('[data-chip]');
    if(chip){e.stopPropagation();setSlotMode(chip.dataset.chip);openGame('slot');return}
    const row=e.target.closest('[data-game]');
    if(row) openGame(row.dataset.game);
  };

  /* slot */
  $('spinBtn').onclick=spin; $('lever').onclick=spin;
  $('maxBet').onclick=()=>{const v=Math.max(100,Math.floor(s.balance/100)*100);$('bet').value=v;toast('Ставка: '+fmt(v))};
  $('doubleBet').onclick=()=>$('bet').value=clampBet(clampBet($('bet').value)*2);
  $('halfBet').onclick=()=>$('bet').value=Math.max(100,Math.floor(clampBet($('bet').value)/200)*100);
  $('subModes').onclick=e=>{const b=e.target.closest('[data-sub]');if(b)setSlotMode(b.dataset.sub)};

  /* blackjack */
  $('bjDeal').onclick=bjDeal; $('bjHit').onclick=bjHit; $('bjStand').onclick=bjStand; $('bjDouble').onclick=bjDouble;

  /* roulette */
  $('rlBets').onclick=e=>{
    const b=e.target.closest('[data-bet]'); if(!b||rlBusy) return;
    document.querySelectorAll('#rlBets .rl-bet').forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); rlType=b.dataset.bet;
  };
  $('rlSpin').onclick=rouletteSpin;

  /* mines */
  $('mnMinesBtn').onclick=()=>{if(mnActive)return;mnMines=mnMines===3?5:mnMines===5?8:3;$('mnMinesBtn').textContent='МИН: '+mnMines};
  $('mnStart').onclick=mnStart; $('mnCash').onclick=mnCashout;
  $('mnGrid').onclick=e=>{const c=e.target.closest('.mine');if(c)mnPick(+c.dataset.i,c)};

  /* crash & dice */
  $('crashStart').onclick=startCrash; $('crashCashout').onclick=cashCrash;
  $('diceBets').onclick=e=>{
    const b=e.target.closest('[data-dbet]'); if(!b) return;
    document.querySelectorAll('#diceBets .rl-bet').forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); diceType=b.dataset.dbet;
  };
  $('diceRoll').onclick=rollDice;

  /* rewards delegation */
  $('sakuraTasksWrap').onclick=e=>{
    const b=e.target.closest('[data-sk]'); if(!b) return;
    const t=SAKURA_TASKS.find(x=>x.id===b.dataset.sk); if(!t||s.sakuraTasksDone[t.id]) return;
    if(t.url){window.open(t.url,'_blank','noopener');s.sakuraTasksDone[t.id]=true;s.balance+=t.reward}
    else {if((Number(s[t.key])||0)<t.need)return toast('Ещё не выполнено');s.sakuraTasksDone[t.id]=true;s.balance+=t.reward;s[t.key]=0}
    s.tasksDone++; s.history.unshift({time:nowTime(),text:'Задание Сакуры',amount:t.reward}); s.history=s.history.slice(0,30);
    pushBalance(); save(); render(); play('bonus'); vibrate(20); burst(innerWidth/2,innerHeight/2,45); toast('+'+fmt(t.reward)+' за задание');
  };
  $('tasksWrap').onclick=e=>{
    const b=e.target.closest('[data-tk]'); if(!b) return;
    const k=b.dataset.tk, t=taskTarget(); if((s.taskProgress[k]||0)<t) return;
    const rw=taskReward(); s.balance+=rw; s.taskProgress[k]=0; s.taskCycle++; s.tasksDone++;
    pushBalance(); save(); render(); play('bonus'); burst(innerWidth/2,innerHeight/2,40); toast('+'+fmt(rw));
  };
  $('claimBonus').onclick=claimBonus;

  /* stats tabs */
  $('histSeg').onclick=e=>{
    const b=e.target.closest('button[data-tab]'); if(!b) return;
    document.querySelectorAll('#histSeg button').forEach(x=>x.classList.toggle('active',x===b));
    const isStats=b.dataset.tab==='stats';
    $('statsView').style.display=isStats?'':'none';
    $('histView').style.display=isStats?'none':'';
    if(isStats){renderStats();drawCharts()}else renderHistory();
  };

  /* profile */
  $('saveNick').onclick=()=>{const v=($('nickInput').value||'').trim().slice(0,18);s.name=v||'Player';save();render();toast('Ник сохранён')};
  $('avaFile').onchange=e=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    const rd=new FileReader();
    rd.onload=()=>compressAvatar(String(rd.result),out=>{if(out){s.avatar=out;save();render();renderAvatars();toast('Аватар обновлён')}});
    rd.readAsDataURL(f); e.target.value='';
  };
  $('swSound').onchange=e=>{s.settings.sound=e.target.checked;save();if(e.target.checked)play('tick')};
  $('swAnim').onchange=e=>{s.settings.animations=e.target.checked;save();document.body.classList.toggle('no-anim',!e.target.checked)};
  $('swNotify').onchange=e=>{s.settings.notifications=e.target.checked;save()};
  $('volSlider').oninput=e=>{const v=clamp(+e.target.value||0,0,100);s.settings.volume=v/100;$('volLabel').textContent=v+'%';save();if(v>0)tone(600,.03,'sine',.04)};
  $('resetBtn').onclick=()=>{if(confirm('Сбросить весь прогресс?')){try{localStorage.removeItem(KEY)}catch(e){};location.reload()}};

  /* wrapped share & island */
  $('wrShare').onclick=()=>{
    const tg=totalGames(), profit=s.totalWon-s.totalBet;
    const txt=`Мои итоги в DEEP: ${fmt(tg)} игр, профит ${profit>=0?'+':''}${fmt(profit)}, лучший выигрыш ${fmt(s.best)}!`;
    if(navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(()=>toast('Итоги скопированы')).catch(()=>toast('Готово'));
    else toast('Готово');
    burst(innerWidth/2,innerHeight/2,40);
  };
  $('islandClose').onclick=()=>$('island').classList.remove('show');

  document.body.classList.toggle('no-anim',!s.settings.animations);
  document.body.dataset.theme=s.mode;

  /* click feedback for dock indicator position */
  requestAnimationFrame(()=>{switchPage('home'); refreshPlx();});
  setInterval(()=>{if(currentPage==='rewards')renderBonus()},1000);
}
init();
})();