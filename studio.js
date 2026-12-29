'use strict';
let example=course.room(350,false), delivery=course.price('one');
const wall=$('#wall'),curtain=$('#curtain');
const fontUI='"PingFang SC","Microsoft YaHei",sans-serif';
const fmt=course.money;
const ink='#0c2842', gold='#eac688',paper='#fffcf6';
function drawPlan(ctx,model,x,y,width,unit){
  ctx.save();ctx.translate(x,y);ctx.scale(width/900,width/900);
  const put=(t,x,y,color,size,align='left',weight='normal')=>{
    ctx.font=weight+' '+size+'px '+fontUI;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(t,x,y);
  };
  const rect=(x,y,w,h,r,fill,line,sw=1.5)=>{
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
    ctx.fillStyle=fill;ctx.fill();
    if(line){ctx.strokeStyle=line;ctx.lineWidth=sw;ctx.stroke()}
  };
  const rule=(x1,y1,x2,y2,c,w=2)=>{
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
  };
  model.choices.forEach(({length,gap,diff,ok},idx)=>{
    const top=idx*180,ratio=892/model.wall,left=4+model.reserve*ratio,right=left+length*ratio,dist=gap*ratio;
    const tone=ok?'#116652':'#a33b26';
    put((length/100).toFixed(1)+' 米款',4,top+36,ink,width===1440?40:34,'left','bold');
    put('过道 '+gap+' '+unit+'   '+(diff===0?'刚好':ok?'多 '+diff:'少 '+(-diff)),896,top+36,tone,width===1440?39:33,'right','bold');
    const topY=top+55;
    rect(4,topY,892,98,0,'#ede7da');
    if(model.reserve){
      for(let i=6;i<left;i+=10){rule(i,topY,i,topY+98,'#b79a70',4)}
    }
    rect(right,topY,dist,98,0,ok?'#d3e6dd':'#f1d9ca');
    ctx.save();ctx.beginPath();ctx.rect(right,topY,dist,98);ctx.clip();
    for(let i=right-96;i<896;i+=19){rule(i,topY+98,i+98,topY,ok?'#8fbeb255':'#d6957955',2)}
    ctx.restore();
    rule(4,topY-3,896,topY-3,'#17344d',4);
    rule(4,topY-3,4,topY+99,'#17344d',4);rule(896,topY-3,896,topY+99,'#17344d',4);
    const midY=topY+50;
    if(dist>42){
      const a=right+12,b=884,d=Math.min(13,(b-a)*.26);
      rule(a,midY,b,midY,tone,3);
      for(const [start,sign] of [[a,1],[b,-1]])for(const dir of [-1,1]) rule(start,midY,start+sign*d,midY+dir*d*.73,tone,3);
    }
    const seatW=right-left;
    const fade=ctx.createLinearGradient(0,topY,0,topY+99);
    fade.addColorStop(0,'#466987');fade.addColorStop(1,'#163a58');
    rect(left+1,topY+4,seatW-2,94,10,'#0a273e');
    const seats=3,seat=(seatW-50)/seats;
    for(let i=0;i<seats;i++){
      const sx=left+25+i*seat;
      rect(sx+2,topY+9,seat-4,82,7,fade,'#7994a8');
      rect(sx+4,topY+8,seat-8,22,6,'#51718c','#92aab9');
      rule(sx+10,topY+82,sx+seat-10,topY+82,'#8298a955');
    }
    for(const px of [left+5,right-23])rect(px,topY+9,18,82,6,'#385d79','#718fa4');
    for(const [px,r] of [[left+62,-.22],[right-62,.22]]){
      ctx.save();ctx.translate(px,topY+52);ctx.rotate(r);
      rect(-24,-19,48,38,6,'#d4b789','#fae7c7');rect(-18,-13,36,26,3,'#dbc098','#c39a5d');ctx.restore()
    }
  });
  ctx.restore();
}
const layout=document.createElement('canvas');
layout.width=1440;layout.height=550;
layout.setAttribute('role','img');$('#roomRows').append(layout);
const textTo=(query,s)=>{$(query).textContent=s};
function paintRoom(){
  example=course.room(Number(wall.value),curtain.checked);
  wall.style.setProperty('--meter',(example.wall-310)/1.2+'%');
  wall.setAttribute('aria-valuetext',example.wall+' 厘米');
  textTo('#wallLabel',example.wall+' cm');
  const g=layout.getContext('2d');
  g.clearRect(0,0,layout.width,layout.height);
  drawPlan(g,example,0,0,1440,'厘米');
  const [a,b]=example.choices;
  layout.setAttribute('aria-label','2.8 米款过道 '+a.gap+' 厘米，2.4 米款过道 '+b.gap+' 厘米。目标 90 厘米。');
  textTo('#planVerdict',example.title);textTo('#planReason',example.reason);
  textTo('#evidenceLine','先让 AI 算出沙发长度上限。'+example.formula+'。再让它为每个数字找镜头，卷尺交代墙长，胶带标出两条边线。');
  $('#shotList').innerHTML=example.script.map(([time,label,action,voice])=>'<article><time>'+time+' 秒</time><h3>'+label+'</h3><p>'+action+'</p><q>'+voice+'</q></article>').join('');
  wall.dispatchEvent(new Event('roompaint'));
}
wall.addEventListener('input',paintRoom);curtain.onchange=paintRoom;
const choosePanel=bindSet('.deskNav button',i=>{
  ['#storyboard','#pipeline','#adapt'].forEach((id,n)=>{$(id).hidden=n!==i});
  motion($(['#storyboard','#pipeline','#adapt'][i]));
});
$('#seeScript').onclick=()=>previewShots(example);
function previewShots(model){
  const starts=[0,4,13,23], ends=[4,13,23,30];
  const nav=model.script.map(([time,label],i)=>'<button data-shot="'+i+'"><time>'+time+' 秒</time>'+label+'</button>').join('');
  show('roughcut','<div class="roughHeading"><strong>子牛的 AI 课堂</strong><span>分镜预演 · 无声</span></div>'+
    '<canvas width="1080" height="550" role="img"></canvas><div class="roughCopy"><div class="camera"></div><p></p></div>'+
    '<div class="scrub"><button class="run"></button><input type="range" min="0" max="30" step=".1" aria-label="分镜播放进度"><output>00 / 30</output></div>'+
    '<div class="shotNav">'+nav+'</div><div class="roughFoot"><button class="under" id="printBrief">复制拍摄单 '+icon('copy')+'</button><button class="gold" id="backToDesk">看完整分镜 '+icon('arrow')+'</button></div>');
  const canvas=$('.roughcut canvas'),g=canvas.getContext('2d');
  const seek=$('.scrub input'),run=$('.scrub .run'),clock=$('.scrub output'),tabs=all('.shotNav button');
  const text=(value,x,y,size,align='left',color=ink,bold=true)=>{
    g.fillStyle=color;g.textAlign=align;g.font=(bold?'bold ':'')+size+'px '+fontUI;g.fillText(value,x,y,970);
  };
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const cell=(cm)=>cm*970/model.wall,ratio=value=>Math.min(1,Math.max(0,value));
  const ease=x=>x*x*(3-2*x);
  let time=0,playing=!reduced.matches,frame=0,last=performance.now(),prev=-1,settledShot=-1;
  function draw(){
    const i=time>=30?3:ends.findIndex(t=>time<t),local=time-starts[i];
    const [stamp,label,action,voice]=model.script[i];
    if(i!==prev){
      select(tabs,i);prev=i;
      textTo('.roughCopy .camera','镜头 '+(i+1)+'　'+action);
      textTo('.roughCopy p','“'+voice+'”');
      canvas.setAttribute('aria-label',label+'。'+voice);
      motion($('.roughCopy'));
    }
    seek.value=String(time);seek.setAttribute('aria-valuetext','第 '+Math.floor(time)+' 秒，共 30 秒');
    clock.textContent=String(Math.floor(time)).padStart(2,'0')+' / 30';
    rect(0,0,1080,550,paper);
    const [a,b]=model.choices;
    if(i===3){
      text(model.title,54,82,51);
      drawPlan(g,model,54,130,972,'厘米');
      return;
    }
    // Direct selection, frame scrubbing and reduced motion all show the completed measurement.
    const settled=!playing||reduced.matches||i===settledShot;
    const phase=i===2?(settled?1:ease(ratio(local/1.9))):0;
    const length=Math.round(a.length-40*phase),gap=model.available-length,extra=gap-model.need;
    const tint=extra>=0?'#116652':'#a33b26';
    const headline=i===0?'沙发放得下，爸妈从哪儿走？':i===1?'先贴一条 280 厘米的线':'胶带往回移 40 厘米';
    text(headline,54,87,57);
    const wall='墙长 '+model.wall+' 厘米'+(model.reserve?'　｜　窗帘占 25 厘米':'');
    text(wall,54,151,36,'left','#486074',false);
    const pct=settled||i!==1?1:ease(ratio(local/1.45));
    const x=55+cell(model.reserve),end=x+cell(length),target=1025-cell(model.need);
    rect(55,198,970,120,'#efe9de');
    rect(x,198,cell(length)*pct,120,'#143451');
    if(model.reserve)for(let k=61;k<x-4;k+=12)rect(k,198,5,120,'#c5ae8a');
    rect(end,198,1025-end,120,extra>=0?'#cde9db':'#f2d4c8');
    if(pct>.82)text(length+' 厘米',x+cell(length)*.5,274,44,'center','#f7fbff');
    rect(end-3,187,6,147,tint);
    rect(55,333,970,3,'#987b48');
    for(let value=0;value<=model.wall;value+=5)rect(54+cell(value),334,2,value%50===0?31:value%10===0?19:11,'#987b48');
    for(let y=171;y<365;y+=15)rect(target,y,4,8,'#b78b38');
    rect(target,366,1025-target,4,'#b78b38');
    text('目标 90',target+(1025-target)/2,420,35,'center','#805924');
    if(i===0){
      text('右侧过道，够不够？',55,500,53);
      const pulse=settled?1:(.5+.5*Math.sin(local*3));
      rect(target,368,(1025-target)*pulse,5,'#87531a');
    }else{
      text('过道 '+gap+' 厘米',55,500,52,'left',tint);
      text(extra===0?'刚好':(extra>0?'多出 ':'还差 ')+Math.abs(extra)+' 厘米',1025,500,47,'right',tint);
    }
  }
  function controls(){
    run.innerHTML=icon(playing?'pause':'play');
    run.setAttribute('aria-label',playing?'暂停分镜':time>=30?'重播分镜':'播放分镜');
  }
  function playFrame(now){
    if(!canvas.isConnected||!modal.open||!playing)return;
    if(document.hidden){pause();return}
    if(now-last>=40){
      time=Math.min(30,time+Math.max(0,now-last)/1000);last=now;draw();
      if(time>=30){pause();return}
    }
    frame=requestAnimationFrame(playFrame);
  }
  function pause(){playing=false;settledShot=time>=30?3:ends.findIndex(t=>time<t);cancelAnimationFrame(frame);controls();draw()}
  function resume(){
    if(time>=30){time=0;settledShot=-1}
    playing=true;last=performance.now();controls();draw();
    cancelAnimationFrame(frame);frame=requestAnimationFrame(playFrame);
  }
  run.onclick=()=>playing?pause():resume();
  tabs.forEach((btn,i)=>btn.onclick=()=>{time=starts[i];settledShot=i;if(playing)resume();else{controls();draw()}});
  seek.oninput=()=>{time=Number(seek.value);pause()};
  $('#printBrief').onclick=()=>copyText(model.scriptText,'拍摄单已复制');
  $('#backToDesk').onclick=()=>{modal.close();choosePanel(0);jump($('#desk'))};
  const visibility=()=>{if(document.hidden&&canvas.isConnected)pause()};
  document.addEventListener('visibilitychange',visibility);
  modal.addEventListener('close',()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility)},{once:true});
  if(playing)resume();else{controls();draw()}
}
function paintBill(index){
  delivery=course.price(['one','two','unknown'][index]);
  const {baseline,next,delta,message}=delivery;
  const row=(label,value)=>'<div class="moneyRow"><span>'+label+'</span><b>'+value+'</b></div>';
  const amount=n=>'¥'+fmt(n);
  const result=next?(delta<0?'省 ':'多花 ')+fmt(Math.abs(delta))+' 元':'待确认';
  const expression=next?next.lines.map(r=>r.qty+' × '+r.unit).join(' ＋ '):'先分地址';
  const comment=index===0?'再切到“分送两处”，看看这 832 元还在不在。':index===1?'同一份需求，送货方式让两种方案相差 1,000 元。':'同址货款 15,800 元，拆成两处则为 16,800 元。';
  $('#bill').innerHTML=row('99 盒　99 × 168',amount(baseline.total))+row('100 盒　'+expression,next?amount(next.total):'待核')+
    '<div class="decision '+(['save','over','wait'][index])+'"><span>相比原单</span><strong>'+result+'</strong></div><p>'+message+comment+'</p>';
  motion($('#bill .decision'))
}
const chooseShip=bindSet('.shipChoices button',paintBill);
$('#exam').innerHTML=course.tests.map(([q,a,s])=>'<li><span>'+q+'</span><p hidden>'+a+' <small>见资料 '+s+'</small></p></li>').join('');
$('#answers').onclick=e=>{
  const control=e.currentTarget,reveal=control.getAttribute('aria-pressed')!=='true';
  control.setAttribute('aria-pressed',String(reveal));control.textContent=reveal?'收起参考答案':'显示参考答案';
  all('#exam p').forEach(p=>p.hidden=!reveal);
};
$('#openAudit').onclick=()=>{$('#audit').open=true;jump($('#audit'))};
$('#exportTests').onclick=()=>{
  const csv=new Blob(['\uFEFF',course.csv()],{type:'text/csv;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(csv);link.download='子牛的AI课堂-报价知识库验收表.csv';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
all('[data-take]').forEach(b=>b.onclick=()=>{
  const items={script:example.scriptText,prompt:example.prompt,checklist:delivery.instruction,exam:course.exam};
  copyText(items[b.dataset.take],'已复制，可带到自己的工作中试用')
});
$('#ownBrief').addEventListener('submit',e=>{
  e.preventDefault();
  const fields=Array.from(e.currentTarget.querySelectorAll('input'));
  const missing=fields.find(el=>!el.value.trim());if(missing){missing.focus();return}
  const text=course.brief(...fields.map(el=>el.value.trim()));
  show('small own','<h3>我的拍摄任务书</h3><p>可以直接改字，也可以复制到常用的 AI 工具，再附上脱敏材料。先核实证据，再决定拍哪条。</p><textarea class="brief" aria-label="可编辑的拍摄任务书"></textarea><div class="lessonActions"><button class="gold" id="takeBrief">复制任务书</button><button class="under" id="saveBrief">保存文本</button><button class="under" id="editBrief">返回修改</button></div>');
  $('.brief').value=text;
  $('#saveBrief').onclick=()=>downloadWorkshopText('子牛课堂-我的拍摄任务书.txt',$('.brief').value);
  $('#takeBrief').onclick=()=>copyText($('.brief').value,'任务书已复制');$('#editBrief').onclick=()=>modal.close()
});
async function shareRoomChart(){
  const model=example;
  show('small','<p role="status">正在绘制对比图…</p>');const token=sequence;
  try{
    const qr=new Image();qr.src='media/website.png';
    if(location.protocol==='file:'){await loadPosters();qr.src=window.posterAssets.website}
    await qr.decode();if(token!==sequence)return;
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1450;
    const c=canvas.getContext('2d');
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const line=(s,x,y,size,color=ink,bold=false)=>{c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px '+fontUI;c.fillText(s,x,y,950)};
    box(0,0,1080,1450,paper);box(0,0,1080,235,ink);
    line('子牛的 AI 课堂    /    家居选购演示',70,78,32,gold);
    line('沙发放得下，爸妈从哪儿走？',66,177,63,'white',true);
    line('墙长 '+model.wall+' 厘米　｜　左侧占位 '+model.reserve+' 厘米　｜　目标过道 90 厘米',68,320,31);
    drawPlan(c,model,65,383,950,'厘米');
    box(68,807,942,2,'#d2c2a7');
    line(model.title,68,895,48,ink,true);
    line('沙发长度上限　'+model.formula,68,967,36,'#815922');
    line('沿墙测量，先扣掉窗帘等占位。用胶带贴出两款的边线，',68,1053,32);
    line('让常走这条过道的人走一遍。入户、开门和转角另量。',68,1108,32);
    box(0,1172,1080,278,ink);
    line('子牛　ZI NIU',68,1281,48,'white',true);
    line('扫码认识子牛　/　AI 课堂示例',68,1370,32,gold);
    c.imageSmoothingEnabled=false;c.drawImage(qr,792,1204,216,216);
    const png=canvas.toDataURL('image/png');
    show('poster','<img alt="两种沙发的过道尺寸对比"><div class="posterControls"><a download="子牛课堂-客厅对比图.png">保存图片</a><button data-copy="site">复制官网链接</button></div><p>手机可长按保存，转给一起选家具的人。</p>');
    viewer.querySelector('img').src=png;viewer.querySelector('a').href=png;
  }catch(error){if(token===sequence)show('small','<p>图片暂时未能生成。</p><div class="dialogActions"><button data-poster="lesson">重新绘制</button></div>')}
}
function resetLessonLayout(){paintRoom();chooseShip(0)}
paintRoom();
