/* 시작 화면, 1분 사용법, 학습 과정, 용어 사전, 활동지. 3D는 window.Wind3D로만 움직인다. */
var W=window.Wind3D;if(!W)return;
var $=function(id){return document.getElementById(id);},body=document.body;
var touch=matchMedia('(pointer:coarse)').matches,query=new URLSearchParams(location.search);
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
function save(k,v){try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));}catch(e){}}
function word(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
var progress=load('wind.learn',{}),now=null,resume=null;
function unitAt(id){return UNITS.findIndex(function(u){return u.id===id;});}
function doneCount(){return UNITS.filter(function(u){return progress[u.id]&&progress[u.id].done;}).length;}
function toast(text,ms){var t=$('learnToast');t.textContent=text;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){t.hidden=true;},ms||4200);}
function syncCount(){var n=doneCount();$('learnCount').textContent=n?n+'/'+UNITS.length:'';}

/* 패널이 가리는 만큼 3D 화면의 중심을 옮긴다 */
function frameScene(){
  var w=innerWidth,h=innerHeight,box=null;
  if(!$('lesson').hidden)box=$('lesson').getBoundingClientRect();
  else if($('welcome').open)box=$('welcome').getBoundingClientRect();
  if(!box){if(W.camera.view&&W.camera.view.enabled)W.camera.clearViewOffset();return;}
  var l=0,r=w,t=0,b=h;
  if(box.width>w*.8){b=box.top;if(b<h*.16){W.camera.clearViewOffset();return;}}
  else if(box.left>w/2-box.width/2+1||box.left>w*.3)r=box.left;else l=box.right;
  var k=Math.min(1,Math.max(.5,1.12*Math.min((r-l)/w,(b-t)/h)));
  W.camera.setViewOffset(w*k,h*k,w*k/2-(l+r)/2,h*k/2-(t+b)/2,w,h);
}
addEventListener('resize',function(){requestAnimationFrame(frameScene);if(!$('coach').hidden)showCoach(coachAt);});

/* 창 여닫기: 3D의 단축키가 창 안의 입력에 반응하지 않게 한다 */
['welcome','hub','words','sheets','lesson','coach'].forEach(function(id){
  ['keydown','keyup'].forEach(function(e){$(id).addEventListener(e,function(ev){if(ev.key!=='Escape'||id!=='lesson'&&id!=='coach')ev.stopPropagation();});});
});
function openBox(id){
  if(W.busy)return false;
  W.closeMenus();W.resetInput();if(!$(id).open)$(id).showModal();$(id).scrollTop=0;return true;
}
document.addEventListener('click',function(e){
  if(e.target.closest('[data-close]'))e.target.closest('dialog').close();
  else if(e.target.tagName==='DIALOG'&&['hub','words','sheets'].indexOf(e.target.id)>=0){
    var r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
  }
});

