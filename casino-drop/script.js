(() => {
'use strict';

const KEY='KAZINO_DROP_V2', OLD_KEY='DEEP_V2', COOKIE_KEY='KAZINO_COOKIE_CONSENT';
const JACKPOT_SEED=250000, MAX_BET=500000, MAX_WIN=5000000, JACKPOT_MAX=5000000;
const _els=new Map();
const $=id=>{let e=_els.get(id);if(e===undefined){e=document.getElementById(id);if(e)_els.set(id,e)}return e||null};
const near=()=>true;
const fmt=n=>Math.floor(Number(n)||0).toLocaleString('ru-RU');
const num=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const nowTime=()=>new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
const COIN='<i class="coin"></i>';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vibrate=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

/* ================= SUPABASE ================= */
const SB_URL='https://sndicelthduohhnizroa.supabase.co/rest/v1/';
const SB_KEY='sb_publishable_H5dLBr5FB09UuwkoCdB5Ig_75tGM1mL';
const SB_HEAD={'apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY,'Content-Type':'application/json'};
const DEV_KEY='deep_device_id_v1', LB_KEY='deep_lb_cache_v1', LB_TS='deep_lb_ts_v1';
let deviceId='';
try{
  deviceId=localStorage.getItem(DEV_KEY)||'';
  if(!deviceId){
    deviceId=(crypto.randomUUID?crypto.randomUUID():'d'+Date.now()+Math.random().toString(36).slice(2));
    localStorage.setItem(DEV_KEY,deviceId);
  }
}catch(e){ deviceId='local-'+Math.random().toString(36).slice(2); }

const lb={rows:[],ts:0,loading:false};
function loadLbCache(){
  try{
    const r=JSON.parse(localStorage.getItem(LB_KEY)||'null');
    if(Array.isArray(r)) lb.rows=r;
    lb.ts=+localStorage.getItem(LB_TS)||0;
  }catch(e){}
}
function saveLbCache(){
  try{ localStorage.setItem(LB_KEY,JSON.stringify(lb.rows||[])); localStorage.setItem(LB_TS,String(lb.ts)); }catch(e){}
}
function setLbStatus(t){ const el=$('lbStatus'); if(el) el.textContent=t; }

let pushTimer=null, lastPush=0, dirty=false;
function markDirty(){
  dirty=true;
  clearTimeout(pushTimer);
  pushTimer=setTimeout(flushPush, 12000);
}
async function flushPush(){
  if(!dirty) return;
  const now=Date.now();
  if(now-lastPush<5000){ pushTimer=setTimeout(flushPush,5000); return; }
  dirty=false; lastPush=now;
  const payload={
    device_id:deviceId,
    name:(s.name||'Player').slice(0,24),
    avatar:(s.avatar&&s.avatar.startsWith('preset:'))?s.avatar:'preset:user',
    balance:Math.max(0,Math.floor(s.balance||0)),
    level:Math.max(1,Math.floor(s.level||1)),
    best_win:Math.max(0,Math.floor(s.best||0)),
    games:totalGames(),
    updated_at:new Date().toISOString()
  };
  try{
    const r=await fetch(SB_URL+'leaderboard?on_conflict=device_id',{
      method:'POST',
      headers:{...SB_HEAD,'Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify(payload),
      keepalive:true
    });
    if(!r.ok) throw new Error(r.status);
    const i=lb.rows.findIndex(x=>x.device_id===deviceId);
    if(i>=0) lb.rows[i]=payload; else lb.rows.push(payload);
    lb.rows.sort((a,b)=>num(b.balance)-num(a.balance));
    lb.rows=lb.rows.slice(0,50);
    lb.ts=Date.now(); saveLbCache();
    renderTop();
  }catch(e){
    dirty=true;
    setLbStatus('ОФФЛАЙН — СОХРАНЕНО ЛОКАЛЬНО');
  }
}
async function fetchTop(force=false){
  if(lb.loading) return;
  if(!force && lb.rows.length && Date.now()-lb.ts < 60000){ setLbStatus('ОБНОВЛЕНО '+new Date(lb.ts).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})); renderTop(); return; }
  if(dirty) flushPush();
  lb.loading=true; setLbStatus('ОБНОВЛЕНИЕ…');
  try{
    const r=await fetch(SB_URL+'leaderboard?select=device_id,name,avatar,balance,level,best_win,games,updated_at&order=balance.desc&limit=50',{
      headers:SB_HEAD, cache:'no-store'
    });
    if(!r.ok) throw new Error(r.status);
    const rows=await r.json();
    lb.rows=Array.isArray(rows)?rows:[];
    lb.ts=Date.now(); saveLbCache();
    setLbStatus('ОБНОВЛЕНО '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));
    renderTop();
  }catch(e){
    const has=!!lb.rows.length;
    setLbStatus(has?'КЭШ · ТОП НЕДОСТУПЕН':'ТОП ВРЕМЕННО НЕДОСТУПЕН');
    renderTop();
    if(!has && $('lbList')) $('lbList').innerHTML='<div class="lb-empty">Топ временно недоступен.<br>Попробуй позже.</div>';
  }finally{ lb.loading=false; }
}
document.addEventListener('visibilitychange',()=>{ if(document.hidden && dirty) flushPush(); });
window.addEventListener('pagehide',()=>{ if(dirty) flushPush(); });

/* ================= ICONS ================= */
const S=b=>`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const I=b=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${b}</svg>`;
const TW=c=>'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.0.3/assets/svg/'+c+'.svg';
const OJ=c=>'https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/'+c+'.svg';
const EM=(c,e)=>`<img class="sym" src="${TW(c)}" alt="${e}" draggable="false">`;
const SYM={
  cherry:{name:'Вишни',svg:EM('1f352','🍒')},
  lemon:{name:'Лимоны',svg:EM('1f34b','🍋')},
  bell:{name:'Колокола',svg:EM('1f514','🔔')},
  clover:{name:'Клевер',svg:EM('1f340','🍀')},
  diamond:{name:'Алмазы',svg:EM('1f48e','💎')},
  seven:{name:'Семёрки',svg:`<img class="sym" src="${OJ('0037-FE0F-20E3')}" alt="7️⃣" draggable="false">`},
  crown:{name:'Короны',svg:EM('1f451','👑')},
  coin:{name:'Монеты',svg:EM('1fa99','🪙')},
  bolt:{name:'Молния',svg:EM('26a1','⚡')},
  star:{name:'Звезда',svg:EM('2b50','⭐')},
  heart:{name:'Сердце',svg:EM('2764','❤️')},
  flame:{name:'Пламя',svg:EM('1f525','🔥')}
};
const AVATARS={
  user:I(`<circle cx="12" cy="7.6" r="4.4"/><path d="M3.4 21c0-4.8 3.6-7.4 8.6-7.4s8.6 2.6 8.6 7.4z"/>`),
  crown:SYM.crown.svg, diamond:SYM.diamond.svg, clover:SYM.clover.svg, coin:SYM.coin.svg,
  seven:SYM.seven.svg, bell:SYM.bell.svg, cherry:SYM.cherry.svg, lemon:SYM.lemon.svg,
  bolt:SYM.bolt.svg, star:SYM.star.svg, heart:SYM.heart.svg, flame:SYM.flame.svg
};
const MODES={
  classic:{name:'Classic',sub:'CLASSIC',icon:SYM.crown.svg,pair:1.6,speed:600,symbols:[['cherry',24,3],['lemon',22,5],['bell',20,8],['clover',18,12],['diamond',14,20],['seven',10,50],['crown',6,300],['coin',4,1000]]},
  turbo:{name:'Turbo',sub:'TURBO',icon:SYM.bolt.svg,pair:1.6,speed:280,symbols:[['bolt',30,5],['bell',26,8],['diamond',22,20],['seven',16,50],['coin',10,1000]]},
  mega:{name:'Mega',sub:'MEGA',icon:SYM.star.svg,pair:1.6,speed:560,symbols:[['diamond',32,20],['star',26,10],['seven',20,50],['crown',14,300],['coin',8,1000]]},
  lucky:{name:'Lucky',sub:'LUCKY',icon:SYM.clover.svg,pair:1.8,speed:560,symbols:[['clover',34,12],['heart',26,15],['star',20,10],['cherry',14,3],['coin',10,1000]]},
  jackpot:{name:'Jackpot',sub:'JACKPOT',icon:SYM.flame.svg,pair:1.5,speed:560,symbols:[['flame',34,80],['seven',26,50],['diamond',20,20],['crown',13,300],['coin',7,1000]]}
};
const MODE_ORDER=['classic','turbo','mega','lucky','jackpot'];
const GAMES=[
  {id:'slot',name:'БАРАБАНЫ',desc:'Вишни, колокола, семёрки и джекпот',icon:I(`<rect x="2" y="2.6" width="20" height="2.8" rx="1.4"/><rect x="3.4" y="7.2" width="4.8" height="12.2" rx="1.5"/><rect x="9.6" y="7.2" width="4.8" height="12.2" rx="1.5"/><rect x="15.8" y="7.2" width="4.8" height="12.2" rx="1.5"/>`)},
  {id:'blackjack',name:'БЛЭКДЖЕК',desc:'Набери 21 и обыграй дилера',icon:I(`<path d="M12 2.3c3.7 4.6 7.9 7.4 7.9 11.2 0 2.6-1.9 4.4-4.2 4.4-1.4 0-2.7-.6-3.4-1.6v3l1.4 1.5H10.3l1.4-1.5v-3c-.7 1-2 1.6-3.4 1.6-2.3 0-4.2-1.8-4.2-4.4C4.1 9.7 8.3 6.9 12 2.3z"/>`)},
  {id:'roulette',name:'РУЛЕТКА',desc:'37 секторов, зеро ×14',icon:I(`<path fill-rule="evenodd" d="M12 2.4a9.6 9.6 0 1 0 0 19.2 9.6 9.6 0 0 0 0-19.2zm0 3.6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"/><circle cx="12" cy="12" r="2.3"/><rect x="11.1" y="5.4" width="1.8" height="13.2" rx=".9"/><rect x="5.4" y="11.1" width="13.2" height="1.8" rx=".9"/>`)},
  {id:'mines',name:'МИНЫ',desc:'5×5 клеток, множитель растёт',icon:I(`<circle cx="10.4" cy="14.4" r="7"/><path d="M15.6 9.2 18.3 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="19.6" cy="5.2" r="1.7"/>`)},
  {id:'crash',name:'ОБВАЛ',desc:'Забери до взрыва',icon:I(`<path d="M1.8 18.6 9 11.4l4 4 6.5-6.5H15V7h7v7h-2.2V9.9l-6.8 6.9-4-4-4.9 4.9z"/>`)},
  {id:'dice',name:'КОСТИ',desc:'Угадай сумму двух кубиков',icon:I(`<path fill-rule="evenodd" d="M6.6 3h10.8A3.6 3.6 0 0 1 21 6.6v10.8a3.6 3.6 0 0 1-3.6 3.6H6.6A3.6 3.6 0 0 1 3 17.4V6.6A3.6 3.6 0 0 1 6.6 3zM6.4 8.2a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0zM13.8 8.2a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0zM10.2 12a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0zM6.4 15.8a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0zM13.8 15.8a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0z"/>`)},
  {id:'wheel',name:'КОЛЕСО',desc:'12 секторов, множители до ×10',icon:I(`<path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6zm0 3.4a6.4 6.4 0 1 1 0 12.8 6.4 6.4 0 0 1 0-12.8z"/><path d="M12 5.6 14.6 12 12 18.4 9.4 12z"/><path d="M10.4 0h3.2L12 3.6z"/>`)},
  {id:'hilo',name:'ХАЙ-ЛОУ',desc:'Угадай: следующая карта больше или меньше',icon:I(`<path d="M7 3.6 12.6 9.4H8.8V20H5.2V9.4H1.4z"/><path d="M17 20.4 11.4 14.6h3.8V4h3.6v10.6h3.8z"/>`)},
  {id:'coins',name:'МОНЕТКА',desc:'Орёл или решка, выигрыш ×1.95',icon:I(`<circle cx="9" cy="12" r="7.6"/><path d="M15.6 6.2a7.6 7.6 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M9 7.6 10.2 10.3l2.9.3-2.2 2 .66 2.9L9 13.9l-2.56 1.6.66-2.9-2.2-2 2.9-.3z" fill="#0e1115"/>`)},
  {id:'lucky',name:'ЧИСЛО',desc:'Угадай число от 1 до 10, выигрыш ×9.5',icon:I(`<rect x="3" y="3" width="18" height="18" rx="4.6"/><path d="M5.6 7.4h12.8l-7.4 10.6H6.8l5.8-8.4H5.6z" fill="#0e1115"/>`)}
];
const GAME_NAMES={slot:'Барабаны',blackjack:'Блэкджек',roulette:'Рулетка',mines:'Мины',crash:'Обвал',dice:'Кости',wheel:'Колесо',hilo:'Хай-лоу',coins:'Монетка',lucky:'Число'};
const PAYTABLE={};
for(const [id,m] of Object.entries(MODES)){
  const T=m.symbols.reduce((a,[,w])=>a+w,0), triple={};
  for(const [sid,,x] of m.symbols) triple[sid]=x;
  PAYTABLE[id]={triple,pair:m.pair,totalW:T};
}
const WINTER_TASKS=[
  {id:'w_spins',icon:'🎰',title:'Сделать 30 спинов в барабанах',reward:300000,need:30,key:'modePlays.slot'},
  {id:'w_wins',icon:'🏆',title:'Выиграть 10 раундов',reward:500000,need:10,key:'wins'},
  {id:'w_bj',icon:'🃏',title:'Сыграть 5 раз в блэкджеке',reward:400000,need:5,key:'modePlays.blackjack'},
  {id:'w_rl',icon:'🔴',title:'Сделать 5 вращений рулетки',reward:400000,need:5,key:'modePlays.roulette'},
  {id:'w_mn',icon:'💣',title:'Сыграть 5 раундов в минах',reward:400000,need:5,key:'modePlays.mines'},
  {id:'w_cr',icon:'📈',title:'Сыграть 5 раундов в обвале',reward:400000,need:5,key:'modePlays.crash'},
  {id:'w_dc',icon:'🎲',title:'Бросить кости 10 раз',reward:300000,need:10,key:'modePlays.dice'},
  {id:'w_streak',icon:'🔥',title:'Собрать серию из 5 побед',reward:700000,need:5,key:'maxWinStreak'},
  {id:'w_bonus',icon:'🎁',title:'Забрать ежедневный бонус',reward:300000,need:1,key:'bonusesClaimed'},
  {id:'w_bet',icon:'⛄',title:'Поставить 100 000 монет',reward:500000,need:100000,key:'totalBet'},
  {id:'w_lvl',icon:'❄️',title:'Достичь 5 уровня',reward:600000,need:5,key:'level'},
  {id:'w_jp',icon:'💰',title:'Сорвать джекпот на барабанах',reward:2000000,need:1,key:'jackpotHits'},
  {id:'w_wh',icon:'🎡',title:'Сделать 5 вращений колеса',reward:400000,need:5,key:'modePlays.wheel'},
  {id:'w_hl',icon:'🃏',title:'Сыграть 5 раундов в хай-лоу',reward:400000,need:5,key:'modePlays.hilo'},
  {id:'w_cn',icon:'🪙',title:'Подбросить монетку 10 раз',reward:300000,need:10,key:'modePlays.coins'}
];
const getPath=(o,p)=>String(p).split('.').reduce((a,k)=>(a==null?0:a[k]),o)||0;
const TASK_TYPES=[['spins','Спины'],['wins','Победы']];

/* ================= STATE ================= */
const defaultState={
  name:'Player',avatar:'preset:user',balance:100000,spins:0,wins:0,best:0,lastWin:0,lastTier:'',winStreak:0,
  totalBet:0,totalWon:0,jackpot:JACKPOT_SEED,xp:0,level:1,history:[],mode:'classic',activeGame:'slot',
  bonusStreak:0,lastBonusClaim:0,taskCycle:1,taskProgress:{spins:0,wins:0},
  settings:{sound:true,notifications:true,volume:.7},
  balanceHistory:[],topSpins:[],winterTasksDone:{},
  modePlays:{slot:0,classic:0,blackjack:0,roulette:0,mines:0,crash:0,dice:0,wheel:0,hilo:0,coins:0,lucky:0},
  joinedAt:Date.now(),jackpotHits:0,maxWinStreak:0,bonusesClaimed:0,tasksDone:0,biggestBet:0,rouletteHistory:[],
  notifs:[],notifUnread:0
};
function load(){
  try{
    let saved=localStorage.getItem(KEY);
    if(!saved){ try{ const old=localStorage.getItem(OLD_KEY); if(old){ saved=old; localStorage.setItem(KEY,old); localStorage.removeItem(OLD_KEY); } }catch(e){} }
    const raw=JSON.parse(saved||'{}')||{};
    const st={...defaultState,...raw,
      settings:{...defaultState.settings,...(raw.settings||{})},
      taskProgress:{...defaultState.taskProgress,...(raw.taskProgress||{})},
      modePlays:{...defaultState.modePlays,...(raw.modePlays||{})},
      history:Array.isArray(raw.history)?raw.history:[],
      balanceHistory:Array.isArray(raw.balanceHistory)?raw.balanceHistory:[],
      topSpins:Array.isArray(raw.topSpins)?raw.topSpins:[],
      rouletteHistory:Array.isArray(raw.rouletteHistory)?raw.rouletteHistory:[],
      winterTasksDone:raw.winterTasksDone||{},
      joinedAt:num(raw.joinedAt,Date.now()),jackpotHits:num(raw.jackpotHits),maxWinStreak:num(raw.maxWinStreak),
      bonusesClaimed:num(raw.bonusesClaimed),tasksDone:num(raw.tasksDone),biggestBet:num(raw.biggestBet),
      notifs:Array.isArray(raw.notifs)?raw.notifs.slice(0,30):[],notifUnread:Math.max(0,Math.floor(num(raw.notifUnread)))
    };
    st.balance=Math.max(0,Math.floor(num(st.balance,100000)));
    st.jackpot=clamp(Math.floor(num(st.jackpot,JACKPOT_SEED)),JACKPOT_SEED,JACKPOT_MAX);
    st.best=Math.min(MAX_WIN,Math.max(0,Math.floor(num(st.best))));
    if(st.biggestBet>MAX_BET) st.biggestBet=MAX_BET;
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
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} markDirty(); }
const capWin=p=>Math.min(MAX_WIN,Math.max(0,Math.floor(Number(p)||0)));
function addBal(n){ const add=Math.max(0,Math.floor(Number(n)||0)); s.balance+=add; return add; }
const totalGames=()=>(s.spins||0)+Object.keys(s.modePlays||{}).reduce((a,k)=>(k==='classic'||k==='slot')?a:a+(Number(s.modePlays[k])||0),0);

/* ================= AUDIO / HELPERS ================= */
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
function burst(){}
function floatNum(){}
let toastT;
function toast(t){const el=$('toast');if(!el)return;el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),1800)}
const tierText=k=>({JACKPOT:'ДЖЕКПОТ','EPIC WIN':'ЭПИК ВИН','MEGA WIN':'МЕГА ВИН','BIG WIN':'БИГ ВИН',WIN:'ВЫИГРЫШ','CRASH WIN':'ОБВАЛ ВИН',BLACKJACK:'БЛЭКДЖЕК 21','ROULETTE WIN':'РУЛЕТКА ВИН','MINES WIN':'МИНЫ ВИН','DICE WIN':'КОСТИ ВИН','WHEEL WIN':'КОЛЕСО ВИН','HILO WIN':'ХАЙ-ЛОУ ВИН','COIN WIN':'МОНЕТКА ВИН','LUCKY WIN':'ЧИСЛО ВИН'})[k]||'МИМО';
function playerTitle(){
  const b=s.balance;
  if(b>=5e7)return 'КОСМИЧЕСКИЙ ИМПЕРАТОР';
  if(b>=1e7)return 'БОЖЕСТВЕННЫЙ МАГНАТ';
  if(b>=5e6)return 'ЛЕГЕНДАРНЫЙ МАГНАТ';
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
  while(s.xp>=xpNeed()){s.xp-=xpNeed();s.level++;const rw=addBal(s.level*6000);toast('Уровень '+s.level+' · +'+fmt(rw));notify('новый уровень '+s.level+' · +'+fmt(rw),'⭐');vibrate([10,30,10])}
}
const maxStreak=()=>{s.maxWinStreak=Math.max(s.maxWinStreak||0,s.winStreak||0)};
let islandT, siT;
function stageWin(kind,amount,symId){
  const w=$('stageIsland'); if(!w) return;
  $('siTier').textContent=tierText(kind);
  $('siMoney').innerHTML='+'+fmt(amount)+COIN;
  $('siIco').innerHTML=(SYM[symId]||SYM.coin).svg;
  w.classList.remove('win'); void w.offsetWidth;
  w.classList.add('win');
  clearTimeout(siT); siT=setTimeout(()=>w.classList.remove('win'),3000);
}
function showIsland(kind,amount,symId){
  stageWin(kind,amount,symId);
  play(kind==='JACKPOT'?'jackpot':kind==='MEGA WIN'?'mega':'big');
  vibrate([20,30,20]);
}

