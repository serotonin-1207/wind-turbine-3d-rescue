/* ================= 전원 차단 시연 =================
   근거: V100-1.8 사양서 3.2·3.8·5.9·5.10절, V100/110 사양서 5.9.2절, 산업안전보건기준에 관한 규칙 제319조.
   고압 개폐장치는 발전기 안(타워 바닥)에 있다. 불이 났을 때는 밖의 변전소에서 분리하는 예를 보여 준다.
   무대는 셋이다: 통제선 밖(field), 변전소 제어실(room+desk), 변전소 특고압반실(room+gear). 실제 조작 도면이 아니다. */
var controlSet,substationHall;
function buildControlSet(){
  var field=new THREE.Group(),room=new THREE.Group();
  scene.add(field,room);
  field.position.set(25,.132,-2.4);field.rotation.y=-2.82;
  room.position.set(40,.185,9);
  var crew=firefighter(0xff792b),tech=maintenanceWorker();
  field.add(crew);room.add(tech);tech.rotation.y=Math.PI;
  var ink=M(0x1b3342,.46,.14,{emissive:0x14283a,emissiveIntensity:.2}),slate=M(0x5b7788,.48,.2,{emissive:0x2b4454,emissiveIntensity:.2}),pale=M(0xb7cad2,.53,.12);
  var amber=M(0xff9c24,.48,.09),rubber=M(0x111c21,.75,0);
  box(14,.36,12,MAT.asphalt,1.65,-.18,-1,field);
  [-3.85,6.28].forEach(function(x){box(.09,.008,11.5,pale,x,.005,-1,field);});
  var partner=firefighter(0xf3f5fa);field.add(partner);
  partner.position.set(-1.62,0,-1.22);partner.rotation.y=.84;
  demoStride(partner,0,0,0);
  [-1.33,1.33].forEach(function(x){
    box(.43,.065,.43,rubber,x,.033,.62,field);
    cyl(.051,.174,.59,MAT.orange,x,.36,.62,field);
    cyl(.086,.105,.084,pale,x,.46,.62,field);
  });
  box(2.67,.09,.019,amber,0,.60,.62,field);
  for(var i=-6;i<7;i++)box(.089,.091,.021,ink,i*.194,.60,.62,field).rotation.z=-.47;
  walkSign('접근 통제',.83,.218,-.67,.61,.645,0,field,'#a63523');
  var radio=crew.userData.parts.elbowR;
  box(.077,.155,.059,ink,0,-.332,.039,radio);
  cyl(.008,.011,.106,rubber,0,-.456,.049,radio);
  // Independent operator room, not the burning turbine cabinet.
  // Open-front cutaway. The footing extends through the yard surface into the terrain.
  var ground=valleyHeight(room.position.x,room.position.z);
  var depth=room.position.y-ground+.22;
  var footing=box(9,depth,6.8,MAT.concrete,0,-depth/2,1.7,room);
  var floor=box(8.24,.035,5.96,MAT.grate,0,-.017,1.94,room);
  footing.position.y-=.035;
  box(8.24,3.25,.18,ink,0,1.625,-1.13,room);
  box(8.24,.19,.11,slate,0,.095,-.98,room);
  for(var i=-5;i<6;i++)box(.018,3,.02,slate,i*.79,1.56,-1.024,room);
  var sides=[];
  [-1,1].forEach(function(side){
    var wall=new THREE.Group();room.add(wall);sides.push(wall);
    box(.18,3.25,6.15,slate,4.03*side,1.625,1.855,wall);
    for(var i=0;i<5;i++)box(.035,2.75,.037,ink,3.933*side,1.57,-.66+1.2*i,wall);
    box(.06,.115,6,pale,3.91*side,2.82,1.94,wall);
    box(.29,.16,6.39,ink,4.01*side,3.26,1.85,wall);
    box(.07,.01,4,amber,3.33*side,.01,2.45,room);
    box(.14,3.28,.18,ink,3.93*side,1.64,4.84,wall);
    box(.18,.19,.35,MAT.steel,4.02*side,.095,4.86,room);
    box(.09,.67,.025,amber,3.93*side,.53,4.94,wall);
    box(.97,2.35,.08,slate,3.14*side,1.175,-.97,room);
    box(.12,.29,.06,pale,2.81*side,1.08,-.91,room);
  });
  box(8.32,.18,.69,ink,0,3.26,-.95,room);
  box(7.73,.077,.12,new THREE.MeshBasicMaterial({color:0xe3fbff}),0,2.87,-.88,room);
  box(8.9,.12,.47,MAT.concrete,0,-.10,5.32,room);
  box(8.9,.15,.55,MAT.concrete,0,-.201,5.83,room);
  box(10,.10,3.3,MAT.asphalt,0,-.20,7.68,room);
  box(5.68,.01,.055,amber,0,.01,.86,room);
  var desk=new THREE.Group(),gear=new THREE.Group();room.add(desk,gear);
  walkSign('변전소 제어실  ·  발전기 밖',2.75,.32,0,2.53,-.90,0,desk);
  walkSign('변전소 특고압반실  ·  발전기 밖',3.0,.32,0,2.53,-.90,0,gear);
  walkSign('출입 통제',.73,.193,-3.14,1.56,-.912,0,room,'#994424');
  walkSign('관계자 전용',.73,.193,3.14,1.56,-.912,0,room);
  for(var i=-1;i<=1;i++){
    box(1.55,2.18,.46,slate,1.57*i,1.09,-.67,desk);
    box(1.51,2.08,.06,ink,1.57*i,1.09,-.418,desk);
    box(1.50,.76,.036,slate,1.57*i,.452,-.375,desk);
    for(var n=0;n<6;n++)box(.76,.019,.012,ink,1.57*i,.24+n*.057,-.35,desk);
    box(.034,.18,.037,pale,1.57*i+.643,.68,-.34,desk);
    if(i){
      box(1.45,1.165,.085,ink,i*1.57,1.431,-.35,desk);
    }
  }
  walkSign('WTG 01   /   집전선로 감시',1.38,.185,0,1.962,-.37,0,desk);
  walkSign('원격 개방',.46,.150,-.42,1.01,-.363,0,desk,'#325168');
  // 회선마다 개방 단추가 하나씩 있다
  var keys=[.17,.47].map(function(x,n){
    walkSign(n?'2회선':'1회선',.22,.075,x,1.135,-.350,0,desk,'#24455a');
    box(.215,.150,.03,rubber,x,1.0,-.357,desk);
    return box(.165,.108,.048,amber,x,1.0,-.321,desk);
  });
  var canvas=document.createElement('canvas');canvas.width=960;canvas.height=420;
  var tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  mesh(new THREE.PlaneGeometry(1.39,.615),new THREE.MeshBasicMaterial({map:tex}),0,1.504,-.364,desk);
  var mint='#77f3d9',gold='#ffc569',last='';
  function draw(open){
    if(last===open)return;last=open;
    var c=canvas.getContext('2d');
    c.fillStyle='#061927';c.fillRect(0,0,960,420);c.lineCap='round';c.textBaseline='middle';
    function text(str,x,y,size,color,align){c.textAlign=align||'center';c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.fillText(str,x,y);}
    function path(x,y,x2,y2,color){c.lineWidth=11;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
    text(['두 회선 투입 상태','1회선 개방 응답','두 회선 개방 응답 · 검전 전'][open],480,58,56,open>1?mint:gold);
    text('변전소',84,216,42,'#daeaf6');path(176,160,176,272,'#9daebc');
    [160,272].forEach(function(y,n){
      var cut=open>n,col=cut?'#6f8593':gold;
      path(176,y,250,y,gold);path(250,y,350,y-(cut?52:0),cut?mint:gold);path(366,y,640,y,col);
      text((n+1)+'회선',505,y-34,38,'#c8dfe9');
    });
    path(640,160,640,272,open>1?'#6f8593':gold);path(640,216,694,216,open>1?'#6f8593':gold);
    c.strokeStyle='#e6684f';c.lineWidth=6;c.setLineDash([16,11]);c.strokeRect(700,140,236,152);c.setLineDash([]);
    text('01호기',818,188,46,'#ffffff');text('화재 · 내부 미확인',818,246,27,'#ff9d86');
    text(open>1?'재투입 방지와 검전은 현장에서':'발전기 밖 차단기를 원격으로 엽니다',480,368,44,'#c8dfe9');
    tex.needsUpdate=true;
  }
  // 왼쪽 화면: 어디에서 끊는지 보여 주는 배치도
  walkSign('분리 지점  /  배치도',1.38,.185,-1.57,1.962,-.285,0,desk);
  var plan=document.createElement('canvas');plan.width=1312;plan.height=820;
  var planTex=new THREE.CanvasTexture(plan);planTex.colorSpace=THREE.SRGBColorSpace;planTex.anisotropy=4;
  mesh(new THREE.PlaneGeometry(1.43,.893),new THREE.MeshBasicMaterial({map:planTex}),-1.57,1.41,-.289,desk);
  var drawing=new Image();drawing.onload=function(){plan.getContext('2d').drawImage(drawing,0,0,1312,820);planTex.needsUpdate=true;};
  drawing.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(isolationMap().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1312" height="820" '));

  /* 특고압반실: 회선별 차단기반 둘과 01호기행 케이블 인출반(지점 A) */
  var ral=M(0xc3c8c0,.44,.16,{emissive:0x5c625e,emissiveIntensity:.21}),door=M(0xd2d6cf,.40,.14,{emissive:0x666c67,emissiveIntensity:.21});
  var dark=M(0x20292e,.5,.2),metal=M(0xb4bdc0,.28,.75),copper=M(0xb9713c,.30,.85),redPaint=M(0xb62212,.42,.12),glassy=M(0x0c171d,.08,.35);
  box(8.06,.004,5.86,M(0x6d7c74,.42,.05),0,.0005,1.94,room);
  box(4.95,.006,1.72,M(0x1f3a33,.88,0),0,.005,.55,gear);
  [-.27,1.40].forEach(function(z){box(4.95,.0065,.045,amber,0,.0055,z,gear);});
  function lampMat(c){return new THREE.MeshBasicMaterial({color:c});}
  function dot(r,mat,x,y,z,parent){var o=cyl(r,r,.018,mat,x,y,z,parent,20);o.rotation.x=Math.PI/2;return o;}
  var devices=[],poles=[],clamps=[];
  [-1.6,0,1.6].forEach(function(x,n){
    var g=new THREE.Group();g.position.set(x,0,-.62);gear.add(g);
    box(1.54,2.26,.56,ral,0,1.13,-.02,g);box(1.54,.10,.60,dark,0,.05,0,g);
    walkSign(['집전 1회선 차단기반','집전 2회선 차단기반','01호기행 케이블 · 지점 A'][n],1.40,.165,0,2.145,.272,0,g,n===2?'#7a4a12':'#13374b');
    [-.72,.72].forEach(function(s){box(.012,2.1,.012,dark,s,1.10,.268,g);});
    if(n===2)return cable(g);
    // 위쪽 제어함: 보호계전기, 투입(적)·개방(녹) 표시등
    box(1.40,.42,.03,door,0,1.815,.272,g);
    box(.27,.19,.03,dark,-.46,1.83,.292,g);box(.20,.085,.01,lampMat(0x9be8c4),-.46,1.86,.310,g);
    for(var k=0;k<4;k++)box(.03,.02,.012,metal,-.535+k*.05,1.775,.310,g);
    var on=lampMat(0xff4a35),off=lampMat(0x1c5b3c);
    dot(.036,on,.02,1.85,.296,g);dot(.036,off,.18,1.85,.296,g);
    walkSign('투입',.11,.04,.02,1.785,.290,0,g,'#7f2118');walkSign('개방',.11,.04,.18,1.785,.290,0,g,'#17603f');
    dot(.05,dark,.46,1.83,.296,g);var sel=box(.018,.085,.02,metal,.46,1.83,.312,g);sel.rotation.z=.6;
    // 가운데 문: 접점을 눈으로 확인하는 창과 단로기 조작부, 단선 표시
    box(1.40,.88,.03,door,0,1.135,.272,g);
    box(.42,.30,.02,dark,.38,1.34,.290,g);box(.37,.25,.012,glassy,.38,1.34,.300,g);
    var blade=new THREE.Group();blade.position.set(.27,1.34,.311);g.add(blade);
    box(.22,.022,.008,copper,.11,0,0,blade);
    dot(.018,copper,.27,1.34,.312,g);dot(.018,copper,.49,1.34,.312,g);
    walkSign('개방 확인창',.30,.05,.38,1.145,.291,0,g,'#33474f');
    box(.36,.52,.022,ral,-.28,1.16,.291,g);
    walkSign('단로기',.22,.06,-.28,1.375,.304,0,g,'#33474f');
    walkSign('닫힘',.10,.042,-.385,1.285,.304,0,g,'#7f2118');walkSign('열림',.10,.042,-.175,1.10,.304,0,g,'#17603f');
    dot(.052,metal,-.28,1.16,.312,g);
    var lever=new THREE.Group();lever.position.set(-.28,1.16,.335);g.add(lever);
    box(.036,.23,.026,redPaint,0,.095,0,lever);cyl(.026,.026,.10,redPaint,0,.20,.052,lever,16).rotation.x=Math.PI/2;
    // 자물쇠와 꼬리표
    box(.055,.03,.05,metal,-.28,.985,.315,g);
    var lock=new THREE.Group();lock.position.set(-.28,.935,.345);g.add(lock);
    box(.078,.070,.034,redPaint,0,-.012,0,lock);mesh(new THREE.TorusGeometry(.026,.0075,8,20,Math.PI),metal,0,.024,0,lock);
    box(.128,.176,.005,M(0xf6f4ec,.7,0,{emissive:0x77756e,emissiveIntensity:.2}),.012,-.150,.014,lock).rotation.z=.05;
    walkSign('투입 금지',.120,.052,.014,-.098,.019,0,lock,'#b3231a').rotation.z=.05;
    walkSign('작업자 표기',.112,.032,.011,-.175,.019,0,lock,'#4b565b').rotation.z=.05;
    // 전압 표시기: 세 상
    box(.30,.12,.02,dark,.42,.86,.290,g);
    var volts=[0,1,2].map(function(k){var m=lampMat(0xffa63a);dot(.019,m,.335+k*.085,.875,.303,g);return m;});
    walkSign('전압 표시',.20,.036,.42,.822,.302,0,g,'#33474f');
    // 아래 케이블실
    box(1.40,.52,.03,door,0,.40,.272,g);for(var k=0;k<6;k++)box(.62,.014,.012,dark,0,.26+k*.05,.290,g);
    box(.03,.13,.03,metal,.60,.52,.295,g);box(.03,.15,.03,metal,-.62,1.13,.295,g);
    devices.push({x:x,lever:lever,lock:lock,blade:blade,on:on,off:off,volts:volts});
  });
  // 지점 A: 문을 연 케이블 인출반. 세 상의 종단접속부가 보인다.
  function cable(g){
    box(1.40,.42,.03,door,0,1.815,.272,g);
    walkSign('검전 지점 A',.62,.13,0,1.83,.290,0,g,'#b3231a');
    box(1.36,1.42,.012,dark,0,.86,.264,g);
    [-.69,.69].forEach(function(s){box(.035,1.46,.05,ral,s,.86,.285,g);});
    box(1.40,.04,.05,ral,0,1.585,.285,g);box(1.40,.04,.05,ral,0,.135,.285,g);
    var leaf=box(.03,1.42,.66,door,.72,.86,.60,g);leaf.rotation.y=.10;
    [-.34,0,.34].forEach(function(px,k){
      box(.055,.42,.022,copper,px,1.33,.300,g);
      [1.20,1.45].forEach(function(y){dot(.016,metal,px,y,.318,g);});
      cyl(.030,.036,.055,metal,px,1.10,.312,g,16);
      for(var j=0;j<5;j++)cyl(.050+.010*(j%2),.058+.010*(j%2),.030,redPaint,px,1.045-j*.052,.312,g,18);
      cyl(.036,.036,.26,M(0x7a2018,.5,.05),px,.68,.312,g,16);cyl(.030,.030,.42,dark,px,.36,.312,g,14);
      box(.12,.035,.045,metal,px,.52,.305,g);
      dot(.022,lampMat([0x8a4b2a,0x9aa0a3,0x33383b][k]),px,1.52,.300,g);
      poles.push(new THREE.Vector3(1.6+px,1.10,-.62+.33));
      // 검전 뒤에 거는 단락접지선
      var clamp=new THREE.Group();g.add(clamp);clamps.push(clamp);
      box(.055,.075,.05,metal,px,1.255,.335,clamp);
      tube([[px,1.215,.35],[px*.9,1.0,.43],[px*.45,.62,.45],[.05,.30,.36]],.011,M(0x2f9a5b,.45,.05),clamp);
    });
    box(1.22,.035,.022,copper,0,.215,.300,g);walkSign('접지 모선',.26,.05,-.46,.262,.300,0,g,'#17603f');
  }
  var closed=new THREE.Group();gear.add(closed);
  box(1.40,1.46,.03,door,1.6,.86,-.29,closed);walkSign('접근 불가  ·  검전하지 못함',1.10,.20,1.6,1.12,-.270,0,closed,'#a63523');
  // 특고압 검전기: 절연봉 끝의 검출부가 전압을 알린다
  var arm=tech.userData.parts.elbowR,stick=new THREE.Group();arm.add(stick);stick.position.set(0,-.30,.03);
  cyl(.013,.015,1.02,M(0xe8631c,.4,.05),0,-.40,0,stick,12);cyl(.030,.030,.012,dark,0,-.12,0,stick,18);
  cyl(.024,.024,.11,M(0xf0c419,.4,.05),0,-.95,0,stick,14);cyl(.006,.006,.05,metal,0,-1.03,0,stick,8);
  var sensor=lampMat(0x6cf0b8);cyl(.0255,.0255,.02,sensor,0,-.935,0,stick,14);
  // 특고압반실에서만 쓰는 안면보호구와 절연장갑
  var guard=[];
  ['elbowL','elbowR'].forEach(function(id){
    var h=new THREE.Group();tech.userData.parts[id].add(h);guard.push(h);
    var rubberRed=M(0xb8391f,.62,0);
    cyl(.058,.050,.17,rubberRed,0,-.215,.004,h,16);mesh(new THREE.SphereGeometry(.054,14,10),rubberRed,0,-.325,.012,h).scale.set(.9,1.25,.8);
  });
  var visor=new THREE.Group();tech.userData.head.add(visor);guard.push(visor);
  var shield=mesh(new THREE.CylinderGeometry(.158,.150,.235,24,1,true,-1.15,2.3),new THREE.MeshStandardMaterial({color:0x9fd4c6,roughness:.08,metalness:.1,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false}),0,.055,.012,visor);shield.castShadow=false;
  var meter=document.createElement('canvas');meter.width=900;meter.height=564;
  var signal=new THREE.CanvasTexture(meter);signal.colorSpace=THREE.SRGBColorSpace;signal.anisotropy=4;
  mesh(new THREE.PlaneGeometry(1.43,.893),new THREE.MeshBasicMaterial({map:signal}),1.57,1.41,-.289,desk);
  walkSign('전기팀 회신  /  모의 기록',1.38,.185,1.57,1.962,-.285,0,desk);
  // 같은 기록을 특고압반실 게시판에도 띄운다
  mesh(new THREE.PlaneGeometry(1.0,.627),new THREE.MeshBasicMaterial({map:signal}),-3.12,1.62,-.90,gear);
  var prev='';
  function report(step,unavailable){
    var cache=step+'/'+unavailable;
    if(prev===cache)return;prev=cache;
    var c=meter.getContext('2d');
    c.fillStyle='#061927';c.fillRect(0,0,900,564);
    function row(i,title,value,color){
      c.font='bold 59px sans-serif';c.fillStyle='#c8dfe9';c.fillText(title,40,110+i*131);
      c.fillStyle=color;c.textAlign='right';c.fillText(value,856,110+i*131);
      c.textAlign='left';c.fillStyle='#365868';c.fillRect(36,151+i*131,828,3);
    }
    var mint='#83eed8',warn='#ffcc7c',dim='#b4cadb';
    row(0,'1·2회선 잠금',step>=1?'확인':'미확인',step>=1?mint:dim);
    row(1,'잔류전하',step>=2?'방전함':'미확인',step>=2?mint:dim);
    row(2,'지점 A',step>=3?(unavailable?'검전 불가':'무전압 확인'):'검전 대기',step>=3&&!unavailable?mint:warn);
    row(3,'발전기 안','미확인 · 통제',warn);
    signal.needsUpdate=true;
  }
  return {field:field,room:room,desk:desk,gear:gear,crew:crew,tech:tech,keys:keys,poles:poles,clamps:clamps,closed:closed,
    stick:stick,sensor:sensor,guard:guard,draw:draw,footing:footing,floor:floor,
    sides:sides,devices:devices,report:report};
}
var powerScenes=[
  ['화점','먼저 화재 위치를 확인합니다',7,
   '지휘대가 발전기 번호와 화점, 인원 위치를 확인합니다. 파손된 전선과 떨어지는 부품을 경계하고 접근을 통제합니다.',
   '날개가 멈춰도 전압이 남을 수 있습니다. 이 시연의 차량 위치와 통제선은 안전거리 기준이 아닙니다.','현장 · 통제선 밖'],
  ['통제','통제선 밖에서 운영사에 요청합니다',9,
   '“운영사, 01호기 화재입니다. 전기 담당자를 연결해 주세요. 발전기 밖에서 전원을 분리하고 재투입을 막은 뒤, 확인된 범위를 회신 바랍니다.”',
   '소방대가 화재 구역의 배전반을 직접 열지 않습니다. 지락 시에는 발과 발 사이, 금속부와 지면 사이에도 전압 차이가 생길 수 있습니다.','현장 · 통제선 밖'],
  ['식별','발전기 밖에서 끊을 곳을 찾습니다',12,
   'V100 계열은 고압 개폐장치가 <b>타워 바닥, 곧 발전기 안</b>에 있습니다. 전원 분리 스위치도 나셀과 타워 바닥에 있습니다. 점검할 때 쓰는 이 장치들을 불이 났을 때 조작하러 들어가지 않습니다. 전기 담당자가 단선도에서 01호기로 가는 <b>변전소 쪽 회선</b>을 찾습니다.',
   '회선 두 개는 이해를 돕는 예입니다. 타워 바닥의 개폐장치를 밖에서 원격으로 여는 기능이 있는 단지도 있습니다. 실제 분리 지점은 해당 단지의 단선도와 비상계획으로 확인합니다.','변전소 제어실 · 발전기 밖'],
  ['개방','제어실에서 회선 차단기를 엽니다',9,
   '담당자가 01호기로 가는 집전 1회선과 2회선의 변전소 차단기에 차례로 개방 명령을 보냅니다. 같은 회선에 연결된 다른 발전기도 함께 전력망에서 떨어집니다.',
   '화면의 개방 응답은 차단기 상태 신호이며 검전 결과가 아닙니다. 응답이 없거나 설비 상태와 다르면 통제를 유지합니다.','변전소 제어실 · 발전기 밖'],
  ['잠금','변전소에서 단로기를 열고 잠급니다',12,
   '전기팀이 변전소 특고압반 앞에서 회선마다 단로기를 열고, 열린 상태를 확인합니다. 손잡이에 자물쇠와 꼬리표를 달아 다시 투입하지 못하게 합니다.',
   '잠금장치는 사람이 설비 앞에서 직접 답니다. 제어실 버튼으로는 걸 수 없습니다. 차단기만 열어 두면 원격이나 자동으로 다시 투입될 수 있습니다.','변전소 특고압반실 · 발전기 밖'],
  ['검전','남은 전하를 없애고 지점 A를 검전합니다',13,
   '01호기로 가는 케이블의 변전소 쪽 끝이 지점 A입니다. 보호구를 갖춘 전기팀이 잔류전하를 방전시키고 특고압 검전기로 세 상을 하나씩 확인합니다. 다시 전압이 생길 우려가 있으면 단락접지합니다.',
   '지점 A가 무전압이어도 <b>발전기 안은 확인되지 않았습니다.</b> V100 사양서의 무정전전원장치는 전력망이 끊긴 뒤에도 안전 계통에 약 35분 전기를 공급합니다. 축전지와 콘덴서에는 그 뒤에도 전기가 남을 수 있습니다.','변전소 특고압반실 · 발전기 밖'],
  ['회신','확인한 범위만 지휘대에 전달합니다',8,
   '“운영사 전기팀입니다. 01호기로 가는 두 회선을 변전소에서 분리하고 잠갔습니다. 케이블 지점 A에서만 무전압을 확인했습니다. 발전기 내부는 미확인입니다.” 지휘대가 확인자, 시각, 지점과 조치 내용을 복창하고 기록합니다.',
   '검전 지점 밖의 화재 구역까지 전기가 끊겼다고 추정할 수 없습니다. 붕괴·낙하·연기 위험은 별도로 판단합니다.','현장 · 통제선 밖'],
  ['종료','방수 여부는 별도로 판단합니다',0,
   '전기팀이 확인한 범위와 화점의 위치를 다시 대조합니다. 확인되지 않은 곳은 계속 전압이 걸린 상태로 보고 통제합니다.',
   '무인 방수도 직사 물줄기와 젖은 장비를 통한 감전 위험이 있습니다. 이 모형은 드론의 활선 방수 적합성을 검증하지 않습니다.','현장 · 통제선 밖']
];
var powerEnd=powerScenes.length-1;
var powerSeconds=powerScenes.reduce(function(sum,s){return sum+s[2];},0);
function startElectric(){
  var prior=scenario,heading=nacelle.rotation.y;
  if(incident||!openBoard())return;
  if(!controlSet)controlSet=buildControlSet();
  incident.demo={prior:prior,heading:heading,fire:prior==='none'?'base':prior,paused:false};
  scenario=incident.demo.fire;placeFire(scenario);
  powerStep(0);
}
function electricalSources(keys){
  return '<details class="electroRefs"><summary>근거 자료 보기</summary>'+keys.map(function(key){
    return '<a target="_blank" rel="noopener noreferrer" href="'+SRC[key][1]+'">'+SRC[key][0]+' ↗</a>';
  }).join('')+'<p>제319조는 정전 상태에서 전기작업을 할 때의 기준입니다. 소방대의 진입·방수 허가 기준으로 사용할 수 없습니다.</p></details>';
}
// 어디에서 끊는가: 초록은 발전기 밖의 분리 지점, 빨강은 화재 중 들어가지 않는 발전기 안
function isolationMap(){
  return `<svg viewBox="0 0 328 205" role="img" aria-label="전력망에서 단지 변전소, 집전 두 회선, 01호기로 이어지는 배치도. 변전소의 두 차단기에서 분리하고 잠급니다. 타워 바닥의 개폐장치와 나셀의 변압기, 축전지는 발전기 안에 있어 화재 중 들어가지 않습니다." style="width:100%;display:block;background:#081b2a;border-radius:12px;margin:10px 0">
    <rect width="328" height="205" fill="#081b2a"/>
    <path d="M0 163H328" stroke="#47606e" stroke-width="2"/>
    <rect x="50" y="62" width="92" height="101" rx="7" fill="#0f3a3b" stroke="#77f3d9" stroke-width="2"/>
    <rect x="198" y="8" width="126" height="155" rx="7" fill="#3a1a1c" stroke="#ff8a70" stroke-width="2" stroke-dasharray="6 4"/>
    <path d="M6 112H68M68 96V130M68 96H82M68 130H82M112 96H156V180H246V146M112 130H149V190H286V146" fill="none" stroke="#ffc569" stroke-width="3"/>
    <path d="M82 96L108 82M82 130L108 116" stroke="#77f3d9" stroke-width="4" stroke-linecap="round"/>
    <path d="M265 116V93M265 76V66" stroke="#9daebc" stroke-width="3"/>
    <rect x="212" y="116" width="106" height="30" rx="4" fill="#5b2a26" stroke="#ff8a70"/>
    <rect x="212" y="29" width="106" height="38" rx="4" fill="#5b2a26" stroke="#ff8a70"/>
    <g font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#fff">
      <text x="25" y="101" font-size="11">전력망</text>
      <text x="96" y="54" font-size="13" fill="#77f3d9">변전소 · 여기서 끊음</text>
      <text x="96" y="76" font-size="11">차단기·단로기</text><text x="96" y="153" font-size="11" fill="#77f3d9">잠금 + 꼬리표</text>
      <text x="261" y="23" font-size="11" fill="#ffb09d">01호기 안 · 진입 금지</text>
      <text x="265" y="45" font-size="11">나셀 변압기</text><text x="265" y="60" font-size="11">분리 스위치</text>
      <text x="265" y="87" font-size="11" fill="#ffd0c4">축전지 전원 잔류</text>
      <text x="265" y="129" font-size="11">타워 바닥</text><text x="265" y="142" font-size="11">고압 개폐장치</text>
      <text x="201" y="176" font-size="10.5" fill="#ffc569">땅속 1회선</text><text x="201" y="202" font-size="11" fill="#ffc569">2회선</text>
    </g></svg>`;
}
// The contacts mark voltage differences, not current directions or safe distances.
function contactIllustration(){
  return `<svg viewBox="0 0 328 153" role="img" aria-label="보폭전압은 지면에 놓인 두 발 사이, 접촉전압은 금속을 잡은 손과 지면에 닿은 발 사이의 전압 차이입니다." style="width:100%;display:block;background:#081b2a;border-radius:12px">
    <g stroke="#38566b"><path d="M164 12V141M12 108H152M176 108H316"/></g>
    <g stroke="#c2ddea" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <circle cx="82" cy="21" r="8"/><path d="M82 35V63L66 81 51 102H42M82 63L100 76 113 102H122M61 56L82 37 101 55"/>
      <circle cx="256" cy="21" r="8"/><path d="M256 35V64L246 102H237M256 64L267 102H276M256 38L234 52 209 45M257 39L276 68"/>
    </g>
    <path stroke="#849ead" stroke-width="8" d="M206 12V106"/><path stroke="#ffba70" fill="none" stroke-width="2" stroke-dasharray="4 3" d="M47 108H118M206 45H221V108H244"/>
    <g fill="#ffba70" stroke="#081b2a"><circle cx="47" cy="108" r="5"/><circle cx="118" cy="108" r="5"/><circle cx="206" cy="45" r="5"/><circle cx="244" cy="108" r="5"/></g>
    <g fill="#ffda9d" font-size="13" font-weight="bold" text-anchor="middle"><text x="82" y="135">보폭전압 · 발과 발</text><text x="246" y="135">접촉전압 · 손과 발</text></g>
  </svg>`;
}
function powerFrame(wide){
  var d=incident.demo,i=d.i,a=controlSet,v=THREE.Vector3;
  var f=Math.max(1,1.28/(camera.aspect*Math.tan(camera.fov*Math.PI/360)/Math.tan(47*Math.PI/360)));
  var aim,offset;
  if(a.room.visible){
    var shots=[
      [[0,1.15,.57],[-1.62,.88,4.88]],
      [[.05,1.10,0],[-1.28,.38,3.16]],
      [[-.98,1.14,-.05],[.78,.42,3.72]],
      [[1.30,1.06,.16],[-2.45,.50,2.35]]];
    var shot=wide?[[0,1.14,1.34],[-1.52,2.55,12.42]]:shots[i-2];
    aim=a.room.position.clone().add(new v(...shot[0]));offset=new v(...shot[1]);
  }else if(a.field.visible){
    aim=a.field.localToWorld(new v(1.17,1.16,-.86));
    offset=new v(wide?-5:-3.28,wide?4:1.82,wide?11:7.35).applyQuaternion(a.field.quaternion);
  }else{
    aim=fireFX.position.clone();aim.y+=.98;
    offset=scenario==='base'?new v(21,6,14):scenario==='blade'?new v(17,8,25):new v(24,8,-19);
    if(wide)offset.multiplyScalar(2.1);
  }
  cancelWheelZoom();watchIncident(aim.clone().addScaledVector(offset,f).toArray(),aim.toArray());
  d.wide=!!wide;
  var toggle=board.querySelector('[data-do=frame]');
  if(toggle)toggle.textContent=wide?'기본 시점':'전체 보기';
  revealControlRoom();
}
function revealControlRoom(){
  if(!controlSet||!controlSet.room.visible)return;
  var dx=camera.position.x-controlSet.room.position.x;
  controlSet.sides[0].visible=dx>-3.85;
  controlSet.sides[1].visible=dx<3.85;
}
function powerTime(t){
  return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
}
function powerStep(i){
  var d=incident.demo,s=powerScenes[i],a=controlSet;
  d.i=i;d.sec=0;d.elapsed=powerScenes.slice(0,i).reduce(function(sum,row){return sum+row[2];},0);
  a.room.visible=i>=2&&i<=5;substationHall.visible=!a.room.visible;a.desk.visible=i<4;a.gear.visible=i>=4;a.field.visible=i===1||i===6;
  var name={base:'하부 전기실',blade:'블레이드',nacelle:'나셀'}[d.fire],blocked=d.unavailable&&i>=6;
  note.textContent=['01호기 · '+name+' 화재  /  전원 미확인','소방대 · 통제선 외부  /  배치 예시','변전소 제어실(발전기 밖) · 단선도 확인','변전소 제어실(발전기 밖) · 회선 차단기 개방','변전소 특고압반실(발전기 밖) · 단로기 잠금','변전소 특고압반실(발전기 밖) · 지점 A 검전','소방대 · 무전 복창 및 기록',name+' 화재  /  방수 보류'][i];
  var title=blocked?(i===6?'검전 불가를 지휘대에 알립니다':'확인할 수 없어 통제를 유지합니다'):s[1];
  var body=blocked?'“전기팀 보고. 지정 지점 A에 안전하게 접근할 수 없어 검전하지 못했습니다.” 전원이 살아 있다고 보고 통제와 방수 보류를 유지합니다.':s[3];
  var last=i===powerEnd;
  board.innerHTML=caseBar('전원 차단 행동 시연')+
    '<div class="powerFlow">'+powerScenes.map(function(row,n){return '<span class="'+(n===i?'current':n<i?'done':'')+'">'+row[0]+'</span>';}).join('')+'</div>'+
    '<div class="powerProgress"><i></i></div><div class="powerClock"><b>'+(i+1)+' / '+powerScenes.length+' · '+s[0]+'</b><span></span></div><h2>'+title+'</h2><p class="powerWhere">'+s[5]+'</p>'+
    '<b id="switchStatus" role="status"></b>'+
    '<div class="drillActions"><button data-do="frame">전체 보기</button><button data-do="rewind">'+(last?'처음부터':'장면 반복')+'</button>'+
    (!last?'<button class="primary" data-do="pause">'+(d.paused?'계속 재생':'일시 정지')+'</button><button data-do="next">다음 단계</button>':'<button data-do="exit">종료</button>')+'</div>'+
    '<p>'+body+'</p>'+(i===2?isolationMap():'')+
    (i>=5?'<button class="powerAlt" data-do="branch">'+(d.unavailable?'검전 가능 사례 보기':'검전 불가 사례 보기')+'</button>':'')+
    '<div class="electroRisk">'+s[4]+'</div>'+
    (i===1?contactIllustration():last&&!blocked?'<p>격리 상태로 비교하려면 아래에서 화점 격리를 가정한 뒤 현장 대응에서 '+(scenario==='base'?'펌프차':'드론')+' 모의 방수를 선택하세요.</p><button class="primary" data-do="apply">화점 격리 가정 후 장비 시연</button>':'')+
    '<div class="context">교육용 모형입니다. 재생 시간은 실제 소요 시간과 다릅니다. 현장에서는 기종별 비상계획, 현장 지휘와 소속 기관 절차를 따르세요.</div>'+
    electricalSources(['v100','switchV110','feeder','navarra','fireWind','powerRule','windLock','stored','arcWind','stepTouch','fireStream','remoteJet']);
  d.meter=board.querySelector('.powerProgress i');d.clock=board.querySelector('.powerClock span');d.status=ui('switchStatus');
  posePower();powerFrame(false);focusRecord();
}
function posePower(){
  var d=incident.demo,t=d.sec,i=d.i,a=controlSet,now=d.elapsed+t;
  d.meter.style.transform='scaleX('+(now/powerSeconds)+')';
  var time=powerTime(now)+' / '+powerTime(powerSeconds);
  if(d.clock.textContent!==time)d.clock.textContent=time;
  var msg='화점 관찰 · 방수 보류';
  if(a.field.visible||a.room.visible){
    var ff=a.field.visible,g=ff?a.crew:a.tech,parts=g.userData.parts,gear=a.gear.visible&&a.room.visible;
    a.guard.forEach(function(o){o.visible=gear;});
    var hand=0,reach=-1.05,bend=-.748;
    if(ff||!gear){
      // 약 초속 1.2 m의 빠른 걸음으로 들어온다
      var u=i===1?smooth(.2,2.35,t):i===2?smooth(.2,2.1,t):1,dist=ff?2.62:2.26;
      g.position.set(ff?.17:.53,0,(ff?.06:.205)-(ff?dist:-dist)*(1-u));g.rotation.y=ff?0:Math.PI;
      demoStride(g,u*dist,4*u*(1-u),0,0,0);
      if(!ff)a.stick.visible=false;
    }else{
      // 걸음을 옮길 자리: 1회선 앞 → 2회선 앞 → 지점 A 앞
      var from=i===4?-3.0:-.50,mid=i===4?-2.10:1.00,to=i===4?-.50:1.68;
      var p=smooth(.15,i===4?1.0:1.75,t),phase=i===5&&!d.unavailable?clamp((t-5.2)/1.25,0,2.99):0,k=Math.floor(phase),
        q=i===4?smooth(5.2,6.5,t):(Math.max(0,k-1)+(k?smooth(0,.32,phase-k):0))/2,side=mid-from,next=to-mid;
      // 검전은 봉 길이만큼 물러서서, 상마다 옆으로 한 걸음씩 옮겨 가며 한다
      g.position.set(from+side*p+next*q,0,i===4?.215:.215+.885*p);
      var hit=i===5&&!d.unavailable?smooth(4.9,5.2,t)-smooth(8.9,9.3,t):0;
      g.rotation.y=Math.PI-.30*hit;
      demoStride(g,side*p+next*q,Math.max(4*p*(1-p),i===4?4*q*(1-q):k?.55*(1-smooth(.2,.4,phase-k)):0),0,0,-1.36);
      a.stick.visible=i===5&&!d.unavailable&&t>1.6&&t<10.2;
      if(i===5){hand=d.unavailable?0:hit;reach=-1.56;bend=-.10;}
    }
    if(ff){hand=i===1?smooth(2.4,3.1,t)-smooth(7.7,8.5,t):smooth(.4,1.0,t)-smooth(6.7,7.5,t);reach=-.51;bend=-2.27;}
    else if(i===3)hand=Math.max(smooth(1.3,1.9,t)-smooth(2.6,3.1,t),smooth(3.7,4.2,t)-smooth(5.0,5.6,t));
    else if(i===4)[[1.0,4.7],[6.4,10.2]].forEach(function(w){var h=smooth(w[0],w[0]+.45,t)-smooth(w[1]-.5,w[1],t);if(h>hand){hand=h;reach=-1.22+.24*smooth(w[0]+1.2,w[0]+2.1,t);bend=-.42;}});
    var arm=parts.armR,elbow=parts.elbowR;
    arm.rotation.x=THREE.MathUtils.lerp(arm.rotation.x,reach,hand);
    elbow.rotation.x=THREE.MathUtils.lerp(elbow.rotation.x,bend,hand);
    arm.rotation.z*=1-hand;
    g.userData.head.rotation.y=ff?-.27*hand:gear?-.16:.44*(i===2?smooth(.2,2.1,t):1);
    if(ff)msg=i===1?(t<2.4?'통제선 밖으로 이동':'무전 · 발전기 밖 전원 분리 요청'):
      d.unavailable?'접근 불가 · 전압 미확인':t<4?'무전 수신 · 지점 A만 확인':'지휘대 복창 · 발전기 안은 통제 유지';
    else{
      var opened=i>3?2:i===3?(t>=4.6?2:t>=2.3?1:0):0;
      var turned=[0,1].map(function(n){return i>4?1:i===4?smooth(n?7.0:1.6,n?7.8:2.4,t):0;});
      var locked=[0,1].map(function(n){return i>4||(i===4&&t>=(n?8.8:3.4));});
      var both=locked[0]&&locked[1],discharged=i===5&&t>=4.4&&!d.unavailable,reported=i===5&&t>=9.2;
      a.devices.forEach(function(v,n){
        v.lever.rotation.z=-1.57*turned[n];v.blade.rotation.z=.95*turned[n];v.lock.visible=locked[n];
        v.on.color.setHex(0x54201a);v.off.color.setHex(0x4dff9d);
        v.volts.forEach(function(m){m.color.setHex(turned[n]>.5?0x3a3226:0xffa63a);});
      });
      a.closed.visible=!!d.unavailable;
      a.clamps.forEach(function(c,n){c.visible=i===5&&!d.unavailable&&t>=10.3+n*.35;});
      a.draw(opened);
      a.report(reported?3:discharged?2:both?1:0,d.unavailable);
      a.keys.forEach(function(key,n){var s=n?4.2:1.9;key.position.z=-.321-.018*(i===3?smooth(s,s+.25,t)-smooth(s+.45,s+.8,t):0);});
      msg=i===2?(t<4?'01호기 단선도 대조':'발전기 밖 분리 지점 · 변전소 두 회선'):
        i===3?['1회선 개방 명령','1회선 개방 응답 · 2회선은 아직 연결','두 회선 개방 응답 · 검전 전'][opened]:
        i===4?(both?'두 회선 잠금·꼬리표 확인':t>=6.4?'2회선 단로기 개방 · 잠금 중':locked[0]?'1회선 잠금 · 2회선으로 이동':t>=2.4?'1회선 단로기 열림 확인':'1회선 단로기 여는 중'):
        d.unavailable?'검전 불가 · 통제 유지':
        reported?(t>=10.3?'지점 A 무전압 · 단락접지 설치':'지점 A 무전압 확인 · 발전기 안은 미확인'):
        discharged?'검전기로 세 상을 하나씩 확인 중':'절연 보호구 확인 · 잔류전하 방전 중';
    }
  }else if(i===powerEnd)msg=d.unavailable?'검전 불가 · 통제 유지':'검전 회신은 방수 허가가 아닙니다';
  if(d.status.textContent!==msg)d.status.textContent=msg;
}
function tickElectric(dt){
  var d=incident.demo;
  if(d.paused||d.i===powerEnd||document.hidden)return;
  d.sec+=dt;
  if(d.sec>=powerScenes[d.i][2])powerStep(d.i+1);
  else posePower();
}
