// 화재: 햇빛과 불빛을 따로 받는 연기, 혀 모양 불꽃, 떨어져 나가는 불꽃, 불티. 그림 파일 없이 계산한다.
plume.sunFX={value:sun.position};
// burnFX 불꽃의 양, fumeFX 연기의 양, bulkFX 연기 덩치, seatFX 불이 번진 방향과 길이,
// pastFX 조금 전의 (불꽃, 수증기, 연기) 값. 위쪽 연기는 아까 나온 것이라 늦게 바뀐다.
Object.assign(plume,{burnFX:{value:1},fumeFX:{value:1},bulkFX:{value:1},seatFX:{value:new THREE.Vector3()},pastFX:{value:new THREE.Vector3(1,0,1)}});
var fireVS=plumeVS.replace('void main(){','uniform vec3 sunFX,seatFX,pastFX;uniform float burnFX,fumeFX,bulkFX;\nvoid main(){mood=vec4(burnFX,steamFX,fumeFX,burnFX);lv=normalize((viewMatrix*vec4(sunFX,0.)).xyz);');
// 연기: 솟으며 말려 올라간 뒤 바람에 눕는다. 뿌리는 불빛에 물들고 검으며, 위로 갈수록 풀어져 옅은 회갈색이 된다.
// 물이 닿으면 아래쪽부터 희뿌연 수증기로 바뀌고, 불이 꺼지면 가는 잔연만 남는다.
fxPuffs(fireFX,112,10,plume,fireVS+`
  age=fract(r.x+tm*(.056+.020*r.w));
  float h=27.*(1.-pow(1.-age,1.32)), roll=age*8.+a;
  mood.xyz=mix(mood.xyz,pastFX,smoothstep(.06,.55,age));
  p=side*(.35+age*3.4)*r.z+wind*(h*(.20+.78*age)+age*age*4.);
  p+=seatFX*(r.w*2.-1.)*(1.-.35*age);
  p+=vec3(sin(roll),.5*cos(roll*1.3),cos(roll))*(.16+1.65*age)*(.4+r.w);
  p.y+=1.9*(.35+.65*burnFX)+h*(.72+.28*mood.x);
  p*=bulkFX;span=vec2(1.)*(1.45+age*9.4)*(.80+.62*r.w)*bulkFX*(.62+.38*mood.x);
`+faceCam,`
  float turn=r.w*6.283+tm*(.05+.09*r.z)*(r.y>.5?1.:-1.),cs=cos(turn),sn=sin(turn);
  vec2 k=mat2(cs,sn,-sn,cs)*q*.30+vec2(r.y*3.1,r.w*2.3-tm*.014);
  float w=noiseAt(k*.8+tm*.006),w2=noiseAt(k*1.9-tm*.011);
  vec2 kk=k+(w-.5)*.26+(w2-.5)*.09;
  float n=.50*noiseAt(kk)+.29*noiseAt(kk*2.35+.17)+.21*noiseAt(kk*5.6+.41);
  float dd=dot(q,q);
  float body=1.-sqrt(dd)+(n-.5)*(1.75+.9*age);
  float alpha=smoothstep(.08,.66+.25*age,body)*(1.-smoothstep(.70,1.,sqrt(dd)))*smoothstep(0.,.05,age)*(1.-smoothstep(.34,1.,age));
  alpha*=mix(.92,.34,smoothstep(.10,.85,age))*mood.z;
  if(alpha<.004)discard;
  // 구 모양 법선과 해 쪽으로 옮겨 읽은 밀도 차이로 뭉게뭉게한 음영을 만든다.
  vec3 nn=normalize(vec3(q*.95,sqrt(max(.04,1.-dd))));
  vec2 toSun=mat2(cs,sn,-sn,cs)*lv.xy*.052;
  float thick=noiseAt(kk+toSun)*.6+noiseAt(kk*2.35+.17+toSun*2.3)*.4-(.6*noiseAt(kk)+.4*noiseAt(kk*2.35+.17));
  float direct=clamp(.44+.56*dot(nn,lv),0.,1.)*clamp(1.-3.6*thick,.10,1.75);
  // 그을음 정도는 덩어리마다 다르다: 어떤 곳은 새카맣고 어떤 곳은 갈색 연기가 섞인다
  float soot=(1.-smoothstep(.02,.50,age+.22*(r.z-.5)))*(.25+.75*mood.x);
  vec3 base=mix(vec3(.60,.59,.58),mix(vec3(.17,.155,.15),vec3(.30,.245,.20),r.y*r.y),soot);
  vec3 c=base*(.34+.92*direct)*mix(.42,1.,lit);
  float wet=clamp(mood.y*1.15,0.,1.)*smoothstep(.12,.62,r.y+.5*mood.y);
  c=mix(c,vec3(.80,.83,.86)*(.42+.72*direct)*mix(.42,1.,lit),wet*.9);
  // 불빛: 뿌리의 밑면과 갈라진 틈이 주황으로 물든다
  float near=1.-smoothstep(.0,.27,age), crack=1.-smoothstep(.30,.50,n);
  float under=near*near*(clamp(.62-.75*q.y,0.,1.3)*(.5+.9*n)+.95*crack);
  c+=vec3(1.05,.34,.07)*under*mood.w*(1.-.5*mood.y)*(.76+.24*sin(tm*9.+r.x*30.));
  gl_FragColor=vec4(c,alpha);
`);
// 불 주위의 번진 빛
fxPuffs(fireFX,1,11,plume,fireVS+`
  age=0.;p=vec3(.1,1.7,0.)*sizeFX;span=vec2(10.5+2.2*length(seatFX),9.5)*sizeFX;
`+faceCam,`
  float g=max(0.,1.-length(q));
  gl_FragColor=vec4(1.,.36,.06,mood.x*(.30+.05*sin(tm*13.)+.04*sin(tm*21.7))*g*g*g);
`,true);
// 불꽃: 두 겹의 소용돌이로 결을 비틀고, 위로 갈수록 갈라져 끊어지며 검붉게 식는다.
var flameFS=`
  float y=q.y*.5+.5,x=q.x;
  float seedX=r.w*5.3+r.y*2.1,rush=tm*(.40+.16*r.z);
  float slow=noiseAt(vec2(x*.09+seedX,y*.17-rush*.42));
  float curl=noiseAt(vec2(x*.23+seedX+.4,y*.31-rush)+slow*.12);
  x+=(slow-.5)*(.30+2.5*y)+(curl-.5)*(.18+1.25*y);
  float fine=noiseAt(vec2(x*.44+seedX,y*.58-rush*1.75)+curl*.16);
  float lick=1.-abs(2.*noiseAt(vec2(x*.30+seedX+.7,y*.26-rush*1.2)+fine*.05)-1.);
  float wide=mix(.66,.13,pow(y,.80))*(.66+.74*slow);
  float core=1.-abs(x)/wide;
  float heat=core*.88+(fine-.5)*(1.05+1.5*y)+(lick-.62)*(.35+.75*y)-.40*y+.06;
  float alpha=smoothstep(.02,.34,heat)*smoothstep(0.,.20,y+.12*(slow-.5))*(1.-smoothstep(.70,1.,y))*(1.-smoothstep(.70,1.,abs(q.x)));
`;
var flameColor=`
  float k=clamp(heat*(1.12-.42*y),0.,1.15);
  vec3 c=mix(vec3(.40,.045,.008),vec3(.98,.30,.028),smoothstep(.04,.34,k));
  c=mix(c,vec3(1.,.62,.15),smoothstep(.34,.72,k));
  c=mix(c,vec3(1.,.93,.70),smoothstep(.74,1.12,k));
  glow=mix(.34,1.,smoothstep(.08,.9,k))*hot;
`;
// 꺼져 갈 때는 불꽃이 한꺼번에 흐려지지 않고 하나씩 사라진다
var alive='float live=smoothstep(0.,.16,burnFX*1.16-fract(r.x*7.31+r.y));';
var standing=`
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vec2 up=normalize((modelViewMatrix*vec4(airDir*airLoad*driftFX*.42+vec3(0.,1.,0.),0.)).xy+vec2(0.,.0001));
  eye.xy+=vec2(up.y,-up.x)*position.x*span.x+up*(position.y+.5)*span.y;
  gl_Position=projectionMatrix*eye;
}`;
// 바닥에 붙은 불꽃: 번진 방향으로 여러 자리에서 높낮이가 다르게 탄다
fxPuffs(fireFX,34,12,plume,fireVS+alive+`
  age=0.;
  float along=fract(r.x*13.7+r.w)*2.-1., beat=.80+.20*sin(tm*(3.1+2.6*r.z)+a*3.)+.10*sin(tm*8.3+a*5.);
  p=side*(.12+1.05*r.z);p.y=-.95+1.05*r.w*r.w-.25*r.z;
  p*=sizeFX;p+=seatFX*along;
  float tall=(2.3+4.6*r.y*r.y)*(1.05-.45*r.z)*(1.-.42*along*along);
  span=vec2(1.55+1.5*r.w,tall*beat)*sizeFX*live;
`+standing,flameFS+flameColor+`
  gl_FragColor=vec4(c,alpha*.66);
`);
// 떨어져 솟는 불꽃
fxPuffs(fireFX,30,13,plume,fireVS+alive+`
  age=fract(r.x+tm*(.55+.40*r.z));
  p=side*(.25+.8*r.w)*(1.-.4*age)+wind*(age*age*2.6);
  p.x+=w*.34*age;p.y=1.0+age*(3.6+3.6*r.z);
  p*=sizeFX;p+=seatFX*(fract(r.w*9.1)*2.-1.)*.8;span=vec2(.95+.9*r.w,1.5+1.5*r.z)*(1.-.55*age)*sizeFX*live;
`+standing,flameFS+`
  heat-=.42*age;alpha*=smoothstep(0.,.16,age)*(1.-smoothstep(.45,1.,age));
`+flameColor+`
  gl_FragColor=vec4(c,alpha*.74);
`);
// 불티: 올라가며 식는다
fxPuffs(fireFX,170,14,plume,fireVS+`
  age=fract(r.x+tm*(.16+.30*r.z));
  float curl=age*(7.+6.*r.w)+a;
  p=side*(.3+r.w*1.1)+vec3(sin(curl),.35*sin(curl*1.7),cos(curl*.8))*(.12+1.15*age)+wind*(age*age*7.5);
  p.y+=.4+age*(6.+11.*r.w);
  p*=sizeFX;p+=seatFX*(r.y*2.-1.);span=vec2(.050,.050+.105*(1.-age))*sizeFX*(.5+r.z)*step(fract(r.x*5.7+r.z),burnFX);
`+faceCam,`
  float cool=smoothstep(.1,.85,age+.2*r.w);
  float spark=(1.-smoothstep(.15,1.,length(q)))*(1.-smoothstep(.62,1.,age))*(.62+.38*sin(tm*(11.+17.*r.y)+r.x*40.));
  gl_FragColor=vec4(mix(vec3(1.,.83,.42),vec3(.92,.20,.03),cool),spark);glow=2.2*hot;
`,true);
// 물이 닿은 자리의 흰 수증기: 불길 옆에서 솟아 뭉게뭉게 퍼진다
fxPuffs(fireFX,30,15,plume,fireVS+`
  age=fract(r.x+tm*(.20+.13*r.z));
  p=side*(.35+1.5*age)*(.4+r.z)+wind*(age*age*4.2);p.y+=-.5+age*(4.6+4.2*r.w);
  p*=bulkFX*.45+.55;p+=seatFX*(r.y*1.4-.7);span=vec2(.9+3.9*age)*(.7+.6*r.w)*step(r.x,.15+steamFX);
`+faceCam,`
  float turn=r.w*6.283+tm*.12*(r.y-.5),cs=cos(turn),sn=sin(turn);
  vec2 k=mat2(cs,sn,-sn,cs)*q*.34+vec2(r.y*2.7,r.w*3.1-tm*.02);
  float n=.62*noiseAt(k)+.38*noiseAt(k*2.6+.3),d=length(q);
  float alpha=smoothstep(.02,.72,1.-d+(n-.5)*1.5)*(1.-smoothstep(.70,1.,d))*smoothstep(0.,.08,age)*(1.-smoothstep(.35,1.,age));
  vec3 nn=normalize(vec3(q,sqrt(max(.05,1.-d*d))));
  float sunny=clamp(.45+.55*dot(nn,lv),0.,1.)*(.72+.56*n);
  gl_FragColor=vec4(vec3(.90,.93,.96)*(.40+.72*sunny)*mix(.36,1.,lit),alpha*.62*steamFX);
`);
// 젖은 바닥: 물이 떨어져 고이며 번지고, 잔물결에 하늘이 비친다. 진압이 끝나도 한동안 남는다.
var wetGround={value:0},wetRoot;
(function(){
  var root=new THREE.Object3D();root.name='젖은 바닥';scene.add(root);root.position.set(4.35,.4,.62);wetRoot=root;
  var g=new THREE.PlaneGeometry(1,1);
  fxLayer(root,g,8,{wetFX:wetGround,sunFX:plume.sunFX},`
    uniform float wetFX;uniform vec3 sunFX;
    void main(){q=uv*2.-1.;r=vec4(0.);age=wetFX;lv=normalize(cameraPosition-(modelMatrix*vec4(q.x*3.9,0.,-q.y*3.1,1.)).xyz);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x*3.9,0.,-q.y*3.1,1.);}`,`
    float edge=length(q*vec2(1.,1.05))+.52*(noiseAt(q*.31+.2)-.5)+.20*(noiseAt(q*1.1)-.5);
    float wet=1.-smoothstep(age*.80-.06,age*.80+.05,edge),pool=1.-smoothstep(age*.52-.12,age*.52+.04,edge);
    if(wet<.01)discard;
    float ripple=noiseAt(q*1.7+vec2(tm*.05,-tm*.04))-.5;
    float fres=.05+.72*pow(1.-clamp(lv.y+ripple*.10,0.,1.),3.2);
    vec3 c=mix(vec3(.045,.050,.052),vec3(.60,.70,.80)*mix(.12,1.,lit),pool*fres);
    gl_FragColor=vec4(c,wet*mix(.42,.42+.5*fres,pool));
  `);
})();
