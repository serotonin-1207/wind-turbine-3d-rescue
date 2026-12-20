"""Camera input regression checks with Chrome events and a fixed step clock."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
document.getElementById('loading').remove();
window.inputTest={
  mount(h=2,r=8){
    manualCamera();stopOrbitInertia();
    camera.position.set(0,h,r);controls.target.set(0,h,0);controls.update();camera.updateMatrixWorld();
  },
  step(n=1,hz=60){
    for(let i=0;i<n;i++){
      if(walk.active){turnWalker(1/hz);continue;}
      stepMouseTurn(1/hz);
      updateKeyboardMove(1/hz);controls.update();
    }
    return this.state();
  },
  state(){
    return {eye:camera.position.toArray(),focus:controls.target.toArray(),
      yaw:controls.getAzimuthalAngle(),walkYaw:walk.yaw,combined:combinedLook};
  },
  walk(){beginWalk();walk.yaw=0;},
  reset(){frameOverview();}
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
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    run = page.evaluate
    mouse, keys = page.mouse, page.keyboard

    def travel(height, radius, key="d", hz=60):
        run(f"inputTest.mount({height},{radius})")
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

    speeds = [travel(y, 120) for y in (.5, 2, 10, 20, 50)]
    assert 2 < speeds[0] < speeds[1] < 4 < speeds[2] < speeds[3] < speeds[4]
    assert abs(speeds[4] - 46) < 1e-6
    assert abs(travel(2, 8, "ArrowRight", 30) - speeds[1]) < 1e-6
    keys.down("Shift")
    assert abs(travel(2, 8) - 2.6 * speeds[1]) < 1e-6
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

    run("inputTest.walk()")
    check_turn(drag(), "walkYaw")
    assert not errors, errors
    print("PASS: altitude speeds", speeds, "arrows, sprint, orbit, combined, reversal, preset, walk")
    browser.close()
