/* The walk: the rules, with no screen and no network, so they can be tested on their own.

   Everything done is a line in a list: {id,kind,day:'2027-01-04',payload,created_at}. Nothing is edited or deleted;
   an 'undo' line names the one it cancels. The totals are worked out from the list each time.
   start {} · steps {n} (the latest for a day wins) · walk {km} · run {sec,km} · page {words} · read {min}
   book {title} · save {amt} · open {place} · see {place} · undo {id} */
(function(root){
const TOTAL=1400,YEAR='2027-01-01',PAGE=250,STEP_KM=.00074; /* 5,000 steps is about 3.7 km */
/* name, map x, map y, km from Land's End, label side */
const RAW=[['Land’s End',225.4,1439.8,0,'l'],['Porthcurno',231,1443.1,5.6],['Mousehole',241.5,1437.4,17],['St Michael’s Mount',247.1,1432.6,27],['Camborne',263.4,1419,48],['Tintagel',312.9,1354.9,110.9,'l'],['Exeter',423.6,1346.4,207.2],['Bath',530.1,1251.3,330.4],['Stratford',589.3,1132.3,443.5],['Ironbridge',518.7,1067.4,524.2,'l'],['Haworth',566.6,885.2,678.7,'l'],['York',646,865.1,744.8],['Vindolanda',529.9,704.1,902.7,'l'],['Edinburgh',454.8,550.1,1036],['Culloden',372.6,297.8,1236.5],['Dunrobin',386.2,212.1,1299.2],['John o’ Groats',465.6,97.8,TOTAL]];
const STOPS=RAW.map(r=>({n:r[0],x:r[1],y:r[2],k:r[3],l:r[4]==='l'}));
const num=(x,a,b)=>{const n=+x;return Number.isFinite(n)&&n>=a&&n<=b?n:0};

function total(log){
  const gone=new Set(log.filter(e=>e.kind==='undo').map(e=>e.payload&&e.payload.id)),
    l=log.filter(e=>e.kind!=='undo'&&!gone.has(e.id)).slice().sort((a,b)=>a.created_at<b.created_at?-1:a.created_at>b.created_at?1:0);
  /* the walk starts on 1 January, or earlier if you set off early */
  const early=l.filter(e=>e.kind==='start').map(e=>e.day).sort()[0],start=early&&early<YEAR?early:YEAR;
  const t={start,days:{},km:0,runs:[],books:[],words:0,mins:0,saved:0,open:[],see:[],list:l},d=k=>t.days[k]||(t.days[k]={steps:0,extra:0});
  for(const e of l){const p=e.payload||{};
    if(e.kind==='open'||e.kind==='see'){if(p.place&&!t[e.kind].includes(p.place))t[e.kind].push(p.place)}
    else if(e.kind==='book'){if(p.title)t.books.push(String(p.title))}
    else if(e.kind==='page')t.words+=num(p.words,0,1e5);
    else if(e.kind==='read')t.mins+=num(p.min,0,1440);
    else if(e.kind==='save')t.saved+=num(p.amt,-1e6,1e6);
    else if(e.kind==='steps')d(e.day).steps=num(p.n,0,2e5);
    else if(e.kind==='walk')d(e.day).extra+=num(p.km,0,200);
    else if(e.kind==='run'){const km=num(p.km,.1,200),sec=num(p.sec,60,86400);if(!km||!sec)continue;d(e.day).extra+=km;t.runs.push({id:e.id,day:e.day,km,sec,five:Math.round(sec/km*5)})}
  }
  /* a day's steps already hold its walks and runs, so the bigger of the two counts, never both */
  for(const k in t.days){const x=t.days[k];x.km=Math.max(x.steps*STEP_KM,x.extra);if(k>=start)t.km+=x.km}
  t.walked=t.km;t.km=Math.min(TOTAL,t.km);t.pages=Math.floor(t.words/PAGE);t.runs.sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0);
  return t;
}
const EPS=.05;
const next=km=>{const s=STOPS.find(s=>s.k>km+EPS);return s?{stop:s,left:s.k-km}:null};
/* places reached whose letter has not been opened, first one first */
const waiting=(t,has)=>STOPS.filter(s=>s.k>0&&s.k<=t.km+EPS&&has(s.n)&&!t.open.includes(s.n)).map(s=>s.n);
function at(km){let i=1;while(i<STOPS.length-1&&STOPS[i].k<km)i++;const a=STOPS[i-1],b=STOPS[i],f=Math.max(0,Math.min(1,(km-a.k)/(b.k-a.k)));return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,i}}
/* '34:10', '34.10', '34' or '1:02:03' to seconds; 0 if it isn't a time */
function secs(s){const m=/^\s*(?:(\d{1,2})[:.])?(\d{1,3})(?:[:.](\d{1,2}))?\s*$/.exec(s||'');if(!m)return 0;
  if(m[3]===undefined&&m[1]!==undefined)return +m[2]<60?+m[1]*60+ +m[2]:0;
  if((+(m[3]||0))>59||(m[1]!==undefined&&+m[2]>59))return 0;return (+(m[1]||0))*3600+ +m[2]*60+ +(m[3]||0)}
