/* Runs inside HQ. Routine steps can be for school days only, or for weekends and holidays only,
   and every step ticked gives one point wherever it was ticked (CamOS, the iPad or here). */
(function(){
/* lay ticks HQ hasn't picked up yet over a set of records: one tick and one point per step per day */
function layTicks(db,evs){let n=0;
  for(const k of ['routineChecks','points'])if(!Array.isArray(db[k]))db[k]=[];
  for(const e of evs||[]){const p=e.payload||{},job=String(p.job||''),id=job.slice(2),want=e.kind==='chore_done',eid='k-'+e.id;if(!p.date)continue;
    if(job.startsWith('r-')){const r=(db.routines||[]).find(x=>x.id===id);if(!r||(p.skip&&r.skipBy==='hq'))continue;
      const mine=c=>c.step===id&&c.date===p.date,had=db.routineChecks.find(mine);if(!!had===want&&!(want&&had.skip&&!p.skip))continue;n++;if(want&&had)db.routineChecks=db.routineChecks.filter(c=>c!==had);
      if(want){db.routineChecks.push({id:eid,step:id,date:p.date,event:e.id,...(p.skip?{skip:true}:{})});if(!r.food&&!p.skip)db.points.push({id:eid,person:r.person,when:p.date+'T12:00',amount:1,label:'Routine step: '+r.title,kind:'routine-step',event:e.id})}
      else{const was=db.routineChecks.filter(mine).map(c=>c.event).filter(Boolean);db.routineChecks=db.routineChecks.filter(c=>!mine(c));db.points=db.points.filter(x=>!(x.kind==='routine-step'&&was.includes(x.event)))}
    }else if(job.startsWith('q-')){const q=(db.quests||[]).find(x=>x.id===id);if(!q)continue;const got=x=>x.quest===id&&x.amount>0&&String(x.when).startsWith(p.date);
      if(db.points.some(got)===want)continue;n++;
      if(want)db.points.push({id:eid,person:q.person,when:p.date+'T12:00',amount:Number(q.award)||1,label:q.title,quest:id});else db.points=db.points.filter(x=>!got(x))}
  }
  return n}
/* a step ticked or unticked by a grown-up in HQ: its point follows it, and the "all done" point counts today's steps only */
function settle(db,id,date,when,M){const r=(db.routines||[]).find(x=>x.id===id);if(!r)return false;let changed=false;
  const c=db.routineChecks.find(x=>x.step===id&&x.date===date),ev='h-'+id+'-'+date;
  if(c&&!c.event&&!c.skip){c.event=ev;changed=true;if(!r.food&&!db.points.some(x=>x.id===ev))db.points.push({id:ev,person:r.person,when,amount:1,label:'Routine step: '+r.title,kind:'routine-step',event:ev})}
  const key=r.person+'|'+r.period+'|'+date,mine=db.routines.filter(x=>x.person===r.person&&x.period===r.period&&M.due(x,date)),got=(x,real)=>db.routineChecks.some(k=>k.step===x.id&&k.date===date&&!(real&&k.skip)),all=mine.length>0&&mine.every(x=>got(x))&&mine.some(x=>got(x,true)),has=db.points.some(x=>x.kind==='routine'&&x.routine===key);
  if(all&&!has){changed=true;db.points.push({id:'wr-'+key.replace(/[^a-zA-Z0-9-]/g,'-'),person:r.person,when,amount:1,label:r.period+' routine done',kind:'routine',routine:key})}
  return changed}
if(typeof module==='object'&&module.exports){module.exports={layTicks,settle};return}

window.addEventListener('load',()=>{const L=window.HQ_LINK;
  if(!L||typeof routinePanel!=='function'||typeof db==='undefined')return;
  /* a Skip button beside each step still to do. A skipped step says so; tapping it brings it back. */
  const withSkip=html=>{for(const x of db.routines){const a=html.indexOf("toggleRoutine('"+x.id+"')");if(a<0)continue;const b=html.indexOf('</button>',a);if(b<0)continue;
    const c=db.routineChecks.find(k=>k.step===x.id&&k.date===today());
    if(!c&&L.C.role!=='kid')html=html.slice(0,b+9)+'<button type="button" class="small rs-skip" aria-label="Skip '+esc(x.title)+'" onclick="skipRoutine(\''+x.id+'\')">Skip</button>'+html.slice(b+9);
    else if(c&&c.skip)html=html.slice(0,a)+html.slice(a,b).replace('<span class="routine-check">✓','<span class="routine-check rs-skipped">Skipped')+html.slice(b)}
    return html};
  const css=document.createElement('style');css.textContent='.routine-line:has(.rs-skip){display:flex;align-items:stretch;gap:8px}.routine-line:has(.rs-skip) .routine-toggle{flex:1;min-width:0}.rs-skip{flex:none;min-width:64px;min-height:44px}.routine-check.rs-skipped{width:auto;font-size:15px;padding:0 8px}';document.head.append(css);
  window.skipRoutine=id=>{if(!db.routines.some(x=>x.id===id)||db.routineChecks.some(x=>x.step===id&&x.date===today()))return;
    db.routineChecks.push({id:'h-'+id+'-'+today(),step:id,date:today(),event:'h-'+id+'-'+today(),skip:true});settle(db,id,today(),nowLocal(),Model);save();render()};
  /* the day's checklist only shows today's steps; "Manage routines" still shows every step */
  const panel=routinePanel;
  routinePanel=function(manage){if(manage)return panel.apply(this,arguments);const all=db.routines;
    try{db.routines=all.filter(x=>Model.due(x,today()));return withSkip(panel.apply(this,arguments))}finally{db.routines=all}};
  if(L.C.role==='kid'){
    /* a kid's own page: show ticks and points from CamOS and the iPad straight away */
    const pull=async()=>{if(document.visibilityState!=='visible')return;try{const r=await L.sb.rpc('hq_ticks',{hid:L.C.hid});if(!r.error&&layTicks(db,r.data))render()}catch(e){}};
    pull();setInterval(pull,30000);render();return}
  const toggle=toggleRoutine;
  toggleRoutine=function(id){const c=db.routineChecks.find(x=>x.step===id&&x.date===today()),ev=c&&c.event;toggle.apply(this,arguments);let changed=false;
    if(ev&&!db.routineChecks.some(x=>x.step===id&&x.date===today())){const n=db.points.length;db.points=db.points.filter(x=>!(x.kind==='routine-step'&&x.event===ev));changed=n!==db.points.length}
    if(settle(db,id,today(),nowLocal(),Model))changed=true;if(changed){save();render()}};
  const edit=editRoutine;
  editRoutine=function(id){const r=edit.apply(this,arguments),x=db.routines.find(y=>y.id===id)||{},box=document.getElementById('formFields');if(!box)return r;
    /* keep a picture that isn't in HQ's own short list */
    const sym=box.querySelector('[name="symbol"]');if(sym&&x.symbol&&sym.value!==x.symbol)sym.add(new Option(x.symbol,x.symbol,true,true));
    const d=document.createElement('div');d.className='field full';
    d.innerHTML='<label for="rsOnly">Which days?</label><select id="rsOnly" name="only"><option value="">Every day</option><option value="school">School days only</option><option value="home">Weekends and holidays only</option></select><label for="rsSkip" style="margin-top:12px">Who can skip this step?</label><select id="rsSkip" name="skipBy"><option value="">Anyone</option><option value="hq">Only a grown-up, here in HQ</option></select>';
    /* a new step gives a point unless the food box is ticked by hand */
    const food=document.getElementById('hqRtFood');if(food&&!x.id){food.checked=false;food.dataset.touched='1'}
    d.querySelector('#rsOnly').value=x.only||'';d.querySelector('#rsSkip').value=x.skipBy||'';box.insertBefore(d,box.querySelector('.hq-rt-picfield'));return r};
  render();
});
})();