/* ================= AVATARS ================= */
const avatarHtml=()=>{
  if(s.avatar&&s.avatar.startsWith('preset:')) return AVATARS[s.avatar.slice(7)]||AVATARS.user;
  if(s.avatar&&s.avatar.startsWith('data:')) return '<img src="'+s.avatar+'" alt="">';
  return AVATARS.user;
};
const avatarFor=row=>{
  if(row.avatar&&row.avatar.startsWith('preset:')) return AVATARS[row.avatar.slice(7)]||AVATARS.user;
  if(row.avatar&&row.avatar.startsWith('http')) return `<img src="${esc(row.avatar)}" alt="">`;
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
  img.onload=()=>{try{const z=128,side=Math.min(img.width||z,img.height||z),c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d');x.fillStyle='#141824';x.fillRect(0,0,z,z);x.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,z,z);cb(c.toDataURL('image/jpeg',.82))}catch(e){cb('')}};
  img.onerror=()=>cb(''); img.src=src;
}

/* ================= SLOT ================= */
const clampBet=v=>clamp(Math.floor(Number(v)||0),100,MAX_BET);
const pickSymbol=(m,pt)=>{let r=Math.random()*pt.totalW;for(const [id,w] of m.symbols){r-=w;if(r<=0)return id}return m.symbols[0][0]};
function spinResult(m,pt){
  const a=pickSymbol(m,pt),b=pickSymbol(m,pt),c=pickSymbol(m,pt);
  let mult=0,kind='LOSS';
  if(a===b&&b===c){mult=pt.triple[a]||0;kind=a==='coin'?'JACKPOT':mult>=300?'EPIC WIN':mult>=100?'MEGA WIN':mult>=25?'BIG WIN':'WIN'}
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
  const inp=$(id); if(!inp) return 0;
  let bet=clampBet(inp.value); inp.value=bet;
  if(s.balance>=bet) return bet;
  const afford=Math.floor(s.balance/100)*100;
  if(afford>=100){bet=afford;inp.value=bet;toast('Ставка снижена до '+fmt(bet));return bet}
  if(Date.now()-lastBonusAt>60000){
    lastBonusAt=Date.now();     const bonus=addBal(5000);
    s.history.unshift({time:nowTime(),text:'Спасательный бонус',amount:bonus}); s.history=s.history.slice(0,30);
    toast('+'+fmt(bonus)+' — спасательный бонус'); save(); render(); return bet;
  }
  toast('Мало монет — забери бонус'); return 0;
}
let spinning=false;
function finishSpin(r,bet){
  for(let i=0;i<3;i++){const rl=$('r'+i); if(rl) rl.classList.remove('spinning')}
  const payout=capWin(bet*r.mult);
  if(payout>0){
    let raw=payout;
    if(r.kind==='JACKPOT'){raw+=s.jackpot;s.jackpot=JACKPOT_SEED;s.jackpotHits=(s.jackpotHits||0)+1}
    const total=addBal(capWin(raw));
    s.totalWon+=total; s.wins++; s.winStreak++; maxStreak();
    s.taskProgress.wins=(s.taskProgress.wins||0)+1;
    s.best=Math.max(s.best,total); s.lastWin=total; s.lastTier=r.kind;
    addXp(r.kind==='JACKPOT'?100:r.kind==='EPIC WIN'?50:r.kind==='MEGA WIN'?25:r.kind==='BIG WIN'?12:5);
    s.history.unshift({time:nowTime(),text:tierText(r.kind),amount:total}); s.history=s.history.slice(0,30);
    pushTop(total,r.arr,r.kind); pushBalance();
    const tierBigN=['BIG WIN','MEGA WIN','EPIC WIN','JACKPOT'].includes(r.kind);
    if(tierBigN) notify(tierText(r.kind)+' · +'+fmt(total),'coin');
    $('status').innerHTML=tierText(r.kind)+' · +'+fmt(total)+COIN;
    const tierBig=['BIG WIN','MEGA WIN','EPIC WIN','JACKPOT'].includes(r.kind);
    if(s.settings.notifications) stageWin(r.kind,total,r.arr[0]);
    if(tierBig){ play(r.kind==='JACKPOT'?'jackpot':r.kind==='MEGA WIN'?'mega':'big'); vibrate([20,30,20]); }
    else { play('win'); vibrate(12); }
  } else {
    s.winStreak=0; s.lastTier='LOSS';
    $('status').textContent='Мимо · попробуй ещё раз';
    s.history.unshift({time:nowTime(),text:'Мимо',amount:-bet}); s.history=s.history.slice(0,30);
    pushBalance(); addXp(1);     play('lose');
  }
  save(); render();
  spinning=false; $('spinBtn').disabled=false;
}
function spin(){
  if(spinning) return;
  const bet=ensureBet('bet'); if(!bet||s.balance<bet) return;
  spinning=true; $('spinBtn').disabled=true;
  for(let i=0;i<3;i++){const rl=$('r'+i); if(rl) rl.classList.add('spinning')}
  const m=MODES[s.mode], pt=PAYTABLE[s.mode], r=spinResult(m,pt);
  s.balance-=bet; s.totalBet+=bet; s.spins++; s.biggestBet=Math.max(s.biggestBet,bet);
  s.modePlays.slot++; s.modePlays[s.mode]++;
  s.jackpot=Math.min(JACKPOT_MAX,s.jackpot+Math.max(1,Math.floor(bet*.05)));
  s.taskProgress.spins++;
  play('spin'); save(); render();
  const stg=Math.max(100,Math.round(m.speed*.24));
  for(let i=0;i<3;i++){
    setTimeout(()=>{
      const ic=$('r'+i)?.querySelector('.reel-icon'); if(ic) ic.innerHTML=SYM[r.arr[i]].svg;
      play('tick');
      if(i===2) setTimeout(()=>finishSpin(r,bet),80);
    }, m.speed+i*stg);
  }
}

/* ================= BLACKJACK ================= */
const bj={player:[],dealer:[],deck:[],active:false,bet:0,busy:false,canDouble:false};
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
function bjControls(){
  if($('bjHit')) $('bjHit').disabled=!bj.active||bj.busy;
  if($('bjStand')) $('bjStand').disabled=!bj.active||bj.busy;
  if($('bjDouble')) $('bjDouble').disabled=!bj.active||bj.busy||!bj.canDouble;
}
function bjSettle(msg,mult){
  bj.active=false; bj.busy=false; bj.canDouble=false; bjControls();
  $('bjActions').style.display='none'; $('bjDeal').disabled=false; bjUI(true);
  if(mult>0){
    const p=addBal(capWin(bj.bet*mult));
    s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
    s.taskProgress.wins=(s.taskProgress.wins||0)+1;
    s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier=mult>=2.5?'BLACKJACK':'WIN';
    s.history.unshift({time:nowTime(),text:msg,amount:p}); pushBalance(); addXp(6);
    $('bjStatus').innerHTML=msg+' · +'+fmt(p)+COIN;
    showIsland(mult>=2.5?'BLACKJACK':'WIN',p,'diamond');
  } else if(msg==='Ничья'){
    addBal(bj.bet); s.history.unshift({time:nowTime(),text:'Блэкджек · Ничья',amount:0}); pushBalance();
    $('bjStatus').textContent='Ничья — ставка возвращена';
  } else {
    s.winStreak=0; s.history.unshift({time:nowTime(),text:msg,amount:-bj.bet}); pushBalance();
    $('bjStatus').textContent=msg+' · -'+fmt(bj.bet); play('lose');
  }
  s.history=s.history.slice(0,30); save(); render();
}
function bjDeal(){
  if(bj.active||bj.busy) return;
  const bet=ensureBet('bjBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.blackjack++;
  bj.bet=bet; bj.deck=newDeck(); bj.player=[bj.deck.pop(),bj.deck.pop()]; bj.dealer=[bj.deck.pop(),bj.deck.pop()];
  bj.active=true; bj.busy=true; bj.canDouble=true;
  $('bjDeal').disabled=true;
  $('bjStatus').textContent='Ход игрока'; bjUI(); save(); render();
  if(handTotal(bj.player)===21){
    $('bjActions').style.display='none'; bjControls();
    setTimeout(()=>bjSettle('БЛЭКДЖЕК 21!',2.5),350);
  } else {
    bj.busy=false; $('bjActions').style.display='grid'; bjControls(); play('tick');
  }
}
function bjHit(){
  if(!bj.active||bj.busy) return;
  bj.canDouble=false; bj.player.push(bj.deck.pop()); play('tick'); bjUI(); bjControls();
  if(handTotal(bj.player)>21){ bj.busy=true; bjControls(); setTimeout(()=>bjSettle('Перебор',0),340); }
}
function bjStand(force){
  if(!bj.active) return;
  if(bj.busy&&!force) return;
  bj.busy=true; bjControls();
  let p=handTotal(bj.player), d=handTotal(bj.dealer);
  while(d<17){bj.dealer.push(bj.deck.pop());d=handTotal(bj.dealer)}
  if(d>21||p>d) bjSettle('Победа!',2); else if(d>p) bjSettle('Дилер выиграл',0); else bjSettle('Ничья',0);
}
function bjDouble(){
  if(!bj.active||bj.busy||!bj.canDouble) return;
  if(s.balance<bj.bet) return toast('Недостаточно средств');
  bj.canDouble=false; bj.busy=true; bjControls();
  s.balance-=bj.bet; s.totalBet+=bj.bet; bj.bet*=2; s.biggestBet=Math.max(s.biggestBet,bj.bet); s.modePlays.blackjack++;
  bj.player.push(bj.deck.pop()); play('tick'); bjUI();
  if(handTotal(bj.player)>21) setTimeout(()=>bjSettle('Перебор',0),360); else setTimeout(()=>bjStand(true),380);
}

/* ================= ROULETTE ================= */
const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const WHEEL=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
let rlType='red', rlAngle=0, rlBallAngle=0, rlBusy=false;
function polar(cx,cy,r,a){const d=a*Math.PI/180;return [cx+r*Math.sin(d),cy-r*Math.cos(d)]}
function sector(cx,cy,r1,r2,a0,a1){
  const [x0,y0]=polar(cx,cy,r2,a0),[x1,y1]=polar(cx,cy,r2,a1),[x2,y2]=polar(cx,cy,r1,a1),[x3,y3]=polar(cx,cy,r1,a0);
  const L=(a1-a0)>180?1:0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r2} ${r2} 0 ${L} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r1} ${r1} 0 ${L} 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
}
function buildWheel(){
  const el=$('rlWheel'); if(!el) return;
  const step=360/37, rO=110, rI=62, c=120;
  let svg=`<svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="117" fill="#0e1115" stroke="#2f7ff7" stroke-width="3"/>`;
  WHEEL.forEach((n,i)=>{
    const a0=i*step, a1=(i+1)*step, mid=(a0+a1)/2;
    const fill=n===0?'#1f9d5f':(RED.has(n)?'#c92a3c':'#181a20');
    svg+=`<path d="${sector(c,c,rI,rO,a0,a1)}" fill="${fill}" stroke="#0a0e13" stroke-width="1.2"/>`;
    svg+=`<text x="${c}" y="${c-rO+16}" transform="rotate(${mid} ${c} ${c})" text-anchor="middle" font-size="10" font-weight="700" fill="#fff4d6" font-family="Manrope,sans-serif">${n}</text>`;
  });
  svg+=`<circle cx="120" cy="120" r="64" fill="#0e1115" stroke="#2f7ff7" stroke-width="3"/></svg>`;
  el.innerHTML=svg;
  el.style.transform=`rotate(${rlAngle}deg)`;
}
function renderRlHist(){
  const arr=s.rouletteHistory||[], w=$('rlHistory'); if(!w) return;
  w.innerHTML=arr.length?arr.map(n=>`<span class="h-dot ${n===0?'h-z':(RED.has(n)?'h-w':'h-k')}">${n}</span>`).join(''):'<span class="note">История чисел появится после спина</span>';
}
function rouletteSpin(){
  if(rlBusy) return;
  const bet=ensureBet('rlBet'); if(!bet||s.balance<bet) return;
  rlBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.roulette++;
  $('rlSpin').disabled=true;
  const n=Math.floor(Math.random()*37), idx=WHEEL.indexOf(n), step=360/37;
  rlAngle=(rlAngle%360+360)%360;
  const target=(360-((idx+.5)*step)%360)%360, cur=rlAngle;
  rlAngle+=360*5+((target-cur+360)%360);
  rlBallAngle-=360*7;
  $('rlWheel').style.transform=`rotate(${rlAngle}deg)`;
  $('rlBall').style.transform=`rotate(${rlBallAngle}deg)`;
  $('rlCenter').textContent='…';
  play('spin'); save(); render();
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
      const p=addBal(capWin(bet*mult));
      s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
      s.taskProgress.wins=(s.taskProgress.wins||0)+1;
      s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='ROULETTE WIN';
      s.history.unshift({time:nowTime(),text:'Рулетка ('+n+')',amount:p});
      $('rlStatus').innerHTML='Выпало '+n+' · +'+fmt(p)+COIN;
      play('win');
      if(s.settings.notifications) stageWin('ROULETTE WIN',p,'diamond');
    } else {
      s.winStreak=0; s.history.unshift({time:nowTime(),text:'Рулетка ('+n+')',amount:-bet});
      $('rlStatus').textContent='Выпало '+n+' · мимо'; play('lose');
    }
    s.history=s.history.slice(0,30); pushBalance(); addXp(3);
    rlBusy=false; $('rlSpin').disabled=false; save(); render();
  },2600);
}

