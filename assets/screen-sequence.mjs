import * as T from './vendor/three.module.js';

const URLROOT=new URL('./duo/native-190/',import.meta.url);
const still=(f,d=1650,mode='fade')=>({path:'loop/'+f+'.webp',d,mode});
const native=(f,d,loop=false)=>({path:f+'.mp4',d,video:true,loop,mode:'fade'});
const plans={
  coverIntro:{intro:[],loop:[{...native('cover-swipe',Number.POSITIVE_INFINITY),mode:'cut'}]},
  open:{intro:[],loop:[{...native('loop/opening-turns',Number.POSITIVE_INFINITY,true),mode:'cut'}]},
  paper:{intro:[still('paper-menu-1',820),still('paper-menu-2',760),still('paper-menu-3',900)],loop:[1,2,3,4,5].map(i=>still('paper-'+i,1720,i===1?'cut':'fade'))},
  style:{intro:[still('style-menu',1100),still('style-open',1050),still('style-warm',1450)],loop:[1,2,3,4].map(i=>still('style-'+i,1650,i===1?'cut':'fade'))},
  edit:{intro:[],loop:[still('layout-flat',5200,'layout'),still('layout-flat',6400,'ink')]},
  tent:{intro:[],loop:[native('loop/tent-native',Number.POSITIVE_INFINITY,true)]}
};
const pending=new Map();
function url(path){return new URL(path,URLROOT).href;}
function image(path){
  if(!pending.has(path))pending.set(path,new Promise((res,rej)=>{
    const img=new Image();img.decoding='async';img.onload=()=>res(img);img.onerror=()=>{pending.delete(path);rej(Error('Missing screen frame'));};img.src=url(path);
  }));
  return pending.get(path);
}
// The demo writes 日光 on an actual blank album page. Each path is a separate
// pen gesture in stroke order, with pauses, pressure variation, and lift-off.
const inkPaths=[
  'M102 262 C107 286 110 331 105 372',
  'M109 265 C135 259 183 253 193 258 C202 264 193 294 191 311 C189 331 185 353 180 367',
  'M114 308 C131 302 162 302 186 300',
  'M109 353 C130 348 160 349 181 346',
  'M278 239 C279 253 278 280 273 306',
  'M239 254 C251 259 256 270 262 279',
  'M325 248 C316 259 306 268 294 276',
  'M229 304 C251 297 302 291 335 296',
  'M262 303 C263 329 245 354 217 367',
  'M296 301 C293 318 282 343 286 354 C291 366 323 365 341 357 C348 353 347 346 349 341',
  'M103 395 C141 388 178 391 220 391 C248 391 278 386 331 384',
];
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};

