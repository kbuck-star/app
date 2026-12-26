const test=require('node:test'),eq=require('node:assert').deepStrictEqual,M=require('../family/model.js');
const T='2027-02-02',V={people:[{id:'a',name:'A'}],jobs:[{id:'j',person:'a',title:'Bed',done:[]},{id:'m',person:'a',title:'Bins',days:[1],done:[]}],points:{a:5},shopping:[{id:'s',name:'Milk',done:false}],meals:{},
 moves:{a:[{date:'2027-01-29',to:'Home'},{date:'2027-02-05',time:'17:00',to:'Nan'}]},events:[{date:T,time:'15:00',title:'B'},{date:T,time:'09:30',title:'A'},{date:T,time:'',title:'All'}]};
const done={id:'1',kind:'chore_done',payload:{job:'j',date:T}};
test('a repeated tick gives one point',()=>{const r=M.applyEvents(V,[done,done]);eq(r.points.a,6);eq(r.jobs[0].done,[T])});
test('tick already in the view gives no extra point',()=>{const v=M.applyEvents(V,[done]);eq(M.applyEvents(v,[done]),v)});
test('undo takes the point back',()=>eq(M.applyEvents(V,[done,{kind:'chore_undo',payload:{job:'j',date:T}}]).points.a,5));
test('the view itself is not changed',()=>eq(V.points.a,5));
test('shopping and meals',()=>{const r=M.applyEvents(V,[{kind:'shop_add',payload:{id:'x',name:'Eggs'}},{kind:'shop_add',payload:{id:'x',name:'Eggs'}},{kind:'shop_tick',payload:{id:'s',done:true}},{kind:'shop_clear',payload:{ids:['s']}},{kind:'meal_set',payload:{date:T,meal:'Pie'}}]);eq(r.shopping,[{id:'x',name:'Eggs',done:false}]);eq(r.meals[T],'Pie')});
test('unknown events and empty views are harmless',()=>eq(M.applyEvents(null,[{kind:'zzz'},done]).jobs,[]));
test('jobs follow their days',()=>{eq(M.jobsOn(V,T).length,1);eq(M.jobsOn(V,'2027-02-01').length,2)});
test('next up skips what has passed',()=>{eq(M.nextUp(V,T,462).title,'A');eq(M.nextUp(V,T,571).title,'B');eq(M.nextUp(V,T,901),null)});
test('sleeps to the next house, including the day itself',()=>{eq(M.between(T,M.nextMove(V,'a',T).date),3);eq(M.nextMove(V,'a','2027-02-05',600).to,'Nan');eq(M.nextMove(V,'a','2027-02-05',1100),null);eq(M.houseOn(V,'a',T),'Home')});
test('dates cross months, years and daylight saving',()=>{eq(M.add('2026-12-31',1),'2027-01-01');eq(M.between('2026-09-30','2026-10-10'),10);eq(M.monday('2027-02-07'),'2027-02-01')});
test('times read naturally',()=>eq(['00:05','12:00','17:30',''].map(M.clock),['12:05 am','12:00 pm','5:30 pm','All day']));

test('a to-do changed on the iPad shows straight away',()=>{const assert=require('node:assert'),M=require('../family/model.js'),v={people:[{id:'k'}],jobs:[{id:'q-1',person:'k',title:'Old',when:'day',done:[]}],points:{}};
  const r=M.applyEvents(v,[{kind:'todo_save',payload:{job:'q-1',person:'k',title:'New',when:'day'}},{kind:'todo_save',payload:{job:M.todoId('Evening','k','9'),person:'k',title:'Bath',when:'Evening'}}]);
  assert.deepEqual(r.jobs.map(j=>[j.id,j.title,j.part]),[['q-1','New',''],['r-9','Bath','Evening']]);assert.equal(M.applyEvents(r,[{kind:'todo_remove',payload:{job:'q-1'}}]).jobs.length,1)});

test('now, next, later by half of the day',()=>{const assert=require('node:assert'),M=require('../family/model.js'),J=(id,part,done)=>({id,person:'k',title:id,part,when:part||'day',done:done?['2027-02-02']:[]}),k='2027-02-02';
  const v=M.blank({jobs:[J('a','Morning',1),J('b','Morning'),J('c','Morning'),J('d','Morning'),J('e','Evening'),J('x','')]}),ids=b=>[b.now?.id,b.next?.id,b.later.map(j=>j.id).join(),b.done.map(j=>j.id).join()];
  assert.deepEqual(ids(M.board(v,k,'k',480)),['b','c','d,x','a']);assert.deepEqual(ids(M.board(v,k,'k',480,'Evening')),['e',undefined,'','']);assert.deepEqual(ids(M.board(v,k,'k',1080)),['e','x','','']);
  v.moves.k=[{date:'2027-02-01',to:'Nan',home:false},{date:k,time:'15:00',to:'Home',home:true}];assert.equal(M.board(v,k,'k',480).gone,true);assert.equal(M.board(v,k,'k',480,'Evening').now.id,'e')});

test('kids shown as here only on days at our house',()=>{const assert=require('node:assert'),M=require('../family/model.js'),v=M.blank({moves:{k:[{date:'2027-02-01',time:'08:30',to:'Home',home:true},{date:'2027-02-03',time:'16:00',to:'Nan',home:false},{date:'2027-02-05',time:'08:30',to:'Home',home:true}]}}),h=k=>M.hereOn(v,'k','2027-02-0'+k);
  assert.deepEqual([1,2,3,4,5,6].map(h),[{from:'08:30'},{},{to:'16:00'},null,{from:'08:30'},{}]);assert.equal(M.hereOn(v,'k','2027-01-20'),null);assert.equal(M.hereOn(v,'x','2027-02-02'),null)});

test('paydays repeat both ways from one known date',()=>{const assert=require('node:assert'),M=require('../family/model.js'),d=(a,b)=>M.paydays([{person:'k',next:'2027-02-02',every:14}],a,b).map(e=>e.date);
  assert.deepEqual(d('2027-01-10','2027-03-05'),['2027-01-19','2027-02-02','2027-02-16','2027-03-02']);assert.deepEqual(d('2027-02-02','2027-02-02'),['2027-02-02']);assert.deepEqual(d('2027-02-03','2027-02-03'),[]);assert.deepEqual(M.paydays([{person:'k',next:'',every:14},{next:'2027-02-02',every:0},null],'2027-01-01','2027-12-01'),[])});

test('kid-free from when the last one leaves until the first is back',()=>{const assert=require('node:assert'),M=require('../family/model.js'),m=(date,time,home)=>({date:'2027-02-0'+date,time,home,to:''});
  const v=M.blank({people:[{id:'a',kind:'kid'},{id:'b',kind:'kid'},{id:'g',kind:'grown'}],moves:{a:[m(1,'08:00',true),m(3,'08:30',false),m(6,'08:30',true)],b:[m(1,'08:00',true),m(4,'16:00',false),m(5,'09:00',true)]}}),k=n=>'2027-02-0'+n;
  assert.deepEqual([2,3,4,5].map(n=>M.freeNight(v,k(n))),[false,false,true,false]);assert.equal(M.nextFree(v,k(1)),k(4));assert.equal(M.freeNow(v,k(4),900),false);assert.equal(M.freeNow(v,k(4),960),true);assert.equal(M.freeNow(v,k(5),480),true);assert.equal(M.freeNow(v,k(5),545),false);
  assert.equal(M.nextFree(M.blank({people:[{id:'a',kind:'kid'}]}),k(1)),'')});
