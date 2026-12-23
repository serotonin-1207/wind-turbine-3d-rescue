"""Render each fire and check nozzle alignment, interlocks and framing in Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.requestAnimationFrame=()=>0;
window.testEffects=function(){
  function check(ok,why){if(!ok)throw Error(why);}
  function click(selector){document.querySelector(selector).click();}
  function verifyDemo(){
    const fire=scenario;
    click('[data-tgl=isolation]');
    check(incident.demo.fire===fire,'same fire');
    for(let i=0;i<powerEnd;i++)tickElectric(powerScenes[i][2]);
    check(!isolatedDemo&&!droneWaterOn&&!waterOn,'manual confirmation');
    click('#incidentPanel [data-do=apply]');
    check(!incident&&scenario===fire&&isolatedDemo,'return to fire');
  }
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
  const truckClone=makePartClone(truck);
  check(!truck.getObjectByName('Pump bay').visible && truckClone.getObjectByName('Pump bay').visible,'pump bay cutaway');
  for(const name of ['nacelle','blade','base','none']){
    click('[data-scen='+name+']');
    if(name==='none')toggleWater(true);
    else{
      frame();check(!isolatedDemo&&!waterOn&&!droneWaterOn&&jetPanel.hidden,'initial fire state '+name);
      const previewAir=name!=='base';
      click(previewAir?'[data-tgl=droneWater]':'[data-tgl=water]');
      elapsed+=4;frame();
      const previewJet=previewAir?airJet:truckJet;
      check(!isolatedDemo&&previewJet.root.visible&&previewJet.u.front.value>=1,'direct preview '+name);
      check(fireFX.visible&&plume.sizeFX.value<originalFlame&&previewJet.u.landing.value.distanceTo(fireFX.position)<1e-5,'preview impact');
      check(!jetPanel.hidden&&jetPanel.textContent.includes('전원 미확인')&&!jetPanel.textContent.includes('격리 가정'),'preview status');
      check(alertEl.textContent.includes('감전 위험'),'missing warning');
      click('[data-shot=stop]');check(!waterOn&&!droneWaterOn&&!isolatedDemo,'stop preview');
      verifyDemo();
      check(isolatedDemo&&!waterOn&&!droneWaterOn,'assumption alone must not spray');
      click(name==='base'?'[data-tgl=water]':'[data-tgl=droneWater]');
    }
    frame();
    const air=name==='nacelle'||name==='blade';
    const jet=air?airJet:truckJet,socket=air?airSocket:jetSocket;
    const u=jet.u;
    check(waterOn===!air&&droneWaterOn===air,'dispatch '+name);
    check(airJet.root.visible===air&&truckJet.root.visible===!air,'single jet');
    if(name!=='none'){
      check(fireFX.visible&&fireLight.intensity>0&&!rotorOn,'fire '+name);
      check(fireFX.position.distanceTo(FIRE_POS[name])<1e-5,'source '+name);
      if(name==='blade')check(wingIgnition().distanceTo(fireFX.position)<1e-5,'blade skin');
      check(u.landing.value.distanceTo(fireFX.position)<1e-5,'landing '+name);
      if(air)toggleWater(true);else toggleDroneWater(true);
      check(waterOn===!air&&droneWaterOn===air,'no mismatched equipment');
    }
    check(u.front.value<1,'no instant impact');
    elapsed+=4;frame();aligned(jet,socket);
    check(!jetPanel.hidden&&u.front.value>=1,'flow');
    if(name!=='none')check(plume.sizeFX.value<originalFlame,'flame response');
    if(air){
      elapsed+=.82;frame();aligned(jet,socket);
      feedLines.forEach(line=>{
        const point=line.lead.localToWorld(new THREE.Vector3(0,.5,0));
        check(point.distanceTo(line.plug.getWorldPosition(new THREE.Vector3()))<1e-4,'tether');
      });
    }
    for(let i=0;i<=20;i++){
      let t=i/20,p=u.outlet.value.clone().lerp(u.landing.value,t);
      p.y+=4*t*(1-t)*u.lift.value;
      let v=p.project(camera);
      check(Math.abs(v.x)<1&&Math.abs(v.y)<.76,'arc framing '+name);
    }
    for(const k of ['source','impact','arc','compare']){
      const b=jetPanel.querySelector('[data-shot='+k+']');
      if(!b.hidden){b.click();check(camTween&&camTween.toP.length()>0,'shot '+k);}
    }
    if(name!=='none'){
      check(jetPanel.textContent.includes('격리 가정')&&!jetPanel.classList.contains('preview'),'isolated caption');
      click('[data-tgl=isolation]');
      check(!isolatedDemo&&!waterOn&&!droneWaterOn&&jetPanel.hidden,'reset electrical assumption');
      verifyDemo();click(air?'[data-tgl=droneWater]':'[data-tgl=water]');check(air?droneWaterOn:waterOn,'equipment selected');
    }
    click('[data-shot=stop]');check(!waterOn&&!droneWaterOn&&jetPanel.hidden,'stop');
  }
  setScenario('none');toggleRope(true);toggleWater(true);toggleDroneWater(true);
  check(!waterOn&&!droneWaterOn,'rescue interlock');toggleRope(false);
  setScenario('nacelle');
  click('#resetScene');frame();
  check(!fireFX.visible&&!fireLight.intensity&&!airJet.root.visible&&!truckJet.root.visible,'reset');
  setScenario('nacelle');
  click('[data-tgl=droneWater]');
  return 'PASS: direct preview, electrical state, trajectories, nozzle tracking, switch, stop and reset';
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
    page.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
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
