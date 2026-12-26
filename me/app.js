(function(){
const $=i=>document.getElementById(i),J=Journey,M=Model,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DEMO=window.ME_DEMO||new URLSearchParams(location.search).get('demo')==='1',app=DEMO?null:FamilyApp('me');
/* Icons from Lucide (ISC licence, lucide.dev), as on the family wall */
const I={"walk": "<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" /> <path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" /> <path d=\"M16 17h4\" /> <path d=\"M4 13h4\" />", "run": "<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\" /> <line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\" /> <circle cx=\"12\" cy=\"14\" r=\"8\" />", "write": "<path d=\"M13 21h8\" /> <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />", "read": "<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />", "cls": "<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\" /> <path d=\"m2.5 21.5 1.4-1.4\" /> <path d=\"m20.1 3.9 1.4-1.4\" /> <path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\" /> <path d=\"m9.6 14.4 4.8-4.8\" />", "tea": "<path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" />", "today": "<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" />", "made": "<path d=\"m16 6 4 14\" /> <path d=\"M12 6v14\" /> <path d=\"M8 8v12\" /> <path d=\"M4 4v16\" />", "or": "<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\" />", "mail": "<rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/>"};
const svg=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`,ic=k=>`<span class="ico">${svg(k)}</span>`;
/* 'walk-', because the shared sign-in code already keeps its own things under 'me-' */
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('walk-'+k))??d}catch(_){return d}},write=(k,v)=>{if(!DEMO)try{localStorage.setItem('walk-'+k,JSON.stringify(v))}catch(_){}};
const today=()=>M.key(new Date()),mins=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const money=n=>(n<0?'−$':'$')+Math.round(Math.abs(n)).toLocaleString('en-AU'),km1=n=>n<10?n.toFixed(1):String(Math.round(n));
const plural=(n,w)=>n.toLocaleString('en-AU')+' '+w+(n===1?'':'s');

/* ---------- what is known ---------- */
let dealt=[],who=null,log=[],queue=[],goal=null,legs={},T=J.total([]),person='',face='',rain=false,trouble='';
let S={tab:'today',deal:0,pick:null,far:false,price:'',note:'',flat:DEMO?false:read('flat','')===today()},cam=null,raf=0,tick=0,moving=false,shown=null;
const sum=()=>{const seen=new Set();T=J.total([...log,...queue].filter(e=>!seen.has(e.id)&&seen.add(e.id)))};
const fund=()=>goal?{got:Math.max(0,+goal.saved||0),of:+goal.target}:{got:Math.max(0,T.saved),of:5000};
const km=()=>shown??T.km;

/* everything you do is one line, kept on the phone until it has been sent */
function add(kind,payload={},day=today()){const e={id:crypto.randomUUID(),kind,day,payload,created_at:new Date().toISOString()};queue.push(e);write('queue',queue);sum();sync();return e}
let busy=null;
function sync(){if(DEMO||!who)return Promise.resolve();if(busy){busy.again=true;return busy}
  const run=(async()=>{try{
    const out=queue.slice(),sb=app.sb;
    if(out.length){const r=await sb.from('me_log').upsert(out.map(e=>({...e,user_id:who.uid})),{onConflict:'id',ignoreDuplicates:true});if(r.error)throw r.error}
    const all=[];for(let i=0;;i+=1000){const r=await sb.from('me_log').select('id,kind,day,payload,created_at').order('created_at').order('id').range(i,i+999);if(r.error)throw r.error;all.push(...r.data);if(r.data.length<1000)break}
    log=all;const sent=new Set(out.map(e=>e.id));queue=queue.filter(e=>!sent.has(e.id));write('log',log);write('queue',queue);
    const g=await sb.from('app_state').select('goals:data->goals').eq('user_id',who.uid).maybeSingle();if(!g.error){goal=J.goalOf(g.data&&g.data.goals);if(goal)goal={saved:goal.saved,target:goal.target};write('goal',goal)}
    trouble='';
  }catch(e){trouble=navigator.onLine?'Your last changes are safe on this phone but haven’t been sent yet.':''}})();
  busy=run;run.then(()=>{const again=run.again;busy=null;const was=T.km;sum();if(!quiet()){draw();if(Math.abs(T.km-was)>.001)move(was)}if(again)sync()});return run}
/* don't redraw under someone's fingers */
const quiet=()=>$('dlg').open||!$('env').hidden||!$('candle').hidden||moving||document.activeElement&&document.activeElement.id==='price';

/* ---------- what sort of day it is, from the family's own calendar ---------- */
function situation(){const V=M.blank(DEMO?null:app.view),t=today(),now=mins(),kids=V.people.filter(p=>p.kind==='kid');
  const here=kids.some(p=>M.hereOn(V,p.id,t)&&!M.away(V,p.id,t,now)),work=V.events.some(e=>e.date===t&&e.person===person&&/\b(work|shift)\b/i.test(e.title));
  return {kind:J.kindOf({flat:S.flat,free:DEMO||(M.freeNight(V,t)&&!here),kids:here,work}),rain,hour:Math.floor(now/60),next:J.next(T.km)}}
async function weather(){const p=app&&app.settings&&app.settings.place||app&&app.view&&app.view.place;if(!p||!p.lat)return;
  try{const r=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${+p.lat}&longitude=${+p.lon}&hourly=precipitation_probability&timezone=auto&forecast_days=2`)).json(),h=new Date().getHours();rain=Math.max(...r.hourly.precipitation_probability.slice(h,h+3))>=60;if(!quiet())draw()}catch(_){}}

