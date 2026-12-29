/* Family wall: the rules, with no screen and no network, so they can be tested on their own.

   The view is a trimmed copy that HQ writes. It never holds health records, plans or money.
   { people:[{id,name,kind:'kid'|'grown'}],
     events:[{id,date:'2027-02-02',time:'09:30'|'',title,person:id|'',note}],
     moves:{personId:[{date,time,to,home:true|false}]},          next house changes, in date order
     jobs:[{id,person,title,part:'Morning'|'Evening'|'',when:'Morning'|'Evening'|'day'|'once',award:1,days:[0-6]|null,only:'school'|'home'|'',sym:'🍞',done:['2027-02-02'],skip:['2027-02-02'],grown:true}],
     says:{personId:['…']}, voices:{personId:[rate,pitch]},
     points:{personId:27}, goals:{personId:{at:50,label}},
     meals:{'2027-02-02':'Tacos'}, ideas:[{title,needs:[]}],
     shopping:[{id,name,done}], countdowns:[{date,title}], place:{lat,lon} }

   Taps are events: {id,kind,payload,created_at}. applyEvents lays the ones HQ has not picked up
   yet over the view. Applying the same event twice must change nothing. */
(function(root){
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const day=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(k,n)=>{const d=day(k);d.setDate(d.getDate()+n);return key(d)};
const between=(a,b)=>Math.round((day(b)-day(a))/864e5);
const monday=k=>add(k,-((day(k).getDay()+6)%7));
const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const clock=t=>{if(!t)return 'All day';const[h,m]=t.split(':').map(Number);return (h%12||12)+':'+pad(m)+(h<12?' am':' pm')};
const list=x=>Array.isArray(x)?x:[];

function blank(v){v=v&&typeof v==='object'?v:{};return Object.assign({},v,{people:list(v.people),events:list(v.events),moves:v.moves||{},jobs:list(v.jobs),points:v.points||{},goals:v.goals||{},meals:v.meals||{},ideas:list(v.ideas),shopping:list(v.shopping),countdowns:list(v.countdowns)})}

/* Queensland state school terms (first and last day) and the weekdays school is shut inside them. Add a year when it is published. */
const TERMS=[['2026-01-27','2026-04-02'],['2026-04-20','2026-06-26'],['2026-07-13','2026-09-18'],['2026-10-06','2026-12-11'],
 ['2027-01-27','2027-03-25'],['2027-04-12','2027-06-25'],['2027-07-12','2027-09-17'],['2027-10-05','2027-12-10'],
 ['2028-01-24','2028-03-31'],['2028-04-18','2028-06-23'],['2028-07-10','2028-09-15'],['2028-10-03','2028-12-08'],
 ['2029-01-22','2029-03-29'],['2029-04-16','2029-06-22'],['2029-07-09','2029-09-14'],['2029-10-02','2029-12-07']];
const SHUT=['2026-05-04','2026-09-04','2027-04-26','2027-05-03','2027-09-03','2028-01-26','2028-04-25','2028-05-01','2028-09-01','2029-01-26','2029-04-25','2029-05-07','2029-08-31'];
const schoolDay=k=>{const w=day(k).getDay();return w>0&&w<6&&!SHUT.includes(k)&&TERMS.some(([a,b])=>k>=a&&k<=b)};
/* a step can be for school days only ('school'), for every other day ('home'), or for any day */
const due=(x,k)=>!x.only||(x.only==='school')===schoolDay(k);

function applyEvents(view,evs){
  const v=JSON.parse(JSON.stringify(blank(view)));
  for(const e of evs){const p=e.payload||{};
    if(e.kind==='chore_done'||e.kind==='chore_undo'){
      const j=v.jobs.find(x=>x.id===p.job);if(!j||!p.date)continue;
      /* skipped counts as finished but gives no point. Doing it after all turns the skip into a tick. */
      if(p.skip&&j.grown)continue;
      j.done=list(j.done);const was=j.done.includes(p.date),want=e.kind==='chore_done',skipped=isSkipped(j,p.date);
      if(was===want&&!(want&&skipped&&!p.skip))continue;
      j.skip=list(j.skip).filter(x=>x!==p.date);if(want&&p.skip)j.skip.push(p.date);
      if(was!==want)j.done=want?[...j.done,p.date]:j.done.filter(x=>x!==p.date);
      if(want?p.skip:skipped)continue;
      if(j.person in v.points)v.points[j.person]=Math.max(0,v.points[j.person]+(want?1:-1)*(j.award??1));
    }else if(e.kind==='todo_save'){
      if(!p.job||!p.title||!p.person)continue;const j=v.jobs.find(x=>x.id===p.job),set={person:p.person,title:String(p.title),when:p.when,part:p.when==='Morning'||p.when==='Evening'?p.when:''};
      if(j)Object.assign(j,set);else v.jobs.push({id:p.job,...set,award:p.when==='once'?0:1,done:[]});
    }else if(e.kind==='todo_remove'){
      v.jobs=v.jobs.filter(x=>x.id!==p.job);
    }else if(e.kind==='shop_add'){
      if(p.id&&p.name&&!v.shopping.some(x=>x.id===p.id))v.shopping.unshift({id:p.id,name:String(p.name),done:false});
    }else if(e.kind==='shop_tick'){
      const x=v.shopping.find(x=>x.id===p.id);if(x)x.done=!!p.done;
    }else if(e.kind==='shop_clear'){
      v.shopping=v.shopping.filter(x=>!list(p.ids).includes(x.id));
    }else if(e.kind==='meal_set'){
      if(p.date)v.meals[p.date]=String(p.meal||'');
    }
  }
  return v;
}
const eventsOn=(v,k)=>v.events.filter(e=>e.date===k).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
/* morning and evening steps show in their half of the day (2 pm is the change-over) */
const jobsOn=(v,k,p,now)=>v.jobs.filter(j=>(!p||j.person===p)&&due(j,k)&&(!j.days||j.days.includes(day(k).getDay()))&&(now==null||!j.part||(j.part==='Morning')===(now<840))&&!(now!=null&&j.when!=='once'&&away(v,j.person,k,now)));
/* at the other house right now */
function away(v,p,k,now){const m=list(v.moves[p]).filter(m=>m.date<k||(m.date===k&&mins(m.time||'00:00')<=now)).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))).pop();return !!m&&m.home===false}
/* is a child at our house on this day? null if not, or if it isn't known. from/to are set when they come or go that day. */
function hereOn(v,p,k){const l=list(v.moves[p]).slice().sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||''))),before=l.filter(m=>m.date<k).pop(),was=!!before&&before.home===true,day=l.filter(m=>m.date===k);
  if(!was&&!day.some(m=>m.home))return null;const last=day[day.length-1],r={};if(last&&last.home){if(!was)r.from=day.find(m=>m.home).time||''}else if(last)r.to=last.time||'';return r}