/* ================= MINES ================= */
let mnActive=false, mnMines=3, mnBet=0, mnGrid=[], mnOpen=0;
const MN=25;
function mnMult(o){if(o<=0)return 1;let m=1;for(let i=0;i<o;i++){m*=(MN-i)/Math.max(1,MN-mnMines-i);m*=.97}return Math.max(1,Math.floor(m*100)/100)}
function buildMines(){
  $('mnGrid').innerHTML=Array.from({length:MN},(_,i)=>`<button class="mine" data-i="${i}" type="button"></button>`).join('');
}
function mnLabel(){
  const m=mnMult(mnOpen); if($('mnMult')) $('mnMult').textContent='МНОЖИТЕЛЬ ×'+m.toFixed(2);
  if($('mnCash')){
    const can=mnActive&&mnOpen>0;
    $('mnCash').disabled=!can;
    $('mnCash').textContent='ЗАБРАТЬ '+fmt(can?Math.floor(mnBet*m):0);
  }
}
function mnStart(){
  if(mnActive) return;
  const bet=ensureBet('mnBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.mines++;
  mnBet=bet; mnActive=true; mnOpen=0; mnGrid=Array(MN).fill(false);
  let placed=0; while(placed<mnMines){const i=Math.floor(Math.random()*MN);if(!mnGrid[i]){mnGrid[i]=true;placed++}}
  buildMines(); $('mnStart').disabled=true; $('mnMinesBtn').disabled=true;
  $('mnStatus').textContent='Открывай клетки и увеличивай множитель'; mnLabel(); save(); render();
}
function mnPick(i,cell){
  if(!mnActive||!cell||cell.classList.contains('opened')) return;
  cell.classList.add('opened');
  if(mnGrid[i]){
    cell.classList.add('bomb'); cell.textContent='✕'; mnActive=false;
    $('mnStart').disabled=false; $('mnMinesBtn').disabled=false;
    $('mnStatus').textContent='Мина! Ставка сгорела'; s.winStreak=0;
    s.history.unshift({time:nowTime(),text:'Мины · взрыв',amount:-mnBet}); s.history=s.history.slice(0,30); pushBalance();
    play('lose'); vibrate([30,30,30]);
    document.querySelectorAll('.mine').forEach((c,j)=>{if(mnGrid[j]){c.classList.add('opened','bomb');c.textContent='✕'}else c.classList.add('opened')});
    mnOpen=0; mnLabel();
    save(); render(); return;
  }
  cell.classList.add('gem'); cell.textContent='◆'; mnOpen++; play('tick'); mnLabel();
  if(mnOpen>=MN-mnMines) mnCashout();
}
function mnCashout(){
  if(!mnActive||mnOpen<=0) return;
  const m=mnMult(mnOpen), p=addBal(capWin(mnBet*m)); mnActive=false;
  s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
  s.taskProgress.wins=(s.taskProgress.wins||0)+1;
  s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='MINES WIN';
  s.history.unshift({time:nowTime(),text:'Мины ×'+m.toFixed(2),amount:p}); s.history=s.history.slice(0,30);
  pushBalance(); addXp(5);
  $('mnStart').disabled=false; $('mnMinesBtn').disabled=false;
  $('mnStatus').innerHTML='Забрано '+fmt(p)+COIN+' · ×'+m.toFixed(2);
  document.querySelectorAll('.mine').forEach((c,j)=>{if(mnGrid[j]){c.classList.add('opened','bomb');c.textContent='✕'}else if(!c.textContent)c.classList.add('opened')});
  mnOpen=0; mnLabel();
  if(s.settings.notifications) stageWin('MINES WIN',p,'diamond');
  play('win'); save(); render();
}

/* ================= CRASH ================= */
let crashT=null, crashR=null;
const crashPoint=()=>Math.max(1.01,Math.min(100,Math.floor((.97/(1-Math.random()))*100)/100));
function renderCrash(){
  const on=!!crashR;
  if($('crashStart')) $('crashStart').disabled=on;
  if($('crashCashout')) $('crashCashout').disabled=!on||crashR.mult<=1;
  if($('crashBet')) $('crashBet').disabled=on;
  if($('crashBal')) $('crashBal').innerHTML=fmt(s.balance)+COIN;
  if($('crashCashout')) $('crashCashout').textContent=on&&crashR.mult>1?'ЗАБРАТЬ '+fmt(Math.floor(crashR.bet*crashR.mult)):'ЗАБРАТЬ 0';
}
function startCrash(){
  if(crashR) return;
  const bet=ensureBet('crashBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.crash++;
  s.jackpot=Math.min(JACKPOT_MAX,s.jackpot+Math.max(1,Math.floor(bet*.05)));
  crashR={bet,point:crashPoint(),mult:1,start:performance.now()};
  const cm=$('crashMult'), cs=$('crashStatus'), cw=$('crashWin'), cb=$('crashCashout');
  cm.classList.remove('crashed'); cm.textContent='1.00×';
  cs.textContent='Раунд идёт — забери вовремя'; cw.innerHTML=fmt(bet)+COIN;
  save(); renderCrash(); render();
  crashT=setInterval(()=>{
    if(!crashR) return;
    crashR.mult=Math.max(1,Math.floor(Math.pow(Math.E,(performance.now()-crashR.start)/1000*.23)*100)/100);
    if(crashR.mult>=crashR.point){
      const p=crashR.point, lost=crashR.bet;
      clearInterval(crashT); crashT=null; crashR=null;
      cm.textContent=p.toFixed(2)+'×'; cm.classList.add('crashed');
      cw.innerHTML='0'+COIN; cs.textContent='ОБВАЛ на '+p.toFixed(2)+'×';
      s.winStreak=0; s.history.unshift({time:nowTime(),text:'Обвал · '+p.toFixed(2)+'×',amount:-lost});
      s.history=s.history.slice(0,30); pushBalance(); play('lose'); vibrate([30,30,30]);
      save(); renderCrash(); render(); return;
    }
    cm.textContent=crashR.mult.toFixed(2)+'×';
    cw.innerHTML=fmt(Math.floor(crashR.bet*crashR.mult))+COIN;
    if(crashR.mult>1){ cb.disabled=false; cb.textContent='ЗАБРАТЬ '+fmt(Math.floor(crashR.bet*crashR.mult)); }
  },60);
}
function cashCrash(){
  if(!crashR||crashR.mult<=1) return;
  const r=crashR; clearInterval(crashT); crashT=null; crashR=null;
  const p=addBal(capWin(r.bet*r.mult));
  s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
  s.taskProgress.wins=(s.taskProgress.wins||0)+1;
  s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='CRASH WIN'; addXp(5);
  s.history.unshift({time:nowTime(),text:'Обвал · '+r.mult.toFixed(2)+'×',amount:p}); s.history=s.history.slice(0,30);
  pushBalance(); save();
  $('crashStatus').textContent='Забрано '+fmt(p)+' · '+r.mult.toFixed(2)+'×';
  $('crashMult').textContent=r.mult.toFixed(2)+'×'; $('crashWin').innerHTML=fmt(p)+COIN;
  play(p>=r.bet*5?'big':'win'); vibrate(15);
  if(s.settings.notifications) stageWin('CRASH WIN',p,'bolt');
  renderCrash(); render();
}

/* ================= DICE ================= */
let diceType='high', diceBusy=false;
function rollDice(){
  if(diceBusy) return;
  const bet=ensureBet('diceBet'); if(!bet||s.balance<bet) return;
  diceBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.dice++;
  $('diceRoll').disabled=true;
  play('spin'); save(); render();
  const diceStage=document.querySelector('.dice-stage'); if(diceStage) diceStage.classList.add('rolling');
  let n=0;
  const iv=setInterval(()=>{
    $('die1').textContent=1+Math.floor(Math.random()*6); $('die2').textContent=1+Math.floor(Math.random()*6);
    if(++n>7){
      clearInterval(iv);
      const a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6), sum=a+b;
      $('die1').textContent=a; $('die2').textContent=b;
      const diceStage=document.querySelector('.dice-stage'); if(diceStage) diceStage.classList.remove('rolling');
      let win=false, mult=2;
      if(diceType==='high'&&sum>7) win=true;
      if(diceType==='low'&&sum<7) win=true;
      if(diceType==='seven'&&sum===7){win=true;mult=5}
      if(diceType==='even'&&sum%2===0) win=true;
      if(win){
        const p=addBal(capWin(bet*mult));
        s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
        s.taskProgress.wins=(s.taskProgress.wins||0)+1;
        s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='DICE WIN';
        s.history.unshift({time:nowTime(),text:'Кости ('+a+'+'+b+'='+sum+')',amount:p});
        $('diceStatus').innerHTML='Выпало '+a+'+'+b+'='+sum+' · +'+fmt(p)+COIN;
        play('win');
        if(p>=bet*5) notify('кости · крупный выигрыш +'+fmt(p),'coin');
        if(s.settings.notifications) stageWin('DICE WIN',p,'star');
      } else {
        s.winStreak=0; s.history.unshift({time:nowTime(),text:'Кости ('+a+'+'+b+'='+sum+')',amount:-bet});
        $('diceStatus').textContent='Выпало '+a+'+'+b+'='+sum+' · мимо'; play('lose');
      }
      s.history=s.history.slice(0,30); pushBalance(); addXp(3);
      diceBusy=false; $('diceRoll').disabled=false; save(); render();
    }
  },60);
}

/* ================= КОЛЕСО ================= */
let whBusy=false, whRot=0;
const WHEEL_SECTORS=[0,1.5,0,2,0,10,0,1.2,0,3,0,0.5];
let whBuilt=false, lkBuilt=false;
function buildWheelGame(){
  const disc=$('whDisc'); if(!disc || whBuilt) return; whBuilt=true;
  const n=WHEEL_SECTORS.length, seg=360/n;
  const colors=WHEEL_SECTORS.map(v=>v>=10?'#c68d26':v>=3?'#2f7ff7':v>=2?'#1f8a5c':v>=1?'#2a4f8f':v>0?'#3a4a63':'#1b2431');
  disc.style.background='conic-gradient(from '+(-seg/2)+'deg,'+colors.map((c,i)=>c+' '+(i*seg)+'deg '+((i+1)*seg)+'deg').join(',')+')';
  disc.innerHTML=WHEEL_SECTORS.map((v,i)=>{const a=i*seg;return '<span class="wh-lbl" style="transform:rotate('+a+'deg) translateY(calc(-1 * (var(--wh) / 2 - 36px))) rotate('+(-a)+'deg)">'+(v?v:'0')+'</span>'}).join('');
}
function wheelSpin(){
  if(whBusy) return;
  const bet=ensureBet('wheelBet'); if(!bet||s.balance<bet) return;
  whBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.wheel=(s.modePlays.wheel||0)+1;
  $('wheelSpin').disabled=true; $('whHub').textContent='…'; $('wheelStatus').textContent='колесо крутится…';
  play('spin'); save(); render();
  const n=WHEEL_SECTORS.length, seg=360/n, idx=Math.floor(Math.random()*n);
  whRot=whRot+360*5+((((-idx*seg-whRot)%360)+360)%360);
  $('whDisc').style.transform='rotate('+whRot+'deg)';
  setTimeout(()=>{
    const mult=WHEEL_SECTORS[idx];
    if(mult>0){
      const p=addBal(capWin(Math.floor(bet*mult)));
      s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
      s.taskProgress.wins=(s.taskProgress.wins||0)+1;
      s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='WHEEL WIN';
      s.history.unshift({time:nowTime(),text:'Колесо ×'+mult,amount:p});
      $('whHub').textContent='×'+mult;
      $('wheelStatus').innerHTML='Сектор ×'+mult+' · +'+fmt(p)+COIN;
      play(mult>=5?'big':'win');
      if(s.settings.notifications) stageWin('WHEEL WIN',p,'star');
    } else {
      s.winStreak=0; s.history.unshift({time:nowTime(),text:'Колесо · мимо',amount:-bet});
      $('whHub').textContent='0'; $('wheelStatus').textContent='Сектор 0 · ставка сгорела'; play('lose');
    }
    s.history=s.history.slice(0,30); pushBalance(); addXp(3);
    whBusy=false; $('wheelSpin').disabled=false; save(); render();
  },3300);
}

/* ================= ХАЙ-ЛОУ ================= */
let hlActive=false, hlBet=0, hlMult=1, hlStreak=0, hlCard=7;
const HL_RANKS={11:'J',12:'Q',13:'K',14:'A'};
const hlLabel=v=>HL_RANKS[v]||String(v);
function hlPaint(card,suit){
  const el=$('hlCard'); if(!el) return;
  el.innerHTML='<b>'+hlLabel(card)+'</b><i>'+suit+'</i>';
  el.style.color=(suit==='♥'||suit==='♦')?'#c92a3c':'#16181d';
}
function hlUI(){
  const on=hlActive;
  if($('hlStart')) $('hlStart').disabled=on;
  if($('hlHi')) $('hlHi').disabled=!on;
  if($('hlLo')) $('hlLo').disabled=!on;
  if($('hlBet')) $('hlBet').disabled=on;
  if($('hlMultBadge')) $('hlMultBadge').textContent='×'+hlMult.toFixed(2);
  if($('hlCash')){ const can=on&&hlStreak>0; $('hlCash').disabled=!can; $('hlCash').textContent='ЗАБРАТЬ '+fmt(can?Math.floor(hlBet*hlMult):0); }
  if($('hlInfo')) $('hlInfo').textContent=on?(hlStreak?('серия '+hlStreak+' · множитель ×'+hlMult.toFixed(2)):'угадай: больше или меньше?'):'сделай ставку и начни раунд';
}
function hlStart(){
  if(hlActive) return;
  const bet=ensureBet('hlBet'); if(!bet||s.balance<bet) return;
  s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.hilo=(s.modePlays.hilo||0)+1;
  hlActive=true; hlBet=bet; hlMult=1; hlStreak=0;
  hlCard=2+Math.floor(Math.random()*12);
  hlPaint(hlCard,Math.random()<.5?'♥':'♠');
  $('hlStatus').textContent='Угадай: следующая карта больше или меньше?';
  play('tick'); save(); render(); hlUI();
}
function hlGuess(dir){
  if(!hlActive) return;
  const next=2+Math.floor(Math.random()*13), suit=['♠','♥','♦','♣'][Math.floor(Math.random()*4)];
  const ok=dir==='hi'?next>hlCard:next<hlCard;
  hlPaint(next,suit);
  if(ok){
    hlStreak++; hlMult=Math.round(hlMult*1.85*100)/100;
    $('hlStatus').innerHTML='Верно! Следующая карта '+hlLabel(next)+' · серия '+hlStreak+' · ×'+hlMult.toFixed(2);
    play('tick');
  } else {
    s.winStreak=0;
    s.history.unshift({time:nowTime(),text:'Хай-лоу · '+hlLabel(next),amount:-hlBet}); s.history=s.history.slice(0,30);
    pushBalance(); $('hlStatus').textContent='Не угадал — ставка сгорела'; play('lose'); vibrate(20);
    hlActive=false; hlStreak=0; hlMult=1; addXp(2); save(); render();
  }
  hlCard=next; hlUI();
}
function hlCash(){
  if(!hlActive||hlStreak<=0) return;
  const p=addBal(capWin(Math.floor(hlBet*hlMult)));
  s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
  s.taskProgress.wins=(s.taskProgress.wins||0)+1;
  s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='HILO WIN';
  s.history.unshift({time:nowTime(),text:'Хай-лоу ×'+hlMult.toFixed(2),amount:p}); s.history=s.history.slice(0,30);
  pushBalance(); addXp(5);
  $('hlStatus').innerHTML='Забрано '+fmt(p)+COIN+' · ×'+hlMult.toFixed(2);
  if(s.settings.notifications) stageWin('HILO WIN',p,'diamond');
  play('win'); hlActive=false; hlStreak=0; hlMult=1; save(); render(); hlUI();
}

/* ================= МОНЕТКА ================= */
let cnBusy=false, cnSide='heads';
function coinFlip(){
  if(cnBusy) return;
  const bet=ensureBet('coinBet'); if(!bet||s.balance<bet) return;
  cnBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.coins=(s.modePlays.coins||0)+1;
  $('coinFlipBtn').disabled=true; $('coinStatus').textContent='монетка в воздухе…';
  const coin=$('cnCoin'); coin.classList.remove('flip'); void coin.offsetWidth; coin.classList.add('flip');
  const res=Math.random()<.5?'heads':'tails';
  let ticks=0; const iv=setInterval(()=>{ $('cnFace').textContent=(ticks++%2)?'р':'о'; },110);
  play('spin'); save(); render();
  setTimeout(()=>{
    clearInterval(iv);
    coin.classList.remove('flip'); $('cnFace').textContent=res==='heads'?'о':'р';
    if(res===cnSide){
      const p=addBal(capWin(Math.floor(bet*1.95)));
      s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
      s.taskProgress.wins=(s.taskProgress.wins||0)+1;
      s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='COIN WIN';
      s.history.unshift({time:nowTime(),text:'Монетка ('+(res==='heads'?'орёл':'решка')+')',amount:p});
      $('coinStatus').innerHTML='Выпало '+(res==='heads'?'орёл':'решка')+' · +'+fmt(p)+COIN;
      play('win'); if(s.settings.notifications) stageWin('COIN WIN',p,'coin');
    } else {
      s.winStreak=0; s.history.unshift({time:nowTime(),text:'Монетка ('+(res==='heads'?'орёл':'решка')+')',amount:-bet});
      $('coinStatus').textContent='Выпало '+(res==='heads'?'орёл':'решка')+' · мимо'; play('lose');
    }
    s.history=s.history.slice(0,30); pushBalance(); addXp(3);
    cnBusy=false; $('coinFlipBtn').disabled=false; save(); render();
  },1500);
}

/* ================= СЧАСТЛИВОЕ ЧИСЛО ================= */
let lkBusy=false, lkPick=7;
function buildLucky(){
  const g=$('lkGrid'); if(!g || lkBuilt) return; lkBuilt=true;
  g.innerHTML=Array.from({length:10},(_,i)=>'<button class="lk-cell'+(i+1===lkPick?' sel':'')+'" type="button" data-n="'+(i+1)+'">'+(i+1)+'</button>').join('');
}
function luckySpin(){
  if(lkBusy) return;
  const bet=ensureBet('lkBet'); if(!bet||s.balance<bet) return;
  lkBusy=true; s.balance-=bet; s.totalBet+=bet; s.biggestBet=Math.max(s.biggestBet,bet); s.modePlays.lucky=(s.modePlays.lucky||0)+1;
  $('lkSpin').disabled=true; $('lkStatus').textContent='число выпадает…'; play('spin'); save(); render();
  const cells=[...document.querySelectorAll('.lk-cell')];
  const res=1+Math.floor(Math.random()*10);
  let n=0;
  const iv=setInterval(()=>{
    cells.forEach(c=>c.classList.remove('hit'));
    cells[n%10].classList.add('hit');
    if(++n>14){
      clearInterval(iv);
      cells.forEach(c=>c.classList.remove('hit'));
      const hitEl=cells[res-1]; if(hitEl) hitEl.classList.add('hit');
      if(res===lkPick){
        const p=addBal(capWin(Math.floor(bet*9.5)));
        s.totalWon+=p; s.wins++; s.winStreak++; maxStreak();
        s.taskProgress.wins=(s.taskProgress.wins||0)+1;
        s.best=Math.max(s.best,p); s.lastWin=p; s.lastTier='LUCKY WIN';
        s.history.unshift({time:nowTime(),text:'Число ('+res+')',amount:p});
        $('lkStatus').innerHTML='Выпало '+res+' · +'+fmt(p)+COIN;
        play('big'); if(s.settings.notifications) stageWin('LUCKY WIN',p,'star');
      } else {
        s.winStreak=0; s.history.unshift({time:nowTime(),text:'Число ('+res+')',amount:-bet});
        $('lkStatus').textContent='Выпало '+res+' · мимо'; play('lose');
      }
      s.history=s.history.slice(0,30); pushBalance(); addXp(3);
      lkBusy=false; $('lkSpin').disabled=false; save(); render();
    }
  },90);
}

/* ================= BONUS / TASKS ================= */
const bonusReady=()=>{if(s.lastBonusClaim&&Date.now()-s.lastBonusClaim>2*86400000&&s.bonusStreak>0)s.bonusStreak=0;return Date.now()-s.lastBonusClaim>=86400000};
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
  s.bonusStreak=Math.min(30,s.bonusStreak+1); const n=addBal(bonusReward()); s.lastBonusClaim=Date.now(); s.bonusesClaimed++;
  s.history.unshift({time:nowTime(),text:'Бонус · серия '+s.bonusStreak,amount:n}); s.history=s.history.slice(0,30);
  notify('подарок дня получен · +'+fmt(n),'🎁');
  pushBalance(); save(); play('bonus'); vibrate(20); toast('Бонус +'+fmt(n)); render();
}
const taskTarget=()=>10+s.taskCycle*5;
const taskReward=()=>taskTarget()*300;
function renderTasks(){
  $('winterTasksWrap').innerHTML=WINTER_TASKS.map(t=>{
    const done=!!s.winterTasksDone[t.id]; let pr=0,pct=0,txt='';
    if(t.need&&t.key){pr=Math.min(t.need,Math.floor(getPath(s,t.key)));txt=' ('+fmt(pr)+'/'+fmt(t.need)+')';pct=Math.round(pr/t.need*100)}
    const can=done?false:(t.need?pr>=t.need:true);
    return `<div class="task"><div class="task-top"><span><span class="task-ico">${t.icon||'❄️'}</span>${t.title}${txt}</span><b>+${fmt(t.reward)}${COIN}</b></div>${t.need?`<div class="prog"><i style="width:${pct}%"></i></div>`:''}<div class="task-bottom"><span>${done?'✓ ВЫПОЛНЕНО':(can?'ГОТОВО К ПОЛУЧЕНИЮ':'НАГРАДА: '+fmt(t.reward))}</span><button class="px-btn sm" data-wk="${t.id}" ${done?'disabled':''}>${done?'ПОЛУЧЕНО':(can?'ЗАБРАТЬ':'В ПРОЦЕССЕ')}</button></div></div>`;
  }).join('');
  const t=taskTarget(), p=s.taskProgress;
  $('tasksWrap').innerHTML=TASK_TYPES.map(([k,n])=>{
    const v=Math.min(t,Number(p[k])||0), done=v>=t, pct=Math.round(v/t*100);
    return `<div class="task"><div class="task-top"><span>${n}</span><b>${fmt(v)} / ${fmt(t)}</b></div><div class="prog"><i style="width:${pct}%"></i></div><div class="task-bottom"><span>НАГРАДА: ${fmt(taskReward())} · ЦИКЛ ${s.taskCycle}</span><button class="px-btn sm" data-tk="${k}" ${done?'':'disabled'}>${done?'ЗАБРАТЬ':'В ПРОЦЕССЕ'}</button></div></div>`;
  }).join('');
}

