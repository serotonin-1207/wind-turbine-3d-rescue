"""Exercise real canvas wheel handlers with a deterministic simulation clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.checkZoom=function(){
  const el=renderer.domElement,r=el.getBoundingClientRect();
  function check(ok,why){if(!ok)throw Error(why);}
  function mount(p,t){
    manualCamera();stopOrbitInertia();
    camera.position.fromArray(p);controls.target.fromArray(t);controls.update();camera.updateMatrixWorld();
  }
  function wheel(d,mode=0,x=.87,y=.79){
    el.dispatchEvent(new WheelEvent('wheel',{deltaY:d,deltaMode:mode,bubbles:true,cancelable:true,
      clientX:r.left+r.width*x,clientY:r.top+r.height*y}));
  }
  function run(n=45,hz=60){
    for(let i=0;i<n;i++){
      stepWheelZoom(1/hz);
      if(!walk.active)controls.update();
    }
  }
  const ground=[[0,.65,120],[0,.28,0]],van=[[5.54,2.04,4.98],[0,1.11,0]];
  function measure(pair,d=-100,mode=0,hz=60){
    mount(...pair);
    const p=camera.position.clone(),t=controls.target.clone();
    wheel(d,mode);
    const instant=camera.position.distanceTo(p);
    run(1,hz);
    const first=camera.position.distanceTo(p);
    run(hz,hz);
    return {instant,first,total:camera.position.distanceTo(p),drift:controls.target.distanceTo(t)};
  }
  const low=measure(ground),near=measure(van),high=measure([CAMS.all.p,CAMS.all.t]);
  for(const result of [low,near,high]){
    check(result.instant===0&&result.first<result.total*.4,'instantaneous jump');
    check(result.drift<1e-7,'off-centre wheel displaced focus');
  }
  check(low.total>.09&&low.total<.16,'ground speed');
  check(near.total>.14&&near.total<.25,'vehicle speed');
  check(high.total>5&&high.total<10,'overview speed');
  for(const m of [measure(van,-3,1),measure(van,-1,2),measure(van,-100,0,30),measure(van,-100,0,144)])
    check(Math.abs(m.total-near.total)<.001,'wheel unit or frame rate');
  check(measure(van,-4).total<.012,'trackpad precision');
  mount(...ground);
  for(let i=0;i<40;i++)wheel(-1600);
  run(1);
  const before=camera.position.z;
  check(120-before<.08,'burst jump');
  wheel(100);run(1);
  check(camera.position.z>before,'reversal must brake');
  frameOverview();
  const framed=camera.position.clone();run();
  check(framed.distanceTo(camera.position)<1e-6,'preset inherited pending travel');
  mount([0,.501,10],[0,-4,0]);wheel(-120);run();
  check(camera.position.y>=.5-1e-7&&controls.target.y===-4,'ground displaced focus');
  for(const [start,d] of [[.35,-100],[360,100]]){
    // Set up above the hills, so the test only measures the orbit limit.
    mount([0,110,start],[0,110,0]);wheel(d);run();
    check(Math.abs(camera.position.z-start)<1e-6,'orbit bounds');
  }
  beginWalk();wheel(-100);run();
  const zoom=walk.zoom;
  check(zoom>.96&&zoom<.98,'third-person wheel');
  walk.first=true;wheel(-100);run();
  check(walk.zoom===zoom,'first-person wheel');
  return {low,near,high,zoom};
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
    page.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
    page.goto("https://localhost/index.html", timeout=120000)
    print(page.evaluate("checkZoom()"))
    browser.close()
