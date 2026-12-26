/* A made-up family for ?demo=1, dated around today. No sign-in, nothing saved. */
function demoView(M){const t=M.key(new Date()),d=n=>M.add(t,n);let n=0;
const E=(o,time,person,title,note='')=>({id:'e'+n++,date:d(o),time,person,title,note}),J=(person,title,done)=>({id:'q-j'+n++,person,title,when:'day',days:null,done:done?[t]:[]});
return {people:[{id:'sky',name:'Sky',kind:'kid'},{id:'robin',name:'Robin',kind:'kid'},{id:'mum',name:'Mum',kind:'grown'},{id:'dad',name:'Dad',kind:'grown'}],
events:[E(-1,'16:00','sky','Swimming'),E(0,'09:30','robin','Speech therapy','At the clinic'),E(0,'15:00','sky','School pickup','Front gate'),E(0,'16:15','robin','Occupational therapy','At home'),E(0,'18:00','','Video call with Nan'),E(1,'15:30','sky','Netball training'),E(1,'19:00','mum','Book club'),E(2,'','robin','Library day'),E(2,'10:00','sky','Support worker'),E(3,'18:00','dad','Late shift'),E(4,'09:00','sky','Netball game'),E(6,'16:00','sky','Swimming'),E(7,'09:30','robin','Speech therapy'),E(12,'10:00','robin','Birthday party')],
moves:{sky:[{date:d(-4),to:'Home',home:true},{date:d(3),time:'17:00',to:'Other house',home:false}],robin:[{date:d(-2),to:'Home',home:true},{date:d(5),time:'16:00',to:'Other house',home:false}]},
jobs:[J('robin','Get dressed',1),J('robin','Brush teeth',1),J('robin','Put shoes away'),J('robin','Water the plants'),J('sky','Make bed',1),J('sky','Pack school bag'),J('sky','Feed the dog'),J('mum','Order groceries'),J('dad','Bins out')],
says:{sky:['I can hop on one foot!','Is it a pancake day?'],robin:['Did you know snails have teeth?','I built a tower this big!'],mum:['Has anyone seen my keys?'],dad:['Who wants toast?']},
points:{sky:34,robin:27},goals:{sky:{at:50,label:'movie night'},robin:{at:50,label:'movie night'}},
meals:{[d(0)]:'Chicken wraps',[d(1)]:'Spaghetti bolognese',[d(2)]:'Fried rice',[d(3)]:'Fish and chips'},
ideas:[{title:'Chicken wraps',needs:['Wraps','Chicken thighs','Lettuce','Cheese']},{title:'Tacos',needs:[]},{title:'Homemade pizza',needs:[]},{title:'Leftovers',needs:[]}],
shopping:['Bananas','Milk','Yoghurt pouches','Dog food'].map((name,i)=>({id:'s'+i,name,done:i==3})),
countdowns:[{date:d(12),title:'Robin’s birthday'},{date:d(18),title:'Beach day'}]}}
