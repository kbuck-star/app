/* Runs inside HQ for grown-ups. It does two jobs for the family wall on the iPad:
   1. writes a trimmed copy of today's and coming plans (family_views)
   2. brings in what was tapped on the iPad (family_events)
   The trimmed copy is built from a short list of what IS shared. Anything not named here never leaves HQ:
   no notes, outcomes, locations, reasons, reports, medicines, money, tasks for providers or court. */
(function(){
const FAMILY_KINDS=['chore_done','chore_undo','shop_add','shop_tick','shop_clear','meal_set','todo_save','todo_remove'];
const THERAPY={'Speech pathology':'Speech therapy'},PLAIN={'Work shift':'Work','RDO / leave':'Day off'},AS_WRITTEN=['School','Social / family time','Support / carer'];
const MEALS=['Spaghetti bolognese','Tacos','Chicken wraps','Fried rice','Fish and chips','Homemade pizza','Roast chicken','Leftovers'];
const list=x=>Array.isArray(x)?x:[];
const due=(x,d)=>(typeof module==='object'&&module.exports?require('../family/model.js'):window.Model).due(x,d);
/* H: HQ's own functions, passed in so this can be tested */

/* what an appointment is called on the wall, or null to leave it off */
function wallEvent(e,H){
  if(e.countdown||['Cancelled','Did not attend'].includes(e.attendance))return null;
  const kid=list(H.db.children).find(c=>c.id===e.child),adult=[...list(e.familyAttendees),e.person].find(n=>H.people().includes(n))||'';
  let title,note='';
  if(['Medical','NDIS / therapy'].includes(e.type)){
    if(!(kid||e.child==='all')||String(e.visitType||'').startsWith('Parent consultation'))return null;
    const d=e.discipline,known=d&&!/^(other|not specified|not recorded)$/i.test(d);
    title=known?THERAPY[d]||d:'Appointment';
    const m=/^(.{2,40}?) — /.exec(e.title||'');if(m&&m[1]!==d)note='With '+m[1];
  }else if(e.pickupRule){title='School pickup';note=e.person?H.short(e.person)+' picks up':''}
  else if(PLAIN[e.type])title=PLAIN[e.type];
  else if(AS_WRITTEN.includes(e.type))title=String(e.title||'').slice(0,80);
  else return null;
  if(!title)return null;
  return {title,note,person:kid?kid.name:e.child==='all'?'':adult,time:/time unknown/i.test(e.title||'')?'':e.start.slice(11,16)};
}

function familyView(H){
  const db=H.db,DAY=864e5,t=H.today(),t0=H.dayStart(t),a=t0-14*DAY,b=t0+120*DAY,kids=list(db.children).map(c=>c.name),day=n=>H.iso(n).slice(0,10);
  const people=[...kids,...H.people().filter(n=>!kids.includes(n)).reverse()].map(n=>({id:n,name:kids.includes(n)?n:H.short(n),kind:kids.includes(n)?'kid':'grown'}));
  const events=[];
  for(const e of H.eventsBetween(a,b)){const w=wallEvent(e,H);if(!w)continue;const s=H.parse(e.start),end=H.parse(e.end);
    if(end-s>=DAY){for(let d=Math.max(H.dayStart(e.start),a),i=0;d<end&&d<b&&i<60;d+=DAY,i++)events.push({id:e.id+'-'+i,...w,date:day(d),time:''})}
    else events.push({id:e.id,...w,date:e.start.slice(0,10)})}
  const moves={};
  for(const c of list(db.children)){let last=null;moves[c.name]=[];
    for(const p of H.slices(c.id,'Planned',a,b)){if(p.home===last)continue;
      const m={date:day(p.s),time:H.iso(p.s).slice(11,16),to:p.home===0?'Home':H.house(c.name,p.home),home:p.home===0};moves[c.name].push(m);
      if(last!==null)events.push({id:'move-'+c.id+'-'+m.date,date:m.date,time:m.time,title:m.home?'Back home':'To '+m.to,person:c.name,note:''});last=p.home}}
  const countdowns=[];
  for(let i=0;i<120;i++){const d=day(t0+i*DAY);for(const x of H.occasionsOn(d)){const title=String(H.occasionLabel(x)).slice(0,80);
    if(countdowns.every(c=>c.title!==title))countdowns.push({date:d,title});if(!x.countdown)events.push({id:'occ-'+x.id+'-'+d,date:d,time:'',title,person:'',note:''})}}
  for(const x of list(db.profileCountdowns))if(x.date>=t&&kids.includes(x.person))countdowns.push({date:x.date,title:x.title});
  const jobs=[];
  for(const r of list(db.routines))jobs.push({id:'r-'+r.id,person:r.person,title:r.title,part:r.period,when:r.period,award:r.food?0:1,only:r.only||'',sym:r.symbol&&r.symbol!=='✓'?r.symbol:'',done:list(db.routineChecks).some(c=>c.step===r.id&&c.date===t)?[t]:[],skip:list(db.routineChecks).some(c=>c.step===r.id&&c.date===t&&c.skip)?[t]:[],grown:r.skipBy==='hq'});
  for(const q of list(db.quests))if(q.frequency!=='repeat')jobs.push({id:'q-'+q.id,person:q.person,title:q.title,part:'',when:'day',award:Number(q.award)||1,done:list(db.points).some(p=>p.quest===q.id&&p.amount>0&&String(p.when).startsWith(t))?[t]:[]});
  for(const x of list(db.homeTasks)){const done=H.taskDone(x),doneToday=done&&String(x.updated||'').startsWith(t);if(done&&!doneToday||x.due&&x.due.slice(0,10)>t)continue;
    for(const n of H.taskOwners(x))if(people.some(p=>p.id===n))jobs.push({id:'t-'+x.id+'-'+n,person:n,title:x.title,part:'',when:'once',award:0,done:done?[t]:[]})}
  const points={},goals={};
  for(const n of kids){points[n]=H.balance(n);const g=H.reward(n);if(g&&g.threshold>0)goals[n]={at:g.threshold,label:g.title}}
  /* what each bobblehead says when tapped: HQ's own lines */
  const says={},voices={},src=H.says?H.says():{};
  for(const p of people){const l=list(src.says&&src.says[p.id]).filter(x=>typeof x==='string').slice(0,60);if(l.length)says[p.id]=l;const v=src.voices&&src.voices[p.id];if(Array.isArray(v))voices[p.id]=v}
  const meals={},past=[];
  for(const m of list(db.wallMeals)){if(m.date>=day(t0-14*DAY))meals[m.date]=m.title;if(!past.includes(m.title))past.push(m.title)}
  return {v:1,people,events:events.sort((x,y)=>(x.date+x.time).localeCompare(y.date+y.time)),moves,jobs,points,goals,meals,says,voices,
    ideas:[...new Set([...past.slice(-20).reverse(),...MEALS])].map(title=>({title,needs:[]})),
    shopping:list(db.shopping).map(x=>({id:x.id,name:x.title,done:!!x.done})),countdowns:countdowns.sort((x,y)=>x.date.localeCompare(y.date)).slice(0,8)};
}

/* Lay iPad taps into HQ's records. New records take their id from the tap, so if two grown-ups'
   HQs bring in the same tap they make the same record, not two. */
function applyFamilyEvents(H,evs){
  const db=H.db,okId=s=>/^[a-zA-Z0-9_-]{1,80}$/.test(s||''),okDate=s=>/^\d{4}-\d\d-\d\d$/.test(s||''),txt=(s,n)=>String(s||'').trim().slice(0,n);
  for(const k of ['routineChecks','points','shopping','homeTasks','wallMeals'])if(!Array.isArray(db[k]))db[k]=[];
  const put=(k,x)=>{if(!db[k].some(y=>y.id===x.id))db[k].push(x)};
  let n=0;
  for(const e of evs){if(!okId(e.id)||!FAMILY_KINDS.includes(e.kind)||!e.created_at)continue;
    const p=e.payload||{},eid='w-'+e.id,at=H.local(e.created_at);
    if(e.kind==='chore_done'||e.kind==='chore_undo'){
      if(!okDate(p.date))continue;const want=e.kind==='chore_done',kind=String(p.job||'').slice(0,2),id=String(p.job||'').slice(2),when=at.slice(0,10)===p.date?at:p.date+'T12:00';
      if(kind==='r-'){const r=list(db.routines).find(x=>x.id===id);if(!r||(p.skip&&r.skipBy==='hq'))continue;
        const key=r.person+'|'+r.period+'|'+p.date,mine=list(db.routines).filter(x=>x.person===r.person&&x.period===r.period&&due(x,p.date)),has=s=>db.routineChecks.some(c=>c.step===s&&c.date===p.date),skipped=s=>db.routineChecks.some(c=>c.step===s&&c.date===p.date&&c.skip);
        /* a skipped step that gets done after all becomes an ordinary tick */
        if(want&&!p.skip&&skipped(id))db.routineChecks=db.routineChecks.filter(c=>!(c.step===id&&c.date===p.date));
        if(want&&!has(id)){put('routineChecks',{id:eid,step:id,date:p.date,event:e.id,from:'iPad',...(p.skip?{skip:true}:{})});
          if(!r.food&&!p.skip){put('points',{id:eid,person:r.person,when,amount:1,label:'Routine step: '+r.title,kind:'routine-step',event:e.id});n++}
          if(mine.length&&mine.every(x=>has(x.id))&&mine.some(x=>!skipped(x.id))&&!db.points.some(x=>x.kind==='routine'&&x.routine===key))put('points',{id:'wr-'+key.replace(/[^a-zA-Z0-9-]/g,'-'),person:r.person,when,amount:1,label:r.period+' routine done',kind:'routine',routine:key})}
        else if(!want&&has(id)){const c=db.routineChecks.filter(c=>c.step===id&&c.date===p.date).map(c=>c.event).filter(Boolean);
          db.routineChecks=db.routineChecks.filter(c=>!(c.step===id&&c.date===p.date));db.points=db.points.filter(x=>!(x.kind==='routine-step'&&c.includes(x.event))&&!(x.kind==='routine'&&x.routine===key))}
      }else if(kind==='q-'){const q=list(db.quests).find(x=>x.id===id);if(!q)continue;const got=x=>x.quest===id&&x.person===q.person&&x.amount>0&&String(x.when).startsWith(p.date);
        if(want&&!db.points.some(got)){put('points',{id:eid,person:q.person,when,amount:Number(q.award)||1,label:q.title,quest:id,event:e.id});n++}
        else if(!want)db.points=db.points.filter(x=>!got(x))
      }else if(kind==='t-'){const x=db.homeTasks.find(x=>id===x.id||id.startsWith(x.id+'-'));if(x&&H.taskDone(x)!==want){x.status=want?'Complete':'To do';x.done=want;x.updated=at}}
    }else if(e.kind==='todo_save'||e.kind==='todo_remove'){
      const kind=String(p.job||'').slice(0,2),title=txt(p.title,100),who=p.person,save=e.kind==='todo_save';let id=String(p.job||'').slice(2);
      if(!okId(id)||save&&(!title||!H.people().includes(who)))continue;
      if(kind==='r-'||kind==='q-'){const k=kind==='r-'?'routines':'quests';if(!Array.isArray(db[k]))db[k]=[];
        if(!save){db[k]=db[k].filter(x=>x.id!==id);continue}
        if(kind==='r-'&&!['Morning','Evening'].includes(p.when))continue;
        const x=db[k].find(x=>x.id===id),set=kind==='r-'?{person:who,title,period:p.when}:{person:who,title};
        if(x)Object.assign(x,set);else db[k].push(kind==='r-'?{id,...set,symbol:'✓'}:{id,...set,frequency:'daily',award:1})
      }else if(kind==='t-'){
        const x=db.homeTasks.find(x=>id===x.id||id.startsWith(x.id+'-')),was=x?id.slice(x.id.length+1):'';
        if(x){const o=H.taskOwners(x).filter(n=>n!==was&&n!==who);if(save){o.push(who);x.title=title}
          if(!o.length)db.homeTasks=db.homeTasks.filter(y=>y!==x);else{x.owners=o;x.owner=o.join(' & ')}x.updated=at}
        else if(save){if(id.endsWith('-'+who))id=id.slice(0,-who.length-1);if(okId(id))db.homeTasks.push({id,title,owners:[who],owner:who,status:'To do',done:false,priority:'Normal',due:'',notes:'',updated:at})}
      }
    }else if(e.kind==='shop_add'){const name=txt(p.name,160);if(okId(p.id)&&name)put('shopping',{id:p.id,title:name,done:false,created:at})}
    else if(e.kind==='shop_tick'){const x=db.shopping.find(x=>x.id===p.id);if(x&&x.done!==!!p.done){x.done=!!p.done;x.checkedAt=x.done?at:''}}
    else if(e.kind==='shop_clear'){const ids=list(p.ids);db.shopping=db.shopping.filter(x=>!ids.includes(x.id))}
    else if(e.kind==='meal_set'){const m=txt(p.meal,80);if(!okDate(p.date)||!m)continue;const x=db.wallMeals.find(x=>x.id==='meal-'+p.date);if(x)x.title=m;else db.wallMeals.push({id:'meal-'+p.date,date:p.date,title:m})}
  }
  return n;
}
if(typeof module==='object'&&module.exports){module.exports={familyView,applyFamilyEvents,wallEvent};return}

/* ---------- inside HQ ---------- */
const L=window.HQ_LINK;if(!L||L.C.role==='kid')return;const sb=L.sb,C=L.C;
/* these are HQ's own functions; they exist once its page has loaded */
const hq=()=>({get db(){return db},today,parse,iso,dayStart,eventsBetween,slices,occasionsOn,occasionLabel,taskDone,taskOwners,people:familyPeople,short:shortFunName,house:profileHomeLabel,balance:rewardBalance,reward:rewardFor,says:sayings,
  local:s=>{const p=new Intl.DateTimeFormat('sv-SE',{timeZone:TZ,dateStyle:'short',timeStyle:'medium'}).format(new Date(s));return p.replace(' ','T').slice(0,16)}});
/* the lines are written inside HQ's private page, so they are read from there and never kept in this public file */
let lines=null;
function sayings(){if(lines)return lines;lines={};
  try{const t=[...document.scripts].map(s=>s.src?'':s.textContent).find(s=>s.includes('var SAYS={')&&s.includes('var VOICE={'));if(!t)return lines;
    const a=t.indexOf('var SAYS='),b=t.indexOf('var last=',a);lines=new Function(t.slice(a,b)+';return {says:SAYS,voices:VOICE}')()}catch(e){lines={}}
  return lines}
/* HQ's own sounds, copied once from its private page to the family's private store so the iPad can play them */
let sounds=false;
async function sendSounds(){if(sounds||C.role!=='owner')return;sounds=true;
  const l=await sb.storage.from('family').list(C.hid);if(l.error)throw l.error;const have=l.data.map(x=>x.name);
  for(const [v,name] of [['GOAT_CLIP','goat.m4a'],['SONG','song.m4a']]){if(have.includes(name))continue;
    const s=[...document.scripts].find(s=>!s.src&&s.textContent.includes('var '+v+"='data:audio/")),m=s&&new RegExp('var '+v+"='(data:audio/[^']+)'").exec(s.textContent);if(!m)continue;
    const r=await sb.storage.from('family').upload(C.hid+'/'+name,await (await fetch(m[1])).blob(),{contentType:'audio/mp4'});if(r.error)throw r.error}}
let busy=false,last='';
const typing=()=>{const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))||!!document.querySelector('dialog[open]')};
async function writeView(H){const data=familyView(H),s=JSON.stringify(data);if(s===last)return;
  const r=await sb.from('family_views').upsert({household_id:C.hid,data,updated_at:new Date().toISOString(),updated_by:C.uid},{onConflict:'household_id'});if(r.error)throw r.error;last=s}