/* ---------- the map ---------- */
function fit(x0,y0,x1,y1,W,H,t,b,m){const s=Math.min((W-2*m)/Math.max(x1-x0,14),Math.max(60,H-t-b)/Math.max(y1-y0,9));return {s,x:W/2-(x0+x1)/2*s,y:(t+H-b)/2-(y0+y1)/2*s}}
function aim(){const m=$('map');if(!m.clientHeight&&cam)return cam;const W=m.clientWidth||300,H=m.clientHeight||300,k=km();if(S.far||k>=J.TOTAL-.1)return fit(180,60,690,1470,W,H,24,24,10);const p=J.at(k),b=J.STOPS[p.i],a=J.STOPS[p.i-1];return fit(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y),W,H,100,32,W*.2)}
const BIG=['Land’s End','Bath','York','Edinburgh','John o’ Groats'];
function paint(){const k=km(),p=J.at(k),n=J.next(k),q=c=>[(c.x*cam.s+cam.x).toFixed(1),(c.y*cam.s+cam.y).toFixed(1)];$('w').setAttribute('transform',`translate(${cam.x} ${cam.y}) scale(${cam.s})`);
  $('todo').setAttribute('d','M'+[p,...J.STOPS.filter(s=>s.k>k)].map(q).join('L'));$('done').setAttribute('d','M'+[...J.STOPS.filter(s=>s.k<=k),p].map(q).join('L'));
  $('pins').innerHTML=J.STOPS.map(s=>{const c=q(s);if(cam.s<2&&!BIG.includes(s.n)&&!(n&&n.stop===s&&s.k>100))return '';const i=J.STOPS.indexOf(s),name=cam.s<2||i===p.i||i===p.i-1;return `<div class="pin${s.l?' l':''}${s.k<=k+.05?' past':''}" style="transform:translate(${c[0]}px,${c[1]}px)"><i></i>${name?`<b>${esc(s.n)}</b>`:''}</div>`}).join('');const m=q(p);$('me').style.transform=`translate(${m[0]}px,${m[1]}px)`}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* walk from the old distance to the new one */
