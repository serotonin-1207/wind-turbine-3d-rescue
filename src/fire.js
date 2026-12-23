// 화재: 햇빛과 불빛을 따로 받는 연기, 혀 모양 불꽃, 떨어져 나가는 불꽃, 불티. 그림 파일 없이 계산한다.
plume.sunFX={value:sun.position};
var fireVS=plumeVS.replace('void main(){','uniform vec3 sunFX;\nvoid main(){lv=normalize((viewMatrix*vec4(sunFX,0.)).xyz);');
// 연기: 솟으며 말려 올라간 뒤 바람에 눕는다. 뿌리 쪽은 검고 불빛을 받으며, 멀어질수록 옅은 회색이 된다.
fxPuffs(fireFX,96,10,plume,fireVS+`
  age=fract(r.x+tm*(.062+.022*r.w));
  float h=26.*(1.-pow(1.-age,1.35)), roll=age*9.+a;
  p=side*(.3+age*2.5)*r.z+wind*(h*(.12+.62*age)+age*age*3.);
  p+=vec3(sin(roll),.45*cos(roll*1.3),cos(roll))*(.12+1.25*age)*(.4+r.w);
  p.y+=1.7+h;
  p*=sizeFX;span=vec2(1.)*(1.5+age*7.6)*(.86+.5*r.w)*sizeFX;
`+faceCam,`
  float turn=r.w*6.283+tm*(.05+.09*r.z)*(r.y>.5?1.:-1.),cs=cos(turn),sn=sin(turn);
  vec2 k=mat2(cs,sn,-sn,cs)*q*.30+vec2(r.y*3.1,r.w*2.3-tm*.012);
  float w=noiseAt(k*.8+tm*.006);
  vec2 kk=k+(w-.5)*.22;
  float n=.56*noiseAt(kk)+.29*noiseAt(kk*2.35+.17)+.15*noiseAt(kk*5.3+.41);
  float dd=dot(q,q);
  float body=1.-sqrt(dd)+(n-.5)*1.75;
  float alpha=smoothstep(.10,.62,body)*(1.-smoothstep(.72,1.,sqrt(dd)))*smoothstep(0.,.045,age)*(1.-smoothstep(.42,1.,age));
  if(alpha<.004)discard;
  // 구 모양 법선과 해 쪽으로 옮겨 읽은 밀도 차이로 뭉게뭉게한 음영을 만든다.
  vec3 nn=normalize(vec3(q*.95,sqrt(max(.04,1.-dd))));
  vec2 toSun=mat2(cs,sn,-sn,cs)*lv.xy*.052;
  float thick=noiseAt(kk+toSun)*.6+noiseAt(kk*2.35+.17+toSun*2.3)*.4-(.6*noiseAt(kk)+.4*noiseAt(kk*2.35+.17));
  float direct=clamp(.42+.58*dot(nn,lv),0.,1.)*clamp(1.-3.4*thick,.12,1.7);
  float soot=1.-smoothstep(.05,.62,age);
  vec3 base=mix(vec3(.50,.50,.52),vec3(.215,.198,.19),soot);
  vec3 c=base*(.36+.86*direct)*mix(.42,1.,lit);
  // 물이 닿으면 검은 연기에 흰 수증기가 섞인다
  float wet=steamFX*smoothstep(.25,.75,r.y+.35*steamFX);
  c=mix(c,vec3(.80,.83,.86)*(.42+.72*direct)*mix(.42,1.,lit),wet*.86);
  float under=(1.-.8*steamFX)*(1.-smoothstep(.0,.20,age))*clamp(.72-.6*q.y,0.,1.3)*(.55+.9*n);
  c+=vec3(1.05,.36,.075)*under*(.78+.22*sin(tm*9.+r.x*30.));
  gl_FragColor=vec4(c,alpha*mix(.93,.62,smoothstep(.2,.9,age)));
`);
// 불 주위의 번진 빛
fxPuffs(fireFX,1,11,plume,fireVS+`
  age=0.;p=vec3(.1,1.9,0.)*sizeFX;span=vec2(9.,10.)*sizeFX;
`+faceCam,`
  float g=max(0.,1.-length(q));
  gl_FragColor=vec4(1.,.36,.06,(.30+.05*sin(tm*13.)+.04*sin(tm*21.7))*g*g*g);
`,true);
var flameFS=`
  float y=q.y*.5+.5,x=q.x;
  float seedX=r.w*5.3+r.y*2.1;
  float slow=noiseAt(vec2(x*.10+seedX,y*.20-tm*.21));
  float n=.62*noiseAt(vec2(x*.21+seedX,y*.36-tm*.47)+slow*.10)+.38*noiseAt(vec2(x*.52+seedX,y*.74-tm*.86));
  x+=(slow-.5)*(.25+2.3*y)+(n-.5)*.75*y;
  float wide=mix(.60,.10,pow(y,.72))*(.72+.62*slow);
  float core=1.-abs(x)/wide;
  float heat=core*.95+(n-.5)*(1.0+1.3*y)-.42*y+.10;
  float alpha=smoothstep(.02,.30,heat)*smoothstep(0.,.24,y+.10*(slow-.5))*(1.-smoothstep(.74,1.,y))*(1.-smoothstep(.72,1.,abs(q.x)));
`;
var flameColor=`
  float k=clamp(heat,0.,1.15);
  vec3 c=mix(vec3(.62,.085,.012),vec3(1.,.40,.045),smoothstep(.06,.42,k));
  c=mix(c,vec3(1.,.74,.26),smoothstep(.40,.80,k));
  c=mix(c,vec3(1.,.95,.76),smoothstep(.80,1.15,k));
  glow=mix(.42,.98,smoothstep(.1,.95,k))*hot;
`;
var standing=`
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vec2 up=normalize((modelViewMatrix*vec4(airDir*airLoad*driftFX*.24+vec3(0.,1.,0.),0.)).xy+vec2(0.,.0001));
  eye.xy+=vec2(up.y,-up.x)*position.x*span.x+up*(position.y+.5)*span.y;
  gl_Position=projectionMatrix*eye;
}`;
// 바닥에 붙은 불꽃
fxPuffs(fireFX,20,12,plume,fireVS+`
  age=0.;
  p=side*(.15+1.12*r.z);p.y=-.95+1.15*r.w*r.w-.25*r.z;
  p*=sizeFX;span=vec2(2.5+1.3*r.w,(4.1+3.4*r.y)*(1.08-.42*r.z))*sizeFX*(1.+.06*sin(tm*7.+a*3.));
`+standing,flameFS+flameColor+`
  gl_FragColor=vec4(c,alpha*.72);
`);
// 떨어져 솟는 불꽃
fxPuffs(fireFX,18,13,plume,fireVS+`
  age=fract(r.x+tm*(.55+.35*r.z));
  p=side*(.25+.7*r.w)*(1.-.4*age)+wind*(age*age*1.7);
  p.x+=w*.28*age;p.y=1.5+age*(4.3+3.1*r.z);
  p*=sizeFX;span=vec2(1.25+.8*r.w,2.2+1.5*r.z)*(1.-.52*age)*sizeFX;
`+standing,flameFS+`
  heat-=.34*age;alpha*=smoothstep(0.,.16,age)*(1.-smoothstep(.5,1.,age));
`+flameColor+`
  gl_FragColor=vec4(c,alpha*.78);
`);
// 불티: 올라가며 식는다
fxPuffs(fireFX,170,14,plume,fireVS+`
  age=fract(r.x+tm*(.16+.30*r.z));
  float curl=age*(7.+6.*r.w)+a;
  p=side*(.3+r.w*1.1)+vec3(sin(curl),.35*sin(curl*1.7),cos(curl*.8))*(.12+1.15*age)+wind*(age*age*7.5);
  p.y+=.4+age*(6.+11.*r.w);
  p*=sizeFX;span=vec2(.050,.050+.105*(1.-age))*sizeFX*(.5+r.z);
`+faceCam,`
  float cool=smoothstep(.1,.85,age+.2*r.w);
  float spark=(1.-smoothstep(.15,1.,length(q)))*(1.-smoothstep(.62,1.,age))*(.62+.38*sin(tm*(11.+17.*r.y)+r.x*40.));
  gl_FragColor=vec4(mix(vec3(1.,.83,.42),vec3(.92,.20,.03),cool),spark);glow=2.2*hot;
`,true);
// 물이 닿은 자리의 흰 수증기: 불길 옆에서 솟아 뭉게뭉게 퍼진다
fxPuffs(fireFX,30,15,plume,fireVS+`
  age=fract(r.x+tm*(.20+.13*r.z));
  p=side*(.35+1.5*age)*(.4+r.z)+wind*(age*age*4.2);p.y+=-.5+age*(4.6+4.2*r.w);
  p*=sizeFX*.45+.55;span=vec2(.9+3.9*age)*(.7+.6*r.w)*step(r.x,.15+steamFX);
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