export function screenSequence(w,h,wake,{outer=false}={}){
  const canvas=cv(w,h),prev=cv(w,h),ctx=canvas.getContext('2d',{alpha:false}),prevCtx=prev.getContext('2d',{alpha:false});
  ctx.fillStyle='#ebdfc7';ctx.fillRect(0,0,w,h);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.flipY=false;texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
  let epoch=0,shownKey='',plan=null,sequence=[],step=0,timer=null,paused=false,hasFrame=false,complete=null,kickoff=null;
  let source=null,video=null,loadingVideo=null,blend=null,lastFrame=-1,quarter=false,photoLayers=null,layoutStarted=null,inkStarted=null;

  const strokes=inkPaths.map((d,i)=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);
    const length=path.getTotalLength(),count=Math.ceil(length/1.25);
    const points=Array.from({length:count+1},(_,n)=>path.getPointAtLength(length*n/count));
    return {points,time:145+length*1.95,gap:i===3?240:90+(i%3)*17};
  });
  const inkLength=strokes.reduce((t,s)=>t+s.time+s.gap,400);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const easing=x=>x*x*(3-2*x);
  function drawLayout(t){
    if(!photoLayers||layoutStarted===null)return;
    const u=Math.max(0,Math.min(1,(t-layoutStarted)/5050));
    const move=(a,b)=>easing(Math.max(0,Math.min(1,(u-a)/(b-a))));
    const a=move(.08,.35)-move(.71,.98),b=move(.32,.62)-move(.72,.98);
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h*642/670);ctx.clip();
    for(const [i,[photo,x,y,dx,dy,tilt]] of photoLayers.entries()){
      const m=i===0?a:b,ww=photo.width*w/952,hh=photo.height*h/670;
      ctx.save();ctx.translate((x+dx*m)*w/952+ww/2,(y+dy*m)*h/670+hh/2);ctx.rotate(tilt*m);
      ctx.shadowColor='#51271058';ctx.shadowBlur=6+m*10;ctx.shadowOffsetY=3+m*4;
      ctx.drawImage(photo,-ww/2,-hh/2,ww,hh);ctx.restore();
    }
    ctx.restore();
  }
  function drawInk(t){
    let left=reduced.matches?inkLength:t-inkStarted;
    if(left<400)return;
    left-=400;
    ctx.save();ctx.scale(w/952,h/670);ctx.strokeStyle='#5a3025';ctx.lineCap='round';
    for(const [i,{points,time,gap}] of strokes.entries()){
      if(left<=0)break;
      const progress=Math.min(1,left/time);
      const end=Math.min(points.length-1,Math.ceil((.5-.5*Math.cos(progress*Math.PI))* (points.length-1)));
      for(let j=1;j<=end;j++){
        const u=j/(points.length-1),a=points[j-1],b=points[j];
        ctx.lineWidth=(i===10?2.5:4.25)*(0.47+0.55*Math.sin(u*Math.PI)**.48+.11*Math.sin(u*16+i));
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      left-=time+gap;
    }
    ctx.restore();
  }
  function paintCamera(){
    if(!outer||shownKey==='tent')return;
    // Simulator covers reserve a ring without the physical lens. Match the
    // aperture measured in the portrait transform of the native tent capture.
    const x=w*.897,y=h*.072,r=w*26/660;
    ctx.save();
    const glass=ctx.createRadialGradient(x-r*.27,y-r*.30,r*.06,x,y,r);
    glass.addColorStop(0,'#252833');glass.addColorStop(.48,'#0d0e13');
    glass.addColorStop(.87,'#060609');glass.addColorStop(1,'#161316');
    ctx.fillStyle=glass;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function paint(t){
    if(!source)return false;const v=source instanceof HTMLVideoElement, videoTime=v?source.currentTime:-1;
    if(v&&source.readyState<2)return false;
    const movingLayout=layoutStarted!==null&&!!photoLayers&&!paused&&!reduced.matches;
    const movingInk=inkStarted!==null&&!paused&&t-inkStarted<inkLength+160;
    if(!movingLayout&&!movingInk&&!blend&&(!v||videoTime===lastFrame))return v&&!source.ended&&!source.paused;
    const p=blend?Math.min(1,Math.max(0,(t-blend.start)/blend.d)):1;
    const k=easing(p);
    const draw=()=>{
      if(quarter){ctx.translate(w*.5,h*.5);ctx.rotate(-Math.PI/2);ctx.drawImage(source,-h*.5,-w*.5,h,w);}
      else{
        ctx.drawImage(source,0,0,w,h);
        if(layoutStarted!==null)drawLayout(t);
        if(inkStarted!==null)drawInk(t);
      }
    };
    if(blend)ctx.drawImage(prev,0,0);
    ctx.save();ctx.globalAlpha=blend?k:1;draw();ctx.restore();
    paintCamera();texture.needsUpdate=true;lastFrame=videoTime;if(p===1)blend=null;
    return movingLayout||movingInk||!!blend||v&&!source.ended&&!source.paused;
  }
  function setFrame(img,options={}){
    const t=performance.now(), useBlend=hasFrame&&!reduced.matches&&!options.immediate;
    if(useBlend){prevCtx.drawImage(canvas,0,0);blend={start:t,d:options.mode==='ink'?490:440,mode:options.mode};}else blend=null;
    source=img;quarter=!!options.quarter;hasFrame=true;lastFrame=-2;layoutStarted=options.mode==='layout'?t:null;inkStarted=options.mode==='ink'?t:null;
    if(!blend&&!(img instanceof HTMLVideoElement)){
      ctx.save();
      if(quarter){ctx.translate(w*.5,h*.5);ctx.rotate(-Math.PI/2);ctx.drawImage(img,-h*.5,-w*.5,h,w);}
      else ctx.drawImage(img,0,0,w,h);
      ctx.restore();paintCamera();texture.needsUpdate=true;
    }
    wake();
  }
  function removeVideo(v){if(!v)return;v.pause();v.removeAttribute('src');v.load();v.remove();}
  function stopNext(){kickoff=null;if(timer){clearTimeout(timer);timer=null;}if(loadingVideo){removeVideo(loadingVideo);loadingVideo=null;}}
  function nextAfter(ms,id,then=()=>advance(id)){if(Number.isFinite(ms)&&!paused&&!reduced.matches)timer=setTimeout(()=>{timer=null;if(id===epoch)then();},Math.max(60,ms));}
  function decoded(v){
    if(v.readyState>=2)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>finish(Error('No decoded frame')),2200);
      const loaded=()=>finish(), failed=()=>finish(Error('Media load failed'));
      function finish(error){
        clearTimeout(timeout);
        v.removeEventListener('loadeddata',loaded);v.removeEventListener('error',failed);
        if(error)reject(error);else resolve();
      }
      v.addEventListener('loadeddata',loaded,{once:true});v.addEventListener('error',failed,{once:true});
    });
  }
  function waitForEnd(v,id){
    v.addEventListener('ended',()=>{if(id===epoch&&video===v)advance(id);},{once:true});
    if(v.ended)advance(id);
  }
  function makeVideo(s,loop){
    const v=document.createElement('video');
    v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';v.loop=loop;v.src=url(s.path);return v;
  }
  async function holdOpeningFrame(s,id){
    const v=makeVideo(s,false);loadingVideo=v;
    try{await decoded(v);}catch{if(loadingVideo===v)loadingVideo=null;removeVideo(v);return null;}
    if(id!==epoch||paused||reduced.matches){if(loadingVideo===v)loadingVideo=null;removeVideo(v);return null;}
    loadingVideo=null;return v;
  }
  async function advance(id){
    if(paused||reduced.matches||id!==epoch||!plan||!sequence.length)return;
    if(step===sequence.length){
      if(complete){const done=complete;complete=null;done();return;}
      step=plan.intro.length;
    }
    const s=sequence[step++];
    const last=!!complete&&step===sequence.length;
    if(s.video){
      const v=makeVideo(s,s.loop&&!last);
      loadingVideo=v;
      try{
        await v.play();await decoded(v);
      }catch{if(loadingVideo===v)loadingVideo=null;removeVideo(v);if(id===epoch&&!complete)nextAfter(s.loop?2600:s.d,id);return;}
      if(id!==epoch||paused){removeVideo(v);return;}
      loadingVideo=null;
      const old=video;video=v;setFrame(v,{quarter:shownKey==='tent',mode:s.mode,immediate:s.mode==='cut'});if(old&&old!==v)removeVideo(old);
      if(last)waitForEnd(v,id);
      else nextAfter(s.d,id);
    }else{
      try{
        const f=await image(s.path);if(id!==epoch||paused)return;
        const old=video;video=null;
        setFrame(f,{quarter:shownKey==='tent',mode:s.mode,immediate:s.mode==='cut'});removeVideo(old);nextAfter(s.d,id);
      }catch{if(id===epoch&&!complete)nextAfter(800,id);}
    }
  }
  async function show(key,photo,initialDelay,onComplete,defer=false){
    const id=++epoch;stopNext();shownKey=key;plan=plans[key];complete=onComplete??null;
    sequence=plan?[...plan.intro,...plan.loop]:[];step=0;
    const queue=(ms,then)=>{if(defer)kickoff=()=>nextAfter(ms,id,then);else nextAfter(ms,id,then);};
    const held=key==='open'&&!paused&&!reduced.matches?holdOpeningFrame(sequence[0],id):null;
    const u=new URL(photo,location.href);
    const fallbackPath=u.pathname.split('/assets/duo/native-190/')[1]||'spread.webp';
    let first;
    try{
      first=await image(fallbackPath);
      if(key==='edit'&&!photoLayers){
        const imgs=await Promise.all([image('loop/layout-photo-1.webp'),image('loop/layout-photo-2.webp')]);
        photoLayers=[[imgs[0],52,75,38,-42,-.13],[imgs[1],43,341,36,32,.115]];
      }
    }catch{return false;}
    if(id!==epoch)return false;
    const opening=await held;
    if(id!==epoch){removeVideo(opening);return false;}
    if(opening){
      // Paint and hold the first decoded frame itself. The same video element
      // then starts playing, with no still→video color or geometry change.
      const old=video;video=opening;step=1;setFrame(opening,{immediate:true});removeVideo(old);
      queue(initialDelay??800,()=>{
        if(paused||reduced.matches)return;
        waitForEnd(opening,id);opening.play().catch(()=>{});
      });
      return true;
    }
    const old=video;video=null;setFrame(first,{quarter:key==='tent',immediate:key==='coverIntro'});removeVideo(old);
    if(plan){for(const s of sequence){if(!s.video)image(s.path).catch(()=>{});}
      // Intro should be visible only once each time the visitor selects a scene.
      queue(initialDelay??(key==='coverIntro'?3000:key==='open'?800:key==='tent'?550:370));
    }
    return true;
  }
  async function showStill(photo,rotate=false,crossfade=false){
    const id=++epoch;stopNext();shownKey='grade';plan=null;complete=null;
    const im=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=photo;}).catch(()=>null);
    if(!im||id!==epoch)return false;
    const old=video;video=null;setFrame(im,{quarter:rotate,immediate:!crossfade});removeVideo(old);
    return true;
  }
  function pause(on){
    paused=on;stopNext();
    if(on)video?.pause();
    else if(video&&video.loop){video.play().catch(()=>{});wake();}
    else if(plan)nextAfter(220,epoch);
  }
  function clear(){epoch++;stopNext();removeVideo(video);video=null;plan=null;source=null;blend=null;complete=null;}
  return {texture,paint,show,showStill,pause,clear,start(){const play=kickoff;kickoff=null;play?.();}};
}
