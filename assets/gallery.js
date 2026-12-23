'use strict';
(() => {
  const catalog = window.APP_CATALOG || [];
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
    const item=e('section','','section'), name=e('h2',app.name), guide=e('a',app.id==='grade-weft'?'Support & contact':'使用說明與聯絡','button'), policy=e('a',app.id==='grade-weft'?'Privacy policy →':'隱私權政策 →');
    guide.href=app.support;policy.href=app.privacy;item.append(name,guide,policy);return item;
  }));
  if (!stage) return;
  const entries = catalog.filter(app=>doc.body.dataset.catalog==='all' || app.id===doc.body.dataset.catalog);
  const scenes = entries.flatMap(app=>app.scenes.map(scene=>({app,...scene})));
  if (!scenes.length) return;
  const nodes = Object.fromEntries(['title','description','link','visual','live','copy'].map(name=>[name,doc.getElementById('scene-'+name)]));
  const steps=stage.querySelector('.steps');
  const chromeTint=doc.querySelector('meta[name=theme-color]');
  const artMount=nodes.visual.querySelector('.art-mount');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let duo=null,sceneRun=0,sceneFinished=false,landing=true,staticTimer=null;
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
  const duoHost=e('div','','duo-stage');
  artMount.append(duoHost);
  let current=0;
  function renderDuo(scene,direction=1,animate=false){
    clearTimeout(staticTimer);
    duoHost.hidden=!scene.capture;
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
  if(scenes.some(s=>s.capture))import(new URL('duo-motion.mjs',doc.currentScript.src).href).then(({mountDuo})=>{
    duo=mountDuo(duoHost);
    if(!duo)return;
    duoHost.addEventListener('duofallback',()=>duoHost.classList.remove('has-webgl'));
    for(const s of scenes.filter(s=>s.capture))duo.preload(s.capture,s.image);
    renderDuo(scenes[current]);
  }).catch(()=>{});
  function still(s){
    const object=e('div','','device-art '+(s.capture ? 'photo-capture is-'+s.capture : (s.artwork==='wide' ? 'wide-app-art' : 'app-icon-art')));
    const img=e('img');img.src=s.image||s.app.icon;img.alt='';img.draggable=false;
    object.append(img);return object;
  }
  const buttons=scenes.map(({app,label},i)=>{
    const button=e('button',label);
    button.type='button';button.setAttribute('aria-label',app.name+'：'+label);
    button.addEventListener('click',()=>go(i,true,i>=current?1:-1));return button;
  });
  steps.replaceChildren(...buttons);
  function continueAfterScene(){
    if(!sceneFinished||scenes.length<2||reduced.matches||doc.hidden||steps.querySelector(':focus-visible'))return;
    go(current+1,false,1,true);
  }
  function go(i,announce=false,direction=1,automatic=false){
    const n=(i+scenes.length)%scenes.length;
    if (n===current && announce && !scenes[n].capture) return;
    if(announce||automatic)landing=false;
    current=n;sceneFinished=false;++sceneRun;const s=scenes[n];
    const act=()=>{
      const initialCover=landing&&s.capture==='open'?artMount.querySelector('.device-art.is-cover'):null;
      if(!initialCover)artMount.querySelector('.device-art')?.remove();
      const animate=(announce||automatic)&&!reduced.matches && typeof artMount.animate==='function';
      const item=initialCover||still(s);
      doc.body.dataset.theme=s.theme;
      doc.documentElement.dataset.showcaseTheme=s.theme;
      const floor=getComputedStyle(doc.documentElement).getPropertyValue('--showcase-floor').trim();
      if(floor&&chromeTint)chromeTint.content=floor;
      nodes.title.replaceChildren(...s.title.flatMap((text,k)=>k?[e('br'),doc.createTextNode(text)]:[doc.createTextNode(text)]));
      nodes.description.textContent=s.description;
      const product=doc.body.dataset.catalog!=='all';
      nodes.link.href=product?(s.app.store || s.app.support):s.app.href;
      nodes.link.replaceChildren(doc.createTextNode((product?(s.app.store?'在 App Store 查看':'使用說明'):'認識'+s.app.name)+' '),e('span','↗'));
      nodes.link.lastElementChild.setAttribute('aria-hidden','true');
      if(!initialCover)artMount.prepend(item);
      renderDuo(s,direction,animate);
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)));
      if(announce)nodes.live.textContent=s.app.name+'，'+s.label+'，第 '+(n+1)+' 幕，共 '+scenes.length+' 幕';
      if(animate){
        const copy=nodes.copy;copy.getAnimations().forEach(a=>a.cancel());
        if(!duo || !s.capture) item.animate([{transform:'translateX('+direction*15+'%) scale(.93)',opacity:.25},{transform:'none',opacity:1}],{duration:550,easing:'cubic-bezier(.17,.86,.28,1)'});
        copy.animate([{transform:'translateY(7px)',opacity:.87},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
      }
    };
    act();
  }
  go(0);
  doc.addEventListener('visibilitychange',continueAfterScene);
  reduced.addEventListener('change',()=>{
    sceneFinished=false;
    renderDuo(scenes[current]);
  });
  steps.addEventListener('focusout',()=>queueMicrotask(continueAfterScene));
  stage.addEventListener('keydown',ev=>{
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key) || ev.altKey || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();if(ev.key==='Home'||ev.key==='End')go(ev.key==='Home'?0:scenes.length-1,true);else{const d=ev.key==='ArrowRight'?1:-1;go(current+d,true,d);}
  });
  let touch;
  const visual=nodes.visual;
  visual.addEventListener('touchstart',event=>{const t=event.changedTouches[0];touch=[t.clientX,t.clientY];},{passive:true});
  visual.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
  visual.addEventListener('touchend',event=>{if(!touch)return;const t=event.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];touch=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35){const d=dx<0?1:-1;go(current+d,true,d);}},{passive:true});
})();
