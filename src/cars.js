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
var carMat=null;
function carMaterials(){
  if(carMat)return carMat;
  var env={envMap:ENV_TEX,envMapIntensity:1.25};
  carMat={
    seam:coat('0d0c0c',.9,0),black:coat('161b21',.53,.1),rubber:coat('202123',.8,.01),alu:coat('c3c7c9',.34,.62),chrome:coat('d5d8d4',.24,.66),
    lens:coat('effbff',.17,.27,'lamp'),amber:coat('d9730c',.22,.1),red:coat('ae0619',.22,.1),glass:coat('183342',.15,.32,'glass'),
    mirror:M(0xf1f4f5,.07,.96,{side:THREE.DoubleSide,envMap:env.envMap,envMapIntensity:env.envMapIntensity}),
    clear:M(0xdfeaf0,.05,.1,{transparent:true,opacity:.17,depthWrite:false,envMap:env.envMap,envMapIntensity:env.envMapIntensity}),
    well:M(0x0b0c0d,.95,0,{side:THREE.DoubleSide})
  };
  Object.keys(carMat).forEach(function(k){carMat[k].userData.fleet=true;});
  finish(carMat.clear,[1.5,0,0,0]);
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
// 알루미늄 롤 셔터: 볼록한 살이 실제로 골을 만든다.
function rollShutter(len,h){
  var slat=Math.round(h/.0262),prof=[0,.0046,.0058,.0046],pos=[],idx=[],n=slat*4;
  for(var i=0;i<=n;i++){var y=h/2-h*i/n,z=prof[i%4];pos.push(-len/2,y,z,len/2,y,z);if(i){var b=i*2;idx.push(b-2,b,b-1,b,b+1,b-1);}}
  var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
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
    [[.656,.071],[.832,.082]].forEach(function(r){roundLamp(k,C,s*r[0],.866,3.776,r[1]);});
    k.add(C.black,new THREE.TorusGeometry(.036,.011,8,20),s*.62,.33,3.71,0,Math.PI/2);
    // 범퍼가 옆으로 감아 돈다. 옆면에는 오름 발판이 파여 있다.
    k.round(paint,.108,.37,.44,.04,s*1.104,.519,3.452);
    k.round(C.seam,.014,.135,.27,.006,s*1.155,.552,3.43);
    k.round(C.chrome,.052,.016,.262,.005,s*1.146,.492,3.43);
    for(var j=0;j<6;j++)k.box(C.seam,.040,.004,.010,s*1.150,.501,3.325+j*.042);
    // 문 이음선과 경첩
    outline(s,1.156,2.236,3.342,1.10,2.382);outline(s,1.156,.955,2.162,.745,2.382);
    [[3.372,1.22],[3.372,1.62],[2.196,.95],[2.196,1.24]].forEach(function(r){k.round(C.black,.026,.085,.034,.008,s*1.158,r[1],r[0]);});
    // 셔터와 레일, 손잡이 봉
    [[-3.126,1.146],[-1.146,1.466],[.181,1.041]].forEach(function(r){
      k.add(C.alu,rollShutter(r[1]-.03,1.12),s*1.2285,1.754,r[0],0,s*Math.PI/2);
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
  k.add(C.alu,rollShutter(1.30,1.28),0,1.66,-3.8145,0,Math.PI);
  [-1,1].forEach(function(s){k.round(C.alu,.030,1.33,.022,.006,s*.668,1.657,-3.812);});
  k.rod(C.chrome,.012,.78,'x',0,1.085,-3.842);
  k.done();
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
