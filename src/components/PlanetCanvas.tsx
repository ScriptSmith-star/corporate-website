"use client";
import { useEffect, useRef } from "react";

/* Cinematic WebGL planet backdrop for the home page.
   Raw WebGL1 (no three.js): procedural continents/clouds/city-lights shader,
   atmosphere halo, star field and drifting motes. Scroll drives the journey:
   the planet swells and swings across the viewport as the visitor reads.
   GL init + shader compile are deferred until first interaction / idle timeout
   (the canvas fades in then), so decorative rendering never competes with page
   load. Software rasterizers (SwiftShader/llvmpipe) get a lite shader path. */

const VERT_PLANET = `
attribute vec3 aPos; attribute vec3 aNorm;
uniform float uRotY; uniform float uRotX; uniform float uScale; uniform float uAspect; uniform vec2 uOffset; uniform float uExtra;
varying vec3 vObj; varying vec3 vN;
mat3 rotY(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
void main(){
  vObj = aPos;
  vec3 p = rotX(uRotX) * rotY(uRotY) * aPos;
  vN = rotX(uRotX) * rotY(uRotY) * aNorm;
  float s = uScale * (1.0 + uExtra);
  gl_Position = vec4(p.x*s/uAspect + uOffset.x, p.y*s + uOffset.y, 0.0, 1.0);
}`;

const FRAG_PLANET = `
precision highp float;
varying vec3 vObj; varying vec3 vN;
uniform float uTime;
float hash(vec3 p){ p=fract(p*0.3183099+vec3(0.1,0.2,0.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x), mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x), f.y),
             mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x), mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.,1.,1.)),f.x), f.y), f.z); }
float fbm(vec3 p){ float v=0.0; float a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec3(1.7); a*=0.5; } return v; }
void main(){
  vec3 N = normalize(vN);
  vec3 P = normalize(vObj);
  vec3 V = vec3(0.0,0.0,1.0);
  vec3 sunDir = normalize(vec3(-0.38,0.32,0.9));
  float ndl = dot(N,sunDir);
  float day = smoothstep(-0.28,0.45,ndl);
  float cont = fbm(P*1.7+vec3(11.3,7.1,3.9));
  float land = smoothstep(0.52,0.565,cont);
  vec3 ocean = mix(vec3(0.008,0.06,0.17), vec3(0.02,0.20,0.38), fbm(P*3.1+2.0));
  ocean = mix(ocean, vec3(0.05,0.35,0.42), smoothstep(0.5,0.56,cont)*(1.0-land)*0.7);
  vec3 landCol = mix(vec3(0.14,0.34,0.13), vec3(0.60,0.43,0.20), smoothstep(0.54,0.78,cont));
  landCol = mix(landCol, vec3(0.64,0.52,0.31), smoothstep(0.74,0.92,fbm(P*6.0+4.0))*0.5);
  float ice = smoothstep(0.80,0.93,abs(P.y)+(fbm(P*8.0)-0.5)*0.10);
  vec3 surf = mix(ocean, landCol, land);
  surf = mix(surf, vec3(0.78,0.86,0.96), ice);
  float cl = fbm(P*3.3+vec3(uTime*0.010, uTime*0.004, uTime*0.006)+vec3(7.0,1.0,5.0));
  float clouds = smoothstep(0.55,0.76,cl);
  float city = smoothstep(0.66,0.78,fbm(P*30.0+9.0)) * land * smoothstep(0.58,0.78,fbm(P*5.0+2.0));
  float lights = city * (1.0-day);
  vec3 col = surf * (0.12 + 1.38*day*max(ndl,0.0));
  col += vec3(1.0,0.72,0.38) * lights * 2.3;
  vec3 H = normalize(sunDir+V);
  float spec = pow(max(dot(N,H),0.0),70.0) * (1.0-land) * (1.0-ice) * day * (1.0-clouds*0.65);
  col += vec3(0.65,0.88,1.0) * spec * 0.85;
  float term = smoothstep(-0.38,0.02,ndl) * (1.0-smoothstep(0.02,0.4,ndl));
  col += vec3(0.50,0.22,0.07) * term * 0.30;
  col = mix(col, vec3(1.02)*(0.12+0.85*day), clouds*0.72);
  float fres = pow(1.0-max(dot(N,V),0.0),3.0);
  col += vec3(0.18,0.72,0.68) * fres * (0.22+0.55*day) * 0.80;
  gl_FragColor = vec4(col,1.0);
}`;