/* 시작 화면 */
function openWelcome(){
  if(now)leaveLesson(true);
  if(!openBox('welcome'))return;
  var n=doneCount(),next=UNITS.findIndex(function(u){return !(progress[u.id]&&progress[u.id].done);});
  $('wLearnTitle').textContent=n===UNITS.length?'종합 평가와 복습하기':n?'이어서 배우기 · '+(next+1)+'단원':'학습 과정 시작하기';
  $('wLearnNote').textContent=n===UNITS.length?'6단원을 모두 마쳤습니다':n?UNITS[next].name+' · '+n+'단원 완료':'6단원 · 단원마다 6~8분';
  $('wSkip').checked=word('wind.welcome')==='skip';
  frameScene();$('welcomeTitle').focus({preventScroll:true});
}
$('welcome').addEventListener('close',frameScene);
$('wSkip').onchange=function(){save('wind.welcome',this.checked?'skip':'show');};
$('wLearn').onclick=function(){
  $('welcome').close();
  var next=UNITS.findIndex(function(u){return !(progress[u.id]&&progress[u.id].done);});
  if(next<0)openHub();else startUnit(next);
};
$('wFree').onclick=function(){$('welcome').close();};
$('wCoach').onclick=function(){$('welcome').close();showCoach(0);};
$('welcome').addEventListener('click',function(e){
  var b=e.target.closest('[data-go]');if(!b)return;
  $('welcome').close();go(b.dataset.go);
});
function calm(){if(W.scenario!=='none')W.setScenario('none');W.setDayTime('day');}
function go(where){
  if(where==='inside'){calm();W.visitStop(0);}
  else if(where==='fire'){W.setScenario('nacelle');W.park();}
  else if(where==='build'){calm();W.openBuild();}
  else if(where==='cases')W.incidentHome();
  else if(where==='electric')W.startElectric();
  else if(where==='walk'){calm();W.beginWalk();}
  else if(where==='words')openWords();
  else if(where==='yg')W.openYG();
  else if(where==='wind')$('windChip').click();
  else if(where==='night'){calm();W.setDayTime('night');W.goCam('hatch');}
  else if(where==='rotor'){calm();W.setView('outside');W.manualCamera();W.flyTo([15,67,19],[0,63,3]);}
  else if(where==='base'||where==='blade')W.setScenario(where);
  else if(/^p\d+$/.test(where)){calm();W.showPart(+where.slice(1));}
  else{calm();W.goCam(where);}
}

/* 1분 사용법 */
var coachAt=0,STEPS=[
  [null,'화면을 돌려 보세요',touch?'한 손가락으로 밀면 발전기 둘레를 돕니다. 두 손가락으로 벌리면 가까워집니다.':'마우스 왼쪽 단추로 끌면 돌고, 휠을 굴리면 가까워집니다. W A S D 키로 이동할 수도 있습니다.'],
  ['#viewSeg','겉과 속을 바꿔 봅니다','‘투시’를 누르면 외피를 걷고 내부 기계를 보여 줍니다.'],
  ['#scenSeg','불이 난 위치를 고릅니다','나셀, 하부, 블레이드 화재를 비교합니다. ‘정상’을 누르면 불이 꺼집니다.'],
  [touch||innerWidth<=800?'#camMenu':'#camSeg','보고 싶은 곳으로 이동합니다','전경, 내부 탐방, 해치처럼 자주 보는 위치가 모여 있습니다.'],
  ['#info','설명을 읽습니다','이름표나 부품을 누르면 역할과 위험이 여기에 나옵니다.'],
  ['.g-tgl .menuBtn','화면을 맞춥니다','화질, 이름표, 낮과 밤을 바꿉니다. 느리면 그래픽을 ‘균형’으로 바꾸세요.'],
  ['#learnTab','순서대로 배우려면','‘학습 과정’에서 6단원을 차례로 배우고 문제를 풀어 봅니다.']];
function showCoach(i){
  if(W.busy)return;
  coachAt=i;var s=STEPS[i],el=s[0]&&document.querySelector(s[0]);
  if(el&&!el.getBoundingClientRect().width)el=s[0]==='#camSeg'?$('camMenu'):null;
  W.closeMenus();$('coach').hidden=false;
  $('coachCard').innerHTML='<small>'+(i+1)+' / '+STEPS.length+'</small><h2 id="coachTitle" tabindex="-1">'+s[1]+'</h2><p>'+s[2]+'</p><div class="lRow"><button data-c="end">그만 보기</button>'+
    (i?'<button data-c="back">이전</button>':'')+'<button class="lMain" data-c="next">'+(i===STEPS.length-1?'마치기':'다음')+'</button></div>';
  var card=$('coachCard'),ring=$('coachRing'),r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0,right:innerWidth/2,bottom:innerHeight/2};
  ring.style.cssText=el?'left:'+(r.left-6)+'px;top:'+(r.top-6)+'px;width:'+(r.width+12)+'px;height:'+(r.height+12)+'px':'left:50%;top:-20px;width:0;height:0;box-shadow:0 0 0 200vmax #04121f59';
  var w=card.offsetWidth,h=card.offsetHeight,x=Math.min(innerWidth-w-12,Math.max(12,(r.left+r.right)/2-w/2));
  var y=!el?innerHeight/2-h/2:r.bottom+18+h<innerHeight?r.bottom+18:r.top-h-18;
  card.style.left=x+'px';card.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';
  $('coachTitle').focus({preventScroll:true});
}
function endCoach(){$('coach').hidden=true;$('learnTab').focus({preventScroll:true});}
$('coachCard').addEventListener('click',function(e){
  var c=e.target.closest('[data-c]');if(!c)return;
  if(c.dataset.c==='end'||c.dataset.c==='next'&&coachAt===STEPS.length-1)endCoach();
  else showCoach(coachAt+(c.dataset.c==='next'?1:-1));
});

