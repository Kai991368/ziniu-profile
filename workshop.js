'use strict';
// All exercises use the same local measurements, quotation rules and transcript as the site.
function downloadWorkshopText(name,text) {
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob(['\uFEFF',text.replace(/\r?\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}));
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
(()=>{
  const adjust=(slider,delta)=>{
    if(delta>0)slider.stepUp();else slider.stepDown();
    slider.dispatchEvent(new Event('input',{bubbles:true}));
  };
  const setEdges=(slider,buttons)=>{
    buttons[0].disabled=slider.valueAsNumber<=Number(slider.min);
    buttons[1].disabled=slider.valueAsNumber>=Number(slider.max);
  };
  const plusMinus=all('[data-adjust]'),start=$('#fitStart'),task=$('#fitTask'),next=$('#fitNext'),hint=$('#fitHint');
  let target=0,savedRoom=null,showHint=false;
  plusMinus.forEach(b=>b.onclick=()=>adjust(wall,+b.dataset.adjust));
  function reflect(){
    setEdges(wall,plusMinus);
    if(!target)return;
    const c=example.choices.find(v=>v.length===target);
    const met=example.reserve===25&&c.diff===0;
    const name=target===240?'短款':'长款';
    const expression=example.wall+' − 25 − '+target+' = '+c.gap+' 厘米';
    const total=target+example.need+25;
    const feedback=!example.reserve?'刚刚去掉了窗帘。再勾上 25 厘米的占位，才是这道题的条件。':
      met?'刚刚好！'+expression+'。拍到卷尺上的 90 厘米，再说“够了”。':
      showHint?'倒过来算，墙长至少要有 '+target+' ＋ 90 ＋ 25 厘米。用上方的 ＋ 或 − 调到刚好。':
      name+'现在留了 '+c.gap+' 厘米，'+(c.diff<0?'还差 '+(-c.diff):'多了 '+c.diff)+' 厘米。每按一次 ＋ 或 − 调整 5 厘米。';
    textTo('#fitTitle',met?'答对了 · 墙长 '+total+' 厘米':'找出'+name+'的临界尺寸');
    textTo('#fitAsk','窗帘占 25 厘米，'+target+' 厘米的沙发靠左放。调上面的卷尺，让右侧刚好留出 90 厘米。');
    textTo('#fitFeedback',feedback);
    task.classList.toggle('solved',met);next.hidden=!met;hint.hidden=met||!example.reserve;
    hint.textContent=showHint?'收起提示':'看提示';
    next.textContent=target===240?'再试长款':'用这组尺寸看分镜';
  }
  wall.addEventListener('roompaint',reflect);
  function begin(size){
    if(!savedRoom)savedRoom={length:wall.value,blocked:curtain.checked};
    target=size;showHint=false;start.hidden=true;task.hidden=false;start.setAttribute('aria-expanded','true');
    wall.value=size===240?350:380;curtain.checked=true;paintRoom();
    wall.focus({preventScroll:true});jump($('.measure'));
  }
  function closeFit(restore){
    const old=savedRoom;target=0;showHint=false;savedRoom=null;
    task.hidden=true;start.hidden=false;start.setAttribute('aria-expanded','false');
    if(restore&&old){wall.value=old.length;curtain.checked=old.blocked;paintRoom()}
  }
  start.onclick=()=>begin(240);
  hint.onclick=()=>{showHint=!showHint;reflect()};
  next.onclick=()=>{if(target===240){begin(280);return}closeFit(false);start.focus({preventScroll:true});previewShots(example)};
  $('#fitExit').onclick=()=>{closeFit(true);start.focus({preventScroll:true})};
  window.addEventListener('hashchange',()=>{if(target&&/^#room-/.test(location.hash))closeFit(false)});
  reflect();

  // Keep manually entered data in the page while trying an example. Never send it to a server.
  const samples=[
    ['企业年会策划','老板怕开场冷场，但预算一分也不能加。','同一份预算、两版开场流程、两次排练的计时录像。'],
    ['服装批发','同一款衣服，换个颜色补货，面料会不会也跟着变？','两批货的吊牌、同光源下的布样和对应批号的进货单。'],
    ['定制家具','柜门打开后，会不会碰到旁边的床头柜？','标注尺寸的平面图、门板样品和一段现场开合录像。']
  ];
  const inputs=all('#ownBrief input'),sampleButtons=all('[data-brief]');
  let saved=null,active=-1;
  const lessonSamples=[
    {
      title:'年会开场，等几秒才有第一声回应？',
      extra:'别点名，不用开口，也别让员工上台。',
      opening:[
        ['先开秒表','空舞台，手机秒表归零。','台下第一次回应，要等多久？'],
        ['摊开预算','把两套流程铺在同一份预算旁，圈出费用不同的项目。','灯光、场地和人手一项项对，先看有没有多花钱。']
      ],
      original:[
        ['同场排练','同一组人试两版开场。从主持人开口计到第一位员工回应，保留现场声音。','从第一句话开始计时。听见台下有人回应，停表。'],
        ['两段并排','标注两次排练各自的实测时间，留出现场原声。','两种开场，你愿意接哪句话？']
      ],
      revision:[
        ['换掉点名','补拍一轮不点名的排练。主持人给两个选择，员工在座位上自愿回应。','谁也不用上台。喜欢第一个方案的，挥挥手。'],
        ['重新计时','两版都从主持人开口计到台下第一次自愿举手，没回应就如实标记。','这次看第一只举起的手。哪一版能让人愿意参与？']
      ],
      check:'秒表能证明排练时等了多久。现场会不会冷场，不能靠一次排练打包票。',
      revised:'重拍第 3、4 镜。原来测的是开口时间，现在测举手时间，两版都要按同一标准重测。'
    },
    {
      title:'补货只换了颜色，面料也换了吗？',
      extra:'我更怕的是，洗一次就缩水。',
      opening:[
        ['并排看货','同一机位摊开两批同款不同色的样衣，先拍手摸布料的特写。','颜色换了，布料也换了吗？'],
        ['对上批号','两张进货单遮去客户信息，对照吊牌与货号，分别贴 A、B 标记。','先把两批货分清，别拿上一批的资料答这一批。']
      ],
      original:[
        ['核对成分','并拍两张吊牌上的面料成分和含量。拍不清的地方补特写。','标签上写的成分和比例，两批一样吗？'],
        ['留一块样','在同一光线下展示两块布样，标清各自的批号。','成分看吊牌，手感得摸样。补哪一色，我照批号给你留样。']
      ],
      revision:[
        ['补拍洗前','两批各取样品，按洗护标识确认可比条件，平铺标出测量位置，拍下洗前读数。','吊牌上能看到成分，洗完会短多少，得另量。'],
        ['同点复量','按相同适用条件洗涤、晾干，在同一位置复量。把两批样衣的前后读数并排。','这是两件样衣各自的洗前、洗后尺寸。看完再决定补哪一批。']
      ],
      check:'吊牌能说明标注成分，不能证明手感完全相同。没对上批号，先停在第 2 镜。',
      revised:'重拍第 3、4 镜。现有布样和吊牌证明不了缩水率。拿到可比的洗前、洗后记录再下结论，只描述实测样品。'
    },
    {
      title:'衣柜装好了，这扇门能开到底吗？',
      extra:'床头柜刚换了，大了一号。',
      opening:[
        ['拍要碰的位置','镜头放到把手高度，沿柜门打开的方向拍向床头柜。','这道门能不能开到底，得看它从哪里经过。'],
        ['标出转轴','在图纸上圈出合页轴心，量出到柜门最外点的距离，把手也算进去。','先找合页，再量到最外侧。把手多出来的这截也得算。']
      ],
      original:[
        ['走一遍弧线','按实测位置贴出床头柜轮廓，固定样板转轴，缓慢模拟开门。','沿着这条弧线走，最接近床头柜的是哪一段？'],
        ['拍最窄处','定格最接近处，量出间隙。碰到就停，标出碰到的位置。','把这里量清楚，再讨论门怎么开。']
      ],
      revision:[
        ['先换掉旧尺寸','给旧轮廓贴上“旧尺寸”。补量新床头柜长、宽、高和安装位置，再重新贴线。','柜子换了，上次那条线也得跟着换。'],
        ['按新位置复测','用样板重新走完整弧线，同时检查把手与台面高度，拍下最小间隙。','拿新尺寸走一遍，才知道哪儿会碰。']
      ],
      check:'只看关门后的平面图，很容易漏掉开门途中最窄的地方。实测时要把转轴、突出物和高度都交代清楚。',
      revised:'重拍第 3、4 镜。旧录像只适用于旧家具。新尺寸没有量齐，就先请客户补拍带尺子的全景。'
    }
  ];
  const plan=$('#samplePlan'),change=$('#newCondition');
  function drawSample(){
    if(active<0)return;
    const chosen=lessonSamples[active],changed=change.checked;
    const shots=chosen.opening.concat(changed?chosen.revision:chosen.original);
    const check=changed?chosen.revised:chosen.check;
    textTo('#sampleTitle',active===0&&changed?'年会开场，台下第一只手何时举起来？':chosen.title);
    textTo('#sampleQuote','顾客说，“'+samples[active][1]+'”');
    $('#changeCue').hidden=!changed;
    textTo('#conditionQuote','“'+chosen.extra+'”');
    const times=['00–04','04–11','11–22','22–30'];
    $('#sampleShots').innerHTML=shots.map(([name,action,line],i)=>
      '<article'+(changed&&i>=2?' class="updatedShot"':'')+'><time>'+times[i]+' 秒'+(changed&&i>=2?' · 改拍':'')+'</time><h3>'+name+'</h3><p>'+action+'</p><q>'+line+'</q></article>'
    ).join('');
    textTo('#sampleResult',check);
    $('#saveSample').onclick=()=>downloadWorkshopText('子牛课堂-'+samples[active][0]+'拍摄单.txt',[
      '子牛的 AI 课堂 · 教学示例 / '+$('#sampleTitle').textContent,'顾客原话　'+samples[active][1]+(changed?'　'+chosen.extra:''),
      '已有材料　'+samples[active][2],...shots.map(([name,action,line],i)=>times[i]+' 秒　'+name+'\n画面　'+action+'\n口播　'+line),
      '拍前复核　'+check,'实拍请用已授权并脱敏的资料，所有读数均以实际测量为准。'
    ].join('\n\n'));
  }
  $('#changeCue').onclick=()=>jump($('#sampleShots .updatedShot'));
  change.onchange=()=>{
    inputs[1].value=samples[active][1]+(change.checked?' '+lessonSamples[active].extra:'');
    drawSample();motion($('#sampleShots'))
  };
  inputs.forEach(input=>input.addEventListener('input',()=>{
    if(active<0)return;
    active=-1;plan.hidden=true;change.checked=false;select(sampleButtons,-1)
  }));
  const values=()=>inputs.map(input=>input.value);
  const assign=arr=>arr.forEach((x,i)=>inputs[i].value=x);
  const restore=document.createElement('button');
  restore.type='button';restore.hidden=true;restore.textContent='还原我的填写';$('.briefExamples').append(restore);
  function restoreFields(){
    if(saved)assign(saved);saved=null;active=-1;select(sampleButtons,-1);restore.hidden=true;plan.hidden=true;change.checked=false;
  }
  restore.onclick=restoreFields;
  sampleButtons.forEach((button,i)=>button.onclick=()=>{
    if(active<0)saved=values();
    if(i===active){restoreFields();return}
    assign(samples[i]);active=i;restore.hidden=false;select(sampleButtons,i);
    change.checked=false;plan.hidden=false;drawSample();motion(plan);jump($('.briefExamples'));
  });
  select(sampleButtons,-1);

  const slider=$('#allocation'),moves=all('[data-move]'),presets=all('[data-split]');
  const reference=course.quote([99,2]).total;
  function split(){
    const a=slider.valueAsNumber,b=101-a;
    const result=course.quote([a,b]),diff=reference-result.total;
    setEdges(slider,moves);select(presets,presets.findIndex(el=>Number(el.dataset.split)===a));
    textTo('#gzQty',a);textTo('#szQty',b);
    slider.setAttribute('aria-valuetext','广州 '+a+' 盒，深圳 '+b+' 盒');
    textTo('#splitMath',result.lines.map(v=>v.qty+' × '+v.unit).join(' ＋ ')+' = '+fmt(result.total)+' 元');
    textTo('#splitResult',diff?'比 99 ＋ 2 少 '+fmt(diff)+' 元':'货款 '+fmt(result.total)+' 元');
    const city=a>=100?'广州':'深圳';
    textTo('#splitReason',diff?city+'正好满 100 盒，这 100 盒每盒都少 10 元。另一处的 1 盒仍按 168 元计。':
      '两地都没到 100 盒。改成 100 ＋ 1，看看是最后一盒降价，还是整批都降价。');
  }
  moves.forEach(btn=>btn.onclick=()=>adjust(slider,+btn.dataset.move));
  presets.forEach(btn=>btn.onclick=()=>{slider.value=btn.dataset.split;split()});
  slider.oninput=split;split();

  // Each distractor represents a different mistake. The source, question and answer come from course.js.
  const options=[
    [['15,642 元','16,632 元','15,800 元'],1,['提前用了百盒价。','99 盒还差一盒才到门槛。','这是另一个数量的货款。']],
    [['15,800 元','16,790 元','16,800 元'],0,['满 100 盒，该处全部按新单价算。','只把最后一盒按 158 元算了。','忽略了满百盒后的单价。']],
    [['16,968 元','15,968 元','15,958 元'],2,['沿用了 168 元的单价。','把超过门槛的那盒拆成了另一处。','同址的第 101 盒也用 158 元。']],
    [['16,800 元','15,800 元','16,400 元'],0,['两个地址分别核，60 和 40 都没达标。','只看合计就会错用百盒价。','两处都不能享受百盒价。']],
    [['15,958 元','15,968 元','16,968 元'],1,['深圳那一盒也被算成百盒价了。','广州达标，深圳单独算。','广州的 100 盒已经达标。']],
    [['16,800 元','16,632 元','15,800 元'],2,['两行不等于两个地址。','用的是旧数量 99 盒。','先合并同单同址的两行，再定单价。']],
    [['合计 15,800 元','合计 16,800 元','合计 14,800 元'],1,['不能跨订单凑到 100 盒。','先分订单，再分地址。','旧单特批没有通用效力。']],
    [['可以，沿用去年的价格','等特批，不给现行价','不能，按现行价 15,800 元'],2,['同一客户也不能沿用旧特批。','新单已有适用的现行价。','历史订单只证明当时获批。']],
    [['给两种货款，追问每处几盒','只报 15,800 元','只报 16,800 元'],0,['先确认地址数量和各处盒数。','还不能确定是否同址。','还不能确定是否分送。']],
    [['15,800 元，默认包邮','先报货款，运费另核','货款再加 100 元运费'],1,['没有包邮依据。','先分清货款和含运费总额。','资料里没有这笔运费。']]
  ];
  const rules=['A　同单同址合并计量。每处 1–99 盒，每盒 168 元。满 100 盒，该处全部按每盒 158 元计，运费另核。',
    'B　甲公司去年的 148 元只限那次特批。新订单未获特批。','C　原单 99 盒，新单 100 盒。默认分送未定，没有运费表。每题以题目给出的条件为准。'];
  let queue=[],cursor=0,attempts=[],firstPass=[],running=false,retry=false;
  const allNumbers=course.tests.map((_,i)=>i);
  function reset(){
    attempts=[];firstPass=[];queue=allNumbers.slice();cursor=0;running=true;retry=false;
    $('#quizStart').firstChild.textContent='继续答题 ';
  }
  function exportQuiz(){
    const lines=['子牛的 AI 课堂｜报价审单练习 · 教学模拟','首次答对 '+firstPass.filter(a=>a?.ok).length+' / 10　当前答对 '+attempts.filter(a=>a?.ok).length+' / 10',...rules];
    course.tests.forEach(([question,answer,ref],i)=>{
      const a=attempts[i],first=firstPass[i];
      lines.push('',(i+1)+'．'+question,'首次作答　'+(first?.label||'未作答'),'最近作答　'+(a?.label||'未作答')+(a?(a.ok?'（正确）':'（待复习）'):''),
       '依据　资料 '+ref+'　'+answer,'复核　'+(first?.feedback||''));
    });
    downloadWorkshopText('子牛课堂-我的审单复盘.txt',lines.join('\n'));
  }
  function showQuiz(){
    const i=queue[cursor], [q,answer,ref]=course.tests[i], [labels,correct,reasons]=options[i];
    const previous=attempts[i];
    show('small quiz','<div class="quizMeta"><span>报价审单'+(retry?' · 错题重做':'')+'</span><span>'+(cursor+1)+' / '+queue.length+'</span></div>'+
      '<progress max="'+queue.length+'" value="'+(cursor+(previous?1:0))+'"></progress><h3 tabindex="-1">'+q+'</h3>'+
      '<details class="rulePeek"><summary>查阅这张价单和订单备注</summary>'+rules.map(x=>'<p>'+x+'</p>').join('')+'</details>'+
      '<div class="picks">'+labels.map((s,n)=>'<button data-option="'+n+'"><span>'+('ABC'[n])+'</span>'+s+'</button>').join('')+'</div>'+
      '<div class="quizCheck" role="status"></div><button id="quizNext" hidden class="gold">'+(cursor===queue.length-1?'查看复盘':'下一题')+icon('arrow')+'</button>');
    const choices=all('[data-option]'),forward=$('#quizNext'),feedback=$('.quizCheck');
    const reveal=a=>{
      viewer.querySelector('progress').value=cursor+1;
      choices.forEach((btn,j)=>{
        btn.disabled=true;btn.classList.toggle('right',j===correct);btn.classList.toggle('wrong',!a.ok&&j===a.index);
        if(j===correct||j===a.index)btn.querySelector('span').textContent=j===correct?'✓':'×';
      });
      feedback.innerHTML='<strong>'+(a.ok?'答对了。':'再核一下。')+a.feedback+'</strong><p>'+answer+'　<span>依据 · 资料 '+ref+'</span></p>';
      feedback.classList.toggle('miss',!a.ok);forward.hidden=false;
    };
    forward.onclick=()=>{
      if(cursor+1===queue.length){result();return}
      cursor++;showQuiz();
    };
    choices.forEach((el,n)=>el.onclick=()=>{
      const a={index:n,ok:n===correct,label:labels[n],feedback:reasons[n]};
      attempts[i]=a;if(!firstPass[i])firstPass[i]=a;
      $('#quizStart').firstChild.textContent='继续答题 ';
      viewer.querySelector('details').open=false;reveal(a);forward.focus({preventScroll:true});
      if(forward.getBoundingClientRect().bottom>viewer.getBoundingClientRect().bottom) viewer.scrollTop=viewer.scrollHeight;
    });
    if(previous)reveal(previous);
    viewer.querySelector('h3').focus({preventScroll:true});
  }
  function result(){
    running=false;$('#quizStart').firstChild.textContent='查看复盘 ';
    const errors=allNumbers.filter(i=>!attempts[i]?.ok);
    const first=firstPass.filter(a=>a?.ok).length;
    show('small quiz','<div class="quizMeta"><span>本次审单</span><span>首次答对 '+first+' / 10</span></div>'+
      '<h3 tabindex="-1">'+(errors.length?'还有 '+errors.length+' 题值得再看':'10 道题都核对清楚了')+'</h3>'+
      '<p>先分订单，再分地址，最后看单价。遇到旧特批或缺运费，单独列出待确认项。</p>'+
      (errors.length?'<ol class="reviewList">'+errors.map(i=>'<li>第 '+(i+1)+' 题　'+attempts[i].feedback+'</li>').join('')+'</ol>':'')+
      '<div class="quizDone">'+(errors.length?'<button class="gold" id="repeatWrong">只做错题</button>':'')+
      '<button class="under" id="downloadScore">保存我的复盘</button><button class="under" id="repeatAll">重新答题</button></div>');
    if(errors.length)$('#repeatWrong').onclick=()=>{
      queue=errors;cursor=0;running=true;retry=true;
      errors.forEach(i=>{attempts[i]=undefined});$('#quizStart').firstChild.textContent='继续答题 ';showQuiz()
    };
    $('#downloadScore').onclick=exportQuiz;$('#repeatAll').onclick=()=>{reset();showQuiz()};
    viewer.querySelector('h3').focus({preventScroll:true});
  }
  $('#quizStart').onclick=()=>{
    if(!running&&attempts.length){result();return}
    if(!running)reset();showQuiz()
  };
})();
