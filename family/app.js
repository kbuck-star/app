(function(){
const $=q=>document.querySelector(q),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),M=Model;
const Q=new URLSearchParams(location.search),DEMO=Q.get('demo')==='1',SETUP=Q.get('setup')==='1';
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* setup is signed in to separately, so a grown-up's sign-in never stays on the wall */
const app=DEMO?null:FamilyApp(SETUP?'family-setup':'family');
let V=M.blank(),pics={},demo=DEMO?{view:demoView(M),evs:[]}:null,wx=null;
let S={page:'home',mode:'week',at:0,off:[],draft:'',edit:false,say:null,half:''};

/* ---------- small pieces ---------- */
const now=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()},today=()=>M.key(new Date());
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.calendar}</svg>`;
const I=(t,d)=>`<span class="ico">${ic(iconFor(t,d))}</span>`;
const TICK='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
const person=id=>V.people.find(p=>p.id===id),name=id=>person(id)?.name||'Everyone';
const col=id=>{const i=V.people.findIndex(p=>p.id===id);return i<0?'all':'c'+i%6};
const pic=(id,c)=>!person(id)?`<span class="av ${c} all">${ic('star')}</span>`:pics[id]?`<img class="${c} ${col(id)}" data-who="${esc(id)}" src="${pics[id]}" alt="">`:`<span class="${c} ${col(id)} ini" data-who="${esc(id)}" aria-hidden="true">${esc(name(id)[0])}</span>`;
const av=(id,c='')=>pic(id,'av '+c);
const long=k=>{const d=M.day(k);return DAYS[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]};
const dn=k=>`<div class="dn">${k===today()?'Today':DAYS[M.day(k).getDay()].slice(0,3)}<b>${M.day(k).getDate()}</b></div>`;
const short=t=>t?M.clock(t).replace(':00',''):'';
const ev=(e,who=1)=>`<button class="ev ${col(e.person)}" data-ev="${esc(e.id)}">${I(e.title)}<span class="tx"><b>${esc(e.title)}</b><span>${M.clock(e.time)}${who?' · '+esc(name(e.person)):''}</span></span>${who?av(e.person,'md'):''}</button>`;
const pill=e=>`<button class="pill ${col(e.person)}" data-ev="${esc(e.id)}">${ic(iconFor(e.title))}<span><i>${short(e.time)}</i>${esc(e.title)}</span></button>`;
/* a step's own picture from HQ, so it looks the same here as in CamOS */
const J=j=>j.sym?`<span class="ico sym" aria-hidden="true">${esc(j.sym)}</span>`:I(j.title,'star');
const job=(j,big)=>`<button class="job ${big?'big1 ':''}${col(j.person)}" data-job="${esc(j.id)}" aria-pressed="${M.isDone(j,today())}"><span class="tick">${TICK}</span><span>${esc(j.title)}${M.isSkipped(j,today())?'<small>Skipped</small>':''}</span>${J(j)}</button>`;
/* only a kid's own steps can be skipped, and it asks first */
const skipBox=j=>!j||!j.id.startsWith('r-')?'':j.grown?'<p class="s">Ask a grown-up if you don’t need this step today.</p>':S.skip===j.id?`<div class="skipq"><p>Skip this step? You won’t get a point for it.</p><button class="btn" data-skipyes="${esc(j.id)}">Yes, skip it</button><button class="btn q" data-skip="">No, go back</button></div>`:`<button class="btn q skipb" data-skip="${esc(j.id)}">Skip this step</button>`;
const next=e=>`<button class="next ${col(e.person)}" data-ev="${esc(e.id)}">${I(e.title)}<span class="tx"><b>${esc(e.title)}</b><span>${M.clock(e.time)} · ${esc(name(e.person))}</span></span><span class="in">${ic('clock')}${M.until(M.mins(e.time)-now())}</span></button>`;
const WHEN={once:'Just once',day:'Every day',Morning:'Every morning',Evening:'Every evening'};
const addBtn=id=>`<button class="mini" data-add="${esc(id)}" aria-label="Add to ${esc(name(id))}’s list"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add</button>`;
const editRow=j=>`<button class="job ${col(j.person)}" data-edit="${esc(j.id)}">${I(j.title,'star')}<span>${esc(j.title)}<small>${WHEN[j.when]||''}</small></span><b class="chg">Edit</b></button>`;
/* which kids are at our house that day */
const kidsHere=k=>V.people.filter(p=>p.kind==='kid'&&!S.off.includes(p.id)).map(p=>[p,M.hereOn(V,p.id,k)]).filter(x=>x[1]);
const hereText=h=>h.from?'Here from '+short(h.from):h.to?'Here until '+short(h.to):'Here';
const here=k=>kidsHere(k).map(([p,h])=>`<span class="here ${col(p.id)}">${av(p.id,'sm')}<span><b>${esc(p.name)}</b> ${hereText(h).toLowerCase()}</span></span>`).join('');
/* one day on Home: the date, faces, then a picture and a word or two */
const dayCard=(k,i)=>{const l=M.eventsOn(V,k).filter(e=>!M.isMove(e)),h=kidsHere(k);return `<div class="dayc"><div class="dh"><span>${i?DAYS[M.day(k).getDay()].slice(0,3):'Tomorrow'}</span><b>${M.day(k).getDate()}</b>${M.freeNight(V,k)?`<i role="img" aria-label="Kid-free night">${ic('heart')}</i>`:''}</div>
${h.length?`<div class="faces">${h.map(([p,x])=>`<span class="${col(p.id)}" role="img" aria-label="${esc(p.name)} ${hereText(x).toLowerCase()}">${av(p.id,'md')}${x.from||x.to?`<small>${(x.from?'from '+short(x.from):'until '+short(x.to)).replace(/ [ap]m$/,'')}</small>`:''}</span>`).join('')}</div>`:''}
${l.slice(0,3).map(e=>`<button class="mev ${col(e.person)}" data-ev="${esc(e.id)}">${I(e.title)}<span><b>${esc(e.title)}</b>${e.time?`<small>${short(e.time)}</small>`:''}</span></button>`).join('')}${l.length>3?`<small>+${l.length-3} more</small>`:''}</div>`};
const freeTile=()=>{const k=M.nextFree(V,today());if(!k||loved())return '';const n=M.between(today(),k);return `<div class="box free"><span class="s">Next kid-free night</span><span class="din"><span class="ico">${ic('heart')}</span><b>${n?M.sleeps(n):'Tonight'}${n?`<small>${DAYS[M.day(k).getDay()]}</small>`:''}</b></span></div>`};
/* pink from when both kids have left until one is back, with the song once at the start */
const loved=()=>DEMO&&Q.get('love')==='1'||M.freeNow(V,today(),now());
function romance(){const on=loved(),t=today(),h=new Date().getHours();document.body.classList.toggle('love',on);
  if(!on){if(Sounds.playing)Sounds.stopSong();return}
  if(DEMO||!Sounds.has('song')||!Sounds.on||h<7||h>=21||!M.freeNight(V,t)||M.freeNight(V,M.add(t,-1)))return;
  try{if(localStorage.getItem('family-song')===t)return;localStorage.setItem('family-song',t)}catch(_){return}
  Sounds.song(loved,()=>draw())}
const loveBar=()=>loved()?`<div class="lovebar">${ic('heart')}<b>Kid-free time</b>${Sounds.has('song')?`<button data-song>${Sounds.playing?'Stop our song':'Play our song'}</button>`:''}</div>`:'';
const none=t=>`<p class="none">${t}</p>`;
const moveLine=(id,w)=>{const m=M.nextMove(V,id,today(),now());return m?(m.date===today()?`${m.home?'Back home':'To '+esc(m.to)} today`:`${M.sleeps(M.between(today(),m.date))} ${w} ${m.home?'home':esc(m.to)}`):''};
const lineFor=p=>moveLine(p.id,'to')||(e=>e?`${esc(e.title)} ${e.date===today()?'today':e.date===M.add(today(),1)?'tomorrow':DAYS[M.day(e.date).getDay()]}`:'')(coming(p.id)[0]);
const coming=id=>{const t=today(),to=M.add(t,7);return V.events.filter(e=>(e.person===id||!e.person)&&e.date<=to&&(e.date>t||(e.date===t&&e.time&&M.mins(e.time)>=now()))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))};
const cds=()=>{const l=V.countdowns.filter(c=>c.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);return l.length?`<div class="box"><span class="s">Looking forward to</span>${l.map(c=>{const n=M.between(today(),c.date);return `<div class="cd">${I(c.title,'star')}<strong>${n||''}</strong><span>${n?(n===1?'sleep':'sleeps')+' to ':'Today: '}${esc(c.title)}</span></div>`}).join('')}</div>`:''};
const dinner=()=>{const m=V.meals[today()];return `<button class="box" data-go="meals"><span class="s">Dinner tonight</span><span class="din">${I(m||'dinner','utensils')}<b>${m?esc(m):'Choose dinner'}</b></span></button>`};
const moon='<svg width="50" height="50" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="25" fill="var(--d)"/><path d="M31 34a13 13 0 01-6-24 14 14 0 1015 19 13 13 0 01-9 5z" fill="#fff"/></svg>';
const house='<svg width="78" height="70" viewBox="0 0 78 70" aria-hidden="true"><path d="M12 32h54v34a4 4 0 01-4 4H16a4 4 0 01-4-4z" fill="#fff"/><path d="M39 2L3 32a3 3 0 002 5h68a3 3 0 002-5z" fill="var(--d)"/><rect x="32" y="46" width="15" height="24" rx="3" fill="var(--d)"/></svg>';
const sun=n=>`<span style="color:#c98a00">${ic(n).replace('class="i"','class="i" style="width:46px;height:46px"')}</span>`;
const NAV=[['home','Home','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],['calendar','Calendar','<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'],['meals','Meals','<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21v-7M17 14c-4-1-3-11 0-11z"/>'],['shopping','Shopping','<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>'],['todo','To do','<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12l3 3 5-6"/>']];
const arrows=l=>`<div class="arrows"><button data-at="-1" aria-label="Previous ${l}"><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button data-at="1" aria-label="Next ${l}"><svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>`;

/* ---------- screens ---------- */
const P={
home(){const t=today(),d=new Date(),c=M.clock(d.getHours()+':'+d.getMinutes()).split(' '),up=M.nextUp(V,t,now()),rest=M.eventsOn(V,t).filter(e=>e!==up&&(!e.time||M.mins(e.time)>=now()));
return `<div class="top"><div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap"><div class="time">${c[0]}<span>${c[1]}</span></div><div class="date">${DAYS[d.getDay()]}<br>${d.getDate()} ${MON[d.getMonth()]}</div></div>${wx?`<div class="wx">${sun(wx.icon)}<div>${wx.t}°<small>${wx.text}</small></div></div>`:''}<button class="snd" data-sound aria-pressed="${Sounds.on}" aria-label="Sounds ${Sounds.on?'on':'off'}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/>${Sounds.on?'<path d="M16.5 9a4.5 4.5 0 010 6M19 6.5a8 8 0 010 11"/>':'<path d="M17 9.5l5 5M22 9.5l-5 5"/>'}</svg></button></div>${loveBar()}
<div class="people">${V.people.map(p=>`<button class="person ${col(p.id)}" data-go="p-${esc(p.id)}">${pic(p.id,'bust')}<span><b>${esc(p.name)}</b><span>${lineFor(p)}</span></span></button>`).join('')}</div>
<div class="now2"><section>${up?`<h2>Next up</h2>${next(up)}`:''}${rest.length?`${up?'':'<h2>Today</h2>'}`+rest.slice(0,up?1:2).map(e=>ev(e)).join('')+(rest.length>(up?1:2)?`<small>+${rest.length-(up?1:2)} more today</small>`:''):up?'':`<h2>Today</h2>${none('Nothing else on today')}`}</section>
<section class="tiles">${freeTile()}${dinner()}<button class="box" data-go="todo"><span class="s">To do today</span><span class="left">${V.people.map(p=>{const j=M.jobsOn(V,t,p.id,now());return j.length?`<span>${av(p.id,'sm')}${j.filter(x=>!M.isDone(x,t)).length||'Done'}</span>`:''}).join('')}</span></button>${cds()}</section></div>
<section><h2>Coming up</h2><div class="strip" tabindex="0" role="group" aria-label="Coming up. Swipe for more days">${Array.from({length:14},(_,i)=>dayCard(M.add(t,i+1),i)).join('')}</div></section>`},

person(id){const p=person(id);if(!p)return P.home();const t=today(),kid=p.kind==='kid',m=M.nextMove(V,id,t,now()),n=m?M.between(t,m.date):0,mine=M.eventsOn(V,t).filter(e=>e.person===id||!e.person),soon=coming(id).filter(e=>e.date>t).slice(0,4);
const pts=V.points[id],g=V.goals[id];
const hero=`<div class="hero ${col(id)}"><div class="who"><button class="tapme${S.say?.id===id?' wig':''}" data-say="${esc(id)}" aria-label="Tap ${esc(p.name)}">${pic(id,'full')}</button>${S.say?.id===id&&S.say.text?`<p class="bubble" role="status" data-n="${S.say.n}">${esc(S.say.text)}</p>`:''}<div class="nm"><h1>${esc(p.name)}</h1><p class="big" style="margin-top:6px">${moveLine(id,'until')}</p></div></div>${m&&n<=7?`<div class="nights">${moon.repeat(n)}${house}</div>`:''}</div>`;
const day=`<h2>Today</h2>${mine.map(e=>ev(e,!e.person)).join('')||none('Nothing on today')}${soon.length?`<h2 style="margin-top:12px">Next</h2>${soon.map(e=>`<div class="day" style="padding:4px 0;border:0">${dn(e.date)}<div class="pills">${pill(e)}</div></div>`).join('')}`:''}`;
const bar=(k,l)=>l?`<div class="steps ${col(id)}">${Array.from({length:l},(_,i)=>`<i class="${i<k?'on':''}"></i>`).join('')}<small>${k} of ${l} done</small></div>`:'';
if(kid){const b=M.board(V,t,id,now(),S.half),card=(x,c)=>x?`<button class="card ${c}" data-job="${esc(x.id)}" aria-pressed="false">${J(x)}<b>${esc(x.title)}</b><span class="tick">${TICK}</span></button>`:'<div class="card empty"></div>';
return hero+`<div class="kidpg"><section class="${col(id)}"><div class="hadd"><h2>My to-do list</h2><div class="seg half">${[['Morning','sun'],['Evening','moon']].map(([h,i])=>`<button data-half="${h}" aria-pressed="${b.half===h}">${ic(i)}${h}</button>`).join('')}</div>${addBtn(id)}</div>
${b.all.length?bar(b.done.length,b.all.length)+(b.now?`<div class="board"><div><h3>Now</h3>${card(b.now,'c-now')}${skipBox(b.now)}</div><div><h3>Next</h3>${card(b.next,'c-next')}</div><div><h3>Later</h3>${b.later.slice(0,3).map(x=>job(x)).join('')+(b.later.length>3?`<p class="s">+${b.later.length-3} more after that</p>`:'')||'<div class="card empty"></div>'}</div></div>`:`<div class="box" style="background:var(--f)"><b class="big">All done!</b></div>`)+(b.done.length?`<h3>Done</h3><div class="dones">${b.done.map(x=>job(x)).join('')}</div>`:''):none(b.gone?'Not home '+(b.half==='Morning'?'this morning':'this evening'):'Nothing on this list')}</section>
<section>${pts!=null?`<div class="box ${col(id)}" style="background:var(--f)"><span class="s" style="color:var(--d)">My points</span><div class="pts">${pts}</div>${g?`<div class="bar"><div style="width:${Math.max(0,Math.min(100,pts/g.at*100))}%"></div></div><span style="color:var(--d);font-weight:500">${pts<g.at?g.at-pts+' more for ':'Reached: '}${esc(g.label)}</span>`:''}</div>`:''}${day}${cds()}</section></div>`}
const j=M.jobsOn(V,t,id,now()),left=j.filter(x=>!M.isDone(x,t));
return hero+`<div class="cols"><section>${day}</section>
<section><h2 class="hadd">To do${addBtn(id)}</h2>${j.length?bar(j.length-left.length,j.length)+(left.length?`<p class="s">Do this one now</p>${job(left[0],1)}${left.length>1?`<p class="s">After that</p>${left.slice(1).map(x=>job(x)).join('')}`:''}`:`<div class="box ${col(id)}" style="background:var(--f)"><b>All done!</b></div>`)+j.filter(x=>M.isDone(x,t)).map(x=>job(x)).join(''):none('Nothing to do right now')}</section>
<section>${cds()}${dinner()}</section></div>`},

calendar(){const t=today(),vis=e=>!M.isMove(e)&&(!e.person||!S.off.includes(e.person)),wk=S.mode==='week';
const first=wk?M.add(M.monday(t),7*S.at):(d=>M.key(new Date(d.getFullYear(),d.getMonth()+S.at,1,12)))(new Date()),mid=M.day(wk?M.add(first,3):first);
let h=`<div class="top"><h1>${MON[mid.getMonth()]}${mid.getFullYear()!==new Date().getFullYear()?' '+mid.getFullYear():''}</h1>${arrows(S.mode)}<div class="chips">${V.people.map(p=>`<button class="chip ${col(p.id)}" data-off="${esc(p.id)}" aria-pressed="${!S.off.includes(p.id)}">${av(p.id,'sm')}${esc(p.name)}</button>`).join('')}</div><div class="seg">${['week','month'].map(m=>`<button data-mode="${m}" aria-pressed="${S.mode===m}">${m==='week'?'Week':'Month'}</button>`).join('')}</div></div>`;
if(wk)return h+`<div class="week">${[0,1,2,3,4,5,6].map(i=>{const k=M.add(first,i);return `<div class="wd ${k===t?'now':''}">${dn(k)}${here(k)}${M.eventsOn(V,k).filter(vis).map(e=>ev(e,0)).join('')}</div>`}).join('')}</div>`;
const start=M.monday(first),last=M.key(new Date(mid.getFullYear(),mid.getMonth()+1,0,12)),n=Math.ceil((M.between(start,last)+1)/7)*7;
return h+`<div class="month">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<b>${w}</b>`).join('')}${Array.from({length:n},(_,i)=>{const k=M.add(start,i),l=M.eventsOn(V,k).filter(vis);return `<div class="cell ${k===t?'now':''} ${k.slice(0,7)!==first.slice(0,7)?'out':''}"><div class="cd0"><em>${M.day(k).getDate()}</em>${kidsHere(k).map(([p,h])=>`<span class="kid ${col(p.id)}" role="img" aria-label="${esc(p.name)} ${hereText(h).toLowerCase()}">${av(p.id,'xs')}</span>`).join('')}</div>${l.slice(0,3).map(e=>`<button class="pill ${col(e.person)}" data-ev="${esc(e.id)}" aria-label="${esc(e.title)}, ${esc(name(e.person))}">${ic(iconFor(e.title))}<span>${esc(e.title)}</span></button>`).join('')}${l.length>3?`<small style="font-size:13px;font-weight:500;padding-left:6px">+${l.length-3} more</small>`:''}</div>`}).join('')}</div>`},

