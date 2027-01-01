import{n as e,r as t,t as n}from"./index-D2z9THux.js";var r=t(e(),1),i=n(),a=[`bursts`,`stars`,`shards`,`cosmos`,`rainbow`,`swirl`,`glitter`,`gold`],o=1100,s=`#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`,c=`#version 300 es
precision highp float;

uniform vec2 uSize;
uniform float uAspect;
uniform vec2 uTilt;
uniform vec2 uLight;
uniform float uDistance;
uniform int uPreset;
uniform float uIntensity;
uniform float uScale;
uniform float uEdge;
uniform float uFrame;
uniform float uRadius;
uniform float uGlare;
uniform vec3 uFoil;

out vec4 outColor;

const float TAU = 6.28318530718;

struct Foil {
  float mask;
  float angle;
  float jitter;
  vec2 facet;
};

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + 17.31));
}

vec3 hue(float t) {
  t = abs(fract(t * 0.5) * 2.0 - 1.0);
  vec3 c = mix(vec3(0.1, 0.25, 1.0), vec3(0.0, 0.85, 1.0), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.25, 1.0, 0.2), smoothstep(0.25, 0.45, t));
  c = mix(c, vec3(1.0, 0.92, 0.05), smoothstep(0.45, 0.65, t));
  c = mix(c, vec3(1.0, 0.45, 0.05), smoothstep(0.65, 0.85, t));
  return mix(c, vec3(0.95, 0.12, 0.3), smoothstep(0.85, 1.0, t));
}

Foil bursts(vec2 p) {
  vec2 q = mat2(0.7071068, 0.7071068, -0.7071068, 0.7071068) * (p - vec2(0.5, 0.5 * uAspect)) / (0.283 / uScale);
  vec2 d = fract(q) - 0.5;
  float u = length(d) / 0.49;
  float angle = atan(d.y, d.x);
  if (u < 0.12) {
    float ring = min(floor(u / 0.045 + 0.5), 2.0);
    float count = max(1.0, ring * 6.0);
    float spot = (floor(angle / TAU * count) + 0.5) / count * TAU;
    vec2 dot = vec2(cos(spot), sin(spot)) * ring * 0.045;
    float m = smoothstep(0.024, 0.012, length(d / 0.49 - dot));
    return Foil(m, angle, 0.5, vec2(0.0));
  }
  bool inner = u < 0.66;
  float slot = angle / TAU * (inner ? 56.0 : 72.0);
  bool shifted = mod(floor(slot), 2.0) > 0.5;
  vec2 band = inner ? (shifted ? vec2(0.45, 0.61) : vec2(0.33, 0.49)) : (shifted ? vec2(0.84, 0.99) : vec2(0.7, 0.85));
  float across = abs(u - (band.x + band.y) * 0.5) / ((band.y - band.x) * 0.5);
  float along = abs(fract(slot) - 0.5) * 2.0;
  float width = inner ? 0.72 : 0.6;
  float m = smoothstep(1.0, 0.78, across) * smoothstep(width, width - 0.2, along);
  return Foil(m, angle, 0.5, vec2(0.0));
}

Foil stars(vec2 p) {
  Foil best = Foil(0.0, 0.0, 0.0, vec2(0.0));
  vec2 g = p / (0.08 / uScale);
  vec2 base = floor(g);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      float pick = hash(id + 1.3);
      vec2 d = g - (id + 0.5 + (hash2(id) - 0.5) * 0.55);
      float m = smoothstep(0.07, 0.035, length(d));
      if (pick < 0.62) {
        float size = mix(0.16, 0.5, pow(hash(id + 9.0), 1.8));
        float sector = TAU / (pick < 0.3 ? 4.0 : 5.0);
        float k = abs(fract((atan(d.y, d.x) + hash(id + 4.0) * TAU) / sector) - 0.5) * 2.0;
        float edge = size * mix(1.0, 0.36, pow(k, 0.6));
        m = smoothstep(edge, edge * 0.8, length(d));
      }
      if (m > best.mask) best = Foil(m, hash(id + 6.0) * TAU, hash(id + 8.0), (hash2(id + 2.0) - 0.5) * 0.6);
    }
  }
  return best;
}

Foil shards(vec2 p) {
  vec2 g = p * 19.0 * uScale;
  vec2 base = floor(g);
  float best = 9.0;
  float second = 9.0;
  vec2 id = base;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = base + vec2(float(i), float(j));
      float d = length(cell + 0.08 + hash2(cell) * 0.84 - g);
      if (d < best) {
        second = best;
        best = d;
        id = cell;
      } else if (d < second) {
        second = d;
      }
    }
  }
  float crack = smoothstep(0.015, 0.07, second - best);
  float shine = 0.25 + 0.75 * pow(hash(id + 7.7), 2.0);
  return Foil((0.2 + 0.8 * crack) * shine, hash(id + 3.17) * TAU, hash(id + 11.73), (hash2(id + 5.0) - 0.5) * 0.5);
}

Foil cosmos(vec2 p) {
  Foil best = Foil(0.0, 0.0, 0.0, vec2(0.0));
  vec2 g = p / (0.16 / uScale);
  vec2 base = floor(g);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 id = base + vec2(float(i), float(j));
      vec2 d = g - (id + 0.5 + (hash2(id) - 0.5) * 0.7);
      float size = mix(0.16, 0.52, hash(id + 2.0));
      float r = length(d);
      float m = max(smoothstep(0.05, 0.0, abs(r - size)), smoothstep(size, size - 0.04, r) * 0.22);
      if (m > best.mask) best = Foil(m, hash(id + 6.0) * TAU + atan(d.y, d.x) * 0.5, hash(id + 1.0), (hash2(id + 4.0) - 0.5) * 0.5);
    }
  }
  vec2 fine = p / (0.035 / uScale);
  vec2 cell = floor(fine);
  float dots = smoothstep(0.2, 0.1, length(fine - cell - 0.5 - (hash2(cell + 9.0) - 0.5) * 0.6)) * step(0.55, hash(cell + 2.0));
  if (dots > best.mask) best = Foil(dots, hash(cell) * TAU, hash(cell + 3.0), (hash2(cell + 7.0) - 0.5) * 0.6);
  return best;
}

Foil rainbow(vec2 p) {
  return Foil(0.86 + 0.14 * hash(floor(p * 700.0 * uScale)), 0.2, 0.5, vec2(0.0));
}

Foil swirl(vec2 p) {
  vec2 d = p - vec2(0.5, 0.42 * uAspect);
  float angle = atan(d.y, d.x);
  float rays = 0.55 + 0.45 * smoothstep(0.3, 0.7, abs(fract(angle / TAU * 60.0 * uScale) - 0.5) * 2.0);
  return Foil(rays, angle, length(d), vec2(0.0));
}

Foil glitter(vec2 p) {
  vec2 g = p * 72.0 * uScale;
  vec2 cell = floor(g);
  float size = mix(0.18, 0.4, hash(cell + 3.0));
  float m = smoothstep(size, size * 0.55, length(fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.5)) * step(0.25, hash(cell + 5.0));
  return Foil(m, hash(cell + 7.0) * TAU, hash(cell + 9.0), (hash2(cell + 11.0) - 0.5) * 0.9);
}

Foil gold(vec2 p) {
  Foil flake = glitter(p * 0.8);
  if (flake.mask > 0.5) return flake;
  float etch = 0.55 + 0.45 * smoothstep(0.2, 0.8, abs(fract((p.x * 0.6 + p.y) * 140.0 * uScale) - 0.5) * 2.0);
  return Foil(etch, 0.9, 0.4, vec2(0.0));
}

vec3 sparkles(vec2 p, vec3 halfway, vec2 sweep, float awake) {
  vec2 g = p * 62.0;
  vec2 cell = floor(g);
  vec2 d = fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.36;
  float spin = hash(cell + 3.0) * TAU;
  d = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * d;
  vec2 a = abs(d);
  float hexagon = max(a.x * 0.866 + a.y * 0.5, a.y);
  float size = mix(0.22, 0.38, hash(cell + 2.0));
  float piece = smoothstep(size, size - 0.07, hexagon) * step(0.42, hash(cell + 4.0));
  vec3 facet = normalize(vec3((hash2(cell + 6.0) - 0.5) * 0.9, 1.0));
  float flash = pow(max(dot(facet, halfway), 0.0), 6.0);
  vec3 tint = hue(dot(sweep, vec2(cos(spin), sin(spin))) * 1.2 + dot(sweep, vec2(0.8, 0.6)) * 0.8 + hash(cell + 8.0) * 0.5);
  vec3 color = piece * tint * (0.3 + 1.6 * flash) * awake;
  vec2 fine = p * 210.0;
  vec2 speckCell = floor(fine);
  float speck = smoothstep(0.24, 0.0, length(fract(fine) - 0.5 - (hash2(speckCell) - 0.5) * 0.5)) * step(0.72, hash(speckCell + 1.0));
  float speckFlash = pow(max(dot(normalize(vec3((hash2(speckCell + 2.0) - 0.5) * 0.9, 1.0)), halfway), 0.0), 10.0);
  return color + vec3(1.2) * speck * speckFlash * (1.0 - piece);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uSize.x, 1.0 - gl_FragCoord.y / uSize.y);
  vec2 p = vec2(uv.x, uv.y * uAspect);
  vec2 center = vec2(0.5, 0.5 * uAspect);
  vec2 q = abs(p - center) - center + uRadius;
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float pixel = 1.0 / uSize.x;
  float alpha = clamp(0.5 - outside / pixel, 0.0, 1.0);
  if (alpha <= 0.0) {
    outColor = vec4(0.0);
    return;
  }
  vec3 art = vec3(0.0);

  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTilt.x), sin(uTilt.x), 0.0, -sin(uTilt.x), cos(uTilt.x));
  mat3 ry = mat3(cos(uTilt.y), 0.0, -sin(uTilt.y), 0.0, 1.0, 0.0, sin(uTilt.y), 0.0, cos(uTilt.y));
  mat3 turn = rx * ry;
  vec3 world = turn * vec3(p - center, 0.0);
  vec3 view = normalize(transpose(turn) * (vec3(0.0, 0.0, uDistance) - world));
  vec3 lamp = vec3((uLight - 0.5) * vec2(1.1, 1.1 * uAspect), 0.9);
  vec3 light = normalize(transpose(turn) * (lamp - world));
  vec3 halfway = normalize(light + view);
  vec2 sweep = light.xy + view.xy;
  float sheen = pow(max(halfway.z, 0.0), 10.0);
  float shine = pow(max(halfway.z, 0.0), 80.0);
  float frame = 1.0 - smoothstep(uFrame - pixel, uFrame + pixel, -outside);

  Foil f;
  if (uPreset == 0) f = bursts(p);
  else if (uPreset == 1) f = stars(p);
  else if (uPreset == 2) f = shards(p);
  else if (uPreset == 3) f = cosmos(p);
  else if (uPreset == 4) f = rainbow(p);
  else if (uPreset == 5) f = swirl(p);
  else if (uPreset == 6) f = glitter(p);
  else f = gold(p);

  vec3 metal = uPreset == 7 ? vec3(1.0, 0.74, 0.38) * dot(uFoil, vec3(0.3333)) * 1.15 : uFoil;
  vec4 look = uPreset == 0 ? vec4(0.25, 1.9, 0.12, 1.0)
    : uPreset == 1 ? vec4(0.6, 1.4, 0.3, 1.0)
    : uPreset == 2 ? vec4(0.9, 0.9, 0.6, 0.5)
    : uPreset == 3 ? vec4(0.7, 1.2, 0.35, 0.85)
    : uPreset == 4 ? vec4(0.0, 2.2, 0.0, 0.45)
    : uPreset == 5 ? vec4(1.6, 0.3, 0.0, 0.4)
    : uPreset == 6 ? vec4(0.9, 1.0, 0.6, 1.0)
    : vec4(0.3, 1.0, 0.2, 0.95);
  vec2 dir = vec2(cos(f.angle), sin(f.angle));
  float phase = dot(sweep, dir) * look.x + dot(sweep, vec2(0.8, 0.6)) * look.y + f.jitter * look.z;
  float spoke = 1.0;
  if (uPreset == 5) {
    float facing = dot(normalize(sweep + 0.0001), dir);
    phase = f.jitter * 2.4 + facing * 0.6 + length(sweep) * 0.8;
    spoke = 0.3 + 0.7 * smoothstep(0.25, 0.95, abs(facing));
  }
  vec3 tint = hue(phase);
  if (uPreset == 7) tint = mix(tint, metal, 0.65);
  float glint = pow(max(dot(normalize(vec3(f.facet, 1.0)), halfway), 0.0), 24.0) * step(0.001, length(f.facet));
  bool layered = uPreset == 2 || uPreset == 4 || uPreset == 5 || uPreset == 7;
  vec3 foil = (layered ? tint : mix(tint, vec3(1.0), 0.12)) * (1.15 + 0.3 * sheen) + metal * glint * 1.2;
  float tilted = smoothstep(0.02, 0.21, length(sin(uTilt)));
  float awake = tilted;
  float strength = uIntensity * f.mask * (1.0 - frame) * awake;
  float band = uPreset == 5 ? spoke : layered ? 0.25 + 0.75 * smoothstep(0.3, 0.95, 0.5 + 0.5 * cos(phase * TAU * 0.5 + 1.3)) : 1.0;
  vec3 color = layered
    ? 1.0 - (1.0 - art) * (1.0 - clamp(foil * look.w * band * strength, 0.0, 1.0))
    : mix(art, foil, clamp(strength * look.w, 0.0, 1.0));
  color += sparkles(p, halfway, sweep, mix(0.55, 1.0, tilted)) * uEdge * frame;
  color += uFoil * sheen * 0.12 * frame;
  color += vec3(shine * 0.3) * uGlare * tilted;
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(color * alpha, alpha);
}
`,l=(e,t,n)=>Math.min(n,Math.max(t,e)),u=e=>{let t=[.78,.8,.84];if(typeof document>`u`)return t;let n=document.createElement(`canvas`).getContext(`2d`);if(!n)return t;n.fillStyle=`#000000`,n.fillStyle=e;let r=n.fillStyle;return!r.startsWith(`#`)||r.length!==7?t:[1,3,5].map(e=>(parseInt(r.slice(e,e+2),16)/255)**2.2)},d=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null};function f({children:e,preset:t=`bursts`,intensity:n=.85,scale:f=1,edgeSparkle:p=.8,frame:m=4,glare:h=.5,foilColor:g=`#e2e6ec`,radius:_=14,tiltMax:v=14,hoverScale:y=1.04}){let b=r.useRef(null),x=r.useRef(null),S=r.useRef(null),C=r.useRef(null),w=r.useRef(null),T=r.useRef({x:.5,y:.5,inside:!1}),E=r.useRef(null);w.current={preset:Math.max(0,a.indexOf(t)),intensity:l(n,0,1),scale:l(f,.25,4),edgeSparkle:l(p,0,1),frame:l(m,0,20)/100,glare:l(h,0,1),foil:u(g),radius:Math.max(0,_),tiltMax:l(v,0,45),hoverScale:l(y,.8,1.3)},r.useEffect(()=>{E.current?.()}),r.useEffect(()=>{let e=b.current,t=x.current,n=C.current;if(!e||!t||!n)return;let r=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,i=n.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1}),a=null,l=null,u={};if(i){let e=d(i,i.VERTEX_SHADER,s),t=d(i,i.FRAGMENT_SHADER,c);if(e&&t&&(a=i.createProgram(),i.attachShader(a,e),i.attachShader(a,t),i.bindAttribLocation(a,0,`position`),i.linkProgram(a),i.deleteShader(e),i.deleteShader(t),i.getProgramParameter(a,i.LINK_STATUS)||(i.deleteProgram(a),a=null)),a){l=i.createBuffer(),i.bindBuffer(i.ARRAY_BUFFER,l),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),i.STATIC_DRAW),i.enableVertexAttribArray(0),i.vertexAttribPointer(0,2,i.FLOAT,!1,0,0);for(let e of[`uSize`,`uAspect`,`uTilt`,`uLight`,`uDistance`,`uPreset`,`uIntensity`,`uScale`,`uEdge`,`uFrame`,`uRadius`,`uGlare`,`uFoil`])u[e]=i.getUniformLocation(a,e)}}let f={tiltX:0,tiltY:0,tiltVX:0,tiltVY:0,lightX:.36,lightY:.26,lightVX:0,lightVY:0,lift:1,liftV:0},p=0,m=0,h=!0,g=!0,_=0,v=()=>{if(!i||!a)return;let e=w.current,t=n.width,r=n.height;t&&r&&(i.viewport(0,0,t,r),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.useProgram(a),i.uniform2f(u.uSize,t,r),i.uniform1f(u.uAspect,r/t),i.uniform2f(u.uTilt,f.tiltX*Math.PI/180,f.tiltY*Math.PI/180),i.uniform2f(u.uLight,f.lightX,f.lightY),i.uniform1f(u.uDistance,o/Math.max(1,n.clientWidth)),i.uniform1i(u.uPreset,e.preset),i.uniform1f(u.uIntensity,e.intensity),i.uniform1f(u.uScale,e.scale),i.uniform1f(u.uEdge,e.edgeSparkle),i.uniform1f(u.uFrame,e.frame),i.uniform1f(u.uRadius,e.radius/Math.max(1,n.clientWidth)),i.uniform1f(u.uGlare,e.glare),i.uniform3f(u.uFoil,e.foil[0],e.foil[1],e.foil[2]),i.drawArrays(i.TRIANGLES,0,3))},y=(e,t,n,r,i,a)=>{let o=t+((n-e)*r-t*i)*a;return[e+o*a,o]},D=e=>{if(p=0,!g)return;let n=Math.min(1/30,Math.max(1/240,(e-m)/1e3));m=e;let i=w.current,a=T.current,s=0,c=0,l=.36,u=.26,d=1;a.inside&&!r&&(s=(.5-a.y)*2*i.tiltMax,c=(a.x-.5)*2*i.tiltMax,l=a.x,u=a.y,d=i.hoverScale);let b=Math.ceil(n/(1/240)),x=n/b;for(let e=0;e<b;e++)[f.tiltX,f.tiltVX]=y(f.tiltX,f.tiltVX,s,150,16,x),[f.tiltY,f.tiltVY]=y(f.tiltY,f.tiltVY,c,150,16,x),[f.lightX,f.lightVX]=y(f.lightX,f.lightVX,l,220,30,x),[f.lightY,f.lightVY]=y(f.lightY,f.lightVY,u,220,30,x),[f.lift,f.liftV]=y(f.lift,f.liftV,d,320,30,x);t.style.transform=`perspective(${o}px) scale(${f.lift}) rotateX(${f.tiltX}deg) rotateY(${f.tiltY}deg)`,S.current&&(S.current.style.transform=`translate(${-f.tiltY*.7}px, ${f.tiltX*.7}px) scale(${.9+(f.lift-1)*1.5})`),v(),_=Math.abs(f.tiltVX)+Math.abs(f.tiltVY)+Math.abs(f.liftV)*40+(Math.abs(f.lightVX)+Math.abs(f.lightVY))*60+Math.abs(f.tiltX-s)+Math.abs(f.tiltY-c)>.02?0:_+n,!h||_>.3||(p=requestAnimationFrame(D))},O=()=>{!p&&g&&(_=0,m=performance.now(),p=requestAnimationFrame(D))};E.current=O;let k=()=>{let e=Math.min(window.devicePixelRatio||1,2),t=Math.max(1,Math.round(n.clientWidth*e)),r=Math.max(1,Math.round(n.clientHeight*e));(n.width!==t||n.height!==r)&&(n.width=t,n.height=r),v(),O()},A=new ResizeObserver(k);A.observe(n);let j=new IntersectionObserver(e=>{(h=e.some(e=>e.isIntersecting))&&O()});return j.observe(e),k(),()=>{g=!1,cancelAnimationFrame(p),E.current=null,A.disconnect(),j.disconnect(),i&&(i.deleteBuffer(l),i.deleteProgram(a))}},[]);let D=e=>{if(e.pointerType===`touch`&&e.type===`pointermove`&&!e.buttons)return;let t=e.currentTarget.getBoundingClientRect();T.current={x:l((e.clientX-t.left)/t.width,0,1),y:l((e.clientY-t.top)/t.height,0,1),inside:!0},E.current?.()},O=()=>{T.current={...T.current,inside:!1},E.current?.()};return i.jsxs(`div`,{ref:b,className:`relative w-full touch-none select-none`,onPointerEnter:D,onPointerMove:D,onPointerDown:D,onPointerLeave:O,onPointerUp:e=>e.pointerType===`touch`&&O(),onPointerCancel:O,onDragStart:e=>e.preventDefault(),children:[i.jsx(`span`,{ref:S,className:`pointer-events-none absolute inset-[8%_6%_-3%] rounded-[14px] bg-black/40 blur-[18px]`,"aria-hidden":!0}),i.jsxs(`div`,{ref:x,className:`relative will-change-transform`,children:[e,i.jsx(`canvas`,{ref:C,className:`pointer-events-none absolute inset-0 block h-full w-full rounded-[5%/3.6%] mix-blend-screen`,"aria-hidden":!0})]})]})}export{f as default};