/* 학습 과정 목록 */
function openHub(){
  var n=doneCount(),f=progress.final;
  $('hub').innerHTML='<header><h2 id="hubTitle" tabindex="-1">학습 과정</h2><button class="lClose" data-close aria-label="닫기">✕</button></header>'+
    '<p style="margin:0">'+n+' / '+UNITS.length+' 단원을 마쳤습니다.</p><div class="hBar"><i style="width:'+100*n/UNITS.length+'%"></i></div>'+
    UNITS.map(function(u,i){var p=progress[u.id];
      return '<button class="hUnit'+(p&&p.done?' done':'')+'" data-unit="'+i+'"><b>'+(p&&p.done?'✓':i+1)+'</b><div>'+u.name+'<span>'+u.goal+'</span></div><em>'+(p&&p.done?'문제 '+p.best+' / '+u.quiz.length:p&&p.step?'이어서 보기':u.time)+'</em></button>';}).join('')+
    '<button class="hUnit'+(f?' done':'')+'" data-unit="final"><b>'+(f?'✓':'★')+'</b><div>종합 평가<span>전체 단원에서 12문제를 풀고 다시 볼 단원을 찾습니다.</span></div><em>'+(f?'최고 '+f.best+' / 12':'5분')+'</em></button>'+
    '<div class="lRow"><button data-hub="words">용어 사전</button><button data-hub="sheets">활동지 인쇄</button>'+(n||f?'<button data-hub="reset">진도 지우기</button>':'')+'</div>'+
    '<p class="hFoot">진도와 점수는 이 기기의 브라우저에만 저장됩니다. 이 과정은 자기 학습용이며 공식 교육 이수나 자격을 뜻하지 않습니다.</p>';
  if(openBox('hub'))$('hubTitle').focus({preventScroll:true});
}
$('hub').addEventListener('click',function(e){
  var u=e.target.closest('[data-unit]'),h=e.target.closest('[data-hub]');
  if(u){$('hub').close();u.dataset.unit==='final'?startFinal():startUnit(+u.dataset.unit);}
  if(!h)return;
  if(h.dataset.hub==='reset'){
    if(!h.dataset.sure){h.dataset.sure=1;h.textContent='한 번 더 누르면 지웁니다';return;}
    progress={};save('wind.learn',progress);resume=null;$('learnBack').hidden=true;syncCount();openHub();return;
  }
  $('hub').close();h.dataset.hub==='words'?openWords():openSheets();
});