meals(){const t=today(),a=M.add(M.monday(t),7*S.at),need=needs();
return `<div class="top"><h1>${S.at===0?'Dinners this week':S.at===1?'Dinners next week':'Dinners from '+long(a).split(' ').slice(1).join(' ')}</h1>${arrows('week')}</div><div class="two"><section class="meals">${[0,1,2,3,4,5,6].map(i=>{const k=M.add(a,i),m=V.meals[k];return `<button class="meal ${k===t?'now':''}" data-meal="${k}">${dn(k)}${I(m||'dinner','utensils')}<b style="${m?'':'color:var(--soft);font-weight:500'}">${m?esc(m):'Choose dinner'}</b><small>${m?'Change':'Add'}</small></button>`}).join('')}</section>
<section>${need.length?`<div class="box"><h2>Tonight needs</h2>${need.map(x=>`<p class="din" style="font-size:18px">${I(x,'package')}${esc(x)}</p>`).join('')}</div><button class="btn" data-need>Add to shopping list</button><p class="s">Skips anything already on the list.</p>`:''}</section></div>`},

shopping(){const left=V.shopping.filter(x=>!x.done).length;return `<div class="top"><h1>Shopping</h1><span class="date">${left} to get</span></div>
<form class="add" id="addf"><input id="item" aria-label="Add an item" placeholder="Add an item" autocomplete="off" maxlength="80" value="${esc(S.draft)}"><button class="btn">Add</button></form>
<div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))">${[false,true].map(k=>`<section><h2>${k?'In the trolley':'To get'}</h2>${V.shopping.filter(x=>!!x.done===k).map(x=>`<button class="job" data-shop="${esc(x.id)}" aria-pressed="${k}"><span class="tick">${TICK}</span><span>${esc(x.name)}</span>${I(x.name,'package')}</button>`).join('')||none(k?'Nothing yet':'All done')}${k&&V.shopping.some(x=>x.done)?'<button class="btn q" data-clear>Clear these</button>':''}</section>`).join('')}</div>`},

