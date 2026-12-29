/* Made-up records. One step on one day is one tick and one point, whichever device it came from. */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),M=require('../family/model.js'),{layTicks,settle}=require('../hq/routine-steps.js'),{familyView,applyFamilyEvents}=require('../hq/family-sync.js');
const D='2027-02-02',HOL='2027-01-05',src=fs.readFileSync(__dirname+'/../hq/index.html','utf8');
const cut=n=>{const i=src.indexOf('function '+n+'(');return src.slice(i,src.indexOf('\n}\n',i)+2)};
const kidApply=new Function('Model',cut('ftSig')+cut('applyEvents')+'return applyEvents')(M);
const db=()=>({routines:[{id:'a',person:'Kid',period:'Morning',title:'Dress'},{id:'b',person:'Kid',period:'Morning',title:'Uniform',only:'school'}],quests:[{id:'q',person:'Kid',title:'Read',award:2}],routineChecks:[],points:[]});
const kid=(id,step,date)=>({id,child:'Kid',kind:'routine_step',payload:{step,date,when:date+'T08:00'},created_at:date+'T00:00:00Z'}),pad=(id,job,date,kind)=>({id,kind:kind||'chore_done',payload:{job,date},created_at:date+'T00:00:01Z'});
const H=d=>({db:d,local:s=>s.slice(0,16),people:()=>['Kid']}),sum=d=>d.points.reduce((a,p)=>a+p.amount,0),J=x=>JSON.parse(JSON.stringify(x));
test('school days follow Queensland terms',()=>{assert.deepEqual(['2026-12-29','2027-01-26','2027-01-27','2027-01-30','2027-04-26','2027-12-10'].map(M.schoolDay),[false,false,true,false,false,true])});
test('school-only steps show on school days, holiday ones on the rest',()=>{const v=M.blank({jobs:[{id:'1',person:'k',only:'school'},{id:'2',person:'k',only:'home'},{id:'3',person:'k'}]});assert.deepEqual(M.jobsOn(v,D,'k').map(j=>j.id),['1','3']);assert.deepEqual(M.jobsOn(v,HOL,'k').map(j=>j.id),['2','3'])});
test('ticked in CamOS and on the iPad is one point, in either order',()=>{
  let d=db();kidApply(d,[kid('1','a',D),kid('2','a',D)]);applyFamilyEvents(H(d),[pad('3','r-a',D)]);assert.equal(sum(d),1);
  d=db();applyFamilyEvents(H(d),[pad('3','r-a',D)]);kidApply(d,[kid('1','a',D)]);assert.equal(sum(d),1);assert.equal(d.routineChecks.length,1)});
test('two grown-ups bringing in the same tick make the same records',()=>{const a=db(),b=db();[a,b].forEach(d=>kidApply(d,[kid('1','a',HOL)]));assert.deepEqual(a,b)});
test('all done counts only the steps for that day, once',()=>{for(const [date,want] of [[HOL,2],[D,1]]){const d=db();kidApply(d,[kid('1','a',date)]);assert.equal(sum(d),want);const p=db();applyFamilyEvents(H(p),[pad('1','r-a',date)]);assert.equal(sum(p),want)}});
test('ticking in HQ gives the same point, and it is not doubled by the iPad',()=>{const d=db();d.routineChecks.push({id:'x',step:'a',date:D});assert.equal(settle(d,'a',D,D+'T08:00',M),true);assert.equal(settle(d,'a',D,D+'T08:00',M),false);assert.equal(sum(d),1);applyFamilyEvents(H(d),[pad('3','r-a',D)]);assert.equal(sum(d),1);applyFamilyEvents(H(d),[pad('4','r-a',D,'chore_undo')]);assert.equal(sum(d),0)});
test('ticks waiting for HQ can be laid over a kid page again and again',()=>{const d=db(),e=[pad('1','r-a',D),pad('2','q-q',D),pad('3','r-gone',D)];assert.equal(layTicks(d,e),2);assert.equal(sum(d),3);const once=J(d);assert.equal(layTicks(d,e),0);assert.deepEqual(J(d),once);assert.equal(layTicks(d,[pad('4','r-a',D,'chore_undo')]),1);assert.equal(sum(d),2)});
test('the wall shows a CamOS tick and its point straight away',()=>{const v=M.blank({jobs:[{id:'r-a',person:'k',done:[]}],points:{k:5}}),r=M.applyEvents(v,[pad('1','r-a',D),pad('2','r-a',D)]);assert.equal(r.points.k,6);assert.equal(M.isDone(r.jobs[0],D),true)});
