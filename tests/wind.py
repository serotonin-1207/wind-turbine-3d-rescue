"""Offline repeatable wind and multi-touch checks in mobile Chrome."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

html = Path("index.html").read_text("utf8").replace(
    "animate();\n})();", "window.probe=s=>eval(s);animate();\n})();")
observation = dict(station=252, direction=90, speedMs=7,
                   observedAt=(datetime.now(timezone.utc)-timedelta(minutes=12)).isoformat())
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    q=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,
                 reduced_motion="no-preference",device_scale_factor=.85)
    q.set_default_timeout(80000)
    errors=[]
    q.on('pageerror',lambda e:errors.append(str(e)))
    q.route("**/index.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
    q.route("**/yeonggwang.json",lambda r:r.fulfill(json=observation,headers={"Access-Control-Allow-Origin":"*"}))
    q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
    q.goto("https://example.test/index.html",timeout=135000)
    q.locator("#loading").wait_for(state="detached")
    def js(s):return q.evaluate("s=>probe(s)",s)
    def wait(s):q.wait_for_function("s=>probe(s)",arg=s,timeout=30000)
    wait("weather.speed===7&&Math.abs(nacelle.rotation.y-Math.PI/2)<.002")
    assert js("""windFlow.value.x<-.999 && Math.abs(weather.omega-.77)<1e-6 &&
      Math.abs(rotor.position.x-HUB_Z)<.003 && approachG.rotation.y===rotor.rotation.y &&
      plume.airDir===windFlow && plume.airLoad===windLoad &&
      rotor.localToWorld(new THREE.Vector3(0,0,1)).distanceTo(
        nacelle.localToWorld(shaftPoint(0,0,1)))<.002""")
    js("setScenario('blade');window.stopped=rotor.rotation.z")
    q.locator("#windChip").tap()
    q.locator("#windManual").tap()
    q.locator("#windFrom").select_option("270")
    q.locator("#windSpeed").fill("12")
    wait("weather.speed===12&&windFlow.value.x>.999")
    assert js("rotor.rotation.z===window.stopped&&!rotorOn&&fireFX.position.distanceTo(wingIgnition())<.001")
    q.locator("#windSpeed").fill("0")
    wait("windLoad.value===0&&weather.omega===0")
    # 정온: 풍속 옆 버튼으로 일정하게 돌리고 멈춘다
    q.locator("#windClose").tap()
    run=q.locator("#windRun")
    run.tap()
    assert js("!rotorOn&&!spinDemo"),"화재 중에는 돌지 않는다"
    js("setScenario('none');setRotor(false)")
    assert run.inner_text()=="돌리기"
    reading=q.locator("#windText").inner_text()
    run.tap()
    wait("spinDemo&&Math.abs(spinRate-DEMO_SPIN)<.01")
    js("window.stopped=rotor.rotation.z")
    wait("rotor.rotation.z<window.stopped-.3")
    assert run.inner_text()=="시연 멈춤" and q.locator("#windText").inner_text()==reading
    run.tap()
    assert js("window.stopped=rotor.rotation.z,!rotorOn&&!spinDemo")
    q.wait_for_timeout(400)
    assert js("rotor.rotation.z===window.stopped") and run.inner_text()=="돌리기"
    run.tap()
    q.locator("#windChip").tap()
    q.locator("#windSpeed").fill("26")
    wait("weather.gale&&spinRate===0&&!spinning()")
    q.locator("#windSpeed").fill("12")
    wait("weather.speed===12")
    js("setRotor(false);toggleSpin()")
    assert js("rotorOn&&!spinDemo&&spinShown==='멈추기'"),"바람이 충분하면 바람대로 돈다"
    js("setScenario('blade')")
    print("Run button OK",flush=True)
    observation['station']=100
    q.locator("#windAuto").tap()
    wait("ui('windStatus').textContent.includes('실패') && weather.speed===7")
    q.locator("#windClose").tap()
    print("Wind axis, turbine alignment, hazard ring, ignition, calm and fallback OK",flush=True)
    js("setScenario('none');frameOverview();setLabels(false)")
    c=q.context.new_cdp_session(q)
    def touch(event,*points):
        c.send("Input.dispatchTouchEvent",{"type":"touch"+event,"touchPoints":[
            dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]})
        q.wait_for_timeout(100)
    box=q.locator("#joy").bounding_box()
    x,y=box["x"]+box["width"]*.73,box["y"]+box["height"]*.38
    touch("Start",(x,y))
    assert js("!!thumb&&!joyVec.x&&!joyVec.y")
    touch("Move",(x,y-21))
    assert js("joyVec.y<-.05&&joyVec.y>-.6&&!joyVec.x")
    touch("Start",(x,y-21),(280,400))
    touch("Move",(x,y-21),(310,400))
    assert js("!!thumb&&viewTouches.size===1&&!touchPair")
    touch("End")
    assert js("!thumb&&!joyVec.y&&!viewTouches.size")
    js("frameOverview();window.radius=camera.position.distanceTo(controls.target);window.before=camera.position.clone()")
    touch("Start",(105,420),(255,420))
    touch("Move",(80,420),(280,420))
    touch("End")
    assert js("camera.position.distanceTo(controls.target)<window.radius*.94")
    js("window.before=camera.position.clone();window.radius=camera.position.distanceTo(controls.target)")
    touch("Start",(115,420),(265,420))
    touch("Move",(115,402),(265,402))
    touch("Move",(115,375),(265,375))
    touch("End")
    assert js("camera.position.distanceTo(window.before)>.2&&Math.abs(camera.position.distanceTo(controls.target)-window.radius)<.01")
    js("camera.position.set(1,63,4);controls.target.set(1,63,-40);controls.update();window.before=camera.position.clone()")
    touch("Start",(250,407))
    touch("Move",(295,407))
    touch("End")
    assert js("camera.position.distanceTo(window.before)<.01 && Math.abs(controls.target.x-1)>.2")
    assert not errors and not js("ui('err').textContent"),errors
    print("PASS: stick edge, two-thumb look, pinch, pan, release, close rotation")
    b.close()