todo(){const t=today();return `<div class="top"><h1>${S.edit?'Everything on the lists':'To do today'}</h1><button class="btn q" data-all aria-pressed="${S.edit}">${S.edit?'Done editing':'Edit lists'}</button></div><div class="four">${V.people.map(p=>{const j=M.jobsOn(V,t,p.id,now()),all=V.jobs.filter(x=>x.person===p.id);return `<section><h2>${av(p.id,'lg')}${esc(p.name)}<small>${!S.edit&&j.length?j.filter(x=>M.isDone(x,t)).length+' of '+j.length:''}</small></h2>${(S.edit?all.map(editRow):j.map(x=>job(x))).join('')||none(!S.edit&&M.away(V,p.id,t,now())?'Not home today':S.edit?'Nothing on this list':'Nothing to do right now')}${addBtn(p.id)}</section>`}).join('')}</div>`}};
const needs=()=>V.ideas.find(x=>x.title===V.meals[today()])?.needs||[];

/* ---------- drawing ---------- */
let lastHtml='';
function draw(top){
  V=DEMO?M.applyEvents(demo.view,demo.evs):M.applyEvents(app.view,app.pending());
  if(V.people.length)V.events=[...V.events,...M.paydays((DEMO?V:app.settings).paydays,M.add(today(),-60),M.add(today(),180))];
  $('nav').innerHTML=NAV.map(([k,l,p])=>`<button data-go="${k}" ${k===S.page?'aria-current="page"':''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${l}</button>`).join('');
  romance();
  let h=S.page.startsWith('p-')?P.person(S.page.slice(2)):(P[S.page]||P.home)();
  if(!V.people.length)h='<h1>Nearly there</h1><p class="big">Waiting for HQ to send the family’s calendar. Open HQ on the computer once.</p>';
  if(DEMO)h+='<p class="note">Sample family. Nothing here is saved.</p>';else if(!app.online)h+='<p class="off">Offline. Ticks are kept here and sent when the internet is back.</p>';
  if(h!==lastHtml||top){const f=document.activeElement?.id==='item',at=f&&$('#item').selectionStart;const sx=top?0:$('.strip')?.scrollLeft||0;$('main').innerHTML=lastHtml=h;if(sx&&$('.strip'))$('.strip').scrollLeft=sx;if(f&&$('#item')){$('#item').focus();$('#item').setSelectionRange(at,at)}}
  if(top)$('main').scrollTop=0;
}
function go(p){S.half='';if(p==='chores')p='todo';if(p!=='todo')S.edit=false;if(S.say&&p!=='p-'+S.say.id)S.say=null;S.page=p==='person'||!(P[p]||p.startsWith('p-'))?'home':p;S.at=0;draw(1)}
function send(kind,payload){if(DEMO){demo.evs.push({kind,payload})}else app.send(kind,payload);draw()}
const dlg=$('#dlg'),show=h=>{dlg.innerHTML=`<form method="dialog">${h}</form>`;dlg.showModal()};
const addItem=n=>send('shop_add',{id:crypto.randomUUID(),name:n});
const setMeal=(k,m)=>{dlg.close();if(m&&m!==V.meals[k])send('meal_set',{date:k,meal:m})};

