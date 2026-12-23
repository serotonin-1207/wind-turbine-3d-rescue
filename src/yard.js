/* ================= 발전기 주변 시설 =================
   단지 전기설비(유입 변압기), 인출 철구, 자재 컨테이너, 점검 차량, 울타리.
   놓인 자리와 크기, 전선이 닿는 점은 충돌 상자와 맞춰 둔 값이다. */
(function(){
  function paint(c,r,m,o){var x=M(c,r,m,o);x.userData.site=true;return x;}
  var V=THREE.Vector3,up=new V(0,1,0);
  var tankM=paint(0x8d9d95,.46,.30),finM=paint(0x84948c,.44,.34),steelM=MAT.steel,darkM=MAT.darkSteel;
  var zinc=paint(0xa3abae,.52,.72),brown=paint(0x5b2b1c,.20,.05),grey=paint(0x9aa3a6,.24,.05),blackM=paint(0x1d2225,.74,.05);
  // 두 점을 잇는 각재
  function strut(a,b,w,mat,parent){
    var p=new V().fromArray(a),q=new V().fromArray(b),d=q.clone().sub(p);
    var o=box(w,d.length(),w,mat,0,0,0,parent);
    o.position.copy(p.add(q).multiplyScalar(.5));o.quaternion.setFromUnitVectors(up,d.normalize());return o;
  }
  // 갓이 층층이 있는 애자
  function sheds(r,h,n,mat,x,y,z,parent){
    var pts=[new THREE.Vector2(0,0),new THREE.Vector2(r*.62,0)];
    for(var i=0;i<n;i++){
      var y0=h*(i+.12)/n,s=h/n;
      pts.push(new THREE.Vector2(r*.56,y0),new THREE.Vector2(r*(i%2?.86:1),y0+s*.30),new THREE.Vector2(r*(i%2?.84:.98),y0+s*.40),new THREE.Vector2(r*.56,y0+s*.72));
    }
    pts.push(new THREE.Vector2(r*.52,h),new THREE.Vector2(0,h));
    return mesh(new THREE.LatheGeometry(pts,18),mat,x,y,z,parent);
  }
  function sign(w,h,bg,fg,lines,x,y,z,turn,parent){
    var s=plate(w,h,bg,fg,lines);s.position.set(x,y,z);s.rotation.y=turn;s.castShadow=false;parent.add(s);return s;
  }

  /* ----- 유입 변압기 ----- */
  var sub=new THREE.Group();sub.position.set(-14,0,9);sub.rotation.y=.5;scene.add(sub);sub.name='단지 전기설비';
  box(5,.32,2.7,MAT.concrete,0,.085,0,sub);
  // 기름받이 턱과 자갈
  box(4.72,.03,2.42,MAT.dirt,0,.25,0,sub);
  [-1,1].forEach(function(s){box(5,.11,.13,MAT.concrete,0,.29,s*1.285,sub);box(.13,.11,2.44,MAT.concrete,s*2.435,.29,0,sub);});
  [-1.05,1.05].forEach(function(x){box(.17,.17,1.9,darkM,x,.345,0,sub);});
  box(3.3,1.76,1.12,tankM,0,1.31,0,sub);
  box(3.46,.075,1.28,tankM,0,2.225,0,sub);box(3.46,.05,1.28,finM,0,2.15,0,sub);
  for(var i=0;i<18;i++)[-1,1].forEach(function(s){cyl(.021,.021,.17,steelM,-1.62+i*.1906,2.19,s*.60,sub,6);});
  for(var i=0;i<7;i++)[-1,1].forEach(function(s){cyl(.021,.021,.17,steelM,s*1.69,2.19,-.52+i*.173,sub,6);});
  // 방열기 네 묶음: 위아래 모관과 얇은 판
  [-1,1].forEach(function(s){[-.80,.80].forEach(function(cx){
    [.60,2.0].forEach(function(y){
      cyl(.052,.052,1.32,finM,cx,y,s*.90,sub,14).rotation.z=Math.PI/2;
      [-.42,.42].forEach(function(dx){cyl(.045,.045,.36,finM,cx+dx,y,s*.72,sub,12).rotation.x=Math.PI/2;cyl(.082,.082,.035,steelM,cx+dx,y,s*.68,sub,14).rotation.x=Math.PI/2;});
    });
    for(var k=0;k<13;k++)box(.026,1.52,.50,finM,cx-.63+k*.105,1.30,s*.945,sub);
    [.98,1.62].forEach(function(y){box(1.30,.03,.018,steelM,cx,y,s*1.205,sub);});
  });});
  // 주유구와 콘서베이터, 부흐홀츠 계전기, 흡습 호흡기
  cyl(.225,.225,2.15,tankM,.05,2.93,.50,sub,30).rotation.z=Math.PI/2;
  [-1.045,1.145].forEach(function(x){cyl(.24,.24,.035,finM,x,2.93,.50,sub,30).rotation.z=Math.PI/2;});
  [-.75,.85].forEach(function(x){box(.07,.50,.30,tankM,x,2.49,.50,sub);});
  cyl(.10,.10,.03,paint(0xf1f4f2,.3,.05),1.18,2.93,.50,sub,22).rotation.z=Math.PI/2;
  box(.012,.13,.014,paint(0xc12a20,.4,.05),1.20,2.95,.50,sub).rotation.x=.6;
  tube([[-.42,2.72,.50],[-.42,2.56,.40],[-.42,2.44,.24],[-.42,2.26,.22]],.034,steelM,sub);
  box(.15,.12,.12,paint(0x7a8488,.35,.6),-.42,2.50,.32,sub);
  tube([[1.02,2.78,.60],[1.55,2.70,.62],[1.86,2.40,.60],[1.88,1.75,.56]],.018,steelM,sub);
  cyl(.052,.052,.20,paint(0xd9692a,.18,.05),1.88,1.66,.56,sub,16);cyl(.06,.06,.03,darkM,1.88,1.775,.56,sub,16);cyl(.06,.045,.05,darkM,1.88,1.54,.56,sub,16);
  // 고압 부싱과 인출선. 전선이 닿는 점은 (x, 3.45, 0)이다.
  [-1.4,0,1.4].forEach(function(x){
    cyl(.15,.165,.16,tankM,x,2.33,0,sub,22);cyl(.185,.185,.032,steelM,x,2.42,0,sub,22);
    sheds(.135,.86,11,brown,x,2.43,0,sub);
    cyl(.052,.062,.07,steelM,x,3.32,0,sub,14);cyl(.021,.021,.12,MAT.copper,x,3.40,0,sub,10);
    box(.085,.05,.05,zinc,x,3.45,0,sub);
  });
  // 저압 단자함, 제어함과 전선관
  box(.34,.92,.80,tankM,1.80,1.30,-.10,sub);box(.016,.80,.68,finM,1.975,1.30,-.10,sub);
  for(var i=0;i<3;i++)cyl(.052,.052,.72,blackM,1.80,.53,-.33+i*.23,sub,14);
  box(.30,1.02,.72,finM,-1.83,1.32,0,sub);box(.018,.92,.62,tankM,-1.988,1.32,0,sub);
  box(.012,.17,.22,paint(0x1a2b33,.12,.2),-2.0,1.60,.08,sub);box(.03,.13,.03,steelM,-2.005,1.28,-.24,sub);
  cyl(.032,.032,.62,steelM,-1.83,.55,.20,sub,12);cyl(.032,.032,.62,steelM,-1.83,.55,-.18,sub,12);
  sign(.34,.25,'#ffd21f','#15181a',['고압','위험'],-2.001,1.10,.10,-Math.PI/2,sub);
  [-1,1].forEach(function(s){sign(.30,.235,'#c4271c','#ffffff',['접근','금지'],0,1.42,s*.566,s>0?0:Math.PI,sub);});
  // 배유 밸브와 접지선
  cyl(.045,.045,.16,steelM,1.45,.56,.62,sub,12).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(.062,.011,8,20),paint(0xb02a20,.4,.2),1.45,.56,.72,sub);
  tube([[-1.52,.62,.57],[-1.60,.42,.66],[-1.62,.28,1.0],[-1.62,.1,1.34]],.014,MAT.copper,sub);
  // 관리용 사다리
  [-.13,.13].forEach(function(z){box(.03,1.66,.03,steelM,1.69,1.34,.42+z,sub);});
  for(var i=0;i<6;i++)cyl(.012,.012,.26,steelM,1.69,.68+i*.26,.42,sub,8).rotation.x=Math.PI/2;

  /* ----- 인출 철구: 앵글을 짜 맞춘 기둥과 보 ----- */
  function lattice(from,to,half,bays,parent){
    var a=new V().fromArray(from),b=new V().fromArray(to),axis=b.clone().sub(a),n=axis.clone().normalize();
    var s=Math.abs(n.y)>.9?new V(1,0,0):new V(0,1,0),t=new V().crossVectors(n,s);
    function at(k,u,v){return a.clone().addScaledVector(axis,k).addScaledVector(s,u*half).addScaledVector(t,v*half).toArray();}
    var c=[[1,1],[1,-1],[-1,-1],[-1,1]];
    c.forEach(function(q){strut(at(0,q[0],q[1]),at(1,q[0],q[1]),.055,zinc,parent);});
    for(var i=0;i<=bays;i++)c.forEach(function(q,j){
      var r=c[(j+1)%4];
      strut(at(i/bays,q[0],q[1]),at(i/bays,r[0],r[1]),.026,zinc,parent);
      if(i<bays){var f=(i+j)%2;strut(at((i+f)/bays,q[0],q[1]),at((i+1-f)/bays,r[0],r[1]),.026,zinc,parent);}
    });
  }
  [-3.47,3.47].forEach(function(x){
    lattice([x,.02,-6],[x,5.0,-6],.17,8,sub);
    box(.74,.42,.74,MAT.concrete,x,-.02,-6,sub);box(.46,.03,.46,steelM,x,.205,-6,sub);
    [[1,1],[1,-1],[-1,-1],[-1,1]].forEach(function(q){cyl(.018,.018,.10,darkM,x+q[0]*.195,.25,-6+q[1]*.195,sub,6);});
    sign(.26,.21,'#ffd21f','#15181a',['고압','위험'],x,1.62,-5.80,0,sub);
  });
  lattice([-3.62,4.95,-6],[3.62,4.95,-6],.13,13,sub);
  [-1.4,0,1.4].forEach(function(x,i){
    var bx=x*2.2;
    cyl(.10,.12,.045,steelM,bx,5.105,-6,sub,18);sheds(.115,.44,6,grey,bx,5.12,-6,sub);cyl(.045,.055,.07,steelM,bx,5.585,-6,sub,14);
    tube([[x,3.45,0],[x*1.12,3.50,-.55],[x*1.58,3.95,-2.75],[x*2.02,4.95,-4.9],[bx,5.61,-6]],.023,blackM,sub);
    // 케이블 종단접속부에서 보를 타고 기둥 아래 땅속으로 간다
    var ex=bx+.42*(i===2?-1:1);
    sheds(.085,.40,7,brown,ex,5.12,-6,sub);cyl(.028,.034,.06,steelM,ex,5.55,-6,sub,12);
    tube([[bx,5.61,-6],[(bx+ex)/2,5.66,-6],[ex,5.58,-6]],.017,blackM,sub);
    var lane=-6.03+i*.075;
    tube([[ex,5.13,-6],[ex+.10,5.075,lane],[ex+.4,5.075,lane],[2.95,5.075,lane],[3.47,5.04,-6.20-.02*i],[3.40+i*.08,4.5,-6.225],[3.40+i*.08,2.6,-6.225],[3.40+i*.08,.12,-6.225]],.031,blackM,sub);
  });
  [1.0,2.1,3.2,4.3].forEach(function(y){box(.32,.05,.045,steelM,3.48,y,-6.20,sub);});
  box(.36,1.5,.10,zinc,3.48,.80,-6.235,sub);
  stainDisc(-14,9,4.4,.42,scene,.08);

  /* ----- 자재 컨테이너 ----- */
  var cont=new THREE.Group();cont.position.set(-11,0,-8);cont.rotation.y=-.35;scene.add(cont);
  var skin=paint(0x3b6379,.52,.28),frame=paint(0x33586b,.50,.32);
  // 골이 진 철판
  function corrugated(w,h,depth){
    var xs=[],pos=[],n=Math.round(w/.26),p=w/n;
    for(var i=0;i<n;i++){var x=-w/2+i*p;xs.push([x,0],[x+p*.27,0],[x+p*.5,-depth],[x+p*.77,-depth]);}
    xs.push([w/2,0]);
    for(var i=1;i<xs.length;i++){
      var a=xs[i-1],b=xs[i],y=h/2;
      pos.push(a[0],-y,a[1], b[0],-y,b[1], b[0],y,b[1], a[0],-y,a[1], b[0],y,b[1], a[0],y,a[1]);
    }
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));return g;
  }
  box(5.80,2.28,2.20,frame,0,1.35,0,cont);
  [-1,1].forEach(function(s){
    var w=mesh(corrugated(5.76,2.24,.062),skin,0,1.35,s*1.182,cont);if(s<0)w.rotation.y=Math.PI;
    [.17,2.53].forEach(function(y){box(5.78,.14,.12,frame,0,y,s*1.15,cont);});
    [-1,1].forEach(function(e){
      box(.15,2.5,.15,frame,e*2.93,1.35,s*1.13,cont);
      [.14,2.56].forEach(function(y){box(.21,.15,.19,darkM,e*2.92,y,s*1.13,cont);});
    });
    sign(1.25,.30,'#3b6379','#e9f1f4',['자재 · 공구'],-1.9,2.02,s*1.192,s>0?0:Math.PI,cont);
  });
  mesh(corrugated(2.12,2.24,.062),skin,-2.985,1.35,0,cont).rotation.y=-Math.PI/2;
  var lid=mesh(corrugated(5.72,2.16,.03),skin,0,2.605,0,cont);lid.rotation.x=-Math.PI/2;
  [.17,2.53].forEach(function(y){[-1,1].forEach(function(e){box(.12,.14,2.2,frame,e*2.95,y,0,cont);});});
  [-1,1].forEach(function(s){
    box(.05,2.20,1.04,skin,2.985,1.35,s*.53,cont);
    [.24,.72].forEach(function(z){
      cyl(.022,.022,2.26,zinc,3.045,1.35,s*z,cont,10);
      [.36,1.0,1.75,2.34].forEach(function(y){box(.04,.055,.10,zinc,3.03,y,s*z,cont);});
      box(.03,.035,.30,zinc,3.07,1.08,s*(z+(z<.5?.12:-.12)),cont);
    });
    [.45,1.05,1.65,2.25].forEach(function(y){cyl(.028,.028,.13,darkM,3.01,y,s*1.055,cont,8);});
  });
  box(.012,2.2,.03,blackM,3.014,1.35,0,cont);
  stainDisc(-11,-8,4.6,.4,scene,.08);
  box(6.34,.175,2.72,MAT.concrete,-11,.0175,-8,scene).rotation.y=-.35;

  /* ----- 점검 차량: 2열 픽업 ----- */
  var car=new THREE.Group();car.position.set(-13,-.055,14);car.rotation.y=.4;car.scale.setScalar(.82);scene.add(car);car.name='점검 차량';
  function coatOf(c,r,m){var x=paint(c,r,m);x.userData.fleet=true;return x;}
  var white=coatOf(0xf0f3f2,.26,.10),trim=paint(0x1b2023,.62,.08),pane=coatOf(0x13212a,.08,.42),chrome=coatOf(0xc3cacd,.20,.90);
  var lampW=coatOf(0xe9f3f6,.10,.25),lampR=paint(0xa3140f,.16,.10),lampA=paint(0xd87a16,.18,.08);
  // 위에서 볼 때 앞뒤 모서리가 둥글게 감기고, 보닛과 지붕이 살짝 부풀게 굽힌다
  function bow(x,z){var a=Math.min(1,Math.abs(x)/.93),t=smooth(1.55,2.28,z),r=smooth(-1.95,-2.28,z);return -.17*Math.pow(a,3.2)*t+.07*Math.pow(a,4)*r;}
  function shapeUp(g,cab){
    var p=g.attributes.position;
    for(var i=0;i<p.count;i++){
      var x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.min(1,Math.abs(x)/.93),t=smooth(1.5,2.28,z);
      p.setX(i,x*(1-.045*t*t)*(1-.035*smooth(.86,.45,y)));
      p.setZ(i,z+bow(x,z));
      if(cab?y>1.765:y>1.0)p.setY(i,y+(cab?.030:.034)*(1-a*a)-(z>.9&&y<1.3?.018*Math.exp(-Math.pow((Math.abs(x)-.60)/.07,2)):0));
    }
    return smoothNormals(g,.62);
  }
  function smoothNormals(g,limit){
    var p=g.attributes.position,n=p.count,face=[],map={},out=new Float32Array(n*3),A=new V(),B=new V(),C=new V();
    for(var i=0;i<n;i+=3){
      A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);
      var f=B.clone().cross(C),u=f.clone().normalize();
      for(var k=0;k<3;k++){var q=i+k,key=[p.getX(q),p.getY(q),p.getZ(q)].map(function(v){return Math.round(v*2000);}).join();face[q]=[f,u];(map[key]=map[key]||[]).push(q);}
    }
    Object.values(map).forEach(function(list){list.forEach(function(q){
      var s=new V();list.forEach(function(o){if(face[o][1].dot(face[q][1])>Math.cos(limit))s.add(face[o][0]);});
      s.normalize().toArray(out,q*3);
    });});
    g.setAttribute('normal',new THREE.BufferAttribute(out,3));return g;
  }
  function curved(w,h,d,mat,y,z){
    var b=new THREE.BoxGeometry(w,h,d,18,2,1).toNonIndexed(),p=b.attributes.position;
    for(var i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+bow(p.getX(i),p.getZ(i)+z));
    return mesh(smoothNormals(b,.5),mat,0,y,z,car);
  }
  function profile(pts,width,mat,bevel,arches){
    var s=new THREE.Shape();
    if(arches){
      s.moveTo(-2.26,.60);s.lineTo(-2.02,.50);
      [-1.5,1.5].forEach(function(c){s.lineTo(c-.45,.50);s.absarc(c,.41,.46,Math.PI-.197,.197,true);});
      s.lineTo(2.12,.50);
    }
    pts.forEach(function(p,i){if(i||arches)s.lineTo(p[0],p[1]);else s.moveTo(p[0],p[1]);});
    s.closePath();
    var g=new THREE.ExtrudeGeometry(s,{depth:width-2*bevel,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel*.8,bevelOffset:-bevel*.8,bevelSegments:4,curveSegments:18,steps:16});
    g.translate(0,0,-(width-2*bevel)/2);g.rotateY(-Math.PI/2);return mesh(shapeUp(g,!arches),mat,0,0,0,car);
  }
  // 앞쪽이 +z다. 아래 몸체와 보닛, 적재함 바닥까지 한 덩어리로 만든다.
  profile([[2.27,.62],[2.28,.93],[2.20,1.09],[1.72,1.19],[1.16,1.235],[-.60,1.235],[-.60,.90],[-2.26,.90]],1.86,white,.055,true);
  [-1,1].forEach(function(s){
    box(.085,.42,1.66,white,s*.885,1.07,-1.43,car);box(.10,.035,1.68,trim,s*.885,1.29,-1.43,car);
  });
  box(1.72,.42,.075,white,0,1.07,-2.225,car);box(1.72,.035,.09,trim,0,1.29,-2.225,car);
  box(1.68,.02,1.58,trim,0,.912,-1.42,car);for(var i=0;i<9;i++)box(.05,.014,1.56,blackM,-.72+i*.18,.925,-1.42,car);
  box(.20,.045,.03,trim,0,1.13,-2.27,car);
  // 위로 갈수록 좁아지는 객실
  function lean(y){return 1-Math.max(0,y-1.235)*.30;}
  var roof=profile([[1.18,1.22],[.50,1.76],[.30,1.815],[-.30,1.815],[-.50,1.77],[-.58,1.22]],1.70,white,.05,false);
  (function(p){for(var i=0;i<p.count;i++)p.setX(i,p.getX(i)*lean(p.getY(i)));p.needsUpdate=true;smoothNormals(roof.geometry,.62);})(roof.geometry.attributes.position);
  function quad(list,mat){
    var pos=[];for(var i=2;i<list.length;i++)pos.push(...list[0],...list[i-1],...list[i]);
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
    var m=mesh(g,mat,0,0,0,car);m.castShadow=false;return m;
  }
  [-1,1].forEach(function(s){
    [[[.98,1.285],[.46,1.70],[.29,1.735],[.29,1.285]],[[.21,1.285],[.21,1.738],[-.28,1.738],[-.43,1.69],[-.49,1.285]]].forEach(function(w){
      var pts=w.map(function(p){return [s*(.854*lean(p[1])+.004),p[1],p[0]];});
      quad(s>0?pts.reverse():pts,pane);
    });
    // 문 틈, 손잡이, 거울, 발판, 바퀴 덮개
    [[.25,.80],[-.50,.80],[1.05,.80]].forEach(function(q){box(.008,.62,.012,trim,s*.931,.90,q[0],car);});
    box(.008,.012,1.55,trim,s*.931,.585,.28,car);
    [.40,-.36].forEach(function(z){box(.03,.032,.15,chrome,s*.94,1.115,z,car);});
    box(.15,.03,.05,trim,s*.95,1.30,.93,car);box(.075,.17,.13,white,s*1.03,1.36,.93,car);box(.055,.14,.012,pane,s*1.03,1.36,.862,car);
    box(.12,.05,1.72,trim,s*.93,.42,.10,car);
    [-1.5,1.5].forEach(function(z){
      mesh(new THREE.TorusGeometry(.475,.036,8,28,Math.PI),trim,s*.915,.41,z,car).rotation.y=Math.PI/2;
      box(.03,.20,.24,blackM,s*.84,.32,z-.47,car);
    });
    // 전조등: 검은 틀 안의 반사경과 볼록 렌즈, 주간등, 투명 덮개
    var eye=new THREE.Group();eye.position.set(s*.695,.955,2.236);eye.rotation.y=s*.25;car.add(eye);
    box(.37,.205,.09,trim,0,0,-.01,eye);box(.335,.17,.02,chrome,0,0,.030,eye);
    [-.078,.078].forEach(function(dx){
      cyl(.064,.050,.03,trim,dx,.006,.045,eye,26).rotation.x=Math.PI/2;
      mesh(new THREE.TorusGeometry(.058,.008,8,28),chrome,dx,.006,.060,eye);
      mesh(new THREE.SphereGeometry(.050,20,12,0,Math.PI*2,0,Math.PI/2),pane,dx,.006,.050,eye).rotation.x=Math.PI/2;
    });
    box(.30,.014,.012,M(0xf7fbff,.2,0,{emissive:0xdfeeff,emissiveIntensity:.55}),0,-.073,.052,eye);
    box(.055,.13,.05,lampA,s*.212,0,-.012,eye);cyl(.045,.045,.04,chrome,s*.66,.62,2.285,car,20).rotation.x=Math.PI/2;
    box(.10,.32,.05,lampR,s*.875,1.07,-2.265,car);box(.10,.07,.052,lampW,s*.875,.98,-2.267,car);
    // 반사띠와 이름
    box(.006,.09,2.9,paint(0xd9e23a,.34,.05),s*.934,.74,.02,car);box(.007,.028,2.9,paint(0x12405a,.4,.05),s*.934,.675,.02,car);
    sign(.66,.165,'#f0f3f2','#12405a',['풍력 점검'],s*.937,.945,-.13,s*Math.PI/2,car);
  });
  quad([[-.76,1.275,1.125],[.76,1.275,1.125],[.665,1.735,.548],[-.665,1.735,.548]],pane);
  quad([[.74,1.33,-.578],[-.74,1.33,-.578],[-.68,1.70,-.525],[.68,1.70,-.525]],pane);
  [-1,1].forEach(function(s){var w=box(.62,.014,.016,trim,s*.34,1.285,1.14,car);w.rotation.z=s*.10;});
  // 앞 그릴과 범퍼, 번호판
  box(.98,.22,.05,blackM,0,.955,2.276,car);[.875,.925,.985,1.035].forEach(function(y){box(.97,.016,.030,trim,0,y,2.302,car);});for(var i=0;i<17;i++)box(.012,.20,.02,trim,-.46+i*.0575,.955,2.300,car);
  [.845,1.066].forEach(function(y){box(1.02,.018,.045,chrome,0,y,2.302,car);});cyl(.045,.045,.02,chrome,0,.955,2.320,car,26).rotation.x=Math.PI/2;
  curved(1.86,.25,.17,trim,.62,2.245);curved(1.50,.075,.05,blackM,.655,2.325);box(1.0,.05,.03,zinc,0,.56,2.335,car);box(1.80,.17,.13,trim,0,.60,-2.25,car);
  sign(.40,.10,'#f4f6f4','#1c2529',['점검 01'],0,.655,2.334,0,car);sign(.40,.10,'#f4f6f4','#1c2529',['점검 01'],0,.64,-2.318,Math.PI,car);
  // 바퀴
  [[-1,1.5],[1,1.5],[-1,-1.5],[1,-1.5]].forEach(function(q){
    var w=new THREE.Group();w.position.set(q[0]*.80,.41,q[1]);w.rotation.y=q[0]>0?0:Math.PI;car.add(w);
    var pts=[[.23,-.125],[.33,-.135],[.385,-.12],[.408,-.09],[.408,.09],[.385,.12],[.33,.135],[.23,.125]].map(function(p){return new THREE.Vector2(p[0],p[1]);});
    mesh(new THREE.LatheGeometry(pts,34),blackM,0,0,0,w).rotation.z=-Math.PI/2;
    for(var k=0;k<30;k++){var a=k/30*Math.PI*2,b=box(.19,.012,.035,blackM,0,Math.cos(a)*.411,Math.sin(a)*.411,w);b.rotation.x=a;}
    cyl(.235,.235,.20,trim,0,0,0,w,28).rotation.z=Math.PI/2;
    mesh(new THREE.TorusGeometry(.222,.017,8,32),chrome,.105,0,0,w).rotation.y=Math.PI/2;
    for(var k=0;k<6;k++){var a=k/6*Math.PI*2,b=box(.03,.19,.062,chrome,.108,Math.cos(a)*.125,Math.sin(a)*.125,w);b.rotation.x=a;}
    cyl(.062,.062,.05,chrome,.112,0,0,w,18).rotation.z=Math.PI/2;
  });
  // 경광등, 롤바, 공구함과 원뿔
  box(.92,.035,.17,trim,0,1.845,.05,car);
  [-.27,.27].forEach(function(x){var a=box(.34,.075,.14,M(0xffa21e,.22,0,{emissive:0xb06000,emissiveIntensity:.9}),x,1.897,.05,car);a.castShadow=false;});
  tube([[-.86,1.28,-.72],[-.84,1.62,-.70],[-.72,1.74,-.69],[.72,1.74,-.69],[.84,1.62,-.70],[.86,1.28,-.72]],.034,trim,car);
  box(1.52,.30,.40,zinc,0,1.08,-.88,car);box(1.54,.03,.42,steelM,0,1.24,-.88,car);
  [-.42,.42].forEach(function(x){box(.10,.05,.02,trim,x,1.16,-1.085,car);});
  [[-.45,-1.55],[-.45,-1.90]].forEach(function(q){cyl(.028,.135,.40,MAT.orange,q[0],1.12,q[1],car,18);box(.30,.03,.30,blackM,q[0],.94,q[1],car);cyl(.062,.082,.07,white,q[0],1.17,q[1],car,18);});
  var reel=mesh(new THREE.TorusGeometry(.20,.062,10,28),MAT.orange,.42,1.00,-1.68,car);reel.rotation.x=Math.PI/2;

  /* ----- 울타리: 마름모 철망, 기둥, 윗대 ----- */
  var c=document.createElement('canvas');c.width=c.height=256;
  var x2=c.getContext('2d');x2.lineWidth=5;x2.strokeStyle='#aab3b5';x2.lineCap='round';
  for(var i=-4;i<=8;i++){x2.beginPath();x2.moveTo(i*64,0);x2.lineTo(i*64+256,256);x2.moveTo(i*64,0);x2.lineTo(i*64-256,256);x2.stroke();}
  var net=new THREE.CanvasTexture(c);net.colorSpace=THREE.SRGBColorSpace;net.wrapS=net.wrapT=THREE.RepeatWrapping;net.anisotropy=8;
  var netM=M(0xffffff,.55,.55,{map:net,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false});
  var posts=[],caps=[],R=16.5;
  fenceRuns.forEach(function(run,k){
    var span=run[1]-run[0],steps=Math.ceil(span*R/2.8);
    for(var j=0;j<=steps;j++){
      var a=run[0]+span*j/steps,p=[R*Math.cos(a),.67,R*Math.sin(a)];
      posts.push(p);caps.push([p[0],1.42,p[2]]);
    }
    [.16,.72,1.33].forEach(function(y,n){
      var geo=new THREE.TorusGeometry(R,n===2?.021:.007,n===2?8:4,steps*6,span);geo.rotateZ(run[0]);
      var wire=mesh(geo,n===2?zinc:MAT.steel,0,y,0);wire.rotation.x=Math.PI/2;wire.castShadow=false;
    });
    var g=new THREE.CylinderGeometry(R,R,1.17,steps*6,1,true,Math.PI/2-run[1],span),uv=g.attributes.uv;
    for(var j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*Math.round(span*R/.34),uv.getY(j)*3.44);
    var m=mesh(g,netM,0,.745,0);m.castShadow=false;m.renderOrder=1;
    if(span>.3){
      var a=(run[0]+run[1])/2,w=new THREE.Group();w.position.set((R+.03)*Math.cos(a),.92,(R+.03)*Math.sin(a));w.rotation.y=Math.PI/2-a;scene.add(w);
      sign(.62,.36,'#f7f9f8','#b3231a',['관계자 외','출입금지'],0,0,.012,0,w);box(.63,.37,.012,MAT.steel,0,0,0,w);
    }
  });
  inst(new THREE.CylinderGeometry(.034,.040,1.47,10),MAT.darkSteel,posts).castShadow=false;
  inst(new THREE.SphereGeometry(.044,10,6),MAT.steel,caps).castShadow=false;
})();