const FRAG_PLANET_LITE = `
precision highp float;
varying vec3 vObj; varying vec3 vN;
uniform float uTime;
float hash(vec3 p){ p=fract(p*0.3183099+vec3(0.1,0.2,0.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x), mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x), f.y),
             mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x), mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.,1.,1.)),f.x), f.y), f.z); }
float fbm(vec3 p){ float v=0.0; float a=0.5; for(int i=0;i<3;i++){ v+=a*noise(p); p=p*2.03+vec3(1.7); a*=0.5; } return v; }
void main(){
  vec3 N = normalize(vN);
  vec3 P = normalize(vObj);
  vec3 V = vec3(0.0,0.0,1.0);
  vec3 sunDir = normalize(vec3(-0.38,0.32,0.9));
  float ndl = dot(N,sunDir);
  float day = smoothstep(-0.28,0.45,ndl);
  float cont = fbm(P*1.7+vec3(11.3,7.1,3.9));
  float land = smoothstep(0.52,0.565,cont);
  vec3 ocean = mix(vec3(0.008,0.06,0.17), vec3(0.02,0.20,0.38), cont);
  vec3 landCol = mix(vec3(0.14,0.34,0.13), vec3(0.60,0.43,0.20), smoothstep(0.54,0.78,cont));
  float ice = smoothstep(0.82,0.94,abs(P.y));
  vec3 surf = mix(ocean, landCol, land);
  surf = mix(surf, vec3(0.78,0.86,0.96), ice);
  float clouds = smoothstep(0.55,0.76,fbm(P*3.3+vec3(uTime*0.010,uTime*0.004,uTime*0.006)+vec3(7.0,1.0,5.0)));
  vec3 col = surf * (0.12 + 1.38*day*max(ndl,0.0));
  if(land>0.5 && day<0.6){ float city=smoothstep(0.66,0.78,fbm(P*14.0+9.0)); col += vec3(1.0,0.72,0.38)*city*(1.0-day)*2.0; }
  vec3 H = normalize(sunDir+V);
  float spec = pow(max(dot(N,H),0.0),70.0) * (1.0-land) * (1.0-ice) * day * (1.0-clouds*0.65);
  col += vec3(0.65,0.88,1.0) * spec * 0.85;
  float term = smoothstep(-0.38,0.02,ndl) * (1.0-smoothstep(0.02,0.4,ndl));
  col += vec3(0.50,0.22,0.07) * term * 0.30;
  col = mix(col, vec3(1.02)*(0.12+0.85*day), clouds*0.72);
  float fres = pow(1.0-max(dot(N,V),0.0),3.0);
  col += vec3(0.18,0.72,0.68) * fres * (0.22+0.55*day) * 0.80;
  gl_FragColor = vec4(col,1.0);
}`;

const FRAG_HALO = `
precision highp float;
varying vec3 vObj; varying vec3 vN;
void main(){
  vec3 N = normalize(vN);
  float rim = pow(1.0-abs(dot(N,vec3(0.0,0.0,1.0))),4.0);
  vec3 col = mix(vec3(0.10,0.45,0.75), vec3(0.20,0.85,0.75), 0.55);
  gl_FragColor = vec4(col*rim*0.75,1.0);
}`;

