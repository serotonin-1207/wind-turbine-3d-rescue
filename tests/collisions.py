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
    rescueCond.conscious = route === 'lift';
    setRescueVersion(route === 'external' ? 'B' : 'A', {turnOn:true, cam:true});
    expect(rescueRoute === route, route);
  }
  start('internal');
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const rear = (x,z) => rearSpace(x,z).setY(AMB_POS.y+.972);
  const sweep = (id,a,b,tag,yaw) => {
    const actual = physics.test(id,a,b,yaw);
    expect(actual === tag, id+' expected '+tag+' got '+actual);
  };
  sweep('litter',v(-1.22,31,0),v(-1.22,21,0),'타워 발판');
  sweep('litter',v(0,31,0),v(0,21,0),'');
  sweep('guide',v(0,11,0),v(-4,11,0),'타워 벽');
  sweep('guide',v(6,3,1),v(6,-3,1),'지면');
  sweep('guide',v(18,.4,2.5),v(26,.4,2.5),'펌프차');
  sweep('litter',rear(0,-4),rear(0,1.4),'구급차 후문',AMB_YAW);
  tailgate.rotation.x=1.67;
  sweep('litter',rear(0,-4),rear(0,1.4),'',AMB_YAW);
  sweep('litter',rear(0,-4).setY(.97),rear(0,1.4).setY(.97),'환자실 레일',AMB_YAW);
  sweep('litter',rear(3,1.3),rear(0,1.3),'구급차 측벽',AMB_YAW);
  toggleRope(false);

  for (const route of ['internal','lift','external']) {
    start(route);
    for (let i=0;i<620&&!rescuePaused;i++) updateRescue(.23,0);
    expect(rescueT===rescueDuration && !physics.stats.blocks,route+' did not finish');
    toggleRope(false);
  }
  start('internal');
  ui('checkGate').click();
  for (let i=0;i<70&&!rescuePaused;i++) updateRescue(.08,0);
  expect(gateStopped && physics.stats.last.includes('구급차 후문'),'gate failed to stop litter');
  ui('playStage').click();
  for (let i=0;i<300&&!rescuePaused;i++) updateRescue(.08,0);
  expect(!gateStopped && rescueT===rescueDuration,'failed to load after opening gate');
  toggleRope(false);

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
    expect(mission.phase==='done' && physics.stats.blocks===blocked,'team '+mission.phase);
    leaveWalk();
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
  return 'PASS: sweeps, 3 demos, rear gate stop and restart, 6 missions, entrance and roof round trip';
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