async function run(){
  if(busy||document.visibilityState!=='visible')return;busy=true;
  try{const H=hq();
    const q=typing()?{data:[]}:await sb.from('family_events').select('id,kind,payload,created_at').eq('household_id',C.hid).in('kind',FAMILY_KINDS).is('processed_at',null).order('created_at').limit(500);
    if(q.error)throw q.error;
    if(q.data.length&&typing()){await writeView(H);return}
    let n=0;
    if(q.data.length){n=applyFamilyEvents(H,q.data);save();render();await L.push();if(L.dirty())return}
    /* the new copy goes up before the taps are marked as done, so nothing blinks on the iPad */
    await writeView(H);
    if(q.data.length){const w=await sb.from('family_events').update({processed_at:new Date().toISOString(),processed_by:C.uid}).in('id',q.data.map(e=>e.id)).is('processed_at',null);if(w.error)throw w.error}
    if(n)L.toast('⭐ '+n+' ticked off on the iPad');
  }catch(e){console.warn('Family wall:',e&&e.message)}finally{busy=false}
}
window.addEventListener('load',()=>{setTimeout(run,3000);setTimeout(()=>sendSounds().catch(e=>console.warn('Family sounds:',e&&e.message)),6000)});setInterval(run,30000);
document.addEventListener('visibilitychange',run);
})();
