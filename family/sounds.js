/* HQ's sounds, made by the browser: bubbles for a tick, a chime for a finished list, a goat when it's a kid's. */
const Sounds=(()=>{
let a=null,on=true,song=null;const raw={},ready={};try{on=localStorage.getItem('family-sound')!=='off'}catch(_){}
/* the family's own clips, once they have been fetched */
const clip=async(c,n)=>ready[n]||(raw[n]?ready[n]=await new Promise((y,x)=>c.decodeAudioData(raw[n].slice(0),y,x)).catch(()=>null):null);
async function playClip(c,n,vol){const b=await clip(c,n);if(!b||!on)return null;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(c.destination);s.start();return s}
const ctx=()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C||!on)return null;a=a||new C();if(a.state!=='running')a.resume().catch(()=>{});return a};
function tone(c,type,f,t,vol,len,to){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+len+.03)}
function float(el){const r=el?.getBoundingClientRect();if(!r||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const l=document.createElement('div');l.className='bubbles';l.setAttribute('aria-hidden','true');
  for(let i=0;i<20;i++){const s=document.createElement('i'),z=8+Math.random()*26;s.style.cssText=`left:${r.left+30+Math.random()*Math.min(r.width-30,260)}px;top:${r.top+r.height/2}px;width:${z}px;height:${z}px;--dx:${Math.random()*90-45}px;--up:${-150-Math.random()*220}px;animation-delay:${Math.random()*.35}s`;l.append(s)}
  document.body.append(l);setTimeout(()=>l.remove(),2600)}
const api={get on(){return on},get playing(){return !!song},
  load(n,buf){raw[n]=buf;delete ready[n]},has:n=>!!raw[n],
  stopSong(){const s=song;song=null;try{s?.stop()}catch(_){}},
  /* a tablet may refuse sound until it has been touched: then the song waits for the next tap, if it is still wanted */
  song(wanted,changed){const c=ctx();if(!c||!raw.song||song)return;let went=false;
    const go=async()=>{if(went||!wanted())return;went=true;song=await playClip(c,'song',.55);if(song){const me=song;me.onended=()=>{if(song===me)song=null;changed()}}changed()};
    if(c.state==='running')return go();c.resume().then(go).catch(()=>{});addEventListener('pointerdown',()=>c.resume().then(go).catch(()=>{}),{once:true})},
  toggle(){on=!on;try{localStorage.setItem('family-sound',on?'on':'off')}catch(_){}if(!on){try{speechSynthesis.cancel()}catch(_){}api.stopSong()}},
  bubbles(el){float(el);const c=ctx();if(c)for(let i=0;i<8;i++){const f=240+Math.random()*460;tone(c,'sine',f,c.currentTime+Math.random()*.65,.16,.13,f*2.8)}},
  async goat(){const c=ctx();if(!c||await playClip(c,'goat',.7))return;const t=c.currentTime+.5,out=c.createGain(),bp=c.createBiquadFilter(),lfo=c.createOscillator(),lg=c.createGain(),k=.85+Math.random()*.4;
    out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.2,t+.05);out.gain.setValueAtTime(.18,t+.6);out.gain.exponentialRampToValueAtTime(.001,t+1.05);bp.type='bandpass';bp.frequency.value=1250;bp.Q.value=.8;bp.connect(out);out.connect(c.destination);lfo.frequency.value=26;lg.gain.value=60;lfo.connect(lg);
    [['sawtooth',1,.7],['square',1.5,.25]].forEach(([w,m,v])=>{const o=c.createOscillator(),g=c.createGain();o.type=w;g.gain.value=v;[[380,0],[760,.12],[640,.55],[400,1]].forEach(([f,d],i)=>i?o.frequency.linearRampToValueAtTime(f*k*m,t+d):o.frequency.setValueAtTime(f*k*m,t));lg.connect(o.frequency);o.connect(g);g.connect(bp);o.start(t);o.stop(t+1.1)});lfo.start(t);lfo.stop(t+1.1)},
  chime(){const c=ctx();if(c)[660,880,1100,880,1320].forEach((f,i)=>tone(c,'triangle',f,c.currentTime+.5+i*.18,.2,.6))}};
return api;
})();