/* ================= 단지 변전소 제어동 =================
   전원 차단 시연의 무대와 같은 자리에 서 있다. 시연을 시작하면 이 건물 대신 앞이 열린 내부가 보인다.
   실제 변전소는 발전기에서 멀리 떨어져 있다. 여기서는 한 화면에서 찾을 수 있게 가까이 두었다. */
substationHall=new THREE.Group();
(function(){
  var hall=substationHall;hall.name='변전소 제어동';hall.position.set(40,0,9);scene.add(hall);
  function paint(c,r,m,o){var x=M(c,r,m,o);x.userData.site=true;return x;}
  var wall=surfMat(0xd9d6cb,.86,.02,SURF.concrete,{bumpScale:.02}),band=surfMat(0x6f7d84,.80,.04,SURF.concrete,{bumpScale:.02});
  var trim=paint(0x4b565c,.48,.45),door=paint(0x5c6f78,.44,.38),pane=paint(0x18262d,.09,.35),white=paint(0xdfe3e2,.42,.2),black=paint(0x1c2023,.7,.1);
  function sign(w,h,bg,fg,lines,x,y,z,turn){var s=plate(w,h,bg,fg,lines);s.position.set(x,y,z);s.rotation.y=turn||0;s.castShadow=false;hall.add(s);return s;}
  var Z=1.86,W=8.5,D=6.3,H=3.75,F=Z+D/2,B=Z-D/2,S=W/2;
  box(W+1.5,.42,D+1.9,MAT.concrete,0,-.09,Z+.1,hall);
  box(W,H,D,wall,0,H/2+.1,Z,hall);
  box(W+.03,.62,D+.03,band,0,.41,Z,hall);
  // 옥상 난간벽, 물끊기, 홈통
  box(W+.24,.16,D+.24,white,0,H+.14,Z,hall);
  [[W+.24,.30,.16,0,F+.04],[W+.24,.30,.16,0,B-.04]].forEach(function(q){box(q[0],q[1],q[2],wall,q[3],H+.36,q[4],hall);});
  [-1,1].forEach(function(s){box(.16,.30,D+.24,wall,s*(S+.04),H+.36,Z,hall);box(.24,.035,D+.34,trim,s*(S+.04),H+.525,Z,hall);});
  [F+.04,B-.04].forEach(function(z){box(W+.34,.035,.24,trim,0,H+.525,z,hall);});
  [-S+.18,S-.18].forEach(function(x){cyl(.052,.052,H-.2,white,x,H/2+.05,F+.07,hall,14);[.6,2,3.3].forEach(function(y){box(.15,.03,.07,trim,x,y,F+.05,hall);});});
  // 벽 줄눈
  [-2.83,-1.41,1.41,2.83].forEach(function(x){box(.016,H-.75,.008,band,x,H/2+.42,F+.003,hall);});
  // 양여닫이 장비 반입문
  function leaf(x,w,y,h){
    box(w,h,.05,door,x,y+h/2,F+.03,hall);box(w-.24,h*.36,.012,trim,x,y+h*.27,F+.058,hall);
    for(var i=0;i<7;i++)box(w-.30,.018,.02,black,x,y+h*.13+i*h*.043,F+.066,hall);
    [.2,.5,.8].forEach(function(k){cyl(.018,.018,.13,MAT.steel,x-w/2+.01,y+h*k,F+.066,hall,8);});
  }
  box(2.16,2.62,.05,trim,-2.05,1.42,F+.012,hall);leaf(-2.56,.99,.14,2.5);leaf(-1.54,.99,.14,2.5);
  [-2.13,-1.97].forEach(function(x){box(.03,.20,.05,MAT.steel,x,1.28,F+.09,hall);});
  // 사람 출입문과 카드 단말, 차양
  box(1.10,2.30,.05,trim,.62,1.26,F+.012,hall);leaf(.62,.96,.14,2.16);
  box(.30,.42,.012,pane,.62,1.86,F+.064,hall);box(.028,.17,.06,MAT.steel,.98,1.16,F+.09,hall);box(.09,.14,.04,black,1.32,1.36,F+.03,hall);
  box(1.5,.07,.85,trim,.62,2.62,F+.42,hall);[0,1.24].forEach(function(x){strut(x,2.6,F+.78,x,3.05,F+.02);});
  function strut(x,y,z,x2,y2,z2){tube([[x,y,z],[(x+x2)/2,(y+y2)/2,(z+z2)/2],[x2,y2,z2]],.014,MAT.steel,hall);}
  // 방범창
  function windowAt(x,z,turn){
    var g=new THREE.Group();g.position.set(x,2.08,z);g.rotation.y=turn;hall.add(g);
    box(1.34,1.04,.06,white,0,0,.01,g);box(1.22,.92,.02,pane,0,0,.035,g);box(.045,.92,.03,white,0,0,.045,g);
    box(1.46,.05,.14,trim,0,-.55,.06,g);for(var i=0;i<9;i++)cyl(.009,.009,1.0,MAT.steel,-.58+i*.145,0,.10,g,6);
    [-.42,0,.42].forEach(function(y){box(1.26,.022,.012,MAT.steel,0,y,.10,g);});
  }
  windowAt(2.75,F,0);[.55,3.3].forEach(function(z){windowAt(-S,z,-Math.PI/2);});windowAt(S,.7,Math.PI/2);
  // 환기 루버와 냉방 실외기
  [[S+.01,3.2],[S+.01,4.35]].forEach(function(q){box(.05,.72,.92,trim,q[0],2.65,q[1]-.3,hall);for(var i=0;i<8;i++)box(.05,.022,.84,white,q[0]+.025,2.36+i*.083,q[1]-.3,hall).rotation.z=-.5;});
  [2.7,3.85].forEach(function(z){
    box(.36,.74,.92,white,S+.42,.60,z,hall);box(.42,.07,.98,MAT.concrete,S+.42,.17,z,hall);
    var fan=cyl(.27,.27,.012,black,S+.606,.62,z+.08,hall,26);fan.rotation.z=Math.PI/2;
    [.09,.17,.255].forEach(function(r){mesh(new THREE.TorusGeometry(r,.006,5,24),MAT.steel,S+.616,.62,z+.08,hall).rotation.y=Math.PI/2;});
    tube([[S+.3,.9,z-.4],[S+.12,1.1,z-.42],[S+.06,1.5,z-.42],[S+.02,1.9,z-.42]],.028,white,hall);
  });
  // 지중 케이블 트렌치 덮개: 발전기 쪽으로 이어진다
  for(var i=0;i<8;i++)box(.80,.055,.66,MAT.concrete,-S-.62-i*.83,.03,2.2,hall);
  box(.16,1.5,.36,trim,-S-.07,.86,2.2,hall);
  sign(.42,.32,'#ffd21f','#15181a',['고압','위험'],-S-.156,1.12,2.2,-Math.PI/2);
  // 이름과 경고판, 외등, 피뢰침, 통신 안테나
  sign(2.9,.46,'#12405a','#ffffff',['단지 변전소 제어동'],-.75,3.30,F+.02);
  sign(.62,.42,'#f7f9f8','#b3231a',['관계자 외','출입금지'],-.42,1.72,F+.02);sign(.50,.38,'#ffd21f','#15181a',['특고압','위험'],-3.42,1.72,F+.02);
  sign(1.7,.34,'#12405a','#ffffff',['단지 변전소'],-S-.02,3.28,1.9,-Math.PI/2);
  [-.42,2.75].forEach(function(x){box(.22,.10,.16,black,x,2.96,F+.10,hall);box(.18,.02,.12,M(0xfff3d6,.4,0,{emissive:0xffe2a8,emissiveIntensity:.5}),x,2.90,F+.10,hall);});
  [[-S,F],[S,F],[-S,B],[S,B]].forEach(function(q){cyl(.012,.016,1.2,MAT.steel,q[0],H+1.1,q[1],hall,8);});
  cyl(.026,.03,2.3,MAT.steel,2.9,H+1.5,B+.7,hall,10);
  [1.8,2.1,2.4].forEach(function(y,i){box(.62-.12*i,.012,.012,MAT.steel,2.9,H+y,B+.7,hall);});
  // 소화기함과 차량 막이
  box(.46,.62,.24,paint(0xb3231a,.38,.1),3.86,.52,F+.16,hall);
  [-3.35,-.75].forEach(function(x){cyl(.075,.075,.92,MAT.yellow,x,.52,F+.86,hall,16);[.42,.72].forEach(function(y){cyl(.077,.077,.10,black,x,y,F+.86,hall,16);});});
  box(6.4,.05,3.4,MAT.asphalt,-.8,.0,F+2.4,hall);
  stainDisc(40,11,6.2,.34,scene,.02);
  tag(hall,'substation');
})();