const clock=n=>{n=Math.round(n);const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=String(n%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s};

/* what sort of evening or day it is. flat wins, then who is home, then work. */
const kindOf=o=>o.flat?'flat':o.free?'free':o.kids?'kids':o.work?'work':'plain';
const card=(t,i,kind,o)=>Object.assign({t,i,kind,min:0,km:0,sub:''},(kind==='read'||kind==='write')&&o&&o.min?{sub:o.min+' minute candle'}:{},o);
/* three cards: tiny, medium, big. o: {kind,rain,hour,next,today:steps so far} */
function cards(o,deal){
  const n=o.next,goal=n?Math.min(n.left,3.7):0,near=n&&n.left<=3.7;
  const walk=n?card(near?'Walk to '+n.stop.n:'Walk closer to '+n.stop.n,'walk','walk',{km:goal,sub:goal.toFixed(1)+' km'+(near?'. You’d get there today':', about 5,000 steps')}):card('Go for a lap of honour','walk','walk',{km:2,sub:'You’ve walked the whole thing'});
  const wet=x=>o.rain?card('Walk laps somewhere dry','walk','walk',{km:1.5,sub:'1.5 km. It’s raining, so the shops count'}):x;
  const run=o.rain?card('Run on the treadmill','run','run',{sub:'5K, or as far as you like'}):card('Run 5K','run','run',{sub:'Your watch keeps the time'});
  const read=(t,min)=>card(t,'read','read',{min}),write=(t,min)=>card(t,'write','write',{min}),gym=(t,sub)=>card(t,'cls','do',{sub});
  const D={
   free:[[read('Ten minutes with your book',10),wet(walk),gym('Go to a strength class','Check the timetable in the gym’s app')],[write('Write one bad sentence',5),write('Write a page',25),run],[gym('Stretch on the floor','Five minutes'),read('A chapter, no interruptions',25),write('A long write',45)]],
   kids:[[read('Read beside them',10),o.hour>=19?gym('Stretch on the floor','Five minutes'):wet(card('Walk, everyone','walk','walk',{km:1.4,sub:'About 1.4 km together'})),write('Write a page after bedtime',25)],[gym('Stretch on the lounge room floor','Five minutes. Kids can join in'),read('A chapter each, same couch',25),wet(walk)]],
   work:[[wet(card('Walk to the far coffee','walk','walk',{km:.9,sub:'About 0.9 km'})),read('Lunch with your book',25),gym('Yoga or stretch class','Check the timetable in the gym’s app')],[write('Three lines about anything',5),wet(walk),write('Write a page',25)]],
   plain:[[read('Ten minutes with your book',10),write('Write a page',25),wet(walk)],[write('Write one bad sentence',5),wet(walk),run],[gym('Stretch on the floor','Five minutes'),read('A chapter',25),gym('Go to a class','Check the timetable in the gym’s app')]],
   flat:[[card('Sit down. Cup of tea','tea','do',{sub:'This counts. You lose nothing'}),read('One page of your book',5),card('Walk to the letterbox','walk','walk',{km:.1,sub:'That’s all of it'})],[card('Glass of water','tea','do',{sub:'That’s the whole job'}),read('Listen to a chapter lying down',25),gym('Five minutes on the floor','Stretch, or just lie there')]]}[o.kind]||[];
  const three=D[deal%D.length].slice();if(o.hour>=20||o.hour<5)return three.map(c=>c.kind==='run'||c.kind==='walk'&&c.km>1?read('Read in bed',25):c).filter((c,i,a)=>a.findIndex(x=>x.t===c.t)===i);return three}
/* the savings goal this trip belongs to, from the Money app's own list */
const goalOf=l=>(Array.isArray(l)?l:[]).find(g=>g&&/\b(uk|britain|england|scotland|london)\b/i.test(g.name||'')&&+g.target>0)||null;
const J={TOTAL,YEAR,PAGE,STEP_KM,STOPS,total,next,waiting,at,secs,clock,kindOf,cards,goalOf};
if(typeof module==='object'&&module.exports)module.exports=J;else root.Journey=J;
})(typeof self!=='undefined'?self:this);
