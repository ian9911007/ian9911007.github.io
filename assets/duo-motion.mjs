import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/gltf/loaders/GLTFLoader.js';
import {screenSequence} from './screen-sequence.mjs?v=20261223c';

export function mountDuo(host) {
  let renderer;
  try {renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});} catch{return null;}
  const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,35);
  camera.position.set(0,0,8);camera.updateMatrixWorld(true);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
  canvas.className='duo-canvas';canvas.setAttribute('aria-hidden','true');host.append(canvas);
  scene.add(new T.HemisphereLight(0xfffbf3,0x8a847d,2.05));
  for(const [x,y,z,c,p] of [[-4,5,7,0xfff1df,3.0],[5,2,-6,0xf1f5ff,3.2],[3,-4,5,0xd9dced,1.25]]){
    const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);
  }
  const pose=new T.Group(), shift=new T.Group();scene.add(pose);pose.add(shift);
  const pivot=new T.Group();pivot.position.z=-.0026;shift.add(pivot);
  const inside=new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide}),outside=new T.MeshBasicMaterial({toneMapped:false});
  let firstDraw=null;
  let loaded=false,disabled=false,current='',token=0,raf=0,fold=0,yaw=Math.PI,roll=.045,pitch=-.055,offsetX=0,change=null,focused=false;
  let touchId=null,aimX=0,aimY=0,dragX=0,dragY=0,last=0,bodyIdleYaw=0,bodyIdlePitch=0,bodyIdleRoll=0,idleSince=performance.now(),visible=true,userPaused=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), hostStage=host.closest('.stage'), visual=host.closest('.visual');
  const screenInner=screenSequence(952,670,render),screenOuter=screenSequence(660,960,render,{outer:true});
  inside.map=screenInner.texture;outside.map=screenOuter.texture;
  const adjust=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const damp=(a,b,dt,speed)=>T.MathUtils.lerp(a,b,1-Math.exp(-dt*speed));
  const hingeMetal=new T.MeshStandardMaterial({color:0xaba79e,metalness:.66,roughness:.34});
  const hingeBack=new T.Mesh(new T.CapsuleGeometry(.0018,.111,6,16),hingeMetal);
  hingeBack.scale.set(1,1,1.18);hingeBack.position.set(0,0,.00365);
  hingeBack.name='continuous outside hinge barrel';
  const hingeRim=new T.Mesh(new T.CapsuleGeometry(.00085,.112,5,12),new T.MeshStandardMaterial({color:0x655f58,metalness:.48,roughness:.39}));
  hingeRim.position.set(0,0,.00225);shift.add(hingeRim,hingeBack);
  // Join the two flat display meshes with an actual flexible strip. With the
  // rotation axis below the display, their edges separate while opening.
  const slices=28, axisRadius=-pivot.position.z, creaseGeo=new T.BufferGeometry();
  const creaseTris=[];
  const ys=[-.0580,-.05543,.05541,.05798];
  const rows=ys.length, arcCols=slices+1;
  const flexPositions=new Float32Array(arcCols*rows*3), flexUV=new Float32Array(arcCols*rows*2);
  for(let band=0;band<rows-1;band++) {
    for(let n=0;n<slices;n++){
      const a=band*arcCols+n,b=a+arcCols;creaseTris.push(a,b,a+1,a+1,b,b+1);
    }
    creaseGeo.addGroup(band*slices*6,slices*6,band===1?0:1);
  }
  creaseGeo.setIndex(creaseTris);
  creaseGeo.setAttribute('position',new T.BufferAttribute(flexPositions,3).setUsage(T.DynamicDrawUsage));
  creaseGeo.setAttribute('uv',new T.BufferAttribute(flexUV,2));
  const flexMaterial=inside.clone();flexMaterial.map=inside.map;flexMaterial.side=T.DoubleSide;
  const flexRim=new T.MeshBasicMaterial({color:0x141318,side:T.DoubleSide});
  const crease=new T.Mesh(creaseGeo,[flexMaterial,flexRim]);crease.frustumCulled=false;crease.name='continuous flexible inner display';shift.add(crease);
  function updateCrease(){
    const r=axisRadius-.000065;
    for(let i=0;i<rows;i++)for(let n=0;n<arcCols;n++) {
      const t=n/slices,a=fold*t,k=i*arcCols+n;
      const overlap=n===0?.00018:n===slices?-.00018:0;
      flexPositions.set([-r*Math.sin(a)+overlap*Math.cos(a),ys[i],pivot.position.z+r*Math.cos(a)+overlap*Math.sin(a)],k*3);
      flexUV.set([.5+(t-.5)*.008,1-(ys[i]+.05543)/.11084],k*2);
    }
    creaseGeo.attributes.position.needsUpdate=true;creaseGeo.attributes.uv.needsUpdate=true;
    crease.visible=fold>.02;
  }
  // Fit the actual articulated chassis to the WebGL viewport. A fixed scale
  // based only on aspect ratio clips the near/right edge as the hinge opens.
  const fitCorners=[], projected=new T.Vector3();
  function trackBounds(object,frame){
    const {min,max}=new T.Box3().setFromObject(object);
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
      fitCorners.push([frame,frame.worldToLocal(new T.Vector3(x,y,z))]);
  }
  function fitPose(nominal){
    pose.scale.setScalar(nominal);
    pose.updateMatrixWorld(true);
    let extent=1;
    for(const [frame,corner] of fitCorners){
      projected.copy(corner).applyMatrix4(frame.matrixWorld).project(camera);
      extent=Math.max(extent,Math.abs(projected.x)/.91,Math.abs(projected.y)/.90);
    }
    if(extent>1)pose.scale.setScalar(nominal/extent);
  }
  const model=new GLTFLoader().loadAsync(new URL('./duo/duo-rig.glb',import.meta.url).href).then(({scene:device})=>{
    const left=device.getObjectByName('FoldLeft');
    const right=device.getObjectByName('FoldRight'),hinge=device.getObjectByName('Hinge');
    if(!left||!right||!hinge)throw Error('Missing Duo parts');
    let outerCount=0,innerCount=0;
    device.traverse(object=>{
      if(!object.isMesh)return;
      const fix=m=>{if(m.name==='CAPTURE_INNER'){innerCount++;return inside;}if(m.name==='CAPTURE_OUTER'){outerCount++;return outside;}return m;};
      object.material=Array.isArray(object.material)?object.material.map(fix):fix(object.material);
    });
    if(outerCount<1||innerCount<2)throw Error('Missing Duo displays');
    device.updateMatrixWorld(true);shift.add(device);shift.updateMatrixWorld(true);pivot.attach(left);
    trackBounds(left,pivot);trackBounds(right,shift);trackBounds(hinge,shift);
    loaded=true;return device;
  });
  const cap=()=>29.0*Math.min(1,Math.max(.56,camera.aspect*.94));
  const noMotion=()=>reduce.matches||userPaused;
  function render(){if(!disabled&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;if(disabled||!loaded||!current||!visible||document.hidden)return;
    const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
    const quiet=noMotion(),q=change&&!quiet?Math.min(1,Math.max(0,(now-change.start)/change.duration)):1;
    const e=q*q*(3-2*q);
    const closing=change?.closing===true;
    if(change){
      fold=T.MathUtils.lerp(change.before,change.after,e);
      yaw=change.opening
        ? change.yawAfter+fold*.5+.38*(fold/Math.PI)**2+change.coverYawOffset*(1-e)**3
        : T.MathUtils.lerp(change.yawBefore,change.yawAfter,e)-(closing?1.16*Math.sin(Math.PI*e):0);
      roll=T.MathUtils.lerp(change.rollBefore,change.rollAfter,e);pitch=T.MathUtils.lerp(change.pitchBefore,change.pitchAfter,e);
      offsetX=T.MathUtils.lerp(change.xBefore,change.xAfter,e);
      if(closing&&e>=.55&&change.swap){const swap=change.swap;change.swap=null;swap();}
      if(q===1){const next=change.next;change=null;idleSince=now;next?.();}
    }
    dragX=damp(dragX,quiet?0:aimX,dt,10);dragY=damp(dragY,quiet?0:aimY,dt,10);
    const idle=!quiet&&!focused&&(!change||change.opening&&now<change.start)&&now-idleSince>850;
    // The recorded page already turns. Leave its pixel coordinates fixed so
    // the system indicator remains anchored to the display, not the paper.
    pivot.rotation.y=-fold;updateCrease();
    // Let the prior inner artwork finish exiting; darken only once the device
    // has rotated toward its tent pose. Restore the ready art before unfolding.
    const tent=current==='tent', innerOff=current==='grade-outer'||closing||tent&&(!change||q>=.67);
    const tentAmount=closing?1-e:tent?1:0;
    const displayMap=innerOff?null:screenInner.texture;
    if(inside.map!==displayMap){
      for(const material of [inside,flexMaterial]){
        material.map=displayMap;material.color.set(innerOff?0x08070a:0xffffff);material.needsUpdate=true;
      }
    }
    const closed=fold/(Math.PI-.018);
    shift.position.set(-.0405*closed*(1-.22*tentAmount),0,.0017*closed);
    pose.position.x=offsetX;pose.position.y=.08*tentAmount;
    const drift=(now-idleSince-850)/1000;
    bodyIdleYaw=damp(bodyIdleYaw,idle?Math.sin(drift*.86)*(tent?.078:.116):0,dt,3.4);
    bodyIdlePitch=damp(bodyIdlePitch,idle?Math.sin(drift*.72+.5)*(tent?.026:.049):0,dt,3.4);
    bodyIdleRoll=damp(bodyIdleRoll,idle?Math.sin(drift*.68+.8)*.010:0,dt,3.4);
    pose.rotation.set(pitch+bodyIdlePitch+dragY*(tent?.075:.18),yaw+bodyIdleYaw+dragX*(tent?.13:.26),roll+bodyIdleRoll+dragX*(tent?.012:.027),'YXZ');
    // While the cover is held shut, keep the physical perspective identical
    // across widths. Change zoom, rather than the model-to-camera distance.
    const coverHold=change?.opening?1-e:0, zoom=1+(cap()/29-1)*coverHold;
    if(Math.abs(camera.zoom-zoom)>.000001){camera.zoom=zoom;camera.updateProjectionMatrix();}
    fitPose(cap()*(current==='grade-outer'?1.35:current.startsWith('grade-')?1.18:1)*(1-.13*tentAmount)/camera.zoom);
    const playInner=screenInner.paint(now),playOuter=screenOuter.paint(now);
    renderer.render(scene,camera);
    if(firstDraw?.id===token){const notify=firstDraw.resolve;firstDraw=null;notify(true);}
    if(!quiet||playInner||playOuter||change)render();
  }
  function dimensions(){
    if(disabled)return;const {width,height}=host.getBoundingClientRect();if(width<1||height<1)return;
    camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(width,height,false);render();
  }
  const observer=new ResizeObserver(dimensions);observer.observe(host);dimensions();
  const watching=new IntersectionObserver((entries)=>{visible=entries[0]?.isIntersecting!==false;if(visible){last=0;render();}},{threshold:.01});watching.observe(host);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;render();}});
  function input(event){
    if(noMotion())return;
    if(event.pointerType==='touch'&&!event.isPrimary)return;
    if(event.pointerType==='touch'&&event.type==='pointerdown')touchId=event.pointerId;
    if(event.pointerType==='touch'&&event.type==='pointermove'&&touchId!==event.pointerId)return;
    if(event.pointerType==='pen'&&event.type==='pointermove'&&event.buttons===0)return;
    const r=visual.getBoundingClientRect();if(!r.width||!r.height)return;
    focused=true;
    aimX=T.MathUtils.clamp((event.clientX-r.left)/r.width*2-1,-1,1);
    aimY=T.MathUtils.clamp((event.clientY-r.top)/r.height*2-1,-1,1);render();
  }
  function neutral(event){if(event?.type==='pointerup'&&event.pointerType==='mouse')return;if(event?.pointerType==='touch')touchId=null;focused=false;aimX=aimY=0;idleSince=performance.now();render();}
  visual.addEventListener('pointermove',input,{passive:true});visual.addEventListener('pointerdown',input,{passive:true});visual.addEventListener('pointerup',neutral,{passive:true});
  visual.addEventListener('pointerleave',neutral,{passive:true});visual.addEventListener('pointercancel',neutral,{passive:true});
  function setPause(x){
    userPaused=x;screenInner.pause(noMotion());screenOuter.pause(noMotion());if(noMotion())neutral();render();
  }
  reduce.addEventListener('change',()=>setPause(userPaused));
  function cancelFirstDraw(){if(firstDraw){firstDraw.resolve(false);firstDraw=null;}}
  function clear(){token++;cancelFirstDraw();screenInner.clear();screenOuter.clear();change=null;current='';canvas.classList.remove('ready');}
  canvas.addEventListener('webglcontextlost',()=>{clear();disabled=true;observer.disconnect();watching.disconnect();host.dispatchEvent(new Event('duofallback'));});
  return {
    preload(){},
    clear,setPause,
    async showGrade(poseName,url,animate){
      if(disabled)return false;
      const id=++token;cancelFirstDraw();
      try{await model;}catch{return false;}
      if(id!==token||disabled)return false;
      const first=!current,outer=poseName==='outer',half=poseName==='half';
      const frame=outer?screenOuter:screenInner;
      if(!await frame.showStill(url,outer||half)||id!==token)return false;
      const angle=outer?Math.PI-.023:half?1.08:0;
      const turn=outer?2*Math.PI-.25:half?Math.PI+.48:Math.PI;
      current='grade-'+poseName;idleSince=performance.now();
      if(first){fold=angle;yaw=turn;roll=outer?-Math.PI/2:half?Math.PI/2:.045;pitch=half?-.12:-.055;}
      change={before:fold,after:angle,yawBefore:yaw,yawAfter:adjust(yaw,turn),rollBefore:roll,rollAfter:outer?-Math.PI/2:half?Math.PI/2:.045,pitchBefore:pitch,pitchAfter:half?-.12:-.055,xBefore:offsetX,xAfter:0,start:performance.now(),duration:animate&&!first?1100:1};
      const painted=new Promise(resolve=>{firstDraw={id,resolve};});
      dimensions();render();
      if(!await painted||id!==token||disabled)return false;
      canvas.classList.add('ready');return true;
    },
    async show(key,url,_direction,animate,onComplete){
      if(disabled)return false;
      const id=++token;cancelFirstDraw();
      try{await model;}catch{return false;}
      if(id!==token||disabled)return false;
      const first=!current,fromTent=current==='tent'&&key==='open'&&!noMotion();
      const tent=key==='tent';
      const done=()=>{if(id===token&&!disabled)onComplete?.();};
      let preCover=null;
      const coverURL='/assets/duo/native-190/cover.webp';
      const present=async(opening)=>{
        // Hold the last actual frame until the replacement capture is ready.
        const a=screenInner.show(tent?'idle':key,tent?'/assets/duo/native-190/spread.webp':url,opening?5180:undefined,tent?null:done,opening);
        const b=opening&&preCover?preCover:screenOuter.show(tent?'tent':opening?'coverIntro':'idle',tent?url:coverURL,undefined,tent?done:null,opening);
        if(!(await Promise.all([a,b])).every(Boolean)||id!==token||disabled)return false;
        const out=tent?-.37:Math.PI;
        const before=opening?Math.PI-.023:fold, from=opening?2*Math.PI-.25:yaw;
        const coverYawOffset=opening?from-(out+before*.5+.38*(before/Math.PI)**2):0;
        if(opening){fold=before;yaw=from;roll=.04;pitch=-.055;offsetX=0;}
        current=key;idleSince=performance.now();
        change={opening,coverYawOffset,before,after:tent?2.19:0,yawBefore:from,yawAfter:opening?out:adjust(from,out),rollBefore:roll,rollAfter:tent?-Math.PI/2:.045,pitchBefore:pitch,pitchAfter:tent?-.475:-.055,xBefore:offsetX,xAfter:0,start:opening?Infinity:performance.now(),duration:opening?1050:(animate&&!first?560:1)};
        const painted=new Promise(resolve=>{firstDraw={id,resolve};});
        dimensions();render();
        if(!await painted||id!==token||disabled)return false;
        canvas.classList.add('ready');
        if(opening&&change?.opening){change.start=performance.now()+4100;screenInner.start();screenOuter.start();render();}
        return true;
      };
      if(fromTent){
        // Preserve the final tent frame while the hinge closes; the native
        // portrait cover and recorded swipe play only after the device closes.
        current=key;
        change={closing:true,before:fold,after:Math.PI-.023,yawBefore:yaw,yawAfter:adjust(yaw,2*Math.PI-.25),rollBefore:roll,rollAfter:.04,pitchBefore:pitch,pitchAfter:-.055,xBefore:offsetX,xAfter:0,start:performance.now(),duration:690,swap:()=>{if(id===token&&!noMotion())preCover=screenOuter.show('coverIntro',coverURL,undefined,null,true);},next:()=>{if(id===token&&!disabled)void present(!noMotion());}};
        render();return true;
      }
      return present(first&&key==='open'&&!noMotion());
    }
  };
}
