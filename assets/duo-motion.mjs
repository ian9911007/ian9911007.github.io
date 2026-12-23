import * as T from './vendor/three.module.js';
import {GLTFLoader} from './vendor/gltf/loaders/GLTFLoader.js';
import {screenSequence} from './screen-sequence.mjs?v=20261223f';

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
  let firstDraw=null,gradeCycle=null;
  function stopGradeCycle(){clearTimeout(gradeCycle);gradeCycle=null;}
  let loaded=false,disabled=false,current='',poseMode='',token=0,raf=0,fold=0,yaw=Math.PI,roll=.045,pitch=-.055,tentAmount=0,change=null,focused=false;
  let touchId=null,aimX=0,aimY=0,dragX=0,dragY=0,last=0,bodyIdleYaw=0,bodyIdlePitch=0,bodyIdleRoll=0,idleEpoch=performance.now(),visible=true,userPaused=false;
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
  // One physical size for the entire articulated device. Compute a
  // conservative enclosing sphere over the hinge sweep once, then fit the
  // sphere to the viewport only on resize. No zoom or pose-dependent scaling.
  const fitCorners=[], projected=new T.Vector3();
  const sampledBounds=[];
  function trackBounds(object,frame){
    const {min,max}=new T.Box3().setFromObject(object);
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
      fitCorners.push([frame,frame.worldToLocal(new T.Vector3(x,y,z))]);
  }
  function calculateBounds(){
    // Sample all pairs of real poses, including mid-fold angles and the
    // extremes of the independent orbit and pointer movement. Cache the
    // chassis points, not the per-frame camera fit.
    for(const a of Object.values(poses))for(const b of Object.values(poses)){
      for(let i=0;i<=16;i++){
        const t=i/16, lerp=(n)=>T.MathUtils.lerp(a[n],b[n],t);
        const f=lerp(0),closed=f/(Math.PI-.018),tent=lerp(4);
        const turn=T.MathUtils.lerp(a[1],adjust(a[1],b[1]),t);
        const tilt=T.MathUtils.lerp(a[2],adjust(a[2],b[2]),t);
        pivot.rotation.y=-f;shift.position.set(-.0405*closed*(1-.22*tent),0,.0017*closed);
        // Include both roll directions; exact half-turns can choose either.
        const rolls=Math.abs(Math.abs(b[2]-a[2])-Math.PI)<.025?[tilt,T.MathUtils.lerp(a[2],a[2]-(adjust(a[2],b[2])-a[2]),t)]:[tilt];
        for(const r of rolls)for(const dy of [-.35,.35])for(const dp of [-.12,.12]){
          pose.rotation.set(lerp(3)+dp,turn+dy,r,'YXZ');
          pose.updateMatrixWorld(true);
          for(const [frame,corner] of fitCorners){
            projected.copy(corner).applyMatrix4(frame.matrixWorld);
            sampledBounds.push([Math.abs(projected.x),Math.abs(projected.y),projected.z]);
          }
        }
      }
    }
    pivot.rotation.y=0;shift.position.set(0,0,0);pose.rotation.set(0,0,0);
  }
  function fitViewport(){
    if(!sampledBounds.length)return;
    const y=.96*Math.tan(T.MathUtils.degToRad(camera.fov/2)),x=y*camera.aspect;
    let size=29;
    for(const [px,py,pz] of sampledBounds){
      const dx=px+x*pz,dy=py+y*pz;
      if(dx>0)size=Math.min(size,camera.position.z*x/dx);
      if(dy>0)size=Math.min(size,(camera.position.z*y-.07)/dy);
    }
    pose.scale.setScalar(size);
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
    calculateBounds();loaded=true;fitViewport();return device;
  });
  const noMotion=()=>reduce.matches||userPaused;
  function render(){if(!disabled&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;if(disabled||!loaded||!current||!visible||document.hidden)return;
    const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
    const quiet=noMotion(),q=change&&!quiet?Math.min(1,Math.max(0,(now-change.start)/change.duration)):1;
    const e=q*q*q*(q*(q*6-15)+10);
    if(change){
      fold=T.MathUtils.lerp(change.before,change.after,e);
      yaw=T.MathUtils.lerp(change.yawBefore,change.yawAfter,e);
      roll=T.MathUtils.lerp(change.rollBefore,change.rollAfter,e);
      pitch=T.MathUtils.lerp(change.pitchBefore,change.pitchAfter,e);
      tentAmount=T.MathUtils.lerp(change.tentBefore,change.tentAfter,e);
      if(q===1)change=null;
    }
    dragX=damp(dragX,quiet?0:aimX,dt,8);dragY=damp(dragY,quiet?0:aimY,dt,8);
    pivot.rotation.y=-fold;updateCrease();
    innerLit(poseMode!=='tent'||!!change);
    const closed=fold/(Math.PI-.018);
    shift.position.set(-.0405*closed*(1-.22*tentAmount),0,.0017*closed);
    pose.position.set(0,.08*tentAmount,0);
    // Slow, uninterrupted product-display rotation, independent of scenes.
    // Even while the hinge animates, the motion's phase does not restart.
    const drift=(now-idleEpoch)/1000;
    if(quiet)bodyIdleYaw=bodyIdlePitch=bodyIdleRoll=dragX=dragY=0;
    bodyIdleYaw=damp(bodyIdleYaw,quiet?0:Math.sin(drift*2*Math.PI/15)*.225,dt,2.7);
    bodyIdlePitch=damp(bodyIdlePitch,quiet?0:Math.sin(drift*2*Math.PI/19+.5)*.026,dt,2.7);
    bodyIdleRoll=damp(bodyIdleRoll,quiet?0:Math.sin(drift*2*Math.PI/23+.8)*.008,dt,2.7);
    pose.rotation.set(pitch+bodyIdlePitch+dragY*.09,yaw+bodyIdleYaw+dragX*.12,roll+bodyIdleRoll+dragX*.015,'YXZ');
    const playInner=screenInner.paint(now),playOuter=screenOuter.paint(now);
    renderer.render(scene,camera);
    if(firstDraw?.id===token){const notify=firstDraw.resolve;firstDraw=null;notify(true);}
    if(!quiet||playInner||playOuter||change)render();
  }
  function dimensions(){
    if(disabled)return;const {width,height}=host.getBoundingClientRect();if(width<1||height<1)return;
    camera.aspect=width/height;camera.updateProjectionMatrix();if(loaded)fitViewport();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(width,height,false);render();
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
  function neutral(event){if(event?.type==='pointerup'&&event.pointerType==='mouse')return;if(event?.pointerType==='touch')touchId=null;focused=false;aimX=aimY=0;render();}
  visual.addEventListener('pointermove',input,{passive:true});visual.addEventListener('pointerdown',input,{passive:true});visual.addEventListener('pointerup',neutral,{passive:true});
  visual.addEventListener('pointerleave',neutral,{passive:true});visual.addEventListener('pointercancel',neutral,{passive:true});
  function setPause(x){
    userPaused=x;screenInner.pause(noMotion());screenOuter.pause(noMotion());if(noMotion())neutral();render();
  }
  reduce.addEventListener('change',()=>setPause(userPaused));
  function cancelFirstDraw(){if(firstDraw){firstDraw.resolve(false);firstDraw=null;}}
  function clear(){stopGradeCycle();token++;cancelFirstDraw();screenInner.clear();screenOuter.clear();change=null;current='';poseMode='';canvas.classList.remove('ready');}
  canvas.addEventListener('webglcontextlost',()=>{clear();disabled=true;observer.disconnect();watching.disconnect();host.dispatchEvent(new Event('duofallback'));});
  const poses={
    outer:[Math.PI-.023,2*Math.PI+.25,-Math.PI/2,-.055,0],
    cover:[Math.PI-.023,2*Math.PI+.25,-.04,-.055,0],
    half:[1.08,Math.PI-.48,Math.PI/2,-.12,0],
    open:[0,Math.PI-.20,-.045,-.055,0],
    tent:[2.19,.37,-Math.PI/2,-.475,1]
  };
  function targetPose(mode,animate=true,delay=0){
    // A screen-only selection must not touch an in-flight fold or idle clock.
    if(mode===poseMode)return;
    const first=!poseMode,[angle,turn,tilt,lean,tent]=poses[mode];
    poseMode=mode;
    if(first||noMotion()||!animate){
      fold=angle;yaw=adjust(yaw,turn);roll=tilt;pitch=lean;tentAmount=tent;change=null;
    }else{
      const fromClosed=fold>2.8&&angle<2;
      change={before:fold,after:angle,yawBefore:yaw,yawAfter:adjust(yaw,turn),
        rollBefore:roll,rollAfter:adjust(roll,tilt),pitchBefore:pitch,pitchAfter:lean,
        tentBefore:tentAmount,tentAfter:tent,start:performance.now()+delay,
        duration:fromClosed?2900:1800};
    }
  }
  function innerLit(on){
    const map=on?screenInner.texture:null;
    if(inside.map!==map)for(const material of [inside,flexMaterial]){
      material.map=map;material.color.set(on?0xffffff:0x08070a);material.needsUpdate=true;
    }
  }
  async function ready(id){
    const painted=new Promise(resolve=>{firstDraw={id,resolve};});
    dimensions();render();
    if(!await painted||id!==token||disabled)return false;
    canvas.classList.add('ready');return true;
  }
  return {
    preload(){},
    clear,setPause,
    async showGrade(poseName,urls,animate){
      if(disabled)return false;
      stopGradeCycle();const id=++token;cancelFirstDraw();
      try{await model;}catch{return false;}
      if(id!==token||disabled)return false;
      const outer=poseName==='outer',half=poseName==='half';
      const frame=outer?screenOuter:screenInner;
      if(!await frame.showStill(urls[0],outer||half)||id!==token)return false;
      // Stop the other display's old app sequence but retain its last texture.
      (outer?screenInner:screenOuter).clear();
      current='grade-'+poseName;
      targetPose(outer?'outer':half?'half':'open',animate);
      if(!await ready(id))return false;
      if(urls.length>1&&!noMotion()){
        let i=0;
        const advance=async()=>{
          if(id!==token||disabled||noMotion())return;
          i=(i+1)%urls.length;
          await frame.showStill(urls[i],outer||half,true);
          if(id===token&&!disabled&&!noMotion())gradeCycle=setTimeout(advance,3200);
        };
        gradeCycle=setTimeout(advance,3200);
      }
      return true;
    },
    async show(key,url,_direction,animate,onComplete){
      if(disabled)return false;
      stopGradeCycle();const id=++token;cancelFirstDraw();
      try{await model;}catch{return false;}
      if(id!==token||disabled)return false;
      const opening=!poseMode&&key==='open'&&!noMotion(),tent=key==='tent';
      const done=()=>{if(id===token&&!disabled)onComplete?.();};
      const coverURL='/assets/duo/native-190/cover.webp';
      const a=screenInner.show(tent?'idle':key,tent?'/assets/duo/native-190/spread.webp':url,opening?7100:undefined,tent?null:done,opening);
      const b=screenOuter.show(tent?'tent':opening?'coverIntro':'idle',tent?url:coverURL,undefined,tent?done:null,opening);
      if(!(await Promise.all([a,b])).every(Boolean)||id!==token||disabled)return false;
      current=key;
      if(opening){
        targetPose('cover',false);
        targetPose('open',true,4100);
      }else targetPose(tent?'tent':'open',animate);
      if(!await ready(id))return false;
      if(opening){screenInner.start();screenOuter.start();render();}
      return true;
    }
  };
}
