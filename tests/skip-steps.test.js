/* Made-up records. A skipped step is finished, gives no point, and can still be done afterwards. */
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),M=require('../family/model.js'),{layTicks,settle}=require('../hq/routine-steps.js'),{applyFamilyEvents}=require('../hq/family-sync.js');
const D='2027-02-02',src=fs.readFileSync(__dirname+'/../hq/index.html','utf8'),cut=n=>{const i=src.indexOf('function '+n+'(');return src.slice(i,src.indexOf('\n}\n',i)+2)};
const kidApply=new Function('Model',cut('ftSig')+cut('applyEvents')+'return applyEvents')(M);
const db=()=>({routines:['a','b'].map(id=>({id,person:'Kid',period:'Morning',title:id})),quests:[],routineChecks:[],points:[]}),H=d=>({db:d,local:s=>s.slice(0,16),people:()=>['Kid']});
let n=0;const T='T00:00:00Z',kid=(step,skip)=>({id:'k'+ ++n,child:'Kid',kind:'routine_step',payload:{step,date:D,when:D+'T08:00',...(skip?{skip:true}:{})},created_at:D+T}),pad=(step,skip,undo)=>({id:'p'+ ++n,kind:undo?'chore_undo':'chore_done',payload:{job:'r-'+step,date:D,...(skip?{skip:true}:{})},created_at:D+T});
const sum=d=>d.points.reduce((a,p)=>a+p.amount,0),state=(d,s)=>d.routineChecks.filter(c=>c.step===s).map(c=>c.skip?'skip':'done').join();
const wall=evs=>{const v=M.applyEvents(M.blank({jobs:[{id:'r-a',person:'k',done:[]}],points:{k:5}}),evs),j=v.jobs[0];return [v.points.k,M.isDone(j,D),M.isSkipped(j,D)]};
const ways={CamOS:(d,s,k)=>kidApply(d,[kid(s,k)]),iPad:(d,s,k)=>applyFamilyEvents(H(d),[pad(s,k)]),kidPage:(d,s,k)=>layTicks(d,[pad(s,k)])};
for(const [w,go] of Object.entries(ways)){
  test(w+': skip gives no point, doing it after gives one, skipping a done step changes nothing',()=>{const d=db();go(d,'a',1);assert.equal(sum(d),0);assert.equal(state(d,'a'),'skip');go(d,'a',1);assert.equal(sum(d),0);go(d,'a');assert.equal(sum(d),1);assert.equal(state(d,'a'),'done');go(d,'a',1);assert.equal(sum(d),1);assert.equal(state(d,'a'),'done')})}
for(const w of ['CamOS','iPad'])test(w+': all-done point needs at least one step really done',()=>{const go=ways[w];let d=db();go(d,'a',1);go(d,'b',1);assert.equal(sum(d),0);d=db();go(d,'a');go(d,'b',1);assert.equal(sum(d),2)});
test('undoing a skip on the iPad puts the step back and takes no point',()=>{const d=db();ways.CamOS(d,'a',1);applyFamilyEvents(H(d),[pad('a',0,1)]);assert.equal(state(d,'a'),'');assert.equal(sum(d),0)});
test('the same taps brought in twice change nothing',()=>{const d=db(),e=[kid('a',1),kid('a')];kidApply(d,e);const s=JSON.stringify(d);kidApply(d,e);assert.equal(JSON.stringify(d),s)});
test('a skip for a step that no longer exists gives nothing',()=>{const d=db();ways.CamOS(d,'gone',1);assert.equal(sum(d),0)});
test('HQ does not turn a skip into a point',()=>{const d=db();d.routineChecks.push({id:'x',step:'a',date:D,skip:true});settle(d,'a',D,D+'T08:00',M);assert.equal(sum(d),0)});
test('the wall: skip, do it, undo',()=>{assert.deepEqual(wall([pad('a',1)]),[5,true,true]);assert.deepEqual(wall([pad('a',1),pad('a')]),[6,true,false]);assert.deepEqual(wall([pad('a',1),pad('a',0,1)]),[5,false,false]);assert.deepEqual(wall([pad('a'),pad('a',1)]),[6,true,false]);assert.deepEqual(wall([pad('a'),pad('a',0,1)]),[5,false,false])});
/* a step only a grown-up can skip */
const locked=()=>{const d=db();d.routines[0].skipBy='hq';return d};
for(const [w,go] of Object.entries(ways))test(w+': a skip on a grown-ups-only step is ignored, a tick still counts',()=>{const d=locked();go(d,'a',1);assert.equal(state(d,'a'),'');assert.equal(sum(d),0);go(d,'b',1);assert.equal(state(d,'b'),'skip');go(d,'a');assert.equal(state(d,'a'),'done');assert.ok(sum(d)>0)});
test('a grown-up skipping it in HQ stays, and a kid can still do it after',()=>{const d=locked();d.routineChecks.push({id:'x',step:'a',date:D,event:'h',skip:true});ways.CamOS(d,'a',1);ways.iPad(d,'a',1);assert.equal(state(d,'a'),'skip');assert.equal(sum(d),0);ways.CamOS(d,'a');assert.equal(state(d,'a'),'done')});
test('the wall ignores a skip on a grown-ups-only step',()=>{const v=M.applyEvents(M.blank({jobs:[{id:'r-a',person:'k',done:[],grown:true}],points:{k:5}}),[pad('a',1)]);assert.equal(M.isDone(v.jobs[0],D),false);assert.equal(v.points.k,5)});
