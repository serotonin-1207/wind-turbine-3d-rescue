/* ================= 사람: 장갑, 장화, 두건, 어깨선 =================
   손과 발은 둥근 덩어리를 부드럽게 이어 붙인 곡면이다(거리 함수를 격자로 읽어 면을 만든다).
   손잡이를 쥐는 점(팔꿈치 기준 0,-.382,0)과 신발 바닥(-.106)은 예전 그대로라 동작 계산은 바뀌지 않는다. */
function isoMesh(lo,hi,cell,field,paint){
  var n=[0,1,2].map(function(a){return Math.ceil((hi[a]-lo[a])/cell)+1;}),nx=n[0],ny=n[1],nz=n[2],sx=nx,sy=nx*ny;
  var val=new Float32Array(nx*ny*nz),at=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[],i,j,k,q=0;
  for(k=0;k<nz;k++)for(j=0;j<ny;j++)for(i=0;i<nx;i++)val[q++]=field(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell);
  var corner=[];for(i=0;i<8;i++)corner.push([i&1,i>>1&1,i>>2&1]);
  var edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(k=0;k<nz-1;k++)for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){
    q=i+j*sx+k*sy;var mask=0,c,v=[];
    for(c=0;c<8;c++){v[c]=val[q+corner[c][0]+corner[c][1]*sx+corner[c][2]*sy];if(v[c]<0)mask|=1<<c;}
    if(!mask||mask===255)continue;
    var x=0,y=0,z=0,m=0;
    edges.forEach(function(e){
      var a=v[e[0]],b=v[e[1]];if((a<0)===(b<0))return;
      var t=a/(a-b),A=corner[e[0]],B=corner[e[1]];
      x+=A[0]+(B[0]-A[0])*t;y+=A[1]+(B[1]-A[1])*t;z+=A[2]+(B[2]-A[2])*t;m++;
    });
    at[q]=pos.length/3;pos.push(lo[0]+(i+x/m)*cell,lo[1]+(j+y/m)*cell,lo[2]+(k+z/m)*cell);
  }
  function quad(a,b,c,d,flip){if(a<0||b<0||c<0||d<0)return;if(flip)idx.push(a,c,b,a,d,c);else idx.push(a,b,c,a,c,d);}
  for(k=1;k<nz-1;k++)for(j=1;j<ny-1;j++)for(i=1;i<nx-1;i++){
    q=i+j*sx+k*sy;var s=val[q]<0;
    if(s!==val[q+1]<0)quad(at[q-sx-sy],at[q-sy],at[q],at[q-sx],!s);
    if(s!==val[q+sx]<0)quad(at[q-1-sy],at[q-1],at[q],at[q-sy],!s);
    if(s!==val[q+sy]<0)quad(at[q-1-sx],at[q-sx],at[q],at[q-1],!s);
  }
  var nor=[],col=[],uv=[],h=cell*.5;
  for(i=0;i<pos.length;i+=3){
    var X=pos[i],Y=pos[i+1],Z=pos[i+2],f=field(X,Y,Z);
    var gx=field(X+h,Y,Z)-field(X-h,Y,Z),gy=field(X,Y+h,Z)-field(X,Y-h,Z),gz=field(X,Y,Z+h)-field(X,Y,Z-h),L=Math.hypot(gx,gy,gz)||1;
    gx/=L;gy/=L;gz/=L;X-=gx*f;Y-=gy*f;Z-=gz*f;
    pos[i]=X;pos[i+1]=Y;pos[i+2]=Z;nor.push(gx,gy,gz);
    // 움푹한 곳일수록 바깥쪽 거리가 짧다. 손가락 사이와 갑피 이음매에 그늘이 진다.
    var open=Math.max(.25,Math.min(1,field(X+gx*.012,Y+gy*.012,Z+gz*.012)/.012));
    var rgb=paint(X,Y,Z,gx,gy,gz),ao=.35+.65*open;
    col.push(rgb[0]*ao,rgb[1]*ao,rgb[2]*ao);uv.push(3.4*(X+Z*.53),Y*3.2);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);return g;
}
function smin(a,b,k){var h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;}
function rod(x,y,z,a,b,ra,rb){
  var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
  var t=Math.max(0,Math.min(1,(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz)));
  return Math.hypot(px-dx*t,py-dy*t,pz-dz*t)-(ra+(rb-ra)*t);
}
function egg(x,y,z,c,r){
  var X=x-c[0],Y=y-c[1],Z=z-c[2],a=Math.hypot(X/r[0],Y/r[1],Z/r[2]),b=Math.hypot(X/(r[0]*r[0]),Y/(r[1]*r[1]),Z/(r[2]*r[2]));
  return b>1e-6?a*(a-1)/b:-Math.min(r[0],r[1],r[2]);
}
function slab(x,y,z,c,s,r){
  var X=Math.abs(x-c[0])-s[0]+r,Y=Math.abs(y-c[1])-s[1]+r,Z=Math.abs(z-c[2])-s[2]+r;
  return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r;
}
// 반쯤 쥔 손. 손바닥은 안쪽(-x), 엄지는 앞쪽(+z)이다.
var FINGERS=[[.038,.0136,0],[.0125,.0144,-.007],[-.0135,.0140,-.004],[-.0385,.0126,.005]];
function gloveField(x,y,z){
  var d=slab(x,y,z,[.0275,-.336,0],[.0165,.043,.047],.015);
  d=smin(d,rod(x,y,z,[.021,-.300,0],[.010,-.262,0],.037,.043),.022);
  for(var i=0;i<4;i++){
    var f=FINGERS[i],Z=f[0],r=f[1],e=f[2];
    if(Math.abs(z-Z)>.035)continue;
    var g=rod(x,y,z,[.030,-.368,Z],[.034,-.408+e,Z],r*1.05,r);
    g=smin(g,rod(x,y,z,[.034,-.408+e,Z],[.012,-.432+e,Z*.97],r,r*.95),.006);
    g=smin(g,rod(x,y,z,[.012,-.432+e,Z*.97],[-.016,-.425+e,Z*.95],r*.95,r*.84),.006);
    d=smin(d,g,.0052);
  }
  var t=rod(x,y,z,[.014,-.312,.034],[.000,-.345,.062],.0185,.0165);
  t=smin(t,rod(x,y,z,[.000,-.345,.062],[-.018,-.383,.058],.0160,.0132),.007);
  d=smin(d,t,.016);
  // 손목 밴드와 손목 덮개
  d=smin(d,Math.max(Math.hypot((x-.012)/1.02,z)-.0475,Math.abs(y+.282)-.011)-.002,.004);
  return Math.max(d,y+.250);
}
function gloveMesh(role){
  return isoMesh([-.062,-.468,-.080],[.076,-.244,.096],.0056,gloveField,function(x,y,z,nx,ny,nz){
    var back=nx>.25,cuff=y>-.296,band=y>-.294&&y<-.270,tip=y<-.40&&!back;
    if(role==='ff'){
      if(band)return back?[.55,.60,.10]:[.030,.032,.034];
      if(cuff)return [.026,.028,.031];
      if(back&&y<-.352&&y>-.380)return [.012,.013,.015];
      return back?[.055,.050,.043]:tip?[.090,.066,.042]:[.105,.078,.050];
    }
    if(cuff)return band?[.16,.17,.18]:[.42,.43,.43];
    return back&&y>-.405?[.40,.41,.41]:[.055,.062,.070];
  });
}
function bootField(x,y,z){
  // 바닥창: 뒤꿈치, 허리, 볼, 앞코를 잇는 실제 발 모양
  var s=Math.hypot(x,z+.047)-.043;
  s=smin(s,Math.hypot(x,z-.025)-.036,.05);s=smin(s,Math.hypot(x-.003,z-.094)-.050,.05);s=smin(s,Math.hypot(x,z-.147)-.045,.04);
  var sole=Math.max(s,Math.abs(y+.093)-.0125);
  // 옆면의 미끄럼 방지 홈. 얕고 완만해서 거친 격자에서도 면이 끊기지 않는다.
  sole+=.0022*Math.max(0,Math.sin(z*250))*THREE.MathUtils.smoothstep(-y,.084,.094);
  var u=egg(x,y,z,[0,-.066,.136],[.0475,.040,.057]);
  u=smin(u,rod(x,y,z,[0,-.054,.100],[0,-.008,.006],.0400,.0480),.020);
  u=smin(u,egg(x,y,z,[0,-.050,-.040],[.0430,.052,.048]),.022);
  u=smin(u,rod(x,y,z,[0,-.012,-.018],[0,.106,-.024],.0500,.0560),.026);
  // 앞코 보강대와 뒤축 덧댐의 단차, 발목 주름
  if(y<-.030)u-=.0016*THREE.MathUtils.smoothstep(z,.106,.110)+.0014*THREE.MathUtils.smoothstep(-z,.030,.034);
  u+=.0016*Math.sin(y*210+z*60)*Math.exp(-Math.pow((y+.004)/.026,2))*THREE.MathUtils.smoothstep(z,-.01,.05);
  u=Math.max(u,-y-.086,y-.110);
  return Math.min(sole,u);
}
function bootMesh(role){
  var g=isoMesh([-.066,-.114,-.104],[.066,.118,.206],.0074,bootField,function(x,y,z,nx,ny){
    if(y<-.081)return role==='ff'?[.030,.030,.031]:[.050,.043,.034];
    if(y<-.076)return [.012,.012,.012];
    if(role==='ff'){
      if(z<-.05&&y>-.046&&y<-.030)return [.55,.60,.10];
      return z>.108&&y<-.030?[.020,.020,.022]:[.034,.033,.034];
    }
    // 작업화: 끈과 혀
    if(ny>.2&&z>.018&&z<.098&&Math.abs(x)<.024)return Math.abs(((z+1)%.013)-.0065)<.0028?[.30,.27,.20]:[.028,.022,.018];
    return z>.108?[.052,.034,.022]:[.085,.054,.032];
  });
  var p=g.attributes.position;for(var i=0;i<p.count;i++)if(p.getY(i)<-.106)p.setY(i,-.106);
  return g;
}
// 방화두건: 머리를 감싸고 목에서 어깨로 퍼지며 접힌다
function hoodMesh(){
  return isoMesh([-.172,-.246,-.180],[.172,.080,.172],.0125,function(x,y,z){
    var a=Math.atan2(x,z),low=THREE.MathUtils.smoothstep(-y,.07,.19);
    var d=egg(x,y,z,[0,-.018,-.020],[.128,.152,.140]);
    d=smin(d,rod(x*.94,y,z*1.16,[0,-.10,-.012],[0,-.235,-.010],.092,.142),.05);
    d+=low*(.0045*Math.sin(a*7+y*24)+.0026*Math.sin(a*13-y*31));
    d+=.0032*Math.sin(y*92+2.2*Math.cos(a))*THREE.MathUtils.smoothstep(-y,.05,.10);
    d=Math.max(d,-egg(x,y,z,[0,-.030,.165],[.100,.128,.140]));
    return Math.max(d,-y-.225);
  },function(x,y){var s=y<-.212?.72:1;return [.60*s,.455*s,.275*s];});
}
// 어깨는 목에서 팔로 비스듬히 내려온다. 외투, 어깨끈, 무전기를 같은 식으로 옮긴다.
function shoulderSlope(g){
  var p=g.attributes.position,S=THREE.MathUtils.smoothstep;
  for(var i=0;i<p.count;i++){
    var x=p.getX(i),y=p.getY(i);
    p.setY(i,y-.062*S(Math.abs(x),.055,.225)*S(y,.36,.545));
  }
  return g;
}
function dropTriangles(g,gone){
  var p=g.attributes.position,old=g.index.array,keep=[];
  for(var i=0;i<old.length;i+=3)if(!(gone(p,old[i])&&gone(p,old[i+1])&&gone(p,old[i+2])))keep.push(old[i],old[i+1],old[i+2]);
  g.setIndex(keep);return g;
}
// 불러온 모형 조각을 다듬는다. 돌려준 목록이 그대로 화면에 그려진다.
function refinePiece(key,kind,g){
  var body=key.endsWith('Body'),c=g.attributes.color;
  if(body)shoulderSlope(g);
  if(kind==='trim'&&key.startsWith('ff')&&c)for(var i=0;i<c.count;i++){
    // 갈색 덧주머니를 겉감과 같은 천으로
    var r=c.getX(i),e=c.getY(i),b=c.getZ(i);
    if(r>.16&&r<.9&&e<r*.8&&b<e*.8&&e>.08)c.setXYZ(i,.50,.350,.185);
  }
  if(kind==='trim'&&key==='ffHead')dropTriangles(g,function(p,n){return p.getZ(n)<.02;});
  if(kind==='trim'&&key.endsWith('Fore'))dropTriangles(g,function(p,n){return p.getY(n)<-.245;});
  return g;
}
var limbMat={};
function limbFinish(key){
  var rough=key.endsWith('Boot')?.52:.78;
  return limbMat[key]||(limbMat[key]=(function(){var m=M(0xffffff,rough,.02,{vertexColors:true});m.userData.fleet=true;return m;})());
}
