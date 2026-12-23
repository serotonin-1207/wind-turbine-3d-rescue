"""Play each sourced incident in the same browser session and verify cleanup."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.checkCases=function(){
 const test=(ok,msg)=>{if(!ok)throw Error(msg+' / '+rescueRoute+' / '+rescueT+' / '+alertEl.textContent)};
 const hit=s=>board.querySelector(s).click();
 const act=s=>hit('[data-do='+s+']');
 ui('casesMenu').click();
 for(let id of [2,0,3,1]){
   hit('[data-open="'+id+'"]');
   for(let n=0;n<3;n++){
     test(incident.n===n,'step');
     test(!waterOn&&!droneWaterOn,'automatic water');
     if(id===2)test(blades[0].visible===(n===0),'blade state');
     if(id===3)test(droneRescueOn===(n===1),'observation only');
     const a=[[0,1,0],[1,0,1],[1,0,1],[0,1,1]][id][n];
     hit('[data-answer="'+(1-a)+'"]');
     test(!board.querySelector('.feedback').hidden&&incident.n===n,'hint');
     test(!ropeOn && !stretcher.parent.visible,'transfer should stay parked');
     hit('[data-answer="'+a+'"]');
   }
   test(incident.visited.has(id)&&board.querySelector('a').href.startsWith('https:'),'source');
   act('list');
   test(!ropeOn&&scenario==='none'&&!droneRescueOn&&!fireFX.visible&&blades[0].visible&&craneLeaf.rotation.z===0,'restore');
 }
 act('exit');
 test(!incident&&!ropeOn&&truck.visible&&ambulance.visible&&kitLine.visible&&dropKit.visible,'close');
 ui('electricMenu').click();
 test(!board.querySelector('[data-pick]')&&scenario==='base','demo instead of quiz');
 act('pause');tickElectric(3);test(incident.demo.sec===0,'pause');act('pause');
 const cs=controlSet;
 cs.room.updateWorldMatrix(true,true);
 const foot=new THREE.Box3().setFromObject(cs.footing),floor=new THREE.Box3().setFromObject(cs.floor);
 for(const x of [foot.min.x,foot.max.x])for(const z of [foot.min.z,foot.max.z]){
   const h=valleyHeight(x,z);
   test(foot.min.y<=h&&foot.max.y>=h,'foundation floats at '+x+' / '+z);
 }
 test(Math.abs(floor.min.y-foot.max.y)<.002,'gap at slab');
 test(powerSeconds===70,'timeline');
 for(let i=0;i<powerEnd;i++){
   test(incident.demo.i===i&&!isolatedDemo&&!waterOn&&!droneWaterOn,'locked until end');
   test(!board.querySelector('[data-do=apply]'),'no skipping');
   test(cs.field.visible===(i===1||i===6)&&cs.room.visible===(i>=2&&i<=5),'set '+i);
   test(!cs.room.visible||(cs.desk.visible===(i<4)&&cs.gear.visible===(i>=4)),'room contents '+i);
   test(board.querySelector('.powerWhere').textContent.includes(i>=2&&i<=5?'발전기 밖':'통제선 밖'),'location '+i);
   if(i===1){
     tickElectric(5);camera.updateMatrixWorld();
     const size=new THREE.Box3().setFromObject(cs.crew).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
     test(size.min.y>-.97&&size.max.y<.98&&size.max.y-size.min.y<.95,'full figure');
     test(Math.abs(cs.crew.position.z-.06)<1e-6,'crew arrived');
   }
   if(i===2){
     test(board.querySelector('svg')&&board.innerText.includes('타워 바닥'),'where the switchgear is');
     const dist=camera.position.distanceTo(controls.target);act('frame');
     test(camera.position.distanceTo(controls.target)>dist*1.5,'wide');act('frame');
     tickElectric(3);test(Math.abs(cs.tech.position.y+cs.room.position.y-floor.max.y)<.004&&Math.abs(cs.tech.position.z-.205)<1e-6,'worker floor');
   }
   if(i===3){
     tickElectric(2.25);test(cs.keys[0].position.z<-.33&&cs.keys[1].position.z>-.325,'first command');
     tickElectric(2.3);test(cs.keys[1].position.z<-.33&&cs.keys[0].position.z>-.325,'second command');
     test(cs.devices.every(v=>!v.lock.visible&&!v.lever.rotation.z)&&!isolatedDemo,'command cannot lock');
   }
   if(i===4){
     tickElectric(4);test(cs.devices[0].lock.visible&&!cs.devices[1].lock.visible&&!cs.devices[1].lever.rotation.z,'first lock only');
     tickElectric(5.5);test(cs.devices.every(v=>v.lock.visible&&v.lever.rotation.z< -1.5),'both tagged');
     test(cs.guard.every(o=>o.visible)&&!cs.stick.visible,'protective gear');
   }
   if(i===5){
     test(cs.clamps.every(o=>!o.visible),'no earthing before the test');
     const tip=new THREE.Vector3();
     [5.75,1.25,1.25].forEach((dt,n)=>{
       tickElectric(dt);cs.room.updateWorldMatrix(true,true);
       cs.room.worldToLocal(cs.stick.localToWorld(tip.set(0,-1.05,0)));
       test(cs.stick.visible&&tip.distanceTo(cs.poles[n])<.12,'detector phase '+n+' '+tip.distanceTo(cs.poles[n]).toFixed(3));
     });
     tickElectric(3);test(cs.clamps.every(o=>o.visible)&&!cs.stick.visible,'earthing after the test');
   }
   tickElectric(powerScenes[i][2]);
 }
 test(board.innerText.includes('무인 방수'),'report');
 act('branch');tickElectric(6);test(cs.closed.visible&&!cs.stick.visible&&cs.clamps.every(o=>!o.visible),'no test without access');tickElectric(powerScenes[5][2]);tickElectric(powerScenes[6][2]);
 test(incident.demo.i===powerEnd&&incident.demo.unavailable&&!board.querySelector('[data-do=apply]'),'unavailable');
 closeRecord(true);test(!isolatedDemo&&scenario==='none','fail closed');
 ui('electricMenu').click();
 act('rewind');test(incident.demo.i===0,'restart');act('exit');
 test(!incident&&scenario==='none'&&!controlSet.room.visible&&!controlSet.field.visible,'close');
 setScenario('blade');infoEl.querySelector('.electricLink').click();
 for(let n=0;n<3;n++)act('next');tickElectric(2.25);
 test(incident.demo.i===3&&controlSet.keys[0].position.z<-.33,'operator reaches control');
 act('exit');
 test(!incident&&scenario==='blade'&&!isolatedDemo&&!controlSet.room.visible,'abort');
 setScenario('none');
 startGroundTransfer();
 ui('routePanel').querySelector('[data-cond=smoke]').click();
 test(rescuePaused&&rescueRoute==='ground'&&ui('playStage').disabled,'smoke hold');
 ui('endRescue').click();
 return 'PASS: 4 incidents, 12 retries, no water, transfer parked, grounded room, wide camera, two outside breakers, staged locks, three-phase test and blocked verification, smoke hold and restore';
};
"""
with sync_playwright() as pw:
    html = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf8")
    html = html.replace("animate();\n})();", CHECKS + "\n})();")
    browser = pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.route("**/index.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
    page.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
    page.goto("https://localhost/index.html",timeout=120000)
    print(page.evaluate("checkCases()"))
    assert not errors,errors
    browser.close()
