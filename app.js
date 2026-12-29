'use strict';
if(location.hash){
 const page=document.documentElement;
 page.classList.add('zn-arriving');
 // Let the browser honor fragments and history positions without a long
 // animated flight through preceding sections. Leave later clicks alone.
 window.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>page.classList.remove('zn-arriving'))),{once:true});
}
const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)];
const icon=(name)=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const canonical='https://kai991368.github.io/ziniu-profile/';
const live=location.origin+location.pathname.replace(/index\.html$/,'')===canonical;
const modal=$('dialog'),viewer=$('#viewer'),home=$('#home');
const scenes=[
 ['P043','长沙 · AI 实战训练营','子牛在长沙授课'],
 ['P038','深圳 · 生态发展大会','子牛在深圳演讲'],
 ['P047','小班 · 课堂分享','子牛在电脑前授课']
];
const short={id:0,title:'30 秒认识子牛',kind:'人物短片',time:'00:30',desc:'从深圳大会到长沙课堂，用两段现场原声和一组讲台内外的镜头认识子牛。'};
const libraryFilms=[films[0],short,...films.slice(1)];
const videoById=id=>Number(id)===0?short:films.find(f=>f.id===Number(id));
const fileOf=f=>'media/'+(f.id?'film'+f.id:'highlight')+'.mp4';
const coverOf=f=>'media/'+(f.id?'cover'+f.id:'highlight')+'.webp';
const previewOnly=f=>!live&&(f.id>=7||f.id===0);
function localMovieLink(anchor,f){
 const file=location.protocol==='file:';
 anchor.href=fileOf(f);
 if(file){
  anchor.removeAttribute('download');anchor.target='_blank';anchor.rel='noopener';
  anchor.textContent=f.id===7?'打开无字幕版 ↗':'打开短片 ↗';
  anchor.title='新标签页打开同一份本地视频，可用浏览器的另存为保存';
 }else{
  anchor.download=f.title+'.mp4';
  anchor.textContent=f.id===7?'保存无字幕版':'保存短片';
 }
}
const videoURL=f=>live?canonical+'#watch-'+f.id:(previewOnly(f)?canonical:canonical+fileOf(f));
const motion=element=>{if(!reduced.matches && element.animate)element.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'})};
function select(buttons,chosen){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)))}
function jump(el){
 const instant=reduced.matches||document.documentElement.classList.contains('zn-arriving');
 el.scrollIntoView({block:'start',behavior:instant?'instant':'smooth'})
}
function bindSet(query,fn){
 const buttons=all(query);
 const pick=(index)=>{select(buttons,index);fn(index)};
 buttons.forEach((b,i)=>b.onclick=()=>pick(i));pick(0);
 return pick;
}
function menu(open){
 $('#navigation').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
 $('#menu').setAttribute('aria-label',open?'收起导航':'展开导航');
 $('#menu').innerHTML=icon(open?'close':'bars');
}
$('#menu').onclick=e=>{
 e.stopPropagation();
 const open=!$('#navigation').classList.contains('open');
 menu(open);
 if(open&&e.detail===0)$('#navigation a').focus({preventScroll:true});
};
document.addEventListener('focusin',e=>{
 if($('#navigation').classList.contains('open')&&!e.target.closest('#navigation,#menu'))menu(false)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#navigation').classList.contains('open')){
  menu(false);$('#menu').focus({preventScroll:true})
 }
});
const nav=all('nav a');
let ticking=false;
function track(){
 const y=scrollY,limit=document.documentElement.scrollHeight-innerHeight;
 const active=nav.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.36).pop();
 const atEnd=$('#contact').getBoundingClientRect().top<innerHeight*.84;
 const speech=$('#speech').getBoundingClientRect(),watching=speech.top<innerHeight*.84&&speech.bottom>innerHeight*.28;
 const looking=$('.trail').getBoundingClientRect().top<innerHeight*.84&&$('.trail').getBoundingClientRect().bottom>innerHeight*.22;
 nav.forEach(a=>{const chosen=a===active&&!atEnd;a.classList.toggle('on',chosen);if(chosen)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 $('.progress').style.transform='scaleX('+Math.min(1,Math.max(0,y/Math.max(1,limit)))+')';
 $('.mobileTools').classList.toggle('show',y>home.offsetHeight*.8&&!atEnd&&!watching&&!looking);
 ticking=false
}
function scrollEvent(){if(!ticking){ticking=true;requestAnimationFrame(track)}}
addEventListener('scroll',scrollEvent,{passive:true});addEventListener('resize',scrollEvent);
const strokes=Array.from({length:15},(_,i)=>'<path d="M-60 '+(22+i*7)+' C160 '+(208-i*5)+' 341 '+(9+i*9)+' 650 '+(115+i*2)+' S961 158 1160 -10"/>').join('');
$('.silk').innerHTML='<svg viewBox="0 0 1100 200" preserveAspectRatio="none"><defs><linearGradient id="thread"><stop stop-color="#ecbd72" stop-opacity=".07"/><stop offset=".4" stop-color="#ffda91" stop-opacity=".53"/><stop offset=".95" stop-color="#ffda91" stop-opacity="0"/></linearGradient></defs><g stroke="url(#thread)" fill="none" stroke-width=".8">'+strokes+'</g></svg>';
const shots=[$('.photos img')];
let current=0,paused=reduced.matches||!!navigator.connection?.saveData,inview=true,pending=0;
$('.meters').innerHTML=scenes.map((s,i)=>'<button aria-label="切换到'+s[1]+'">0'+(i+1)+'<em><i></i></em></button>').join('');
const buttons=all('.meters button'),duration=4600;
let start=0,remain=duration,timer;
function warmPhoto(i){
 if(!shots[i]){const img=new Image();img.alt=scenes[i][2];img.setAttribute("aria-hidden","true");img.decoding="async";img.fetchPriority="low";img.src="media/"+scenes[i][0]+".webp";shots[i]=img}
 return shots[i]
}
let warmTimer;
function sync(reset=false){
 clearTimeout(warmTimer);
 if(timer){clearTimeout(timer);remain=Math.max(0,remain-performance.now()+start);timer=null}
 if(reset)remain=duration;
 const stop=paused||!inview||document.hidden||modal.open;
 home.classList.toggle('still',stop);select(buttons,current);
 $('#toggle').innerHTML=icon(paused?'play':'pause');$('#toggle').setAttribute('aria-label',paused?'开始轮播':'暂停轮播');
 const bar=buttons[current].querySelector('i');bar.style.transition='none';bar.style.transform='scaleX('+(1-remain/duration)+')';
 shots.forEach((im,i)=>im.setAttribute("aria-hidden",String(i!==current)));
 if(stop)return;
 warmTimer=setTimeout(()=>warmPhoto((current+1)%scenes.length),Math.min(1400,remain*.3));
 void bar.offsetWidth;bar.style.transition='transform '+remain+'ms linear';bar.style.transform='scaleX(1)';
 start=performance.now();timer=setTimeout(()=>{timer=null;slide(current+1)},remain)
}
async function slide(i,manual=false){
 const ticket=++pending;
 i=(i+scenes.length)%scenes.length;
 if(manual){paused=true;sync()}
 const img=warmPhoto(i);
 if(!img.isConnected){$(".photos").append(img);void img.offsetWidth}
 if(!img.complete)await new Promise(resolve=>{img.onload=img.onerror=resolve;setTimeout(resolve,5000)});
 if(ticket!==pending)return;
 if(!img.naturalWidth){img.remove();delete shots[i];sync(true);return}
 shots[current].classList.remove('show');img.classList.add('show');current=i;
 $('.sceneName span').textContent=scenes[i][1];motion($('.sceneName'));sync(true)
}
buttons.forEach((b,i)=>b.onclick=()=>slide(i,true));
$('#toggle').onclick=()=>{paused=!paused;sync()};
reduced.addEventListener?.('change',()=>{paused=reduced.matches;sync()});
document.addEventListener('visibilitychange',()=>sync());
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inview=e.isIntersecting;sync()}).observe(home);
function swipe(el,fn){
 let point;
 el.addEventListener('touchcancel',()=>{point=null},{passive:true});
 el.addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!point)return;
  const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY;
  if(Math.abs(dx)>57&&Math.abs(dx)>Math.abs(dy)*1.75)fn(dx<0?1:-1);
  point=null;
 },{passive:true})
}
swipe(home,n=>slide(current+n,true));sync();
const stories=[
 ['H004','荣誉牌匾','中国商界（行业）十大杰出人物','2017 年，子牛获评中国商界（行业）十大杰出人物。牌匾上的姓名是董正杰。','查看荣誉牌匾','photo','H004'],
 ['P003','广东商界颁奖现场','广东省商界十大新锐人物','这是 2021 年度的商界荣誉。2022 广东中外商界迎春大会上，子牛登台领奖。','观看颁奖实录 · 01:06','film','4'],
 ['P032','聘书颁发合影','湖南都市职业学院就业创业导师','聘期三年　<time datetime="2026-10-20">2026 年 10 月 20 日</time> 至 <time datetime="2029-10-19">2029 年 10 月 19 日</time>','查看导师聘书','photo','H007'],
 ['D003','书籍实拍','《区块链数字金融》','王文海、董正杰合著，化学工业出版社出版。从银行、保险到供应链，书中讨论区块链技术在八类行业场景中的应用。','查看图书海报','photo','D002']
];
const pickStory=bindSet('.trailTabs button',i=>{
 const [pic,alt,title,desc,action,type,key]=stories[i];
 $('#story').innerHTML='<button data-photo="'+pic+'" class="storyImage '+(i===3?'book':'')+'"><img src="media/'+pic+'.webp" alt="'+alt+'" loading="lazy"><span>'+alt+'　↗</span></button><div class="storyText"><h3>'+title+'</h3><p>'+desc+'</p><button class="under" data-'+type+'="'+key+'">'+icon(type==='film'?'play':'picture')+action+'</button></div>';
 if(i===2){
  $('.storyText').insertAdjacentHTML('beforeend','<div class="mentorStrip"><button data-photo="mentor-stage"><img loading="lazy" src="media/mentor-stage.webp" alt=""><span>报告厅全景</span></button><button data-photo="mentor-talk"><img loading="lazy" src="media/mentor-talk.webp" alt=""><span>讲台现场</span></button><button data-photo="H007"><img loading="lazy" src="media/H007.webp" alt=""><span>导师聘书</span></button></div>');
 }
 if(!reduced.matches)$('#story .storyImage img')?.animate?.([{opacity:.77},{opacity:1}],{duration:270,easing:'ease-out'});
});
const thoughts=[
 ['我更关心第二次。','老师示范的时候，大家都能跟上。把案例撤掉，换成自己的一份材料，哪里还得喊老师？那一步值得再讲一遍。'],
 ['给 AI 出一道没有答案的题。','把价目表放进知识库，再问下周五能不能送到。它能说清还差库存、地址和物流确认，才算守住了这张表的边界。'],
 ['方案也要写给没来的人。','谈合作时，和你见面的人还要回去开会。给他一页纸，让财务看见成本，让负责人看见结果，也让执行的人知道明天先做什么。']
];
let thought=0;
const pickThought=bindSet('#thoughtTabs button',i=>{
 thought=i;
 $('#thoughtText').innerHTML='<h3>'+thoughts[i][0]+'</h3><p>'+thoughts[i][1]+'</p><div class="actions"><button class="under" data-poster="thought">'+icon('picture')+'生成观点海报</button><button class="under" data-copy="idea">'+icon('copy')+'复制观点</button></div>';
 motion($('#thoughtText'))
});
function card(f){
 const el=document.createElement('article');
 el.innerHTML='<button class="thumb" data-film="'+f.id+'" aria-label="播放'+f.title+'"><img loading="lazy" alt="" src="'+coverOf(f)+'"><span class="playIcon">'+icon('play')+'</span><time>'+f.time+'</time></button><div class="filmTools">'+f.kind+'<button data-copy="video" data-id="'+f.id+'" aria-label="复制'+f.title+'链接">'+icon('share')+'分享</button></div><h4>'+f.title+'</h4><p>'+f.desc+'</p>';
 if(previewOnly(f)){
   const b=el.querySelector('.filmTools button'),a=document.createElement('a');
   localMovieLink(a,f);b.replaceWith(a);
 }
 return el
}
const groupOf=f=>f.group||([4,5,6].includes(f.id)?'press':f.id===7?'speech':'class');
const moments=[['00:06',6,'企业的基因'],['00:14',14,'两次说到“良知”'],['00:21',21.1,'把学员的利益放在第一位']];
const cueButtons=()=>moments.map(([time,seconds,caption])=>'<button data-film="7" data-start="'+seconds+'"><span>'+icon('play')+time+'</span>'+caption+'</button>').join('');
$('#cueList').innerHTML=cueButtons();
const speechList=$('#speechLines');
const clockLabel=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
speechList.parentElement.querySelector('summary span').textContent=speechLines.length+' 条中文字幕';
speechList.parentElement.addEventListener('toggle',()=>{
 if(speechList.childElementCount||!speechList.parentElement.open)return;
 speechLines.forEach(([start,,words])=>{
  const b=document.createElement('button'),stamp=document.createElement('time');
  b.type='button';b.dataset.film='7';b.dataset.start=String(start);stamp.textContent=clockLabel(start);
  b.append(stamp,document.createTextNode(words));speechList.append(b);
 });
});
$('#shorts').innerHTML=films.filter(f=>[2,3].includes(f.id)).map(f=>
 '<button data-film="'+f.id+'" aria-label="观看'+f.title+'"><span class="preview"><img loading="lazy" src="'+coverOf(f)+'" alt="">'+icon('play')+'</span><span><small>'+f.kind+'　'+f.time+'</small><strong>'+f.title+'</strong></span>'+icon('arrow')+'</button>'
).join('');
$('#reports').replaceChildren(...films.filter(f=>groupOf(f)==='press').map(card));
const pickVideo=bindSet('.filters button',i=>{
 const group=['class','speech','press','all'][i];
 const current=libraryFilms.filter(f=>group==='all'||groupOf(f)===group);
 $('#library').classList.toggle('fourAcross',current.length%4===0);
 $('#library').replaceChildren(...current.map(card));if(!reduced.matches)for(const img of all('#library .thumb img'))img.animate?.([{opacity:.77},{opacity:1}],{duration:270,easing:'ease-out'});
});
let closeTimer,returnHash=null;
function halt(){
 clearTimeout(closeTimer);
 const video=viewer.querySelector('video');
 if(video){video.onwaiting=video.onplaying=video.oncanplay=video.onerror=video.ontimeupdate=null;video.pause();video.removeAttribute('src');video.load()}
 viewer.replaceChildren();
}
let sequence=0,albumIndex=-1,toastTimer;
const photoNames={profile:'子牛个人介绍',P037:'长沙 · 课堂交流',P038:'深圳 · 生态发展大会',P047:'小班 · 现场实操',P049:'广东交通 · AI 分享',P032:'湖南都市职业学院 · 聘书颁发合影','mentor-stage':'湖南都市职业学院 · 与 AI 同行','mentor-talk':'湖南都市职业学院 · 就业与创业分享',H007:'湖南都市职业学院 · 就业创业导师聘书',P003:'2021 年度广东商界颁奖现场',D003:'图书实拍',D002:'《区块链数字金融》',H004:'2017 年荣誉牌匾',wechat:'子牛微信',website:'官网二维码'};
const photoSets=[all('#stage .trainingPhotos [data-photo]').map(b=>b.dataset.photo),['P032','mentor-stage','mentor-talk','H007']];let photos=[];
const stageLabels=Object.fromEntries(all('#stage .trainingPhotos [data-photo]').map(b=>[b.dataset.photo,b.querySelector('span').textContent.trim()]));
for(const [id,title] of Object.entries(stageLabels))if(!photoNames[id])photoNames[id]=title;
const stagePicker=$('.station-filters');
const stageBlocks=all('.station-order');
let stageActive=photoSets[0];
function filterTraining(set){
 const tabs=all('.station-filters button');
 if(!tabs.some(b=>b.dataset.set===set))return;
 stagePicker.hidden=false;
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.set===set)));
 stageBlocks.forEach(section=>section.hidden=section.dataset.set!==set&&set!=='all');
 stageActive=set==='all'?photoSets[0]:all('.station-order:not([hidden]) [data-photo]').map(b=>b.dataset.photo);
 const text=tabs.find(b=>b.dataset.set===set).firstChild.textContent;
 $('.station-status').textContent='显示'+text+'，共 '+stageActive.length+' 张照片';
 $('.station-tip').hidden=!['archive','all'].includes(set);
}
stagePicker.addEventListener('click',event=>{
 const button=event.target.closest('button[data-set]');
 if(!button)return;
 filterTraining(button.dataset.set);
 if(location.hash==='#guangzhou'&&button.dataset.set!=='public'){
    history.replaceState(null,'',location.pathname+location.search+'#stage');
 }
});
filterTraining('all');
for(const link of all('a[href="#stage"]'))link.addEventListener('click',()=>filterTraining('all'));
function show(kind,html){
 sequence++;albumIndex=-1;halt();modal.className=kind;
 viewer.innerHTML=html;
 modal.setAttribute('aria-label',viewer.querySelector('h3')?.textContent||viewer.querySelector('img')?.alt||({movie:'视频播放',photo:'照片浏览',poster:'保存图片'}[kind]||'查看内容'));
 if(!modal.open)modal.showModal();
 viewer.scrollTop=0;viewer.scrollLeft=0;
}
modal.querySelector('.exit').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.onclose=()=>{
 if(modal.open)return;
 sequence++;halt();
 if(location.hash.startsWith('#watch-')){
  const fallback=location.hash==='#watch-7'?'#speech':location.hash==='#watch-0'?'#home':'#videos';
  history.replaceState(null,'',location.pathname+location.search+(returnHash??fallback));
  if(returnHash===null)$(fallback).scrollIntoView({block:'start',behavior:'instant'});
 }
 returnHash=null;
};
new MutationObserver(()=>sync()).observe(modal,{attributeFilter:['open'],attributes:true});
function notify(message){
 clearTimeout(toastTimer);
 if(modal.open){
  let toast=viewer.querySelector('.dialogToast');
  if(!toast){toast=document.createElement('div');toast.className='dialogToast';toast.setAttribute('role','status');viewer.append(toast)}
  toast.textContent=message;toastTimer=setTimeout(()=>toast.remove(),2800)
 }else{
  $('.toast').textContent=message;$('.toast').classList.add('open');toastTimer=setTimeout(()=>$('.toast').classList.remove('open'),2800)
 }
}
function photo(key,order){
 photos=order?.includes(key)?order:photoSets.find(group=>group.includes(key))||[];const i=photos.indexOf(key),caption=photos===photoSets[0]||photos===stageActive?stageLabels[key]:photoNames[key];
 const name='media/'+key+(['wechat','website'].includes(key)?'.png':'.webp');
 const prev=i>=0?'<button aria-label="上一张" data-step="-1">'+icon('arrow')+'</button>':'';
 const next=i>=0?'<button aria-label="下一张" data-step="1">'+icon('arrow')+'</button>':'';
 show('photo','<div class="photoFrame"><img class="master" alt="'+caption+'" src="'+name+'" tabindex="0" role="button" aria-label="放大'+caption+'" aria-pressed="false"></div><div class="album">'+prev+'<div class="photoDesc" aria-live="polite"><span>'+caption+'</span><small>'+(i>=0?'<b>'+(i+1)+' / '+photos.length+'</b>　':'')+'<button type="button" id="zoomPhoto">点击放大</button></small></div>'+next+'</div>');
 albumIndex=i;
 const img=$('.master'),frame=$('.photoFrame'),zoom=$('#zoomPhoto');
 function toggleZoom(){
  const on=img.classList.toggle('large');
  frame.classList.toggle('magnified',on);
  img.setAttribute('aria-pressed',String(on));img.setAttribute('aria-label',(on?'缩小':'放大')+caption);
  zoom.textContent=on?'还原图片':'点击放大';
  frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2;
 }
 img.onclick=zoom.onclick=toggleZoom;
 img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();toggleZoom()}};
}
function step(n){if(albumIndex>=0){
 const refocus=viewer.contains(document.activeElement);photo(photos[(albumIndex+n+photos.length)%photos.length],photos);
 if(refocus)viewer.querySelector('[data-step="'+n+'"]').focus({preventScroll:true})
}}
swipe(viewer,n=>{if(!viewer.querySelector('.large'))step(n)});
modal.addEventListener('keydown',e=>{if(albumIndex<0||viewer.querySelector('.large'))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
function movie(id,autoplay=true,from=0){
 const f=videoById(id);if(!f)return;
  if(f.id===7&&modal.open&&viewer.querySelector('video[data-speech]')){
  const v=viewer.querySelector('video');if(!v.error&&v.readyState>0){v.currentTime=from;v.play().catch(()=>{});return}
 }
 const copying=!previewOnly(f);
 show('movie','<video playsinline webkit-playsinline controls controlslist="noplaybackrate" preload="metadata" aria-label="'+f.title+'" poster="'+coverOf(f)+'"></video><div class="movieBar"><h3>'+f.title+'　'+f.time+'</h3>'+(copying?'<button class="textBtn" data-copy="video" data-id="'+id+'">'+icon('copy')+'复制链接</button>':'<a download="'+f.title+'.mp4" class="textBtn" href="'+fileOf(f)+'">'+(f.id===7?'保存无字幕版':'保存短片')+'</a>')+'</div><div class="status" role="status"></div>');
 if(!copying)localMovieLink(viewer.querySelector('.movieBar a'),f);
 const video=viewer.querySelector('video'),status=$('.status');
 if(f.id===7){
  video.setAttribute('data-speech','');viewer.insertAdjacentHTML('beforeend','<div class="movieCues">'+cueButtons()+'</div>');
  const cues=all('.movieCues button');
  video.ontimeupdate=()=>{const t=video.currentTime;cues.forEach((b,i)=>b.classList.toggle('at',t>=moments[i][1]&&t<(moments[i+1]?.[1]||Infinity)))};
 }
 const fail=()=>{clearTimeout(closeTimer);status.innerHTML='加载较慢或未能播放 <button data-film="'+id+'" data-start="'+from+'">重试</button><a target="_blank" rel="noopener" href="'+fileOf(f)+'">打开原片</a>'};
 function waiting(){clearTimeout(closeTimer);closeTimer=setTimeout(fail,7000)}
 video.onwaiting=waiting;video.onplaying=video.oncanplay=()=>{clearTimeout(closeTimer);status.innerHTML=''};
 video.onerror=fail;
 if(from>0)video.addEventListener('loadedmetadata',()=>{if(from<video.duration)video.currentTime=from},{once:true});
 video.src=fileOf(f);
 if(f.id===7){
  const captions=attachSpeechCaptions(video);
  if(captions){
   const cc=document.createElement('button');cc.type='button';cc.className='captionSwitch';
   const reflectCaptions=()=>{const on=captions.mode==='showing';cc.textContent=on?'字幕开':'字幕关';cc.setAttribute('aria-pressed',String(on));cc.setAttribute('aria-label',on?'关闭中文字幕':'开启中文字幕')};
   cc.onclick=()=>{captions.mode=captions.mode==='showing'?'disabled':'showing';reflectCaptions()};
   video.textTracks.addEventListener('change',reflectCaptions);reflectCaptions();
   viewer.querySelector('.movieBar h3').after(cc);
  }
 }
 if(autoplay){
  waiting();
  video.play().catch(()=>{if(video.error)fail();else{clearTimeout(closeTimer);status.textContent='请轻点播放器开始观看'}})
 }
 if(live&&!location.hash.startsWith('#watch-')){
  returnHash=location.hash;history.replaceState(null,'','#watch-'+f.id)
 }
}
async function copyText(value,success='复制成功'){
 let ok=false;
 try{await navigator.clipboard.writeText(value);ok=true}catch{}
 if(!ok){
  const ta=document.createElement('textarea');
  ta.value=value;ta.style='position:fixed;opacity:0;top:0;left:0;font-size:16px';
  (modal.open?viewer:document.body).append(ta);
  ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length);
  try{ok=document.execCommand('copy')}catch{}ta.remove()
 }
 if(ok){notify(success);return}
 show('small','<h3>长按复制</h3><textarea readonly class="manual" aria-label="复制内容"></textarea>');
 $('.manual').value=value;$('.manual').focus();$('.manual').select()
}
function copyItem(type,id){
 const out={
  phone:['13611401368','已复制联系号码'],site:[canonical,'已复制官网链接'],
  gallery:[canonical+'#stage','已复制培训现场相册链接'],guangzhou:[canonical+'#guangzhou','已复制广州市人事服务中心授课链接'],
  idea:[thoughts[thought][0]+'\n'+thoughts[thought][1]+'\n子牛的 AI 课堂 · 观点整理\n'+canonical+(live?'#ideas-'+(thought+1):''),'已复制观点与官网链接'],
 };
 if(type==='video'){const f=videoById(id);return copyText(videoURL(f),live?'已复制本片观看链接':'已复制现有官网的视频直链')}
 return copyText(...out[type])
}
function sharing(){
 const note=live?'手机和电脑共用一个网址。可分享整个官网，也可单独分享培训相册。':'本机预览仅在这台电脑上可见。分享链接和名片二维码指向公开官网。';
 const galleryLink=live?'<button data-copy="gallery">'+icon('picture')+'培训现场 · 30 张照片</button>':'';
 show('small','<h3>分享与名片</h3><p>'+note+'</p><div class="dialogActions"><button data-copy="site">'+icon('copy')+'复制官网网址</button>'+galleryLink+'<button data-poster="card">'+icon('picture')+'生成个人名片</button><button data-poster="thought">'+icon('picture')+'保存课堂观点海报</button><button data-photo="website">'+icon('share')+'查看官网二维码</button></div>');

}
let assetLoad;
function loadPosters(){
 if(!assetLoad)assetLoad=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='poster-images.js';s.onload=resolve;s.onerror=()=>{assetLoad=null;reject()};document.head.append(s)
 });
 return assetLoad
}
async function poster(kind){
 show('small','<p role="status">正在排版…</p>');
 const request=sequence;
 try{
 await loadPosters();
 const c=document.createElement('canvas');c.width=1080;c.height=1540;const g=c.getContext('2d');
 const img=async key=>{const el=new Image();el.src=window.posterAssets[key];await el.decode();return el};
 const [photo,qr]=await Promise.all([img(kind==='card'?'P043':['P037','P047','P038'][thought]),img('website')]);
 if(sequence!==request)return;
 function box(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 const cn='"Microsoft YaHei","PingFang SC",sans-serif',serif='"Songti SC","STZhongsong","SimSun",serif';
 function line(t,x,y,sz,ink,bold=false,font=cn){g.fillStyle=ink;g.font=(bold?'bold ':'')+sz+'px '+font;g.fillText(t,x,y)}
 function paragraph(t,top,sz,dy,bold=false,font=cn,ink='#102b45'){
  g.font=(bold?'bold ':'')+sz+'px '+font;
  let buf='';
  for(const ch of t){
   if(g.measureText(buf+ch).width>903 && !'，。、？！；”'.includes(ch)){line(buf,80,top,sz,ink,bold,font);buf='';top+=dy}
   buf+=ch
  }
  if(buf)line(buf,80,top,sz,ink,bold,font);
  return top
 }
 const navy='#071e35',sand='#f2d399';
 box('#faf7f0',0,0,1080,1540);
 const ph=kind==='card'?742:502;
 const sw=photo.naturalWidth,sh=photo.naturalHeight;
 const h=Math.min(sh,sw*ph/1080),w=h*1080/ph;
 g.drawImage(photo,(sw-w)*.5,(sh-h)*.25,w,h,0,0,1080,ph);
 const tint=g.createLinearGradient(0,ph*.39,0,ph);
 tint.addColorStop(0,'rgba(5,20,36,0)');tint.addColorStop(1,navy);box(tint,0,0,1080,ph);
 line('子牛',76,ph-59,83,'#fff',true,serif);line('ZI  NIU',285,ph-58,35,sand,false,'Georgia');
 line(kind==='card'?'AI 实战导师　/　企业经营者':'子牛说　/　课堂观点整理',614,ph-59,32,sand);
 box('#bd985b',80,ph+62,77,5);
 if(kind==='card'){
  line('让 AI 时代，属于每一个普通人',80,ph+171,60,navy,true,serif);
  line('子牛（董正杰）',80,ph+277,44,navy,true);
  line('深耕教育 15 年，曾任多家大型企业 CEO',80,ph+355,37,'#344757');
  line('《区块链数字金融》合著者',62,ph+414,37,'#344757');
 }else{
  const y=paragraph(thoughts[thought][0],ph+183,68,95,true,serif);
  paragraph(thoughts[thought][1],y+105,40,64)
 }
 box(navy,0,1230,1080,310);
 line(kind==='card'?'演讲邀请　/　企业培训　/　商务合作':'扫码认识子牛',80,1344,34,sand);
 line(kind==='card'?'136 1140 1368':'让 AI 时代，属于每一个普通人',80,1440,kind==='card'?61:38,'#fff',false,kind==='card'?'Georgia':serif);
 g.imageSmoothingEnabled=false;g.drawImage(qr,780,1273,224,224);
 const png=c.toDataURL('image/png');
 const title={card:'子牛个人名片',thought:'子牛课堂观点'}[kind];
 show('poster','<img alt="'+title+'"><div class="posterControls"><a download="'+title+'.png">保存图片</a><button data-copy="site">复制官网链接</button></div><p>手机可长按图片保存，扫码进入官网。</p>');
 viewer.querySelector('img').src=png;viewer.querySelector('a').href=png;
 }catch{
  if(sequence===request)show('small','<p>图片暂时未能生成，请重试。</p><div class="dialogActions"><button data-poster="'+kind+'">重新生成</button><button data-copy="site">复制官网链接</button></div>')
 }
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu')&&$('#navigation').classList.contains('open'))menu(false);
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.film!==undefined)movie(d.film,true,Number(d.start)||0);
 if(d.photo){
  const strip=el.closest('.zn-album');
  const order=strip?Array.from(strip.querySelectorAll('[data-memory]'),b=>b.dataset.memory):
    el.closest('.trainingPhotos')?stageActive:el.closest('#story')&&photoSets[1].includes(d.photo)?photoSets[1]:null;
  photo(d.photo,order);
 }
 if(d.copy)copyItem(d.copy,d.id);
 if(d.step)step(+d.step);
 if(d.poster)poster(d.poster);
 if(d.share!==undefined)sharing();
 
});
function route(){
 const hash=location.hash;
 if(modal.open&&['#home','#about','#speech','#stage','#honor','#ideas','#videos','#contact'].includes(hash)){
  requestAnimationFrame(()=>{if(location.hash===hash&&!modal.open)$(hash)?.scrollIntoView({block:'start',behavior:'instant'})});
 }
 const match=hash.match(/^#watch-([0-9]+)$/);
 if(match&&videoById(match[1])){movie(match[1],false);return}
 if(modal.open)modal.close();
 if(hash==='#stage')filterTraining('all');
 if(hash==='#guangzhou'){
    filterTraining('public');
    requestAnimationFrame(()=>{if(location.hash===hash&&!modal.open)$('#guangzhou').scrollIntoView({block:'start',behavior:'instant'})});
 }
 if(hash==='#book'){pickStory(3);jump($('.trail'))}
 if(/^#ideas-[123]$/.test(hash)){pickThought(+hash.slice(-1)-1);jump($('#ideas'))}
 if(hash==='#deal')jump($('#speech'));
 if(hash==='#mentor'){if(!$('#story [data-photo=P032]'))pickStory(2);jump($('.trail'))}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href="#mentor"],a[href="#book"]');
 if(a&&location.hash===a.hash){e.preventDefault();route()}
});
addEventListener('hashchange',route);
if('IntersectionObserver'in window&&!reduced.matches){
 const reveal=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){reveal.unobserve(e.target);if(e.boundingClientRect.top>innerHeight*.6)e.target.classList.add('arrive')}})
 });
 all('[data-rise]').forEach(el=>reveal.observe(el))
}
document.addEventListener('DOMContentLoaded',()=>{track();route()},{once:true});
if(!['#book','#mentor'].includes(location.hash))pickStory(2);
if(!live){
 $('.codes [data-copy="site"]').textContent='原官网 · 复制';
 $('.codes [data-photo="website"] img').alt='放大原公开站二维码';
}

