"""Run the standalone simulator with controlled time in local Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

# Inject checks only into the in-memory test page, inside the application's closure.
CHECKS = r"""
window.checkCollisions = function () {
  function expect(ok, label) {
    if (!ok) throw new Error(label + ' / ' + JSON.stringify(physics.stats));
  }
  function start(route) {
    startGroundTransfer();
    expect(rescueRoute === route, route);
  }
  const casualty=maintenanceWorker();
  const floor=liftCage.children.find(o=>o.position.y===-1.055);
  const floorSize=new THREE.Box3().setFromObject(floor).getSize(new THREE.Vector3());
  const bounds=new THREE.Box3();
  for(const o of stretcher.children)if(o.name.startsWith('basket / '))bounds.expandByObject(o);
  const basket=bounds.getSize(new THREE.Vector3());
  const diagonal=Math.hypot(floorSize.x,floorSize.z);
  expect(diagonal.toFixed(2)==='1.39' && basket.z.toFixed(2)==='2.20' && basket.z>diagonal,
    'flat basket vs lift '+JSON.stringify({basket,floorSize}));
  // Pose two characters independently even though both draw the same Bob geometry.
  function garment(actor, name) {
    let piece;
    actor.traverse(o=>{
      if(o.name===name && o.morphTargetInfluences && !piece)piece=o;
    });
    expect(piece && piece.geometry.morphAttributes.normal.length>=2,'missing cloth '+name);
    piece.onBeforeRender();
    return piece;
  }
  const sleeve=garment(p1,'Bob / ffFore'),other=garment(p2,'Bob / ffFore');
  const first=other.morphTargetInfluences[0];
  expect(sleeve.geometry===other.geometry && sleeve.morphTargetInfluences!==other.morphTargetInfluences,'rig isolation');
  const elbow=p1.userData.parts.elbowL,rest=elbow.rotation.x;
  elbow.rotation.x=-1.45;sleeve.onBeforeRender();
  expect(sleeve.morphTargetInfluences[0]>first+.3 && other.morphTargetInfluences[0]===first,'flex sleeve');
  elbow.rotation.x=rest;
  for (const actor of [p1,casualty]) {
    const coat=garment(actor,actor===p1?'Bob / ffBody':'Bob / ptBody');
    const leg=garment(actor,actor===p1?'Bob / ffShin':'Bob / ptShin');
    let lo=1,hi=-1,bend=0;
    for(let n=0;n<20;n++){
      demoStride(actor,n*.05,1,0);
      coat.onBeforeRender();leg.onBeforeRender();
      const swing=coat.morphTargetInfluences[2];
      lo=Math.min(swing,lo);hi=Math.max(swing,hi);
      bend=Math.max(bend,leg.morphTargetInfluences[0]);
    }
    expect(hi-lo>1.5 && bend>.24,'coat and knee response');
    demoStride(actor,0,0,0);
  }
  // The flat part of stance must stay planted while the torso moves.
  for(const g of [p1,casualty]){
    let anchor,prev,maxSlip=0,peakLift=0,maxTurn=0;
    const backup=g.position.clone(),rotation=g.rotation.clone();
    g.rotation.set(0,0,0);
    for(let n=0;n<=160;n++){
      const advance=n/160*1.106*g.scale.y;
      g.position.set(0,0,advance);demoStride(g,advance,1,0);
      const b=g.userData.parts.bootL;
      const contact=b.localToWorld(new THREE.Vector3(0,-.106,0));
      if(n>=20&&n<=56){
        if(!anchor)anchor=contact.clone();
        maxSlip=Math.max(maxSlip,anchor.distanceTo(contact));
      }
      peakLift=Math.max(peakLift,contact.y);
      let knee=g.userData.parts.shinL.rotation.x;
      if(n)maxTurn=Math.max(maxTurn,Math.abs(knee-prev));
      prev=knee;
    }
    expect(maxSlip<.0001 && peakLift>.058 && maxTurn<.16,'sole drift, swing and knee continuity '+[maxSlip,peakLift,maxTurn]);
    g.position.copy(backup);g.rotation.copy(rotation);demoStride(g,0,0,0);
  }
  start('ground');
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const rear = (x,z) => rearSpace(x,z).setY(AMB_POS.y+.972);
  const sweep = (id,a,b,tag,yaw) => {
    const actual = physics.test(id,a,b,yaw);
    expect(actual === tag, id+' expected '+tag+' got '+actual);
  };
  expect(stretcher.position.y<1.4,'ground handover only');
  sweep('litter',v(0,5,0),v(0,.35,0),'기초');
  sweep('guide',v(0,11,0),v(-4,11,0),'타워 벽');
  sweep('guide',v(6,3,1),v(6,-3,1),'지면');
  sweep('guide',v(18,.4,2.5),v(26,.4,2.5),'펌프차');
  sweep('litter',rear(0,-4),rear(0,1.4),'구급차 후문',AMB_YAW);
  tailgate.rotation.x=1.67;
  sweep('litter',rear(0,-4),rear(0,1.4),'',AMB_YAW);
  sweep('litter',rear(0,-4).setY(.97),rear(0,1.4).setY(.97),'',AMB_YAW);
  sweep('litter',rear(3,1.3),rear(0,1.3),'구급차 측벽',AMB_YAW);
  toggleRope(false);

  for (const route of ['ground']) {
    start(route);
    const subject=stretcher;
    const entry=subject.position.clone();
    updateRescue(.5,0);
    expect(entry.distanceTo(subject.position)>.01,route+' no visible motion in first half-second');
    expect(rescueStageIdx===0&&parseFloat(stageBarEl.style.width)>0,'intro and progress');
    ui('playStage').click();
    const pausedAt=rescueT;
    ui('demoSpeed').click(); updateRescue(.3,0);
    expect(demoRate===1.5&&rescueT===pausedAt,'speed resumed paused demo');
    ui('demoSpeed').click();ui('playStage').click();
    expect(demoRate===2&&!rescuePaused,'resume at double speed');
    const seen=new Set([0]);
    for (let i=0;i<620&&!rescuePaused;i++){updateRescue(.23,0);seen.add(rescueStageIdx);}
    expect(seen.size===ROUTE_STAGES[route].length,route+' missed stage '+rescueT+' '+JSON.stringify(physics.stats));
    ui('demoSpeed').click();ui('demoSpeed').click();
    expect(demoRate===1,'return to normal');
    expect(rescueT===rescueDuration && !physics.stats.blocks,route+' did not finish '+rescueT+' '+JSON.stringify(physics.stats));
    toggleRope(false);
  }
  start('ground');
  ui('checkGate').click();
  for (let i=0;i<70&&!rescuePaused;i++) updateRescue(.08,0);
  expect(gateStopped && physics.stats.last.includes('구급차 후문'),'gate failed to stop litter');
  ui('playStage').click();
  for (let i=0;i<300&&!rescuePaused;i++) updateRescue(.08,0);
  expect(!gateStopped && rescueT===rescueDuration,'failed to load after opening gate');
  toggleRope(false);

  for(const route of ['ground']){
    start(route);
    let prev,park;
    rescuePaused=true;
    for(let j=700;j<=1000;j++){
      rescueT=rescueDuration*j/1000; updateRescue(0,0);
      expect(stretcher.visible && cotDeck.visible,'wrong transport '+route);
      const subject=stretcher;
      if(prev)expect(subject.position.distanceTo(prev)<.24,route+' discontinuity '+j);
      prev=subject.position.clone();
      if(!park)park=cotDeck.position.clone();
      if(j<882)expect(park.distanceTo(cotDeck.position)<.00001,'moving parked cot');
      if(j>=882)expect(Math.abs(stretcher.position.distanceTo(cotDeck.position)-.064)<1e-5,'basket left pad');
    }
    const end=prev.clone().sub(AMB_REAR);
    expect(end.dot(AMB_FRONT)>1.3 && tailgate.rotation.x===0,'failed to board');
    expect(cotEnds[0][0].position.y>-.26,'undercarriage still extended');
    toggleRope(false);
  }
  // Check both inside hands, the rear handles and the sole clearance on turns.
  for(const type of ['ground']){
    start(type);
    let peak=0,feet=0;
    for(let j=704;j<=865;j++){
      rescueT=rescueDuration*j/1000;rescuePaused=true;updateRescue(0,0);
      for(const [g,d] of [[groundTeam[0],-1],[rescuer1,1],[groundTeam[1],0]]){
        for(const [key,k] of [['L',-1],['R',1]]){
          const boot=g.userData.parts['boot'+key];
          for (let pos of [-.088,.194]){
            const shoe=boot.localToWorld(new THREE.Vector3(0,-.106,pos));
            feet=Math.min(feet,shoe.y-g.position.y);
          }
          if(d===k)continue;
          const glove=g.userData.parts['elbow'+key].localToWorld(new THREE.Vector3(0,-.382,0));
          const grip=stretcher.localToWorld(new THREE.Vector3(d?d*.371:k*.192,.158,d?.419:-1.069));
          const err=glove.distanceTo(grip);
          peak=Math.max(peak,err);
        }
      }
    }
    expect(peak<.01 && feet>-.006 && !gateStopped,type+' grip or boot placement');
    toggleRope(false);
  }

  const blocked=physics.stats.blocks;
  for (const dt of [.016,.05,.08]) for (const side of [-1,1]) {
    beginMission();
    assistWalk=true;
    document.body.classList.add('move-on');
    mission.side=side;
    mission.actors[3].x=side*1.19;
    for (let n=0;n<6500;n++) {
      stepMission(dt);
      const phase=mission.phase;
      if (['approach','search','escort','handover'].includes(phase)) {
        if (!walk.guide && mission.ready) missionAction('f');
        else if (!walk.guide) goToDestination(phase==='search' && side===1 ? 1 : 0);
      } else if (['found','readyUp','readyDown'].includes(phase)) missionAction('f');
      else if (phase==='done') break;
    }
    expect(mission.phase==='done' && mission.entry?.seat===1 && tailgate.rotation.x===0 && physics.stats.blocks===blocked,'team '+mission.phase);
    leaveWalk();
  }

  // The manual approach can finish anywhere across the threshold, including
  // directly in front of the doors. Test F and the same button used on touch.
  function manualEntry(dt,side,offset,forward){
    beginMission();
    assistWalk=false;
    document.body.classList.add('move-on');
    mission.side=side; mission.actors[3].x=side*1.19;
    for(let i=0;i<4100&&mission.phase!=='escort';i++){
      const p=mission.phase;
      if(p==='approach'||p==='search'){
        assistWalk=true;
        if(!walk.guide && mission.ready)missionAction('f');
        else if(!walk.guide)goToDestination(p==='search'&&side===1?1:0);
      }else if(['readyUp','found'].includes(p))missionAction('f');
      stepMission(dt);
    }
    assistWalk=false;
    expect(mission.phase==='escort','enter escort');
    moveKeys.arrowup=true;
    for(let j=0;j<forward/dt;j++)stepMission(dt);
    moveKeys={}; moveKeys[side===1?'d':'a']=true;
    for(let j=0;j<offset/dt;j++)stepMission(dt);
    moveKeys={};stepMission(dt);
    const info=JSON.stringify([walk.x,walk.z,mission.ready,ui('walkDistance').textContent,ui('act').disabled]);
    expect(mission.ready && ui('walkDistance').textContent==='도착' && !ui('act').disabled,info);
    if(side===1)ui('act').click();
    else window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',key:'f'}));
    for(let j=0;j<8/dt;j++)stepMission(dt);
    expect(mission.phase==='readyDown' && physics.stats.blocks===blocked,'board '+info+' '+mission.phase);
    leaveWalk();
  }
  for(const side of [-1,1])for(const offset of [0,1.19,2.5]){
    manualEntry(.05,side,offset,6.6);
    manualEntry(.08,side,offset,4.08);
  }

  function run(n) { for(let i=0;i<n;i++) stepWalk(.033); }
  function act(n,key='f') { doWalk(key); run(n); }
  function walkTo(n) { goToDestination(0); run(n); }
  function startWalk() {
    beginWalk();
    ui('walkPrefs').hidden=true;
    document.body.classList.add('move-on');
    assistWalk=true;
  }
  startWalk();
  walk.x=0; walk.z=2.73; run(2);
  act(45);
  expect(walk.openness===1 && walk.z>=3.79,'door swing clearance');
  act(55);
  expect(walk.mode==='base','door entry');
  leaveWalk();
  startWalk();
  walkTo(135); act(20); act(55); act(45); act(550);
  expect(walk.mode==='landing','lift exit');
  act(52); act(75); act(40); act(195);
  expect(walk.mode==='deck','nacelle');
  walkTo(210); act(50); act(140); act(40); act(190);
  expect(walk.mode==='roof','roof');
  act(50); act(115); act(43,'r'); act(144,'r');
  walkTo(195); act(52); act(205); act(49,'r'); act(110,'r');
  act(50,'r'); act(1370); act(75,'b');
  expect(walk.mode==='yard' && !physics.stats.hits,'return from roof');
  leaveWalk();
  return 'PASS: planted feet, continuous knees, joint-driven clothing, sweeps, continuity through folded cot loading, basic lift clearance, speed changes, ground transfer stages, carrying grips and soles, rear gate stop and restart, 6 missions, 12 manual lift approaches, entrance and roof round trip';
};
"""

with sync_playwright() as playwright:
    source = Path(__file__).resolve().parents[1] / "index.html"
    html = source.read_text(encoding="utf8")
    marker = "animate();\n})();"
    assert html.count(marker) == 1
    html = html.replace(marker, CHECKS + "\n})();")
    browser = playwright.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.route("**/index.html", lambda route: route.fulfill(
        body=html, content_type="text/html; charset=utf-8"))
    page.goto("https://localhost/index.html", timeout=120000)
    print(page.evaluate("checkCollisions()"))
    browser.close()