/* 단원 진행 */
var sceneBefore=null;
function enter(){
  $('learnBack').hidden=true;
  if(!sceneBefore)sceneBefore={day:W.dayTime};
  body.classList.add('in-lesson');$('lesson').hidden=false;W.closeMenus();W.resetInput();W.setLabels(true);
}
function startUnit(i,step){
  if(W.busy)return;
  var u=UNITS[i],p=progress[u.id];
  now={mode:'unit',unit:i,step:step!==undefined?step:p&&!p.done&&p.step||0,right:0};
  enter();showStep();
}
function leaveLesson(quiet){
  if(!now)return;
  now=null;$('lesson').hidden=true;body.classList.remove('in-lesson');
  W.setDayTime(sceneBefore?sceneBefore.day:'day');sceneBefore=null;
  W.camera.clearViewOffset();W.setLabels(true);
  if(!quiet){if(W.scenario!=='none')W.setScenario('none');W.toggleZone(false);W.toggleDisc(false);W.goCam('all');}
}
function links(s){
  return (s.links||[]).map(function(l){return '<button data-link="'+l[1]+'">'+l[0]+' ›</button>';}).join('');
}
function paint(top,dots,html,nav){
  var n=$('lesson');
  n.innerHTML='<div class="lTop"><p>'+top+'</p><button data-l="list">목록</button><button class="lClose" data-l="close" aria-label="학습 닫기">✕</button></div><div class="lDots" aria-hidden="true">'+dots+'</div><div class="lBody">'+html+'</div><div class="lNav">'+nav+'</div>';
  frameScene();var h=$('lessonTitle');if(h)h.focus({preventScroll:true});
}
function dots(total,at){var s='';for(var i=0;i<total;i++)s+='<i class="'+(i<=at?'on':'')+'"></i>';return s;}
function showStep(){
  var u=UNITS[now.unit],s=u.steps[now.step],last=now.step===u.steps.length-1;
  progress[u.id]=Object.assign(progress[u.id]||{},{step:now.step});save('wind.learn',progress);
  // 앞 단계의 불, 밤, 위험 표시를 지우고 이 단계의 장면을 만든다
  W.setLabels(true);
  if(W.scenario!=='none')W.setScenario('none');
  W.setDayTime('day');W.toggleZone(false);W.toggleDisc(false);W.setRotor(true);W.closeTour();
  s.see(W);if(W.scenario==='nacelle'||W.scenario==='base')W.park();W.clearSelection();
  paint((now.unit+1)+'단원 · '+u.name+'<br>'+(now.step+1)+' / '+u.steps.length+' 단계',dots(u.steps.length+u.quiz.length,now.step),
    (now.step?'':'<p class="lGoal">이 단원을 마치면: '+u.goal+'</p>')+'<h2 id="lessonTitle" tabindex="-1">'+s.t+'</h2>'+s.p+
    (s.svg?W.contactPicture():'')+
    (s.facts?'<dl class="lFacts">'+s.facts.map(function(f){return '<div><dt>'+f[0]+'</dt><dd>'+f[1]+'</dd></div>';}).join('')+'</dl>':'')+
    (s.flow?'<ol class="lFlow">'+s.flow.map(function(f){return '<li>'+f+'</li>';}).join('')+'</ol>':'')+
    (s.warn?'<p class="lWarn"><b>주의</b>'+s.warn+'</p>':'')+
    (s.day?'<div class="lDay"><button data-light="day">낮</button><button data-light="dusk">해질녘</button><button data-light="night">야간</button></div>':'')+
    (s.look?'<p class="lLook"><b>3D에서 찾아보기</b>'+s.look+'</p>':'')+links(s),
    '<button data-l="prev"'+(now.step?'':' disabled')+'>이전</button><button class="lMain" data-l="next">'+(last?'확인 문제 풀기':'다음')+'</button>');
  if(s.day)light(W.dayTime);
}
function light(d){W.setDayTime(d);$('lesson').querySelectorAll('[data-light]').forEach(function(b){b.classList.toggle('on',b.dataset.light===d);b.setAttribute('aria-pressed',String(b.dataset.light===d));});}
function startQuiz(){now.mode='quiz';now.q=0;now.right=0;now.set=UNITS[now.unit].quiz.map(function(q){return Object.assign({u:UNITS[now.unit].id},q);});now.miss=[];
  // 이름표가 답을 알려 주지 않도록 전경으로 돌아가 이름표를 끈다
  calm();W.goCam('all');W.setLabels(false);showQuiz();}