document.addEventListener('click',e=>{if(e.target===dlg)return dlg.close();const b=e.target.closest('button');if(!b)return;const d=b.dataset,back=q=>$(q)?.focus({preventScroll:true}),esq=s=>CSS.escape(s);
  if(d.go){if(d.go.startsWith('p-'))say(d.go.slice(2));if(location.hash==='#'+encodeURIComponent(d.go))go(d.go);else location.hash=encodeURIComponent(d.go)}
  else if(d.job){const j=V.jobs.find(x=>x.id===d.job);if(!j)return;const was=M.isDone(j,today());if(!was)Sounds.bubbles(b);send(was?'chore_undo':'chore_done',{job:j.id,date:today()});if(!was&&(person(j.person)?.kind==='kid'?M.board(V,today(),j.person,now(),S.half).all:M.jobsOn(V,today(),j.person,now())).every(x=>M.isDone(x,today())))person(j.person)?.kind==='kid'?Sounds.goat():Sounds.chime();back(`[data-job="${esq(j.id)}"]`);
    if(!was)document.querySelectorAll(`.full,h2 [data-who="${esq(j.person)}"]`).forEach(x=>x.classList.add('bob'))}
  else if('skip' in d){const was=S.skip;S.skip=d.skip;S.skipAt=Date.now();draw();back(d.skip?'[data-skip=""]':`[data-skip="${esq(was||'')}"]`)}
  else if(d.skipyes){if(Date.now()-S.skipAt<700)return;const j=V.jobs.find(x=>x.id===d.skipyes);S.skip='';if(!j||j.grown||M.isDone(j,today()))return draw();send('chore_done',{job:j.id,date:today(),skip:true});
    const all=M.board(V,today(),j.person,now(),S.half).all;if(all.every(x=>M.isDone(x,today()))&&all.some(x=>!M.isSkipped(x,today())))Sounds.goat()}
  else if(d.say){say(d.say);draw();back(`[data-say="${esq(d.say)}"]`)}
  else if(d.add)todoForm(null,d.add);
  else if(d.edit){const j=V.jobs.find(x=>x.id===d.edit);if(j)todoForm(j)}
  else if('save' in d){e.preventDefault();saveTodo(d.save)}
  else if(d.drop){if(!d.sure){d.sure=1;b.textContent='Tap again to remove it'}else{dlg.close();send('todo_remove',{job:d.drop})}}
  else if(d.half){S.half=d.half;draw();back(`[data-half="${d.half}"]`)}
  else if('song' in d){if(Sounds.playing)Sounds.stopSong();else{if(!Sounds.on)Sounds.toggle();Sounds.song(()=>true,()=>draw())}draw()}
  else if('sound' in d){Sounds.toggle();draw();back('[data-sound]');if(Sounds.on)Sounds.chime()}
  else if('all' in d){S.edit=!S.edit;draw();back('[data-all]')}
  else if(d.shop){const x=V.shopping.find(x=>x.id===d.shop);if(x){if(!x.done)Sounds.bubbles(b);send('shop_tick',{id:x.id,done:!x.done});back(`[data-shop="${esq(x.id)}"]`)}}
  else if('clear' in d)send('shop_clear',{ids:V.shopping.filter(x=>x.done).map(x=>x.id)});
  else if('need' in d){const have=V.shopping.map(x=>x.name.toLowerCase());needs().filter(n=>!have.includes(n.toLowerCase())).forEach(addItem);location.hash='shopping'}
  else if(d.off){S.off=S.off.includes(d.off)?S.off.filter(x=>x!==d.off):[...S.off,d.off];draw();back(`[data-off="${esq(d.off)}"]`)}
  else if(d.mode){S.mode=d.mode;S.at=0;draw();back(`[data-mode="${d.mode}"]`)}
  else if(d.at){S.at+=+d.at;draw();back(`[data-at="${d.at}"]`)}
  else if(d.ev){const x=V.events.find(x=>x.id===d.ev);if(x)show(`<div class="who ${col(x.person)}">${av(x.person)}<h2 style="font-size:26px">${esc(x.title)}</h2><span style="margin-left:auto">${I(x.title)}</span></div><p style="font-size:19px">${long(x.date)}, ${M.clock(x.time).toLowerCase()}<br>${esc(name(x.person))}${x.note?'<br>'+esc(x.note):''}</p><button class="btn">Done</button>`)}
  else if(d.meal)show(`<h2>Dinner on ${long(d.meal)}</h2><div class="opts">${V.ideas.map(f=>`<button type="button" data-pick="${d.meal}" value="${esc(f.title)}">${I(f.title,'utensils')}${esc(f.title)}</button>`).join('')}</div><input id="own" aria-label="Something else" placeholder="Something else" maxlength="80" autocomplete="off"><button class="btn" data-own="${d.meal}">Save</button>`);
  else if(d.pick)setMeal(d.pick,b.value);
  else if(d.own){e.preventDefault();setMeal(d.own,$('#own').value.trim())}
});
/* a to-do, new or being changed */
function todoForm(j,who){const ask=(n,l,o,on)=>`<fieldset><legend>${l}</legend>${o.map(([v,t])=>`<label class="pick"><input type="radio" name="${n}" value="${esc(v)}" ${v===on?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>`;
  show(`<h2>${j?'Change this to-do':'Add a to-do'}</h2><input id="tdt" aria-label="What needs doing" placeholder="What needs doing?" maxlength="100" autocomplete="off" value="${esc(j?.title)}">${ask('who','Who',V.people.map(p=>[p.id,esc(p.name)]),j?.person||who)}${ask('when','How often',Object.entries(WHEN),j?.when||'once')}<button class="btn" data-save="${esc(j?.id)}">Save</button>${j?`<button type="button" class="btn q" data-drop="${esc(j.id)}">Remove</button>`:''}`);if(!j)$('#tdt').focus()}
function saveTodo(old){const title=$('#tdt').value.trim(),who=dlg.querySelector('[name=who]:checked')?.value,when=dlg.querySelector('[name=when]:checked')?.value,j=V.jobs.find(x=>x.id===old);
  if(!title||!who||!when)return $('#tdt').focus();dlg.close();
  const same=j&&M.todoId(j.when,'','').slice(0,2)===M.todoId(when,'','').slice(0,2),job=same?j.id:M.todoId(when,who,crypto.randomUUID());
  if(j&&!same)send('todo_remove',{job:j.id});if(!same||j.title!==title||j.person!==who||j.when!==when)send('todo_save',{job,person:who,title,when});
  /* if it isn't due right now, show the whole list so it doesn't seem lost */
  if(S.page==='p-'+who&&person(who)?.kind==='kid'&&(when==='Morning'||when==='Evening')){S.half=when;draw()}
  else if(!M.jobsOn(V,today(),who,now()).some(x=>x.id===job)){S.edit=true;if(S.page!=='todo')location.hash='todo';else draw()}}

/* bobbleheads wiggle and say one of their lines, like they do in HQ */
let sayT=0;
function say(id){const l=V.says?.[id]||[],was=S.say?.id===id?S.say.text:'',pool=l.length>1?l.filter(x=>x!==was):l,text=pool[Math.floor(Math.random()*pool.length)]||'';
  S.say={id,text,n:(S.say?.n||0)+1};clearTimeout(sayT);sayT=setTimeout(()=>{S.say=null;if(!dlg.open)draw()},text?6500:900);
  try{speechSynthesis.cancel();if(text&&Sounds.on){const u=new SpeechSynthesisUtterance(text.replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F\u200D]/gu,'')),vs=speechSynthesis.getVoices(),p=V.voices?.[id]||[.95,1.1];u.lang='en-AU';u.rate=p[0];u.pitch=p[1];const v=vs.find(v=>/en-AU/i.test(v.lang))||vs.find(v=>/^en-GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}}catch(_){}}

document.addEventListener('input',e=>{if(e.target.id==='item')S.draft=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id!=='addf')return;e.preventDefault();const n=S.draft.trim();S.draft='';if(n)addItem(n);else draw();$('#item').value='';$('#item').focus()});
addEventListener('hashchange',()=>go(decodeURIComponent(location.hash.slice(1))||'home'));

/* ---------- being a wall display ---------- */
let touched=Date.now();
function tick(){
  if(!dlg.open)draw();
  const idle=Date.now()-touched,h=new Date().getHours();
  if(idle>120000){if(dlg.open)dlg.close();S.draft='';if(S.page!=='home'||S.at)location.hash==='#home'?go('home'):location.hash='home';else if($('.strip')?.scrollLeft)$('.strip').scrollTo({left:0,behavior:'smooth'})}
  $('#night').hidden=!((h>=21||h<6)&&idle>60000);
}
['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{touched=Date.now();$('#night').hidden=true},true));
let lock=null;async function awake(){try{if(!lock&&document.visibilityState==='visible'){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}}catch(_){}}
document.addEventListener('visibilitychange',()=>{awake();if(document.visibilityState==='visible')draw()});addEventListener('pointerdown',awake);
async function weather(){const p=(DEMO?V:app.settings).place;if(!p||!isFinite(p.lat)||!isFinite(p.lon))return;
  try{const r=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${+p.lat}&longitude=${+p.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max&timezone=auto&forecast_days=1`)).json(),c=r.current.weather_code;
    const w=c<=1?['Sunny','sun']:c<=3?['Cloudy','cloud']:c<=48?['Foggy','cloud']:c<=67||(c>=80&&c<=82)?['Rain','cloud-rain']:c<=77||c<=86?['Snow','snowflake']:['Storms','cloud-lightning'];
    const night=new Date().getHours()>=19||new Date().getHours()<5;wx={t:Math.round(r.current.temperature_2m),icon:night&&w[1]==='sun'?'moon':w[1],text:`${night&&w[0]==='Sunny'?'Clear':w[0]}, top of ${Math.round(r.daily.temperature_2m_max[0])}°`};draw()}catch(_){}}

