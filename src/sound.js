/* ================= 소리 =================
   녹음 파일 없이 계산으로 만든다. 켜기 전에는 아무것도 만들지 않는다.
   soundLab: 소리 재료를 만드는 곳. 화면이 멈추지 않게 별도 스레드(Worker)에서 돈다.
   sound   : 매 장면 훈련장의 상태를 읽기만 하고, 거리·방향·실내 울림에 맞춰 들려준다.
   크기와 음색은 교육용 연출이며 실제 소음 측정값이 아니다. */
function soundLab(S,send){
  var TAU=Math.PI*2,seed=11;
  function rnd(){seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  function between(a,b){return a+(b-a)*rnd();}
  function len(sec){return Math.round(sec*S);}
  function white(n){var a=new Float32Array(n);for(var i=0;i<n;i++)a[i]=rnd()*2-1;return a;}
  // 2차 필터 (RBJ)
  function filt(type,f,q,gain){
    f=Math.min(f,S*.45);
    var w=TAU*f/S,c=Math.cos(w),al=Math.sin(w)/(2*q),b0,b1,b2,a0=1+al,a1=-2*c,a2=1-al,A;
    if(type==='lp'){b1=1-c;b0=b2=b1/2;}
    else if(type==='hp'){b1=-1-c;b0=b2=(1+c)/2;}
    else if(type==='bp'){b0=al;b1=0;b2=-al;}
    else{A=Math.pow(10,gain/40);b0=1+al*A;b1=-2*c;b2=1-al*A;a0=1+al/A;a2=1-al/A;}
    b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;
    var x1=0,x2=0,y1=0,y2=0;
    return function(x){var y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y;};
  }
  // 흰 소음을 분홍 소음으로 (Paul Kellet)
  function pinker(){
    var a=0,b=0,c=0,d=0,e=0,f=0,g=0;
    return function(w){a=.99886*a+w*.0555179;b=.99332*b+w*.0750759;c=.969*c+w*.153852;d=.8665*d+w*.3104856;e=.55*e+w*.5329522;f=-.7616*f-w*.016898;var o=a+b+c+d+e+f+g+w*.5362;g=w*.115926;return o*.11;};
  }
  // 고리처럼 이어지는 필터: 한 바퀴 먼저 돌려 끝과 처음의 상태를 맞춘다. 이음매가 들리지 않는다.
  function ringRun(a,chain){
    var n=a.length,out=new Float32Array(n),i,j,v,m=chain.length;
    for(i=Math.max(0,n-S*2);i<n;i++){v=a[i];for(j=0;j<m;j++)v=chain[j](v);}
    for(i=0;i<n;i++){v=a[i];for(j=0;j<m;j++)v=chain[j](v);out[i]=v;}
    return out;
  }
  function noise(sec,chain){return ringRun(white(len(sec)),chain);}
  function pink(sec,chain){return ringRun(white(len(sec)),[pinker()].concat(chain));}
  // 끝과 처음이 이어지는 느린 흔들림
  function drift(n,rate,lo,hi){
    var k=Math.max(3,Math.round(n/S*rate)),p=[],a=new Float32Array(n),i,x,j,u;
    for(i=0;i<k;i++)p.push(between(lo,hi));
    for(i=0;i<n;i++){x=i/n*k;j=x|0;u=x-j;u=u*u*(3-2*u);a[i]=p[j]+(p[(j+1)%k]-p[j])*u;}
    return a;
  }
  function mix(n,rows){
    var a=new Float32Array(n),i;
    rows.forEach(function(r){var s=r[0],g=r[1],m=r[2];if(m)for(i=0;i<n;i++)a[i]+=s[i]*g*m[i];else for(i=0;i<n;i++)a[i]+=s[i]*g;});
    return a;
  }
  // 줄어드는 울림 하나. 끝을 넘으면 처음으로 돌아 이어진다.
  function ping(a,at,f,decay,amp,bend){
    var n=a.length,m=Math.min(n,Math.ceil(decay*S*7)),ph=rnd()*.6,k=Math.exp(-1/(decay*S)),e=amp,w=TAU*f/S,b=bend?Math.pow(bend,1/m):1,p=Math.round(at)%n,rise=Math.max(4,Math.min(24,m*.05));
    for(var i=0;i<m;i++){a[p]+=Math.sin(ph)*e*(i<rise?i/rise:1);ph+=w;w*=b;e*=k;if(++p===n)p=0;}
  }
  function puff(a,at,decay,amp,f){
    var n=a.length,m=Math.min(n,Math.ceil(decay*S*6)),k=Math.exp(-1/(decay*S)),e=amp,p=Math.round(at)%n,c=f?filt('lp',f,.6):null;
    for(var i=0;i<m;i++){var v=(rnd()*2-1)*e;a[p]+=c?c(v):v;e*=k;if(++p===n)p=0;}
  }
  function level(a,rms,peak){
    var s=0,i,n=a.length,g,top=0;
    for(i=0;i<n;i++)s+=a[i]*a[i];
    g=rms/Math.sqrt(s/n||1);
    // 큰 순간만 부드럽게 누른다
    for(i=0;i<n;i++){var v=a[i]*g/(peak||.9);a[i]=(Math.abs(v)<.6?v:Math.sign(v)*(.6+.4*Math.tanh((Math.abs(v)-.6)/.4)))*(peak||.9);top=Math.max(top,Math.abs(a[i]));}
    return a;
  }
  function crest(a,peak){var t=0,i;for(i=0;i<a.length;i++)t=Math.max(t,Math.abs(a[i]));for(i=0;i<a.length;i++)a[i]*=peak/(t||1);return a;}
  function run(a,chain){for(var i=0;i<a.length;i++){var v=a[i];for(var j=0;j<chain.length;j++)v=chain[j](v);a[i]=v;}return a;}
  // 끝이 딱 끊기지 않게
  function tail(a){var m=Math.min(a.length,len(.03));for(var i=0;i<m;i++)a[a.length-1-i]*=i/m;return a;}
  function shot(sec,fn,peak){var a=new Float32Array(len(sec));fn(a);return tail(crest(a,peak||.9));}
  // 배음을 고리 길이에 맞춰 더한다: [주파수, 크기]
  function tones(sec,list,wobble){
    var n=len(sec),a=new Float32Array(n);
    list.forEach(function(t){
      var f=Math.round(t[0]*sec)/sec,ph=rnd()*TAU,am=wobble?drift(n,wobble,.72,1.12):null,w=TAU*f/S;
      for(var i=0;i<n;i++)a[i]+=Math.sin(ph+w*i)*t[1]*(am?am[i]:1);
    });
    return a;
  }
  // 6기통 디젤: 폭발 한 번마다 낮은 압력파와 짧은 두드림
  function diesel(sec,perSec){
    var n=len(sec),a=new Float32Array(n),k=new Float32Array(n),count=Math.round(sec*perSec/6)*6,cyl=[1,.86,.95,.9,1.06,.84],i,at,g;
    for(i=0;i<count;i++){
      g=cyl[i%6]*between(.9,1.1);at=(i+between(-.022,.022)+1)/count*n;
      ping(a,at,54,.020,g);ping(a,at,97,.013,g*.62);ping(a,at,171,.008,g*.36);
      puff(k,at+S*.0014,.0026,g*between(.6,1));
    }
    k=ringRun(k,[filt('pk',930,2,9),filt('pk',1720,3,8),filt('pk',2850,4,5),filt('hp',420,.7),filt('lp',4600,.6)]);
    var air=pink(sec,[filt('bp',640,.5)]);
    return level(ringRun(mix(n,[[a,1],[k,.62],[air,.55]]),[filt('hp',34,.7),filt('pk',118,1.1,3)]),.15);
  }
  function metal(a,at,amp,scale,modes,decay){
    for(var i=0;i<modes.length;i++)ping(a,at,modes[i]*scale*between(.985,1.015),decay*between(.7,1.2)/(1+i*.32),amp*between(.55,1)/(1+i*.24));
  }
  var PLATE=[186,309,472,655,911,1240,1730,2380,3170];

  var make={
    /* --- 넓게 깔리는 소리 (좌우 따로) --- */
    wind:function(){return [0,1].map(function(){
      var T=16,n=len(T),gust=drift(n,.34,.35,1),slow=drift(n,.7,.3,1);
      return level(mix(n,[[pink(T,[filt('lp',210,.6),filt('hp',38,.7)]),1.5,gust],[pink(T,[filt('bp',330,.7)]),1.25,slow],[pink(T,[filt('bp',760,.8)]),.62,drift(n,1.1,.05,1)]]),.13);});},
    air:function(){return [0,1].map(function(){
      var T=9,n=len(T);
      return level(mix(n,[[pink(T,[filt('bp',520,.5)]),1,drift(n,3,.5,1)],[pink(T,[filt('bp',1500,.6)]),.7,drift(n,5,.3,1)],[pink(T,[filt('lp',130,.7)]),1.3,drift(n,9,.4,1)]]),.13);});},
    leaves:function(){return [0,1].map(function(){
      var T=13,n=len(T),a=new Float32Array(n),g=drift(n,.6,.08,1),i,at;
      for(i=0;i<5200;i++){at=rnd()*n;puff(a,at,between(.004,.022),Math.pow(g[at|0],1.6)*between(.1,1));}
      return level(ringRun(a,[filt('hp',1500,.6),filt('pk',3900,.8,5),filt('lp',8200,.6)]),.085);});},
    crickets:function(){return [0,1].map(function(){
      var T=6,n=len(T),a=new Float32Array(n),c,j,k;
      for(c=0;c<5;c++){
        var f=between(4050,4850),per=Math.round(between(13,20)),g=between(.25,1),o=rnd();
        for(j=0;j<per;j++){if(rnd()<.12)continue;for(k=0;k<3;k++){
          var at=((j+o)/per*T+k*.031)*S,m=len(.019);
          for(var i=0;i<m;i++)a[(Math.round(at)+i)%n]+=Math.sin(TAU*f*i/S)*Math.pow(Math.sin(Math.PI*i/m),1.4)*g;}}
      }
      return level(a,.05);});},

    /* --- 불 --- */
    roar:function(){
      var T=11,n=len(T);
      return level(mix(n,[[pink(T,[filt('lp',190,.7),filt('hp',32,.7)]),2.1,drift(n,11,.45,1)],[pink(T,[filt('bp',430,.5)]),1.1,drift(n,8,.2,1)],[pink(T,[filt('bp',1350,.5)]),.80,drift(n,13,.05,1)],[noise(T,[filt('hp',2400,.6),filt('lp',9000,.6)]),.09,drift(n,16,.05,1)]]),.17);},
    crackle:function(){
      var T=13,n=len(T),a=new Float32Array(n),b=new Float32Array(n),dense=drift(n,1.6,.1,1),i,at,g;
      for(i=0;i<640;i++){
        at=rnd()*n;if(rnd()>dense[at|0])continue;
        g=Math.min(1,.06*Math.pow(1-rnd(),-.95));
        puff(a,at,between(.0003,.0018),g);ping(a,at,between(1300,6200),between(.0006,.0032),g*.8);
        if(g>.38){ping(b,at,between(240,760),between(.006,.014),g*.9);puff(b,at,.007,g*.5,2600);for(var k=0;k<5;k++)puff(a,at+rnd()*S*.05,.0006,g*.3*rnd());}
      }
      return level(mix(n,[[ringRun(a,[filt('hp',700,.6),filt('pk',3200,.8,4)]),1],[b,.6]]),.060,.95);},

    /* --- 물 --- */
    jet:function(){
      var T=8,n=len(T);
      return level(mix(n,[[noise(T,[filt('hp',620,.6),filt('pk',2300,.7,5),filt('lp',8800,.6)]),.85,drift(n,46,.72,1)],[pink(T,[filt('bp',310,.6)]),.8,drift(n,17,.5,1)]]),.14);},
    splash:function(){
      var T=9,n=len(T),a=new Float32Array(n),i,g;
      for(i=0;i<5200;i++){g=Math.min(1,.12*Math.pow(1-rnd(),-.6));ping(a,rnd()*n,between(420,3400),between(.002,.009),g,between(1.02,1.5));}
      return level(mix(n,[[level(a,.1),.85],[level(pink(T,[filt('bp',980,.4)]),.1),1,drift(n,21,.55,1)],[level(noise(T,[filt('hp',2200,.6),filt('lp',9500,.6)]),.1),.55,drift(n,33,.5,1)],[level(pink(T,[filt('lp',170,.7)]),.1),.35,drift(n,9,.3,1)]]),.14);},
    steam:function(){
      var T=7,n=len(T),a=new Float32Array(n),i;
      for(i=0;i<900;i++)puff(a,rnd()*n,between(.002,.03),between(.1,.9));
      return level(mix(n,[[noise(T,[filt('hp',2900,.6),filt('lp',9800,.6)]),.7,drift(n,24,.35,1)],[ringRun(a,[filt('hp',2100,.7),filt('lp',8600,.7)]),.5]]),.11);},

    /* --- 발전기 --- */
    swish:function(){var T=7,n=len(T);return level(mix(n,[[pink(T,[filt('hp',130,.6),filt('lp',3600,.5)]),1,drift(n,9,.78,1)]]),.16);},
    gear:function(){
      var T=8,n=len(T),h=17.875,list=[[h,.35],[31,.5],[62,.42],[112,.62],[224,.36],[336,.18],[447,.46],[894,.24],[1341,.10],[1788,.06]];
      [447,894].forEach(function(f){[-2,-1,1,2].forEach(function(k){list.push([f+k*h,(f===447?.16:.08)/Math.abs(k)]);});});
      return level(mix(n,[[level(tones(T,list,1.4),.12),1],[level(pink(T,[filt('bp',560,.4)]),.1),.5,drift(n,8,.75,1)],[level(pink(T,[filt('lp',120,.7)]),.1),.6]]),.14);},
    fan:function(){
      var T=6,n=len(T);
      return level(mix(n,[[level(pink(T,[filt('bp',420,.5),filt('lp',2600,.6)]),.1),1],[level(tones(T,[[118,.6],[236,.4],[354,.22],[472,.12]],1),.1),.34]]),.12);},
    // 국내 전력망은 60 Hz라서 변압기는 120 Hz와 그 배음으로 운다
    hum:function(){return level(tones(5,[[120,1],[240,.52],[360,.34],[480,.40],[600,.13],[720,.19],[840,.06],[960,.08],[1200,.04]],.6),.12);},

    /* --- 차량과 장비 --- */
    engine:function(){return diesel(6,33);},
    pump:function(){
      var T=5,n=len(T);
      return level(mix(n,[[level(tones(T,[[388,1],[776,.5],[1164,.32],[1552,.14],[97,.5]],3),.1),.7],[level(pink(T,[filt('bp',820,.6)]),.1),.8,drift(n,14,.7,1)]]),.12);},
    hydraulic:function(){
      var T=5,n=len(T);
      return level(mix(n,[[level(tones(T,[[262,1],[524,.62],[786,.34],[1048,.24],[1572,.1],[87,.4]],4),.1),.85],[level(noise(T,[filt('bp',1900,.7)]),.1),.45,drift(n,12,.6,1)]]),.12);},
    winch:function(){
      var T=4,n=len(T),am=new Float32Array(n);
      for(var i=0;i<n;i++)am[i]=.8+.2*Math.sin(TAU*12*i/n*T);
      return level(mix(n,[[level(tones(T,[[100,.7],[200,.5],[312,.9],[624,.48],[936,.26],[1248,.1]],3),.1),1,am],[level(pink(T,[filt('bp',1300,.6)]),.1),.4]]),.12);},
    drone:function(){
      var T=5,n=len(T),a=new Float32Array(n);
      [166,171.4,178.2,184.6].forEach(function(f0){
        var f=Math.round(f0*T)/T,sway=drift(n,3,-1.6,1.6),am=drift(n,5,.7,1),w=TAU*f/S;
        for(var h=1;h<=15;h++){var g=1/Math.pow(h,h<4?.55:1.05)*(h%2?1:.8),p=rnd()*TAU;if(f*h>S*.4)break;for(var i=0;i<n;i++)a[i]+=Math.sin(p+w*h*i+sway[i]*h*.35)*g*am[i];}
      });
      return level(mix(n,[[level(a,.1),1],[level(noise(T,[filt('bp',2700,.5)]),.1),.42,drift(n,30,.7,1)]]),.13);},
    siren:function(){
      var T=9,n=len(T),f=new Float32Array(n),i,sum=0,a=new Float32Array(n),ph=0;
      for(i=0;i<n;i++){var u=(i/n*2)%1,x=u<.42?Math.sin(Math.PI/2*u/.42):Math.cos(Math.PI/2*(u-.42)/.58);f[i]=610+790*Math.pow(x,1.1);sum+=f[i]/S;}
      var fix=Math.round(sum)/sum;
      for(i=0;i<n;i++){ph+=TAU*f[i]*fix/S;a[i]=Math.tanh(1.7*(Math.sin(ph)+.42*Math.sin(2*ph+.4)+.3*Math.sin(3*ph)+.12*Math.sin(5*ph)));}
      return level(ringRun(a,[filt('hp',520,.8),filt('pk',1250,1.1,5),filt('lp',4300,.7)]),.15);},

    /* --- 몸과 장비 --- */
    rope:function(){
      var T=4,n=len(T);
      return level(mix(n,[[pink(T,[filt('bp',1150,.7)]),1,drift(n,34,.25,1)],[pink(T,[filt('bp',3100,.9)]),.5,drift(n,21,.2,1)]]),.12);},
    cloth:function(){
      var T=6,n=len(T),flap=drift(n,19,0,1),i;for(i=0;i<n;i++)flap[i]*=flap[i];
      return level(mix(n,[[pink(T,[filt('bp',620,.5)]),1.2,flap],[pink(T,[filt('bp',2300,.6)]),.6,flap]]),.11);},

    /* --- 건설 현장 --- */
    grind:function(){
      var T=5,n=len(T),a=new Float32Array(n),am=new Float32Array(n),i;
      for(i=0;i<n;i++)am[i]=.55+.45*Math.pow(.5+.5*Math.sin(TAU*7*i/n*T),1.5);
      for(i=0;i<420;i++)ping(a,rnd()*n,between(700,3100),between(.002,.009),between(.1,1));
      return level(mix(n,[[level(a,.1),.7,am],[level(pink(T,[filt('bp',760,.5)]),.1),1,am],[level(tones(T,[[88,1],[176,.5],[264,.4]],5),.1),.5]]),.13);},
    rubble:function(){
      var T=8,n=len(T),a=new Float32Array(n),i,g;
      for(i=0;i<2600;i++){g=Math.min(1,.1*Math.pow(1-rnd(),-.65));ping(a,rnd()*n,between(260,2600),between(.002,.008),g);puff(a,rnd()*n,between(.001,.006),g*.8);}
      return level(mix(n,[[level(ringRun(a,[filt('lp',4200,.6)]),.1),1],[level(pink(T,[filt('lp',260,.6)]),.1),.5,drift(n,7,.2,1)]]),.13);},
    vibra:function(){return level(mix(len(4),[[level(tones(4,[[31,1],[62,.7],[93,.32],[186,.3],[372,.12]],2),.1),1],[level(pink(4,[filt('bp',900,.5)]),.1),.3]]),.13);},
    wrench:function(){
      var T=5,n=len(T),a=new Float32Array(n),k,b;
      [[.1,1.25],[2.2,1.0],[3.9,.7]].forEach(function(r){for(k=0;k<r[1]*19;k++){b=(r[0]+(k+between(-.06,.06))/19)*S;metal(a,b,between(.7,1),2.1,[309,655,1240,1730,2380],.012);puff(a,b,.002,.7);}});
      return level(a,.10,.9);},
    beeper:function(){
      var T=2,n=len(T),a=new Float32Array(n);
      for(var i=0;i<n/2;i++)a[i]=Math.tanh(2*Math.sin(TAU*1180*i/S))*Math.min(1,i/200,(n/2-i)/200);
      return level(a,.08);},

    /* --- 한 번 나는 소리 --- */
    stepGrit:function(v){return shot(.34,function(a){
      ping(a,S*.004,between(68,86),.020,.9);puff(a,S*.003,.010,.55,900);
      var c=new Float32Array(a.length);for(var i=0;i<46;i++){var at=S*(.004+Math.pow(rnd(),1.4)*.13);puff(c,at,between(.0006,.004),between(.1,.7));}
      run(c,[filt('hp',900,.7),filt('pk',2700,.9,4),filt('lp',7200,.7)]);for(i=0;i<a.length;i++)a[i]+=c[i]*.55;
    },.8);},
    stepMetal:function(v){return shot(.7,function(a){
      metal(a,S*.003,.8,between(.82,1.1),PLATE,.075);ping(a,S*.002,between(74,92),.030,1);puff(a,S*.002,.0045,.6,3200);
      metal(a,S*between(.055,.085),.28,between(.9,1.15),PLATE,.05);
    },.8);},
    stepRoof:function(v){return shot(.36,function(a){
      ping(a,S*.003,between(108,126),.036,1);ping(a,S*.003,between(196,232),.024,.55);ping(a,S*.004,between(340,400),.013,.28);puff(a,S*.003,.006,.4,1500);
    },.75);},
    rung:function(v){return shot(.6,function(a){
      metal(a,S*.003,.7,between(1.5,1.9),[309,472,911,1240,2380],.07);ping(a,S*.002,between(130,160),.016,.7);puff(a,S*.002,.003,.5,4200);
    },.7);},
    latch:function(){return shot(.8,function(a){
      metal(a,S*.004,.7,2.3,PLATE,.022);metal(a,S*.085,.9,1.4,PLATE,.045);puff(a,S*.085,.004,.6,3600);
      var n=len(.5),f=between(300,340);for(var i=0;i<n;i++)a[i+len(.18)]+=.10*Math.sin(TAU*f*i/S+2.4*Math.sin(TAU*7*i/S))*Math.sin(Math.PI*i/n)*(.5+.5*rnd());
    },.7);},
    slam:function(){return shot(1.7,function(a){
      ping(a,S*.004,58,.12,1);ping(a,S*.004,91,.085,.8);metal(a,S*.005,.75,.62,PLATE,.19);puff(a,S*.004,.012,.8,1500);metal(a,S*.075,.35,1.9,PLATE,.03);
    },.95);},
    hatch:function(){return shot(1.0,function(a){
      metal(a,S*.004,.7,.95,PLATE,.10);ping(a,S*.004,112,.05,.9);puff(a,S*.004,.007,.6,2400);metal(a,S*.12,.25,2.0,PLATE,.03);
    },.85);},
    // 차단기: 스프링이 풀리고 접점이 때리는 두 번의 충격
    breaker:function(){return shot(1.6,function(a){
      metal(a,S*.004,.55,2.2,PLATE,.02);
      [[.030,1],[.058,.72]].forEach(function(r){ping(a,S*r[0],64,.075,r[1]*1.3);ping(a,S*r[0],118,.05,r[1]);puff(a,S*r[0],.008,r[1],2600);metal(a,S*r[0],r[1]*.62,.8,PLATE,.11);});
      for(var i=0;i<9;i++)metal(a,S*(.11+i*.021),.13*Math.exp(-i*.32),3.1,[309,472,655],.03);
    },.98);},
    button:function(){return shot(.16,function(a){puff(a,S*.002,.0014,.7,5200);ping(a,S*.002,1450,.005,.6);ping(a,S*.062,1050,.004,.35);puff(a,S*.062,.001,.3);},.55);},
    lever:function(){return shot(1.1,function(a){
      for(var i=0;i<8;i++)metal(a,S*(.02+i*.062),.22+.05*i,2.6,[309,655,1240],.009);
      ping(a,S*.56,86,.05,1);metal(a,S*.56,.9,1.05,PLATE,.09);puff(a,S*.56,.006,.7,2800);
    },.9);},
    lock:function(){return shot(.7,function(a){
      metal(a,S*.004,.35,3.4,[472,911,1240],.012);metal(a,S*.15,1,3.0,[309,655,911,1730],.02);puff(a,S*.15,.0016,.7);
      for(var i=0;i<5;i++)metal(a,S*between(.22,.5),between(.06,.2),4.2,[472,655,911,1240],.02);
    },.65);},
    clamp:function(){return shot(.8,function(a){metal(a,S*.004,.9,1.7,PLATE,.05);puff(a,S*.004,.003,.6);metal(a,S*.09,.4,1.8,PLATE,.03);},.7);},
    radio:function(){return shot(.42,function(a){
      var c=white(a.length);run(c,[filt('bp',1500,.9),filt('hp',500,.7)]);
      for(var i=0;i<a.length;i++){var t=i/S;a[i]=(t<.05?.5*Math.sin(TAU*1050*t):0)+c[i]*(t>.05&&t<.30?1.1*(t<.07?(t-.05)/.02:1):0)*(.7+.3*rnd());}
    },.35);},
    canopy:function(){return shot(1.3,function(a){
      puff(a,S*.01,.10,.7,420);ping(a,S*.05,46,.10,1.3);
      var c=white(a.length);run(c,[filt('bp',1100,.5)]);for(var i=0;i<a.length;i++){var t=i/S;a[i]+=c[i]*1.4*Math.exp(-Math.pow((t-.13)/.10,2))+c[i]*.35*Math.exp(-t*4)*(.5+.5*Math.sin(TAU*17*t));}
    },.95);},
    land:function(){return shot(.7,function(a){
      ping(a,S*.004,52,.055,1.2);ping(a,S*.09,60,.04,.7);puff(a,S*.004,.022,.8,1000);puff(a,S*.09,.014,.5,1100);
      for(var i=0;i<60;i++)puff(a,S*(.01+rnd()*.28),between(.0008,.004),between(.03,.16));
    },.95);},
    clank:function(v){return shot(1.0,function(a){
      metal(a,S*.003,1,between(1.15,1.9),[309,472,911,1240,1730,2380],between(.05,.13));puff(a,S*.003,.0016,.5);if(v%2)metal(a,S*between(.07,.16),.45,between(1.2,2),[309,655,1240,1730],.06);
    },.75);},
    hammer:function(){return shot(.5,function(a){ping(a,S*.003,188,.02,1);ping(a,S*.003,430,.012,.7);puff(a,S*.003,.003,.9,3400);metal(a,S*.003,.35,1.6,PLATE,.035);},.85);},
    bird:function(v){return shot([1.1,.9,1.5,.8][v%4],function(a){
      var k=v%4,j,i,put=function(at,d,f0,f1,g,trem){var m=len(d),p=0;for(i=0;i<m;i++){var u=i/m,f=f0+(f1-f0)*u+(trem?trem*Math.sin(TAU*32*i/S):0);p+=TAU*f/S;var x=len(at)+i;if(x<a.length)a[x]+=(Math.sin(p)+.10*Math.sin(2*p))*g*Math.pow(Math.sin(Math.PI*u),.7);}};
      if(k===0)for(j=0;j<5;j++)put(.03+j*.17,.085,between(3300,3700),between(4500,5000),between(.6,1));
      if(k===1)for(j=0;j<3;j++){put(.02+j*.27,.13,4700,3500,.9);put(.02+j*.27+.14,.05,3300,3900,.5);}
      if(k===2){put(.03,.42,2700,2820,.8,60);put(.52,.22,3300,3000,.7);put(.80,.45,2550,2380,.75,45);}
      if(k===3)for(j=0;j<8;j++)put(.02+j*.085,.045,between(5000,5400),between(4100,4400),.4+.07*j);
    },.5);},

    /* --- 울림 --- */
    rvOpen:function(){return [0,1].map(function(c){
      var n=len(2.3),a=white(n),f=filt('lp',1500,.6),i;
      for(i=0;i<n;i++){var t=i/S;a[i]=f(a[i])*.16*Math.exp(-t*2.6)*Math.min(1,t/.05);}
      [[.17,.5],[.29,.36],[.46,.26],[.71,.15]].forEach(function(e){puff(a,S*(e[0]+c*.013),.016,e[1],1300);});
      return tail(a);});},
    rvTube:function(){return [0,1].map(function(c){
      var n=len(3.4),a=white(n),lo=filt('lp',2300,.6),hi=filt('hp',90,.7),i;
      for(i=0;i<n;i++){var t=i/S;a[i]=hi(lo(a[i]))*(Math.exp(-t*1.75)+.7*Math.exp(-t*9));}
      [84,131,197,263,341,468].forEach(function(f,k){ping(a,S*.004,f*(1+c*.004),.55/(1+k*.3),.16);});
      return tail(a);});},
    rvSmall:function(){return [0,1].map(function(c){
      var n=len(.62),a=white(n),lo=filt('lp',4200,.6),i;
      for(i=0;i<n;i++)a[i]=lo(a[i])*Math.exp(-i/S*10);
      [.007,.013,.021,.034].forEach(function(t,k){a[Math.round(S*(t+c*.0017))]+=1.6/(k+1);});
      return tail(a);});}
  };
  // 먼저 필요한 것부터 만들어 보낸다. 여러 모양이 필요한 소리는 번호를 붙인다.
  var many={stepGrit:6,stepMetal:6,stepRoof:4,rung:5,clank:6,hammer:3,bird:4};
  var order=['wind','rvOpen','roar','crackle','jet','splash','engine','swish'];
  Object.keys(make).forEach(function(k){if(order.indexOf(k)<0)order.push(k);});
  order=order.reduce(function(a,k){for(var i=0;i<(many[k]||1);i++)a.push([many[k]?k+i:k,k,i]);return a;},[]);
  function build(row){seed=row[0].split('').reduce(function(s,c){return Math.imul(s,31)+c.charCodeAt(0)|0;},7);var a=make[row[1]](row[2]);return Array.isArray(a)?a:[a];}
  return {order:order,build:build,many:many};
}

var sound=(function(){
  var AC=window.AudioContext||window.webkitAudioContext,ctx=null,on=false,wait=false,born=0;
  var VOL=[0,.42,.8,1.35],vol=2,bufs={},beds={},voices=0,was={},clock=0,last=0,touched={};
  var out,mixBus,bus={},rev={},ear=new THREE.Vector3(),look=new THREE.Vector3(),upv=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3(),earAt=new THREE.Vector3(1e6,0,0);
  try{vol=clamp(+localStorage.getItem('wind.soundLevel')||2,1,3);wait=localStorage.getItem('wind.sound')==='on';}catch(e){}

  // 눈에 띄게 바뀔 때만 예약한다
  function to(param,v,tc){
    if(!isFinite(v))return;
    var b=param.goal;if(b!==undefined&&Math.abs(b-v)<=Math.max(1e-4,Math.abs(v)*.004))return;
    param.goal=v;param.setTargetAtTime(v,ctx.currentTime,tc||.06);
  }
  function gainNode(v,dest){var g=ctx.createGain();g.gain.value=v;if(dest)g.connect(dest);return g;}
  function start(){
    ctx=new AC({latencyHint:'balanced'});
    // 아이폰: 다른 소리처럼 재생되도록 알린다
    try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
    out=gainNode(0,ctx.destination);
    var top=ctx.createDynamicsCompressor();top.threshold.value=-4;top.knee.value=2;top.ratio.value=18;top.attack.value=.002;top.release.value=.12;top.connect(out);
    var glue=ctx.createDynamicsCompressor();glue.threshold.value=-20;glue.knee.value=16;glue.ratio.value=2.6;glue.attack.value=.012;glue.release.value=.28;glue.connect(top);
    var clear=ctx.createBiquadFilter();clear.type='highshelf';clear.frequency.value=2600;clear.gain.value=4;clear.connect(glue);
    mixBus=gainNode(1,clear);
    // 밖·안·가까이(발소리, 조작음). 밖과 안은 벽을 사이에 두면 둔해진다.
    ['out','in','near'].forEach(function(k){
      var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=19000;f.Q.value=.4;
      var g=gainNode(1);f.connect(g);g.connect(mixBus);bus[k]={into:f,cut:f.frequency,gain:g.gain,node:g};
    });
    ['rvOpen','rvTube','rvSmall'].forEach(function(k){
      var c=ctx.createConvolver(),s=gainNode(0,c);c.connect(mixBus);rev[k]={conv:c,gain:s.gain};
      Object.keys(bus).forEach(function(b){bus[b].node.connect(s);});
    });
    born=performance.now();prepare();
  }
  function store(name,chans){
    var b=ctx.createBuffer(chans.length,chans[0].length,ctx.sampleRate);
    chans.forEach(function(a,i){b.copyToChannel(a,i);});
    bufs[name]=b;if(rev[name])rev[name].conv.buffer=b;
  }
  function prepare(){
    var worker=null,rate=ctx.sampleRate,lab=null;
    // Worker를 못 쓰는 환경에서는 한 장면에 하나씩 만든다
    function here(){lab=soundLab(rate);var left=lab.order.filter(function(r){return !bufs[r[0]];});(function next(){var r=left.shift();if(!r)return;store(r[0],lab.build(r));setTimeout(next,30);})();}
    try{
      var code='var lab=('+soundLab.toString()+')('+rate+');lab.order.forEach(function(r){var a=lab.build(r);postMessage([r[0],a],a.map(function(x){return x.buffer;}));});close();';
      var url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      worker=new Worker(url);
      worker.onmessage=function(e){store(e.data[0],e.data[1]);};
      worker.onerror=function(){worker.terminate();here();};
      setTimeout(function(){URL.revokeObjectURL(url);},4000);
    }catch(e){here();}
  }
  function setPos(node,v,now){
    if(node.positionX){
      if(now){node.positionX.goal=v.x;node.positionY.goal=v.y;node.positionZ.goal=v.z;node.positionX.value=v.x;node.positionY.value=v.y;node.positionZ.value=v.z;}
      else{to(node.positionX,v.x,.05);to(node.positionY,v.y,.05);to(node.positionZ,v.z,.05);}
    }else node.setPosition(v.x,v.y,v.z);
  }
  function space(o){
    var n=ctx.createPanner();n.panningModel=coarsePointer?'equalpower':'HRTF';n.distanceModel='inverse';
    n.refDistance=o.ref||8;n.rolloffFactor=o.roll||1;n.maxDistance=10000;setPos(n,o.pos,true);return n;
  }
  // 먼 소리는 높은 음부터 줄어든다
  function airCut(o){var d=o.pos?o.pos.distanceTo(ear):0;return Math.min(o.cut||19000,19000*Math.exp(-d/95)+900);}
  // 계속 나는 소리. 매번 불러 주지 않으면 스스로 잦아들고 멈춘다.
  function bed(id,name,gain,o){
    o=o||{};var b=beds[id],now=ctx.currentTime;
    if(gain<.0015){if(!b)return;gain=0;}
    touched[id]=1;
    if(!b){
      if(!bufs[name])return;
      b=beds[id]={src:ctx.createBufferSource(),gain:gainNode(0),lp:ctx.createBiquadFilter(),pan:o.pos?space(o):null,name:name};
      b.src.buffer=bufs[name];b.src.loop=true;b.src.connect(b.lp);b.lp.type='lowpass';b.lp.Q.value=.3;b.lp.frequency.value=airCut(o);b.lp.connect(b.gain);
      if(b.pan){b.gain.connect(b.pan);b.pan.connect(bus[o.bus||'out'].into);}else b.gain.connect(bus[o.bus||'out'].into);
      b.src.playbackRate.value=o.rate||1;b.src.start(0,Math.random()*b.src.buffer.duration);
    }
    to(b.gain.gain,gain,o.tc||.14);to(b.lp.frequency,airCut(o),.08);to(b.src.playbackRate,o.rate||1,o.glide||.25);
    if(b.pan)setPos(b.pan,o.pos);
    if(gain)b.quiet=0;else if(!b.quiet)b.quiet=now+Math.max(1.2,(o.tc||.14)*7);else if(now>b.quiet)drop(id);
  }
  function drop(id){var b=beds[id];delete beds[id];try{b.src.stop();}catch(e){}b.src.disconnect();b.lp.disconnect();b.gain.disconnect();if(b.pan)b.pan.disconnect();}
  function sweep(){
    var now=ctx.currentTime;
    Object.keys(beds).forEach(function(id){
      if(touched[id])return;var b=beds[id];
      if(!b.quiet){to(b.gain.gain,0,.22);b.quiet=now+1.7;}else if(now>b.quiet)drop(id);
    });
    touched={};
  }
  var log=[];
  var MANY={stepGrit:6,stepMetal:6,stepRoof:4,rung:5,clank:6,hammer:3,bird:4},prevPick={};
  function hit(name,gain,o){
    o=o||{};
    if(MANY[name]){var k;do{k=Math.random()*MANY[name]|0;}while(k===prevPick[name]);prevPick[name]=k;name+=k;}
    if(!bufs[name]||voices>26)return;
    var s=ctx.createBufferSource(),g=gainNode(gain),n=null,at=ctx.currentTime+(o.delay||0);
    s.buffer=bufs[name];s.playbackRate.value=(o.rate||1)*(1+(Math.random()-.5)*(o.vary===undefined?.06:o.vary));
    s.connect(g);
    if(o.pos){n=space(o);g.connect(n);n.connect(bus[o.bus||'near'].into);}else g.connect(bus[o.bus||'near'].into);
    log.push([name,clock]);if(log.length>60)log.shift();
    voices++;s.onended=function(){voices--;g.disconnect();if(n)n.disconnect();};s.start(at);
  }
  function at(o,x,y,z){return o.localToWorld(p.set(x||0,y||0,z||0)).clone();}
  // 값이 문턱을 넘는 순간만 참
  function edge(key,value){var b=was[key];was[key]=value;return b!==undefined&&b!==value;}

  var STEP={yard:['stepGrit',.42],base:['stepMetal',.34],landing:['stepMetal',.32],deck:['stepMetal',.30],roof:['stepRoof',.44]};
  // 물체가 움직인 거리를 재서 한 걸음마다 발소리를 낸다
  function strides(key,obj,name,gain,len,pair){
    var w=was[key]||(was[key]={at:obj.position.clone(),go:0});
    var d=Math.hypot(obj.position.x-w.at.x,obj.position.z-w.at.z);w.at.copy(obj.position);
    if(d>1.2)return;w.go+=d;
    if(w.go>len){w.go%=len;obj.getWorldPosition(q);var o={pos:q.clone(),ref:3,bus:'near'};hit(name,gain,o);if(pair)hit(name,gain*.8,{pos:o.pos,ref:3,bus:'near',delay:.05+.09*Math.random()});}
  }

  // 듣는 사람이 있는 곳: 0 밖, 1 타워 안, 2 나셀 안, 3 변전소 제어실
  function place(){
    if(incident&&incident.demo&&controlSet&&controlSet.room.visible)return 3;
    if(walk.active)return walk.drop||walk.mode==='yard'||walk.mode==='roof'?0:walk.mode==='deck'||walk.mode==='skyladder'||(walk.mode==='link'&&walk.y>TOWER_H)?2:1;
    var v=q.copy(camera.position);
    if(Math.hypot(v.x,v.z)<2.3-.0145*v.y&&v.y<TOWER_H)return 1;
    nacelle.worldToLocal(v);nacelle.localToWorld(p.set(0,0,0));
    var h=q.y+p.y;return h>TOWER_H&&h<TOWER_H+5.4&&Math.abs(v.x)<2.3&&Math.abs(v.z)<5.4?2:0;
  }
  var ROOM=[ // 바깥 크기·바깥 음역, 안쪽 크기·안쪽 음역, 울림 셋, 가까운 소리의 울림
    {o:1,oc:19000,i:.30,ic:620,open:.16,tube:0,small:0},
    {o:.20,oc:520,i:.55,ic:1500,open:0,tube:.34,small:.05},
    {o:.42,oc:1000,i:1,ic:19000,open:0,tube:.05,small:.30},
    {o:.13,oc:380,i:.2,ic:500,open:0,tube:0,small:.34}];
  function room(k,tc){
    var r=ROOM[k];to(bus.out.gain,r.o,tc);to(bus.out.cut,r.oc,tc);to(bus['in'].gain,r.i,tc);to(bus['in'].cut,r.ic,tc);
    to(rev.rvOpen.gain,r.open,tc);to(rev.rvTube.gain,r.tube,tc);to(rev.rvSmall.gain,r.small,tc);
  }
  function listen(cam,focus,lean){
    ear.copy(cam.position);if(focus)ear.lerp(focus,lean);
    cam.getWorldDirection(look);upv.set(0,1,0).applyQuaternion(cam.quaternion);
    var l=ctx.listener,jump=ear.distanceTo(earAt)>7;earAt.copy(ear);
    if(l.positionX){
      var put=function(a,v){if(jump){a.goal=v;a.setValueAtTime(v,ctx.currentTime);}else to(a,v,.05);};
      if(jump)['positionX','positionY','positionZ','forwardX','forwardY','forwardZ','upX','upY','upZ'].forEach(function(k){l[k].cancelScheduledValues(ctx.currentTime);});
      put(l.positionX,ear.x);put(l.positionY,ear.y);put(l.positionZ,ear.z);
      put(l.forwardX,look.x);put(l.forwardY,look.y);put(l.forwardZ,look.z);put(l.upX,upv.x);put(l.upY,upv.y);put(l.upZ,upv.z);
    }else{l.setPosition(ear.x,ear.y,ear.z);l.setOrientation(look.x,look.y,look.z,upv.x,upv.y,upv.z);}
  }

  var spin=0,fireSince=-99,sirenAt=-999,birdAt=0,tips=[{y:0},{y:0},{y:0}],crushK=0,siteAt=0;
  function ambience(where,dt){
    var w=weather.speed,alt=clamp((ear.y-6)/60,0,1),night=dayShown==='night';
    bed('wind','wind',clamp(.05+w*.035+alt*.22,0,.85)*(where?.9:1),{rate:.86+Math.min(w,20)*.016+alt*.1,tc:.7});
    bed('air','air',where?0:clamp((w-6)*.028,0,.5)*(.4+.6*alt),{tc:.8});
    var low=1-.72*clamp((ear.y-4)/42,0,1);
    bed('leaves','leaves',leafLevel()*low*(where?.4:1),{tc:.8});
    bed('crickets','crickets',night&&scenario==='none'?.30*low:0,{tc:1.2});
    if(!night&&scenario==='none'&&low>.25&&!where&&clock>birdAt){
      if(birdAt)hit('bird',.10+.10*Math.random(),{bus:'out',vary:.16,ref:18,pos:new THREE.Vector3(ear.x+(Math.random()-.5)*70,6+7*Math.random(),ear.z+(Math.random()-.5)*70)});
      birdAt=clock+3+9*Math.random();
    }
  }
  function leafLevel(){return clamp(.03+weather.speed*.035,0,.42);}
  function turbineSounds(dt){
    var goal=rotorOn&&scenario==='none'?Math.abs(spinRate):0;spin+=(goal-spin)*Math.min(1,dt*2.2);
    var s=clamp(spin,0,1.4),v=Math.pow(clamp(s,0,1.32),1.7);
    // 날개마다 소리가 따로 난다. 아래로 내려올 때 가장 크고 밝다.
    blades.forEach(function(b,i){
      b.localToWorld(p.set(0,ROTOR_RADIUS*.74,0));
      var fall=clamp((tips[i].y-p.y)/Math.max(dt,.001)/(ROTOR_RADIUS*.74*Math.max(s,.1)),-1,1);tips[i].y=p.y;
      var m=.16+.84*Math.pow(clamp(.5+.5*fall,0,1),2.2);
      bed('swish'+i,'swish',s>.05&&b.visible?v*m*1.05:0,{pos:p.clone(),ref:26,roll:.9,cut:320+2900*m*Math.min(1,s),rate:.8+.3*s,tc:.09});
    });
    nacelle.localToWorld(p.set(0,0,0));p.y+=TOWER_H+3-(p.y>30?TOWER_H:0);var n=p.clone();
    bed('gear','gear',s>.05?.75*Math.min(1,.25+s):0,{pos:n,ref:7,bus:'in',rate:clamp(s,.28,1.4),tc:.3,glide:.4});
    bed('fan','fan',scenario==='none'?.30:0,{pos:n,ref:5,bus:'in',tc:.6});
    var cut=incident&&incident.demo&&(incident.demo.i>3||(incident.demo.i===3&&incident.demo.sec>=4.6));
    bed('hum','hum',cut?0:.34,{pos:new THREE.Vector3(-14,1.2,9),ref:2.6,roll:1.25,tc:cut?.05:.5});
  }
  function vehicles(){
    var show=!walk.active||walk.mode==='yard'||walk.mode==='roof'||walk.drop,spray=waterOn&&!crush.on&&truckJet.u.front.value>0;
    var busy=scenario!=='none',idle=busy?.34:.15;
    if(truck.visible)bed('truck','engine',show?(waterOn&&!crush.on?.62:idle):0,{pos:at(truck,0,1,1.6),ref:5.5,rate:waterOn&&!crush.on?1.52:1,glide:.9,tc:.5});
    if(truck.visible)bed('truckPump','pump',spray?.26:0,{pos:at(truck,0,1,-1),ref:5,tc:.6});
    if(ambulance.visible)bed('van','engine',show?idle*.5:0,{pos:at(ambulance,0,.8,1.6),ref:4,rate:1.24,tc:.5});
    if(crusher.visible){
      var moving=Math.abs(crush.k-crushK)>1e-5;
      bed('crusher','engine',show?(crush.on||crush.k>0?.70:idle):0,{pos:at(crusher,0,1.3,-3),ref:6.5,rate:crush.on&&crush.k===1?1.42:moving?1.24:.88,glide:.9,tc:.5});
      bed('boom','hydraulic',moving?.34:0,{pos:at(crusher,0,3.2,1),ref:6,rate:.92+.2*Math.sin(crush.k*9),tc:.12});
      if(was.boom&&!moving)hit('clank',.24,{pos:at(crusher,0,3.4,2),ref:8,bus:'out',rate:.6});
      was.boom=moving;
    }
    crushK=crush.k;
    // 화재 장면이 새로 시작되면 사이렌이 두 번 울리고 잦아든다
    if(edge('fire',busy)&&busy&&!incident){fireSince=clock;if(clock-sirenAt>25)sirenAt=clock;}
    var ring=busy&&!incident?clock-sirenAt:99;
    bed('siren','siren',ring<9?.40*(ring<6.5?1:1-(ring-6.5)/2.5):0,{pos:at(truck,0,2.6,2),ref:9,tc:.5});
  }
  function fireAndWater(){
    var burning=scenario!=='none'&&!(incident&&incident.file&&incident.file.id==='codrington');
    if(burning){
      var f=fireFX.position.clone();f.y+=1.2;
      bed('roar','roar',.80*Math.pow(burnNow,.7),{pos:f,ref:11,rate:.82+.25*burnNow,tc:.35});
      bed('crackle','crackle',(fireOut?.10*Math.exp(-(elapsed-outAt)/9):.45+1.15*burnNow),{pos:f,ref:9,tc:.3});
      bed('steam','steam',.85*plume.steamFX.value,{pos:f,ref:9,rate:1.05,tc:.35});
    }
    var g=groundJet(),a=waterOn?g:droneWaterOn?airJet:null;
    if(a&&a.root.visible&&a.u.front.value>0){
      var land=smooth(.92,1.25,a.u.front.value),air=a===airJet;
      bed('jet','jet',air?.34:crush.on?.62:.5,{pos:a.u.outlet.value.clone(),ref:air?7:5,rate:air?1.2:crush.on?.86:1,tc:.12});
      bed('splash','splash',(air?.3:.6)*land,{pos:a.u.landing.value.clone(),ref:7,rate:air?1.15:.95,tc:.2});
    }
    if(droneWaterOn)bed('spray','drone',.55,{pos:sprayDrone.getWorldPosition(new THREE.Vector3()),ref:9,rate:.92,tc:.4});
    if(droneRescueOn)bed('scout','drone',.42,{pos:scoutDrone.getWorldPosition(new THREE.Vector3()),ref:8,rate:1.16,tc:.4});
  }
  function crew(dt){
    if(!walk.active){was.walk=null;return;}
    var w=was.walk;
    if(!w){was.walk={phase:walk.phase,y:walk.y,sky:walk.sky,link:walk.link,lift:walk.liftY,open:walk.openness,lid:walk.lid,glass:walk.glass,mode:walk.mode,jump:0,drop:0};return;}
    var m=walk.mode,step=STEP[m],mine={bus:'near'};
    if(step&&!walk.drop&&!walk.jumpTime&&w.mode===m&&walk.phase!==w.phase){
      // 한 바퀴에 두 발. 발이 닿는 순간은 0과 0.5
      if(Math.floor(walk.phase*2)!==Math.floor(w.phase*2))hit(step[0],step[1]*between(.8,1.1),mine);
    }
    if(m==='ladder'||m==='skyladder'||m==='link'){
      var h=m==='ladder'?walk.y:m==='skyladder'?walk.sky:walk.link,o=m==='ladder'?w.y:m==='skyladder'?w.sky:w.link;
      if(w.mode===m&&Math.floor(h/.263)!==Math.floor(o/.263))hit('rung',.34*between(.8,1.1),mine);
    }
    var lift=Math.abs(walk.liftY-w.lift)/Math.max(dt,.001);
    bed('lift','winch',lift>.05?.42:0,{pos:new THREE.Vector3(0,walk.liftY+2,0),ref:4,bus:'near',rate:.9+Math.min(.3,lift*.05),tc:.12});
    if(was.lifting&&lift<=.05)hit('hatch',.26,mine);was.lifting=lift>.05;
    var door={bus:'near',pos:new THREE.Vector3(0,1.3,2.2),ref:4};
    if(w.open<=.001&&walk.openness>.001)hit('latch',.5,door);
    if(w.open>.04&&walk.openness<=.04)hit('slam',.62,door);
    [['lid',walk.lid],['glass',walk.glass]].forEach(function(r){
      if(w[r[0]]<=.001&&r[1]>.001)hit('latch',.36,mine);
      if((w[r[0]]<.985&&r[1]>=.985)||(w[r[0]]>.02&&r[1]<=.02))hit('hatch',.42,mine);
    });
    if(w.jump&&!walk.jumpTime&&m==='yard')hit('stepGrit',.7,{bus:'near',rate:.86});
    // 지붕에서 내려오기
    var d=walk.drop;
    if(d){
      var fall=Math.abs(walk.y-w.y)/Math.max(dt,.001),still=d.paused?.25:1;
      bed('rush','air',clamp(.12+fall*.05,0,.6)*still,{bus:'near',rate:.9+Math.min(.5,fall*.045),tc:.25});
      if(d.glide){
        if(!w.chute&&d.progress>.42){hit('canopy',.95,mine);w.chute=1;}
        bed('flap','cloth',d.progress>.8?.30*still:0,{bus:'near',tc:.3});
      }else{
        if(!w.chute&&d.progress>.1){hit('lock',.5,mine);w.chute=1;}
        bed('rope','rope',fall>.05?clamp(.10+fall*.05,0,.45)*still:0,{bus:'near',rate:.8+Math.min(.6,fall*.07),tc:.12});
      }
    }else if(w.drop&&walk.landed)hit('land',.95,mine);
    was.walk={phase:walk.phase,y:walk.y,sky:walk.sky,link:walk.link,lift:walk.liftY,open:walk.openness,lid:walk.lid,glass:walk.glass,mode:m,jump:walk.jumpTime,drop:!!d,chute:d?w.chute:0};
  }
  function between(a,b){return a+(b-a)*Math.random();}
  // 전원 차단 시연: 화면의 동작과 같은 시각에 난다. [초, 소리, 크기]
  var CUES={
    1:[[2.5,'radio',.5],[7.6,'radio',.42]],
    3:[[1.95,'button',.7],[2.3,'breaker',.85],[4.25,'button',.7],[4.6,'breaker',.85]],
    4:[[1.6,'lever',.6],[3.4,'lock',.6],[7.0,'lever',.6],[8.8,'lock',.6]],
    5:[[10.3,'clamp',.55],[10.65,'clamp',.5]],
    6:[[.6,'radio',.5],[6.8,'radio',.42]]};
  function power(){
    var d=incident&&incident.demo;if(!d){was.power=null;return;}
    var w=was.power;was.power={i:d.i,sec:d.sec};
    if(!w||w.i!==d.i||d.sec<w.sec)w={sec:-1,i:d.i};
    if(d.sec-w.sec<1.5)(CUES[d.i]||[]).forEach(function(c){if(c[0]>w.sec&&c[0]<=d.sec&&!(d.unavailable&&d.i===5))hit(c[1],c[2],{bus:'near',vary:.02});});
    if(controlSet){
      if(controlSet.room.visible){strides('tech',controlSet.tech,'stepRoof',.26,.40);bed('roomFan','fan',.13,{bus:'near',rate:.8,tc:.6});}
      if(controlSet.field.visible)strides('ff',controlSet.crew,'stepGrit',.4,.42);
    }
  }
  function rescueTeam(){
    if(!ropeOn){was.team=null;was.gate=undefined;return;}
    strides('team',stretcher,'stepGrit',.36,.40,true);
    var open=Math.abs(tailgate.rotation.x)>.03;if(edge('gate',open))hit(open?'latch':'slam',.5,{pos:at(ambulance,0,1,-2.5),ref:4,bus:'out'});
  }

  // 건설 과정: [계속 나는 소리, 크기, 빠르기, 시작, 끝], once: [소리, 평균 간격(초), 크기]
  var E='engine',SITE={
    1:{l:[[E,.34,1.18],['grind',.36,1,.09,.56],['hydraulic',.14,1]]},2:{o:[['stepGrit',1.4,.24]]},
    3:{l:[[E,.42,1.1],['vibra',.34,1],['beeper',.05,1,.5,1]]},
    4:{l:[[E,.44,1.2],['hydraulic',.24,1.05],['rubble',.42,1,0,1,3]]},5:{l:[[E,.42,1.25],['rubble',.4,.95,.27,.69],['splash',.14,1,.69,1],['beeper',.05,1,0,.2]]},
    6:{l:[[E,.36,1.1],['rubble',.36,1.1],['vibra',.24,1.2,.5,1]]},7:{l:[[E,.34,1.2],['splash',.24,.62]]},
    8:{o:[['clank',.8,.30]]},9:{l:[[E,.34,1.05],['winch',.24,1]],o:[['clank',2,.26]]},10:{o:[['hammer',2.4,.26],['stepGrit',1.8,.2]]},11:{o:[['clank',1.8,.24]]},
    12:{o:[['clank',.8,.30]]},13:{o:[['hammer',.72,.42],['clank',3,.2]]},14:{o:[['stepGrit',1.2,.26]]},
    15:{l:[[E,.44,1.42],['splash',.34,.6],['vibra',.20,2.2]]},16:{l:[[E,.42,1.42],['splash',.30,.6],['vibra',.16,2.2,0,.6]]},
    18:{o:[['hammer',.9,.40],['clank',1.7,.28]]},19:{l:[[E,.42,1.2],['rubble',.36,.95],['vibra',.26,1.15,.5,1]]},
    20:{l:[[E,.42,1.05],['winch',.28,1]],o:[['clank',2.4,.30]]},21:{l:[[E,.38,1.05],['winch',.30,.95,0,.76],['wrench',.32,1,.78,1]]},
    22:{l:[['pump',.22,.8,0,.45],['hydraulic',.26,1,.5,1]]},23:{l:[[E,.32,1.05],['winch',.28,.95,0,.56],['wrench',.38,1,.62,1]]},24:{l:[[E,.32,1.05],['winch',.28,.95,0,.56],['wrench',.38,1,.62,1]]},
    25:{l:[[E,.34,1.05],['winch',.30,.9,0,.62],['wrench',.34,1,.68,1]]},26:{l:[[E,.32,1.05],['winch',.26,1]]},27:{l:[[E,.30,1.05],['winch',.26,1,0,.62],['wrench',.36,1,.68,1]]},
    28:{l:[[E,.30,1.05],['winch',.26,1,0,.62],['wrench',.36,1,.68,1]]},29:{l:[[E,.30,1.05],['winch',.26,1,0,.62],['wrench',.36,1,.68,1]]},
    30:{l:[[E,.40,1.12],['winch',.34,.9]]},31:{l:[[E,.40,1.1],['winch',.34,.9,0,.66],['wrench',.34,1,.72,1]]},
    32:{l:[['winch',.16,1.1,0,.6]],o:[['clank',3,.18]]},33:{l:[['hum',.26,1],['fan',.26,1]],o:[['button',1.6,.4]]},34:{l:[['gear',.22,1],['hum',.12,1]]}};
  function site(dt){
    var b=buildMode.audio,row=SITE[b.i]||{},far=clamp(15/Math.max(4,b.distance),.32,1.15),run=b.running;
    listen(b.camera,null,0);room(0,.3);
    bed('wind','wind',clamp(.09+weather.speed*.03,0,.6),{tc:.7,rate:.9+Math.min(weather.speed,20)*.015});
    bed('leaves','leaves',leafLevel()*.6,{tc:.8});
    (row.l||[]).forEach(function(r,k){
      var a=r[3]===undefined?0:r[3],z=r[4]===undefined?1:r[4],live=b.time>=a&&b.time<=z,g=r[1]*far;
      if(r[0]===E)g*=run?1:.4;else if(!run||!live)g=0;
      if(r[5]&&g){var u=(b.time*r[5])%1;g*=.15+.85*smooth(.5,.62,u)*(1-smooth(.80,.95,u));}
      bed('site'+k+r[0],r[0],g,{cut:1600+15000*far,rate:r[0]===E&&!run?.86:r[2]*(r[0]===E?1+.05*Math.sin(clock*.9):1),glide:.6,tc:.3});
    });
    if(b.i===34)[0,1,2].forEach(function(i){var a=b.spin+i*TAU3;bed('swish'+i,'swish',run?.5*far*Math.pow(.5+.5*Math.sin(a),2)*Math.min(1,weather.omega):0,{cut:600+2200*Math.pow(.5+.5*Math.sin(a),2),tc:.09});});
    if(run&&clock>siteAt&&row.o){
      row.o.forEach(function(r){if(Math.random()<.25/r[1])hit(r[0],r[2]*far*between(.6,1.1),{bus:'near'});});siteAt=clock+.25;
    }
    was.walk=was.power=null;
  }
  var TAU3=Math.PI*2/3;

  function frame(dt){
    if(!on||!ctx||ctx.state!=='running')return;
    clock+=dt;last+=dt;if(last<.034)return;
    var step=Math.min(last,.25);last=0;
    if(buildMode&&buildMode.active){site(step);sweep();return;}
    var where=place();
    if(walk.active)listen(camera,null,0);else listen(camera,controls.target,where?0:.34);
    room(where,edge('where',where)?.12:.2);
    // 부품만 크게 보는 화면에서는 현장 소리를 뒤로 물린다
    to(mixBus.gain,iso.active?.22:1,.2);
    ambience(where,step);turbineSounds(step);vehicles();fireAndWater();crew(step);power();rescueTeam();
    sweep();
  }

  function paint(){
    document.querySelectorAll('.sndBtn').forEach(function(b){
      b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'소리 끄기':'소리 켜기');b.title=(on?'소리 끄기':'소리 켜기')+' (M)';
      b.querySelector('span').textContent=on?'소리 끄기':'소리 켜기';
    });
    document.querySelectorAll('[data-snd]').forEach(function(b){var s=+b.dataset.snd===(on?vol:0);b.classList.toggle('on',s);b.setAttribute('aria-pressed',String(s));});
  }
  function master(v,tc){out.gain.goal=undefined;out.gain.cancelScheduledValues(ctx.currentTime);to(out.gain,v,tc);}
  function set(want,remember){
    if(want&&!AC){showAlert('이 브라우저에서는 소리를 낼 수 없습니다.',3200);return;}
    on=want;wait=false;
    if(on&&!ctx)start();
    if(ctx){
      if(on){ctx.resume();was={};master(VOL[vol],.35);}
      else{master(0,.07);setTimeout(function(){if(!on)ctx.suspend();},500);}
    }
    if(remember!==false)try{localStorage.setItem('wind.sound',on?'on':'off');localStorage.setItem('wind.soundLevel',String(vol));}catch(e){}
    paint();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.sndBtn,[data-snd]');if(!b)return;
    if(b.dataset.snd===undefined)set(!on);else{if(+b.dataset.snd)vol=+b.dataset.snd;set(+b.dataset.snd>0);}
  });
  addEventListener('keydown',function(e){
    if(e.code!=='KeyM'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||isTypingTarget(e))return;
    set(!on);
  },true);
  // 지난번에 켜 두었으면 첫 조작 때 다시 켠다. 브라우저는 조작 전의 소리를 막는다.
  ['pointerup','keydown'].forEach(function(k){addEventListener(k,function(e){
    if(!wait)return;if(e.target.closest&&e.target.closest('.sndBtn,[data-snd]')||e.code==='KeyM'){wait=false;return;}set(true,false);},true);});
  document.addEventListener('visibilitychange',function(){if(!ctx||!on)return;if(document.hidden)ctx.suspend();else ctx.resume();});
  paint();
  return {frame:frame,set:set,get on(){return on;},get ctx(){return ctx;},get out(){return out;},get mix(){return mixBus;},get ready(){return Object.keys(bufs).length;},get where(){return place();},get log(){return log;},get clock(){return clock;},get bus(){return bus;},get beds(){return beds;},get bufs(){return bufs;},hit:hit,CUES:CUES,SITE:SITE};
})();