function startFinal(){
  if(W.busy)return;
  var set=EXTRA.concat(UNITS.map(function(u){return Object.assign({u:u.id},u.quiz[Math.floor(Math.random()*u.quiz.length)]);}));
  for(var i=set.length-1;i;i--){var j=Math.floor(Math.random()*(i+1)),t=set[i];set[i]=set[j];set[j]=t;}
  now={mode:'final',q:0,right:0,set:set,miss:[]};enter();calm();W.goCam('all');W.setLabels(false);showQuiz();
}
function showQuiz(){
  var q=now.set[now.q],final=now.mode==='final',u=UNITS[now.unit];now.done=false;
  paint((final?'종합 평가':(now.unit+1)+'단원 · '+u.name)+'<br>문제 '+(now.q+1)+' / '+now.set.length,
    final?dots(now.set.length,now.q):dots(u.steps.length+now.set.length,u.steps.length+now.q),
    '<h2 id="lessonTitle" tabindex="-1">'+q.q+'</h2>'+q.a.map(function(a,i){return '<button class="lOpt" data-a="'+i+'">'+a+'</button>';}).join('')+'<div id="lWhy" role="status"></div>',
    '<button class="lMain" data-l="next" disabled>'+(now.q===now.set.length-1?'결과 보기':'다음 문제')+'</button>');
}
function answer(i){
  if(now.done)return;now.done=true;
  var q=now.set[now.q],ok=i===q.k;if(ok)now.right++;else now.miss.push(q);
  $('lesson').querySelectorAll('.lOpt').forEach(function(b,k){b.disabled=true;if(k===q.k){b.classList.add('right');b.insertAdjacentText('beforeend',' ✓');}else if(k===i){b.classList.add('wrong');b.insertAdjacentText('beforeend',' ✕');}});
  $('lWhy').innerHTML='<p class="lWhy"><b>'+(ok?'맞았습니다.':'정답은 ‘'+q.a[q.k]+'’입니다.')+'</b>'+q.why+'</p>';
  var n=$('lesson').querySelector('[data-l=next]');n.disabled=false;n.focus({preventScroll:true});
  $('lWhy').scrollIntoView({block:'nearest'});
}
function showResult(){
  var final=now.mode==='final',n=now.set.length,u=UNITS[now.unit],id=final?'final':u.id,old=progress[id]||{};
  progress[id]=Object.assign(old,{done:true,step:0,best:Math.max(old.best||0,now.right)});save('wind.learn',progress);syncCount();
  var review=now.miss.map(function(q){return q.u;}).filter(function(v,i,a){return a.indexOf(v)===i;});
  now.mode='result';
  paint(final?'종합 평가 결과':(now.unit+1)+'단원 결과',dots(1,0),
    '<h2 id="lessonTitle" tabindex="-1">'+(now.right===n?'모두 맞혔습니다':'다시 볼 내용이 있습니다')+'</h2><div class="lScore">'+now.right+' / '+n+'</div>'+
    (now.miss.length?'<ul>'+now.miss.map(function(q){return '<li><b>'+q.q+'</b><br>'+q.a[q.k]+'. '+q.why+'</li>';}).join('')+'</ul>':'<p>'+(final?'배운 내용을 관할 풍력발전기의 도면과 비상대응계획에 맞춰 다시 확인해 보세요.':'다음 단원으로 넘어가도 좋습니다.')+'</p>')+
    (final?review.map(function(r){var i=unitAt(r);return '<button class="lOpt" data-unit="'+i+'">'+(i+1)+'단원 다시 보기 · '+UNITS[i].name+'</button>';}).join(''):''),
    final?'<button data-l="retry">다시 풀기</button><button class="lMain" data-l="list">학습 목록</button>':
    '<button data-l="again">다시 배우기</button><button class="lMain" data-l="'+(now.unit<UNITS.length-1?'nextUnit':'final')+'">'+(now.unit<UNITS.length-1?'다음 단원':'종합 평가 풀기')+'</button>');
}
$('lesson').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||!now)return;var d=b.dataset;
  if(d.a!==undefined)return answer(+d.a);
  if(d.light)return light(d.light);
  if(d.unit!==undefined)return startUnit(+d.unit,0);
  if(d.link){
    if(d.link==='yg')return W.openYG();
    if(d.link==='wind')return $('windChip').click();
    resume={unit:now.unit,step:now.step};leaveLesson(true);
    $('learnBack').textContent='학습으로 돌아가기 · '+(resume.unit+1)+'단원';$('learnBack').hidden=false;
    return go(d.link);
  }
  if(d.l==='close')leaveLesson();
  else if(d.l==='list'){leaveLesson();openHub();}
  else if(d.l==='prev'){now.step--;showStep();}
  else if(d.l==='again')startUnit(now.unit,0);
  else if(d.l==='retry'||d.l==='final')startFinal();
  else if(d.l==='nextUnit')startUnit(now.unit+1,0);
  else if(d.l==='next'){
    if(now.mode==='unit'){if(now.step<UNITS[now.unit].steps.length-1){now.step++;showStep();}else startQuiz();}
    else if(now.done){if(now.q<now.set.length-1){now.q++;showQuiz();}else showResult();}
  }
});
$('learnBack').onclick=function(){if(resume&&!W.busy)startUnit(resume.unit,resume.step);};

