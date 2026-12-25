/* ================= 표면과 모서리 =================
   모든 재질이 셰이더 하나를 함께 쓰고 재질마다 값만 다르게 준다. 그래서 준비 시간이 거의 늘지 않는다.
   gfxA = 투명 도장막, 모서리 닳음, 쌓인 먼지, 빗물 자국 / gfxB = 천, 피부, 기름, 어두운 금속 밝히기 */
var gfxSoot={value:new THREE.Vector4(0,-99,0,0)},gfxEmber={value:1};
// 칼로 자른 듯한 상자와 원통의 모서리를 둥글린다. 치수와 위치는 그대로다.
var bevelCache={};
function chamferCylinder(p){
  var h=p.height,top=p.radiusTop,low=p.radiusBottom,c=Math.min(.02,h*.22,Math.min(top,low)*.12),seg=p.radialSegments;
  var slope=(low-top)/h,k=1/Math.hypot(1,slope);
  var rows=[[0,-h/2,0,-1],[low-c,-h/2,0,-1],[low,-h/2+c,k,slope*k],[top,h/2-c,k,slope*k],[top-c,h/2,0,1],[0,h/2,0,1]];
  var pos=[],nor=[],uv=[],idx=[],w=seg+1;
  rows.forEach(function(r,i){
    for(var j=0;j<=seg;j++){
      var a=j/seg*Math.PI*2,s=Math.sin(a),o=Math.cos(a);
      pos.push(r[0]*s,r[1],r[0]*o);nor.push(r[2]*s,r[3],r[2]*o);uv.push(j/seg,i<2?.05*i:i>3?.95+.05*(i-4):r[1]/h+.5);
      if(i&&j){var b=i*w+j;if(i>1)idx.push(b-w-1,b-w,b-1);if(i<5)idx.push(b-w,b,b-1);}
    }
  });
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.type='CylinderGeometry';g.parameters=p;return g;
}
function bevelParts(roots){
  if(softwareRenderer)return;
  roots.forEach(function(root){
    if(!root)return;
    root.traverse(function(o){
      if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.userData.noIso)return;
      var g=o.geometry,p=g.parameters,key,made=null;
      if(!p||g.attributes.color)return;
      if(g.type==='BoxGeometry'&&p.widthSegments===1&&p.radius===undefined){
        var s=Math.min(p.width,p.height,p.depth);if(s<.036)return;
        key=['b',p.width,p.height,p.depth].join('/');
        made=bevelCache[key]||(bevelCache[key]=new THREE.RoundedBoxGeometry(p.width,p.height,p.depth,1,Math.min(.021,s*.17)));
      }else if(g.type==='CylinderGeometry'&&!p.openEnded&&p.heightSegments===1&&p.radialSegments>=12&&
        p.thetaLength>6.28&&Math.min(p.radiusTop,p.radiusBottom)>.06&&p.height>.02){
        key=['c',p.radiusTop,p.radiusBottom,p.height,p.radialSegments].join('/');
        made=bevelCache[key]||(bevelCache[key]=chamferCylinder(p));
      }
      if(made)o.geometry=made;
    });
  });
}
// 각진 배관을 매끈하게 하고, 호스 끝 슬리브와 조임쇠, 판재 볼트, 모터 방열 핀을 더한다.
function partDetails(roots){
  if(softwareRenderer)return;
  var steel=upgradeMaterial(MAT.steel),dark=upgradeMaterial(MAT.darkSteel),black=upgradeMaterial(MAT.black),blue=upgradeMaterial(MAT.genBlue);
  var up=new THREE.Vector3(0,1,0),bolt=new THREE.CylinderGeometry(.021,.021,.02,6),washer=new THREE.CylinderGeometry(.031,.031,.007,14);
  function fit(o,geo,mat,pos,dir){
    var m=mesh(geo,mat,0,0,0,o.parent);m.position.copy(pos);m.quaternion.setFromUnitVectors(up,dir);
    m.castShadow=false;return m;
  }
  roots.forEach(function(root){
    var list=[];root.traverse(function(o){if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.userData.noIso)list.push(o);});
    list.forEach(function(o){
      var g=o.geometry,p=g.parameters;if(!p)return;
      if(g.type==='TubeGeometry'&&p.radialSegments===7&&p.path){
        o.geometry=new THREE.TubeGeometry(p.path,Math.max(36,p.tubularSegments),p.radius,14);
        var long=p.path.getLength(),big=p.radius;
        if(long<.7||big<.028||big>.13||o.material.metalness>.9)return;
        [.012,.988].forEach(function(u){
          var sleeve=fit(o,new THREE.CylinderGeometry(big*1.24,big*1.24,Math.min(.11,big*1.9),16),steel,p.path.getPointAt(u),p.path.getTangentAt(u));
          sleeve.position.applyMatrix4(o.matrix.compose(o.position,o.quaternion,o.scale));sleeve.quaternion.premultiply(o.quaternion);
        });
        var n=Math.min(7,Math.floor(long/.72));
        for(var i=1;i<=n;i++){
          var u=i/(n+1),tie=fit(o,new THREE.CylinderGeometry(big*1.13,big*1.13,.022,16),i%2?dark:black,p.path.getPointAt(u),p.path.getTangentAt(u));
          tie.position.applyMatrix4(o.matrix);tie.quaternion.premultiply(o.quaternion);
        }
      }else if(g.type==='BoxGeometry'&&p.radius===undefined&&o.material.metalness>.28&&o.material.map!==TEX.grate){
        var d=[p.width,p.height,p.depth],k=d.indexOf(Math.min.apply(null,d)),a=(k+1)%3,b=(k+2)%3;
        if(d[k]<.026||d[k]>.30||d[a]<.40||d[b]<.40)return;
        var na=Math.max(2,Math.round(d[a]/.62)+1),nb=Math.max(2,Math.round(d[b]/.62)+1);
        for(var x=0;x<na;x++)for(var y=0;y<nb;y++){
          if(x&&x<na-1&&y&&y<nb-1)continue;
          [-1,1].forEach(function(s){
            var v=[0,0,0],q=[0,0,0];q[k]=s;
            v[a]=(x/(na-1)-.5)*(d[a]-.11);v[b]=(y/(nb-1)-.5)*(d[b]-.11);
            var dir=new THREE.Vector3().fromArray(q);
            [[washer,.0035,dark],[bolt,.013,steel]].forEach(function(c){
              v[k]=s*(d[k]/2+c[1]);
              var m=fit(o,c[0],c[2],new THREE.Vector3().fromArray(v),dir);
              m.position.applyMatrix4(o.matrix.compose(o.position,o.quaternion,o.scale));m.quaternion.premultiply(o.quaternion);
            });
          });
        }
      }
    });
  });
  // 요 구동 모터: 세로 방열 핀, 단자함과 인입선
  for(var i=0;i<6;i++){
    var at=i/6*Math.PI*2+.4,cx=Math.cos(at)*1.25,cz=Math.sin(at)*1.25;
    for(var j=0;j<22;j++){
      var f=j/22*Math.PI*2,fin=box(.052,.56,.013,blue,cx+Math.cos(f)*.316,.82,cz+Math.sin(f)*.316,yawG);
      fin.rotation.y=-f;fin.castShadow=false;
    }
    var out=at+.9,bx=cx+Math.cos(out)*.37,bz=cz+Math.sin(out)*.37;
    box(.13,.19,.21,dark,bx,.93,bz,yawG).rotation.y=-out;
    cyl(.031,.031,.07,steel,bx,.80,bz,yawG,12);
    tube([[bx,.79,bz],[bx*1.01,.62,bz*1.01],[bx*.96,.45,bz*.96]],.021,black,yawG);
  }
}
// 실물 기어박스·발전기·요 장치처럼 플랜지 볼트, 축받이 덮개, 보강 리브, 배관 이음쇠를 더한다.
function machineDetails(){
  if(softwareRenderer)return;
  var X=Math.PI/2,steel=MAT.steel,dark=MAT.darkSteel,iron=MAT.castIron,black=MAT.black;
  function round(parent,r,n,cx,cy,z,size,mat){
    var im=new THREE.InstancedMesh(new THREE.CylinderGeometry(size,size,size*.9,6),mat||steel,n),o=new THREE.Object3D();
    for(var i=0;i<n;i++){var a=(i+.5)/n*Math.PI*2;o.position.set(cx+Math.cos(a)*r,cy+Math.sin(a)*r,z);o.rotation.set(X,0,0);o.updateMatrix();im.setMatrixAt(i,o.matrix);}
    im.castShadow=false;parent.add(im);
  }
  // 기어박스: 두 플랜지와 볼트 줄, 뒤쪽 평행축 단의 축받이 덮개와 리브, 오일 배관 연결부
  [.62,-.62].forEach(function(z){
    var f=mesh(new THREE.TorusGeometry(1.285,.05,8,80),iron,0,0,z,gearG);f.scale.z=1.5;
    round(gearG,1.305,40,0,0,z+.085,.024);
  });
  [[0,0,.42],[0,.84,.34]].forEach(function(q){
    cyl(q[2],q[2],.075,iron,q[0],q[1],-2.09,gearG,44).rotation.x=X;cyl(q[2]*.68,q[2]*.76,.06,dark,q[0],q[1],-2.145,gearG,44).rotation.x=X;
    round(gearG,q[2]*.87,12,q[0],q[1],-2.135,.020);
  });
  [-.62,-.31,.31,.62].forEach(function(x){box(.045,.62,.09,iron,x,-.42,-2.09,gearG);});
  [-1,1].forEach(function(s){for(var i=0;i<4;i++)box(.07,2.1,.05,iron,s*.865,.39,-1.93+i*.42,gearG);
    // 토크암과 고무 완충받침
    box(.52,.34,.62,iron,s*1.45,-.32,.28,gearG);
    for(var i=0;i<5;i++)cyl(.21-.008*(i%2),.21-.008*(i%2),.052,i%2?dark:black,s*1.52,-.55-.052*i,.28,gearG,28);
    box(.56,.06,.60,dark,s*1.52,-.84,.28,gearG);
    [-1,1].forEach(function(k){cyl(.036,.036,.52,steel,s*1.52+.21*k,-.60,.28+.23*k,gearG,12);cyl(.058,.058,.045,steel,s*1.52+.21*k,-.33,.28+.23*k,gearG,6);});
  });
  // 오일 여과기 두 통과 차압계
  [-.17,.17].forEach(function(x){cyl(.12,.12,.52,MAT.cabinetD,x-.35,1.62,-1.15,gearG,26);cyl(.135,.135,.05,steel,x-.35,1.88,-1.15,gearG,26);cyl(.032,.032,.06,steel,x-.35,1.93,-1.15,gearG,6);});
  box(.56,.10,.24,steel,-.35,1.95,-1.15,gearG);
  // 발전기: 양 끝 플랜지 볼트, 냉각 덕트, 단자함 덮개 나사, 받침 볼트
  [1.34,-1.34].forEach(function(z){round(genG,1.0,28,0,0,z+(z>0?.03:-.03),.024);});
  box(.66,.30,1.5,MAT.cabinetD,0,1.63,-.55,genG);for(var i=0;i<9;i++)box(.60,.015,.05,black,0,1.785,-1.16+i*.15,genG);
  [-1,1].forEach(function(s){[-.85,.85].forEach(function(z){
    box(.30,.09,.36,iron,s*.86,-1.0,z,genG);cyl(.034,.034,.20,steel,s*.90,-.92,z,genG,12);cyl(.056,.056,.045,steel,s*.90,-.84,z,genG,6);
    for(var i=0;i<4;i++)cyl(.105,.105,.028,i%2?dark:black,s*.86,-1.07-i*.028,z,genG,24);
  });});
  // 요 구동기: 팬 덮개 통풍 구멍, 감속기 단, 플랜지 볼트와 캘리퍼 볼트
  for(var i=0;i<6;i++){
    var a=i/6*Math.PI*2+.4,cx=Math.cos(a)*1.25,cz=Math.sin(a)*1.25;
    cyl(.27,.31,.05,dark,cx,1.265,cz,yawG,30);
    for(var j=0;j<14;j++){var b=j/14*Math.PI*2,h=box(.105,.008,.016,black,cx+Math.cos(b)*.165,1.293,cz+Math.sin(b)*.165,yawG);h.rotation.y=-b;h.castShadow=false;}
    [[.24,.20],[.27,.09]].forEach(function(q){cyl(q[0],q[0],.085,iron,cx,q[1],cz,yawG,28);});
    var c=i/6*Math.PI*2+.25;
    [-.13,.13].forEach(function(u){[-.13,.13].forEach(function(v){
      cyl(.036,.036,.035,steel,Math.cos(c)*(1.72+u)-Math.sin(c)*v,.415,Math.sin(c)*(1.72+u)+Math.cos(c)*v,yawG,6);
    });});
  }
  // 나셀 전기반: 문짝, 경첩, 손잡이, 바닥 틀, 위로 나가는 케이블 덕트
  nacelleCabs.forEach(function(g,k){
    var s=g.position.x>0?-1:1,f=s*.325;
    box(.012,1.56,.008,black,f,0,0,g);
    [-.485,.485].forEach(function(z){box(.018,1.60,.018,MAT.cabinet,f,0,z,g);[-.58,0,.58].forEach(function(y){cyl(.014,.014,.10,steel,f+s*.012,y,z*.97,g,10);});});
    [-.80,.80].forEach(function(y){box(.018,.018,.98,MAT.cabinet,f,y,0,g);});
    [-.07,.07].forEach(function(z){box(.022,.18,.035,steel,f+s*.012,-.12,z,g);box(.026,.12,.022,black,f+s*.030,-.10,z,g);});
    box(.60,.07,1.28,black,0,-.975,0,g);
    box(.20,.42,.26,MAT.cabinetD,0,1.15,k%2?.3:-.3,g);
    box(.008,.13,.13,MAT.yellow,f+s*.006,-.42,-.27,g);
  });
}
// 타이어 트레드. 바퀴 중심과 반지름은 각 차량 모형의 값이다.
function tyreTread(car,wheels,lugs){
  if(softwareRenderer)return;
  var geos=[],m4=new THREE.Object3D();
  wheels.forEach(function(w){
    for(var j=0;j<lugs;j++)for(var row=-1;row<=1;row++){
      var a=(j+(row?0:.5))/lugs*Math.PI*2,wide=row?w.width*.34:w.width*.20;
      var g=new THREE.BoxGeometry(wide,.017,w.r*Math.PI*2/lugs*.60);
      m4.rotation.set(a,row*.34,0);m4.position.set(w.x+row*w.width*.325,w.y+Math.cos(a)*(w.r-.003),w.z+Math.sin(a)*(w.r-.003));
      m4.updateMatrix();geos.push(g.applyMatrix4(m4.matrix));
    }
    [.90,.95].forEach(function(k){
      var ring=new THREE.TorusGeometry(w.r*k,.0045,5,48).toNonIndexed();ring.rotateY(Math.PI/2);
      ring.translate(w.x+Math.sign(w.x)*(w.width/2),w.y,w.z);geos.push(ring);
    });
  });
  geos=geos.map(function(g){return g.index?g.toNonIndexed():g;});
  var tread=mesh(THREE.BufferGeometryUtils.mergeGeometries(geos,false),coat('202123',.8,.01),0,0,0,car);
  tread.name='타이어 트레드';tread.userData.keepSeparate=true;tread.castShadow=false;
}
function vehicleDetails(){
  var T=[],A=[];
  [-1,1].forEach(function(s){
    [2.567,-1.99].forEach(function(z){T.push({x:s*.987,y:.464,z:z,r:.462,width:.348});});
    [1.66,-1.64].forEach(function(z){A.push({x:s*.874,y:.364,z:z,r:.36,width:.216});});
  });
  tyreTread(truck,T,44);tyreTread(ambulance,A,44);
}
var gfxVertexPars='varying vec3 gP,gO;\n';
var gfxVertex=`#include <worldpos_vertex>
  vec4 gW=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    gW=instanceMatrix*gW;
  #endif
  gO=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
  gP=(modelMatrix*gW).xyz;`;