function move(from,then){cancelAnimationFrame(raf);const to=T.km,c0=cam||aim();shown=null;const c1=aim();if(calm()||!$('map').clientHeight){moving=false;cam=c1;paint();bar();return then&&then()}
  moving=true;shown=from;const t0=performance.now(),W=$('map').clientWidth,H=$('map').clientHeight,ms=from===to?1100:1900;$('me').classList.toggle('go',from!==to);
  const f=now=>{const e=Math.min(1,Math.max(0,(now-t0)/ms)),z=e<.5?2*e*e:1-(2-2*e)*(2-2*e)/2,mix=(a,b)=>a+(b-a)*z,s=c0.s*Math.pow(c1.s/c0.s,z);shown=mix(from,to);
    cam={s,x:W/2-mix((W/2-c0.x)/c0.s,(W/2-c1.x)/c1.s)*s,y:H/2-mix((H/2-c0.y)/c0.s,(H/2-c1.y)/c1.s)*s};
    if(e<1){paint();bar();raf=requestAnimationFrame(f)}else{moving=false;shown=null;cam=aim();paint();bar();$('me').classList.remove('go');then&&then()}};raf=requestAnimationFrame(f)}
function bar(){const n=J.next(km()),g=fund(),f=Math.min(1,g.got/g.of);$('ft').textContent=f>=1?'Landed!':money(g.got)+' of '+money(g.of);document.querySelector('#sky u').style.width=`calc(${f*100}% + ${f*28}px)`;document.querySelector('#sky span').style.left=f*100+'%';
  document.querySelector('#where h1').textContent=n?km1(n.left)+' km':'1,400 km';document.querySelector('#where p').textContent=n?'to '+n.stop.n:'You made it';$('zoom').textContent=S.far?'Back to me':'All of Britain';$('zoom').hidden=!n}

