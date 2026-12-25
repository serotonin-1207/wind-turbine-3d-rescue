/* ================= 무인파괴방수차 =================
   로젠바우어 판터 6x6에 굴절 붐과 파괴노즐(HRET)을 단 차량. 앞모습은 사용자가 준 인천공항 2019년식 사진,
   옆·뒤·붐은 경남소방·부산소방의 같은 기종 영상, 크기는 경남소방 영상 자막(길이 11.87 m, 폭 3.0 m, 높이 3.77 m)을 따랐다.
   좌표는 차량 기준(m). 앞이 +z, 바닥이 y=0. 붐은 운전실 뒤에서 뒤로 누웠다가 위로 펴지고, 윗붐은 앞으로 뻗는다. */
var crusher=new THREE.Group();crusher.name='무인파괴방수차';
crusher.position.set(-4.2,.096,23.3);crusher.rotation.y=Math.PI-.1;scene.add(crusher);
var crush={k:0,on:false,ext:0,socket:new THREE.Object3D(),spot:new THREE.Vector3(.4,.36,6.4),L1:5.9,L2:7.65,off:.38,base:new THREE.Vector3(0,3.14,2.5)};
box(6.8,.125,13,MAT.concrete,-4.2,.032,23.3,scene).rotation.y=-.1;
(function buildCrusher(){
  var C=carMaterials(),paint=coat('cf1510',.22,.14),grey=coat('3b4248',.42,.22),dark=coat('1d2125',.40,.24),steel=coat('9aa1a6',.42,.45),
    boomC=coat('2a3036',.41,.38),lime=coat('d9f21e',.35,.05),hose=coat('17191b',.72,.02),white=coat('eef0ee',.33,.08);
  var tint=M(0x35474e,.05,.1,{transparent:true,opacity:.34,depthWrite:false,envMap:ENV_TEX,envMapIntensity:1.25});tint.userData.fleet=true;finish(tint,[1.5,0,0,0],null,true);
  var K=carKit(crusher,'파괴방수차 차체'),i,j;
  function decal(p,m,w,h,x,y,z,ry,rx){var o=badge(p,m,w,h,x,y,z,ry,rx);o.userData.keepSeparate=true;return o;}
  function shape(pts){return new THREE.Shape(pts.map(function(p){return new THREE.Vector2(p[0],p[1]);}));}
  // 옆면 판: (z,y) 윤곽을 바깥면이 x=s*X가 되게 세운다
  function side(mat,pts,X,d){[-1,1].forEach(function(s){K.add(mat,new THREE.ExtrudeGeometry(shape(pts),{depth:d,bevelEnabled:false}),s>0?X:-X+d,0,0,0,-Math.PI/2);});}
  // 정면 판: (x,y) 윤곽을 z에 붙인다. 앞면이 살짝 뒤로 기울어 있다.
  function face(mat,pts,z,d,rx){K.add(mat,new THREE.ExtrudeGeometry(shape(pts),{depth:d,bevelEnabled:false}),0,0,z,rx||0);}
  // 운전실 껍질: 높이마다 [y, 반폭, 앞 끝, 모서리 물러남, 뒤 끝]
  function shell(mat,rows){
    var pos=[],idx=[],n=0;
    rows.forEach(function(r,i){
      var ring=[],a,t;
      for(a=0;a<4;a++){t=a/4;ring.push([-r[1],r[4]+(r[2]-r[3]-r[4])*t]);}
      for(a=0;a<=24;a++){t=a/12-1;ring.push([r[1]*t,r[2]-r[3]*Math.pow(Math.abs(t),3.4)]);}
      for(a=3;a>=0;a--){t=a/4;ring.push([r[1],r[4]+(r[2]-r[3]-r[4])*t]);}
      n=ring.length;ring.forEach(function(p){pos.push(p[0],r[0],p[1]);});
      if(i)for(a=1;a<n;a++){var b=i*n+a;idx.push(b-n-1,b-n,b,b-n-1,b,b-1);}
    });
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();K.add(mat,g,0,0,0);
  }
  var shade=marking(128,128,function(c){var t=c.createRadialGradient(64,64,6,64,64,64);t.addColorStop(0,'#101822ed');t.addColorStop(.64,'#101822ad');t.addColorStop(1,'#10182200');c.fillStyle=t;c.fillRect(0,0,128,128);});
  shade.color.setHex(0x010101);shade.roughness=1;shade.metalness=0;
  decal(crusher,shade,4.4,13,0,.013,0,0,-Math.PI/2).userData.noIso=true;
  function plate(w,h,bg,text,size,color,italic){return marking(w,h,function(c){if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h);}writing(c,text,w/2,h*.54,size,color,italic);});}
  function hazard(w,h,step,a,b,back){var m=marking(w,h,function(c){c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle=b;c.lineWidth=step*.5;
    for(var i=-h*2;i<w+h*2;i+=step){c.beginPath();c.moveTo(back?i+h:i,h+9);c.lineTo(back?i:i+h,-9);c.stroke();}});m.transparent=false;m.depthWrite=true;return m;}

  /* ---- 차체: 붉은 윗몸, 짙은 회색 아랫몸, 안으로 꺾인 어깨, 붐이 눕는 지붕 골 ---- */
  var cut=shape([[-1.49,1.62],[1.49,1.62],[1.49,2.72],[1.31,3.14],[1.17,3.20],[1.12,2.94],[-1.12,2.94],[-1.17,3.20],[-1.31,3.14],[-1.49,2.72]]);
  K.add(paint,new THREE.ExtrudeGeometry(cut,{depth:8.72,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1}),0,0,-5.72);
  // 아랫몸 윗선은 뒷바퀴 위에서 한 단 올라갔다가 꼬리에서 다시 내려온다. 체크 반사띠가 그 선을 따라간다.
  side(grey,[[3.30,2.06],[2.40,1.72],[-.22,1.72],[-.50,1.90],[-3.72,1.90],[-4.00,1.72],[-5.72,1.72],[-5.80,1.40],[-5.40,.98],[-3.86,.80],[-3.80,1.10],[-3.56,1.42],[-3.22,1.55],[-.90,1.55],[-.56,1.42],[-.34,1.10],[-.30,.56],[2.88,.56],[2.95,1.05],[3.16,1.42],[3.48,1.56],[4.02,1.56],[4.32,1.42],[4.52,1.05],[4.60,1.30],[4.60,1.76],[4.05,1.80]],1.505,.10);
  K.box(C.black,2.7,.95,8.3,0,1.24,-1.45);K.box(C.black,1.1,.34,10.6,0,.80,-.2);
  K.box(dark,2.22,.02,8.6,0,2.955,-1.4);
  // 바퀴 아치 안쪽
  [[3.75,1.2],[-2.05,3.1]].forEach(function(r){K.box(C.well,2.96,.03,r[1]+.2,0,1.60,r[0]);});
  /* ---- 운전실 ---- */
  shell(dark,[[.60,1.36,5.44,.34,4.55],[.80,1.45,5.62,.36,4.58],[1.02,1.485,5.76,.38,4.60],[1.30,1.495,5.86,.40,4.60]]);K.box(dark,2.5,.02,.80,0,.61,4.88);
  shell(C.black,[[1.30,1.49,5.85,.40,4.40],[1.38,1.475,5.83,.40,3.30],[1.52,1.465,5.77,.42,3.10],[1.72,1.45,5.66,.42,3.04]]);
  shell(tint,[[1.72,1.45,5.655,.42,3.04],[2.10,1.405,5.44,.42,3.04],[2.55,1.335,5.17,.40,3.04],[2.96,1.245,4.90,.36,3.04]]);
  shell(paint,[[2.95,1.262,4.945,.36,3.04],[3.06,1.225,4.89,.34,3.04],[3.12,1.14,4.76,.32,3.04],[3.14,.02,4.0,0,3.04]]);
  // 창틀과 문
  function post(r,a,b){[-1,1].forEach(function(s){K.tube(dark,r,[[s*a[0],a[1],a[2]],[s*(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[s*b[0],b[1],b[2]]]);});}
  post(.050,[1.452,1.70,5.20],[1.252,2.97,4.50]);post(.040,[1.458,1.72,4.10],[1.252,2.97,4.00]);post(.055,[1.46,1.72,3.10],[1.252,2.97,3.08]);post(.030,[1.462,1.73,5.18],[1.462,1.73,3.06]);
  [-1,1].forEach(function(s){
    // 문 아래쪽, 이음선, 손잡이, 오름대
    K.round(C.black,.03,.05,.16,.01,s*1.500,1.60,4.46);
K.tube(C.chrome,.014,[[s*1.43,1.95,4.17],[s*1.50,2.0,4.17],[s*1.42,2.62,4.12],[s*1.36,2.66,4.12]]);
    // 접이식 발판과 그 아래 가로대
    [[1.33,.40,4.86],[1.40,.66,4.86]].forEach(function(r){K.round(C.alu,.24,.030,.56,.008,s*r[0],r[1],r[2]);treadPlate(K,C.chrome,s*r[0],r[1]+.0165,r[2],.21,.52);});
    [-.27,.27].forEach(function(e){K.tube(C.black,.013,[[s*1.24,.72,4.86+e],[s*1.32,.55,4.86+e],[s*1.24,.40,4.86+e]]);});
    // 거울
    K.tube(grey,.036,[[s*1.18,2.98,4.72],[s*1.42,2.99,5.02],[s*1.64,2.88,5.16],[s*1.70,2.74,5.18]]);K.tube(C.black,.018,[[s*1.36,2.30,4.98],[s*1.56,2.24,5.12],[s*1.68,2.30,5.17]]);
    K.round(grey,.26,.62,.17,.07,s*1.72,2.46,5.17,0,s*.12);K.round(C.mirror,.205,.40,.012,.004,s*1.715,2.54,5.08,0,s*.12);K.round(C.mirror,.205,.12,.012,.004,s*1.715,2.25,5.08,0,s*.12);
  });
  // 실내: 뒷벽, 좌석 셋, 계기판, 운전대, 화면
  face(dark,[[-1.43,1.70],[1.43,1.70],[1.225,2.95],[-1.225,2.95]],3.07,.05);K.box(C.black,2.76,.05,2.1,0,1.52,4.2);K.box(dark,2.44,.02,1.45,0,2.945,3.77);K.round(dark,2.50,.30,.55,.08,0,1.70,5.02,.12);K.round(coal2(),.62,.34,.40,.06,0,1.80,4.80);
  function coal2(){return coat('454c52',.6,.1);}
  [[-.72,3.62],[.72,3.62],[0,4.02]].forEach(function(r){var seat=coat('3a4047',.8,.02);
    K.round(seat,.50,.16,.50,.05,r[0],1.74,r[1]+.12);K.round(seat,.48,.68,.14,.05,r[0],2.10,r[1]-.16,-.12);K.round(seat,.26,.17,.10,.04,r[0],2.53,r[1]-.22);K.box(coat('e8590c',.3,.2),.05,.50,.012,r[0]+.12,2.16,r[1]-.075,-.12);});
  K.add(C.black,new THREE.TorusGeometry(.21,.020,10,32),0,2.0,4.66,-1.0);K.rod(C.black,.03,.30,'y',0,1.88,4.74);
  K.round(C.black,.30,.20,.03,.01,.52,2.02,4.86,-.25);K.round(C.black,.24,.17,.03,.01,-.50,2.0,4.88,-.25);
  // 앞문 아래까지 내려오는 검은 유리와 문틀
  sidePlate(K,C.seam,[[4.53,.78],[4.53,1.735],[5.28,1.735],[5.235,1.10],[5.10,.78]],1.497,.05,.05,null,0);
  sidePlate(K,C.glass,[[4.585,1.03],[4.585,1.675],[5.215,1.675],[5.185,1.13],[5.13,1.03]],1.5045,.03,.05,null,.003);
  sidePlate(K,dark,[[4.565,.80],[4.565,.975],[5.150,.975],[5.075,.80]],1.5055,.03,.03,null,.004);
  /* ---- 앞면: 사진의 붉은 범퍼, 둥근 전조등, 2호 표지, 빗금 모서리 ---- */
  // 앞면 껍질의 z를 높이와 x로 구한다
  function nose(x,y){
    var r=[[.60,1.36,5.44,.34],[.80,1.45,5.62,.36],[1.02,1.485,5.76,.38],[1.30,1.495,5.86,.40],[1.38,1.475,5.83,.40],[1.52,1.465,5.77,.42],[1.72,1.45,5.66,.42],[2.10,1.405,5.44,.42],[2.55,1.335,5.17,.40],[2.96,1.245,4.90,.36]],a=0;
    while(a<r.length-2&&y>r[a+1][0])a++;
    var t=(y-r[a][0])/(r[a+1][0]-r[a][0]),v=[1,2,3].map(function(c){return r[a][c]+(r[a+1][c]-r[a][c])*t;});
    return v[1]-v[2]*Math.pow(Math.min(1,Math.abs(x)/v[0]),3.4);
  }
  // 앞면 곡면을 따라 붙는 판. 윤곽은 왼쪽 위부터 [x,y] 네 점.
  function skin(mat,q,lift,both,uvs){
    (both?[1,-1]:[1]).forEach(function(s){
      var pos=[],uv=[],idx=[],N=12,R=6;
      for(var a=0;a<=R;a++)for(var b=0;b<=N;b++){
        var u=b/N,v=a/R,x=(q[0][0]*(1-u)+q[1][0]*u)*(1-v)+(q[3][0]*(1-u)+q[2][0]*u)*v,y=(q[0][1]*(1-u)+q[1][1]*u)*(1-v)+(q[3][1]*(1-u)+q[2][1]*u)*v;
        pos.push(s*x,y,nose(x,y)+lift);uv.push(s>0?u:1-u,1-v);
        if(a&&b){var c=a*(N+1)+b,d=c-N-1;if(s>0)idx.push(d-1,c-1,c,d-1,c,d);else idx.push(d-1,c,c-1,d-1,d,c);}
      }
      var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      if(uvs){var o=mesh(g,mat,0,0,0,crusher);o.castShadow=false;o.userData.keepSeparate=true;}else K.add(mat,g,0,0,0);
    });
  }
  skin(paint,[[-.74,1.285],[.74,1.285],[.74,1.035],[-.74,1.035]],.030);
  [1.23,1.165,1.10].forEach(function(y){K.round(paint,1.06,.030,.026,.010,.18,y,nose(0,y)+.034);});
  [-.36,0,.36].forEach(function(x){K.box(C.seam,.007,.24,.006,x,1.16,nose(0,1.16)+.032,-.42);});
  skin(paint,[[.74,1.285],[1.02,1.225],[1.00,.90],[.74,1.035]],.026,true);
  skin(paint,[[.70,1.04],[1.00,.92],[.92,.63],[.66,.63]],.026,true);
  skin(dark,[[-.68,1.02],[.68,1.02],[.60,.66],[-.60,.66]],.022);
  var two=plate(256,190,'#c5121f','2',168,'#fff');two.transparent=false;two.depthWrite=true;two.side=THREE.DoubleSide;decal(crusher,two,.40,.27,0,.865,nose(0,1.0)+.012,0,.30);K.round(paint,.46,.33,.05,.02,0,.865,nose(0,1.0)-.022,-.30+.60);
  var haz=hazard(300,190,96,'#c5121f','#eeff26');skin(haz,[[1.10,1.20],[1.47,1.26],[1.45,.95],[1.10,.87]],.024,true,true);
  [-1,1].forEach(function(s){
    // 전조등, 안개등, 비스듬한 LED 줄, 작업등
    roundLamp(K,C,s*.82,.915,nose(.82,.915)+.005,.092);
    [[.98,.735],[1.12,.755]].forEach(function(r){roundLamp(K,C,s*r[0],r[1],nose(r[0],r[1])-.004,.045);});roundLamp(K,C,s*1.03,1.045,nose(1.03,1.045)-.008,.040);
    for(i=0;i<9;i++){var x=.80+i*.062;K.round(C.lens,.050,.020,.02,.006,s*x,1.345-.0042*i*(1),nose(x,1.34)+.012);}
    K.round(C.black,.62,.055,.02,.01,s*1.03,1.338,nose(1.03,1.338)+.002,0,s*.42);
    ledLamp(K,C,C.lens,s*.36,.885,nose(.36,.885)+.030,.125,.080,0,4,2);K.round(C.amber,.10,.018,.02,.005,s*.36,.975,nose(.36,.975)+.034);
    K.rod(C.alu,.028,.13,'y',s*.62,.55,5.05,12);
  });
  // 검은 앞판의 글자, 번호판, 와이퍼
  skin(plate(560,96,null,'영광소방서',74,'#f4f6f6'),[[-1.34,1.50],[-.96,1.50],[-.96,1.435],[-1.34,1.435]],.010,false,true);
  skin(plate(560,80,null,'ROSENBAUER',58,'#cfd4d6'),[[.42,1.59],[.92,1.59],[.92,1.52],[.42,1.52]],.010,false,true);
  var no=plate(330,76,'#f4f3ea','영광 119',58,'#1b1e22');no.transparent=false;no.depthWrite=true;skin(no,[[-.24,1.605],[.24,1.605],[.24,1.495],[-.24,1.495]],.014,false,true);
  [[-1.18,-.52],[.36,-.34],[1.10,.42]].forEach(function(r){
    var z=function(x,y){return nose(Math.abs(x),y)+.030;};K.rod(C.black,.030,.05,'z',r[0],1.655,z(r[0],1.655),14);
    K.tube(C.black,.013,[[r[0],1.66,z(r[0],1.66)],[(r[0]+r[1])/2,1.74,z((r[0]+r[1])/2,1.74)],[r[1],1.80,z(r[1],1.80)]]);
    K.tube(C.black,.009,[[r[1]-.34*Math.sign(r[0]-r[1])*-1,1.775,z(r[1],1.775)],[r[1],1.805,z(r[1],1.805)],[r[1]+.34*Math.sign(r[0]-r[1])*-1,1.835,z(r[1],1.835)]]);
  });
  // 범퍼 방수포: 회색 받침, 검은 목, 붉은 덮개
  var bz=nose(0,1.3)-.05;
  K.round(paint,.28,.26,.20,.03,-.62,1.16,bz-.05);K.round(grey,.38,.11,.26,.03,-.62,1.345,bz);K.rod(C.black,.055,.16,'y',-.64,1.44,bz+.02,18);
  K.round(paint,.50,.16,.17,.03,-.62,1.575,bz+.07,0,.10,-.10);K.round(C.seam,.012,.12,.13,.01,-.366,1.55,bz+.045,0,.10,-.10);K.rod(C.black,.056,.09,'x',-.345,1.548,bz+.045,18);
  // 지붕 앞: 붉은 경광 띠, 흰 작업등
  [-1,1].forEach(function(s){
    K.round(s<0?truckBeaconMat:truckBlueMat,.56,.085,.14,.03,s*.62,3.165,4.62,0,s*.06);K.round(C.black,.60,.03,.18,.01,s*.62,3.125,4.62,0,s*.06);
    K.rod(C.alu,.014,.18,'y',s*1.02,3.22,4.36,8);K.round(white,.19,.13,.10,.02,s*1.02,3.34,4.38);K.round(C.lens,.155,.095,.02,.01,s*1.02,3.34,4.435);
    K.tube(C.alu,.013,[[s*1.10,3.13,4.42],[s*1.13,3.23,4.30],[s*1.13,3.24,3.40],[s*1.10,3.15,3.20]]);
  });
  /* ---- 옆면 세부 ---- */
  var mark=marking(700,270,function(c){writing(c,'119',185,140,205,'#fff',true);writing(c,'영광소방서',566,192,50,'#fff');}),name=plate(420,70,null,'PANTHER 6x6',48,'#e7eaea');
  [-1,1].forEach(function(s){
    var X=s*1.504,a=s*Math.PI/2;
    // 세로 통풍구
    [[2.74,2.34,.92],[-2.64,2.38,.70]].forEach(function(r){K.round(C.black,.03,r[2],.19,.02,s*1.512,r[1],r[0]);for(var j=0;j<6;j++){var y=r[1]-r[2]/2+.08+j*(r[2]-.16)/5;K.round(C.wheelDark,.012,.074,.125,.006,s*1.524,y,r[0]);for(var e=-1;e<=1;e++)K.add(j%2?(s<0?truckBeaconMat:truckBlueMat):C.lens,new THREE.SphereGeometry(.0135,10,6),s*1.529,y,r[0]+e*.038);K.round(C.black,.040,.010,.17,.003,s*1.522,y+(r[2]-.16)/10,r[0],0,0,-s*.45);}});
    // 반사띠, 어깨 작업등, 차폭등
    [2.2,.75,-.95,-2.9,-4.9].forEach(function(z){K.round(C.black,.05,.10,.26,.015,s*1.425,2.91,z,0,0,s*.405);K.round(C.mirror,.012,.068,.21,.005,s*1.451,2.921,z,0,0,s*.405);for(var e=0;e<5;e++)K.add(C.lens,new THREE.SphereGeometry(.0155,10,6),s*1.457,2.923,z+(e-2)*.040);});
    [2.6,.2,-4.6].forEach(function(z){K.round(C.amber,.02,.04,.11,.008,s*1.515,.70+(z<-4?.42:0),z);});
    decal(crusher,mark,1.86,.72,s*1.5215,2.395,-.70,a);decal(crusher,name,.52,.085,s*1.5095,.888,4.83,a);
    // 아래 난간과 바닥을 비추는 등
    K.rod(C.alu,.020,3.0,'z',s*1.490,.520,1.30,14);for(var j=0;j<5;j++)K.round(C.alu,.045,.050,.030,.006,s*1.478,.540,-.10+j*.70);
    [.25,1.0,2.35].forEach(function(z){K.rod(C.black,.040,.035,'y',s*1.42,.525,z,18);K.add(C.amber,new THREE.SphereGeometry(.034,14,8),s*1.42,.508,z);});
    // 뒤쪽 아래 상자와 송수구
    K.round(C.alu,.02,.30,.62,.01,s*1.507,1.30,-4.62);[-.16,.16].forEach(function(e){K.rod(C.chrome,.070,.10,'x',s*1.55,1.30,-4.62+e,20);K.rod(C.black,.050,.115,'x',s*1.55,1.30,-4.62+e,16);});
    // 바퀴와 흙받이, 바퀴집 고무 테
    [3.75,-1.15,-2.95].forEach(function(z){roadWheel(K,C,s,s*1.235,.672,z,{r:.672,w:.44,rim:.345,type:'big'});});
    [[2.86,.60],[-3.92,.60],[-.26,.56]].forEach(function(r){K.round(C.rubber,.46,.50,.022,.01,s*1.27,.52,r[0]);K.round(C.alu,.48,.030,.030,.006,s*1.27,.76,r[0]);});
    K.tube(C.rubber,.020,[[s*1.506,.80,-3.86],[s*1.506,1.10,-3.80],[s*1.506,1.42,-3.56],[s*1.506,1.55,-3.22],[s*1.506,1.55,-2.1],[s*1.506,1.55,-.90],[s*1.506,1.42,-.56],[s*1.506,1.10,-.34],[s*1.506,.60,-.30]]);
    K.tube(C.rubber,.020,[[s*1.506,.60,2.885],[s*1.506,1.05,2.95],[s*1.506,1.42,3.16],[s*1.506,1.56,3.48],[s*1.506,1.56,4.02],[s*1.506,1.42,4.32],[s*1.506,1.05,4.52]]);
    // 오르는 문 앞의 접는 계단
    [.36,.60].forEach(function(y,n){K.round(C.alu,.20,.026,.62,.008,s*(1.44-n*.05),y,1.63);treadPlate(K,C.chrome,s*(1.44-n*.05),y+.0145,1.63,.17,.58);});
    [-.31,.31].forEach(function(e){K.round(C.alu,.022,.36,.05,.006,s*1.40,.50,1.63+e);});
  });
  K.rod(C.black,.09,2.2,'x',0,.672,3.75);[-1.15,-2.95].forEach(function(z){K.rod(C.black,.10,2.2,'x',0,.672,z);});
  [3.75,-1.15,-2.95].forEach(function(z){K.add(C.black,new THREE.SphereGeometry(.24,20,14),0,.672,z);});
  /* ---- 뒷면: 통풍 살, 사다리, 등화, 흙받이 ---- */
  face(dark,[[-1.38,1.86],[-1.10,1.55],[1.10,1.55],[1.38,1.86],[1.38,2.62],[1.20,2.96],[-1.20,2.96],[-1.38,2.62]],-5.765,.03);
  for(i=0;i<13;i++)K.round(grey,i<3?2.0+.2*i:2.62,.040,.06,.010,0,1.66+i*.088,-5.775,-.55);
  K.round(paint,.50,1.30,.05,.02,0,2.26,-5.785);decal(crusher,number(),.44,.26,0,2.52,-5.813,Math.PI);
  function number(){return marking(512,300,function(c){writing(c,'119',256,158,215,'#fff',true);});}
  var tail=hazard(640,110,100,'#c5121f','#eeff26');decal(crusher,tail,2.60,.22,0,1.32,-5.815,Math.PI);K.round(dark,2.90,.50,.36,.05,0,1.26,-5.62);
  [-1,1].forEach(function(s){
    K.round(C.black,.12,.62,.05,.02,s*1.42,2.36,-5.76);[C.red,C.red,C.amber,C.lens].forEach(function(m,n){ledLamp(K,C,n?m:(s<0?truckBeaconMat:truckBlueMat),s*1.42,2.58-.145*n,-5.780,.085,.105,Math.PI,2,3,m===C.lens?null:m);});
    K.round(C.black,.34,.13,.05,.02,s*1.18,1.13,-5.80);[C.red,C.amber,C.lens].forEach(function(m,n){ledLamp(K,C,m,s*(1.30-.125*n),1.12,-5.812,.088,.088,Math.PI,3,3,m===C.lens?null:m);});
    K.tube(C.black,.024,[[.76+s*.20,1.10,-5.80],[.76+s*.20,1.16,-5.87],[.76+s*.20,3.42,-5.87],[.76+s*.20,3.52,-5.82],[.76+s*.20,3.50,-5.55],[.76+s*.20,2.96,-5.45]]);
    K.round(C.black,.10,.12,.18,.02,s*.42,.92,-5.62);
  });
  for(i=0;i<8;i++)K.rod(C.alu,.017,.40,'x',.76,1.24+i*.29,-5.87,10);
  // 지붕: 뚜껑, 난간, 송풍구, 안테나
  [[.62,.5],[-.62,-.6],[.62,-2.1]].forEach(function(r){K.rod(grey,.22,.05,'y',r[0],2.985,r[1],28);K.rod(C.chrome,.028,.05,'y',r[0],3.01,r[1],10);});
  K.round(grey,1.9,.16,1.25,.03,0,3.02,-4.86);for(i=0;i<7;i++)K.round(C.black,1.70,.02,.09,.005,0,3.105,-5.32+i*.155);
  [-1,1].forEach(function(s){K.tube(C.alu,.015,[[s*1.18,3.18,1.7],[s*1.20,3.33,1.6],[s*1.20,3.34,-4.4],[s*1.18,3.19,-4.5]]);for(var j=0;j<5;j++)K.rod(C.alu,.011,.15,'y',s*1.195,3.26,1.2-j*1.3,8);});
  K.rod(C.alu,.028,.62,'y',-.92,3.30,-3.9,12);K.round(C.black,.13,.15,.16,.03,-.92,3.64,-3.9);K.rod(C.black,.007,.75,'y',.98,3.50,3.35,6);
  K.done(true);
  // 실제로 틈이 있는 문과 수납함. 붉은 판과 회색 판이 반사띠에서 갈린다.
  (function(){
    var P=carKit(crusher,'파괴방수차 문'),base=function(z){return z>2.40?1.72:z>-.22?1.72:z>-.50?1.72+(-.22-z)/.28*.18:z>-3.72?1.90:z>-4.0?1.90-(-3.72-z)/.28*.18:1.72;};
    function red(z0,z1,skip){
      var low=[];[z0,-4.0,-3.72,-.50,-.22,z1].forEach(function(z){if(z>=z0&&z<=z1)low.push([z,base(z)+.185]);});
      var pts=low.concat([[z1,2.695],[z0,2.695]]);
      sidePlate(P,C.seam,pts.map(function(p){return [p[0]+(p[0]===z0?-.010:p[0]===z1?.010:0),p[1]+(p[1]>2.6?.010:-.004)];}),1.4935,.006,.02,null,0);
      sidePlate(P,paint,pts,1.5175,.024,.035,null,.006);
      if(skip)return;
      [[z0+.16],[z1-.16]].forEach(function(r){[-1,1].forEach(function(s){P.round(C.black,.012,.085,.105,.012,s*1.5185,base(r[0])+.265,r[0]);P.round(C.alu,.014,.030,.075,.006,s*1.527,base(r[0])+.275,r[0]);});});
    }
    red(2.885,2.935,true);red(2.080,2.600,true);red(1.200,2.050);red(-2.520,1.170);red(-4.360,-2.760);red(-5.660,-4.390);
    function low(z0,z1,y0,y1,latch){
      sidePlate(P,C.seam,[[z0-.010,y0-.010],[z0-.010,y1+.010],[z1+.010,y1+.010],[z1+.010,y0-.010]],1.5075,.006,.03,null,0);
      sidePlate(P,grey,[[z0,y0],[z0,y1],[z1,y1],[z1,y0]],1.5190,.020,.030,null,.006);
      (latch||[]).forEach(function(z){[-1,1].forEach(function(s){P.round(C.black,.012,.090,.110,.012,s*1.5200,y1-.12,z);P.round(C.alu,.014,.032,.078,.006,s*1.5285,y1-.112,z);});});
    }
    low(1.200,2.050,.600,1.670,[1.34]);low(.420,1.170,.600,1.120,[.795]);low(-.200,.390,.600,1.120,[.10]);low(-.120,1.170,1.150,1.670,[.12,.93]);low(2.080,2.820,.600,1.300,[2.45]);low(-5.560,-4.080,1.130,1.670,[-5.36,-4.28]);
    // 오르는 문의 긴 손잡이와 경첩
    [-1,1].forEach(function(s){P.tube(C.chrome,.014,[[s*1.512,1.30,1.985],[s*1.572,1.34,1.985],[s*1.572,2.30,1.985],[s*1.512,2.34,1.985]]);[.80,1.42,2.10,2.52].forEach(function(y){P.rod(C.black,.013,.10,'y',s*1.527,y,1.212,10);});});
    // 모서리와 이음매의 볼트
    [-1,1].forEach(function(s){for(var z=-5.5;z<2.5;z+=.42)P.add(C.alu,new THREE.SphereGeometry(.0085,8,5),s*1.480,2.755,z);P.tube(paint,.013,[[s*1.494,2.722,2.99],[s*1.494,2.722,-1.4],[s*1.494,2.722,-5.71]]);});
    P.done(true);
    // 체크 반사띠
    var tex=marking(256,256,function(c){c.fillStyle='#c5121f';c.fillRect(0,0,256,256);c.fillStyle='#eeff26';c.fillRect(0,0,128,128);c.fillRect(128,128,128,128);});
    tex.transparent=false;tex.depthWrite=true;tex.map.wrapS=THREE.RepeatWrapping;
    var pos=[],uv=[],idx=[];
    [-1,1].forEach(function(s){
      var path=[2.93,2.40,-.22,-.50,-3.72,-4.0,-5.715],start=pos.length/3;
      path.forEach(function(z,i){var y=base(z);pos.push(s*1.5145,y,z,s*1.5145,y+.17,z);uv.push(z/.17*.5,0,z/.17*.5,1);
        if(i){var b=start+i*2;if(s>0)idx.push(b-2,b,b-1,b-1,b,b+1);else idx.push(b-2,b-1,b,b-1,b+1,b);}});
    });
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    var band=mesh(g,tex,0,0,0,crusher);band.castShadow=false;band.userData.keepSeparate=true;band.name='체크 반사띠';
  })();
  var wheels=[];[-1,1].forEach(function(s){[3.75,-1.15,-2.95].forEach(function(z){wheels.push({x:s*1.235,y:.672,z:z,r:.672,width:.44});});});tyreTread(crusher,wheels,30);tyreMark(crusher,wheels,'24 R 21');

  /* ---- 붐: 선회대 → 뒤로 눕는 아랫붐(트러스) → 앞으로 뻗는 윗붐 → 늘어나는 속붐 → 파괴노즐과 방수포 ---- */
  var turn=crush.turn=new THREE.Group();turn.position.copy(crush.base);crusher.add(turn);
  var t=carKit(turn,'선회대');
  t.rod(dark,.50,.10,'y',0,-.15,0,40);for(i=0;i<16;i++){var q=i*Math.PI/8;t.rod(C.chrome,.014,.03,'y',.45*Math.cos(q),-.09,.45*Math.sin(q),6);}
  [-1,1].forEach(function(s){t.round(boomC,.07,.44,.62,.02,s*.40,.02,-.06);t.rod(C.chrome,.075,.05,'x',s*.44,0,0,22);});
  t.round(dark,.26,.22,.34,.03,.62,-.05,.10);t.tube(hose,.036,[[-.52,-.14,.22],[-.60,.10,.10],[-.50,.18,-.30],[-.42,.05,-.70]]);t.done(true);
  var low=crush.low=new THREE.Group();turn.add(low);
  var a=carKit(low,'아랫붐'),L=crush.L1;
  a.rod(boomC,.10,.72,'x',0,0,0,24);a.rod(boomC,.10,.74,'x',0,-crush.off,L,24);
  [-1,1].forEach(function(s){
    [.13,-.13].forEach(function(y){a.round(boomC,.075,.075,L,.012,s*.30,y,L/2);});
    for(var j=0;j<11;j++){var z=.28+j*.51,up=j%2?1:-1,rod=new THREE.CylinderGeometry(.019,.019,.565,8);a.add(boomC,rod,s*.30,0,z+.25,Math.PI/2+up*.45);a.round(boomC,.05,.20,.04,.008,s*.30,0,z);}
    a.round(boomC,.085,crush.off+.32,.34,.03,s*.32,-crush.off/2,L-.03);
    a.rod(hose,.032,L-.3,'z',s*.215,.10,L/2,10);
  });
  a.rod(C.alu,.055,L-.4,'z',0,.06,L/2,16);for(i=0;i<5;i++)a.round(boomC,.62,.05,.07,.01,0,.15,.6+i*1.15);a.done(true);
  crush.lift=new THREE.Group();crush.lift.position.set(0,-.04,-.62);turn.add(crush.lift);crush.rod=new THREE.Group();crush.lift.add(crush.rod);
  var c1=carKit(crush.lift,'기복 실린더');c1.rod(dark,.075,.58,'z',0,0,.29,20);c1.done(true);
  var c2=carKit(crush.rod,'기복 실린더 봉');c2.rod(C.chrome,.042,1.25,'z',0,0,-.62,16);c2.rod(steel,.075,.16,'x',0,0,0,16);c2.done(true);
  var up=crush.up=new THREE.Group();up.position.set(0,-crush.off,L);low.add(up);
  var b=carKit(up,'윗붐'),U=6.55;
  b.round(boomC,.36,.34,U,.03,0,0,U/2-.10);b.rod(C.chrome,.075,.80,'x',0,0,0,22);b.round(dark,.40,.38,.14,.02,0,0,U-.14);
  [-1,1].forEach(function(s){b.box(steel,.006,.022,U-.6,s*.183,-.145,U/2);b.rod(hose,.026,U-.5,'z',s*.13,.196,U/2,10);for(var j=0;j<6;j++)b.round(C.black,.07,.05,.05,.01,s*.13,.19,.5+j*1.1);});
  b.tube(hose,.050,[[-.30,-.10,-.55],[-.36,.24,-.35],[-.30,.34,.10],[-.22,.22,.55]]);b.round(dark,.24,.10,1.3,.02,0,.21,1.2);b.done(true);
  var brand=marking(1024,110,function(c){writing(c,'영광소방서',210,58,66,'#fff');writing(c,'119',480,56,82,'#fff',true);writing(c,'STINGER',800,58,60,'#c9d0d4');});
  [-1,1].forEach(function(s){decal(up,brand,2.5,.26,s*.187,.03,3.2,s*Math.PI/2);});
  var tele=crush.tele=new THREE.Group();up.add(tele);
  var d=carKit(tele,'속붐');d.round(steel,.27,.25,6.2,.02,0,0,U-3.2);d.rod(C.alu,.035,3.4,'z',.10,-.165,U-1.6,12);
  // 붐 머리: 빗금 덮개, 조명, 호스 고리
  var hz=U+.05;d.round(dark,.46,.42,1.02,.05,0,.02,hz+.42);d.round(boomC,.34,.30,.40,.04,.04,.02,hz+1.02);
  d.tube(hose,.050,[[-.10,.18,hz+.05],[-.14,.52,hz+.12],[-.12,.60,hz+.50],[-.08,.36,hz+.86]]);
  d.round(white,.15,.11,.08,.02,-.24,.30,hz+.92);d.round(C.lens,.12,.08,.02,.008,-.24,.30,hz+.966);
  for(i=0;i<3;i++)d.tube(i%2?C.red:hose,.012,[[.16,.02+.04*i,hz+.70],[.25,.16+.03*i,hz+.95],[.18,.20,hz+1.15]]);
  // 파괴노즐: 짧은 통, 흰 보호 고리, 안쪽의 뾰족한 관
  var px=-.27,py=-.02,pz=hz+1.0;
  d.rod(dark,.085,.62,'z',px,py,pz-.05,22);d.rod(steel,.055,.40,'z',px,py,pz+.40,18);
  for(i=0;i<4;i++){q=i*Math.PI/2+.4;d.rod(white,.010,.34,'z',px+.088*Math.cos(q),py+.088*Math.sin(q),pz+.42,8);}
  d.add(white,new THREE.TorusGeometry(.095,.022,12,30),px,py,pz+.60);d.add(white,new THREE.TorusGeometry(.092,.014,10,30),px,py,pz+.26);
  d.add(C.chrome,new THREE.CylinderGeometry(.002,.042,.20,14),px,py,pz+.56,Math.PI/2);for(i=0;i<8;i++){q=i*Math.PI/4;d.add(C.seam,new THREE.SphereGeometry(.009,6,5),px+.054*Math.cos(q),py+.054*Math.sin(q),pz+.46+(i%2)*.05);}
  // 방수포 받침
  d.rod(boomC,.13,.20,'x',.17,.06,hz+1.18,24);d.rod(boomC,.085,.26,'y',.17,.20,hz+1.18,20);d.done(true);
  var chev=marking(700,250,function(c,w,h){c.fillStyle='#15181b';c.fillRect(0,0,w,h);c.fillStyle='#eeff26';for(var i=0;i<7;i++){var x=20+i*98;c.beginPath();c.moveTo(x,18);c.lineTo(x+44,18);c.lineTo(x+88,h/2);c.lineTo(x+44,h-18);c.lineTo(x,h-18);c.lineTo(x+44,h/2);c.fill();}});
  chev.transparent=false;chev.depthWrite=true;
  var chevL=marking(700,250,function(c,w,h){c.translate(w,0);c.scale(-1,1);c.drawImage(chev.map.image,0,0);});chevL.transparent=false;chevL.depthWrite=true;
  decal(tele,chevL,.90,.32,.233,.02,hz+.42,Math.PI/2);decal(tele,chev,.90,.32,-.233,.02,hz+.42,-Math.PI/2);
  var wrist=crush.wrist=new THREE.Group();wrist.position.set(.17,.36,hz+1.18);tele.add(wrist);
  var n=carKit(wrist,'방수포');
  n.rod(boomC,.105,.26,'x',0,0,0,22);n.rod(dark,.080,.34,'z',0,0,.18,22);n.add(dark,new THREE.CylinderGeometry(.118,.080,.12,26),0,0,.40,Math.PI/2);n.rod(C.black,.120,.16,'z',0,0,.53,28);n.add(C.chrome,new THREE.TorusGeometry(.098,.012,10,28),0,0,.612);
  n.rod(C.seam,.090,.012,'z',0,0,.606,24);n.add(C.alu,new THREE.SphereGeometry(.045,14,10),0,0,.60);
  // 카메라와 조명
  n.round(dark,.20,.19,.22,.03,-.02,.235,.12);n.round(C.black,.15,.13,.03,.02,-.02,.24,.235);n.add(C.lens,new THREE.SphereGeometry(.038,14,10),-.05,.25,.245);n.round(steel,.05,.10,.10,.01,.12,.13,.10);n.round(dark,.09,.22,.10,.02,.17,.05,.24);
  n.tube(hose,.012,[[.10,.22,.02],[.20,.10,-.10],[.14,-.14,-.12]]);n.done(true);
  crush.socket.position.z=.64;wrist.add(crush.socket);
  tag(crusher,'crusher');
})();
crush.jet=buildJet(false);crush.jet.crush=true;
// 아랫붐 각도는 정해 두고, 윗붐의 각도와 길이를 화점까지의 거리에 맞춘다. 마지막에 방수포가 화점을 겨눈다.
crush.target=new THREE.Vector3();
function aimCrusher(){
  var F=crush.jet.u.landing.value.copy(scenario==='none'?crush.spot:fireFX.position),h=scenario==='none'?.35:.45,rot=crusher.rotation.y,b=crush.base;
  var tx=crusher.position.x+b.z*Math.sin(rot),tz=crusher.position.z+b.z*Math.cos(rot),D=Math.hypot(F.x-tx,F.z-tz);
  var yaw=Math.atan2(F.x-tx,F.z-tz)-rot;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
  var th=1.17,u=D-(scenario==='none'?6.4:8.4)-crush.L1*Math.cos(th)-crush.off*Math.sin(th)-.8,al=-.34;
  if(u<crush.L2*Math.cos(al))al=-Math.acos(clamp(u/crush.L2,.5,1));
  crush.target.copy(F);crush.target.y+=4*h;
  crush.aim={yaw:clamp(yaw,-.52,.52),low:th,up:al,ext:clamp(u/Math.cos(al)-crush.L2,0,3.4),h:h};
}
var crushQ=new THREE.Quaternion();
function poseCrusher(){
  var k=crush.k,a=crush.aim||{yaw:0,low:Math.PI/2,up:0,ext:0};
  var p=function(x,y){return smooth(x,y,k);};
  var th=Math.PI+(a.low-Math.PI)*p(0,.52),al=.16*p(.04,.30)+(a.up-.16)*p(.42,.84);
  crush.turn.rotation.y=a.yaw*p(.30,.62);crush.low.rotation.x=-th;crush.up.rotation.x=th-al;
  crush.tele.position.z=crush.ext=a.ext*p(.56,.92);
  // 기복 실린더가 아랫붐을 따라간다
  var y=1.35*Math.sin(th)+.04,z=1.35*Math.cos(th)+.62;crush.lift.rotation.x=-Math.atan2(y,z);crush.rod.position.z=Math.hypot(y,z);
  var w=p(.72,1);crush.wrist.quaternion.identity();
  if(w>0&&crush.aim){crusher.updateMatrixWorld(true);crush.wrist.lookAt(crush.target);crushQ.copy(crush.wrist.quaternion);crush.wrist.quaternion.identity().slerp(crushQ,w);}
}
// 켜면 붐을 들어 펴고 돌린 뒤 노즐을 맞추고, 다 펼친 뒤에 물이 나온다. 끄면 거꾸로 접는다.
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
    u.ground.value=scenario==='none'?1:0;u.lift.value=crush.aim.h;u.front.value=Math.min(2,(t-crush.jet.start)*1.1);
  }else crush.jet.u.front.value=0;
  crush.jet.root.visible=crush.on&&crush.k===1;
}
poseCrusher();
