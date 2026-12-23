/* ================= 무인파괴방수차 =================
   제조사 영상(진우에스엠씨 JWF K210A, 천안서북소방서 차량)의 앞·옆·뒤·위 모습을 보고 비례를 맞췄다.
   좌표는 차량 기준(m). 앞이 +z, 바닥이 y=0. 뒤쪽 선회대에 3단 붐, 굴절 붐, 파괴노즐이 이어진다. */
var crusher=new THREE.Group();crusher.name='무인파괴방수차';
crusher.position.set(-4.2,.096,22.9);crusher.rotation.y=-.1;scene.add(crusher);
var crush={k:0,on:false,legs:[],ext:0,socket:new THREE.Object3D(),spot:new THREE.Vector3(.4,.36,6.4)};
box(6.8,.125,12.4,MAT.concrete,-4.2,.032,22.9,scene).rotation.y=-.1;
(function buildCrusher(){
  var C=carMaterials(),paint=coat('e03a10',.25,.18),red=coat('ae0619',.22,.1),steel=coat('9aa1a6',.42,.45),pale=coat('c9ced1',.34,.35),
    coal=coat('39414a',.42,.22),lime=coat('d9f21e',.35,.05),orange=coat('e8590c',.3,.2),hose=coat('17191b',.72,.02);
  var K=carKit(crusher,'파괴방수차 차체');
  function decal(p,m,w,h,x,y,z,ry,rx){var o=badge(p,m,w,h,x,y,z,ry,rx);o.userData.keepSeparate=true;return o;}
  // 바닥 그늘
  var shade=marking(128,128,function(c){var t=c.createRadialGradient(64,64,6,64,64,64);t.addColorStop(0,'#101822ed');t.addColorStop(.64,'#101822ad');t.addColorStop(1,'#10182200');c.fillStyle=t;c.fillRect(0,0,128,128);});
  shade.color.setHex(0x010101);shade.roughness=1;shade.metalness=0;
  decal(crusher,shade,4.0,12.6,0,.013,0,0,-Math.PI/2).userData.noIso=true;
  // 글자와 띠
  function plate(w,h,bg,text,size,color,italic){return marking(w,h,function(c){if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h);}writing(c,text,w/2,h*.54,size,color,italic);});}
  function chequer(n){return marking(n*96,84,function(c,w,h){c.fillStyle='#a60018';c.fillRect(0,0,w,h);c.fillStyle='#ebff24';
    for(var j=0;j<2;j++)for(var k=-1;k<=n;k++){var x=k*96+j*54,y=j*h/2;c.beginPath();c.moveTo(x,y);c.lineTo(x+50,y);c.lineTo(x+64,y+h/2);c.lineTo(x+14,y+h/2);c.fill();}});}
  function hazard(w,h,step,a,b){return marking(w,h,function(c){c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle=b;c.lineWidth=step*.5;
    for(var i=-h;i<w+h;i+=step){c.beginPath();c.moveTo(i,h+9);c.lineTo(i+h,-9);c.stroke();}});}
  var bandS=chequer(4),bandL=chequer(9),post=hazard(80,440,74,'#17181a','#e8ff1c'),beam=hazard(300,64,58,'#b80c1f','#eeff26'),rearBand=hazard(640,120,96,'#b80c1f','#eeff26');
  [bandS,bandL,post,beam,rearBand].forEach(function(m){m.transparent=false;m.depthWrite=true;});
  var number=marking(512,300,function(c){numberMark(c,256,158,230);});
  var station=plate(640,110,null,'영광소방서',84,'#fff'),front=plate(560,110,null,'전남광주소방',80,'#fff'),visor=plate(900,80,null,'전남광주소방      119',52,'#fff');
  var warn=plate(260,64,'#e8ff1c','머리 조심',44,'#16181a'),ground=plate(170,230,'#e8ff1c','지반',62,'#16181a');
  // 뼈대, 연료통, 하부 상자
  K.box(C.black,.92,.27,9.7,0,.80,-.05);
  [-1,1].forEach(function(s){
    K.round(paint,.36,.62,1.72,.03,s*1.05,.77,2.12);K.round(paint,.36,.50,.44,.03,s*1.05,.72,-.12);K.round(paint,.36,.56,1.10,.03,s*1.05,.86,-3.62);
    [2.52,1.74,-.12,-3.62].forEach(function(z){K.round(C.chrome,.03,.09,.12,.01,s*1.235,.86,z);K.round(C.black,.03,.035,.07,.008,s*1.25,.86,z);});
    K.box(C.seam,.008,.60,.009,s*1.232,.77,2.13);
    for(var z of [2.75,1.40,-3.35])K.round(C.amber,.018,.044,.108,.008,s*1.236,.53,z);
    decal(crusher,bandS,1.70,.15,s*1.236,1.08-.03,2.12,s*Math.PI/2);
  });
  // 운전실: 둥근 모서리, 검은 앞유리, 가로 그릴, 범퍼
  K.round(paint,2.44,1.05,1.94,.05,0,1.505,4.13);K.round(paint,2.35,1.02,1.72,.07,0,2.50,4.02);K.round(C.black,2.36,.20,1.62,.05,0,.96,4.12);
  shellPatch(crusher,[[1.02,5.10,1.19,.05],[1.10,5.135,1.205,.07],[1.60,5.16,1.21,.08],[1.94,5.14,1.205,.08],[2.02,5.09,1.19,.07]],paint).userData.keepSeparate=true;
  var pane=coat('0d1417',.13,.25);finish(pane,[.42,0,.04,0]);
  var glass=shellPatch(crusher,[[2.03,5.115,1.17,.10],[2.40,5.03,1.16,.11],[2.80,4.93,1.14,.11],[2.90,4.90,1.13,.11]],pane);glass.userData.keepSeparate=true;
  shellPatch(crusher,[[2.84,4.99,1.13,.10],[2.92,5.00,1.13,.10],[3.03,4.93,1.10,.10]],C.black).userData.keepSeparate=true;
  decal(crusher,visor,1.75,.13,0,2.935,5.018);
  decal(crusher,front,.86,.17,0,1.885,5.168);
  // 검은 V자 그릴과 위아래 체커 띠, 와이퍼
  var face=new THREE.Shape([[-.98,1.67],[0,1.61],[.98,1.67],[.80,1.27],[0,1.21],[-.80,1.27]].map(function(p){return new THREE.Vector2(p[0],p[1]);}));
  K.add(C.seam,new THREE.ExtrudeGeometry(face,{depth:.02,bevelEnabled:false}),0,0,5.158);
  for(var i=0;i<5;i++)[-1,1].forEach(function(s){K.round(C.black,.90-.040*i,.034,.05,.010,s*(.45-.02*i),1.590-.078*i,5.186,.40,0,s*.06);});
  [-1,1].forEach(function(s){decal(crusher,bandS,.98,.095,s*.49,1.715,5.184).rotation.z=s*.061;decal(crusher,bandS,.82,.085,s*.41,1.175,5.176).rotation.z=s*.075;});
  K.round(C.chrome,.34,.085,.03,.012,0,1.47,5.222);K.add(C.chrome,new THREE.CylinderGeometry(.088,.088,.03,6),0,1.48,5.230,Math.PI/2);
  [-1,1].forEach(function(s){K.tube(C.black,.011,[[s*.42+.35,2.05,5.150],[s*.42+.10,2.12,5.130],[s*.42-.38,2.20,5.105]]);K.rod(C.black,.024,.03,'z',s*.42+.35,2.04,5.145,12);});
  K.round(paint,2.46,.40,.36,.07,0,.80,4.98);K.round(C.black,1.5,.13,.20,.03,0,.55,5.02);
  decal(crusher,plate(300,90,'#fbf9ed','영광 119',58,'#202329'),.46,.14,0,.80,5.166);
  [-1,1].forEach(function(s){
    // 전조등
    K.round(C.black,.42,.22,.06,.03,s*.95,.82,5.145);roundLamp(K,C,s*.86,.83,5.14,.078);roundLamp(K,C,s*1.04,.83,5.13,.064);
    K.round(C.red,.13,.075,.03,.012,s*.43,.80,5.17);K.round(C.lens,.16,.05,.03,.012,s*.95,.665,5.155);K.round(C.amber,.05,.15,.05,.012,s*1.19,.83,5.06);
    K.add(C.black,new THREE.TorusGeometry(.045,.013,8,20),s*.56,.56,5.12,0,Math.PI/2);
    // 옆 유리, 문 이음선, 손잡이, 발판
    K.round(C.seam,.012,.62,.98,.04,s*1.178,2.50,4.22);K.round(C.glass,.014,.55,.90,.04,s*1.184,2.50,4.22);
    K.round(C.seam,.012,.50,.34,.03,s*1.178,2.52,3.44);K.round(C.glass,.014,.44,.28,.03,s*1.184,2.52,3.44);
    [[3.70,1.72,.009,1.32],[4.82,1.72,.009,1.30]].forEach(function(r){K.box(C.seam,.008,r[3],r[2],s*1.222,r[1],r[0]);});
    K.box(C.seam,.008,.009,1.12,s*1.222,1.07,4.26);
    K.round(C.black,.05,.045,.17,.012,s*1.235,1.66,3.86);
    K.tube(C.chrome,.014,[[s*1.215,1.35,3.60],[s*1.275,1.42,3.60],[s*1.275,2.30,3.60],[s*1.215,2.38,3.60]]);
    for(var j=0;j<3;j++)K.round(j?C.black:C.alu,.30,.03,.46,.01,s*1.03,.42+.21*j,4.62-.02*j);
    decal(crusher,bandS,1.30,.13,s*1.226,1.42,4.24,s*Math.PI/2);
    // 큰 주황 거울
    K.tube(C.black,.020,[[s*1.10,2.86,4.86],[s*1.34,2.88,5.06],[s*1.46,2.80,5.08]]);K.tube(C.black,.018,[[s*1.18,1.96,4.84],[s*1.36,1.94,5.02],[s*1.46,2.02,5.06]]);
    K.round(paint,.24,.66,.14,.05,s*1.50,2.44,5.08);K.round(C.mirror,.19,.58,.012,.004,s*1.50,2.44,5.005);
    // 앞바퀴 펜더
    var arch=[];for(j=0;j<=16;j++){var t=j*Math.PI/16;arch.push([s*1.16,.50+.60*Math.sin(t),3.86+.63*Math.cos(t)]);}K.tube(C.black,.055,arch);
  });
  K.tube(C.black,.016,[[-1.05,2.98,4.95],[-1.32,3.02,5.22],[-1.46,2.90,5.32]]);var cone=new THREE.SphereGeometry(.13,20,12);cone.scale(1,.5,1);K.add(C.black,cone,-1.48,2.84,5.33);
  // 지붕 경광등
  [-1,1].forEach(function(s){
    K.round(C.black,.52,.05,.25,.02,s*.68,3.06,4.42);K.round(s<0?truckBeaconMat:truckBlueMat,.48,.15,.21,.05,s*.68,3.16,4.42);K.round(C.chrome,.05,.16,.215,.01,s*.68,3.16,4.42);
    K.rod(C.black,.012,.22,'y',s*1.02,3.12,4.02,8);var bulb=new THREE.SphereGeometry(.06,14,10);K.add(C.lens,bulb,s*1.02,3.24,4.02);
  });
  // 적재함: 앞 칸, 스태빌라이저 틈, 뒤 칸, 낮은 뒤 갑판
  K.round(paint,2.48,1.98,2.20,.03,0,2.03,2.09);K.round(coal,2.10,1.86,.72,.02,0,1.98,.62);K.round(paint,2.48,1.90,1.82,.03,0,2.07,-.68);
  K.round(paint,2.48,.90,3.52,.03,0,1.62,-3.36);
  [[2.20,2.09],[1.82,-.68]].forEach(function(r){K.box(C.alu,2.36,.02,r[0]-.06,0,3.032,r[1]);[-1,1].forEach(function(s){K.round(C.alu,.07,.09,r[0],.02,s*1.215,3.05,r[1]);K.box(red,.006,.018,r[0],s*1.252,3.05,r[1]);});});
  K.box(C.alu,2.38,.02,3.46,0,2.078,-3.36);[-1,1].forEach(function(s){K.round(C.alu,.07,.12,3.52,.02,s*1.215,2.09,-3.36);K.box(red,.006,.020,3.52,s*1.252,2.10,-3.36);});
  for(i=0;i<7;i++)for(var x of [-.86,-.43,0,.43,.86]){if(i!==3)K.round(coal,.055,.006,.18,.002,x,3.045,2.98-i*.60);}
  for(i=0;i<5;i++)for(x of [-.95,.95])K.round(coal,.055,.006,.24,.002,x,2.092,-1.90-i*.62);
  [[.55,2.35],[-.55,1.55],[0,-.70]].forEach(function(r){K.rod(C.alu,.25,.06,'y',r[0],3.07,r[1],28);K.rod(C.chrome,.03,.04,'y',r[0],3.11,r[1],12);});
  K.round(pale,.34,.22,.78,.04,.82,3.15,-.70);
  // 조명탑(접힘)
  K.rod(C.alu,.045,1.15,'z',-.92,3.13,2.2);K.round(C.black,.10,.13,.34,.02,-.92,3.17,1.58);[1.50,1.66].forEach(function(z){K.round(C.lens,.03,.09,.12,.01,-.98,3.17,z);});
  // 측면 셔터, 표식
  [-1,1].forEach(function(s){
    var a=s*Math.PI/2;
    [[2.06,1.78],[-.66,1.46]].forEach(function(r,n){
      K.round(C.seam,.02,1.40,r[1]+.10,.01,s*1.238,1.98,r[0]);K.add(C.alu,rollShutter(r[1],1.32),s*1.252,1.98,r[0],0,a);
      [-1,1].forEach(function(e){K.round(C.alu,.03,1.40,.035,.006,s*1.25,1.98,r[0]+e*(r[1]/2+.02));});
      K.round(C.alu,.03,.05,r[1]+.08,.006,s*1.252,2.67,r[0]);K.rod(C.chrome,.012,r[1]*.6,'z',s*1.285,1.38,r[0]);
      [-.36,.36].forEach(function(e){K.round(C.black,.03,.05,.09,.01,s*1.262,1.355,r[0]+e*r[1]);});
    });
    decal(crusher,number,1.18,.69,s*1.272,2.02,2.06,a);
    decal(crusher,station,1.30,.22,s*1.247,2.85,2.06,a);
    decal(crusher,bandL,1.80,.15,s*1.247,2.86,-.68,a);
    decal(crusher,bandL,3.30,.15,s*1.247,1.30,-3.36,a);
    // 뒤 갑판 아래 상자와 송수구
    K.box(C.seam,.008,.62,.009,s*1.243,1.62,-3.0);K.round(C.chrome,.03,.09,.13,.01,s*1.25,1.72,-3.16);
    K.round(pale,.02,.34,.40,.01,s*1.245,.90,-3.62);K.rod(C.chrome,.075,.10,'x',s*1.27,.88,-3.62,22);K.rod(C.black,.055,.115,'x',s*1.275,.88,-3.62,18);
    // 바퀴
    [[3.86,true],[-1.30,false],[-2.62,false]].forEach(function(w){
      var z=w[0],f=w[1],h=.50;
      if(!f)K.rod(C.rubber,.495,.29,'x',s*.70,h,z,40);
      K.rod(C.rubber,.50,.31,'x',s*1.045,h,z,48);K.rod(C.seam,.335,.02,'x',s*1.196,h,z,36);
      K.add(C.alu,new THREE.TorusGeometry(.305,.028,10,40),s*1.198,h,z,0,Math.PI/2);
      K.rod(f?C.alu:steel,.275,.02,'x',s*(f?1.20:1.13),h,z,36);K.rod(f?C.chrome:C.alu,.135,f?.09:.16,'x',s*(f?1.225:1.19),h,z,28);K.rod(C.black,.075,.05,'x',s*1.27,h,z,20);
      for(var j=0;j<10;j++){var t=j*Math.PI/5;K.rod(C.chrome,.018,.045,'x',s*(f?1.215:1.145),h+.20*Math.cos(t),z+.20*Math.sin(t),8);
        K.rod(C.seam,.030,.012,'x',s*(f?1.212:1.142),h+.245*Math.cos(t+.31),z+.245*Math.sin(t+.31),10);}
      if(!f){var arch=[];for(j=0;j<=14;j++){t=j*Math.PI/14;arch.push([s*1.20,.50+.575*Math.pow(Math.sin(t),.6),z+.60*Math.cos(t)]);}K.tube(C.black,.035,arch);}
      K.round(C.rubber,.34,.40,.03,.01,s*1.03,.40,z-.62);
    });
  });
  K.rod(C.black,.08,2.0,'x',0,.50,3.86);[-1.30,-2.62].forEach(function(z){K.rod(C.black,.09,2.0,'x',0,.50,z);var d=new THREE.SphereGeometry(.22,20,14);K.add(C.black,d,0,.50,z);});
  K.rod(C.black,.05,4.6,'z',0,.56,1.2);K.rod(C.rubber,.15,.9,'x',.1,.46,.95,24);
  // 뒤: 조작반, 후미등, 사다리, 빗금띠
  decal(crusher,rearBand,2.40,.40,0,1.02,-5.135,Math.PI);
  K.round(pale,.78,.52,.02,.01,.62,1.70,-5.125);K.round(C.black,.34,.22,.02,.01,.62,1.76,-5.14);K.round(coal,.60,.07,.02,.01,.62,1.52,-5.14);
  for(i=0;i<6;i++)K.rod(i===5?C.red:C.chrome,.017,.03,'z',.38+i*.095,1.525,-5.155,10);
  [-1,1].forEach(function(s){
    K.round(C.black,.30,.13,.05,.02,s*.98,.72,-5.14);[C.red,C.amber,C.lens].forEach(function(m,n){K.round(m,.075,.09,.05,.01,s*(1.08-.10*n),.72,-5.16);});
    K.tube(C.chrome,.022,[[-.62+s*.19,.95,-5.16],[-.62+s*.19,1.02,-5.24],[-.62+s*.19,2.72,-5.24],[-.62+s*.19,2.86,-5.12],[-.62+s*.19,2.84,-4.86],[-.62+s*.19,2.10,-4.80]]);
  });
  for(i=0;i<5;i++)K.round(C.alu,.38,.032,.05,.008,-.62,1.06+i*.255,-5.24);
  K.round(C.black,2.34,.20,.10,.02,0,.72,-5.08);K.round(C.alu,2.2,.10,.08,.02,0,.46,-5.08);[-.7,.7].forEach(function(x){K.round(C.black,.09,.44,.05,.01,x,.60,-5.05);K.box(C.black,.08,.10,.5,x,.74,-4.84);});
  K.done(true);
  var wheels=[];[-1,1].forEach(function(s){[3.86,-1.30,-2.62].forEach(function(z){wheels.push({x:s*1.045,y:.50,z:z,r:.50,width:.31});});});tyreTread(crusher,wheels,36);

  // 스태빌라이저 네 개: 옆으로 밀려 나온 뒤 다리가 내려와 바닥을 누른다
  [[.62,1.62,1],[-4.72,1.46,1]].forEach(function(r){[-1,1].forEach(function(s){
    var arm=new THREE.Group(),leg=new THREE.Group();arm.position.set(0,0,r[0]);crusher.add(arm);arm.add(leg);
    var k=carKit(arm,'스태빌라이저'),y=r[1];
    k.round(steel,1.62,.22,.20,.015,s*.30,y+.02,0);k.round(orange,.24,1.50,.30,.02,s*1.10,y-.02,0);k.round(C.black,.26,.05,.32,.01,s*1.10,y+.75,0);
    k.round(C.red,.02,.09,.09,.008,s*1.226,y+.48,0);k.done(true);
    decal(arm,post,.22,1.16,s*1.224,y-.12,0,s*Math.PI/2);
    decal(arm,ground,.16,.20,s*1.228,y+.62,0,s*Math.PI/2);
    [1,-1].forEach(function(e){decal(arm,beam,.92,.13,s*.52,y+.03,e*.104,e>0?0:Math.PI);decal(arm,warn,.30,.10,s*.80,y+.03,e*.107,e>0?0:Math.PI);});
    var l=carKit(leg,'스태빌라이저 다리');l.round(steel,.15,1.36,.17,.01,s*1.10,y-.06,0);l.rod(C.chrome,.055,.14,'y',s*1.10,y-.79,0,16);l.rod(coal,.19,.05,'y',s*1.10,y-.87,0,28);l.done(true);
    crush.legs.push({arm:arm,leg:leg,s:s,drop:y-.895});
  });});

  // 선회대와 기둥
  var turn=crush.turn=new THREE.Group();turn.position.set(0,2.09,-2.9);crusher.add(turn);
  var t=carKit(turn,'선회대');
  t.rod(coal,.64,.10,'y',0,.05,0,48);t.rod(steel,.58,.16,'y',0,.17,0,48);for(i=0;i<20;i++){var q=i*Math.PI/10;t.rod(C.chrome,.018,.04,'y',.60*Math.cos(q),.115,.60*Math.sin(q),6);}
  t.round(steel,.78,.46,.92,.03,0,.46,-.08);
  [-1,1].forEach(function(s){t.round(steel,.09,1.10,.62,.03,s*.33,1.02,-.36,-.34);t.round(pale,.02,.40,.36,.01,s*.40,.52,-.05);t.rod(C.black,.10,.05,'x',s*.385,1.40,-.55,24);});
  t.round(C.black,.24,.34,.36,.03,.50,.52,.12);t.round(C.alu,.26,.20,.30,.02,-.52,.42,.10);t.tube(hose,.045,[[-.42,.30,.35],[-.52,.80,.05],[-.40,1.30,-.42],[-.30,1.52,-.30]]);t.done(true);
  // 붐: 단마다 겹쳐 있다가 밀려 나온다. 회전축이 원점이고 +z로 뻗는다.
  var boom=crush.boom=new THREE.Group();boom.position.set(0,1.42,-.55);turn.add(boom);crush.sect=[];
  [[.46,.58,5.7,0],[.35,.45,5.4,.24],[.25,.34,5.1,.46]].forEach(function(r,n){
    var g=new THREE.Group();boom.add(g);crush.sect.push(g);
    var k=carKit(g,'붐 '+(n+1)+'단'),L=r[2],z=L/2+r[3]-(n?0:.12);
    k.round(n?pale:steel,r[0],r[1],L,.03,0,0,z);
    k.round(coal,r[0]+.03,r[1]+.03,.12,.015,0,0,z+L/2-.06);
    [-1,1].forEach(function(s){k.box(lime,.004,.055,L-.5,s*(r[0]/2+.003),r[1]/2-.07,z);});
    // 옆으로 지나는 송수관
    k.rod(C.alu,.055-.007*n,L-.3,'z',-(r[0]/2+.075),-.05+.05*n,z);
    for(var j=0;j<4;j++)k.round(C.black,.11,.13,.05,.01,-(r[0]/2+.05),-.05+.05*n,z-L/2+.5+j*(L-1)/3);
    if(!n){k.rod(C.black,.13,.56,'x',0,0,0,24);k.round(coal,.30,.10,.9,.02,0,r[1]/2+.05,1.0);}
    k.done(true);
  });
  var side=marking(1024,120,function(c){writing(c,'영광소방서',250,64,74,'#1f4fae');writing(c,'119',560,62,88,'#d3131f',true);writing(c,'21 M',820,64,74,'#1f4fae');});
  [-1,1].forEach(function(s){decal(crush.sect[0],side,2.9,.33,s*.2335,-.04,2.35,s*Math.PI/2);});
  // 기복 실린더
  crush.lift=new THREE.Group();crush.lift.position.set(0,.36,.40);turn.add(crush.lift);crush.rod=new THREE.Group();crush.lift.add(crush.rod);
  var c1=carKit(crush.lift,'기복 실린더');c1.rod(coal,.10,1.0,'z',0,0,.50,24);c1.rod(C.black,.12,.08,'z',0,0,1.0,24);c1.done(true);
  var c2=carKit(crush.rod,'기복 실린더 봉');c2.rod(C.chrome,.055,1.3,'z',0,0,-.65,20);c2.rod(steel,.10,.2,'x',0,0,0,20);c2.done(true);
  // 굴절 붐과 파괴노즐
  var jib=crush.jib=new THREE.Group();crush.sect[2].add(jib);jib.position.set(0,0,5.62);
  var a=carKit(jib,'굴절 붐');
  a.rod(coal,.17,.42,'x',0,0,0,28);a.round(steel,.24,.28,1.25,.04,0,.02,.62);a.round(steel,.17,.19,.85,.03,0,.0,1.45);
  var hump=new THREE.SphereGeometry(.19,22,14);hump.scale(.62,.75,2.0);a.add(pale,hump,0,.17,.62);
  a.rod(coal,.05,.72,'z',0,-.20,.46,18);a.rod(C.chrome,.028,.52,'z',0,-.18,1.02,14);
  a.tube(hose,.062,[[-.17,-.02,-.62],[-.19,.30,-.50],[-.17,.62,-.05],[-.10,.55,.42],[-.05,.24,.66]]);
  for(i=0;i<3;i++)a.tube(i%2?C.red:hose,.014,[[.13,.02+.03*i,-.40],[.19,.26+.03*i,-.10],[.16,.24,.32],[.10,.14,.70]]);
  a.rod(coal,.12,.32,'x',0,0,1.90,24);
  // 위쪽 소형 방수포
  a.rod(coal,.045,.20,'y',.02,.20,1.72,14);a.rod(C.black,.038,.36,'z',.02,.32,1.86,14);a.rod(C.chrome,.05,.05,'z',.02,.32,2.04,14);a.round(C.black,.09,.07,.12,.02,-.09,.17,1.62);
  a.done(true);
  var wrist=crush.wrist=new THREE.Group();wrist.position.set(0,0,1.90);jib.add(wrist);
  var n=carKit(wrist,'파괴노즐');
  n.rod(steel,.10,.22,'z',0,0,.12,20);n.rod(orange,.078,.88,'z',0,0,.62,24);n.add(orange,new THREE.CylinderGeometry(.155,.078,.16,24),0,0,1.10,Math.PI/2);
  n.rod(steel,.165,.15,'z',0,0,1.24,28);for(i=0;i<16;i++){q=i*Math.PI/8;n.add(C.seam,new THREE.SphereGeometry(.020,8,6),.163*Math.cos(q),.163*Math.sin(q),1.21+(i%2)*.06);}
  for(i=0;i<5;i++){q=i*Math.PI*2/5;var tooth=new THREE.ConeGeometry(.055,.24,4);n.add(C.chrome,tooth,.105*Math.cos(q),.105*Math.sin(q),1.42,Math.PI/2,0,0);}
  n.done(true);
  crush.socket.position.z=1.5;wrist.add(crush.socket);
  tag(crusher,'crusher');
})();
crush.jet=buildJet(false);crush.jet.crush=true;
// 물이 닿을 곳에 맞춰 선회각, 붐 각도와 길이, 노즐 각도를 계산한다. 모두 선회대를 지나는 한 수직면 안에서 푼다.
function aimCrusher(){
  var F=crush.jet.u.landing.value.copy(scenario==='none'?crush.spot:fireFX.position),h=.22,base=crusher.position;
  var rot=crusher.rotation.y,tx=base.x-2.9*Math.sin(rot),tz=base.z-2.9*Math.cos(rot),D=Math.hypot(F.x-tx,F.z-tz);
  var world=Math.atan2(F.x-tx,F.z-tz),yaw=world-rot;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
  var gap=4.2,oy=F.y+2.5,down=Math.atan2(F.y+4*h-oy,gap),arm=-.12;
  var eu=D-gap-1.5*Math.cos(down)-1.9*Math.cos(arm),ey=oy-1.5*Math.sin(down)-1.9*Math.sin(arm);
  var du=eu+.55,dy=ey-(base.y+2.09+1.42);
  crush.aim={yaw:yaw,pitch:Math.atan2(dy,du),ext:clamp(Math.hypot(du,dy)-5.62,0,9.2),arm:arm,down:down,h:h};
}
function poseCrusher(){
  var k=crush.k,a=crush.aim||{yaw:0,pitch:0,ext:0,arm:0,down:0};
  var p=function(x,y){return smooth(x,y,k);};
  crush.legs.forEach(function(l){l.arm.position.x=l.s*1.35*p(0,.17);l.leg.position.y=-l.drop*p(.13,.27);});
  var up=.72*p(.24,.44),pitch=up+(a.pitch-up)*p(.66,.92),jib=(a.arm-a.pitch)*p(.70,.96),turned=p(.46,.64);
  crush.turn.rotation.y=a.yaw*p(.40,.70);crush.boom.rotation.x=-pitch;
  var e=crush.ext=a.ext*p(.68,.97);crush.sect[1].position.z=e*.5;crush.sect[2].position.z=e;
  crush.jib.rotation.x=-jib;
  crush.wrist.rotation.set(-(a.down-a.arm)*p(.74,1),Math.PI*(1-turned),0);crush.wrist.position.x=.30*(1-turned);
  // 실린더가 붐 아랫면을 따라간다
  var c=Math.cos(pitch),s=Math.sin(pitch),y=1.42+1.75*s-.30*c-.36,z=-.55+1.75*c+.30*s-.40;
  crush.lift.rotation.x=-Math.atan2(y,z);crush.rod.position.z=Math.hypot(y,z);
}
// 켜면 스태빌라이저 → 붐 → 노즐 순서로 펼치고, 다 펼친 뒤에 물이 나온다. 끄면 거꾸로 접는다.
function stepCrusher(dt,t){
  if(iso.active)return;
  var goal=crush.on?1:0;
  if(crush.on)aimCrusher();
  if(crush.k!==goal){
    crush.k=reduced?goal:goal?Math.min(1,crush.k+dt/8.5):Math.max(0,crush.k-dt/5);
    if(crush.on&&crush.k===1)crush.jet.start=t;
  }else if(!crush.on)return;
  poseCrusher();
  if(crush.on&&crush.k===1){
    var u=crush.jet.u;crusher.updateMatrixWorld(true);crush.socket.getWorldPosition(u.outlet.value);
    u.ground.value=scenario==='none'?1:0;u.lift.value=crush.aim.h;u.front.value=Math.min(2,(t-crush.jet.start)*1.3);
  }else crush.jet.u.front.value=0;
  crush.jet.root.visible=crush.on&&crush.k===1;
}
poseCrusher();