/* ---------- the pages ---------- */
const letters=()=>J.waiting(T,p=>!!legs[p]);
const V={
today(){const w=letters(),t=today(),d=T.days[t]||{steps:0,km:0},early=t<T.start,n=d.steps;
  if(S.pick)return doing();const l=dealt=J.cards(situation(),S.deal);
  return (S.note?`<p class="note" role="status">${esc(S.note)}</p>`:'')+(trouble?`<p class="warn">${trouble}</p>`:'')
  +(w.length?`<button class="card letterup" data-a="seal">${ic('mail')}<span><b>A letter from ${esc(w[0])}</b><small>${w.length>1?`and ${w.length-1} more after it`:'Tap to open it'}</small></span></button>`:'')
  +(early?`<div class="trip"><b>You set off on 1 January</b><p>${M.sleeps(M.between(t,T.start))} to go. Or start today, if you can’t wait.</p></div><button class="alt" data-a="early">Set off today</button>`
   :`<div class="steps1"><span><b>${n?plural(n,'step')+' today':'No steps in yet today'}</b><span class="bar"><i style="width:${Math.min(100,n/50)}%"></i></span><small>${n>=10000?'10,000. Look at you go':n>=5000?'5,000 done. Anything more is ahead':'5,000 keeps you on track'}</small></span><button class="mini" data-a="steps">${n?'Update':'Add steps'}</button></div>`)
  +`<div class="head"><h2>Pick one</h2><button class="mini" data-a="deal">Deal again</button></div>${l.map((c,i)=>`<button class="card" data-pick="${i}">${ic(c.i)}<span><b>${esc(c.t)}</b><small>${esc(c.sub)}</small></span></button>`).join('')}<button class="alt${S.flat?' on':''}" data-a="flat" aria-pressed="${S.flat}">I’m flat-out tired today</button>`},
run(){const R=T.runs,last=R[R.length-1],best=R.length?Math.min(...R.map(r=>r.five)):0,goal=2100;
  if(!last)return `<h2>5K in 35 minutes</h2><p>Your first run sets the starting dot. Any speed is fine.</p><button class="go" data-a="addrun">Add a run</button>`;
  const L=R.slice(-12).map(r=>r.five),hi=Math.max(goal+120,...L),lo=Math.min(goal-60,...L),xx=i=>L.length<2?170:22+i*(296/(L.length-1)),yy=v=>22+(v-lo)/(hi-lo)*98,sp=last.km/(last.sec/3600),gap=last.five-goal,
  P=[['A Roman legion on the march, at best',5.9],['A mail coach in winter',8],['5K in 35 minutes',8.6],['A mail coach in summer',12]],all=[...P,['You, last run',sp,1]].sort((a,b)=>a[1]-b[1]),top=Math.max(12,sp);
  return `<div class="tile"><p>${last.km===5?'Your last 5K':`Your last run, ${+last.km.toFixed(2)} km. As a 5K`}</p><div class="n">${J.clock(last.five)}</div><p>${gap<=0?'Under 35 minutes. You did it.':`${J.clock(gap)} to go until 35 minutes.`}${R.length>1&&last.five===best?' Your fastest so far.':''}</p></div><button class="go" data-a="addrun">Add a run</button>
  <h2>Getting to 35 minutes</h2><svg class="runs" viewBox="0 0 340 150" role="img" aria-label="Your last ${plural(L.length,'run')}, as 5K times: ${L.map(J.clock).join(', ')}. The goal is 35:00"><path d="M0 ${yy(goal)}H340" stroke="var(--d)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="340" y="${yy(goal)+17}" text-anchor="end" style="fill:var(--d)">35 minutes</text>${L.length>1?`<path d="M${L.map((v,i)=>xx(i)+' '+yy(v)).join('L')}" fill="none" stroke="var(--soft)" stroke-width="1.500"/>`:''}${L.map((v,i)=>`<circle cx="${xx(i)}" cy="${yy(v)}" r="${i===L.length-1?7:4}" fill="${i===L.length-1?'var(--d)':'var(--ink)'}"/>`).join('')}</svg>
  <h2>Who you’d beat</h2><div class="pace">${all.map(p=>`<span>${p[0]}</span><div class="${p[2]?'me':''}" style="width:${p[1]/top*100}%"></div><small>${p[1].toFixed(1)} km/h</small>`).join('')}</div><small>Coach speeds: <a href="https://www.postalmuseum.org/?p=27300">The Postal Museum</a>. Legion: Vegetius, 20 Roman miles in five summer hours, which may have been longer than ours.</small>`},
made(){const C=[['#ffe9ab','#795600'],['#d5e7ff','#1a58a6'],['#ffdcd3','#a8371d'],['#cdefdc','#0c6643'],['#e8dfff','#5f3db5'],['#c9eef2','#0b606c']],B=T.books,rows=[];for(let i=0;i<B.length;i+=9)rows.push(B.slice(i,i+9));
  return (S.note?`<p class="note" role="status">${esc(S.note)}</p>`:'')+`<h2>${B.length?plural(B.length,'book')+' read':'Your shelf is waiting'}</h2><div>${(rows.length?rows:[[]]).map(r=>`<div class="shelf" ${r.length?'':'style="height:96px"'}>${r.map((b,i)=>`<i title="${esc(b)}" style="background:${C[i*5%6][0]};color:${C[i*5%6][1]};height:${Math.max(96,Math.min(214,b.length*7.2+22))}px;width:${22+(b.length*7+i*5)%13}px">${esc(b.length>26?b.slice(0,25)+'…':b)}</i>`).join('')}</div>`).join('')}</div><button class="alt" data-a="book">I finished a book</button>
  <div class="pile"><div style="height:${8+Math.min(260,T.pages)*.6}px"></div><p><b>${plural(T.pages,'page')}</b><small>${plural(T.words,'word')} of your draft</small></p></div><button class="alt" data-a="words">Add words I’ve written</button>
  ${T.see.length?`<div class="trip"><b>Your UK trip so far</b>${T.see.map(x=>`<p>${esc((legs[x]||{}).see||x)}</p>`).join('')}</div>`:''}
  ${T.open.length?`<h2>Letters you’ve opened</h2>${T.open.map(x=>`<button class="card" data-letter="${esc(x)}">${ic('mail')}<span><b>${esc(x)}</b><small>${esc((legs[x]||{}).h||'')}</small></span></button>`).join('')}`:''}
  <button class="alt" data-a="fix">Fix something I added</button>${DEMO?'':'<button class="alt" data-a="out">Sign out</button>'}`},
or(){const g=fund();return `<h2>This, or Britain?</h2><label for="price">What does it cost?</label><div class="money"><span>$</span><input id="price" inputmode="decimal" autocomplete="off" value="${esc(S.price)}"></div><p id="orx" style="font-size:19px">${far()}</p>${S.note?`<p class="note" role="status">${esc(S.note)}</p>`:''}<button class="go" data-a="skip">Skip it, fly instead</button><button class="alt" data-a="buy">Buy it, no guilt</button><small>${goal?'The plane follows the UK goal in your Money app. It moves when you change the amount there.':'The plane only counts money you’ve really moved in your bank.'}</small>${goal?'':`<button class="alt" data-a="save">I’ve moved some money</button>`}<small>${money(Math.max(0,g.of-g.got))} to go.</small>`}};
const far=()=>{const p=+S.price||0;return p>0?`That’s <b>${Math.round(p*16500/fund().of/5)*5} km</b> closer to London.`:'Type a price.'};
function doing(){const c=S.pick,lab={walk:'I’ve walked it',write:'Light the candle',read:'Light the candle',run:'I’ve run it',do:'Done'}[c.kind];
  return `<div class="doing">${ic(c.i)}<div><h2>${esc(c.t)}</h2><p>${esc(c.sub)}</p></div></div>${c.kind==='write'?'<p>Stuck? Start with three lines from wherever you are on the map. Then keep going, or stop. Both count.</p>':''}<button class="go" data-a="done">${lab}</button><button class="alt" data-a="back">Pick something else</button>`}