var gfxPars='varying vec3 gP,gO;uniform sampler2D gNoise;uniform vec4 gfxA,gfxB,gfxSoot;uniform float gfxTime,gfxEmber;\nfloat gn(vec2 p){return texture2D(gNoise,p).r;}\n';
var gfxSurface=`
  vec3 gUp=inverseTransformDirection(normal,viewMatrix);
  #ifdef GFX_CAR
    // 차량: 면이 바라보는 쪽으로 무늬를 편다. 그늘은 차체를 칸으로 나눈 입체 지도에서 읽는다.
    vec3 gQ=(gInvA*vec4(gP,1.)).xyz;bool gInA=all(lessThan(abs(gQ-gMidA),gHalfA)),gIn=gInA;
    if(!gInA){gQ=(gInvB*vec4(gP,1.)).xyz;gIn=all(lessThan(abs(gQ-gMidB),gHalfB));}
    vec3 gF=abs(cross(dFdx(gQ),dFdy(gQ)));
    vec2 gS=gF.x>gF.y&&gF.x>gF.z?gQ.zy:gF.y>gF.z?gQ.xz:gQ.xy;
    float gAO=1.,gSO=1.;
    if(gIn){
      vec3 wn=inverseTransformDirection(nonPerturbedNormal,viewMatrix),wr=reflect(normalize(gP-cameraPosition),wn);
      vec3 ln=normalize(mat3(gInA?gInvA:gInvB)*wn),lr=normalize(mat3(gInA?gInvA:gInvB)*wr);
      // 고른 차량의 칸 안 자리로 옮긴다 (미터)
      vec3 at=gInA?gQ-gMidA+gHalfA:gQ-gMidB+gHalfB+vec3(3.6,0.,0.);
      float hid=.27*gVol(at+ln*.085,0.)+.27*gVol(at+ln*.16,1.)+.25*gVol(at+ln*.34,2.)+.21*gVol(at+ln*.70,3.);
      gAO=1.-.94*hid;
      gAO*=1.-.62*max(0.,-ln.y)*(1.-smoothstep(.5,1.7,gQ.y));
      gAO*=mix(1.,.74,(1.-smoothstep(.02,.75,gQ.y))*(1.-abs(ln.y)));
      gSO=1.-.92*max(gVol(at+ln*.10+lr*.22,1.),.9*gVol(at+ln*.12+lr*.58,2.));
      gSO*=mix(1.,.55,(1.-smoothstep(-.35,.05,lr.y))*(1.-smoothstep(.1,1.1,gQ.y)));
    }
  #else
    vec2 gS=gO.xy+gO.z*vec2(.49,.85);
  #endif
  float gPx=length(fwidth(gP));
  float g1=gn(gS*.17),g2=gn(gS*1.13+.31);
  if(gPx<.05){
    // 미세 요철: 얇은 철판의 울렁임, 도장의 오렌지껍질 무늬, 주물과 고무의 거친 결 (단위 m)
    float metalK=smoothstep(.3,.7,metalnessFactor),coat=clamp(gfxA.x,0.,1.)*(1.-step(.9,gfxB.x));
    float raw_=(1.-coat)*(1.-step(.01,gfxB.y))*(1.-step(.9,gfxB.x));
    float fine=1.-smoothstep(.0007,.0042,gPx),mid=1.-smoothstep(.008,.05,gPx);
    float grit=smoothstep(.22,.55,roughnessFactor);
    float high=mid*(.0026*gn(gS*.37+.11)*coat+.0011*gn(gS*.61+.4)*raw_)
      +fine*(.00011*gn(gS*5.3)*coat+raw_*(.00052*gn(gS*4.1)+.00026*gn(gS*9.7+.2))*mix(.25,1.,grit));
    #ifdef GFX_CAR
      // 넓은 도장 판은 아주 완만하게만 울렁인다
      high=coat*(.00042*sin(gS.x*4.1+1.3*sin(gS.y*2.7))*sin(gS.y*5.3+.8*sin(gS.x*3.1)))
        +raw_*fine*(.00040*gn(gS*4.1)+.00022*gn(gS*9.7+.2))*mix(.2,1.,grit);
    #endif
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
    vec3 r1=cross(sy,normal),r2=cross(normal,sx);
    float det=dot(sx,r1)*faceDirection;
    vec3 slope_=sign(det)*(dFdx(high)*r1+dFdy(high)*r2);
    normal=normalize(abs(det)*normal-slope_);
  }
  {
    // 둥글린 모서리는 화면에서 법선이 빠르게 변한다. 그 자리의 도장이 닳아 금속이 드러난다.
    float bend=length(fwidth(nonPerturbedNormal))/max(gPx,1e-5);
    float worn=gfxA.y*smoothstep(30.,72.,bend)*(1.-smoothstep(.006,.024,gPx))*smoothstep(.36,.60,.7*g2+.3*g1);
    float grainy=gn(gS*vec2(7.1,.83));
    roughnessFactor=clamp(roughnessFactor+(grainy-.5)*.30*gfxA.y+(g1-.5)*.18*gfxA.y,.07,1.);
    diffuseColor.rgb=mix(diffuseColor.rgb+.030*gfxB.w,vec3(.44,.45,.45),worn*.72);
    metalnessFactor=mix(metalnessFactor,.92,worn*.7);roughnessFactor=mix(roughnessFactor,.27,worn*.7);
    float oil=gfxB.z*smoothstep(.50,.64,.62*g1+.38*g2)*smoothstep(.6,-.3,gUp.y);
    diffuseColor.rgb*=1.-.42*oil;roughnessFactor=mix(roughnessFactor,.15,oil*.75);
    float dust=gfxA.z*smoothstep(.45,.95,gUp.y)*(.22+.95*g2);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.275,.235),dust*.50);
    roughnessFactor=mix(roughnessFactor,.95,dust*.75);metalnessFactor*=1.-.65*dust;
    #ifdef GFX_CAR
      if(gIn){
        // 바퀴가 튀긴 흙먼지: 아래쪽과 고무에 옅게 앉는다
        float low=(1.-smoothstep(.25,1.15,gQ.y+.16*(g1-.5)))*(.55+.35*g1)*(roughnessFactor>.7?.13:.24);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.215,.205,.19),low*.52);
        roughnessFactor=mix(roughnessFactor,.88,low*.6);
      }
    #endif
  }
  #ifndef GFX_CAR
  if(gfxB.x>.9){
    // 겉감: 능직 결, 격자 보강사, 몸을 따라 비스듬히 잡힌 잔주름 (높이 단위 m)
    vec2 cs=vec2(gO.x+gO.z*.8,gO.y);
    float w1=gn(cs*vec2(1.5,.62)+.12*gn(cs*.9)),w2=gn(cs*vec2(.95,2.5)+.4);
    float crease=pow(1.-abs(2.*w1-1.),5.)*.0030+pow(1.-abs(2.*w2-1.),7.)*.0020;
    float near_=1.-smoothstep(.0004,.0016,gPx);
    float twill=sin((cs.x+cs.y)*2900.)*.00006,rip=(smoothstep(.93,1.,cos(cs.x*785.))+smoothstep(.93,1.,cos(cs.y*785.)))*.00012;
    float hC=crease*(1.-smoothstep(.004,.03,gPx))+near_*(twill+rip);
    vec3 cx=dFdx(-vViewPosition),cy=dFdy(-vViewPosition),c1=cross(cy,normal),c2=cross(normal,cx);
    float cd=dot(cx,c1)*faceDirection;
    normal=normalize(abs(cd)*normal-sign(cd)*(dFdx(hC)*c1+dFdy(hC)*c2)*.9);
    diffuseColor.rgb*=.90+.10*g1+22.*crease*.8;
    diffuseColor.rgb*=1.-near_*.10*smoothstep(.93,1.,max(cos(cs.x*785.),cos(cs.y*785.)));
    float lime=smoothstep(.02,.16,diffuseColor.g-diffuseColor.r),silver=smoothstep(.34,.50,diffuseColor.b)*smoothstep(.20,.06,diffuseColor.r-diffuseColor.b);
    float tape=max(lime,silver);
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.20*smoothstep(.48,.66,g2)),diffuseColor.rgb*1.10,tape);
    // 재귀반사: 미세한 육각 무늬가 보는 쪽으로 빛을 되돌린다
    float cell=.72+.28*sin(gO.x*820.)*sin(gO.y*820.+gO.z*410.);
    totalEmissiveRadiance+=diffuseColor.rgb*tape*cell*.16*pow(max(0.,dot(normal,normalize(vViewPosition))),3.);
    roughnessFactor=mix(roughnessFactor,.42,tape);
  }
  if(gfxA.w>0.){
    float side=1.-abs(gUp.y);
    bool mast=dot(gP.xz,gP.xz)<6.4&&gP.y<61.;
    float turn=atan(gP.z,gP.x)*.15915494;
    vec2 run=mast?vec2(turn*5.,gP.y*.011):vec2(gO.z*.19+gO.x*.07,gO.y*.045);
    float wash=.55*gn(run)+.45*gn(run*vec2(4.,2.3)+.23);
    float line=smoothstep(.49,.66,wash)*side*gfxA.w;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.735,.725,.675),line*.62);
    diffuseColor.rgb*=1.-.10*gfxA.w*(g1-.35);
    roughnessFactor=clamp(roughnessFactor+.16*line+.12*(g2-.5),.1,1.);
    if(mast){
      // 요 장치 아래로 흘러내린 그리스와 밑동의 흙물, 원통 구간의 용접선
      float seep=smoothstep(47.,60.,gP.y)*smoothstep(.55,.70,gn(vec2(turn*9.,gP.y*.017+.4)));
      diffuseColor.rgb*=1.-.40*seep*gfxA.w;
      float mud=(1.-smoothstep(.5,3.6,gP.y+2.*(g2-.5)))*gfxA.w;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.30,.235),mud*.26);
      float ring=abs(fract(gP.y/1.93)-.5)*1.93,seam=1.-smoothstep(.007,.016+gPx,ring);
      diffuseColor.rgb*=1.-.13*seam*(1.-smoothstep(.02,.07,gPx));
    }
  }
  if(gfxSoot.w>0.){
    vec3 gone=(gP-gfxSoot.xyz)*vec3(1.,.52,1.)-vec3(0.,.5,0.);
    float away=length(gone);
    float char_=gfxSoot.w*(1.-smoothstep(1.,5.2,away+3.4*(g1-.5)+1.6*(g2-.5)));
    diffuseColor.rgb*=1.-.94*char_;roughnessFactor=mix(roughnessFactor,.97,char_);metalnessFactor*=1.-char_;
    totalEmissiveRadiance+=vec3(2.1,.33,.04)*gfxSoot.w*gfxEmber*smoothstep(.55,.70,g2+.05*sin(gfxTime*3.+gP.x*5.))*(1.-smoothstep(.2,1.8,away));
  }
  #endif
`;
var gfxLight=`
  {
    vec3 gV=normalize(vViewPosition);
    float nv=clamp(dot(nonPerturbedNormal,gV),0.,1.);
    if(gfxA.x>0.){
      float fres=clamp((.045+.80*pow(1.-nv,5.))*min(gfxA.x,1.)+.30*max(0.,gfxA.x-1.),0.,1.);
      #ifdef GFX_CAR
        fres=clamp((.055+.88*pow(1.-nv,5.))*min(gfxA.x,1.)+.10*max(0.,gfxA.x-1.),0.,1.);
      #endif
      vec3 sky=vec3(0.);
      #if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
        sky=getIBLRadiance(gV,normal,.07);
      #endif
      #ifdef GFX_CAR
        sky*=gSO;
        if(opacity<.98){
          // 유리: 비스듬히 볼수록 속이 덜 보이고 풍경이 더 비친다
          float a1=opacity+(1.-opacity)*fres;
          outgoingLight=(outgoingLight*opacity*(1.-fres)+sky*fres)/a1;diffuseColor.a=a1;
        }else outgoingLight=outgoingLight*(1.-fres)+sky*fres*1.1;
      #else
      outgoingLight=outgoingLight*(1.-fres)+sky*fres*1.15;
      #endif
      #if NUM_DIR_LIGHTS>0
        float lum=dot(reflectedLight.directDiffuse,vec3(1.))/max(.02,dot(diffuseColor.rgb,vec3(1.)));
        float glint=pow(max(0.,dot(nonPerturbedNormal,normalize(directionalLights[0].direction+gV))),720.);
        outgoingLight+=directionalLights[0].color*glint*1.5*gfxA.x*clamp(lum*1.6,0.,1.);
      #endif
    }
    #ifdef GFX_CAR
    // 거울 면의 햇빛 반짝임이 저장 범위를 넘으면 색이 깨진다
    outgoingLight=min(outgoingLight,vec3(16.));
    #else
    if(gfxB.x>0.)outgoingLight+=diffuseColor.rgb*pow(1.-nv,2.4)*.42*gfxB.x*(reflectedLight.indirectDiffuse+.35*reflectedLight.directDiffuse)/max(vec3(.05),diffuseColor.rgb);
    #if NUM_DIR_LIGHTS>0
      if(gfxB.y>0.){
        // 피부: 빛과 그늘의 경계에 붉은 기운이 돈다
        float nl=dot(nonPerturbedNormal,directionalLights[0].direction);
        float band=smoothstep(-.45,.02,nl)*(1.-smoothstep(.05,.5,nl));
        outgoingLight+=diffuseColor.rgb*vec3(.36,.075,.035)*band*gfxB.y*directionalLights[0].color*.13;
      }
    #endif
    #endif
  }
  #include <opaque_fragment>`;
