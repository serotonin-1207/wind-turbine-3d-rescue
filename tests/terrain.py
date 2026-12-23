"""Reproduce an uphill right drag and check rendered surfaces independently."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html = Path("index.html").read_text("utf8")
html = html.replace("return {open,frame,fit,get active()", """
window.buildProbe=()=>{
  setFilm(false);
  setStep(19);
  cam.position.set(103,2,134);nav.target.set(103,-.5,95);
  frame(0);
  return checkClearance(world,cam,'Graded terrain');
};
return {open,frame,fit,get active()""")
html = html.replace("animate();\n})();", """
function checkClearance(zone,eye,name){
  const p=eye.position,origin=new THREE.Vector3(p.x,220,p.z);
  const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0));
  const terrain=zone.getObjectByName(name);
  terrain.updateWorldMatrix(true,false);
  const hit=ray.intersectObject(terrain,false)[0];
  if(!hit)throw Error('No terrain at '+p.toArray());
  return p.y-hit.point.y;
}
window.startSlope=()=>{
  manualCamera();setLabels(false);
  camera.position.set(103,20,134);controls.target.set(103,15,95);controls.update();
};
window.slopeGap=()=>checkClearance(scene,camera,'Training meadow');
window.sampleTerrain=()=>{
  let min=Infinity;
  for(let x=-295;x<=295;x+=17)for(let z=-295;z<=295;z+=19){
    camera.position.set(x,.5,z);controls.target.set(x,.5,z-10);
    buildMode.guardView();
    min=Math.min(min,slopeGap());
    if(Math.abs(controls.target.y-camera.position.y)>.00001)throw Error('Pan changed pitch');
  }
  frameOverview();
  return min;
};
animate();
})();""")
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    q=browser.new_page(viewport={"width":1350,"height":805},device_scale_factor=.62)
    errors=[]
    q.on("pageerror",lambda error: errors.append(str(error)))
    q.set_default_timeout(90000)
    q.route("**/index.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
    q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
    q.goto("https://localhost/index.html",timeout=130000)
    q.locator("#loading").wait_for(state="detached")
    q.evaluate("startSlope()")
    q.mouse.move(680,475)
    q.mouse.down(button="right")
    q.mouse.move(680,100,steps=11)
    q.mouse.up(button="right")
    q.wait_for_timeout(1300)
    gap=q.evaluate("slopeGap()")
    assert .499<gap<.6,gap
    q.mouse.move(670,420)
    q.mouse.wheel(0,-1300)
    q.wait_for_timeout(800)
    assert q.evaluate("slopeGap()")>=.499
    q.mouse.down()
    q.mouse.move(805,200,steps=12)
    q.mouse.up()
    q.wait_for_timeout(700)
    assert q.evaluate("slopeGap()")>=.499
    minimum=q.evaluate("sampleTerrain()")
    assert minimum>.499,minimum
    q.locator("#buildTab").click()
    construction=q.evaluate("buildProbe()")
    assert construction>.499,construction
    assert not errors and not q.locator("#err").inner_text(),errors
    print('PASS: mouse pan, wheel, orbit, training grid, construction',gap,minimum,construction)
    browser.close()