// The four portraits in the biography also open in the photo viewer.
function addMoments(){
 const portraits=[
  ['P037','桌边','长沙 · 课堂交流','长沙课堂，子牛来到学员桌边。','54% 50%'],
  ['P055','讲台','闭门分享 · 现场讲解','子牛面向听众，手持翻页笔讲解，屏幕为活动当时的介绍。','86% 54%'],
  ['P065','实操','长沙 · 电脑实操','子牛坐在电脑前使用鼠标，桌上放着麦克风。','32% 45%'],
  ['P054','肖像','书桌前 · 子牛','深色立领的正式肖像，子牛正对镜头坐在书桌前。','50% 41%']
 ];
 const parent=document.querySelector('#about .portrait');
 if(!parent||!parent.querySelector('.pic')||parent.querySelector('.zn-portraits'))return;
 for(const [id,,title] of portraits)if(!photoNames[id])photoNames[id]=title;
 photoSets.push(portraits.map(p=>p[0]));
 const group=document.createElement('div');group.className='zn-portraits';group.setAttribute('aria-label','选择子牛的现场照片和个人肖像');group.setAttribute('role','group');
 const stage=parent.querySelector('.pic'),caption=parent.querySelector('figcaption');
 group.innerHTML=portraits.map(([id,short,label,alt,pos],i)=>'<button type="button" data-memory="'+id+'" aria-pressed="'+(i===0)+'" aria-label="查看'+label+'"><img loading="lazy" alt="" src="media/'+id+'.webp" style="object-position:'+pos+'"><span>'+short+'</span></button>').join('');
 parent.classList.add('zn-album');parent.append(group);caption.setAttribute('aria-live','polite');
 let current=0;
 function change(n){
  const [id,short,label,alt,position]=portraits[n];
  const img=stage.querySelector('img');current=n;img.alt=alt;img.style.objectPosition=position;img.src='media/'+id+'.webp';
  stage.dataset.photo=id;stage.classList.toggle('zn-fullphoto',id==='P054');stage.setAttribute('aria-label','放大'+label);
  caption.innerHTML='<span>'+label+'</span><small>'+(id==='P055'?'屏幕内容为历史影像':'点击图片放大')+'</small>';
  for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.dataset.memory===id))
 }
 group.addEventListener('click',e=>{const btn=e.target.closest('[data-memory]');if(btn)change(portraits.findIndex(r=>r[0]===btn.dataset.memory))});
 group.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft'].includes(e.key))return;e.preventDefault();change((current+(e.key==='ArrowRight'?1:-1)+portraits.length)%portraits.length);group.children[current].focus()});
 change(0)
}
addMoments();

// Keep a section heading in place on rotation only when the visitor is still at that heading.
function preserveSection(){
 let width=innerWidth, aligned=null, frame=0;
 function measure(){
  if(innerWidth!==width||modal.open)return;
  const target=document.getElementById(location.hash.slice(1));
  if(!target||!target.matches('main section, #guangzhou, #mentor, #contact')){aligned=null;return}
  const inset=$('body>header').getBoundingClientRect().bottom+(parseFloat(getComputedStyle(target).scrollMarginTop)||0);
  aligned=Math.abs(target.getBoundingClientRect().top-inset)<4?target:null;
 }
 addEventListener('resize',()=>{
  if(innerWidth===width)return;
  width=innerWidth;
  const target=aligned;
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   if(target&&!modal.open&&location.hash==='#'+target.id)target.scrollIntoView({block:'start',behavior:'instant'});
   measure()
  })
 },{passive:true});
 for(const ev of ['scroll','hashchange','pageshow'])addEventListener(ev,measure,{passive:true});
 for(const ev of ['pointerdown','wheel','keydown'])addEventListener(ev,()=>{cancelAnimationFrame(frame)},{passive:true,capture:true});
 measure()
}
preserveSection();