var gfxDone=new Set(),gfxTime={value:0};
/* 차량 그늘 지도: 차체를 5 cm 칸으로 나눠 채워진 칸을 적어 둔다. 칸을 네 단계로 뭉갠 값을 읽으면
   문틈, 바퀴집, 거울 밑처럼 빛이 덜 드는 곳을 화면 크기와 상관없이 알 수 있다. */
var carVol=(function(){
  function empty(){var x=new THREE.Data3DTexture(new Uint8Array(1),1,1,1);x.format=THREE.RedFormat;x.needsUpdate=true;return x;}
  // 두 차량을 한 지도에 나란히 담는다. 칸 80개 너비마다 한 대씩이고 사이에 빈 칸을 둔다.
  return {gVolT:{value:empty()},gInvA:{value:new THREE.Matrix4()},gInvB:{value:new THREE.Matrix4()},
    gMidA:{value:new THREE.Vector3(0,1.7,0)},gHalfA:{value:new THREE.Vector3(1.6,1.75,4.3)},
    gMidB:{value:new THREE.Vector3(0,1.95,0)},gHalfB:{value:new THREE.Vector3(2.0,2.0,6.3)}};
})();
var carPars=`#define GFX_CAR
uniform highp sampler3D gVolT;uniform mat4 gInvA,gInvB;uniform vec3 gMidA,gHalfA,gMidB,gHalfB;
float gVol(vec3 q,float lod){return min(1.,textureLod(gVolT,q*vec3(.125,.25,.078125),lod).r*exp2(lod));}
`;
function fillCarVolume(data,shift,car,mid,half,skip){
  var cell=.05,n=[half.x,half.y,half.z].map(function(v){return Math.round(v*2/cell);});
  car.updateMatrixWorld(true);
  var inv=car.matrixWorld.clone().invert(),m=new THREE.Matrix4(),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],e1=new THREE.Vector3(),e2=new THREE.Vector3();
  (function walk(o){
    if(!o.visible||o===skip||o.userData.noIso)return;
    if(o.isMesh&&!o.material.transparent&&o.name!=='타이어 트레드'){
      m.multiplyMatrices(inv,o.matrixWorld);
      var p=o.geometry.attributes.position,ix=o.geometry.index,count=ix?ix.count:p.count;
      for(var i=0;i<count;i+=3){
        for(var c=0;c<3;c++){
          var w=v[c].fromBufferAttribute(p,ix?ix.getX(i+c):i+c).applyMatrix4(m);
          w.set((w.x-mid.x+half.x)/cell,(w.y-mid.y+half.y)/cell,(w.z-mid.z+half.z)/cell);
        }
        // 가장 긴 변을 따라 촘촘히, 그 옆으로는 높이만큼만 찍는다
        var d=[v[0].distanceToSquared(v[1]),v[1].distanceToSquared(v[2]),v[2].distanceToSquared(v[0])],s=d[0]>=d[1]&&d[0]>=d[2]?0:d[1]>=d[2]?1:2;
        var a=v[s];e1.subVectors(v[(s+1)%3],a);e2.subVectors(v[(s+2)%3],a);
        var long=Math.sqrt(d[s]),high=long>1e-6?m1.crossVectors(e1,e2).length()/long:0,nu=Math.ceil(long*1.3),nv=Math.ceil(high*1.3);
        for(var j=0;j<=nv;j++)for(var k=0,b=nv?j/nv:0,lim=Math.ceil(nu*(1-b));k<=lim;k++){
          var u=nu?Math.min(k/nu,1-b):0;
          var x=a.x+e1.x*u+e2.x*b|0,y=a.y+e1.y*u+e2.y*b|0,z=a.z+e1.z*u+e2.z*b|0;
          if(x>=0&&y>=0&&z>=0&&x<n[0]&&y<n[1]&&z<n[2])data[x+shift+160*(y+80*z)]=255;
        }
      }
    }
    o.children.forEach(walk);
  })(car);
}
var m1=new THREE.Vector3();
function buildCarVolumes(){
  if(softwareRenderer)return;
  var data=new Uint8Array(160*80*256);
  fillCarVolume(data,0,truck,carVol.gMidA.value,carVol.gHalfA.value);
  fillCarVolume(data,72,crusher,carVol.gMidB.value,carVol.gHalfB.value,crush.turn);
  var tex=new THREE.Data3DTexture(data,160,80,256);
  tex.format=THREE.RedFormat;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=true;tex.unpackAlignment=1;tex.needsUpdate=true;
  carVol.gVolT.value=tex;
}
function syncCars(){
  [['truck',truck,'gInvA'],['crusher',crusher,'gInvB']].forEach(function(r){
    var o=iso.active&&iso.part===r[0]&&iso.clone?iso.clone:r[1];
    carVol[r[2]].value.copy(o.matrixWorld).invert();
  });
}
/* 크기는 하늘 반사 지도와 같아야 한다. 다르면 차량 셰이더를 모두 새로 만들게 된다.
   차량에 비치는 풍경: 두 소방차와 구급차 사이에서 실제 장면을 여섯 방향으로 찍어 반사에 쓴다.
   한 프레임에 한 면씩 찍고, 낮·해질녘·야간이 바뀌면 다시 찍는다. */