/* ================= УВЕДОМЛЕНИЯ ================= */
function notify(text,ico='🔔'){
  s.notifs.unshift({text:String(text||''),ico,time:nowTime(),ts:Date.now(),read:false});
  s.notifs=s.notifs.slice(0,30);
  s.notifUnread=Math.min(30,(s.notifUnread||0)+1);
  renderNotifs();
}
function renderNotifs(){
  const list=$('notifList'), badge=$('hdrBellBadge');
  const unread=Math.max(0,Math.min(30,Math.floor(s.notifUnread||0)));
  if(badge){ badge.textContent=unread>9?'9+':String(unread); badge.classList.toggle('show',unread>0); }
  if(!list) return;
  list.innerHTML=s.notifs.length?s.notifs.map(n=>`<div class="notif-row${n.read?'':' unread'}"><span class="notif-ico">${n.ico==='coin'?COIN:esc(n.ico)}</span><span class="notif-text">${esc(n.text)}<small>${esc(n.time||'')}</small></span></div>`).join(''):'<div class="notif-empty">пока нет уведомлений</div>';
}
function closeNotifs(){
  const p=$('notifPanel'), b=$('hdrBell');
  if(p) p.classList.remove('open');
  if(b){ b.classList.remove('active'); b.setAttribute('aria-expanded','false'); }
}
function openNotifs(){
  const p=$('notifPanel'), b=$('hdrBell'); if(!p) return;
  s.notifs.forEach(n=>n.read=true);
  p.classList.add('open');
  if(b){ b.classList.add('active'); b.setAttribute('aria-expanded','true'); }
  flyFrom(p, lastHit || b);
  if(s.notifUnread){ s.notifUnread=0; save(); }
  renderNotifs();
}
function toggleNotifs(){ const p=$('notifPanel'); if(!p) return; if(p.classList.contains('open')) closeNotifs(); else openNotifs(); }