/* 용어 사전 */
var kind='전체';
function openWords(){if(!openBox('words'))return;$('wordFind').value='';kind='전체';listWords();}
function listWords(){
  var key=$('wordFind').value.trim().toLowerCase(),kinds=['전체'].concat(WORDS.map(function(w){return w[1];}).filter(function(v,i,a){return a.indexOf(v)===i;}));
  $('wordKinds').innerHTML=kinds.map(function(k){return '<button data-kind="'+k+'" aria-pressed="'+(k===kind)+'">'+k+'</button>';}).join('');
  var hit=WORDS.filter(function(w){return (kind==='전체'||w[1]===kind)&&(!key||(w[0]+w[2]).toLowerCase().indexOf(key)>=0);}).sort(function(a,b){return a[0].localeCompare(b[0],'ko');});
  $('wordCount').textContent=hit.length?hit.length+'개':'찾는 낱말이 없습니다. 다른 말로 찾아보세요.';
  $('wordList').innerHTML=hit.map(function(w){return '<div class="word"><div><strong>'+w[0]+'</strong><small>'+w[1]+'</small><p>'+w[2]+'</p></div>'+(w[3]?'<button data-word="'+w[3]+'" aria-label="'+w[0]+' 화면에서 보기">'+(w[3]==='electric'?'시연 보기':w[3]==='yg'?'안내 보기':'3D로 보기')+'</button>':'')+'</div>';}).join('');
}
$('wordFind').oninput=listWords;
$('words').addEventListener('click',function(e){
  var k=e.target.closest('[data-kind]'),w=e.target.closest('[data-word]');
  if(k){kind=k.dataset.kind;listWords();$('wordKinds').querySelector('[aria-pressed=true]').focus();}
  if(w){$('words').close();go(w.dataset.word);}
});