var carView={step:-1,cube:null,pmrem:null,map:null,mats:new Set(),shown:''};
function readyCarView(){
  var sky=scene.environment&&scene.environment.image;
  if(softwareRenderer||coarsePointer||!sky||!sky.width)return;
  carView.size=Math.pow(2,Math.floor(Math.log2(sky.width/4)));
  carView.pmrem=new THREE.PMREMGenerator(renderer);carView.pmrem.compileCubemapShader();
}
function carViewStep(){
  if(softwareRenderer||coarsePointer||!carView.pmrem||!ultra||!detailPass||walk.active||iso.active||incident||buildMode.active||viewMode!=='outside'||camTween)return;
  if(carView.step<0){
    if(carView.shown===dayShown||scenario!=='none'||waterOn||droneWaterOn||!xrayReady||warmParts)return;
    if(!carView.cube){
      var rt=new THREE.WebGLCubeRenderTarget(carView.size,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
      carView.cube=new THREE.CubeCamera(.3,900,rt);carView.cube.position.set(8.5,1.75,13.5);
      carView.cube.coordinateSystem=renderer.coordinateSystem;carView.cube.updateCoordinateSystem();carView.cube.updateMatrixWorld(true);
    }
    carView.step=0;
  }
  var rt2=carView.cube.renderTarget,back=renderer.getRenderTarget();
  if(carView.step<6){
    var hid=[truck,crusher,ambulance,p1,p2,rulerG].filter(function(o){return o&&o.visible;}),shade=renderer.shadowMap.needsUpdate;
    hid.forEach(function(o){o.visible=false;});renderer.shadowMap.needsUpdate=false;
    rt2.texture.generateMipmaps=carView.step===5;
    try{renderer.setRenderTarget(rt2,carView.step);renderer.render(scene,carView.cube.children[carView.step]);}
    finally{renderer.setRenderTarget(back);hid.forEach(function(o){o.visible=true;});renderer.shadowMap.needsUpdate=shade;}
    carView.step++;return;
  }
  var made=carView.pmrem.fromCubemap(rt2.texture,carView.map);renderer.setRenderTarget(back);
  carView.map=made;carView.step=-1;carView.shown=dayShown;
  carView.mats.forEach(function(m){m.envMap=made.texture;m.envMapIntensity=1;});
}
function finish(m,a,b,car){
  if(!m||!m.isMeshStandardMaterial||gfxDone.has(m)||softwareRenderer)return;
  gfxDone.add(m);
  var before=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),old=before===THREE.Material.prototype.onBeforeCompile?'':key();
  var A={value:new THREE.Vector4().fromArray(a)},B={value:new THREE.Vector4().fromArray(b||[0,0,0,0])};
  m.userData.gfx=[a,b];
  if(car)carView.mats.add(m);
  m.customProgramCacheKey=function(){return old+(car?'|gfxcar':'|gfx');};
  m.onBeforeCompile=function(s,r){
    before.call(m,s,r);
    s.uniforms.gfxA=A;s.uniforms.gfxB=B;s.uniforms.gfxSoot=gfxSoot;s.uniforms.gfxEmber=gfxEmber;s.uniforms.gfxTime=gfxTime;s.uniforms.gNoise=fxNoise;
    s.vertexShader=gfxVertexPars+s.vertexShader.replace('#include <worldpos_vertex>',gfxVertex);
    s.fragmentShader=gfxPars+s.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>',gfxSurface+'\n#include <clearcoat_normal_fragment_begin>')
      .replace('#include <opaque_fragment>',gfxLight);
    if(car){
      Object.assign(s.uniforms,carVol);
      s.fragmentShader=carPars+s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
  reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=gSO*mix(1.,gAO,.5);reflectedLight.directDiffuse*=mix(1.,gAO,.30);`);
    }
  };
  m.needsUpdate=true;
}
// 투시 단면은 재질을 복사해 쓴다. 복사본도 같은 표면을 갖게 한다.
function cloneFinish(from,to){
  if(gfxDone.has(from)){to.onBeforeCompile=from.onBeforeCompile;to.customProgramCacheKey=from.customProgramCacheKey;}
  return to;
}
function finishMaterials(){
  function each(root,fn){
    if(root)root.traverse(function(o){
      if(!o.isMesh)return;
      [].concat(o.material).forEach(function(m){
        if(!m||!m.isMeshStandardMaterial||m.transparent||(m.emissive&&m.emissive.getHex()&&m.emissiveIntensity>.22))return;
        fn(m,o);
      });
    });
  }
  var printed=function(m){return m.map&&!Object.keys(SURF).some(function(k){return SURF[k].map===m.map;})&&m.map!==TEX.grate;};
  finish(MAT.shell,[.55,0,.10,1]);finish(MAT.blade,[.5,0,.06,.55]);
  [p1,p2,pNac,walker].concat(scene.children.filter(function(o){return o.userData.parts;})).forEach(function(who){person(who);});
  function person(who){
    each(who,function(m,o){
      if(o.name==='Face')finish(m,[0,0,0,0],[0,1,0,0]);
      else if(m.map&&m.bumpMap===m.map)finish(m,[0,0,.25,0],[1,0,0,0]);
      else if(m.roughness<.3)finish(m,[.8,0,.2,0]);
      else if(!m.map)finish(m,[0,.25,.2,0],[m.roughness>.75?.7:0,0,0,0]);
    });
  }
  scene.traverse(function(o){if(o.userData.parts&&o.userData.body)person(o);});
  // 펌프차 앞유리에도 하늘이 비치게 한다
  [truck,crusher].forEach(function(car){car.traverse(function(o){if(o.isMesh&&o.material.transparent&&o.material.userData.fleet&&!o.material.map)finish(o.material,[1.5,0,0,0],null,true);});});
  scene.traverse(function(o){if(o.isMesh&&o.renderOrder===3&&o.material.opacity===.213)finish(o.material,[1.5,0,0,0]);});
  [truck,ambulance,crusher].forEach(function(car){
    each(car,function(m){
      if(m.map){finish(m,[.8,0,.10,0],null,true);return;}
      var gloss=m.roughness<.4&&m.metalness<.36;
      if(gloss&&m.color.r+m.color.g+m.color.b<.09&&m.roughness<.22){finish(m,[1.6,0,.05,0],null,true);return;}
      finish(m,[gloss?1:0,gloss?0:.35,m.roughness>.7?.5:.16,0],[0,0,0,m.metalness>.5?.6:0],true);
    });
  });
  // 발전기 주변 시설: 도장은 하늘이 비치고, 철재는 닳고 먼지가 앉는다
  scene.traverse(function(o){
    if(!o.isMesh||Array.isArray(o.material)||!o.material.userData.site)return;
    var m=o.material,gloss=m.roughness<.3;
    if(m.roughness<.1&&!m.transparent){finish(m,[1.7,0,.05,0]);return;}
    finish(m,[gloss?.9:.2,gloss?.12:.75,gloss?.18:.45,0],[0,0,m.roughness>.4&&m.roughness<.5?.35:0,.2]);
  });
  each(turbine,function(m){
    if(printed(m))return;
    var metal=m.metalness>.3,soft=m.roughness>.6&&m.metalness<.3;
    finish(m,[!metal&&m.roughness<.5?.35:0,soft?0:.85,soft?.35:.42,0],[0,0,metal?.55:.12,metal?1:.4]);
  });
}
