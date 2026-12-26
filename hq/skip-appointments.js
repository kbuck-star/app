/* HQ calendar: cancel several appointments at once, such as when therapists stop for the school holidays.
   Each one is kept as a cancelled record, the same way HQ's own "Cancel this date" does it. */
(function(){
const TYPES=['Medical','NDIS / therapy'],GONE=['Cancelled','Did not attend'];
/* pure: the new calendar with these dates cancelled. keys come from list(). */
function cancel(d,rows,why,H){const at=H.now(),note=n=>[n,why].filter(Boolean).join('\n');let events=d.events.slice(),rules=d.workRosters.slice();
  for(const e of rows){
    if(e.workRule){const rec={...e,id:H.uid(),attendance:'Cancelled',notes:note(e.notes),created:at,updated:at,workOverride:{rule:e.workRule,date:e.occurrenceDate}};delete rec.workRule;delete rec.recurring;delete rec.occurrenceDate;events.push(rec);
      rules=rules.map(r=>r.id===e.workRule?{...r,skips:[...new Set([...(r.skips||[]),e.occurrenceDate])],updated:at}:r)}
    else events=events.map(x=>x.id===e.id?{...x,attendance:'Cancelled',notes:note(x.notes),updated:at}:x)}
  return {...d,events,workRosters:rules}}
/* pure: undo one. A cancelled date of a repeating appointment goes back to its series. */
function putBack(d,e,H){const o=e.workOverride,r=o&&d.workRosters.find(r=>r.id===o.rule),at=H.now();
  if(r)return {...d,events:d.events.filter(x=>x.id!==e.id),workRosters:d.workRosters.map(x=>x===r?{...r,skips:(r.skips||[]).filter(k=>k!==o.date),updated:at}:x)};
  return {...d,events:d.events.map(x=>x.id===e.id?{...x,attendance:'Scheduled',updated:at}:x)}}
if(typeof module==='object'&&module.exports){module.exports={cancel,putBack};return}

function start(){
const main=document.getElementById('main');if(!main||typeof eventsBetween!=='function')return;
const H={uid,now:nowLocal},day=n=>date(dayStart(today())+n*DAY);
/* the last day of these school holidays, or a month from now */
function until(){try{const t=today(),starts=Object.keys(qldSchoolTerms).flatMap(y=>qldSchoolTerms[y].map(r=>[y+'-'+r[0],y+'-'+r[1]])).sort((a,b)=>a[0].localeCompare(b[0]));
  if(!starts.some(r=>t>=r[0]&&t<=r[1])){const n=starts.find(r=>r[0]>t);if(n&&n[0]<day(70))return date(dayStart(n[0])-DAY)}}catch(_){}return day(31)}
const css=document.createElement('style');css.textContent='#hqSkip{width:min(620px,94vw);max-height:88vh;overflow:auto}#hqSkip .rows{display:grid;gap:8px;margin:14px 0}#hqSkip .r{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--line,#ddd);border-radius:12px;min-height:44px}#hqSkip .r>span{flex:1}#hqSkip .r small{display:block}#hqSkip .r.off{opacity:.7}#hqSkip .r input{width:22px;height:22px}';document.head.appendChild(css);
const d=document.createElement('dialog');d.id='hqSkip';d.setAttribute('aria-label','Cancel appointments');document.body.appendChild(d);
let S={},shown=[];
function put(next){try{validate(next);db=next;save();render();return true}catch(e){alert(e.message);return false}}
function draw(msg){const ok=S.a&&S.b&&S.b>=S.a;shown=ok?eventsBetween(dayStart(S.a),dayStart(S.b)+DAY).filter(e=>TYPES.includes(e.type)&&(S.kid==='all'||e.child===S.kid||e.child==='all')&&e.attendance!=='Attended'&&!e.countdown).sort((a,b)=>a.start.localeCompare(b.start)):[];
  const live=shown.filter(e=>!GONE.includes(e.attendance));
  d.innerHTML='<div class="dialoghead"><h2>Cancel appointments</h2><button type="button" data-x>Close</button></div><p>Untick any that are still going ahead.</p><div class="fields"><div class="field"><label for="skA">From</label><input id="skA" type="date" value="'+esc(S.a)+'"></div><div class="field"><label for="skB">Until</label><input id="skB" type="date" value="'+esc(S.b)+'"></div><div class="field"><label for="skK">Child</label><select id="skK">'+childOptions(S.kid,true)+'</select></div><div class="field"><label for="skW">Why</label><select id="skW">'+opts(['Cancelled by the therapist','Cancelled by us','Clinic closed','Child unwell'],S.why)+'</select></div></div><div class="rows">'+
    (shown.map((e,i)=>{const off=GONE.includes(e.attendance);return '<label class="r'+(off?' off':'')+'">'+(off?'':'<input type="checkbox" data-i="'+i+'" checked>')+'<span><b>'+esc(e.title)+'</b><small>'+fmt(e.start)+' · '+esc(e.child==='all'?'Both children':cname(e.child))+(off?' · '+esc(e.attendance):'')+'</small></span>'+(e.attendance==='Cancelled'?'<button type="button" class="small" data-back="'+i+'">Put back</button>':'')+'</label>'}).join('')||'<p>No medical or therapy appointments between these dates.</p>')+
    '</div><p role="status">'+esc(msg||'')+'</p>'+(live.length?'<button type="button" class="primary" data-go></button>':'');count()}
function count(){const n=d.querySelectorAll('[data-i]:checked').length,b=d.querySelector('[data-go]');if(b){b.disabled=!n;b.textContent=n?'Cancel '+n+(n===1?' appointment':' appointments'):'Nothing ticked'}}
d.addEventListener('change',e=>{const t=e.target;if(t.dataset.i)return count();S={a:d.querySelector('#skA').value,b:d.querySelector('#skB').value,kid:d.querySelector('#skK').value,why:d.querySelector('#skW').value};if(t.id!=='skW')draw()});
d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if('x' in b.dataset)return d.close();
  if('back' in b.dataset){e.preventDefault();const x=shown[b.dataset.back];if(put(putBack(db,x,H)))draw('Put back on the calendar.');return}
  if('go' in b.dataset){const rows=[...d.querySelectorAll('[data-i]:checked')].map(x=>shown[x.dataset.i]);if(rows.length&&put(cancel(db,rows,S.why,H)))draw(rows.length+(rows.length===1?' appointment':' appointments')+' cancelled. They also come off the iPad.')}});
window.hqSkipAppointments=()=>{S={a:today(),b:until(),kid:'all',why:'Cancelled by the therapist'};draw();d.showModal()};
function add(){if(main.querySelector('[data-skip]'))return;const b=[...main.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==="edit('events')"&&/Calendar event/.test(x.textContent));if(!b)return;
  const n=document.createElement('button');n.type='button';n.dataset.skip='';n.textContent='Cancel appointments';n.onclick=window.hqSkipAppointments;b.after(n)}
new MutationObserver(add).observe(main,{childList:true});add();
}
/* this file loads before HQ's page has been drawn */
if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
