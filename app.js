const $=s=>document.querySelector(s), dialog=$('dialog'), viewer=$('#viewer');
const scenes=[['P043','长沙 · AI 实战训练营'],['P038','深圳 · 生态发展大会'],['P047','小型课堂 · AI 分享']];
let at=0;
function slide(step){
 at=(at+step+scenes.length)%scenes.length;
 const [photo,title]=scenes[at];
 $('.heroimg').src='media/'+photo+'.webp';$('.heroimg').alt=title;
 $('#location').textContent=title;$('#count').textContent='0'+(at+1);
}
$('#next').onclick=()=>slide(1);$('#prev').onclick=()=>slide(-1);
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
