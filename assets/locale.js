'use strict';
(() => {
  const langs=['en','zh-Hant','zh-Hans','ja','ko'];
  const names={en:'English','zh-Hant':'繁體中文','zh-Hans':'简体中文',ja:'日本語',ko:'한국어'};
  const key='ian-apps-language';
  const match=value=>{
    const tag=String(value||'').toLowerCase().replace(/_/g,'-');
    if(tag.startsWith('zh')){
      if(/(?:^|-)hant(?:-|$)/.test(tag))return 'zh-Hant';
      if(/(?:^|-)hans(?:-|$)/.test(tag))return 'zh-Hans';
      return /-(tw|hk|mo)(?:-|$)/.test(tag)?'zh-Hant':'zh-Hans';
    }
    const base=tag.split('-')[0];return ['en','ja','ko'].includes(base)?base:null;
  };
  let saved=null;try{saved=localStorage.getItem(key)}catch{}
  const detected=(navigator.languages||[navigator.language]).map(match).find(Boolean)||'en';
  const lang=langs.includes(saved)?saved:detected;
  document.documentElement.lang=lang;
  const values=window.SITE_TRANSLATIONS||{};
  const t=(k,fallback='')=>values[k]?.[lang]||values[k]?.en||fallback||k;
  window.SiteLocale={lang,t,match};
  // Preserve existing inline anchors and their vetted destinations while moving
  // them to the grammatically correct position for the selected language.
  function replace(el,str){
    let links=[...el.querySelectorAll('a')].map(x=>x.cloneNode(true));
    if(links.length && !/\[\d+\]/.test(str))return;
    const nodes=[];
    str.split(/(\[\d+\]|\n)/).forEach(part=>{
      if(part==='\n'){nodes.push(document.createElement('br'));return;}
      const m=part.match(/^\[(\d+)\]$/);
      if(m&&links[+m[1]]){
        const a=links[+m[1]];const linkKey=linkKeys[a.textContent.trim()];
        if(linkKey)a.textContent=t(linkKey,a.textContent);
        nodes.push(a);
      }else if(part)nodes.push(document.createTextNode(part));
    });
    el.replaceChildren(...nodes);
  }
  const linkKeys={
    '跳到主要內容':'skip','Skip to content':'skip','作品':'apps','軟體作品':'apps','Apps':'apps','所有軟體':'allApps','All apps':'allApps','支援':'support','取得支援':'support','Support':'support','Privacy':'privacy','隱私權政策':'privacy','支援與隱私權':'helpPrivacy','模型來源':'credits','回作品首頁':'allAppsHome',
    '拾光相簿':'albumName','使用說明':'support','使用說明與聯絡':'supportContact','Support & contact':'supportContact','隱私權政策 →':'privacy','Privacy policy →':'privacy','Read the privacy policy':'readPrivacy','Get Bridge for Mac':'bridgeGet','Setup guide →':'setupGuide','Download free Bridge ↗':'bridgeDownload','Download free Bridge 1.0 ↗':'bridgeDownload','Installation & compatibility':'install','official download page':'officialDownload',"Apple's privacy policy":'applePrivacy','privacy policy':'privacy','Apple iPhone Duo 技術規格':'appleSpecs'
  };
  const titles={'/':'siteTitle','/apps/nostalgia-album/':'albumTitle','/apps/grade-weft/':'gradeTitle','/support/':'supportTitle','/model-credits/':'creditTitle','/apps/nostalgia-album/support/':'albumSupportTitle','/apps/nostalgia-album/privacy/':'albumPrivacyTitle','/apps/grade-weft/support/':'gradeSupportTitle','/apps/grade-weft/privacy/':'gradePrivacyTitle'};
  for(const node of document.querySelectorAll('[data-i18n]'))replace(node,t(node.dataset.i18n,node.textContent));
  for(const img of document.querySelectorAll('[data-album-store-shot]')){
    const locale=lang==='en'?'en-US':lang;img.src='/assets/album-features/'+locale+'-'+img.dataset.albumStoreShot+'.webp';
    if(img.dataset.altI18n)img.alt=t(img.dataset.altI18n,img.alt);
  }
  for(const node of document.querySelectorAll('a, .brand span, .feature-grid article span, .eyebrow')){
    if(node.closest('[data-i18n]')||node.children.length)continue;
    const old=node.textContent.trim();
    const short=linkKeys[old]||({'獨立 App 作品集':'portfolio','01 / 開始':'albumStep1','02 / 整理':'albumStep2','03 / 翻閱':'albumStep3','A LITTLE CLOSER':'closer','Help & privacy':'helpEyebrow','CREDITS':'creditEyebrow'})[old];
    if(short)node.textContent=t(short,old)+(old.endsWith(' →')?' →':'');
  }
  const crumb=document.querySelector('.breadcrumb');
  if(crumb){const a=crumb.querySelector('a');if(a){const label=/privacy\/?$/.test(location.pathname)?'privacy':'support';crumb.replaceChildren(a,document.createTextNode(' / '+t(label)));}}
  if(titles[location.pathname])document.title=t(titles[location.pathname]);
  const note=document.getElementById('scene-note');if(note)note.textContent=t('preview');
  const stage=document.querySelector('.stage');if(stage){stage.querySelector('.steps')?.setAttribute('aria-label',t('chooseFeature'));stage.querySelector('.app-switch')?.setAttribute('aria-label',t('chooseApp'));}
  const links=document.querySelector('nav .links');
  if(links){
    const select=document.createElement('select');select.className='language-picker';select.setAttribute('aria-label',t('language'));
    const automatic=document.createElement('option');automatic.value='auto';automatic.textContent=t('automatic');select.append(automatic);
    for(const l of langs){const o=document.createElement('option');o.value=l;o.textContent=names[l];select.append(o);}
    select.value=langs.includes(saved)?saved:'auto';
    select.addEventListener('change',()=>{
      try{if(select.value==='auto')localStorage.removeItem(key);else localStorage.setItem(key,select.value);
        if(document.body.dataset.catalog==='all'&&document.body.dataset.app)sessionStorage.setItem('ian-apps-active',document.body.dataset.app);
      }catch{}
      location.reload();
    });
    links.append(select);
  }
})();
