'use strict';
(() => {
  const catalog = window.APP_CATALOG || [];
  const t=window.SiteLocale?.t||((k,f)=>f||k);
  const doc = document;
  const stage = doc.querySelector('.stage');
  const list = doc.querySelector('[data-app-list]');
  const e = (tag,content,cls) => { const el = doc.createElement(tag); if (content) el.textContent=content; if(cls) el.className=cls; return el; };
  if (list && catalog.length) {
    const cards = catalog.map(app=>{
      const card=e('article','','app-card'), icon=e('img'), content=e('div'), link=e('a','↗');
      Object.assign(icon,{src:app.icon,alt:'',width:84,height:84,loading:'lazy'});
      content.append(e('h3',app.name),e('p',app.summary));
      link.href=app.href;link.setAttribute('aria-label',app.id==='grade-weft'?'Explore Grade Weft':'認識'+app.name);
      card.append(icon,content,link);return card;
    });
    list.replaceChildren(...cards);
  }
  const support = doc.querySelector('[data-support-list]');
  if (support && catalog.length) support.replaceChildren(...catalog.map(app=>{
    const item=e('section','','section'), name=e('h2',app.name), guide=e('a',t('supportContact','Support & contact'),'button'), policy=e('a',t('privacy','Privacy policy')+' →');
    guide.href=app.support;policy.href=app.privacy;item.append(name,guide,policy);return item;
  }));
  if (!stage) return;
  const entries = catalog.filter(app=>doc.body.dataset.catalog==='all' || app.id===doc.body.dataset.catalog);
  const allScenes = entries.flatMap(app=>app.scenes.map(scene=>({app,...scene})));
  let activeApp=entries[0];
  if(doc.body.dataset.catalog==='all'){try{const saved=sessionStorage.getItem('ian-apps-active');sessionStorage.removeItem('ian-apps-active');activeApp=entries.find(a=>a.id===saved)||activeApp;}catch{}}
  let scenes=allScenes.filter(scene=>scene.app===activeApp);
  if (!scenes.length) return;
  const nodes = Object.fromEntries(['title','description','link','visual','live','copy'].map(name=>[name,doc.getElementById('scene-'+name)]));
  const steps=stage.querySelector('.steps'),appSwitch=stage.querySelector('.app-switch');
  const chromeTint=doc.querySelector('meta[name=theme-color]');
  const artMount=nodes.visual.querySelector('.art-mount');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let duo=null,sceneRun=0,sceneFinished=false,landing=activeApp.id==='nostalgia-album',staticTimer=null;
  const atmosphere=e('div','','atmosphere');
  atmosphere.setAttribute('aria-hidden','true');
  for(let n=0;n<16;n++){
    const dot=e('i');
    dot.style.setProperty('--x',((n*37+8)%91+4)+'%');
    dot.style.setProperty('--y',((n*47+14)%89+5)+'%');
    dot.style.setProperty('--size',(2+n%4*1.5)+'px');
    dot.style.setProperty('--delay',-(n*1.9)+'s');
    dot.style.setProperty('--speed',(10+n%7)+'s');
    atmosphere.append(dot);
  }
  nodes.visual.prepend(atmosphere);
  const previewNote=e('span',t('trioPreview','Reference screens · preview'), 'trio-preview-note');previewNote.hidden=true;nodes.visual.append(previewNote);
  const duoHost=e('div','','duo-stage');
  artMount.append(duoHost);
  let current=0;
  function renderDuo(scene,direction=1,animate=false){
    clearTimeout(staticTimer);
    duoHost.hidden=!scene.capture&&!scene.gradePose;
    if(scene.gradePose&&reduced.matches){duo?.clear();duoHost.hidden=true;duoHost.classList.remove('has-webgl');return;}
    if(scene.gradePose&&duo){
      const id=++sceneRun;
      duo.showGrade(scene.gradePose,scene.gradeTextures||[scene.gradeTexture],animate,scene.gradeDevices).then(ok=>{if(id===sceneRun){duoHost.classList.toggle('has-webgl',ok);staticTimer=setTimeout(()=>{if(id===sceneRun){sceneFinished=true;continueAfterScene();}},scene.gradeTextures?scene.gradeTextures.length*3200+1300:6500);}});return;
    }
    if(!scene.capture){duo?.clear();duoHost.classList.remove('has-webgl');const id=sceneRun;staticTimer=setTimeout(()=>{if(id===sceneRun){sceneFinished=true;continueAfterScene();}},6000);return;}
    if(!duo||(landing&&scene.capture==='open'&&reduced.matches))return;
    const id=++sceneRun;
    duo.show(scene.capture,scene.image,direction,animate,()=>{
      if(id!==sceneRun)return;
      sceneFinished=true;
      continueAfterScene();
    }).then(ok=>{
      if(id===sceneRun)duoHost.classList.toggle('has-webgl',ok);
    });
  }
  if(allScenes.some(s=>s.capture||s.gradePose))import(new URL('duo-motion.mjs?v=20261224trio1',doc.currentScript.src).href).then(({mountDuo})=>{
    duo=mountDuo(duoHost);
    if(!duo)return;
    duoHost.addEventListener('duofallback',()=>duoHost.classList.remove('has-webgl'));
    for(const s of allScenes.filter(s=>s.capture))duo.preload(s.capture,s.image);
    renderDuo(scenes[current]);
  }).catch(()=>{});
  function still(s){
    const object=e('div','','device-art '+(s.capture ? 'photo-capture is-'+s.capture : (s.artwork==='wide' ? 'wide-app-art' : 'app-icon-art')));
    if(s.gradePose==='trio'){
      object.classList.add('trio-still');
      for(const [key,url] of Object.entries({tablet:s.gradeDevices.tablet,phone:s.gradeDevices.phone,duo:s.gradeTexture})){
        const img=e('img');img.className='trio-'+key;img.src=url;img.alt='';img.draggable=false;object.append(img);
      }
      return object;
    }
    const img=e('img');img.src=s.image||s.app.icon;img.alt='';img.draggable=false;
    object.append(img);return object;
  }
  let buttons=[];
  function refreshSteps(){buttons=scenes.map(({app,label},i)=>{
    const button=e('button',label);
    button.type='button';button.setAttribute('aria-label',app.name+'：'+label);
    button.addEventListener('click',()=>go(i,true,i>=current?1:-1));return button;
  });
  steps.replaceChildren(...buttons);}
  refreshSteps();
  const appButtons=appSwitch?entries.map(app=>{
    const b=e('button','','app-choice'),icon=e('img'),label=e('span',app.name);
    b.type='button';icon.src=app.icon;icon.alt='';icon.width=52;icon.height=52;b.append(icon,label);
    b.setAttribute('aria-pressed',String(app===activeApp));
    b.addEventListener('click',()=>{if(app===activeApp)return;clearTimeout(staticTimer);landing=false;sceneFinished=false;++sceneRun;activeApp=app;scenes=allScenes.filter(s=>s.app===app);current=-1;refreshSteps();appButtons.forEach((v,k)=>v.setAttribute('aria-pressed',String(entries[k]===app)));go(0,true,1);});return b;
  }):[];
  if(appSwitch)appSwitch.replaceChildren(...appButtons);
  function continueAfterScene(){
    if(!sceneFinished||scenes.length<2||reduced.matches||doc.hidden||steps.querySelector(':focus-visible')||appSwitch?.querySelector(':focus-visible'))return;
    go(current+1,false,1,true);
  }
  function go(i,announce=false,direction=1,automatic=false){
    const n=(i+scenes.length)%scenes.length;
    if (n===current && announce) return;
    if(announce||automatic)landing=false;
    current=n;sceneFinished=false;++sceneRun;const s=scenes[n];
    const act=()=>{
      const initialCover=landing&&s.capture==='open'?artMount.querySelector('.device-art.is-cover'):null;
      if(!initialCover)artMount.querySelector('.device-art')?.remove();
      const animate=(announce||automatic)&&!reduced.matches && typeof artMount.animate==='function';
      const item=initialCover||still(s);
      doc.body.dataset.theme=s.theme;
      previewNote.hidden=!s.previewNote;
      doc.body.dataset.app=s.app.id;
      doc.documentElement.dataset.activeApp=s.app.id;
      doc.documentElement.dataset.showcaseTheme=s.theme;
      const floor=getComputedStyle(doc.documentElement).getPropertyValue('--showcase-floor').trim();
      if(floor&&chromeTint)chromeTint.content=floor;
      nodes.title.replaceChildren(...s.title.flatMap((text,k)=>k?[e('br'),doc.createTextNode(text)]:[doc.createTextNode(text)]));
      nodes.description.textContent=s.description;
      const product=doc.body.dataset.catalog!=='all';
      nodes.link.href=product?(s.app.store || s.app.support):s.app.href;
      nodes.link.replaceChildren(doc.createTextNode((product?t(s.app.store?'store':'support',s.app.store?'View on the App Store':'Support'):t(s.app.id==='grade-weft'?'exploreGrade':'exploreAlbum','Explore '+s.app.name))+' '),e('span','↗'));
      if(product&&s.app.store)nodes.link.lastElementChild?.remove();
      else nodes.link.lastElementChild?.setAttribute('aria-hidden','true');
      if(!initialCover)artMount.prepend(item);
      renderDuo(s,direction,animate);
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)));
      if(announce)nodes.live.textContent=s.app.name+' · '+s.label+' · '+t('scene','Scene')+' '+(n+1)+' / '+scenes.length;
      if(animate){
        const copy=nodes.copy;copy.getAnimations().forEach(a=>a.cancel());
        if(!duo || !s.capture&&!s.gradePose) item.animate([{opacity:.25},{opacity:1}],{duration:420,easing:'ease-out'});
        copy.animate([{opacity:.76},{opacity:1}],{duration:360,easing:'ease-out'});
      }
    };
    act();
  }
  go(0);
  function reserveLayout(){
    if(entries.length<2)return;
    const title=nodes.title, desc=nodes.description;
    const saved={app:doc.body.dataset.app,theme:doc.body.dataset.theme,title:[...title.childNodes],desc:desc.textContent};
    stage.style.removeProperty('--title-height');stage.style.removeProperty('--lead-height');
    stage.style.removeProperty('--album-title-size');stage.style.removeProperty('--grade-title-size');
    // Keep the intentional two-line headline, including its longest
    // translation, without requiring a giant blank title area on other scenes.
    for(const app of entries){
      doc.body.dataset.app=app.id;
      const size=parseFloat(getComputedStyle(title).fontSize),w=title.clientWidth;
      let ratio=1;
      for(const scene of app.scenes)for(const line of scene.title){
        const span=e('span',line);span.style.cssText='white-space:nowrap;display:inline-block;max-width:none;';
        title.replaceChildren(span);
        ratio=Math.min(ratio,(w-2)/span.getBoundingClientRect().width);
      }
      stage.style.setProperty(app.id==='grade-weft'?'--grade-title-size':'--album-title-size',Math.max(25,Math.floor(size*ratio))+'px');
    }
    let h=0,d=0;
    for(const scene of allScenes){
      doc.body.dataset.app=scene.app.id;doc.body.dataset.theme=scene.theme;
      title.replaceChildren(...scene.title.flatMap((text,k)=>k?[e('br'),doc.createTextNode(text)]:[doc.createTextNode(text)]));
      desc.textContent=scene.description;
      h=Math.max(h,title.getBoundingClientRect().height);d=Math.max(d,desc.getBoundingClientRect().height);
    }
    Object.assign(doc.body.dataset,{app:saved.app,theme:saved.theme});
    title.replaceChildren(...saved.title);desc.textContent=saved.desc;
    stage.style.setProperty('--title-height',Math.ceil(h)+'px');
    stage.style.setProperty('--lead-height',Math.ceil(d)+'px');
  }
  reserveLayout();
  let resizeFrame=0;
  addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(reserveLayout);});
  doc.fonts?.ready.then(reserveLayout);
  doc.addEventListener('visibilitychange',continueAfterScene);
  reduced.addEventListener('change',()=>{
    sceneFinished=false;
    renderDuo(scenes[current]);
  });
  steps.addEventListener('focusout',()=>queueMicrotask(continueAfterScene));
  stage.addEventListener('keydown',ev=>{
    if (appSwitch?.contains(ev.target))return;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key) || ev.altKey || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();if(ev.key==='Home'||ev.key==='End')go(ev.key==='Home'?0:scenes.length-1,true);else{const d=ev.key==='ArrowRight'?1:-1;go(current+d,true,d);}
  });
  let touch;
  const visual=nodes.visual;
  visual.addEventListener('touchstart',event=>{const t=event.changedTouches[0];touch=[t.clientX,t.clientY];},{passive:true});
  visual.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  visual.addEventListener('touchend',event=>{if(!touch)return;const t=event.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];touch=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35){const d=dx<0?1:-1;go(current+d,true,d);}},{passive:true});
})();