/* ================= WRAPPED ================= */
function renderWrapped(){
  const tg=totalGames(), wins=s.wins||0, losses=Math.max(0,tg-wins);
  const wr=tg?Math.min(100,Math.round(wins/tg*100)):0;
  const profit=s.totalWon-s.totalBet, roi=s.totalBet?Math.round(profit/s.totalBet*100):0;
  const avg=tg?Math.round(s.totalBet/tg):0;
  const days=Math.max(1,Math.ceil((Date.now()-s.joinedAt)/86400000));
  const entries=GAMES.map(g=>({name:g.name,id:g.id,c:s.modePlays[g.id]||0})).sort((a,b)=>b.c-a.c);
  const fav=entries[0]&&entries[0].c?entries[0]:{name:'БАРАБАНЫ',c:0,id:'slot'};
  const favPct=tg?Math.round(fav.c/tg*100):0;
  const modes=MODE_ORDER.map(id=>({name:MODES[id].name,c:s.modePlays[id]||0})).sort((a,b)=>b.c-a.c);
  const favMode=modes[0]&&modes[0].c?modes[0]:{name:MODES[s.mode].name,c:0};
  const streak=Math.max(s.maxWinStreak||0,s.winStreak||0);
  const arch=s.totalBet>=500000?'ХАЙРОЛЛЕР':wr>=45?'СНАЙПЕР СТОЛОВ':tg<15?'НОВИЧОК УДАЧИ':'ИСКАТЕЛЬ УДАЧИ';
  const archDesc=arch==='ХАЙРОЛЛЕР'?'Крупные ставки и любовь к джекпотам.':arch==='СНАЙПЕР СТОЛОВ'?'Точные заходы и холодный расчёт.':arch==='НОВИЧОК УДАЧИ'?'Только начало — впереди много иксов.':'Упорство ведёт к большим множителям.';
  const totalB=Math.max(1,entries.reduce((a,b)=>a+b.c,0));
  const top=s.topSpins||[];
  const topHtml=top.length?top.map((x,i)=>`<div class="strip" style="margin-top:8px"><div style="display:flex;align-items:center;gap:8px"><span class="h-dot h-w">${i+1}</span>${x.arr.map(id=>`<span class="reel-icon" style="width:22px;height:22px">${(SYM[id]||SYM.coin).svg}</span>`).join('')}</div><b>+${fmt(x.amount)}</b></div>`).join(''):'<div class="note" style="padding:6px 0">Лучшие спины появятся после выигрышей.</div>';
  $('wrappedContent').innerHTML=`
  <div class="wr-hero"><span class="wr-badge">ИТОГИ ГОДА</span><div class="wr-big">${fmt(tg)}</div><div style="font-family:var(--fm);font-size:14px">СПИНОВ И РАУНДОВ ЗА ВСЁ ВРЕМЯ</div><div class="note" style="margin-top:8px">ДНЕЙ В ИГРЕ: ${fmt(days)} · УРОВЕНЬ ${s.level} · ${playerTitle()}</div></div>
  <div class="wr-card wide" style="margin-bottom:12px"><div class="wr-lbl">ВИНРЕЙТ И АРХЕТИП</div><div class="wr-ring-wrap"><svg class="wr-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="none" stroke="#262d37" stroke-width="11"/><circle cx="60" cy="60" r="46" fill="none" stroke="#2f7ff7" stroke-width="11" stroke-linecap="round" stroke-dasharray="${Math.round(289*wr/100)} 290" transform="rotate(-90 60 60)"/><text x="60" y="67" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff" font-family="Manrope,sans-serif">${wr}%</text></svg><div style="flex:1;min-width:0"><div class="wr-lbl">ТВОЙ АРХЕТИП</div><div class="wr-val">${arch}</div><div class="note" style="font-size:15px;margin-top:4px">${archDesc}</div><div class="note" style="font-size:14px;margin-top:4px">ПОБЕД: ${fmt(wins)} · ПОРАЖЕНИЙ: ${fmt(losses)}</div></div></div></div>
  <div class="wr-grid">
    <div class="wr-card"><div class="wr-lbl">ПРОФИТ</div><div class="wr-val">${profit>=0?'+':''}${fmt(profit)}${COIN}</div><div class="wr-sub">ROI: ${roi>=0?'+':''}${roi}%</div></div>
    <div class="wr-card"><div class="wr-lbl">ЛУЧШИЙ ВЫИГРЫШ</div><div class="wr-val">${fmt(s.best)}${COIN}</div><div class="wr-sub">${s.lastTier?tierText(s.lastTier):'—'}</div></div>
    <div class="wr-card"><div class="wr-lbl">ЛЮБИМАЯ ИГРА</div><div class="wr-val">${fav.name}</div><div class="wr-sub">${fmt(fav.c)} · ${favPct}%</div></div>
    <div class="wr-card"><div class="wr-lbl">БАРАБАНЫ</div><div class="wr-val">${favMode.name}</div><div class="wr-sub">${fmt(favMode.c)} СПИНОВ</div></div>
    <div class="wr-card"><div class="wr-lbl">СРЕДНЯЯ СТАВКА</div><div class="wr-val">${fmt(avg)}${COIN}</div><div class="wr-sub">ЗА ИГРУ</div></div>
    <div class="wr-card"><div class="wr-lbl">МАКС. СТАВКА</div><div class="wr-val">${fmt(s.biggestBet)}${COIN}</div><div class="wr-sub">САМАЯ СМЕЛАЯ</div></div>
    <div class="wr-card"><div class="wr-lbl">МАКС. СТРИК</div><div class="wr-val">×${fmt(streak)}</div><div class="wr-sub">ПОБЕД ПОДРЯД</div></div>
    <div class="wr-card"><div class="wr-lbl">ДЖЕКПОТОВ</div><div class="wr-val">${fmt(s.jackpotHits)}</div><div class="wr-sub">3 МОНЕТЫ ПОДРЯД</div></div>
    <div class="wr-card"><div class="wr-lbl">БОНУСОВ</div><div class="wr-val">${fmt(s.bonusesClaimed)}</div><div class="wr-sub">ЕЖЕДНЕВНЫЕ</div></div>
    <div class="wr-card"><div class="wr-lbl">ЗАДАНИЙ</div><div class="wr-val">${fmt(s.tasksDone)}</div><div class="wr-sub">ВЫПОЛНЕНО</div></div>
    <div class="wr-card"><div class="wr-lbl">ПОСТАВЛЕНО</div><div class="wr-val">${fmt(s.totalBet)}${COIN}</div></div>
    <div class="wr-card"><div class="wr-lbl">ВЫИГРАНО</div><div class="wr-val">${fmt(s.totalWon)}${COIN}</div></div>
  </div>
  <div class="wr-card wide" style="margin-bottom:12px"><div class="wr-lbl">РАЗБИВКА ПО ИГРАМ</div><div class="wr-bars">${entries.map(g=>{const p=Math.round(g.c/totalB*100);return `<div><div class="wr-bar-top"><span>${g.name}</span><span>${fmt(g.c)} · ${p}%</span></div><div class="wr-track"><div class="wr-fill" style="width:${p}%"></div></div></div>`}).join('')}</div></div>
  <div class="wr-card wide" style="margin-bottom:12px"><div class="wr-lbl">ТОП-3 СПИНОВ</div>${topHtml}</div>`;
}

