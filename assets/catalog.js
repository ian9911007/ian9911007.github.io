'use strict';
// Add approved public product pages here. Clearly label pre-release availability; do not advertise an unavailable App Store download.
window.APP_CATALOG = [{
  id:'nostalgia-album', name:'拾光相簿', english:'NOSTALGIA ALBUM', platform:'iOS',
  summary:'一本可以慢慢翻閱的相簿。',
  icon:'/assets/nostalgia-album.jpg', href:'/apps/nostalgia-album/',
  store:'https://apps.apple.com/tw/app/nostalgia-album/id6833373802',
  support:'/apps/nostalgia-album/support/', privacy:'/apps/nostalgia-album/privacy/',
  scenes:[
    {label:'翻開', title:['翻一頁，','那天就回來了。'], description:'闔上時是封面；打開 Duo，照片就在內螢幕展開成一本可以慢慢翻的相簿。', theme:'peach', capture:'open', image:'/assets/duo/native-190/opening-first.webp'},
    {label:'紙質', title:['替回憶，','挑張喜歡的紙。'], description:'打開紙質選單，從較暖的底色換成清淡的紙色，看看同一頁有什麼不同。', theme:'sage', capture:'paper', image:'/assets/duo/native-190/paper.webp'},
    {label:'風格', title:['同一張照片，','換個光影風格。'], description:'切到相片風格，滑動調整強度，看同一張照片的光線和色調慢慢轉變。', theme:'plum', capture:'style', image:'/assets/duo/native-190/style.webp'},
    {label:'排版・筆畫', title:['一張一張貼，','一筆一筆寫。'], description:'排列照片、剪出想留的部分，再寫幾筆，把這一天收進相簿。', theme:'sand', capture:'edit', image:'/assets/duo/native-190/loop/layout.webp'},
    {label:'帳篷模式', title:['把回憶，','放在桌上。'], description:'把 Duo 立起來，開啟畫面裡的小風扇，讓紙頁自己翻給你看。', theme:'twilight', capture:'tent', image:'/assets/duo/native-190/loop/tent-wide-a.webp'}
  ]
},{
  id:'grade-weft', name:'Grade Weft', english:'GRADE WEFT', platform:'iPhone / iPad / Duo',
  summary:'Precision color control for DaVinci Resolve. Available on the App Store.',
  icon:'/assets/grade-weft/icon.png', href:'/apps/grade-weft/',
  store:'https://apps.apple.com/app/id6833362178',
  support:'/apps/grade-weft/support/', privacy:'/apps/grade-weft/privacy/',
  scenes:[
    {label:'Color Wheels', title:['Color,','within reach.'], description:'Direct, tactile color-wheel control from the outer display. Grade Weft is available on the App Store.', theme:'grade', image:'/assets/grade-weft/framed-outer.webp', artwork:'wide', gradePose:'outer', gradeTexture:'/assets/grade-weft/outer.webp'},
    {label:'LOG', title:['Light.','Under control.'], description:'Shape shadows, midtones and highlights independently with LOG color wheels.', theme:'grade', image:'/assets/grade-weft/framed-log.webp', artwork:'wide', gradePose:'half', gradeTexture:'/assets/grade-weft/log.webp'},
    {label:'Curves', title:['Every curve.','Every detail.'], description:'Fine-tune your grade with editable YRGB curves and precise control points.', theme:'grade', image:'/assets/grade-weft/framed-custom.webp', artwork:'wide', gradePose:'half', gradeTexture:'/assets/grade-weft/custom.webp', gradeTextures:['/assets/grade-weft/custom.webp','/assets/grade-weft/custom-separate-r.webp']},
    {label:'Color Curves', title:['Shape the','spectrum.'], description:'Target individual color ranges with hue, saturation and luminance curves.', theme:'grade', image:'/assets/grade-weft/framed-hue.webp', artwork:'wide', gradePose:'half', gradeTexture:'/assets/grade-weft/hue.webp', gradeTextures:['/assets/grade-weft/hue.webp','/assets/grade-weft/hue-sat.webp','/assets/grade-weft/hue-lum.webp']},
    {label:'Scopes', title:['See the signal.','See the difference.'], description:'Open the inner display for simultaneous RGB parade, waveform, vectorscope and histogram on supported configurations.', theme:'grade', image:'/assets/grade-weft/framed-scopes-quad.webp', artwork:'wide', gradePose:'monitor', gradeTexture:'/assets/grade-weft/scopes-quad.webp'},
    {label:'Three devices', title:['One grade.','Three surfaces.'], description:'A focused iPhone controller, expansive iPad grading console, and an unfolded Duo with curves and monitoring.', theme:'grade', image:'/assets/grade-weft/framed-custom.webp', artwork:'wide', gradePose:'trio', previewNote:true, gradeTexture:'/assets/grade-weft/custom.webp',gradeDevices:{tablet:'/assets/grade-weft/models/tablet-hdr.webp',phone:'/assets/grade-weft/models/phone-log.webp'}},
  ]
}];

if(window.SiteLocale){const {t}=window.SiteLocale;window.APP_CATALOG.forEach(app=>{const a=app.id==='nostalgia-album';app.name=a?t('albumName'):app.name;app.summary=t(a?'albumSummary':'gradeSummary');app.scenes.forEach((scene,i)=>{const key=(a?'album':'grade')+i;scene.label=t(key+'Label');scene.title=t(key+'Title').split('\n');scene.description=t(key+'Desc');});});}
