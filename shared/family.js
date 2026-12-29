/* Shared starter for the family's apps: sign-in, household, saving taps, keeping up to date.
   Nothing personal belongs in this file. The key below is Supabase's public one. */
(function(){
const URL_='https://edlswiwtimlnyciehcoo.supabase.co',KEY='sb_publishable_dus2dBZpWLbo-OPsVRS2vQ_APNhNWNx';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const uid=()=>crypto.randomUUID();

/* app: a short name. It keeps this app's sign-in and saved copy apart from HQ, CamOS and Money,
   which share the same web address. */
window.FamilyApp=function(app){
  const K=n=>app+'-'+n;
  const sb=window.supabase.createClient(URL_,KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:K('auth')}});
  let C=read(K('who'),null),view=read(K('view'),null),waiting=read(K('waiting'),[]),queue=read(K('queue'),[]),settings=read(K('settings'),{}),ticks=read(K('ticks'),[]),busy=null;

  async function signIn(email,password){const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error}
  /* who is signed in, and which household. Offline, the last answer is used. */
  async function who(){
    /* renewing an old sign-in without internet is retried for up to a minute: don't wait, use the saved copy */
    const slow=new Promise(r=>C&&setTimeout(r,navigator.onLine?6000:500,{data:{session:null},error:true}));
    const {data:{session},error}=await Promise.race([sb.auth.getSession(),slow]);
    if(!session)return error&&C?C:null;
    if(C&&C.uid===session.user.id&&!navigator.onLine)return C;
    const uid_=session.user.id;
    try{
      const a=await sb.rpc('hq_accept_invites');if(a.error)throw a.error;
      let hid=(a.data||[])[0];if(hid&&typeof hid==='object')hid=Object.values(hid)[0];
      if(!hid)return {uid:uid_,role:'none'};
      const m=await sb.from('household_members').select('role').eq('household_id',hid).eq('user_id',uid_).maybeSingle();if(m.error)throw m.error;
      const next={uid:uid_,hid,role:(m.data&&m.data.role)||'none'};
      if(C&&C.uid!==next.uid){view=null;queue=[];waiting=[];ticks=[];['view','queue','waiting','settings','ticks'].forEach(k=>localStorage.removeItem(K(k)))}
      C=next;write(K('who'),C);return C;
    }catch(e){if(C&&C.uid===uid_)return C;throw e}
  }
  let leaving=false;
  async function signOut(){leaving=true;['who','view','queue','waiting','settings','ticks'].forEach(k=>localStorage.removeItem(K(k)));try{await caches.delete(K('pics'))}catch(_){}await sb.auth.signOut()}
  /* the sign-in was ended somewhere else: go back to the sign-in screen */
  sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&C&&!leaving){C=null;localStorage.removeItem(K('who'));setTimeout(()=>location.reload(),0)}});

  /* a tap: kept on this device until it has been sent */
  function send(kind,payload){queue.push({id:uid(),kind,payload,created_at:new Date().toISOString()});write(K('queue'),queue);refresh()}
  /* what the screen should lay over the view, oldest first */
  function pending(){const seen=new Set();return [...waiting,...queue,...ticks].filter(e=>!seen.has(e.id)&&seen.add(e.id)).sort((a,b)=>a.created_at<b.created_at?-1:a.created_at>b.created_at?1:0)}

  async function sync(){
    const out=queue.slice();
    if(out.length){const r=await sb.from('family_events').upsert(out.map(e=>({id:e.id,household_id:C.hid,kind:e.kind,payload:e.payload,created_at:e.created_at})),{onConflict:'id',ignoreDuplicates:true});if(r.error)throw r.error}
    /* events first, then the view: HQ writes the view before it marks events as done, so nothing blinks out */
    const e=await sb.from('family_events').select('id,kind,payload,created_at').eq('household_id',C.hid).is('processed_at',null).order('created_at').limit(1000);if(e.error)throw e.error;
    /* what was ticked in CamOS, so both screens agree. The app still works if this can't be read. */
    const t=await sb.rpc('hq_ticks',{hid:C.hid});if(!t.error&&Array.isArray(t.data)){ticks=t.data;write(K('ticks'),ticks)}
    const v=await sb.from('family_views').select('data,settings,updated_at').eq('household_id',C.hid).maybeSingle();if(v.error)throw v.error;
    waiting=e.data||[];write(K('waiting'),waiting);const sent=new Set(out.map(x=>x.id));queue=queue.filter(x=>!sent.has(x.id));write(K('queue'),queue);
    if(v.data){view=v.data.data;settings=v.data.settings||{};write(K('view'),view);write(K('settings'),settings)}
  }
  const heard=[];let ok=true;
  function refresh(){if(!C||!C.hid)return Promise.resolve();
    if(busy){busy.again=true;return busy}
    let again=false;busy=(async()=>{try{await sync();ok=true}catch(_){ok=false}})();const me=busy;
    me.then(()=>{again=me.again;busy=null;heard.forEach(f=>f());if(again&&ok)refresh()});return me}
  function start(onChange){heard.push(onChange);refresh();setInterval(()=>{if(document.visibilityState==='visible')refresh()},60000);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()});addEventListener('online',refresh)}

  /* private pictures: <household>/<name>.webp in the "family" store, with a copy kept for offline */
  async function file(name){const path=C.hid+'/'+name,req=new Request(location.origin+'/__'+app+'/'+encodeURIComponent(name));
    let box=null;try{box=await caches.open(K('pics'))}catch(_){}
    const r=await sb.storage.from('family').download(path);
    if(!r.error&&r.data){try{box&&await box.put(req,new Response(r.data))}catch(_){}return r.data}
    const hit=box&&await box.match(req);return hit?hit.blob():null}
  async function picture(name){const b=await file(name+'.webp');return b?URL.createObjectURL(b):''}
  async function savePicture(name,blob){const r=await sb.storage.from('family').upload(C.hid+'/'+name+'.webp',blob,{upsert:true,contentType:'image/webp'});if(r.error)throw r.error}

  return {signIn,signOut,who,send,pending,refresh,start,file,picture,savePicture,sb,get view(){return view},get settings(){return settings},get online(){return ok}};
};
})();
