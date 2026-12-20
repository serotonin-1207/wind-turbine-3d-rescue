"""Render each fire and check nozzle alignment, interlocks and framing in Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.requestAnimationFrame=()=>0;
window.testEffects=function(){
  function check(ok,why){if(!ok)throw Error(why);}
  function click(selector){document.querySelector(selector).click();}
  function frame(){
    lastFrame=performance.now()-32; animate();
    check(!errBox.textContent,errBox.textContent);
  }
  function aligned(jet,socket){
    const u=jet.u;
    const dir=u.landing.value.clone().sub(u.outlet.value);
    dir.y+=4*u.lift.value;
    check(socket.getWorldDirection(new THREE.Vector3()).dot(dir.normalize())>.99999,'nozzle tangent');
    check(socket.getWorldPosition(new THREE.Vector3()).distanceTo(u.outlet.value)<.0001,'jet origin');
  }
  for(const name of ['nacelle','blade','base']){
    click('[data-scen='+name+']'); frame();
    check(fireFX.visible&&fireLight.intensity>0&&!rotorOn,'flame '+name);
    check(fireFX.position.distanceTo(FIRE_POS[name])<.001,'source '+name);
  }
  toggleWater(true);toggleDroneWater(true);
  check(!waterOn&&!droneWaterOn&&jetPanel.hidden,'electrical interlock');
  for(const name of ['none','nacelle','blade']){
    setScenario(name); click('[data-tgl=water]');frame();
    check(truckJet.u.front.value<1,'no instant impact');
    elapsed+=4;frame();aligned(truckJet,jetSocket);
    check(waterOn&&truckJet.root.visible&&!jetPanel.hidden&&truckJet.u.front.value>=1,'flow');
    const u=truckJet.u;
    for(let i=0;i<=20;i++){
      let t=i/20,p=u.outlet.value.clone().lerp(u.landing.value,t);
      p.y+=4*t*(1-t)*u.lift.value;
      check(name==='none'||p.y<FIRE_POS[name].y,'height comparison');
      let v=p.project(camera);
      check(Math.abs(v.x)<1&&Math.abs(v.y)<.76,'arc framing '+name);
    }
    for(const k of ['source','impact','arc','compare']){
      const b=jetPanel.querySelector('[data-shot='+k+']');
      if(!b.hidden){b.click();check(camTween&&camTween.toP.length()>0,'shot '+k);}
    }
    if(name==='nacelle'){
      toggleDroneWater(true); frame();
      check(!waterOn&&!truckJet.root.visible&&airJet.root.visible&&!rotorOn,'switch to drone');
      aligned(airJet,airSocket);elapsed+=2;frame();aligned(airJet,airSocket);
    }
    click('[data-shot=stop]');check(!waterOn&&!droneWaterOn&&jetPanel.hidden,'stop');
  }
  click('#resetScene');frame();
  check(!fireFX.visible&&!fireLight.intensity&&!airJet.root.visible&&!truckJet.root.visible,'reset');
  setScenario('nacelle');toggleWater(true);
  return 'PASS: flames, electrical interlock, trajectories, nozzle tracking, switch, stop and reset';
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
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda msg: errors.append(msg.text[:600]) if msg.type == "error" else None)
    page.goto("https://localhost/index.html", timeout=120000)
    print(page.evaluate("testEffects()"))
    for width, height in [(320,640),(390,844),(844,390),(1280,720)]:
        page.set_viewport_size(dict(width=width,height=height))
        panel=page.locator("#jetPanel")
        panel.wait_for(state="visible")
        box=panel.bounding_box()
        assert box["x"]>=0 and box["x"]+box["width"]<=width,box
        for button in panel.locator("button:visible").all():
            button.click(trial=True,timeout=4000)
    assert not errors,errors
    print("PASS: buttons accessible at four screen sizes, no Chrome rendering errors")
    browser.close()