const NAV=[['today','Today'],['run','Run'],['made','Made'],['or','Or Britain?']];
function draw(){$('v').innerHTML=V[S.tab]();document.querySelector('nav').innerHTML=NAV.map(x=>`<button data-tab="${x[0]}" ${S.tab===x[0]?'aria-current="page"':''}>${svg(x[0])}${x[1]}</button>`).join('');$('app').className=S.tab+(S.far?' far':'');bar()}

/* ---------- questions ---------- */
function ask(title,fields,label,ok){const d=$('dlg');d.innerHTML=`<form><h2>${title}</h2>${fields.map(f=>`<label>${f.l}<input id="q-${f.id}" ${f.a||''} value="${esc(f.v??'')}" autocomplete="off"></label>`).join('')}<p class="err" role="alert" hidden></p><button class="go">${label}</button><button type="button" class="alt" data-a="close">Never mind</button></form>`;
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const v={};fields.forEach(f=>v[f.id]=$('q-'+f.id).value.trim());const err=ok(v);if(err){const p=d.querySelector('.err');p.textContent=err;p.hidden=false}else if(err!==null)d.close()};if(!d.open)d.showModal();const i=d.querySelector('input');i&&(i.focus(),i.select())}
const whole=s=>/^\d[\d,\s]*$/.test(s)?+s.replace(/\D/g,''):NaN;
const NUM='inputmode="numeric"',dayField=()=>({id:'day',l:'Which day?',a:`type="date" max="${today()}"`,v:today()});
const goodDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d<=today();
/* add it, go to the map and walk there */
function go(note,fn){const from=T.km;fn();S.pick=null;S.deal++;S.far=false;S.tab='today';S.note=note;draw();if(T.km>from+.001){move(from,()=>letters().length&&draw())}}
const askSteps=()=>ask('How many steps?',[{id:'n',l:'From your watch or phone',a:NUM+' enterkeyhint="done"',v:(T.days[today()]||{}).steps||''},dayField()],'Walk it',v=>{const n=whole(v.n);if(!(n>=0&&n<=200000))return 'Type a number, like 6,200.';if(!goodDay(v.day))return 'Choose today or an earlier day.';if(v.day<T.start)return 'That’s before you set off.';$('dlg').close();go(plural(n,'step')+'. Nice.',()=>add('steps',{n},v.day));return null});
const askRun=()=>ask('Add a run',[{id:'t',l:'Time on your watch, like 38:20',a:'inputmode="text" placeholder="38:20"'},{id:'km',l:'How many kilometres?',a:'inputmode="decimal"',v:'5'},dayField()],'Save run',v=>{const sec=J.secs(v.t),d=+v.km.replace(',','.');if(!sec)return 'Type the time like 38:20.';if(!(d>=.1&&d<=100))return 'Type the distance, like 5.';if(sec/d<120||sec/d>1800)return 'That time and distance don’t seem to match. Check them?';if(!goodDay(v.day))return 'Choose today or an earlier day.';add('run',{sec,km:d},v.day);S.pick=null;S.deal++;S.note='';S.tab='run';draw();cam=aim();paint()});
const askWords=()=>ask('How many words?',[{id:'n',l:'A guess is fine. 250 words is a page.',a:NUM}],'Add to the pile',v=>{const n=whole(v.n);if(!(n>0&&n<=50000))return 'Type a number, like 180.';const was=T.pages;add('page',{words:n});S.tab='made';S.note=T.pages>was?'The pile just got taller':plural(n,'word')+' closer to the next page';draw();$('v').scrollTop=0});
const askBook=()=>ask('Which book?',[{id:'t',l:'Title',a:'maxlength="120"'}],'Put it on the shelf',v=>{if(!v.t)return 'Type the title.';add('book',{title:v.t});S.note='On the shelf';draw()});
const askSave=()=>ask('How much did you move?',[{id:'n',l:'Dollars',a:'inputmode="decimal"',v:+S.price||''}],'Fly the plane',v=>{const n=+v.n.replace(/[$,\s]/g,'');if(!(n>0&&n<=100000))return 'Type an amount, like 193.';add('save',{amt:n});S.price='';S.note=money(n)+' closer';draw()});
const SAY={start:()=>'Set off early',steps:p=>plural(+p.n||0,'step'),walk:p=>km1(+p.km||0)+' km walk',run:p=>(+p.km||0)+' km run, '+J.clock(+p.sec||0),page:p=>plural(+p.words||0,'word'),read:p=>(+p.min||0)+' minutes reading',book:p=>p.title,save:p=>money(+p.amt||0)+' saved',see:p=>'Trip: '+p.place};
function fix(){const l=T.list.filter(e=>SAY[e.kind]).slice(-25).reverse(),d=$('dlg');d.innerHTML=`<form><h2>Fix something</h2>${l.length?`<ul>${l.map(e=>`<li><span>${esc(SAY[e.kind](e.payload||{}))}<br><small>${M.day(e.day).toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'})}</small></span><button type="button" class="mini" data-undo="${esc(e.id)}">Remove</button></li>`).join('')}</ul>`:'<p>Nothing here yet.</p>'}<button type="button" class="go" data-a="close">Done</button></form>`;if(!d.open)d.showModal()}

