/* ================= 차량 세부: 전조등, 셔터, 그릴, 문선, 하부 =================
   좌표는 각 차량 기준(m)이다. 앞이 +z, 바닥이 y=0. 같은 재질끼리 하나로 합쳐 그리기 횟수를 늘리지 않는다. */
function carKit(car,name){
  var bins=new Map(),e=new THREE.Euler(),q=new THREE.Quaternion(),m4=new THREE.Matrix4(),one=new THREE.Vector3(1,1,1);
  var kit={
    add:function(mat,g,x,y,z,rx,ry,rz){
      g=g.index?g.toNonIndexed():g;Object.keys(g.attributes).forEach(function(k){if(k!=='position'&&k!=='normal')g.deleteAttribute(k);});
      m4.compose(new THREE.Vector3(x||0,y||0,z||0),q.setFromEuler(e.set(rx||0,ry||0,rz||0)),one);g.applyMatrix4(m4);
      if(!bins.has(mat))bins.set(mat,[]);bins.get(mat).push(g);return kit;
    },
    box:function(mat,w,h,d,x,y,z,rx,ry,rz){return kit.add(mat,new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);},
    round:function(mat,w,h,d,r,x,y,z,rx,ry,rz){return kit.add(mat,new THREE.RoundedBoxGeometry(w,h,d,2,r),x,y,z,rx,ry,rz);},
    rod:function(mat,r,len,axis,x,y,z,seg){return kit.add(mat,new THREE.CylinderGeometry(r,r,len,seg||16),x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);},
    tube:function(mat,r,pts){
      var c=new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3().fromArray(p);}),false,'centripetal');
      return kit.add(mat,new THREE.TubeGeometry(c,pts.length*5,r,7));
    },
    done:function(cast){
      bins.forEach(function(list,mat){
        var o=mesh(THREE.BufferGeometryUtils.mergeGeometries(list,false),mat,0,0,0,car);
        o.name=name;o.userData.keepSeparate=true;o.castShadow=!!cast&&!mat.transparent;
        if(mat.transparent)o.renderOrder=3;
      });
    }
  };
  return kit;
}
var carMat;
function carMaterials(){
  if(carMat)return carMat;
  var env={envMap:ENV_TEX,envMapIntensity:1.25};
  carMat={
    seat:coat('343a40',.8,.02),belt:coat('c62a16',.6,.02),cylinder:coat('d8b21c',.30,.10),cloth:coat('23282b',.88,.02),screen:coat('0c1a22',.12,.3),
    tint:M(0x26343a,.05,.1,{transparent:true,opacity:.44,depthWrite:false}),redGlass:M(0xb80a14,.08,.1,{transparent:true,opacity:.50,depthWrite:false}),
    seam:coat('0d0c0c',.9,0),black:coat('161b21',.53,.1),rubber:coat('202123',.8,.01),alu:coat('c3c7c9',.34,.62),wheel:coat('b9bcbd',.30,.58),wheelDark:coat('202427',.36,.30),slat:coat('d3d2cb',.38,.28),chrome:coat('d5d8d4',.24,.66),
    lens:coat('effbff',.17,.27,'lamp'),amber:coat('d9730c',.22,.1),red:coat('ae0619',.22,.1),glass:coat('183342',.15,.32,'glass'),
    mirror:M(0xf1f4f5,.07,.96,{side:THREE.DoubleSide,envMap:env.envMap,envMapIntensity:env.envMapIntensity}),
    clear:M(0x1c2428,.05,.1,{transparent:true,opacity:.10,depthWrite:false,envMap:env.envMap,envMapIntensity:env.envMapIntensity}),
    well:M(0x0b0c0d,.95,0,{side:THREE.DoubleSide})
  };
  Object.keys(carMat).forEach(function(k){carMat[k].userData.fleet=true;});
  [carMat.clear,carMat.tint,carMat.redGlass].forEach(function(m){finish(m,[1.5,0,0,0],null,true);});
  return carMat;
}
// 반사경, 프로젝터 렌즈, 앞 유리로 이루어진 둥근 전조등. 정면은 +z.
function roundLamp(kit,C,x,y,z,R){
  var p=[];for(var i=0;i<=9;i++){var r=.012+(R-.012)*i/9;p.push(new THREE.Vector2(r,.052*Math.pow(r/R,2)));}
  kit.add(C.mirror,new THREE.LatheGeometry(p,36),x,y,z,Math.PI/2);
  kit.add(C.chrome,new THREE.TorusGeometry(R+.004,.0085,10,40),x,y,z+.050);
  kit.add(C.black,new THREE.TorusGeometry(R*.47,.007,8,32),x,y,z+.022);
  var eye=new THREE.SphereGeometry(R*.44,24,14);eye.scale(1,1,.55);kit.add(C.lens,eye,x,y,z+.012);
  var dome=new THREE.SphereGeometry(R,32,8,0,Math.PI*2,0,Math.PI/2);dome.scale(1,.24,1);kit.add(C.clear,dome,x,y,z+.050,Math.PI/2);
}
// 모서리를 둥글린 다각형. 점은 [가로,세로].
function softPoly(pts,r,Kind){
  var s=new (Kind||THREE.Shape)(),n=pts.length;
  pts.forEach(function(p,i){
    var a=pts[(i+n-1)%n],b=pts[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),q=Math.min(p[2]===undefined?r:p[2],la*.45,lb*.45);
    var x0=p[0]+(a[0]-p[0])*q/la,y0=p[1]+(a[1]-p[1])*q/la,x1=p[0]+(b[0]-p[0])*q/lb,y1=p[1]+(b[1]-p[1])*q/lb;
    if(i)s.lineTo(x0,y0);else s.moveTo(x0,y0);
    if(q>.0005)s.quadraticCurveTo(p[0],p[1],x1,y1);
  });
  s.closePath();return s;
}
// 옆면에 붙는 판: (z,y) 윤곽을 양쪽 옆면에 세운다. 바깥면이 x=±X이고 가장자리는 얇게 깎는다.
function sidePlate(kit,mat,pts,X,depth,r,holes,edge,sides){
  var e=edge===undefined?.005:edge,sh=softPoly(pts,r||0);
  (holes||[]).forEach(function(h){sh.holes.push(softPoly(h[0],h[1],THREE.Path));});
  (sides||[-1,1]).forEach(function(s){
    var g=new THREE.ExtrudeGeometry(sh,{depth:depth-2*e,bevelEnabled:e>0,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:6});
    g.translate(0,0,e);kit.add(mat,g,s>0?X:-X+depth,0,0,0,-Math.PI/2);
  });
}
/* 바퀴: 타이어, 림, 허브를 한 번에 깎는다. 축은 +Y로 그린 뒤 차량 옆으로 눕힌다. o={r,w,rim,type} */
function roadWheel(kit,C,s,x,y,z,o){
  var r=o.r,w=o.w,q=o.rim,i,g,face,m4=new THREE.Matrix4(),e=new THREE.Euler(),qt=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1);
  function put(mat,geo){kit.add(mat,geo,x,y,z,0,0,s>0?-Math.PI/2:Math.PI/2);}
  function lathe(mat,pts,seg){put(mat,new THREE.LatheGeometry(pts.map(function(p){return new THREE.Vector2(p[0],p[1]);}),seg||56));}
  function around(mat,n,rad,ax,make,off,tilt){for(i=0;i<n;i++){var t=(i+(off||0))*Math.PI*2/n;g=make();if(tilt)g.rotateZ(tilt);g.translate(rad,ax,0);g.rotateY(t);put(mat,g);}}
  lathe(C.rubber,[[q,-.45*w],[q+.02,-.50*w],[.80*r,-.52*w],[.94*r,-.50*w],[.988*r,-.44*w],[r,-.35*w],[r,.35*w],[.988*r,.44*w],[.955*r,.482*w],[.925*r,.500*w],
    [.915*r,.496*w],[.85*r,.516*w],[.76*r,.520*w],[q+.045,.505*w],[q+.040,.496*w],[q+.012,.482*w],[q,.45*w]],64);
  var hex=function(a,h){return function(){return new THREE.CylinderGeometry(a,a,h,6);};},round=function(a,h){return function(){return new THREE.CylinderGeometry(a,a*1.08,h,14);};};
  if(o.type==='front'){
    // 앞바퀴: 원판이 바깥으로 볼록하고 둥근 구멍 열 개가 뚫려 있다
    lathe(C.wheel,[[q+.016,.478*w],[q+.018,.492*w],[q+.006,.500*w],[q-.010,.488*w],[q-.017,.40*w],[q-.022,.31*w],[q-.050,.29*w],[q-.066,.33*w],[.60*q,.500*w],[.565*q,.518*w],[.36*q,.518*w]]);
    var slope=Math.atan2(.17*w,.34*q);
    around(C.seam,10,.735*q,.428*w,function(){var c=new THREE.CircleGeometry(.0235,18);c.rotateX(-Math.PI/2);return c;},.5,-slope);
    around(C.wheel,10,.735*q,.428*w,function(){var c=new THREE.TorusGeometry(.0245,.0035,6,20);c.rotateX(-Math.PI/2);return c;},.5,-slope);
    around(C.chrome,10,.475*q,.545*w,hex(.0155,.030));around(C.black,10,.475*q,.522*w,round(.021,.008));
    lathe(C.black,[[.365*q,.50*w],[.365*q,.64*w],[.34*q,.675*w],[.10*q,.69*w],[.0,.69*w]],32);
    around(C.chrome,8,.295*q,.688*w,hex(.0075,.012),.5);
  }else if(o.type==='rear'){
    // 뒷바퀴: 겹바퀴라 원판이 안쪽 깊이 들어가 있다
    lathe(C.wheel,[[q+.016,.478*w],[q+.018,.492*w],[q+.006,.500*w],[q-.010,.488*w],[q-.017,.38*w],[q-.020,.10*w],[q-.036,-.10*w],[q-.060,-.16*w],[.74*q,-.10*w],[.60*q,.02*w],[.56*q,.03*w],[.40*q,.03*w]]);
    around(C.seam,8,.745*q,-.088*w,function(){var c=new THREE.CircleGeometry(.024,18);c.rotateX(-Math.PI/2);return c;},.5,-.45);
    around(C.chrome,10,.485*q,.065*w,hex(.0155,.034));around(C.black,10,.485*q,.036*w,round(.021,.008));
    lathe(C.black,[[.40*q,.0],[.40*q,.20*w],[.36*q,.235*w],[.20*q,.25*w],[.19*q,.30*w],[.0,.30*w]],32);
    around(C.chrome,8,.29*q,.246*w,hex(.0085,.016),.5);
  }else{
    // 대형 단륜: 볼트로 조인 바깥 고리, 깊은 원판, 유성기어 허브
    lathe(C.wheelDark,[[q+.022,.470*w],[q+.026,.500*w],[q+.014,.520*w],[q-.022,.520*w],[q-.030,.505*w],[q-.036,.40*w],[q-.046,.12*w],[q-.070,.05*w],[.62*q,.09*w],[.58*q,.12*w],[.50*q,.12*w]],64);
    around(C.chrome,24,q-.003,.528*w,hex(.0085,.012));
    around(C.seam,6,.745*q,.075*w,function(){var c=new THREE.CircleGeometry(.030,18);c.rotateX(-Math.PI/2);return c;},.5,-.24);
    around(C.chrome,16,.655*q,.100*w,hex(.0135,.030));
    lathe(C.wheelDark,[[.545*q,.10*w],[.545*q,.24*w],[.51*q,.275*w],[.40*q,.29*w],[.385*q,.40*w],[.35*q,.425*w],[.16*q,.435*w],[.0,.435*w]],40);
    around(C.chrome,12,.455*q,.288*w,hex(.0095,.016));around(C.chrome,6,.26*q,.434*w,hex(.0085,.012),.5);
    lathe(C.chrome,[[.075*q,.43*w],[.075*q,.452*w],[.0,.452*w]],16);
    // 공기압 조절 호스
    var c=new THREE.CatmullRomCurve3([[.06*q,.452*w,0],[.30*q,.47*w,.02],[.62*q,.40*w,.03],[.93*q,.44*w,.01]].map(function(p){return new THREE.Vector3().fromArray(p);}));
    put(C.black,new THREE.TubeGeometry(c,14,.007,7));
  }
}
// 타이어 옆면 글자: 규격만 옅게 새긴다
function tyreMark(car,wheels,text){
  if(softwareRenderer)return;
  var m=marking(1024,1024,function(c){
    c.translate(512,512);c.fillStyle='#5d6060';c.font='900 54px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    [0,Math.PI].forEach(function(base){for(var i=0;i<text.length;i++){c.save();c.rotate(base+(i-(text.length-1)/2)*.088);c.fillText(text[i],0,-438);c.restore();}});
    [Math.PI/2,-Math.PI/2].forEach(function(a){c.save();c.rotate(a);c.font='700 34px Arial,sans-serif';'RADIAL  TUBELESS'.split('').forEach(function(ch,i){c.save();c.rotate((i-7.5)*.052);c.fillText(ch,0,-438);c.restore();});c.restore();});
  });
  m.roughness=.85;m.metalness=0;m.opacity=.62;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;
  var geos=wheels.map(function(w){
    var g=new THREE.RingGeometry(.80*w.r,.99*w.r*.93,48,1),s=Math.sign(w.x),p=g.attributes.position,uv=g.attributes.uv;
    for(var i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/w.r*.5,.5+p.getY(i)/w.r*.5);
    g.rotateY(s*Math.PI/2);g.translate(w.x+s*(w.width*.521),w.y,w.z);return g;
  });
  var o=mesh(THREE.BufferGeometryUtils.mergeGeometries(geos,false),m,0,0,0,car);o.castShadow=false;o.userData.keepSeparate=true;o.name='타이어 규격';
}
/* 네모난 등화: 검은 틀, 은색 반사판, 알알이 박힌 LED, 맑은 덮개. 앞은 +z이고 ry로 돌린다. */
function ledLamp(kit,C,lit,x,y,z,w,h,ry,cols,rows,back){
  var c=Math.cos(ry||0),s=Math.sin(ry||0);
  function at(dx,dy,dz){return [x+dx*c+dz*s,y+dy,z-dx*s+dz*c];}
  function add(mat,g,dx,dy,dz){var p=at(dx,dy,dz);kit.add(mat,g,p[0],p[1],p[2],0,ry||0);}
  add(C.black,new THREE.RoundedBoxGeometry(w+.030,h+.030,.040,2,.014),0,0,0);
  add(back||C.mirror,new THREE.RoundedBoxGeometry(w,h,.010,2,.004),0,0,.019);
  for(var i=0;i<cols;i++)for(var j=0;j<rows;j++){
    var cw=w/cols,ch=h/rows,d=new THREE.SphereGeometry(Math.min(cw,ch)*.33,10,6,0,Math.PI*2,0,Math.PI/2);d.scale(1,.55,1);d.rotateX(Math.PI/2);
    add(lit,d,(i+.5)*cw-w/2,(j+.5)*ch-h/2,.023);
    if(i)add(C.chrome,new THREE.BoxGeometry(.0025,h*.96,.010),i*cw-w/2,0,.026);
  }
  add(C.clear,new THREE.RoundedBoxGeometry(w+.012,h+.012,.022,2,.009),0,0,.036);
}
// 미끄럼막이 무늬판: 마름모 돌기를 번갈아 눕힌다. 윗면은 +y, 옆면은 ±x.
function treadPlate(kit,mat,x,y,z,a,b,face){
  var step=.052;
  for(var i=0;i<Math.floor(a/step);i++)for(var j=0;j<Math.floor(b/step);j++){
    var g=new THREE.BoxGeometry(.034,.003,.008),u=(i+.5)*step-a/2,v=(j+.5)*step-b/2;g.rotateY((i+j)%2?.785:-.785);
    if(face){g.rotateZ(-face*Math.PI/2);kit.add(mat,g,x,y+u,z+v);}else kit.add(mat,g,x+u,y,z+v);
  }
}
// 알루미늄 롤 셔터: 볼록한 살이 실제로 골을 만든다.
function rollShutter(len,h){
  var slat=Math.round(h/.0262),prof=[0,.0046,.0058,.0046],pos=[],idx=[],n=slat*4;
  for(var i=0;i<=n;i++){var y=h/2-h*i/n,z=prof[i%4];pos.push(-len/2,y,z,len/2,y,z);if(i){var b=i*2;idx.push(b-2,b,b-1,b,b+1,b-1);}}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function truckWheels(){
  var T=[];[-1,1].forEach(function(s){[2.567,-1.99].forEach(function(z){T.push({x:s*.987,y:.464,z:z,r:.462,width:.348});});});return T;
}
// 운전실: 유리창이 실제로 뚫린 옆판, 문, 좌석과 공기호흡기, 지붕 경광등
function truckCab(k,C,paint){
  var i,j,front=[[2.375,1.745],[2.375,2.312],[3.205,2.312],[3.338,1.715],[3.292,1.615],[2.965,1.615],[2.850,1.745]],rear=[[1.205,1.745],[1.205,2.292],[1.985,2.292],[1.985,1.745]];
  var cab=[[.822,.745,.02]],a;
  for(i=0;i<=16;i++){a=Math.PI-(.46+(Math.PI-.92)*i/16);cab.push([2.567+.605*Math.cos(a),.464+.605*Math.sin(a),.03]);}
  cab.push([3.470,.745,.03],[3.545,1.10,.05],[3.505,1.50,.06],[3.375,2.360,.05],[3.300,2.430,.04],[.822,2.430,.03]);
  sidePlate(k,paint,cab,1.150,.075,.03,[[front,.055],[rear,.055]],.010);
  // 문은 차체보다 살짝 도드라지고 둘레에 틈이 있다
  function door(pts,hole){
    var grow=pts.map(function(p){return [p[0]+Math.sign(p[0]-hole[2])*.010,p[1]+Math.sign(p[1]-hole[3])*.010];});
    sidePlate(k,C.seam,grow,1.1525,.02,.05,[[hole[0],.055]],0);sidePlate(k,paint,pts,1.1615,.02,.045,[[hole[0],.055]],.006);
  }
  door([[2.250,1.125],[2.250,2.395],[3.235,2.395],[3.415,1.640],[3.420,1.125]],[front,.055,2.8,1.6]);
  door([[1.090,.800],[1.090,2.375],[2.095,2.375],[2.095,.990],[1.945,.800]],[rear,.055,1.6,1.6]);
  [-1,1].forEach(function(s){
    [front,rear].forEach(function(w){
      var sh=softPoly(w,.055).getPoints(8).map(function(p){return [s*1.159,p.y,p.x];});sh.push(sh[0]);
      k.tube(C.black,.0135,sh);
    });
  });
  sidePlate(k,C.tint,front.map(function(p){return [p[0]+(p[0]>2.8?.01:-.01),p[1]+(p[1]>2?.01:-.01)];}),1.140,.008,.05,null,0);
  sidePlate(k,C.tint,rear.map(function(p){return [p[0]+(p[0]>1.6?.01:-.01),p[1]+(p[1]>2?.01:-.01)];}),1.140,.008,.05,null,0);
  [-1,1].forEach(function(s){
    // 앞창 가운데 세로 고무, 문 손잡이, 발판, 앞모서리 바람막이
    k.box(C.black,.012,.62,.022,s*1.146,2.02,3.02,.0);
    k.round(C.black,.030,.62,.085,.012,s*1.140,1.880,3.520,-.150);
    [[.800,.42],[.640,.46]].forEach(function(r){k.round(C.alu,.19,.022,r[1],.006,s*1.060,r[0]-.27,1.52);treadPlate(k,C.chrome,s*1.060,r[0]-.2575,1.52,.17,r[1]-.02);});
    k.round(C.black,.03,.36,.52,.01,s*.975,.56,1.52);
    // 연료통: 무늬 있는 알루미늄 상자와 조임 띠
    k.round(C.alu,.40,.44,.62,.045,s*.955,.625,.545);treadPlate(k,C.chrome,s*1.157,.625,.545,.36,.54,s);
    [-.20,.20].forEach(function(e){k.round(C.black,.008,.455,.038,.003,s*1.158,.625,.545+e);});k.rod(C.black,.045,.05,'y',s*.98,.865,.38,20);
    // 앞좌석과 뒷좌석: 머리받이, 붉은 안전띠, 공기호흡기 용기
    var seat=C.seat;
    [[.56,2.42],[.56,1.20],[.05,1.20]].forEach(function(r){
      if(!r[0]||s<0&&r[0]===.05)return;
      k.round(seat,.47,.15,.46,.05,s*r[0],1.59,r[1]+.22);k.round(seat,.46,.66,.13,.05,s*r[0],1.93,r[1],-.10);k.round(seat,.27,.17,.10,.04,s*r[0],2.33,r[1]-.04);
      k.box(C.belt,.045,.62,.008,s*(r[0]+.12),1.95,r[1]+.072,-.10);
    });
    k.add(C.cylinder,new THREE.CapsuleGeometry(.075,.36,6,18),s*.86,1.95,1.10);k.rod(C.black,.020,.07,'y',s*.86,2.24,1.10,12);[1.84,2.06].forEach(function(y){k.add(C.black,new THREE.TorusGeometry(.077,.008,8,22),s*.86,y,1.10,Math.PI/2);});
    k.round(C.cloth,.05,.46,1.10,.02,s*1.060,1.34,2.86);
  });
  k.box(C.black,2.12,.02,2.60,0,2.405,2.16);k.box(C.black,2.12,.03,2.60,0,1.30,2.16);k.round(C.cloth,2.10,.24,.30,.06,0,1.60,3.23,.18);
  k.round(C.black,.26,.17,.024,.008,.08,1.80,3.18,-.30);k.round(C.screen,.225,.135,.006,.004,.08,1.803,3.166,-.30);
  k.round(C.black,.60,.13,.26,.04,.57,1.72,3.24,.10);
  // 지붕 경광등: 붉은 투명 덮개 안에 등판이 늘어서 있다
  k.round(C.black,1.90,.050,.42,.020,0,2.600,3.055);k.round(C.alu,1.82,.018,.30,.006,0,2.632,3.055);
  for(i=0;i<12;i++){
    var x=(i-5.5)*.148,m=i%2?truckBlueMat:truckBeaconMat;if(Math.abs(x)<.16)continue;
    [1,-1].forEach(function(f){
      k.round(C.mirror,.128,.070,.012,.004,x,2.684,3.055+f*.128,f*-.12);
      for(j=0;j<3;j++){var d=new THREE.SphereGeometry(.0145,10,6);k.add(m,d,x+(j-1)*.040,2.684,3.055+f*.138);}
    });
  }
  k.round(C.black,.27,.10,.27,.02,0,2.688,3.055);for(j=0;j<5;j++)k.round(C.seam,.21,.007,.004,.001,0,2.655+j*.016,3.192);
  k.round(C.redGlass,1.86,.130,.345,.050,0,2.692,3.055);
  [-.62,0,.62].forEach(function(x){k.box(C.seam,.006,.128,.350,x,2.692,3.055);});
  [-1,1].forEach(function(s){k.round(C.black,.045,.135,.355,.02,s*.925,2.692,3.055);k.round(C.alu,.05,.05,.34,.01,s*.70,2.580,3.055);});
  // 앞면 이음선, 보닛 손잡이, 안테나, 와이퍼 뿌리
  k.box(C.seam,2.03,.008,.006,0,1.462,3.690);k.box(C.seam,2.03,.008,.006,0,1.022,3.706);[-1,1].forEach(function(s){k.box(C.seam,.008,.44,.006,s*1.012,1.242,3.690);k.round(C.black,.10,.022,.020,.006,s*.42,1.045,3.712);k.rod(C.black,.024,.040,'z',s*.46,1.500,3.690,14);});
  k.rod(C.black,.006,.62,'y',-.93,2.92,2.35,8);k.rod(C.black,.020,.04,'y',-.93,2.61,2.35,12);
}
// 적재함: 옆 등화, 사다리꼴 바퀴 테, 지붕 장비, 뒤쪽 등화
function truckBody(k,C,paint){
  var i,j;
  truckWheels().forEach(function(w){roadWheel(k,C,Math.sign(w.x),w.x,w.y,w.z,{r:w.r,w:w.width,rim:.300,type:w.z>0?'front':'rear'});});
  var arch=[[-2.665,.475],[-2.585,.885],[-2.390,1.062],[-1.590,1.062],[-1.395,.885],[-1.315,.475]],inner=[[-1.375,.475],[-1.448,.862],[-1.618,1.004],[-2.362,1.004],[-2.532,.862],[-2.605,.475]];
  sidePlate(k,C.alu,arch.concat(inner),1.232,.045,.03,null,.004);
  [-1,1].forEach(function(s){
    k.box(C.well,.52,.02,1.24,s*.93,1.055,-1.99);[-2.63,-1.35].forEach(function(z){k.box(C.well,.52,.58,.02,s*.93,.78,z);});k.box(C.well,.02,.60,1.24,s*.66,.78,-1.99);
    var a=s*Math.PI/2,lit=s<0?truckBeaconMat:truckBlueMat;
    [-3.371,.367].forEach(function(z){ledLamp(k,C,lit,s*1.215,2.503,z,.200,.135,a,5,3,C.red);ledLamp(k,C,C.lens,s*1.215,2.503,z+(z<0?.320:-.320),.190,.135,a,5,3);});
    // 셔터 잠금 막대와 손잡이, 아래 수납함 이음선
    [[-3.126,1.146],[-1.146,1.466],[.181,1.041]].forEach(function(r){
      k.round(C.alu,.020,.060,r[1]-.05,.006,s*1.236,1.222,r[0]);k.round(C.black,.024,.030,.16,.008,s*1.250,1.222,r[0]);
      k.round(C.alu,.040,.050,r[1]+.05,.010,s*1.222,2.352,r[0]);
    });
    [[-3.209,1.105],[-.956,.696],[-.038,1.104]].forEach(function(r){
      sidePlate(k,C.seam,[[r[0]-r[1]/2+.008,.492],[r[0]-r[1]/2+.008,1.112],[r[0]+r[1]/2-.008,1.112],[r[0]+r[1]/2-.008,.492]],1.1925,.006,.02,null,0,[s]);
      sidePlate(k,paint,[[r[0]-r[1]/2+.018,.502],[r[0]-r[1]/2+.018,1.060],[r[0]+r[1]/2-.018,1.060],[r[0]+r[1]/2-.018,.502]],1.2035,.014,.02,null,.005,[s]);
    });
    // 방수구 두 개: 암나사 고리와 은색 덮개, 늘어진 사슬
    [-.30,.16].forEach(function(z){k.rod(C.chrome,.052,.050,'x',s*1.222,.705,z,24);k.rod(C.alu,.060,.022,'x',s*1.252,.705,z,24);for(j=0;j<4;j++){var t=j*Math.PI/2+.4;k.round(C.alu,.020,.020,.020,.004,s*1.252,.705+.060*Math.cos(t),z+.060*Math.sin(t));}
      k.tube(C.chrome,.0035,[[s*1.262,.700,z],[s*1.256,.610,z+.05],[s*1.225,.640,z+.10]]);});
    // 가운데 붉은 판: 오르는 발판과 손잡이
    [1.36,1.70,2.04].forEach(function(y){k.round(C.black,.060,.030,.33,.008,s*1.218,y,-2.193);treadPlate(k,C.alu,s*1.225,y+.0165,-2.193,.055,.31);});
    k.tube(C.chrome,.013,[[s*1.198,1.30,-2.42],[s*1.262,1.34,-2.42],[s*1.262,2.22,-2.42],[s*1.198,2.26,-2.42]]);
    // 지붕 앞 작업등
    k.rod(C.black,.014,.30,'y',s*1.02,2.98,.62,10);k.round(C.black,.21,.145,.075,.014,s*1.02,3.150,.64,-.12);k.round(C.mirror,.180,.115,.010,.004,s*1.02,3.153,.678,-.12);for(j=0;j<8;j++)k.add(C.lens,new THREE.SphereGeometry(.015,8,6),s*1.02+((j%4)-1.5)*.043,3.153+(j<4?.027:-.027),.683);k.round(C.clear,.186,.120,.010,.005,s*1.02,3.153,.694,-.12);
    // 뒤 등화 묶음과 반사판, 발판
    ledLamp(k,C,s<0?truckBeaconMat:truckBlueMat,s*.966,2.504,-3.810,.215,.140,Math.PI,5,3,C.red);ledLamp(k,C,C.lens,s*.660,2.504,-3.810,.215,.140,Math.PI,5,3);
    ledLamp(k,C,C.red,s*1.020,.690,-3.800,.110,.150,Math.PI,3,4,C.red);ledLamp(k,C,C.amber,s*.885,.690,-3.800,.110,.150,Math.PI,3,4,C.amber);ledLamp(k,C,C.lens,s*.750,.690,-3.800,.110,.150,Math.PI,3,4);
    k.round(C.black,.055,.055,.055,.012,s*.72,2.665,-3.800);
  });
  k.round(C.black,.16,.10,.08,.02,0,2.655,-3.815);k.add(C.glass,new THREE.SphereGeometry(.024,14,10),0,2.645,-3.856);
  k.round(C.alu,2.20,.035,.30,.008,0,.420,-3.74);treadPlate(k,C.chrome,0,.4385,-3.80,2.10,.20);
  // 지붕: 알루미늄 바닥, 접는 사다리, 흡수관 두 줄, 덮개를 씌운 장비
  k.box(C.alu,2.10,.012,4.30,0,2.876,-1.55);treadPlate(k,C.chrome,-.02,2.8835,-.10,.30,1.0);
  [-.86,-.50].forEach(function(x){k.round(C.alu,.028,.070,3.35,.006,x,3.030,-1.72);});for(i=0;i<11;i++)k.rod(C.alu,.014,.36,'x',-.68,3.030,-3.25+i*.306,10);
  [-.80,-.56].forEach(function(x){k.round(C.alu,.024,.060,3.05,.006,x,3.100,-1.60);});for(i=0;i<10;i++)k.rod(C.alu,.013,.24,'x',-.68,3.100,-2.98+i*.306,10);
  [-3.2,-.35].forEach(function(z){k.round(C.black,.46,.022,.05,.006,-.68,2.985,z);[-.90,-.46].forEach(function(x){k.round(C.black,.020,.16,.05,.006,x,3.04,z);});});
  [.36,.545].forEach(function(x){
    k.rod(C.rubber,.066,3.05,'z',x,3.020,-1.88,20);for(i=0;i<44;i++)k.add(C.rubber,new THREE.TorusGeometry(.066,.0075,6,18),x,3.020,-3.37+i*.069);
    [-3.46,-.30].forEach(function(z){k.rod(C.alu,.074,.10,'z',x,3.020,z,22);k.rod(C.chrome,.085,.026,'z',x,3.020,z,22);[0,1].forEach(function(e){k.round(C.alu,.030,.030,.040,.006,x+(e?.088:-.088),3.020,z);});});
  });
  [-3.0,-1.9,-.8].forEach(function(z){k.round(C.black,.42,.014,.035,.004,.45,3.096,z);k.round(C.black,.40,.030,.05,.006,.45,2.935,z);});
  var tarp=new THREE.BoxGeometry(.56,.20,2.55,6,3,26),p=tarp.attributes.position;
  for(i=0;i<p.count;i++){var px=p.getX(i),py=p.getY(i),pz=p.getZ(i),up=py>0?1:0;
    p.setY(i,py+up*(.020*Math.sin(pz*7.3+px*9)+.016*Math.sin(pz*15.1-px*6)-.10*px*px*3)-(up?0:.0));p.setX(i,px+(py>-.09?.012*Math.sin(pz*11+py*20):0));}
  tarp=tarp.toNonIndexed();tarp.deleteAttribute('uv');tarp=THREE.BufferGeometryUtils.mergeVertices(tarp.deleteAttribute('normal'));tarp.computeVertexNormals();k.add(C.cloth,tarp,-.07,2.985,-1.75);
  [-2.75,-2.1,-1.4,-.75].forEach(function(z){k.round(C.black,.575,.012,.030,.004,-.07,3.098,z);[-1,1].forEach(function(s){k.round(C.black,.010,.20,.030,.003,-.07+s*.292,2.99,z);});});
}
function truckDetails(){
  var C=carMaterials(),k=carKit(truck,'펌프차 세부'),paint=coat('e03a10',.25,.18);
  function outline(s,x,z0,z1,y0,y1){
    var w=.009;
    [[z0,(y0+y1)/2,w,y1-y0],[z1,(y0+y1)/2,w,y1-y0],[(z0+z1)/2,y0,z1-z0+w,w],[(z0+z1)/2,y1,z1-z0+w,w]].forEach(function(r){k.box(C.seam,.008,r[3],r[2],s*x,r[1],r[0]);});
  }
  // 그릴: 비스듬한 날개판
  for(var i=0;i<5;i++)k.round(C.black,.90,.020,.050,.006,0,.757+.049*i,3.768,.42);
  // 앞범퍼 밑 바람막이와 견인 고리
  k.round(C.black,2.14,.11,.24,.03,0,.302,3.575);
  [-1,1].forEach(function(s){
    [[.660,.074],[.838,.084]].forEach(function(r){roundLamp(k,C,s*r[0],.866,3.750,r[1]);});
    for(j=0;j<4;j++)k.round(C.amber,.030,.036,.018,.006,s*1.022,.795+j*.047,3.766);k.round(C.mirror,.086,.224,.010,.006,s*1.022,.866,3.757);
    k.round(C.clear,.548,.256,.022,.010,s*.823,.865,3.800);
    ledLamp(k,C,C.lens,s*.842,.532,3.785,.235,.082,0,6,2);ledLamp(k,C,s<0?truckBeaconMat:truckBlueMat,s*.300,.864,3.790,.150,.066,0,4,2,C.red);
    ledLamp(k,C,C.lens,s*.991,2.468,3.655,.190,.046,0,6,1);
    k.add(C.black,new THREE.TorusGeometry(.036,.011,8,20),s*.62,.33,3.71,0,Math.PI/2);
    // 범퍼가 옆으로 감아 돈다. 옆면에는 오름 발판이 파여 있다.
    k.round(paint,.108,.37,.44,.04,s*1.104,.519,3.452);
    k.round(C.seam,.014,.135,.27,.006,s*1.155,.552,3.43);
    k.round(C.chrome,.052,.016,.262,.005,s*1.146,.492,3.43);
    for(var j=0;j<6;j++)k.box(C.seam,.040,.004,.010,s*1.150,.501,3.325+j*.042);
    // 문 이음선과 경첩
    [[3.372,1.22],[3.372,1.62],[2.196,.95],[2.196,1.24]].forEach(function(r){k.round(C.black,.026,.085,.034,.008,s*1.158,r[1],r[0]);});
    // 셔터와 레일, 손잡이 봉
    [[-3.126,1.146],[-1.146,1.466],[.181,1.041]].forEach(function(r){
      k.add(C.slat,rollShutter(r[1]-.03,1.12),s*1.2285,1.754,r[0],0,s*Math.PI/2);
      [-1,1].forEach(function(e){k.round(C.alu,.030,1.18,.026,.006,s*1.226,1.755,r[0]+e*(r[1]/2-.004));});
      k.rod(C.chrome,.011,r[1]*.62,'z',s*1.262,1.262,r[0]);
    });
    // 옆 표시등
    [-3.60,-.86,.36].forEach(function(z){k.round(C.black,.012,.062,.128,.004,s*1.192,.585,z);k.round(C.amber,.018,.044,.108,.008,s*1.198,.585,z);});
    // 판스프링
    for(j=0;j<4;j++)[2.567,-1.99].forEach(function(z){k.box(C.seam,.075,.012,1.06-j*.2,s*.42,.575-j*.016,z);});
    k.box(C.black,.05,.20,.05,s*.62,.47,-3.60);
    k.round(C.red,.07,.05,.014,.005,s*1.02,.40,-3.708);
  });
  // 하부: 차축, 차동기어, 추진축, 소음기, 뒤 안전 가로대
  [2.567,-1.99].forEach(function(z){k.rod(C.black,.075,1.9,'x',0,.464,z);});
  var diff=new THREE.SphereGeometry(.205,24,16);diff.scale(1,1,1.15);k.add(C.black,diff,0,.47,-1.99);
  k.rod(C.black,.048,3.0,'z',0,.50,-.42);k.rod(C.rubber,.145,.85,'x',.12,.43,.36,24);
  k.round(C.alu,2.08,.105,.075,.02,0,.40,-3.665);
  // 뒤 셔터
  k.add(C.slat,rollShutter(1.30,1.28),0,1.66,-3.8145,0,Math.PI);
  [-1,1].forEach(function(s){k.round(C.alu,.030,1.33,.022,.006,s*.668,1.657,-3.812);});
  k.rod(C.chrome,.012,.78,'x',0,1.085,-3.842);
  truckCab(k,C,paint);truckBody(k,C,paint);
  k.done(true);
  tyreMark(truck,truckWheels(),'315/80 R22.5');
}
function ambulanceDetails(){
  var C=carMaterials(),k=carKit(ambulance,'구급차 세부'),white=coat('F4F6F4',.26,.12);
  // 벽돌 쌓기 모양의 입체 그릴
  k.box(C.seam,1.376,.342,.004,0,.63,2.6515);
  var W=1.373,H=.337,rows=8,dy=H/rows,dx=W/25,i,j;
  for(j=0;j<=rows;j++)k.box(C.alu,W,.0115,.012,0,.63-H/2+j*dy,2.658);
  for(j=0;j<rows;j++)for(i=0;i<=25;i++){
    var x=-W/2+(i+(j%2?.5:0))*dx;if(x>W/2)continue;
    k.box(C.alu,.0085,dy,.011,x,.63-H/2+(j+.5)*dy,2.6575);
  }
  k.round(C.black,1.80,.085,.12,.03,0,.352,2.575);
  [-1,1].forEach(function(s){
    // 여섯 칸 전조등: 칸마다 은색 테와 프로젝터 렌즈
    [.78,.86].forEach(function(x){[.625,.715,.795].forEach(function(y){
      k.round(C.mirror,.073,.063,.030,.010,s*x,y,2.640);
      var eye=new THREE.SphereGeometry(.0185,18,10);eye.scale(1,1,.6);k.add(C.glass,eye,s*x,y,2.659);
      k.add(C.chrome,new THREE.TorusGeometry(.0195,.0028,6,22),s*x,y,2.661);
    });});
    // 바퀴집 안쪽
    [1.66,-1.64].forEach(function(z){
      k.add(C.well,new THREE.CylinderGeometry(.418,.418,.30,28,1,true,-Math.PI/2,Math.PI),s*.835,.375,z,0,0,s*Math.PI/2);
      k.add(C.well,new THREE.CircleGeometry(.418,28),s*.69,.375,z,0,Math.PI/2);
      k.round(C.rubber,.21,.26,.022,.006,s*.875,.25,z-.43);
    });
    // 옆문 유리와 고무 테, 문선, 미닫이 레일
    k.round(C.seam,.012,.552,.424,.005,s*1.000,1.530,-.245);
    k.round(C.glass,.012,.512,.384,.005,s*1.005,1.530,-.245);
    k.box(C.seam,.008,.37,.009,s*.999,1.005,1.655);
    k.box(C.seam,.008,.009,1.38,s*1.000,.452,-.46);
    k.round(C.seam,.012,.017,1.02,.004,s*1.000,.968,-1.70);
    k.round(C.black,.012,.05,.09,.004,s*1.001,.70,2.20);k.round(C.amber,.016,.034,.074,.006,s*1.004,.70,2.20);
    k.round(C.black,.17,.030,.125,.012,s*1.112,1.352,1.402);
    // 뒤 범퍼 반사판
    k.round(C.red,.17,.042,.012,.005,s*.74,.432,-2.605);
  });
  // 주유구, 앞유리 아래 고무, 지붕 안테나
  [[-2.10,.835,.008,.17],[-2.27,.835,.008,.17]].forEach(function(r){k.box(C.seam,.008,r[3],r[2],-.999,r[1],r[0]);});
  [.75,.92].forEach(function(y){k.box(C.seam,.008,.008,.178,-.999,y,-2.185);});
  var gasket=[];for(i=0;i<=16;i++){var u=i/8-1;gasket.push([u*.932,1.279,2.176-.219*Math.pow(u,4)]);}
  k.tube(C.black,.015,gasket);
  var fin=new THREE.SphereGeometry(.09,16,10,0,Math.PI*2,0,Math.PI/2);fin.scale(.32,1.0,1.2);k.add(C.black,fin,0,2.352,.30);
  k.rod(C.black,.006,.46,'y',-.62,2.56,-1.95,8);
  k.done();
}