/* ---------- sign-in and pictures ---------- */
const gate=h=>{$('#app').hidden=true;$('#app').style.display='none';$('#gate').hidden=false;$('#gate').innerHTML=h};
const slug=id=>encodeURIComponent(id).replace(/%/g,'_');
function signIn(err){gate(`<h1>${SETUP?'Family wall setup':'Family wall'}</h1><p>${SETUP?'Sign in with your own HQ email and password.':'Sign in with the family iPad’s own email and password. You only do this once.'}</p><form id="inf"><label>Email<input id="em" type="email" autocomplete="username" autocapitalize="off" required></label><label>Password<input id="pw" type="password" autocomplete="current-password" required></label><button class="btn">Sign in</button></form>${err?`<p class="err" role="alert">${esc(err)}</p>`:''}`);
  $('#inf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;b.textContent='Signing in…';try{await app.signIn($('#em').value.trim(),$('#pw').value);boot()}catch(_){signIn(navigator.onLine?'That email and password didn’t match. Try again.':'There’s no internet. Connect, then try again.')}}}
const stop=(h,p)=>{gate(`<h1>${h}</h1><p>${p}</p><button class="btn" id="so">Sign out</button>`);$('#so').onclick=async()=>{await app.signOut();location.reload()}};
async function shrink(file){const b=await createImageBitmap(file),k=Math.min(1,600/b.height),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/webp',.9))}
function setup(){V=M.blank(app.view);gate(`<h1>Family pictures</h1><p>${V.people.length?'Choose a picture for each person. They stay private to your household.':'HQ hasn’t sent the family’s list yet. Open HQ once, then come back.'}</p>${V.people.map((p,i)=>`<label>${esc(p.name)}<input type="file" accept="image/*" data-i="${i}"></label>`).join('')}<p id="msg" role="status"></p><button class="btn" id="so">Finish and sign out</button>`);
  $('#gate').onchange=async e=>{const p=V.people[e.target.dataset.i],f=e.target.files?.[0];if(!p||!f)return;$('#msg').textContent='Saving…';try{await app.savePicture(slug(p.id),await shrink(f));$('#msg').textContent=p.name+'’s picture is saved.'}catch(x){$('#msg').textContent='That didn’t save: '+(x.message||'try again')}};
  $('#so').onclick=async()=>{await app.signOut();location.href=location.pathname}}
async function loadPics(){for(const p of V.people)if(!pics[p.id]){const u=await app.picture(slug(p.id)).catch(()=>'');if(u)pics[p.id]=u}draw()}
async function loadSounds(){for(const n of ['goat','song'])if(!Sounds.has(n)){const b=await app.file(n+'.m4a').catch(()=>null);if(b)Sounds.load(n,await b.arrayBuffer())}draw()}
async function boot(){
  if(!DEMO){let c;try{c=await app.who()}catch(_){gate('<h1>Can’t connect</h1><p>Check the internet, then try again.</p><button class="btn" onclick="location.reload()">Try again</button>');return}
    if(!c)return signIn();
    if(SETUP){if(c.role!=='owner')return stop('Only the HQ owner can do this','This account can’t add family pictures.');await app.refresh();return setup()}
    if(c.role!=='family')return stop('Use the iPad’s own sign-in','This screen stays signed in where everyone can use it, so it only opens with the family iPad’s account.');
    $('#gate').hidden=true;$('#gate').innerHTML='';$('#app').hidden=false;$('#app').style.display=''}
  go(decodeURIComponent(location.hash.slice(1))||'home');
  if(!DEMO){let had='';app.start(()=>{if(!dlg.open)draw();const now_=V.people.map(p=>p.id).join();if(now_!==had){had=now_;loadPics();loadSounds();weather()}})}
  setInterval(tick,10000);setInterval(weather,18e5);if(!DEMO)setInterval(()=>{loadPics();loadSounds()},3e5);weather();awake();
}
boot();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