/* ================= STATS / CHARTS / PROFILE ================= */
let shownBal=s.balance, balRaf=0, balBumpT=0;
function animBal(target){
  if(shownBal===target) return;
  const pill=document.querySelector('.bal-pill');
  if(pill){ pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); clearTimeout(balBumpT); balBumpT=setTimeout(()=>pill.classList.remove('bump'),460); }
  const from=shownBal, delta=target-from, t0=performance.now();
  cancelAnimationFrame(balRaf);
  const f=now=>{
    const t=Math.min(1,(now-t0)/300), e=1-Math.pow(1-t,3);
    shownBal=from+delta*e;
    const el=$('mainBal'); if(el) el.innerHTML=fmt(shownBal)+COIN;
    if(t<1) balRaf=requestAnimationFrame(f);
  };
  balRaf=requestAnimationFrame(f);
}
function renderHistory(){
  const l=$('historyList'); if(!l) return;
  l.innerHTML=s.history.length?s.history.map(h=>{const pos=(h.amount||0)>=0;return `<div class="hist-row"><span><span class="hist-time">${h.time||''}</span>${h.text||''}</span><span class="${pos?'pos':'neg'}">${pos?'+':''}${fmt(h.amount)}</span></div>`}).join(''):'<div class="hist-row"><span class="note">Пока пусто — сыграй раунд</span></div>';
}
function renderStats(){
  if(!$('stSpins')) return;
  const tg=totalGames(), profit=s.totalWon-s.totalBet;
  $('stSpins').textContent=fmt(tg); $('stWins').textContent=fmt(s.wins);
  $('stStreak').textContent='×'+fmt(s.winStreak); $('stBest').textContent=fmt(s.best);
  $('stBet').textContent=fmt(s.totalBet); $('stWon').textContent=fmt(s.totalWon);
  const p=$('stProfit'); p.textContent=(profit>=0?'+':'')+fmt(profit);
  $('stLevel').textContent=s.level;
  $('xpFill').style.width=Math.min(100,Math.round(s.xp/xpNeed()*100))+'%';
  $('xpText').textContent=fmt(s.xp)+'/'+fmt(xpNeed());
}
function renderProfile(){
  if(!$('profName')) return;
  $('profName').textContent=s.name; $('profTitle').textContent=playerTitle();
  $('profLevel').textContent=s.level; $('profXp').textContent=fmt(s.xp)+'/'+fmt(xpNeed());
  $('profXpFill').style.width=Math.min(100,Math.round(s.xp/xpNeed()*100))+'%';
  const ni=$('nickInput'); if(ni&&document.activeElement!==ni) ni.value=s.name;
  if($('swSound')) $('swSound').checked=s.settings.sound;
  if($('swNotify')) $('swNotify').checked=s.settings.notifications;
  if($('volSlider')) $('volSlider').value=Math.round(s.settings.volume*100);
  if($('volLabel')) $('volLabel').textContent=Math.round(s.settings.volume*100)+'%';
}
function drawCharts(){
  const pie=$('pieChart'), line=$('lineChart');
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(pie){
    const w=112, h=112, r=w/2-7;
    if(pie.width!==Math.round(w*dpr)||pie.height!==Math.round(h*dpr)){pie.width=Math.round(w*dpr);pie.height=Math.round(h*dpr)}
    const c=pie.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,w,h);
    let wins=0, losses=0;
    s.history.forEach(x=>{if(x.amount>0)wins++;else if(x.amount<0)losses++});
    const total=wins+losses, cx=w/2, cy=h/2;
    if(!total){
      c.beginPath();c.arc(cx,cy,r,0,6.283);c.strokeStyle='#262d37';c.lineWidth=6;c.stroke();
      c.fillStyle='#7d8894';c.font='700 11px Manrope,sans-serif';c.textAlign='center';c.fillText('нет данных',cx,cy+4);
    } else {
      const wa=wins/total*6.283;
      c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+wa);c.closePath();c.fillStyle='#2fbf8a';c.fill();
      c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,-Math.PI/2+wa,-Math.PI/2+6.283);c.closePath();c.fillStyle='#ff5f6d';c.fill();
      c.beginPath();c.arc(cx,cy,r*.55,0,6.283);c.fillStyle='#181d24';c.fill();
      c.fillStyle='#ffffff';c.font='800 20px Manrope,sans-serif';c.textAlign='center';c.fillText(Math.round(wins/total*100)+'%',cx,cy+2);
      c.fillStyle='#7d8894';c.font='700 10px Manrope,sans-serif';c.fillText('побед',cx,cy+16);
    }
  }
  if(line){
    const w=Math.max(260,Math.min(900,Math.round(line.clientWidth||360))), h=112;
    if(line.width!==Math.round(w*dpr)||line.height!==Math.round(h*dpr)){line.width=Math.round(w*dpr);line.height=Math.round(h*dpr)}
    const c=line.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,w,h);
    const arr=s.balanceHistory||[];
    if(arr.length<2){
      c.fillStyle='#7d8894';c.font='700 12px Manrope,sans-serif';c.textAlign='center';c.fillText('сделай пару ставок',w/2,h/2+4);
    } else {
      const min=Math.min(...arr), max=Math.max(...arr), range=Math.max(1,max-min), pad=8;
      c.beginPath();
      arr.forEach((v,i)=>{const x=pad+(w-pad*2)*(i/(arr.length-1)), y=h-pad-(v-min)/range*(h-pad*2);i?c.lineTo(x,y):c.moveTo(x,y)});
      c.strokeStyle='#2f7ff7'; c.lineWidth=2.5; c.lineJoin='round'; c.lineCap='round'; c.stroke();
      const lx=w-pad, ly=h-pad-(arr[arr.length-1]-min)/range*(h-pad*2);
      c.beginPath(); c.arc(lx,ly,4,0,6.283); c.fillStyle='#8ab6ff'; c.fill();
    }
  }
}

/* ================= LEADERBOARD UI ================= */
function renderTop(){
  const rows=(lb.rows||[]).slice().sort((a,b)=>num(b.balance)-num(a.balance));
  const pod=$('podium'), list=$('lbList');
  if(!rows.length){
    if(pod) pod.innerHTML='';
    if(list) list.innerHTML='<div class="lb-empty">Пока нет игроков в рейтинге.<br>Сыграй раунд — и ты появишься здесь.</div>';
    return;
  }
  const top3=rows.slice(0,3);
  const order=[top3[1],top3[0],top3[2]];
  pod.innerHTML=order.map(r=>{
    if(!r) return '<div></div>';
    const place=r===top3[0]?1:(r===top3[1]?2:3);
    const me=r.device_id===deviceId;
    return `<div class="pod pod-${place}${me?' me':''}">
      <div class="pod-rank">0${place}</div>
      <div class="pod-ava">${avatarFor(r)}</div>
      <div class="pod-name">${esc(r.name||'Player')}</div>
      <div class="pod-bal">${fmt(r.balance)}${COIN}</div>
      <div class="pod-lvl">LV ${num(r.level,1)}</div>
    </div>`;
  }).join('');
  list.innerHTML=rows.slice(3).map((r,i)=>{
    const place=i+4, me=r.device_id===deviceId;
    return `<div class="lb-row${me?' me':''}">
      <span class="lb-rank">${String(place).padStart(2,'0')}</span>
      <span class="lb-ava">${avatarFor(r)}</span>
      <span class="lb-name">${esc(r.name||'Player')}${me?' <em>ТЫ</em>':''}<small>LV ${num(r.level,1)} · ${fmt(r.games||0)} ИГР</small></span>
      <span class="lb-bal">${fmt(r.balance)}${COIN}</span>
    </div>`;
  }).join('');
  if(!rows.some(r=>r.device_id===deviceId)){
    list.innerHTML+=`<div class="lb-row me">
      <span class="lb-rank">—</span>
      <span class="lb-ava">${avatarHtml()}</span>
      <span class="lb-name">${esc(s.name||'Player')} <em>ТЫ</em><small>LV ${s.level} · ${fmt(totalGames())} ИГР</small></span>
      <span class="lb-bal">${fmt(s.balance)}${COIN}</span>
    </div>`;
  }
}

/* ================= GAMES GRID & STAGE ================= */
const GAME_TAG={slot:'TOP',blackjack:'LIVE',roulette:'LIVE',mines:'×100',crash:'HOT',dice:'NEW',wheel:'×10',hilo:'NEW',coins:'×2',lucky:'×9' };
const GAME_CAT={slot:'slots',blackjack:'live',roulette:'live',mines:'instant',crash:'crash',dice:'instant',wheel:'instant',hilo:'instant',coins:'instant',lucky:'instant'};
const GAME_ONLINE={slot:429,blackjack:312,roulette:198,mines:516,crash:642,dice:287,wheel:371,hilo:244,coins:533,lucky:408};
let activeCat='all', searchQ='';
function setCat(cat){
  activeCat=cat||'all';
  document.querySelectorAll('.cat-chip,.side-cat').forEach(c=>c.classList.toggle('active',(c.dataset.cat||'all')===activeCat));
  buildGamesGrid();
}
function buildGamesGrid(){
  const q=searchQ; let shown=0;
  const html=GAMES.map(g=>{
    const hide=(activeCat!=='all'&&GAME_CAT[g.id]!==activeCat)||(q&&!((g.name+' '+g.desc+' '+GAME_NAMES[g.id]).toLowerCase().includes(q)));
    if(!hide) shown++;
    return `<button class="game-card g-${g.id}${s.activeGame===g.id?' active':''}${hide?' cat-hide':''}" data-game="${g.id}" data-cat="${GAME_CAT[g.id]}" aria-label="${g.name}">
    <span class="gc-art"><span class="gc-badge">${GAME_TAG[g.id]||'NEW'}</span><span class="gc-ico">${g.icon}</span><span class="gc-name">${g.name}</span><span class="gc-orig">казино дроп originals</span><span class="gc-play">играть ▶</span></span>
    <span class="gc-meta"><i class="gc-dot"></i><b>${fmt(GAME_ONLINE[g.id]||0)}</b> в игре</span>
  </button>`}).join('')+(shown?'':'<div class="games-empty">ничего не найдено — попробуй другое название</div>');
  const grid=$('gamesGrid'); if(grid) grid.innerHTML=html;
  const hg=$('homeGamesGrid'); if(hg) hg.innerHTML=html;
}
function applySearch(raw){
  const q=String(raw||'').trim().toLowerCase();
  searchQ=q;
  if(q){ if(currentPage!=='games') showPage('games'); showGamesList(); }
  buildGamesGrid();
}
function focusSearch(){
  const si=$('searchInput'); if(!si) return;
  if(currentPage!=='home'&&currentPage!=='games') showPage('home');
  window.scrollTo({top:0,left:0,behavior:'auto'});
  setTimeout(()=>{ try{ si.focus({preventScroll:true}); si.select(); }catch(e){ si.focus(); } },40);
}
function buildSubModes(){
  const w=$('subModes'); if(!w) return;
  w.innerHTML=MODE_ORDER.map(id=>`<button class="submode ${s.mode===id?'active':''}" data-sub="${id}">${MODES[id].icon}${MODES[id].name}</button>`).join('');
}
function applySlotUI(){
  const m=MODES[s.mode]||MODES.classic;
  if($('slotTitle')) $('slotTitle').textContent='Барабаны · '+m.name;
  if($('slotSub')) $('slotSub').textContent='×'+m.pair+' ПАРА · '+m.sub;
  if($('slotIco')) $('slotIco').innerHTML=m.icon;
}
function setSlotMode(id){
  if(!MODES[id]||spinning) return;
  s.mode=id; save();
  applySlotUI(); buildSubModes(); resetReels();
  if($('gameTitle')) $('gameTitle').textContent='БАРАБАНЫ · '+(MODES[id]?.name||'Classic');
  vibrate(8);
}
function openGame(id, showStage=true){
  const g=GAMES.find(x=>x.id===id)||GAMES[0];
  s.activeGame=g.id; save();
  document.querySelectorAll('.gslide').forEach(sl=>sl.classList.toggle('active',sl.dataset.game===g.id));
  document.querySelectorAll('.game-card').forEach(c=>c.classList.toggle('active',c.dataset.game===g.id));
  const title=g.id==='slot'?('БАРАБАНЫ · '+(MODES[s.mode]?.name||'Classic')):g.name;
  if($('gameTitle')) $('gameTitle').textContent=title;
  if(g.id==='slot'){buildSubModes();applySlotUI();resetReels()}
  else if(g.id==='roulette'){buildWheel();renderRlHist()}
  else if(g.id==='mines' && $('mnGrid') && !$('mnGrid').children.length) buildMines();
  else if(g.id==='wheel') buildWheelGame();
  else if(g.id==='hilo') hlUI();
  else if(g.id==='lucky') buildLucky();
  if($('gamesList')) $('gamesList').classList.toggle('hidden',showStage);
  const stage=$('gameStage'); if(stage) stage.classList.toggle('open',showStage);
  if(showStage){ window.scrollTo({top:0,left:0,behavior:'auto'}); flyFrom(stage, lastHit || document.querySelector('.game-card.active')); }
}
function showGamesList(){
  if($('gamesList')) $('gamesList').classList.remove('hidden');
  const stage=$('gameStage'); if(stage) stage.classList.remove('open');
  window.scrollTo({top:0,left:0,behavior:'auto'});
}

