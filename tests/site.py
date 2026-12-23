"""Reproduce physical discontinuities and unsafe scene state changes in Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.siteCheck=function(){
 const expect=(ok,msg)=>{if(!ok)throw Error(msg)};
 const overlay=(z,d)=>{
   syncHazards();
   expect(zoneOn===z&&discOn===d&&zoneG.visible===z&&approachG.visible===d,'hazard visibility');
   for(const [key,val] of [['zone',z],['disc',d]]){
      expect(document.querySelector('[data-tgl='+key+']').getAttribute('aria-pressed')===String(val),'toggle '+key);
   }
 };
 overlay(true,true);
 document.querySelector('[data-tgl=zone]').click();overlay(false,true);
 document.querySelector('[data-tgl=disc]').click();overlay(false,false);
 setScenario('base');overlay(false,false);setScenario('none');
 toggleDroneRescue(true);toggleDroneRescue(false);overlay(false,false);
 ui('resetScene').click();overlay(true,true);
 infoEl.querySelector('.localBrief .localOpen').click();
 expect(ygGuide.open&&ygGuide.querySelectorAll('a[href^="tel:"]').length===5&&!ygGuide.querySelector('a[href="tel:119"]'),'guide');
 ui('ygDrill').click();syncHazards();expect(incident.demo&&!zoneG.visible&&!approachG.visible,'briefing to demo');
 closeRecord();overlay(true,true);
 const V=THREE.Vector3;
 const ray=new THREE.Raycaster(),point=new V();
 const hits=(mesh,x,y,z)=>{
    ray.set(point.set(x,y+.2,z),new V(0,-1,0));ray.far=.4;
    return ray.intersectObject(mesh,false).length;
 };
 liftCage.updateWorldMatrix(true,true);
 flangeBase.updateWorldMatrix(true,false);
 const flangeBox=new THREE.Box3().setFromObject(flangeBase,true);
 expect(Math.abs(flangeBox.min.y-.34)<.001&&Math.abs(flangeBox.max.y-.467)<.001,'foundation height');
 for(let x of [-.55,0,.55])expect(!hits(flangeBase,x,.46,2.36),'blocked sill');
 expect(hits(flangeBase,0,.46,-2.42),'rear anchor support');
 const c=liftCage.getWorldPosition(new V());
 const floor=liftCage.children.find(o=>o.position.y===-1.055);
 const bounds=new THREE.Box3().setFromObject(floor,true);
 expect(serviceDecks.length===5,'decks');
 for(const [i,plate] of serviceDecks.entries()){
   const y=towerLandings[i];
   expect(plate.parent,'detached deck');plate.updateWorldMatrix(true,false);
   for(let j=0;j<=8;j++)for(let k=0;k<=8;k++){
     const x=THREE.MathUtils.lerp(bounds.min.x,bounds.max.x,j/8);
     const z=THREE.MathUtils.lerp(bounds.min.z,bounds.max.z,k/8);
     expect(!hits(plate,x,y,z),'cabin obstruction '+[x,y,z]);
   }
   expect(hits(plate,0,y,.20)>0,'missing landing at '+y);
   for(const [x,z] of [[-.47,.47],[-.76,.76],[-.958,.562],[-.562,.958]])
     expect(!hits(plate,x,y,z),'ladder obstruction '+[x,y,z]);
 }
 expect(Math.abs(c.x-liftX)+Math.abs(c.z-liftZ)<1e-6,'cab vs rider');
 for(const [a,b] of fenceRuns){
   for(let k=0;k<=80;k++){
     const angle=a+(b-a)*k/80;
     expect(Math.abs(laneOffset(16.5*Math.cos(angle),16.5*Math.sin(angle)))>5.43,'fence across road');
   }
 }
 for(const [i,fan] of sprayDrone.userData.rotors.entries()){
   const other=sprayDrone.userData.rotors[(i+1)%8];
   const duct=sprayDrone.children.find(o=>o.geometry?.type==='TorusGeometry'&&o.position.distanceTo(fan.position)<.001);
   const {radius,tube}=duct.geometry.parameters;
   expect(fan.position.distanceTo(other.position)>2*(radius+tube),'overlapping ducts');
   for(let child of fan.children){
     child.geometry.computeBoundingSphere();
     expect(child.geometry.boundingSphere.radius<radius-tube,'fan clips duct');
   }
 }
 toggleDroneRescue(true);
 for(let t=0;t<=8;t+=.125){
   scoutDrone.position.y=TOWER_H+11+Math.sin(2.1*t+1)*.18;scoutDrone.rotation.z=Math.sin(t*1.6)*.04;
   syncScout(t);
   const start=scoutDrone.localToWorld(new V(0,-.365,0)),end=dropKit.localToWorld(new V(0,.36,0));
   expect(start.distanceTo(kitLine.localToWorld(new V(0,.5,0)))<1e-5,'winch');
   expect(end.distanceTo(kitLine.localToWorld(new V(0,-.5,0)))<1e-5,'kit');
   expect(scoutAim.distanceTo(thermalCone.localToWorld(new V(0,-5.5,0)))<1e-5,'thermal axis');
 }
 toggleDroneRescue(false);
 expect(discOn&&!selection.root&&!scoutG.visible,'scout exit');
 for(const fire of ['base','blade','nacelle']){
   setScenario(fire);setView('xray');goCam('van');goCam('pump');goCam('inside');beginWalk();
   expect(scenario===fire&&!walk.active&&!rotorOn&&!pNac.visible&&!p1.visible&&!p2.visible,'scene reset or worker');
   toggleDroneRescue(true);expect(!kitLine.visible&&!dropKit.visible,'kit on fire');
   toggleWater(true);toggleDroneWater(true);
   expect(!isolatedDemo&&waterOn===(fire==='base')&&droneWaterOn===(fire!=='base'),'direct preview');
   expect(!scoutG.visible&&jetPanel.classList.contains('preview'),'preview must stop scout');
   toggleWater(false);toggleDroneWater(false);
   setIsolation(true);if(fire==='base')toggleWater(true);else toggleDroneWater(true);
   expect(!scoutG.visible&&(waterOn||droneWaterOn),'simultaneous aircraft');
   setIsolation(false);expect(!waterOn&&!droneWaterOn,'failed to stop');
 }
 setScenario('none');beginWalk();
 arrive('base');expect(!liftGate.visible,'docked');
 walk.liftY=towerTop;arrive('base');expect(liftGate.visible,'remote cab gate');
 leaveWalk();
 ui('casesMenu').click();recordStep(1,1);
 expect(reportMark.visible&&Math.abs((reportMark.position.y-lower)*UNIT_M-12.192)<.001,'height');
 recordStep(2,1);
 const debris=new THREE.Box3().setFromObject(incident.debris,true);
 expect(Math.abs(debris.min.y-valleyHeight(-9,19))<1e-4&&!reportMark.visible,'debris contact or stale marker');
 clearRecord();
 expect(!incident.debris&&blades[0].visible,'blade restoration');
 return 'PASS: hazard defaults, guide, five deck openings, access road, rotors, 65 tether poses, fire interlocks, gate, incident height and debris';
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
    print(page.evaluate("siteCheck()"))
    assert not errors,errors
    browser.close()