/* ---------- letters ---------- */
function seal(p){$('env').hidden=false;$('env').innerHTML=`<button class="seal" data-open="${esc(p)}"><svg viewBox="0 0 340 220" aria-hidden="true"><path fill="#ffe9ab" d="M0 0h340v220H0z"/><path fill="#f5d987" d="M0 220l138-112h64l138 112z"/><path fill="#fff3cf" stroke="#e2c266" stroke-width="2" d="M0 0l170 132L340 0z"/><circle cx="170" cy="122" r="31" fill="#795600"/><path d="M170 104v36M154 122h32M158 110l24 24M182 110l-24 24" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg><b>Open your letter from ${esc(p)}</b></button>`;document.querySelector('.seal').focus()}
function letter(p){const e=legs[p];if(!e)return shut();if(!T.open.includes(p))add('open',{place:p});const inTrip=T.see.includes(p);$('env').hidden=false;$('env').innerHTML=`<article class="letter">${e.pic}<h2>${esc(e.h)}</h2>${e.p.map(x=>`<p>${esc(x)}</p>`).join('')}<p class="book">${esc(e.book)}</p>${inTrip?'':`<button class="go" data-see="${esc(p)}">I want to see this in person</button>`}<button class="${inTrip?'go':'alt'}" data-a="shut">Keep walking</button><small>Sources: ${e.src.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}</small></article>`;$('env').scrollTop=0;document.querySelector('.letter button').focus({preventScroll:true})}
function shut(){$('env').hidden=true;S.note='';draw()}

