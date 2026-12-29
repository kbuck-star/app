/* Runs inside HQ for grown-ups: bonus points with a reason, tasting points counted food by food,
   and rewards that can keep leftover points after a claim. Everything is stored as ordinary point records. */
(function(){
const NEED=10,BONUS=5,key=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
/* every food a person has tasted, newest first: {food,n,last} */
function foods(points,person){const m=new Map();
  for(const p of points||[])if(p.person===person&&p.kind==='taste'&&p.food){const k=key(p.food),f=m.get(k)||{food:p.food,n:0,last:''};f.n++;if(String(p.when)>f.last)f.last=String(p.when);m.set(k,f)}
  return [...m.values()].sort((a,b)=>b.last.localeCompare(a.last))}
/* one taste is one point; the tenth taste of the same food adds the bonus, once. After that the food is finished. */
function taste(db,person,name,when,uid){const list=foods(db.points,person),had=list.find(f=>key(f.food)===key(name)),food=had?had.food:String(name||'').trim().replace(/\s+/g,' ').slice(0,40),n=had?had.n:0;
  if(!food||n>=NEED)return null;
  db.points.push({id:uid(),person,when,amount:1,label:'Tasted '+food+' ('+(n+1)+' of '+NEED+')',kind:'taste',food});
  const done=n+1===NEED;if(done)db.points.push({id:uid(),person,when,amount:BONUS,label:NEED+' tastes of '+food+'!',kind:'taste-bonus',food});
  return {food,n:n+1,done}}
function untaste(db,person,name){const k=key(name),i=db.points.findLastIndex(p=>p.person===person&&p.kind==='taste'&&key(p.food)===k);if(i<0)return false;
  db.points.splice(i,1);db.points=db.points.filter(p=>!(p.person===person&&p.kind==='taste-bonus'&&key(p.food)===k));return true}
function bonus(db,person,amount,why,when,uid){const a=Math.round(Number(amount));if(!(a>=1&&a<=50))return false;
  db.points.push({id:uid(),person,when,amount:a,label:String(why||'').trim().slice(0,80)||'Bonus points',kind:'bonus'});return true}
/* a claim that keeps leftovers takes off the target only, not everything */
function keepLeftovers(db,before,person,threshold){const c=db.points.find(p=>!before.has(p.id)&&p.kind==='claim'&&p.person===person);if(!c)return false;c.amount=-threshold;return true}
if(typeof module==='object'&&module.exports){module.exports={foods,taste,untaste,bonus,keepLeftovers,NEED,BONUS};return}

window.addEventListener('load',()=>{const L=window.HQ_LINK;if(!L||L.C.role==='kid'||typeof themeCard!=='function')return;
const locked=()=>document.body.classList.contains('kids-lock'),kids=()=>(db.children||[]).map(c=>c.name),q=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const css=document.createElement('style');css.textContent=`.hqp{border:0;border-radius:22px;padding:24px;width:min(520px,calc(100vw - 24px));color:#1b2330;background:#fff}.hqp::backdrop{background:#1b233066}
.hqp h2{margin:0 0 14px}.hqp h3{margin:16px 0 8px;font-size:17px}.hqp-pick{display:flex;flex-wrap:wrap;gap:8px}
.hqp-pick button,.hqp-act button{min-height:48px;padding:0 16px;border-radius:12px;border:2px solid #c9ced6;background:#fff;color:#1b2330;font:inherit;font-weight:700;cursor:pointer}
.hqp-pick button[aria-pressed=true]{background:#1f6b3a;border-color:#1f6b3a;color:#fff}
.hqp input{width:100%;min-height:48px;border-radius:12px;border:2px solid #c9ced6;padding:0 14px;font:inherit;font-size:16px;box-sizing:border-box;margin-top:8px;background:#fff;color:#1b2330}
.hqp-act{display:flex;justify-content:space-between;gap:10px;margin-top:20px}.hqp-act .go{background:#1f6b3a;border-color:#1f6b3a;color:#fff}
.hqt-food{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px;padding:12px 0;border-top:1px solid #0002}.hqt-food>div:first-child{flex:1 1 220px}
.hqt-dots{display:flex;gap:5px;margin-top:6px}.hqt-dots i{width:18px;height:18px;border-radius:50%;border:2px solid #1f6b3a;box-sizing:border-box}.hqt-dots i.on{background:#1f6b3a}
.hqt-new{display:flex;gap:8px;margin:12px 0;flex-wrap:wrap}.hqt-new input{flex:1 1 200px;min-height:48px;font-size:16px}.hqt-new button,.hqt-food button{min-height:48px}`;document.head.append(css);

/* ---- bonus points ---- */
const WHY=['Being kind','Listening the first time','Helping without being asked','Calming down safely','Trying something hard','Telling the truth','Sharing or taking turns','A smooth handover'];
const dlg=document.createElement('dialog');dlg.className='hqp';dlg.setAttribute('aria-label','Give bonus points');document.body.append(dlg);let S={};
const paint=()=>{dlg.innerHTML=`<h2>Bonus points for ${q(shortFunName(S.who))}</h2><div class="hqp-pick">${kids().map(n=>`<button type="button" data-who="${q(n)}" aria-pressed="${n===S.who}">${q(shortFunName(n))}</button>`).join('')}</div>
<h3>What for?</h3><div class="hqp-pick">${WHY.map(w=>`<button type="button" data-why="${q(w)}" aria-pressed="${w===S.why}">${q(w)}</button>`).join('')}</div><input id="hqpWhy" maxlength="80" aria-label="Or type your own reason" placeholder="Or type your own. They will see this." value="${q(WHY.includes(S.why)?'':S.why)}">
<h3>How many points?</h3><div class="hqp-pick">${[1,2,3,5,10].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===S.n}">+${n}</button>`).join('')}</div>
<div class="hqp-act"><button type="button" data-x>Cancel</button><button type="button" class="go" data-go>Give ${S.n} point${S.n===1?'':'s'}</button></div>`};
window.hqBonusPoints=n=>{if(locked())return;S={who:n,why:WHY[0],n:2};paint();dlg.showModal()};
dlg.addEventListener('input',e=>{if(e.target.id==='hqpWhy'){S.why=e.target.value;dlg.querySelectorAll('[data-why]').forEach(b=>b.setAttribute('aria-pressed','false'))}});
dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===dlg){dlg.close();return}if(!b)return;const d=b.dataset;
  if('x'in d){dlg.close();return}
  if('go'in d){if(!bonus(db,S.who,S.n,S.why,nowLocal(),uid))return;dlg.close();save();render();announceQuest('⭐ +'+S.n+' for '+shortFunName(S.who)+'! '+(S.why.trim()||'Bonus points'));celebratePoint(S.who,S.n,false);return}
  if(d.who)S.who=d.who;if(d.why)S.why=d.why;if(d.n)S.n=+d.n;paint()});

/* ---- tasting points ---- */
window.hqTaste=name=>{if(locked())return;const r=taste(db,rewardPerson,name,nowLocal(),uid);if(!r){const i=document.getElementById('hqtNew');if(i&&!i.value.trim())i.focus();else announceQuest('That food already has all '+NEED+' tastes');return}
  save();render();announceQuest(r.done?'🎉 '+NEED+' tastes of '+r.food+'! +'+(1+BONUS)+' points':'👅 '+r.food+': '+r.n+' of '+NEED+' tastes. +1 point');celebratePoint(rewardPerson,1,r.done)};
window.hqUntaste=name=>{if(!locked()&&untaste(db,rewardPerson,name)){save();render();announceQuest('Took back one taste')}};
function tasteCard(n){const l=foods(db.points,n);
  return `<section class="card section"><h2>👅 Tasting points</h2><p>Every taste is 1 point. A tiny sip or lick counts. ${NEED} tastes of the same food gives ${BONUS} bonus points.</p>
<form class="hqt-new" onsubmit="event.preventDefault();hqTaste(this.food.value)"><input id="hqtNew" name="food" maxlength="40" placeholder="New food or drink" aria-label="New food or drink" autocomplete="off"><button class="primary">+ First taste</button></form>
${l.map(f=>`<div class="hqt-food"><div><b>${q(f.food)}</b><div class="hqt-dots" role="img" aria-label="${f.n} of ${NEED} tastes">${Array.from({length:NEED},(_,i)=>`<i class="${i<f.n?'on':''}"></i>`).join('')}</div><small>${f.n>=NEED?'All done! Bonus earned.':f.n+' of '+NEED+' tastes, '+(NEED-f.n)+' to go'}</small></div>${f.n<NEED?`<button type="button" class="primary" data-food="${q(f.food)}" onclick="hqTaste(this.dataset.food)">+1 taste</button>`:''}<button type="button" class="small" data-food="${q(f.food)}" onclick="hqUntaste(this.dataset.food)">Undo one</button></div>`).join('')||'<p class="fine">No foods yet. Type the first one above.</p>'}</section>`}

/* ---- put them on HQ's own screens ---- */
const card=themeCard;themeCard=function(n){const h=card.apply(this,arguments);if(!kids().includes(n)||locked())return h;const at=h.indexOf('<div class="row theme-footer">');if(at<0)return h;const p=at+'<div class="row theme-footer">'.length;return h.slice(0,p)+button('⭐ Bonus points',"hqBonusPoints('"+n+"')",'small primary')+h.slice(p)};
if(typeof rewardPage==='function'){const page=rewardPage;rewardPage=function(){return page.apply(this,arguments)+(kids().includes(rewardPerson)&&!locked()?tasteCard(rewardPerson):'')}}
if(typeof hqFamilyRewards==='function'){const fam=hqFamilyRewards;hqFamilyRewards=function(){const h=fam.apply(this,arguments);return locked()?h:h.replace('<div class="hq-fam-total">','<div class="row" style="flex-wrap:wrap;margin:10px 0">'+kids().map(n=>button('⭐ Bonus for '+q(shortFunName(n)),"hqBonusPoints('"+n+"')",'small primary')).join('')+kids().map(n=>button('👅 Tasting: '+q(shortFunName(n)),"openRewards('"+n+"')",'small')).join('')+'</div><div class="hq-fam-total">')}}

/* ---- keep leftover points after a claim, when the reward says so ---- */
const edit=editReward;editReward=function(){const r=edit.apply(this,arguments),x=rewardFor(rewardPerson),box=document.getElementById('formFields');if(box){const d=document.createElement('div');d.className='full';d.innerHTML='<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" name="carry" style="width:22px;height:22px" '+(x.carry?'checked':'')+'><span>Keep leftover points after claiming (good for pocket money)</span></label>';box.append(d)}return r};
const claim=claimFor;claimFor=function(n){claim.apply(this,arguments);const r=rewardFor(n);if(r.carry&&activeRewardAction)document.getElementById('pinMessage').textContent=shortFunName(n)+' has '+rewardBalance(n)+' points. Confirm that the reward has been given. This takes off '+r.threshold+' points and keeps the other '+(rewardBalance(n)-r.threshold)+'.'};
const confirmPin=confirmRewardPin;confirmRewardPin=function(e){const a=activeRewardAction,r=a&&a.kind==='claim'?rewardFor(a.person):null,t=r&&r.carry?Number(r.threshold):0,before=t?new Set(db.points.map(p=>p.id)):null;
  confirmPin.apply(this,arguments);if(t&&keepLeftovers(db,before,a.person,t)){save();render()}};
render();
});
})();
