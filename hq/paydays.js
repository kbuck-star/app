/* Marks paydays on HQ's calendar. The dates live with the family wall's settings in Supabase; no amounts are kept. */
(function(){
const L=window.HQ_LINK;if(!L||L.C.role==='kid')return;
let pays=[];
function dress(){const main=document.getElementById('main');if(!main||!pays.length)return;
  main.querySelectorAll('.calendar .day:not([data-pay])').forEach(d=>{const b=d.querySelector('.daynum'),k=(/showDay\('(\d{4}-\d\d-\d\d)'\)/.exec(b?.getAttribute('onclick')||'')||[])[1];if(!k)return;d.dataset.pay='';
    Model.paydays(pays,k,k).forEach(p=>{const s=document.createElement('div');s.className='hq-payday';s.textContent='💰 '+shortFunName(p.person)+'’s payday';b.after(s)})})}
async function start(){
  try{const r=await L.sb.from('family_views').select('settings').eq('household_id',L.C.hid).maybeSingle();if(r.error)throw r.error;pays=(r.data&&r.data.settings&&r.data.settings.paydays)||[]}catch(e){console.warn('Paydays:',e&&e.message);return}
  const css=document.createElement('style');css.textContent='.hq-payday{margin:3px 0;padding:2px 7px;border-radius:8px;background:#fff3c4;color:#5c4200;border:1px solid #e0b93a;font-size:11px;font-weight:800;line-height:1.35}';document.head.appendChild(css);
  const main=document.getElementById('main');if(main)new MutationObserver(dress).observe(main,{childList:true});dress()}
if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