/* ---------- the candle: goes by the clock, so locking the phone doesn't stop it ---------- */
let burn=DEMO?null:read('candle',null);
function light(c){burn={kind:c.kind,min:c.min,from:Date.now()};write('candle',burn);candle()}
function candle(){$('candle').hidden=false;$('candle').innerHTML=`<h2>${burn.kind==='write'?'Writing':'Reading'} until it burns down</h2><svg viewBox="0 0 200 330" role="img" aria-label="A burning candle"><defs><radialGradient id="gl"><stop stop-color="#ffb84d" stop-opacity=".55"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient><linearGradient id="wx"><stop stop-color="#fff1d2"/><stop offset="1" stop-color="#d9a765"/></linearGradient></defs><path fill="#8a5a2b" d="M40 300h120l-12 20H52z"/><path fill="#b57a3d" d="M34 292h132v10H34z"/><g id="top"><circle cx="100" cy="42" r="98" fill="url(#gl)"/><path d="M100 82V62" stroke="#3a2010" stroke-width="4"/><path id="fl" fill="#ffb020" d="M100 4c14 22 22 32 22 46a22 22 0 0 1-44 0c0-14 8-24 22-46z"/><path fill="#fff2b8" d="M100 34c6 10 9 14 9 20a9 9 0 0 1-18 0c0-6 3-10 9-20z"/></g><path id="wax" fill="url(#wx)"/></svg><p id="cleft"></p><button class="go" data-a="snuff">I’m finished</button><button class="alt" data-a="drop">Stop without saving</button>`;clearInterval(tick);wax();tick=setInterval(wax,1000);document.querySelector('#candle .go').focus()}
function wax(){if(!burn)return;const gone=(Date.now()-burn.from)/6e4,left=burn.min-gone,y=84+Math.max(0,Math.min(1,gone/burn.min))*186;$('top').setAttribute('transform',`translate(0 ${y-84})`);$('wax').setAttribute('d',`M70 ${y+5}c12-9 48-9 60 0V294H70z`);$('cleft').textContent=left>0?(left<1?'Less than a minute left':'About '+plural(Math.ceil(left),'minute')+' left'):'It’s burned down. That’s it, you’re done.';if(left<=0)$('top').style.opacity=0}
function snuff(save){clearInterval(tick);const b=burn;burn=null;write('candle',null);$('candle').hidden=true;S.pick=null;S.deal++;if(!save){S.note='';return draw()}
  if(b.kind==='read'){const min=Math.max(1,Math.min(b.min,Math.round((Date.now()-b.from)/6e4)));add('read',{min});S.note=plural(min,'minute')+' of reading. Lovely.';draw()}else{S.note='';draw();askWords()}}