/* 활동지 */
var picked=0;
function openSheets(){if(openBox('sheets'))listSheets();}
function listSheets(){
  $('sheetUnits').innerHTML=UNITS.map(function(u,i){return '<button data-sheet="'+i+'" aria-pressed="'+(picked===i)+'">'+(i+1)+'. '+u.name+'</button>';}).join('')+'<button data-sheet="-1" aria-pressed="'+(picked===-1)+'">전체 단원</button>';
}
function makeSheet(answers){
  $('printSheet').innerHTML=UNITS.map(function(u,i){
    if(picked>=0&&picked!==i)return '';
    var looks=u.steps.filter(function(s){return s.look;});
    return '<section><h1>'+(i+1)+'단원. '+u.name+(answers?' (정답과 해설)':'')+'</h1>'+(answers?'':'<div class="who"><span>소속</span><span>이름</span><span>날짜</span></div>')+
      '<p>학습 목표: '+u.goal+'</p>'+
      (answers?'<h2>핵심 정리</h2><ol>'+u.steps.map(function(s){return '<li><b>'+s.t+'</b> '+s.p.replace(/<\/p>/g,' ').replace(/<\/li>/g,' / ').replace(/<[^>]+>/g,'').replace(/[ \/]+$/,'')+(s.warn?' <b>주의: '+s.warn+'</b>':'')+'</li>';}).join('')+'</ol>':
        '<h2>관찰 활동</h2><ol>'+looks.map(function(s){return '<li><b>'+s.t+'</b><br>'+s.look+'<div class="line"></div></li>';}).join('')+'</ol>')+
      '<h2>확인 문제</h2><ol>'+u.quiz.map(function(q){return '<li>'+q.q+q.a.map(function(a,k){return '<span class="opt'+(answers&&k===q.k?' ans':'')+'">'+'①②③'[k]+' '+a+'</span>';}).join('')+(answers?'<span class="ans">정답 '+'①②③'[q.k]+'</span> '+q.why:'')+'</li>';}).join('')+'</ol>'+
      (answers?'':'<h2>우리 현장에서 확인할 것</h2><div class="line"></div><div class="line"></div>')+
      '<footer>풍력발전기 3D 화재·구조 훈련 · 개인 제작 교육용 자료입니다. 실제 활동은 기종별 도면, 운영사 비상대응계획과 소속 기관의 절차를 따르세요.</footer></section>';
  }).join('');
}
$('sheets').addEventListener('click',function(e){
  var s=e.target.closest('[data-sheet]'),p=e.target.closest('[data-print]');
  if(s){picked=+s.dataset.sheet;listSheets();}
  if(p){makeSheet(p.dataset.print==='answer');$('sheets').close();body.classList.add('printing');setTimeout(function(){print();},60);}
});
addEventListener('afterprint',function(){body.classList.remove('printing');});

/* 메뉴 연결과 첫 접속 */
$('learnTab').onclick=openHub;$('helpMenu').onclick=openWelcome;$('glossMenu').onclick=openWords;$('sheetMenu').onclick=openSheets;
document.addEventListener('keydown',function(e){if(e.key!=='Escape'||$('ygGuide').open||$('windPanel').open)return;if(!$('coach').hidden)endCoach();else if(now)leaveLesson();});
syncCount();
W.learn={start:startUnit,final:startFinal,hub:openHub,welcome:openWelcome,words:openWords,sheet:makeSheet,coach:showCoach,get state(){return now;}};
addEventListener('windready',function(){
  var u=query.get('learn');
  if(u!==null){var i=unitAt(u);if(i>=0)startUnit(i,0);else openHub();}
  else if(!query.has('view')&&!query.has('mode')&&word('wind.welcome')!=='skip')openWelcome();
  // 느린 기기에는 균형 화질을 권한다. 셰이더 준비로 잠깐 멈춘 시간은 빼고 가운데값으로 판단한다.
  if(word('wind.render')||!W.ultra)return;
  setTimeout(function(){
    var times=[],last=performance.now();
    (function tick(){
      var t=performance.now();times.push(t-last);last=t;
      if(times.length<90)return requestAnimationFrame(tick);
      times.sort(function(x,y){return x-y;});
      if(times[45]<55||W.busy||!W.ultra)return;
      toast('화면이 느리게 움직이나요? ',14000);
      var b=document.createElement('button');b.textContent='균형 화질로 바꾸기';
      b.onclick=function(){$('learnToast').hidden=true;W.setBalanced();save('wind.render','balanced');};$('learnToast').appendChild(b);
    })();
  },9000);
});
