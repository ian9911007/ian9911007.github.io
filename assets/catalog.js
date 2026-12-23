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
  summary:'Precision color control for DaVinci Resolve. App Store release pending.',
  icon:'/assets/grade-weft/icon.png', href:'/apps/grade-weft/',
  support:'/apps/grade-weft/support/', privacy:'/apps/grade-weft/privacy/',
  scenes:[
    {label:'Grade Weft', title:['Color,','within reach.'], description:'A dedicated touch controller for DaVinci Resolve. App Store release pending.', theme:'twilight', image:'/assets/grade-weft/curves.webp', artwork:'wide'},
  ]
}];
