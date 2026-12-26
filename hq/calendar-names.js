/* HQ's calendar shows each child's name on every day, but the name did nothing. Now it opens that day at
   that child, with a button to change just that day. Uses HQ's own day panel and care form. */
function start(){
const main=document.getElementById('main');if(!main||typeof showDay!=='function')return;
const css=document.createElement('style');css.textContent='.calendar .day .calchild,.calendar .day .mini{cursor:pointer}.calendar .calchild:focus-visible{outline:3px solid currentColor;outline-offset:2px;border-radius:12px}#calendar-day-detail h3.hq-kid{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;scroll-margin-top:20px}';document.head.appendChild(css);
const dayOf=el=>{const b=el.closest('.day')?.querySelector('.daynum');return (/showDay\('(\d{4}-\d\d-\d\d)'\)/.exec(b?.getAttribute('onclick')||'')||[])[1]};
const nameOf=el=>{const c=el.classList.contains('calchild')?el:el.previousElementSibling;return c?.classList.contains('calchild')?c.textContent.trim():''};
function changeDay(c,d){edit('care',null,null,d);const k=document.getElementById('f_child'),t=document.getElementById('f_careType');if(k){k.value=c.id;updateHomes()}if(t)t.value='Extended / changed'}
function open(el){const d=dayOf(el),n=nameOf(el);if(!d)return;showDay(d);
  const h=[...document.querySelectorAll('#calendar-day-detail h3')].find(x=>x.dataset.kid===n||x.textContent.trim()===n);if(h)setTimeout(()=>h.scrollIntoView({behavior:'smooth',block:'start'}),0)}
function dress(){
  main.querySelectorAll('.calendar .calchild:not([role])').forEach(x=>{x.setAttribute('role','button');x.tabIndex=0;x.setAttribute('aria-label',x.textContent.trim()+', open this day')});
  main.querySelectorAll('#calendar-day-detail>h3:not(.hq-kid)').forEach(h=>{const c=db.children.find(c=>c.name===h.textContent.trim());if(!c)return;h.classList.add('hq-kid');h.dataset.kid=c.name;
    const b=document.createElement('button');b.type='button';b.className='small';b.textContent='Change this day';b.onclick=()=>changeDay(c,activeDay);h.appendChild(b)})}
main.addEventListener('click',e=>{const x=e.target.closest('.calendar .day .calchild,.calendar .day .mini');if(x)open(x)});
main.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.calendar .calchild')){e.preventDefault();open(e.target)}});
new MutationObserver(dress).observe(main,{childList:true});dress();
}
/* this file loads before HQ's page has been drawn */
if(document.readyState==='complete')start();else window.addEventListener('load',start);
