"""Measure the moving rig and digging tool across time, without adding a debug API to the site."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html = Path('index.html').read_text('utf8')
def inject(needle, replacement):
    global html
    assert html.count(needle)==1, needle
    html=html.replace(needle,replacement)

inject("return {open,frame,fit,get active()", """window.getBuild=(n,t,expr)=>{
 if(i!==n)setStep(n);paused=true;time=t;elapsedStep=t*duration();
 pose();world.updateMatrixWorld(true);return eval(expr)
};return {open,frame,fit,get active()""")
inject("return top.y-hitch.y-1.12", """if(top.y-hitch.y<1.12)throw Error('hook above boom '+[i,time]);
 const shift=drift||new V();
 const flex=Math.hypot(top.x-hitch.x+shift.x,top.z-hitch.z+shift.z);
 if(flex>.075||(!force&&flex>1e-5))throw Error('hoist misalignment');
 window.maxFlex=Math.max(window.maxFlex||0,flex);
 for(const cable of cables){
   const actual=at(0,1,0).applyQuaternion(cable.quaternion).multiplyScalar(cable.scale.y);
   const expected=hitch.clone().add(at(0,1.12,0)).sub(top);
   if(actual.distanceTo(expected)>.0001)throw Error('wire not attached '+[i,time,actual.distanceTo(expected),actual.toArray(),expected.toArray()]);
 }
 window.minClear=Math.min(window.minClear||999,top.y-hitch.y-1.12);
 return top.y-hitch.y-1.12""")
inject("const m3=v=>", """const out=lip.getWorldPosition(new V());
 window.digCheck={held,y:out.y,turn:house.rotation.y,pile:pileVol,total:totals[goal],flying};
 if(Math.abs(held+pileVol+flying-totals[goal])>1e-7)throw Error('volume mismatch');
 window.profileCheck=()=>{
   let count=0,volume=0,sig=0;
   for(let j=0;j<points.count;j++){
     const x=points.getX(j),z=points.getZ(j),y=points.getY(j);
     if(!y)continue;
     if(y>0||x< -8.8||x> -3||Math.abs(z)>2.16)throw Error('remote terrain changed');
     count++;sig+=j*y;
     volume-=y*Math.hypot(x,z)*tau/sectors*8.997/rings
   }
   if(Math.abs(volume-totals[goal])>1e-5)throw Error('excavated volume');
   return [count,sig]
 };
 const m3=v=>""")
inject("const m3=v=>", """for(const [a,b] of linkage){
   if(Math.abs(a.scale.y-.68)>1e-6||Math.abs(b.scale.y-.84)>1e-6)throw Error('bucket linkage deformed')
 }
 if(lever.position.y<.37)throw Error('link entered stick');
 window.minLever=Math.min(window.minLever||5,lever.position.y);
 const m3=v=>""")
inject("link(collar,mid.clone()", """if(Math.abs(sleeve.scale.y-barrelLength)>.0001||piston.scale.y<.1||piston.scale.y>barrelLength)throw Error('cylinder stroke');
 link(collar,mid.clone()""")
inject("row.castShadow=row.receiveShadow=true;parent.add(row)", """row.computeBoundingBox();
 if(row.boundingBox.min.y<-.001)throw Error('track clipping '+row.boundingBox.min.y);
 if(row.boundingBox.min.y<.001)window.grounded=(window.grounded||0)+1;
 row.castShadow=row.receiveShadow=true;parent.add(row)""")
with sync_playwright() as w:
    b=w.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    q=b.new_page(viewport={"width":1050,"height":680},device_scale_factor=.54)
    errors=[]
    q.on('pageerror',lambda err:(print(err,flush=True),errors.append(str(err))))
    q.on('console',lambda event:errors.append(event.text[:170]) if event.type=='error' else None)
    q.route('**/index.html*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
    q.goto('https://localhost/index.html?view=construction&step=5',timeout=95000)
    q.locator('#loading').wait_for(state='detached',timeout=80000)
    assert q.locator('#bList').input_value()=='4'
    print(q.evaluate("""()=>{
     const check=(ok,s)=>{if(!ok)throw Error(s)};
     const pose=(n,t,expr)=>window.getBuild(n,t,expr);
     let minTip=Infinity,ground=[],release=[];
     check(pose(4,0,"(()=>{const ray=new THREE.Raycaster(at(-6,10,0),at(0,-1,0));return ray.intersectObjects(cover,true).length===0})()"),'road across excavation');
     check(pose(4,.2,`(()=>{
       const geo=world.getObjectByName("Graded terrain").geometry;
       const forest=world.getObjectByName('Mixed woodland');
       buildingTrees.update(cam);
       const height=terrainSampler(geo);
       const p=geo.attributes.position;
       let high=0,low=0;
       for(let j=0;j<p.count;j++){
         const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
         if(!isFinite(y)||Math.hypot(x,z)<9)return false;
         if(vergeDistance(x,z)<=0&&Math.abs(y)>.002)return false;
         high=Math.max(high,y);low=Math.min(low,y)
       }
       let total=0;
       const pose=new THREE.Matrix4();
       for(const batch of forest.children){
         if(!batch.isInstancedMesh||!batch.geometry.attributes.flex||!batch.customDepthMaterial)return false;
         for(let j=0;j<batch.count;j++){
           batch.getMatrixAt(j,pose);
           const [x,y,z]=pose.elements.slice(12,15);
           const level=height(x,z);
           if(vergeDistance(x,z)<1.19||level===null||y>level+.002||level-y>.29)return false;
           total++
         }
       }
       return high>15&&low<-.3&&total>100&&buildingTrees.rows.length>1000&&
              buildingTrees.rows.every(r=>vergeDistance(r.x,r.z)>1.19&&r.y<=height(r.x,r.z)+.001)
     })()`),'grade, pit and forest footprint');
     for(const n of [4,21,30]){
       check(pose(n,.25,`(()=>{
         let count=0;
         world.traverseVisible(o=>{
           if(!o.isInstancedMesh||!o.boundingBox||o.boundingBox.min.y>.001)return;
           const box=o.boundingBox.clone().applyMatrix4(o.matrixWorld);
           const center=box.getCenter(new V());
           if(Math.abs(box.min.y-.06)>.001||groundLevel(center.x,center.z)!==0)throw Error('unsupported track '+box.min.y);
           count++;
         });
         return count>0
       })()`),'grounded track '+n)
     }
     check(pose(20,1,"carriers.userData.axles.every(o=>Math.abs(o.position.y-.54)<.0001)"),'floating wheels');
     for(const n of [20,21,23,24,25,30,31])for(let j=0;j<=120;j++){
       pose(n,j/120);
       if(n!==30)continue;
       minTip=Math.min(minTip,pose(30,j/120,'wheel.position.y+at(0,-ROTOR_RADIUS,ROTOR_RADIUS*Math.tan(coneAngle)).applyAxisAngle(at(1,0,0),wheel.rotation.x).y'));
     }
     for(const n of [21,23,24,25]){
       check(pose(n,1,"lifts.filter(l=>l.n===i).every(l=>Math.abs(l.lo-l.g.position.y)<1e-5&&Math.abs(l.g.position.x)<1e-6)"),'landing '+n);
     }
     for(let j=0;j<3;j++){
       pose(4,(j+.16)/3);ground.push(digCheck.y);
       pose(4,(j+.53)/3);check(digCheck.held>.35&&digCheck.y>2,'load');
       pose(4,(j+.8)/3);check(digCheck.held<.001&&digCheck.turn>1.55&&digCheck.flying>0,'dump');
       pose(4,(j+.91)/3);release.push(digCheck.pile);check(digCheck.flying===0,'landing');
     }
     check(release[2]>release[1]&&release[1]>release[0]&&ground[0]<0&&ground[2]<ground[1],'soil cycle');
     check(minTip>3.9&&pose(31,1,'wheel.position.distanceTo(at(0,HUB_Y,HUB_Z))')<1e-6,'rotor');
     // Test the assembly timeline, including direct seeks that skip the end of a lift.
     const bars='groups.find(([g,n])=>n===8)[0].children.filter(c=>c.visible).length';
     check(pose(8,.12,bars)<pose(8,.55,bars)&&pose(8,.55,bars)<pose(8,1,bars),'rebar sequence');
     const anchorY='groups.find(([g,n])=>n===9)[0].position.y';
     check(pose(9,.17,anchorY)>2.4&&pose(10,0,anchorY)===0,'anchor reset');
     for(const k of [15,16]){
       for(const f of [.05,.29,.49,.73,.94]){
         const checkReach=pose(k,f,`(()=>{
            const pump=groups.find(([g,n])=>n===15&&g.children.includes(flow))[0];
            return ['펌프 주 붐','펌프 끝 붐'].every(name=>Math.abs(pump.getObjectByName(name).scale.y-10)<1e-6);
         })()`);
         check(checkReach,'pump boom length');
       }
     }
     for(const k of [26,27,28,29]){
       for(let t=0;t<=20;t++)pose(k,t/20);
       pose(k,.18);
       check(pose(31,1,'wheel.children.slice(1).every(g=>g.children[0].position.length()<1e-6)'),'blade seating');
     }
     const path='wire.children[0].geometry.drawRange.count';
     check(pose(32,.2,path)<pose(32,.61,path)&&pose(32,.61,path)<pose(32,.98,path),'cable feed');
     pose(4,0);check(profileCheck()[0]===0,'clean reset');
     pose(4,.007);check(profileCheck()[0]===0,'before contact');
     pose(4,.12);const pass=profileCheck();
     check(pass[0]>100,'no soil cut');
     pose(4,.315);check(profileCheck()[1]===pass[1],'cut during swing');
     pose(4,1);const final=profileCheck();
     check(final[0]>pass[0]&&final[0]<8000,'local cut');
     pose(4,.12);check(profileCheck()[1]===pass[1],'rewind');
     pose(4,1);check(profileCheck()[1]===final[1],'repeat');
     const roller='world.getObjectByName("다짐 드럼")';
     const angle=pose(3,.04,roller+'.rotation.z');
     check(Math.abs(pose(3,.96,roller+'.rotation.z')-angle-36/.778)<1e-6,'front drum slip');
     for(const n of [21,23,24]){
       const joint='joints.find(j=>j.n===i)';
       const count=n===21?40:48;
       check(pose(n,.58,joint+'.parts.every(o=>o.count===0)'),'bolts before landing');
       check(pose(n,.63,'Math.abs(lifts.find(q=>q.n===i).g.position.y-'+joint+'.y)<.0001'),'joint gap');
       check(pose(n,.73,'sample.main>0&&'+joint+'.secured===0'),'crane released before nuts');
       check(pose(n,.82,'sample.main>0&&'+joint+'.secured')===count,'initial pass incomplete');
       check(pose(n,.903,'sample.main===0&&'+joint+'.verified===0'),'final pass before hook release');
       if(n!==21)check(pose(n,.94,joint+'.tool.visible'),'missing socket');
       check(pose(n,1,joint+'.verified')===(n===21?0:48),'witness marks');
       check(pose(n,.48,joint+'.parts.every(o=>o.count===0)'),'rewind bolts');
     }
     check(pose(22,1,'joints[0].verified===40'),'foundation tension');
     check(pose(25,.02,'joints.every(j=>j.verified===(j.n===21?40:48)&&!j.tool.visible)'),'skip to nacelle');
     const feed='world.getObjectByName("회전 헤드 이송대").position.y';
     check(pose(1,.07,feed)-pose(1,.55,feed)>2.75,'drill feed');
     check(Math.abs(pose(1,.04,feed)-pose(1,.94,feed))<1e-6,'drill return');
     const bore='world.getObjectByName("시추봉과 코어 배럴")';
     check(pose(1,.4,bore+'.rotation.y')>pose(1,.2,bore+'.rotation.y'),'core shaft rotation');
     const fasten=`(()=>{
       const j=assembly.find(a=>a.n===i);
       const pos=j.base.worldToLocal(j.top.getWorldPosition(new V()));
       const axis=j.base.worldToLocal(j.top.localToWorld(at(.1,0,0))).sub(pos);
       return {gap:pos.y,skew:Math.hypot(pos.x,pos.z),roll:axis.distanceTo(at(.1,0,0)),
         rods:j.rods.count,caps:j.caps.count,done:j.done,marked:j.marks.count,total:j.N,
         lift:sample?.main||0}
     })()`;
     for(const n of [25,27,28,29,31]){
       const before=pose(n,n===25?.483:n===31?.48:.564,fasten);
       check(before.caps===0&&before.gap>0,'nuts before alignment '+n);
       if(n===25){
         const align=pose(n,.552,fasten);
         check(align.rods===4&&align.gap>0&&align.lift>0,'opposing alignment bolts');
       }else check(before.rods===before.total,'missing projecting studs '+n);
       const aligned=pose(n,n===25?.713:n===31?.546:.632,fasten);
       check(Math.abs(aligned.gap)<.0001&&aligned.skew<.0001&&aligned.roll<.0001,'face mismatch '+n);
       if(n===31||n===25){
         const held=pose(n,n===31?.705:.92,fasten);
         check(held.lift>0&&held.done>0,'hook before securing '+n);
         check(pose(n,1,fasten).lift===0,'hook left on '+n);
       }
       const end=pose(n,1,fasten);
       check(end.done===end.total,'partial tightening '+n);
       check(end.marked===([27,28].includes(n)?0:end.total),'witness marks '+n);
       check(pose(n,.15,fasten).caps===0,'seek before nut install '+n);
     }
     check(pose(29,.805,'assembly.filter(j=>isBlade(j.n)).every(j=>j.done===j.N&&!j.marks.count)'),'three blades first');
     for(const n of [29,30,31,34]){
       check(pose(n,1,'assembly.filter(j=>j.n<=i).every(j=>j.marks.count===j.N&&!j.wrench.visible&&j.base.getWorldPosition(new V()).distanceTo(j.top.getWorldPosition(new V()))<.0001)'),'post-assembly '+n);
     }
     check(pose(24,1,'assembly.every(j=>!j.caps.count&&!j.marks.count&&!j.wrench.visible)'),'rewind to tower before nacelle');
     check(pose(25,.608,'focusJoint().n===25'),'yaw detail');
     check(pose(29,.837,'focusJoint().n===27')&&pose(29,.881,'focusJoint().n===28')&&pose(29,.931,'focusJoint().n===29'),'final blade pass');
     check(pose(31,.929,'focusJoint().n===31'),'rotor detail');
     for(let n=0;n<35;n++){
       const framing=pose(n,.331,`(()=>{
         yardView();cam.updateMatrixWorld();
         const p=nav.target.clone().project(cam);
         return [p.x,p.y,p.z,cam.position.distanceTo(nav.target)]
       })()`);
       check(framing.every(Number.isFinite)&&framing[3]>=2&&framing[3]<=510,'yard view '+n)
     }
     // Transport and camera regressions. Evaluate from a seek, not from prior frames.
     const cargo='world.getObjectByName("적재함 토사")';
     check(pose(5,.28,cargo+'.visible')&&!pose(5,.59,cargo+'.visible'),'dumped soil returns');
     const truck='hauler.truck.position.x';
     check(pose(5,0,truck)>pose(5,.3,truck)+10,'no earth transport');
     check(pose(4,1,cargo+'.visible')&&Math.abs(pose(4,1,'hauler.capacity')-release[2])<1e-6,'bed reload');
     check(pose(20,.27,'mainDeck.children.find(g=>g.children.some(c=>c.isInstancedMesh)).rotation.z')< -1.5,'boom not horizontal');
     for(const n of [21,23,24]){
       check(pose(n,0,'carriers.parent.visible&&lifts.find(l=>l.n===i).g.rotation.x>1.56'),'horizontal cargo');
       check(pose(n,.27,'sample.tension>sample.main&&sample.main>0'),'tower tail load');
       check(pose(n,.71,'lifts.find(l=>l.n===i).g.rotation.x===0'),'tower not upright');
     }
     for(const n of [27,28,29]){
       // On arrival each rubber saddle must actually support the loaded mesh.
       // Probe both contact patches, rather than just the centre of the axle.
       const saddle=`(()=>{
         const truck=world.getObjectByName('블레이드 운반차 '+(i-26));
         const blade=wheel.children[i-26].children[0],skin=blade.getObjectByName('bladeSkin');
         const rack=truck.children.filter(o=>o.name==='받침 프레임');
         if(rack.length!==2)return false;
         const p=skin.geometry.attributes.position;
         const toCart=truck.matrixWorld.clone().invert().multiply(skin.matrixWorld);
         const vertices=Array.from({length:p.count},(_,j)=>new V().fromBufferAttribute(p,j).applyMatrix4(toCart));
         return rack.every(r=>{
           const near=vertices.filter(v=>Math.abs(v.x)<1.155&&Math.abs(v.z-r.position.z)<.345);
           const top=r.children.find(c=>c.material===tire);
           top.geometry.computeBoundingBox();
           // A narrow pad may meet a sloped triangle at the pad edge between
           // mesh vertices. Cast vertical rays through both edges and the centre.
           const height=top.geometry.boundingBox.max.y;
           let clearance=Math.min(...near.map(v=>v.y))-height;
           const probe=new THREE.Raycaster(),up=new V(0,1,0);
           for(const z of [-.345,0,.345])for(let k=-24;k<=24;k++){
             const start=truck.localToWorld(at(1.155*k/24,height-.2,r.position.z+z));
             probe.set(start,up);
             const hit=probe.intersectObject(skin,false)[0];
             if(hit)clearance=Math.min(clearance,hit.distance-.2)
           }
           return clearance>-.0001&&clearance<.006
         })
       })()`;
       check(pose(n,.193,saddle),'blade saddle gap '+n);
       const load='wheel.children[i-26].children[0].position';
       check(pose(n,.21,load+'.z')<0&&pose(n,.42,load+'.z')>2,'blade lift');
       check(pose(n,.68,'Math.abs('+load+'.x)')<.0001&&pose(n,1,load+'.length()')===0,'blade alignment');
     }
     const wet='world.getObjectByName("호스별 타설면").geometry.attributes.position';
     check(pose(15,.5,wet+'.getY(20*43+30)-'+wet+'.getY(68*43+30)')>.79,'slab fills uniformly');
     for(const n of [2,4,8,15,20,22,23,24,25,31,33,34]){
       const lens='(shot(true),nav.update(),cam.position.toArray())';
       const a=pose(n,.17,lens),b=pose(n,.86,lens),again=pose(n,.17,lens);
       check(a.every((x,j)=>Number.isFinite(x)&&Math.abs(x-again[j])<1e-4),'shot rewind '+n);
       check(a.some((x,j)=>Math.abs(x-b[j])>.1),'camera stuck '+n);
     }
     let response=[],peakSway=0;
     for(const n of [21,23,24,25,30,31]){
       let prev=0;
       for(const load of [60,100,140]){
         document.querySelector('#loadMass').value=load;
         const state=pose(n,.28,'[sample.tension,sample.extension,sample.drift.length(),sample.kg]');
         check(state[0]>prev&&state[1]>0&&state[2]>0,'load response '+n);
         prev=state[0];
         if(n===25)response.push(state);
         const peak=pose(n,.43,`suspended(i).reduce((mx,frame)=>{
           if(!(frame.tension>=0&&frame.tension<1.25*9.81*frame.kg))throw Error('rope force '+i);
           return Math.max(mx,Math.hypot(frame.drift.x,frame.drift.z)*UNIT_M)
         },0)`);
         peakSway=Math.max(peakSway,peak);
         if(n!==30)check(pose(n,1,'sample.drift.length()<1e-6&&sample.tension===0'),'unload '+n);
       }
     }
     check(peakSway<2,'uncontrolled sway');
     check(response[0][2]!==response[2][2]&&response[0][1]<response[2][1],'deflection');
     check(grounded>=4,'missing shoe assemblies');
     for(let j=0;j<=180;j++)pose(4,j/180);
     check(maxFlex>0,'no load reaction');
     return {grounded,minLever,minTip,minClear,maxFlex,ground,release,pass,final,response,peakSway}
    }"""))
    for step in (4,21,25,30):
        q.locator('#bList').select_option(str(step))
        q.locator('#bMotion').fill('419')
        q.locator('#bMachine').click()
        assert q.locator('#bMachine').get_attribute('aria-pressed')=='true'
        assert q.locator('#bMotion').input_value()=='419'
        q.locator('#bFocus').click()
        assert q.locator('#bMachine').get_attribute('aria-pressed')=='false'
        assert q.locator('#bFocus').get_attribute('aria-pressed')=='true'
    q.locator('#bList').select_option('25')
    q.locator('#bMotion').fill('280')
    q.locator('#bFocus').click()
    q.locator('#loadMass').fill('80')
    assert q.locator('#loadReadout').inner_text()=='62.4 t'
    assert q.locator('#bList').input_value()=='25'
    q.locator('#bFit').click()
    assert q.locator('#bFocus').get_attribute('aria-pressed')=='false'
    assert not errors,errors
    b.close()