/* paydays from one known date: [{person,next:'2027-02-02',every:14}]. Only the day is ever stored, never an amount. */
function paydays(l,a,b){const out=[];for(const p of list(l)){const n=Math.round(+p?.every);if(!/^\d{4}-\d\d-\d\d$/.test(p?.next||'')||!(n>=7))continue;
  for(let k=add(p.next,Math.ceil(between(p.next,a)/n)*n);k<=b;k=add(k,n))out.push({id:'pay-'+p.person+'-'+k,date:k,time:'',title:'Payday',person:p.person||'',note:''})}return out}
/* kid-free: every child is known to be at their other house. Nights are judged at 8 pm. */
const kids=v=>v.people.filter(p=>p.kind==='kid');
const freeNight=(v,k)=>kids(v).length>0&&kids(v).every(p=>away(v,p.id,k,1200));
/* right now: from when the last one leaves until the first one is back */
const freeNow=(v,k,now)=>kids(v).length>0&&kids(v).every(p=>away(v,p.id,k,now))&&(freeNight(v,k)||freeNight(v,add(k,-1)));
function nextFree(v,k){for(let i=0;i<90;i++)if(freeNight(v,add(k,i)))return add(k,i);return ''}
const isMove=e=>/^move-/.test(e.id);
/* a kid's board for half the day: one thing now, one next, the rest later. To-dos with no set time sit in the current half. */
function board(v,k,p,now,half){const cur=now<840?'Morning':'Evening';half=half||cur;const at=half===cur?now:half==='Morning'?480:1080,gone=away(v,p,k,at);
  const all=jobsOn(v,k,p,at).filter(j=>j.part===half||(!j.part&&half===cur)),left=all.filter(j=>!isDone(j,k));
  return {half,gone,all,done:all.filter(j=>isDone(j,k)),now:left[0]||null,next:left[1]||null,later:left.slice(2)}}
/* how often a to-do comes up also decides where HQ keeps it, and so how its id starts */
const todoId=(when,person,id)=>when==='once'?'t-'+id+'-'+person:(when==='day'?'q-':'r-')+id;
const isDone=(j,k)=>list(j.done).includes(k),isSkipped=(j,k)=>list(j.skip).includes(k);
/* the next change of house: today's counts until it is over */
function nextMove(v,p,k,now){return list(v.moves[p]).filter(m=>m.date>k||(m.date===k&&(!m.time||now==null||mins(m.time)>now))).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))[0]||null}
function houseOn(v,p,k){const m=list(v.moves[p]).filter(m=>m.date<=k).sort((a,b)=>a.date.localeCompare(b.date)).pop();return m?m.to:''}
const nextUp=(v,k,now)=>eventsOn(v,k).find(e=>e.time&&mins(e.time)>=now)||null;
const sleeps=n=>n<=0?'Today':n+(n===1?' sleep':' sleeps');
const until=m=>m<1?'Now':m<60?'In '+m+' min':'In '+Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':'');

const M={schoolDay,due,key,day,add,between,monday,mins,clock,blank,applyEvents,eventsOn,jobsOn,away,freeNight,freeNow,nextFree,hereOn,paydays,isMove,board,todoId,isDone,isSkipped,nextMove,houseOn,nextUp,sleeps,until};
if(typeof module==='object'&&module.exports)module.exports=M;else root.Model=M;
})(typeof self!=='undefined'?self:this);