const VERT_POINTS = `
attribute vec3 aPos; attribute float aPhase; attribute float aSize;
uniform float uTime; uniform float uRotY; uniform float uScale; uniform float uAspect; uniform vec2 uOffset; uniform float uTwirl; uniform float uWobble; uniform float uPx;
varying float vA;
mat3 rotY(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
void main(){
  vec3 p = rotY(uRotY*uTwirl + uTime*0.006*uTwirl) * aPos;
  p += uWobble * vec3(sin(uTime*0.35+aPhase*31.0), cos(uTime*0.28+aPhase*47.0), 0.0);
  gl_Position = vec4(p.x*uScale/uAspect + uOffset.x, p.y*uScale + uOffset.y, 0.0, 1.0);
  gl_PointSize = aSize*uPx;
  vA = 0.72 + 0.28*sin(uTime*(1.0+aPhase*1.7)+aPhase*43.0);
}`;

const FRAG_POINTS = `
precision mediump float;
varying float vA; uniform vec3 uTint; uniform float uAlpha;
void main(){
  float d = length(gl_PointCoord-0.5);
  float a = smoothstep(0.5,0.05,d);
  gl_FragColor = vec4(uTint,1.0) * a * vA * uAlpha;
}`;


type Stop = { p:number; s:number; x:number; y:number; r:number };
const STOPS: Stop[] = [
  { p:0.00, s:0.60, x:0.52, y:-0.16, r:0.0 },
  { p:0.30, s:0.74, x:0.60, y:-0.02, r:0.4 },
  { p:0.62, s:0.98, x:0.16, y:0.18, r:0.8 },
  { p:1.00, s:1.50, x:-0.08, y:0.02, r:1.25 },
];
function interp(p:number){
  const clamp01=(v:number)=>Math.min(1,Math.max(0,v));
  p=clamp01(p);
  for(let i=1;i<STOPS.length;i++){
    if(p<=STOPS[i].p){
      const a=STOPS[i-1], b=STOPS[i]; const t=(p-a.p)/Math.max(1e-6,(b.p-a.p));
      const e=t*t*t*(t*(t*6-15)+10);
      return { s:a.s+(b.s-a.s)*e, x:a.x+(b.x-a.x)*e, y:a.y+(b.y-a.y)*e, r:a.r+(b.r-a.r)*e };
    }
  }
  const l=STOPS[STOPS.length-1]; return { s:l.s,x:l.x,y:l.y,r:l.r };
}
function compile(gl:WebGLRenderingContext, type:number, src:string){
  const sh=gl.createShader(type)!; gl.shaderSource(sh,src); gl.compileShader(sh); return sh;
}
function program(gl:WebGLRenderingContext, vs:string, fs:string){
  const pr=gl.createProgram()!;
  gl.attachShader(pr,compile(gl,gl.VERTEX_SHADER,vs));
  gl.attachShader(pr,compile(gl,gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(pr); return pr;
}
function sphereGeo(wi=96, hi=64){
  const pos:number[]=[], nor:number[]=[], idx:number[]=[];
  for(let y=0;y<=hi;y++){ const v=y/hi; const phi=v*Math.PI;
    for(let x=0;x<=wi;x++){ const u=x/wi; const th=u*Math.PI*2;
      const px=-Math.sin(phi)*Math.cos(th), py=Math.cos(phi), pz=Math.sin(phi)*Math.sin(th);
      pos.push(px,py,pz); nor.push(px,py,pz);
    }
  }
  for(let y=0;y<hi;y++) for(let x=0;x<wi;x++){ const a=y*(wi+1)+x, b=a+wi+1; idx.push(a,b,a+1, b,b+1,a+1); }
  return { pos:new Float32Array(pos), nor:new Float32Array(nor), idx:new Uint16Array(idx) };
}
function randomShell(count:number, rMin:number, rMax:number, sizeMin:number, sizeMax:number){
  const pos=new Float32Array(count*3), phase=new Float32Array(count), size=new Float32Array(count);
  for(let i=0;i<count;i++){
    let x=0,y=0,z=0,len=0;
    while(len<1e-4){ x=Math.random()*2-1; y=Math.random()*2-1; z=Math.random()*2-1; len=Math.hypot(x,y,z); }
    const r=rMin+Math.random()*(rMax-rMin);
    pos[i*3]=x/len*r; pos[i*3+1]=y/len*r; pos[i*3+2]=z/len*r;
    phase[i]=Math.random(); size[i]=sizeMin+Math.random()*(sizeMax-sizeMin);
  }
  return { pos, phase, size };
}

export default function PlanetCanvas(){
  const ref=useRef<HTMLCanvasElement>(null);

  useEffect(()=>{
    const canvas=ref.current; if(!canvas) return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const forceFull=new URLSearchParams(window.location.search).has("planet-full"); // screenshot/dev override: full-quality path even on software renderers
    const isMobile=()=>window.innerWidth<820;

    let alive=true, raf=0, started=false, ready=false;
    let targetP=0, curP=0, lastDraw=0;
    let gl:WebGLRenderingContext|null=null;
    let software=false, minFrameMs=0;
    let PL:any=null, HL:any=null, PT:any=null;
    let planetPr:WebGLProgram|null=null, haloPr:WebGLProgram|null=null, ptsPr:WebGLProgram|null=null;
    let posBuf:WebGLBuffer|null=null, norBuf:WebGLBuffer|null=null, idxBuf:WebGLBuffer|null=null;
    let starPos:WebGLBuffer|null=null, starPhase:WebGLBuffer|null=null, starSize:WebGLBuffer|null=null;
    let motePos:WebGLBuffer|null=null, motePhase:WebGLBuffer|null=null, moteSize:WebGLBuffer|null=null;
    let starCount=0, moteCount=0, idxCount=0;

    const readProgress=()=>{ const h=document.documentElement; const max=h.scrollHeight-h.clientHeight; targetP=max>0?Math.min(1,Math.max(0,h.scrollTop/max)):0; };
    readProgress(); if(reduced) curP=targetP;

    function sizeCanvas(){
      if(!gl) return;
      const dpr=software?0.26:Math.min(window.devicePixelRatio||1, isMobile()?1.5:1.6);
      canvas!.width=Math.round(window.innerWidth*dpr);
      canvas!.height=Math.round(window.innerHeight*dpr);
      gl.viewport(0,0,canvas!.width,canvas!.height);
    }

    function init(){
      if(ready) return;
      const g=(canvas!.getContext("webgl",{antialias:true,alpha:false,powerPreference:"high-performance"})||canvas!.getContext("experimental-webgl")) as WebGLRenderingContext|null;
      if(!g){ canvas!.style.display="none"; return; }
      gl=g;
      try{ const ext=g.getExtension("WEBGL_debug_renderer_info"); const r=ext?String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL)):""; software=forceFull?false:/swiftshader|llvmpipe|software|angle \(google/i.test(r); }catch{}
      minFrameMs=software?1000/8:0;
      planetPr=program(g,VERT_PLANET,software?FRAG_PLANET_LITE:FRAG_PLANET);
      if(!software) haloPr=program(g,VERT_PLANET,FRAG_HALO);
      ptsPr=program(g,VERT_POINTS,FRAG_POINTS);
      const geo=sphereGeo(); idxCount=geo.idx.length;
      const mkBuf=(data:BufferSource)=>{ const b=g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW); return b; };
      posBuf=mkBuf(geo.pos); norBuf=mkBuf(geo.nor);
      idxBuf=g.createBuffer()!; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,idxBuf); g.bufferData(g.ELEMENT_ARRAY_BUFFER,geo.idx,g.STATIC_DRAW);
      const stars=randomShell(isMobile()?900:1600,3.2,7.5,1.0,2.6); starCount=stars.pos.length/3;
      const motes=randomShell(110,1.5,2.7,1.2,3.0); moteCount=motes.pos.length/3;
      starPos=mkBuf(stars.pos); starPhase=mkBuf(stars.phase); starSize=mkBuf(stars.size);
      motePos=mkBuf(motes.pos); motePhase=mkBuf(motes.phase); moteSize=mkBuf(motes.size);
      const U=(pr:WebGLProgram,n:string)=>g.getUniformLocation(pr,n);
      const A=(pr:WebGLProgram,n:string)=>g.getAttribLocation(pr,n);
      // Cache every location once — per-frame lookups are pathologically slow on some drivers (ANGLE/SwiftShader).
      PL={pos:A(planetPr,"aPos"),nor:A(planetPr,"aNorm"),rotY:U(planetPr,"uRotY"),rotX:U(planetPr,"uRotX"),scale:U(planetPr,"uScale"),aspect:U(planetPr,"uAspect"),offset:U(planetPr,"uOffset"),extra:U(planetPr,"uExtra"),time:U(planetPr,"uTime")};
      if(haloPr) HL={pos:A(haloPr,"aPos"),nor:A(haloPr,"aNorm"),rotY:U(haloPr,"uRotY"),rotX:U(haloPr,"uRotX"),scale:U(haloPr,"uScale"),aspect:U(haloPr,"uAspect"),offset:U(haloPr,"uOffset"),extra:U(haloPr,"uExtra")};
      PT={pos:A(ptsPr,"aPos"),phase:A(ptsPr,"aPhase"),size:A(ptsPr,"aSize"),time:U(ptsPr,"uTime"),rotY:U(ptsPr,"uRotY"),scale:U(ptsPr,"uScale"),aspect:U(ptsPr,"uAspect"),offset:U(ptsPr,"uOffset"),twirl:U(ptsPr,"uTwirl"),wobble:U(ptsPr,"uWobble"),px:U(ptsPr,"uPx"),tint:U(ptsPr,"uTint"),alpha:U(ptsPr,"uAlpha")};
      sizeCanvas();
      ready=true;
      render(performance.now());
    }

    function drawPoints(posB:WebGLBuffer|null,phB:WebGLBuffer|null,szB:WebGLBuffer|null,count:number,scale:number,offx:number,offy:number,rotY:number,time:number,twirl:number,wobble:number,px:number,tint:[number,number,number],alpha:number){
      const g=gl!; if(!g||!ptsPr||!posB||!phB||!szB) return;
      g.useProgram(ptsPr);
      g.bindBuffer(g.ARRAY_BUFFER,posB); g.enableVertexAttribArray(PT.pos); g.vertexAttribPointer(PT.pos,3,g.FLOAT,false,0,0);
      g.bindBuffer(g.ARRAY_BUFFER,phB); g.enableVertexAttribArray(PT.phase); g.vertexAttribPointer(PT.phase,1,g.FLOAT,false,0,0);
      g.bindBuffer(g.ARRAY_BUFFER,szB); g.enableVertexAttribArray(PT.size); g.vertexAttribPointer(PT.size,1,g.FLOAT,false,0,0);
      g.uniform1f(PT.time,time); g.uniform1f(PT.rotY,rotY);
      g.uniform1f(PT.scale,scale); g.uniform1f(PT.aspect,canvas!.width/Math.max(1,canvas!.height));
      g.uniform2f(PT.offset,offx,offy); g.uniform1f(PT.twirl,twirl);
      g.uniform1f(PT.wobble,wobble); g.uniform1f(PT.px,px);
      g.uniform3f(PT.tint,tint[0],tint[1],tint[2]); g.uniform1f(PT.alpha,alpha);
      g.drawArrays(g.POINTS,0,count);
    }

    function render(time:number){
      if(!ready||!gl||!planetPr) return;
      const g=gl;
      const k=interp(curP);
      const mobile=isMobile();
      const aspect=canvas!.width/Math.max(1,canvas!.height);
      const sScale=mobile? k.s*0.70 : k.s;
      const ox=(mobile? k.x*0.28 : k.x), oy=k.y - (mobile?0.14:0);
      const rotY=time*0.00003 + k.r;
      const rotX=0.42 - curP*0.18;
      const px=software?0.9:Math.min(window.devicePixelRatio||1, mobile?1.5:1.6);

      g.clearColor(0.016,0.027,0.05,1); g.clear(g.COLOR_BUFFER_BIT);
      g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE,g.ONE); g.depthMask(false);

      drawPoints(starPos,starPhase,starSize,starCount,0.34,0,0,rotY,time*1.0,-0.35,0.0,px,[0.75,0.85,1.0],0.55);
      if(!software) drawPoints(motePos,motePhase,moteSize,moteCount,sScale*1.02,ox,oy,rotY,time,0.9,0.045,px,[0.55,0.9,0.85],0.5);

      g.disable(g.BLEND);
      const drawSphere=(pr:WebGLProgram,L:any,extra:number,fuTime?:number)=>{
        g.useProgram(pr);
        g.bindBuffer(g.ARRAY_BUFFER,posBuf); g.enableVertexAttribArray(L.pos); g.vertexAttribPointer(L.pos,3,g.FLOAT,false,0,0);
        g.bindBuffer(g.ARRAY_BUFFER,norBuf); g.enableVertexAttribArray(L.nor); g.vertexAttribPointer(L.nor,3,g.FLOAT,false,0,0);
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,idxBuf);
        g.uniform1f(L.rotY,rotY); g.uniform1f(L.rotX,rotX);
        g.uniform1f(L.scale,sScale); g.uniform1f(L.aspect,aspect);
        g.uniform2f(L.offset,ox,oy); g.uniform1f(L.extra,extra);
        if(fuTime!==undefined) g.uniform1f(L.time,fuTime);
        g.drawElements(g.TRIANGLES,idxCount,g.UNSIGNED_SHORT,0);
      };
      drawSphere(planetPr,PL,0,time*0.001);
      if(!software&&haloPr&&HL){ g.enable(g.BLEND); drawSphere(haloPr,HL,0.13); }
    }

    function loop(t:number){
      if(!alive) return;
      if(minFrameMs && t-lastDraw<minFrameMs){ raf=requestAnimationFrame(loop); return; }
      lastDraw=t;
      curP += (targetP-curP)*(software?0.42:0.055);
      render(t);
      if(!reduced&&started) raf=requestAnimationFrame(loop);
    }

    const begin=()=>{
      if(started||!alive) return; started=true;
      if(reduced) canvas!.style.transition="none";
      init();
      if(!ready) return;
      canvas!.style.opacity="1";
      if(!reduced) raf=requestAnimationFrame(loop);
    };

    const onScroll=()=>{ readProgress(); if(reduced){ if(!ready) begin(); else { curP=targetP; render(performance.now()); } } };
    const onResize=()=>{ if(ready){ sizeCanvas(); render(performance.now()); } };
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onResize);
    let startTimer=0;
    if(reduced||forceFull){ begin(); }
    else {
      const evOpts={once:true,passive:true} as AddEventListenerOptions;
      ["pointerdown","wheel","touchmove","keydown"].forEach(ev=>window.addEventListener(ev,begin,evOpts));
      startTimer=window.setTimeout(begin,4000);
    }

    return ()=>{ alive=false; cancelAnimationFrame(raf); clearTimeout(startTimer); ["pointerdown","wheel","touchmove","keydown"].forEach(ev=>window.removeEventListener(ev,begin)); window.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onResize); try{ gl?.getExtension("WEBGL_lose_context")?.loseContext(); }catch{} };
  },[]);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 h-full w-full pointer-events-none" style={{zIndex:0,opacity:0,transition:"opacity 900ms ease"}}/>;
}