/* ---------- taps ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,a=d.a;
  if(d.tab){S.tab=d.tab;S.far=false;S.pick=null;S.note='';draw();cam=aim();paint();$('v').scrollTop=0}
  else if(d.pick){S.pick=dealt[+d.pick];S.note='';draw()}
  else if(d.open)letter(d.open);else if(d.letter)letter(d.letter);
  else if(d.see){add('see',{place:d.see});$('env').hidden=true;S.tab='made';S.note='Added to your UK trip';draw();$('v').scrollTop=0}
  else if(d.undo){const was=T.km;add('undo',{id:d.undo});fix();draw();if(T.km!==was){cam=aim();paint()}}
  else if(b.id==='zoom'){S.far=!S.far;draw();move(T.km)}
  else if(a==='seal')seal(letters()[0]);
  else if(a==='deal'){S.deal++;S.note='';draw()}
  else if(a==='flat'){S.flat=!S.flat;write('flat',S.flat?today():'');S.deal=0;S.note='';draw()}
  else if(a==='early'){add('start');S.note='Off you go. Britain is that way.';draw();cam=aim();paint()}
  else if(a==='steps')askSteps();else if(a==='addrun')askRun();else if(a==='words')askWords();else if(a==='book')askBook();else if(a==='save')askSave();else if(a==='fix')fix();
  else if(a==='back'){S.pick=null;draw()}
  else if(a==='done'){const c=S.pick;if(c.kind==='write'||c.kind==='read')light(c);else if(c.kind==='run')askRun();else if(c.kind==='walk')go(today()<T.start?'Nice walk. The map starts on 1 January.':'Nice walk.',()=>add('walk',{km:+c.km.toFixed(2)}));else{S.pick=null;S.deal++;S.note='Good. That counts.';draw()}}
  else if(a==='snuff')snuff(true);else if(a==='drop')snuff(false);
  else if(a==='shut')shut();else if(a==='close')$('dlg').close();
  else if(a==='skip'){const p=+S.price||0;if(!(p>0))S.note='Type the price first.';else if(goal){S.note=`Move ${money(p)} in your bank, then add it to your UK goal in Money. The plane will jump.`}else return askSave();draw()}
  else if(a==='buy'){S.price='';S.note='Enjoy it. The plane waits.';draw()}
  else if(a==='out'){if(!queue.length||confirm('Some changes haven’t been sent yet and would be lost. Sign out anyway?'))(async()=>{['log','queue','goal','candle','flat','person'].forEach(k=>localStorage.removeItem('walk-'+k));await app.signOut();location.reload()})()}});
document.addEventListener('input',e=>{if(e.target.id==='price'){S.price=e.target.value.replace(/[^\d.]/g,'');$('orx').innerHTML=far()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('env').hidden)shut()});

/* ---------- starting ---------- */
const gate=h=>{$('app').hidden=true;$('gate').hidden=false;$('gate').innerHTML=h};
function signIn(err){gate(`<h1>The long way to Britain</h1><p>Sign in with your HQ email and password. You only do this once.</p><form><label>Email<input id="em" type="email" autocomplete="username" autocapitalize="off" required></label><label>Password<input id="pw" type="password" autocomplete="current-password" required></label>${err?`<p class="warn" role="alert">${err}</p>`:''}<button class="go">Sign in</button></form>`);
  $('gate').querySelector('form').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;b.textContent='Signing in…';try{await app.signIn($('em').value.trim(),$('pw').value);boot()}catch(_){signIn(navigator.onLine?'That email and password didn’t match. Try again.':'There’s no internet. Connect, then try again.')}}}
const setFace=()=>{$('me').innerHTML=face?`<img src="${face}" alt="You">`:`<span class="ini">${svg('walk')}</span>`};
async function boot(){
  if(!DEMO){try{who=await app.who()}catch(_){gate('<h1>Can’t connect</h1><p>Check the internet, then try again.</p><button class="go" onclick="location.reload()">Try again</button>');return}
    if(!who)return signIn();
    if(who.role!=='owner'&&who.role!=='member'){gate('<h1>This one’s for grown-ups</h1><p>Sign in with your own HQ email and password.</p><button class="go" id="so">Sign out</button>');$('so').onclick=async()=>{await app.signOut();location.reload()};return}
    if(read('uid','')!==who.uid){['log','queue','goal','candle','person'].forEach(k=>localStorage.removeItem('walk-'+k));write('uid',who.uid);burn=null}
    log=read('log',[]);queue=read('queue',[]);goal=read('goal',null);person=read('person','')}
  try{legs=window.ME_LEGS||await (await fetch('legs/01.json')).json()}catch(_){legs={}}
  $('gate').hidden=true;$('gate').innerHTML='';$('app').hidden=false;$('land').setAttribute('d',LAND);document.querySelector('#sky span').innerHTML=svg('or');
  if(DEMO){face=window.ME_FACE||'';log=(window.ME_LOG||[]).slice()}
  sum();setFace();draw();cam=aim();paint();if(burn)candle();
  new ResizeObserver(()=>{if(moving||!$('map').clientHeight)return;cam=aim();paint()}).observe($('map'));
  if(DEMO)return;
  app.start(()=>{if(!quiet())draw()});sync();
  try{const r=await app.sb.from('household_members').select('person').eq('household_id',who.hid).eq('user_id',who.uid).maybeSingle();if(r.data&&r.data.person){person=r.data.person;write('person',person)}}catch(_){}
  if(person){const u=await app.picture(encodeURIComponent(person).replace(/%/g,'_')).catch(()=>'');if(u){face=u;setFace()}}
  weather();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){S.flat=read('flat','')===today();sync();weather()}});addEventListener('online',sync)}
boot();
if(!DEMO&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
