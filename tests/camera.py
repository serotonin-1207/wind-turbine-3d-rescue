"""Camera input regression checks with Chrome events and a fixed step clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
document.getElementById('loading').remove();
window.inputTest={
  mount(h=2,r=8,z=r){
    manualCamera();stopOrbitInertia();
    camera.position.set(0,h,z);controls.target.set(0,h,z-r);controls.update();camera.updateMatrixWorld();
  },
  step(n=1,hz=60){
    for(let i=0;i<n;i++){
      if(walk.active){turnWalker(1/hz);continue;}
      stepMouseTurn(1/hz);stepWheelZoom(1/hz);
      updateKeyboardMove(1/hz);controls.update();
    }
    return this.state();
  },
  state(){
    return {eye:camera.position.toArray(),focus:controls.target.toArray(),
      yaw:controls.getAzimuthalAngle(),walkYaw:walk.yaw,combined:combinedLook};
  },
  gear(r=3){
    manualCamera();setView('xray');controls.target.set(0,63,1.5);camera.position.set(r,63.35,1.5);
    controls.update();camera.updateMatrixWorld();scene.updateMatrixWorld(true);
  },
  selected(){return selection.part;},
  isolated(){return iso.active;},
  walk(){beginWalk();walk.yaw=0;},
  reset(){frameOverview();},
  flying(){return !!camTween;},
  quality(){return [ultra,renderer.getPixelRatio(),sun.shadow.mapSize.x];}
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
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    run = page.evaluate
    mouse, keys = page.mouse, page.keyboard

    def travel(height, radius, key="d", hz=60):
        # Use the level apron to isolate acceleration from changing hill elevations.
        # The high-altitude test needs clearance from the nacelle as well.
        run(f"inputTest.mount({height},{radius},{17 if height<50 else radius})")
        keys.down(key)
        end = run(f"inputTest.step({hz},{hz})")
        keys.up(key)
        assert abs(run("inputTest.step(5)")["eye"][0] - end["eye"][0]) < 1e-7
        return end["eye"][0]

    def drag():
        mouse.move(700, 415)
        assert run("document.elementFromPoint(700,415).tagName") == "CANVAS"
        mouse.down()
        mouse.move(760, 415)
        immediate = run("inputTest.state()")
        first = run("inputTest.step()")
        settled = run("inputTest.step(30)")
        mouse.up()
        return immediate, first, settled

    # A second click can select the tower, but it must not start a flight.
    run('inputTest.mount(8,18)')
    before = run('inputTest.state()')
    page.keyboard.down("Control")
    page.keyboard.down("Shift")
    after = run('inputTest.step(60)')
    page.keyboard.up("Shift")
    page.keyboard.up("Control")
    assert abs(after["eye"][1]-before["eye"][1])<1e-6 and abs(after["focus"][1]-before["focus"][1])<1e-6
    run('inputTest.mount(8,18)')
    assert run("document.elementFromPoint(640,360).tagName") == "CANVAS"
    before = run("inputTest.state()")
    mouse.dblclick(640, 360)
    after = run("inputTest.step(30)")
    assert not run("inputTest.flying()")
    for field in ('eye', 'focus'):
        assert max(abs(x-y) for x,y in zip(before[field],after[field]))<1e-6
    page.locator('[aria-controls="tgls"]').click()
    quality = page.locator('[data-tgl="quality"]')
    high = run("inputTest.quality()")
    quality.click()
    low = run("inputTest.quality()")
    assert high[0] and not low[0] and low[1] < high[1]
    quality.click()
    assert run("inputTest.quality()") == high
    page.locator('[aria-controls="tgls"]').click()
    print("PASS: double-click preserves camera and target, quality toggle restores resolution")

    speeds = [travel(y, 120) for y in (.5, 2, 10, 20, 50)]
    assert 2 < speeds[0] < speeds[1] < 4 < speeds[2] < speeds[3] < speeds[4],speeds
    assert abs(speeds[4] - 46) < 1e-6
    assert abs(travel(2, 120, "ArrowRight", 30) - speeds[1]) < 1e-6
    keys.down("Shift")
    assert abs(travel(2, 120) - 2.6 * speeds[1]) < 1e-6
    keys.up("Shift")

    def check_turn(samples, field="yaw"):
        a, b, c = [abs(sample[field]) for sample in samples]
        assert a < 1e-6 and 0 < b < .06 and .15 < c < .21, (a, b, c)

    run("inputTest.mount()")
    orbit = drag()
    check_turn(orbit)
    assert orbit[-1]["focus"] == [0, 2, 0]
    run("inputTest.mount(2,120)")
    assert abs(drag()[-1]["eye"][0]) < 4
    run("inputTest.mount()")
    keys.down("w")
    combined = drag()
    keys.up("w")
    check_turn(combined)
    assert combined[1]["combined"] and abs(combined[1]["eye"][0]) < .01

    run("inputTest.mount()")
    mouse.move(700, 415)
    mouse.down()
    mouse.move(760, 415)
    angle = run("inputTest.step()")["yaw"]
    mouse.move(740, 415)
    assert run("inputTest.step()")["yaw"] > angle
    mouse.up()
    run("inputTest.reset()")
    before = run("inputTest.state()")
    assert abs(run("inputTest.step(30)")["yaw"] - before["yaw"]) < 1e-7

    run('inputTest.gear()')
    mouse.move(640,360)
    mouse.wheel(0,-220)
    page.wait_for_timeout(120)
    first=run('inputTest.step(10)')
    mouse.click(640,360)
    mouse.down()
    mouse.move(643,357)
    after=run('inputTest.step(16)')
    mouse.up()
    assert run('inputTest.selected()') and not run('inputTest.flying()')
    for field in ('eye','focus'):
        assert max(abs(x-y) for x,y in zip(first[field],after[field]))<1e-6
    mouse.move(640,360)
    mouse.down()
    heights=[]
    for offset in [25,44,65,100]:
        mouse.move(640,360-offset)
        heights.append(run('inputTest.step(10)')['eye'][1])
    mouse.up()
    assert all(b<a for a,b in zip(heights,heights[1:])),heights
    assert not run('inputTest.isolated()') and not run('inputTest.flying()')
    for key in ['ArrowRight','d','q','w']:
        run('inputTest.gear()')
        start=run('inputTest.state()')['eye']
        keys.down(key)
        end=run('inputTest.step(6)')['eye']
        keys.up(key)
        assert .01<sum((a-b)**2 for a,b in zip(start,end))**.5<.055,(key,end)
        assert max(abs(x-y) for x,y in zip(end,run('inputTest.step(10)')['eye']))<1e-6
    print('PASS: nacelle key tap, wheel, 3px click jitter and 100px selected drag')
    run("inputTest.walk()")
    check_turn(drag(), "walkYaw")
    assert not errors, errors
    print("PASS: altitude speeds", speeds, "arrows, sprint, orbit, combined, reversal, preset, walk")
    browser.close()
