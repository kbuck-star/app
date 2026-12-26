/* A light tidy of HQ. Safe to spend leaves the menu, the plain look is the default, there is a search box
   above the menu, and each Overview tile can be switched off and on. Nothing in HQ's records is changed:
   the choices are kept on this device only. */
(function(){
const L=window.HQ_LINK;if(L&&L.C.role==='kid')return;
const get=(k,d)=>{try{return localStorage.getItem(k)??d}catch(_){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
/* once per device, before HQ draws itself: start from the plain look. The fun looks are still in the picker. */
if(!get('hq-tidy-look','')){put('hq-theme','classic');put('hq-tidy-look','1')}

/* the Overview's tiles, by HQ's own class names */
const TILES=[['Since you last looked','.hq-changes'],['Right now','.hq-now'],['Our Sims','.hq-sim-strip'],['Whose page','.hq-view-switch'],['Where are the kids?','.hq-kc'],
 ['Something to look forward to','.celebration-section'],['Coming up','.hq-next-days'],['Reminders','.wall-reminders'],['Today and next up','.dashboard-columns'],['Family rewards','.hq-fam-rewards'],['Goats','.hq-goats']];
let off=[];try{off=JSON.parse(get('hq-tidy-off','[]'));if(!Array.isArray(off))off=[]}catch(_){off=[]}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

function start(){
const main=document.getElementById('main'),menu=document.getElementById('nav');if(!main||!menu||typeof nav==='undefined'||typeof go!=='function')return;
const css=document.createElement('style'),hide=document.createElement('style');
css.textContent=`.hq-sts-chip{display:none!important}
.hq-find{margin:0 0 10px;position:relative}.hq-find input{width:100%;min-height:44px;border-radius:12px;border:1.5px solid #c9ced6;padding:0 14px;font:inherit;font-size:16px;background:#fff;color:#1b2330}
.hq-find div{display:grid;gap:4px;margin-top:6px}.hq-find div button{text-align:left;min-height:44px;border-radius:10px;padding:0 12px;border:0;background:#eef1f5;color:#1b2330;font:inherit;font-weight:600;cursor:pointer}.hq-find p{margin:8px 4px;font-size:14px}
#hqTidy{border:0;border-radius:22px;padding:24px;width:min(440px,calc(100vw - 32px));color:#1b2330;background:#fff}#hqTidy::backdrop{background:#1b233066}#hqTidy h2{margin:0 0 4px}#hqTidy label{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;border-top:1px solid #e6e8ec;font-size:17px;cursor:pointer}#hqTidy input{width:24px;height:24px;flex:none}
.hq-tidy-row{text-align:center;margin:18px 0}`;
document.head.append(css,hide);
const paint=()=>{hide.textContent=TILES.filter(t=>off.includes(t[0])).map(t=>'#main>'+t[1]).join(',')+'{display:none!important}'};paint();

/* Safe to spend: out of the menu, and an old link to it goes to the Overview */
const at=nav.findIndex(x=>x[0]==='spend');if(at>=0)nav.splice(at,1);
const go0=go;window.go=function(r){return go0.apply(this,[r==='spend'?'dashboard':r].concat([].slice.call(arguments,1)))};

/* extra words for pages whose names don't say everything that is in them */
const WORDS={calendar:'appointments events custody handover week month',daily:'check in notes diary log',profiles:'us kids people',ndis:'physio speech ot therapist appointment provider goals',ndisPlanning:'invoice claims budget plan',meds:'medicine tablets doctor dose',life:'birthday tasks bills jobs home',finance:'money bills budget',comm:'message email reply',court:'legal lawyer orders',reports:'print',settings:'backup export theme',shopping:'groceries',rewards:'points chores',routines:'morning evening chores',memories:'photos'};
const box=document.createElement('div');box.className='hq-find';box.innerHTML='<input type="search" placeholder="Find a page" aria-label="Find a page" autocomplete="off"><div></div>';menu.before(box);
const inp=box.querySelector('input'),res=box.querySelector('div');
const hits=()=>{const q=inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);return q.length?nav.map(x=>[x,x[2].toLowerCase(),(WORDS[x[0]]||'')]).filter(([,n,w])=>q.every(t=>n.includes(t)||w.split(' ').some(k=>k.startsWith(t)))).sort((a,b)=>b[1].includes(q[0])-a[1].includes(q[0])).slice(0,6).map(h=>h[0]):null};
const list=()=>{const h=hits();res.innerHTML=!h?'':h.length?h.map(x=>`<button type="button" data-p="${esc(x[0])}">${esc(x[2])}</button>`).join(''):'<p>No page like that. Try another word.</p>'};
const open=r=>{inp.value='';list();inp.blur();window.go(r)};
inp.addEventListener('input',list);inp.addEventListener('keydown',e=>{const h=hits();if(e.key==='Enter'&&h&&h[0]){e.preventDefault();open(h[0][0])}if(e.key==='Escape'){inp.value='';list()}});
res.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)open(b.dataset.p)});

const dlg=document.createElement('dialog');dlg.id='hqTidy';dlg.setAttribute('aria-label','Tidy my Overview');document.body.append(dlg);
function show(){dlg.innerHTML='<h2>Tidy my Overview</h2><p>Untick anything you’re sick of. Tick it to bring it back. This only changes this device.</p>'+TILES.map(t=>`<label>${esc(t[0])}<input type="checkbox" data-t="${esc(t[0])}" ${off.includes(t[0])?'':'checked'}></label>`).join('')+'<p style="margin:16px 0 0"><button type="button" class="primary" data-x>Done</button></p>';dlg.showModal()}
dlg.addEventListener('change',e=>{const t=e.target.dataset.t;if(!t)return;off=e.target.checked?off.filter(x=>x!==t):[...off,t];put('hq-tidy-off',JSON.stringify(off));paint()});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))dlg.close()});
function dress(){if(route!=='dashboard'||main.querySelector('.hq-tidy-row')||!main.querySelector('.dashboard-columns')||document.body.classList.contains('wall-mode'))return;
  const r=document.createElement('div');r.className='hq-tidy-row';r.innerHTML='<button type="button" class="small">Tidy my Overview</button>';r.firstChild.onclick=show;main.append(r)}
new MutationObserver(dress).observe(main,{childList:true});
if(route==='spend')window.go('dashboard');else render();
}
if(document.readyState==='complete')start();else window.addEventListener('load',start);
})();