/* ================= PAGES (ВКЛАДКИ) ================= */
const PAGES=['home','games','stats','leaderboard','rewards','profile','docs'];
let currentPage='';
let lastClick={x:window.innerWidth/2,y:window.innerHeight/2};
let lastHit=null;
document.addEventListener('click',e=>{
  lastClick={x:e.clientX||window.innerWidth/2,y:e.clientY||window.innerHeight/2};
  const t=e.target;
  lastHit=(t&&t.closest)?t.closest('button,a,.game-card,.promo-card,.rail-btn,.dock-btn,.side-link,.icon-btn'):null;
},true);
/* плавный вылет окна из точки клика */
function flyFrom(el, src){
  if(!el || !el.animate) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const t=el.getBoundingClientRect();
  if(!t.width || !t.height) return;
  const r=(src && src.getBoundingClientRect)?src.getBoundingClientRect():null;
  const px=(r && r.width)?r.left+r.width/2:lastClick.x;
  const py=(r && r.height)?r.top+r.height/2:lastClick.y;
  const ox=Math.min(Math.max(px-t.left,0),t.width);
  const oy=Math.min(Math.max(py-t.top,0),t.height);
  const dx=px-(t.left+ox), dy=py-(t.top+oy);
  let sc=.86;
  if(r && r.width && r.height){
    const ratio=Math.sqrt((r.width*r.height)/(t.width*t.height));
    sc=Math.max(.58,Math.min(.92,.5+ratio*.45));
  }
  el.style.transformOrigin=ox+'px '+oy+'px';
  const a=el.animate(
    [{transform:'translate('+dx+'px,'+dy+'px) scale('+sc+')',opacity:0},
     {transform:'translate(0px,0px) scale(1)',opacity:1}],
    {duration:460,easing:'cubic-bezier(.16,1,.3,1)'}
  );
  a.onfinish=()=>{ el.style.transformOrigin=''; };
}
let pageBooted=false;
function openDrawer(){
  const d=$('sideDrawer'), v=$('drawerVeil'), b=$('dockMore');
  if(!d) return;
  d.classList.add('open'); if(v) v.classList.add('open');
  if(b){ b.classList.add('open'); b.setAttribute('aria-expanded','true'); }
  flyFrom(d, lastHit || b || document.getElementById('railMenu'));
}
function closeDrawer(){
  const d=$('sideDrawer'), v=$('drawerVeil'), b=$('dockMore');
  if(d) d.classList.remove('open'); if(v) v.classList.remove('open');
  if(b){ b.classList.remove('open'); b.setAttribute('aria-expanded','false'); }
}
function toggleDrawer(){
  const d=$('sideDrawer'); if(!d) return;
  if(d.classList.contains('open')) closeDrawer(); else openDrawer();
}
/* плавный индикатор активной вкладки в шапке + анимация иконок */
let popT;
function moveNavInd(){
  const nav=document.querySelector('.top-nav'); if(!nav) return;
  const ind=nav.querySelector('.nav-ind'); if(!ind) return;
  const a=nav.querySelector('a.active');
  if(!a||!a.offsetParent){ ind.classList.remove('on'); return; }
  const nr=nav.getBoundingClientRect(), ar=a.getBoundingClientRect();
  if(!nr.width||!ar.width) return;
  const w=Math.max(14,Math.round(ar.width-20));
  ind.style.width=w+'px';
  ind.style.transform='translateX('+Math.round(ar.left-nr.left+(ar.width-w)/2)+'px)';
  ind.classList.add('on');
}
function popNav(page){
  document.querySelectorAll('.rail-btn[data-page],.dock-btn,.side-link[data-page]').forEach(el=>{
    el.classList.remove('pop');
    const hit=el.dataset.page===page||(el.id==='dockMore'&&!['home','games','rewards','leaderboard','wrapped'].includes(page));
    if(hit){ void el.offsetWidth; el.classList.add('pop'); }
  });
  clearTimeout(popT);
  popT=setTimeout(()=>{ document.querySelectorAll('.pop').forEach(el=>el.classList.remove('pop')); },700);
}
function showPage(id, opts={}){
  if(!PAGES.includes(id)) id='home';
  currentPage=id;
  const pageEl=document.querySelector('.page[data-page="'+id+'"]');
  closeDrawer();
  closeNotifs();
  if($('dockMore')) $('dockMore').classList.toggle('more-active', !['home','games','rewards','leaderboard','wrapped'].includes(id));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.dataset.page===id));
  document.querySelectorAll('a[data-page]').forEach(a=>a.classList.toggle('active',a.dataset.page===id));
  popNav(id); moveNavInd();
  if(opts.push!==false){
    const h='#'+id;
    if(location.hash!==h) history.pushState({page:id},'','#'+id);
  }
  window.scrollTo({top:0,left:0,behavior:'auto'});
  if(pageBooted && pageEl) flyFrom(pageEl, lastHit); pageBooted=true;
  if(id==='games'){ if($('gamesList')) $('gamesList').classList.remove('hidden'); const st=$('gameStage'); if(st) st.classList.remove('open'); }
  if(id==='leaderboard'){ renderTop(); fetchTop(false); }
  if(id==='stats'){ doRender(); drawCharts(); }
  if(id==='rewards'){ renderBonus(); renderTasks(); }
  if(id==='wrapped') renderWrapped();
  if(id==='profile'){ renderProfile(); renderAvatars(); }
}

/* ================= RENDER ================= */
let renderQueued=false, lastAva='';
function render(){
  if(renderQueued) return;
  renderQueued=true;
  requestAnimationFrame(()=>{ renderQueued=false; doRender(); });
}
function doRender(){
  if(!$('topBal')) return;
  const bal=fmt(s.balance);
  if($('topBal')) $('topBal').textContent=bal;
  if($('mainBal')) $('mainBal').innerHTML=bal+COIN;
  if(shownBal!==s.balance) animBal(s.balance);
  const av=avatarHtml();
  if(av!==lastAva){ lastAva=av; if($('miniAva')) $('miniAva').innerHTML=av; if($('bigAva')) $('bigAva').innerHTML=av; }
  if($('homeLevel')) $('homeLevel').textContent=s.level;
  if($('homeTitle')) $('homeTitle').textContent=playerTitle();
  if($('homeGames')) $('homeGames').textContent=fmt(totalGames());
  if($('homeXpFill')) $('homeXpFill').style.width=Math.min(100,Math.round(s.xp/xpNeed()*100))+'%';
  if($('homeXpText')) $('homeXpText').textContent=fmt(s.xp)+'/'+fmt(xpNeed());
  if($('homeWins')) $('homeWins').textContent=fmt(s.wins);
  const tg=totalGames();
  if($('homeWinrate')) $('homeWinrate').textContent=(tg?Math.min(100,Math.round(s.wins/tg*100)):0)+'%';
  if($('homeBest')) $('homeBest').innerHTML=fmt(s.best)+COIN;
  if($('homeStreak')) $('homeStreak').textContent='×'+fmt(s.winStreak);
  if($('jackpotVal')) $('jackpotVal').innerHTML=fmt(s.jackpot)+COIN;
  if($('heroJackpot')) $('heroJackpot').innerHTML=fmt(s.jackpot)+COIN;
  const feed=$('homeFeed');
  if(feed){
    const rows=s.history.slice(0,5);
    feed.innerHTML=rows.length?rows.map(h=>{const pos=(h.amount||0)>=0;return `<div class="feed-row"><span><span class="feed-time">${h.time||''}</span>${h.text||''}</span><b class="${pos?'pos':'neg'}">${pos?'+':''}${fmt(h.amount)}</b></div>`}).join(''):'<div class="feed-empty">Пока пусто — сыграй первый раунд</div>';
  }
  if($('homeWrappedSpins')) $('homeWrappedSpins').textContent=fmt(tg);
  if($('streakVal')) $('streakVal').textContent='×'+fmt(s.winStreak);
  if($('lastWin')) $('lastWin').innerHTML=s.lastWin?'+'+fmt(s.lastWin)+COIN:'—';
  if($('lastTier')) $('lastTier').textContent=s.lastTier?tierText(s.lastTier):'—';
  renderCrash(); renderBonus(); renderProfile();
  if(near('rewards')) renderTasks();
  if(near('stats')){ renderStats(); renderHistory(); drawCharts(); }
  if(near('wrapped')) renderWrapped();
}

