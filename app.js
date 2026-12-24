const $=s=>document.querySelector(s), dialog=$('dialog'), viewer=$('#viewer');
const scenes=[['P043','长沙 · AI 实战训练营'],['P038','深圳 · 生态发展大会'],['P047','小型课堂 · AI 分享']];
const home=$('#home'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const shots=[$('.heroimg')],pause=$('#pause'),bar=$('.clockline div');
let at=0, paused=reduced.matches || !!navigator.connection?.saveData, visible=true, serial=0;
shots[0].classList.add('active');
function getShot(i){
 if(!shots[i]){
  const img=new Image();
  img.alt=scenes[i][1];img.className='heroimg';img.src='media/'+scenes[i][0]+'.webp';
  $('.shine').before(img);shots[i]=img;
 }
 return shots[i]
}
const duration=8200;
let timer,start,remaining=duration;
function syncClock(reset=false){
 if(timer){clearTimeout(timer);remaining=Math.max(0,remaining-performance.now()+start);timer=null}
 if(reset){remaining=duration;bar.style.transition='none';bar.style.transform='scaleX(0)';void bar.offsetWidth}
 const stop=paused||!visible||document.hidden||dialog.open;
 pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'播放轮播':'暂停轮播');
 home.classList.toggle('still',stop);
 bar.style.transition='none';bar.style.transform='scaleX('+(1-remaining/duration)+')';
 if(stop)return;
 void bar.offsetWidth;
 bar.style.transition='transform '+remaining+'ms linear';bar.style.transform='scaleX(1)';
 start=performance.now();timer=setTimeout(()=>{timer=null;slide(1)},remaining);
}
async function slide(step,manual=false){
 const request=++serial,index=(at+step+scenes.length)%scenes.length,img=getShot(index);
 if(manual)paused=true;
 syncClock(true);
 if(!img.complete)await new Promise(done=>{img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true})});if(!img.naturalWidth)return;
 if(request!==serial)return;
 shots[at].classList.remove('active');img.classList.add('active');at=index;
 $('#location').textContent=scenes[at][1];$('#count').textContent='0'+(at+1);
 if(!reduced.matches)$('#location').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:500});
 syncClock(true);
}
$('#next').onclick=()=>slide(1,true);$('#prev').onclick=()=>slide(-1,true);
pause.onclick=()=>{paused=!paused;syncClock()};
reduced.addEventListener?.('change',()=>{paused=reduced.matches;syncClock()});
document.addEventListener('visibilitychange',()=>syncClock());
new MutationObserver(()=>syncClock()).observe(dialog,{attributes:true,attributeFilter:['open']});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;syncClock()}).observe(home);
let touch;
home.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
home.addEventListener('touchend',e=>{
 if(!touch)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.7)slide(dx<0?1:-1,true);
 touch=null
},{passive:true});
syncClock();
for(const f of films){
 const item=document.createElement('article');
 item.innerHTML='<button class="poster" data-film="'+f.id+'"><img loading="lazy" src="media/cover'+f.id+'.webp" alt="播放'+f.title+'"><i></i><small>'+f.time+'</small></button><h3></h3><p></p>';
 item.querySelector('h3').textContent=f.title;item.querySelector('p').textContent=f.desc;
 item.dataset.group=[4,5,6].includes(f.id)?'2':'1';
 if(item.dataset.group==='2'){
 item.classList.add('record');
 const badge=document.createElement('span');badge.textContent=f.kind;item.querySelector('button').append(badge);
 $('#reports').append(item.cloneNode(true));
 }
 $('#library').append(item);
 if([2,3].includes(f.id)){
 const btn=document.createElement('button');btn.dataset.film=f.id;
 btn.innerHTML='<i></i>'+f.title+'<small>'+f.time+'</small>';$('#shorts').append(btn);
 }
}
function menu(open){$('#nav').classList.toggle('show',open);$('#menu').setAttribute('aria-expanded',open);$('#menu').textContent=open?'×':'☰';$('#menu').setAttribute('aria-label',open?'收起导航':'展开导航')}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('show'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu'))menu(false);
 const btn=e.target.closest('[data-film],[data-photo]');
 if(!btn)return;
 const {film,photo}=btn.dataset;
 const media=document.createElement(film?'video':'img');
 if(film){
 media.controls=true;media.playsInline=true;media.poster='media/cover'+film+'.webp';
 media.src='media/film'+film+'.mp4';media.setAttribute('aria-label',films.find(f=>f.id==film).title);
 }else{
 media.src='media/'+photo+(photo==='wechat'?'.png':'.webp');
 media.alt=btn.querySelector('img')?.alt||(photo==='profile'?'子牛个人介绍':'著作海报');
 }
 viewer.replaceChildren(media);dialog.classList.toggle('profile',photo==='profile');dialog.showModal();
 if(photo==='profile'){media.title='点击切换原图大小';media.onclick=()=>media.classList.toggle('large');viewer.scrollTo(0,0)}
 if(film)media.play().catch(()=>{});
});
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{const v=viewer.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}viewer.replaceChildren()};
const anchors=[...document.querySelectorAll('nav a')];
function mark(){let current=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<150).pop();anchors.forEach(a=>a.classList.toggle('on',a===current&&$('#contact').getBoundingClientRect().top>innerHeight*.56))}
addEventListener('scroll',mark,{passive:true});mark();

const tabs=[...document.querySelectorAll('.tabs button')];
tabs.forEach((tab,index)=>tab.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===tab));
 document.querySelectorAll('#library article').forEach(card=>card.hidden=index>0&&card.dataset.group!==String(index));
});
const progress=$('.reading');
function drawProgress(){
 const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/max))+')';
}
addEventListener('scroll',drawProgress,{passive:true});addEventListener('resize',drawProgress);drawProgress();
const enter=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  enter.unobserve(e.target);
  if(reduced.matches||!e.target.animate||e.boundingClientRect.top<innerHeight*.78)continue;
  e.target.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],
  {duration:740,delay:Math.min(3,[...e.target.parentNode.children].indexOf(e.target))*65,fill:'backwards',easing:'cubic-bezier(.17,.74,.22,1)'});
 }
},{rootMargin:'0px 0px -3% 0px'});
document.querySelectorAll('#about>*,.gallery button,.award,.three article,#book>*,.contact, .block h2').forEach(el=>enter.observe(el));
const album=[...document.querySelectorAll('.gallery button')];
const controls=document.createElement('div');controls.className='album';
controls.innerHTML='<button aria-label="上张现场照">←</button><span></span><button aria-label="下张现场照">→</button>';
dialog.append(controls);
let photoIndex=-1;
function showPhoto(n){
 photoIndex=(n+album.length)%album.length;
 const img=album[photoIndex].querySelector('img').cloneNode();
 img.loading='eager';viewer.replaceChildren(img);
 controls.querySelector('span').textContent=img.alt+'　 '+(photoIndex+1)+' / '+album.length;
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-photo],[data-film]');
 if(!trigger)return;
 photoIndex=album.indexOf(trigger);controls.hidden=photoIndex<0;
 if(photoIndex>=0)showPhoto(photoIndex);
});
controls.firstChild.onclick=()=>showPhoto(photoIndex-1);
controls.lastChild.onclick=()=>showPhoto(photoIndex+1);
dialog.addEventListener('keydown',e=>{
 if(photoIndex<0)return;
 if(e.key==='ArrowLeft')showPhoto(photoIndex-1);
 if(e.key==='ArrowRight')showPhoto(photoIndex+1);
});