/* ================= COOKIE / INIT ================= */
function initCookie(){
  const el=$('cookie'); if(!el) return;
  const ok=()=>{try{localStorage.setItem(COOKIE_KEY,'1')}catch(e){};el.classList.remove('show')};
  let accepted=false; try{accepted=!!localStorage.getItem(COOKIE_KEY)}catch(e){}
  if(!accepted) setTimeout(()=>el.classList.add('show'),600);
  if($('cookieOk')) $('cookieOk').onclick=ok;
  if($('cookiePolicy')) $('cookiePolicy').onclick=()=>{ok();showPage('docs')};
}
function init(){
  loadLbCache(); initCookie();
  setTimeout(()=>{
    const sp=document.getElementById('splash'); if(sp) sp.classList.add('hide');
    watchFps();
    document.body.classList.add('booted');
    const pg=document.querySelector('.page.active');
    if(pg){ pg.classList.remove('active'); void pg.offsetWidth; pg.classList.add('active'); }
    window.scrollTo({top:0,left:0,behavior:'auto'});
  }, 2600);
  buildGamesGrid(); openGame(s.activeGame, false);
  renderAvatars(); render(); resetReels();
  if(!s.notifs.length){
    s.notifs=[
      {text:'подарок дня готов — забери награду',ico:'🎁',time:nowTime(),ts:Date.now(),read:false},
      {text:'добро пожаловать в казино дроп! стартовый баланс 100 000',ico:'👋',time:nowTime(),ts:Date.now(),read:false}
    ];
    s.notifUnread=2; save();
  }
  renderNotifs();
  showPage((location.hash||'#home').slice(1),{push:false});

  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-page]'); if(!a) return;
    e.preventDefault();
    const page=a.dataset.page;
    showPage(page);
    if(page==='games') showGamesList();
  });
  window.addEventListener('popstate',()=>{ lastHit=null; lastClick={x:window.innerWidth/2,y:window.innerHeight/2}; showPage((location.hash||'#home').slice(1),{push:false}); });
  document.addEventListener('click',e=>{
    const chip=e.target.closest('.cat-chip');
    if(chip){ setCat(chip.dataset.cat); return; }
    const sc=e.target.closest('.side-cat'); if(!sc) return;
    setCat(sc.dataset.cat);
    showPage('games'); showGamesList(); closeDrawer();
  });

  if($('miniProfile')) $('miniProfile').onclick=()=>showPage('profile');
  if($('topBalBtn')) $('topBalBtn').onclick=()=>showPage('profile');
  if($('homeContinue')) $('homeContinue').onclick=()=>{ showPage('games'); openGame(s.activeGame, true); };
  if($('homeAllGames')) $('homeAllGames').onclick=()=>showPage('games');
  if($('homeClaimBonus')) $('homeClaimBonus').onclick=claimBonus;
  if($('homeTopBtn')) $('homeTopBtn').onclick=()=>showPage('leaderboard');
  if($('homeWrappedBtn')) $('homeWrappedBtn').onclick=()=>showPage('wrapped');
  const dm=$('dockMore');
  if(dm) dm.onclick=e=>{ e.stopPropagation(); toggleDrawer(); };
  ['railMenu','hdrMenu'].forEach(id=>{ const b=$(id); if(b) b.onclick=e=>{ e.stopPropagation(); toggleDrawer(); }; });
  if($('drawerClose')) $('drawerClose').onclick=closeDrawer;
  if($('drawerVeil')) $('drawerVeil').onclick=closeDrawer;
  if($('hdrBell')) $('hdrBell').onclick=e=>{ e.stopPropagation(); closeDrawer(); toggleNotifs(); };
  if($('notifRead')) $('notifRead').onclick=()=>{ s.notifs=[]; s.notifUnread=0; save(); renderNotifs(); };
  document.addEventListener('click',e=>{ if(!e.target.closest('#notifPanel')&&!e.target.closest('#hdrBell')) closeNotifs(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ closeDrawer(); closeNotifs(); } });

  $('gamesGrid').onclick=e=>{
    const card=e.target.closest('.game-card'); if(!card) return;
    openGame(card.dataset.game, true);
  };
  const hg=$('homeGamesGrid');
  if(hg) hg.onclick=e=>{ const card=e.target.closest('.game-card'); if(!card) return; showPage('games'); openGame(card.dataset.game, true); };
  $('closeGameBtn').onclick=()=>{ showGamesList(); };

  /* поиск по играм */
  if($('hdrSearch')) $('hdrSearch').onclick=focusSearch;
  if($('dockSearch')) $('dockSearch').onclick=focusSearch;
  if($('walletBtn')) $('walletBtn').onclick=()=>showPage('rewards');
  const siEl=$('searchInput');
  if(siEl){
    let sT;
    siEl.addEventListener('input',()=>{ clearTimeout(sT); sT=setTimeout(()=>applySearch(siEl.value),110); });
    siEl.addEventListener('keydown',e=>{ if(e.key==='Escape'){ siEl.value=''; applySearch(''); siEl.blur(); } });
  }
  document.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&['k','K','л','Л'].includes(e.key)){ e.preventDefault(); focusSearch(); } });
  /* стрелки карусели игр + сворачивание категорий на панели */
  if($('railChev')) $('railChev').onclick=()=>{ const rc=$('railCats'); if(rc) rc.classList.toggle('collapsed'); };
  if(hg){ const step=()=>Math.max(210,hg.clientWidth*.6); if($('homePrev')) $('homePrev').onclick=()=>hg.scrollBy({left:-step(),behavior:'smooth'}); if($('homeNext')) $('homeNext').onclick=()=>hg.scrollBy({left:step(),behavior:'smooth'}); }

  if($('spinBtn')) $('spinBtn').onclick=spin; if($('lever')) $('lever').onclick=spin;
  $('maxBet').onclick=()=>{const v=Math.max(100,Math.floor(s.balance/100)*100);$('bet').value=v;toast('Ставка: '+fmt(v))};
  $('doubleBet').onclick=()=>$('bet').value=clampBet(clampBet($('bet').value)*2);
  $('halfBet').onclick=()=>$('bet').value=Math.max(100,Math.floor(clampBet($('bet').value)/200)*100);
  $('subModes').onclick=e=>{const b=e.target.closest('[data-sub]');if(b)setSlotMode(b.dataset.sub)};
  if($('bjDeal')) $('bjDeal').onclick=bjDeal; if($('bjHit')) $('bjHit').onclick=bjHit; if($('bjStand')) $('bjStand').onclick=bjStand; if($('bjDouble')) $('bjDouble').onclick=bjDouble;
  $('rlBets').onclick=e=>{
    const b=e.target.closest('[data-bet]'); if(!b||rlBusy) return;
    document.querySelectorAll('#rlBets .rl-bet').forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); rlType=b.dataset.bet;
  };
  if($('rlSpin')) $('rlSpin').onclick=rouletteSpin;
  if($('mnMinesBtn')) $('mnMinesBtn').onclick=()=>{if(mnActive)return;mnMines=mnMines===3?5:mnMines===5?8:3;$('mnMinesBtn').textContent='МИН: '+mnMines;mnOpen=0;mnLabel()};
  if($('mnStart')) $('mnStart').onclick=mnStart; if($('mnCash')) $('mnCash').onclick=mnCashout;
  $('mnGrid').onclick=e=>{const c=e.target.closest('.mine');if(c)mnPick(+c.dataset.i,c)};
  if($('crashStart')) $('crashStart').onclick=startCrash; if($('crashCashout')) $('crashCashout').onclick=cashCrash;
  $('diceBets').onclick=e=>{
    const b=e.target.closest('[data-dbet]'); if(!b||diceBusy) return;
    document.querySelectorAll('#diceBets .rl-bet').forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); diceType=b.dataset.dbet;
  };
  if($('diceRoll')) $('diceRoll').onclick=rollDice;
  if($('wheelSpin')) $('wheelSpin').onclick=wheelSpin;
  if($('hlStart')) $('hlStart').onclick=hlStart;
  if($('hlHi')) $('hlHi').onclick=()=>hlGuess('hi');
  if($('hlLo')) $('hlLo').onclick=()=>hlGuess('lo');
  if($('hlCash')) $('hlCash').onclick=hlCash;
  const cbEl=$('coinBets');
  if(cbEl) cbEl.onclick=e=>{ const b=e.target.closest('[data-cbet]'); if(!b||cnBusy) return; document.querySelectorAll('#coinBets .rl-bet').forEach(x=>x.classList.remove('active')); b.classList.add('active'); cnSide=b.dataset.cbet; };
  if($('coinFlipBtn')) $('coinFlipBtn').onclick=coinFlip;
  const lkEl=$('lkGrid');
  if(lkEl) lkEl.onclick=e=>{ const c=e.target.closest('[data-n]'); if(!c||lkBusy) return; lkPick=+c.dataset.n; document.querySelectorAll('.lk-cell').forEach(x=>x.classList.toggle('sel',x===c)); };
  if($('lkSpin')) $('lkSpin').onclick=luckySpin;

  $('winterTasksWrap').onclick=e=>{
    const b=e.target.closest('[data-wk]'); if(!b) return;
    const t=WINTER_TASKS.find(x=>x.id===b.dataset.wk); if(!t||s.winterTasksDone[t.id]) return;
    if(t.need&&getPath(s,t.key)<t.need) return toast('Ещё не выполнено');
    s.winterTasksDone[t.id]=true;
    const got=addBal(t.reward);
    notify('зимнее задание выполнено · +'+fmt(got),'❄️');
    s.tasksDone++; s.history.unshift({time:nowTime(),text:'Зимнее задание',amount:got}); s.history=s.history.slice(0,30);
    pushBalance(); save(); render(); play('bonus'); vibrate(20); toast('+'+fmt(got)+' за задание');
  };
  $('tasksWrap').onclick=e=>{
    const b=e.target.closest('[data-tk]'); if(!b) return;
    const k=b.dataset.tk, t=taskTarget(); if((s.taskProgress[k]||0)<t) return;
    const rw=addBal(taskReward()); s.taskProgress[k]=0; s.taskCycle++; s.tasksDone++;
    notify('задание выполнено · +'+fmt(rw),'✅');
    pushBalance(); save(); render(); play('bonus'); toast('+'+fmt(rw));
  };
  if($('claimBonus')) $('claimBonus').onclick=claimBonus;
  if($('saveNick')) $('saveNick').onclick=()=>{const v=($('nickInput').value||'').trim().slice(0,18);s.name=v||'Player';save();render();toast('Ник сохранён')};
  $('avaFile').onchange=e=>{
    const f=e.target.files&&e.target.files[0]; if(!f) return;
    const rd=new FileReader();
    rd.onload=()=>compressAvatar(String(rd.result),out=>{if(out){s.avatar=out;save();render();renderAvatars();toast('Аватар обновлён')}});
    rd.readAsDataURL(f); e.target.value='';
  };
  $('swSound').onchange=e=>{s.settings.sound=e.target.checked;save();if(e.target.checked)play('tick')};
  $('swNotify').onchange=e=>{s.settings.notifications=e.target.checked;save()};
  $('volSlider').oninput=e=>{const v=clamp(+e.target.value||0,0,100);s.settings.volume=v/100;$('volLabel').textContent=v+'%';save();if(v>0)tone(600,.03,'sine',.04)};
  if($('resetBtn')) $('resetBtn').onclick=()=>{if(confirm('Сбросить весь прогресс?')){try{localStorage.removeItem(KEY)}catch(e){};location.reload()}};
  $('wrShare').onclick=()=>{
    const tg=totalGames(), profit=s.totalWon-s.totalBet;
    const txt=`Мои итоги в Казино Дроп: ${fmt(tg)} игр, профит ${profit>=0?'+':''}${fmt(profit)}, лучший выигрыш ${fmt(s.best)}!`;
    if(navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(()=>toast('Итоги скопированы')).catch(()=>toast('Готово'));
    else toast('Готово');
  };
  $('islandClose').onclick=()=>$('island').classList.remove('show');
  $('lbRefresh').onclick=()=>fetchTop(true);
  let rsz=0;
  window.addEventListener('resize',()=>{clearTimeout(rsz);rsz=setTimeout(()=>{ if(near('stats')) drawCharts(); moveNavInd(); },150)},{passive:true});
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(moveNavInd).catch(()=>{});
  /* волна нажатия (как в Material) */
  document.addEventListener('pointerdown',e=>{
    const t=e.target.closest('.btn-gold,.btn-ghost,.px-btn,.btn-danger,.rl-bet,.submode,.game-card,.cp-btn,.cell-link,.menu-link,.link-more,.rail-btn,.icon-btn,.cat-chip,.round-btn');
    if(!t||t.disabled) return;
    const r=t.getBoundingClientRect(); if(!r.width||!r.height) return;
    const d=Math.max(r.width,r.height)*2.2;
    const sp=document.createElement('span'); sp.className='ripple';
    sp.style.width=sp.style.height=d+'px';
    sp.style.left=((e.clientX>0?e.clientX:r.left+r.width/2)-r.left)+'px';
    sp.style.top=((e.clientY>0?e.clientY:r.top+r.height/2)-r.top)+'px';
    t.appendChild(sp);
    sp.addEventListener('animationend',()=>sp.remove(),{once:true});
    setTimeout(()=>{ if(sp.parentNode) sp.remove(); },800);
  },{passive:true});
  const nick=$('nickInput');
  if(nick) nick.addEventListener('keydown',e=>{ if(e.key==='Enter'&&$('saveNick')) $('saveNick').click(); });
}
/* ================= РЕЖИМ ЭКОНОМИИ ДЛЯ СЛАБЫХ УСТРОЙСТВ ================= */
function goLite(){ document.documentElement.classList.add('lite'); }
if((()=>{ try{
  const c=navigator.connection||{};
  if(c.saveData) return true;
  if(navigator.hardwareConcurrency && navigator.hardwareConcurrency<=2) return true;
  if(navigator.deviceMemory && navigator.deviceMemory<=2) return true;
}catch(e){} return false; })()) goLite();
function watchFps(){
  if(document.hidden || document.documentElement.classList.contains('lite')) return;
  let f=0, t0=performance.now();
  const loop=t=>{
    f++;
    const dt=t-t0;
    if(dt>=1600){
      if(!document.hidden && f*1000/dt<42) goLite();
      return;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ================= СЕЗОННЫЕ АВАТАРКИ (зима/весна/лето/осень) ================= */
function seasonNow(){
  const m=new Date().getMonth();
  if(m===11||m===0||m===1) return 'winter';
  if(m>=2&&m<=4) return 'spring';
  if(m>=5&&m<=7) return 'summer';
  if(m>=8&&m<=10) return 'autumn';
  return 'classic';
}
function applySeason(){
  const map={winter:'avatar-winter.png',spring:'avatar-spring.png',summer:'avatar-summer.png',autumn:'avatar-autumn.png',classic:'avatar-classic.png'};
  const src=map[seasonNow()]||map.classic;
  const fav=document.getElementById('favicon'); if(fav) fav.href=src;
  document.querySelectorAll('.brand-tree,.splash-tree').forEach(img=>{ img.src=src; });
}

/* ================= СНЕГ (зимний вайб, облегчённый) ================= */
function initSnow(){
  const cv=$('snow'); if(!cv||!cv.getContext) return;
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(document.documentElement.classList.contains('lite')) return;
  const ctx=cv.getContext('2d',{alpha:true,desynchronized:true});
  let W=0,H=0,flakes=[],raf=0,last=0;
  const weak=(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||(navigator.deviceMemory&&navigator.deviceMemory<=2);
  const N=weak?6:Math.min(18,Math.max(8,Math.round(window.innerWidth/64)));
  const STEP=1000/24;
  function resize(){
    W=window.innerWidth; H=window.innerHeight;
    cv.width=W; cv.height=H;
  }
  function seed(){
    flakes=[];
    for(let i=0;i<N;i++) flakes.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*1.8,s:10+Math.random()*22,d:Math.random()*6.28,o:.35+Math.random()*.45});
  }
  function frame(t){
    if(document.documentElement.classList.contains('lite')){ raf=0; cv.style.display='none'; return; }
    raf=window.requestAnimationFrame(frame);
    if(!last) last=t;
    const span=t-last;
    if(span<STEP-2) return;
    last=t;
    const dt=Math.min(.06,span/1000);
    ctx.clearRect(0,0,W,H); ctx.fillStyle='#fff';
    for(let i=0;i<flakes.length;i++){
      const f=flakes[i];
      f.y+=f.s*dt; f.d+=dt*.8; f.x+=Math.sin(f.d)*8*dt;
      if(f.y>H+6){ f.y=-6; f.x=Math.random()*W; }
      if(f.x<-6) f.x=W+6; else if(f.x>W+6) f.x=-6;
      ctx.globalAlpha=f.o; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,6.2832); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function start(){
    if(raf || document.documentElement.classList.contains('lite')) return;
    resize(); seed(); raf=window.requestAnimationFrame(frame);
  }
  let rt=0;
  window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{ if(!raf) return; resize();seed()},200)},{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){ window.cancelAnimationFrame(raf); raf=0; }
    else if(!raf && !document.documentElement.classList.contains('lite')){ last=0; raf=window.requestAnimationFrame(frame); }
  });
  /* снег запускаем только после заставки — не тратим кадры на неё */
  setTimeout(start, 2700);
}

applySeason();
initSnow();
init();
})();