"""Chrome regression for the moving inspection section and fixed cut."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html = Path("index.html").read_text("utf8").replace(
    "animate();\n})();", "window.probe=s=>eval(s);animate();\n})();")
with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    q = b.new_page(viewport={"width": 1360, "height": 830}, reduced_motion="reduce",
                   device_scale_factor=.65)
    q.set_default_timeout(90000)
    errors = []
    q.on("pageerror", lambda e: errors.append(str(e)))
    q.route("**/*", lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8")
            if r.request.is_navigation_request() else r.abort())
    q.goto("https://example.test/index.html?view=xray")
    q.locator("#loading").wait_for(state="detached")

    def probe(script):
        return q.evaluate("s=>probe(s)", script)

    assert q.locator("#viewSeg .on").get_attribute("data-view") == "xray"
    assert probe("""blades.length===3 && blades.every(h=>h.visible) &&
        !MAT.blade.transparent && MAT.blade.opacity===1 && internals.visible &&
        !MAT.shell.transparent && frameG.visible && towerShell.visible""")
    assert probe("""(()=>{
      const check=(group,plane)=>{
        let hit=0;
        group.traverse(o=>{
          if(o.isMesh && o.userData.fullMaterial && !o.userData.fullMaterial.transparent &&
             o.material.clippingPlanes?.[0]===plane && !o.material.transparent && o.material.depthWrite)hit++;
        });
        return hit>0;
      };
      return check(gearG,driveSlice)&&check(genG,driveSlice)&&check(shellG,driveSlice)
        &&check(frameG,driveSlice)&&check(towerShell,towerSlice)&&check(hubG,hubSlice);
    })()""")
    probe("manualCamera();setRotor(false);controls.target.copy(shaftCenter)")
    for yaw in (0, 1.2):
        for sign in (1, -1):
            probe(f"""orientHead({yaw});
                camera.position.set({sign*12},64,1).applyAxisAngle(axisYFX,{yaw});
                controls.update();camera.updateMatrixWorld()""")
            q.wait_for_function("""()=>probe('[towerSlice,driveSlice,hubSlice].every(p=>p.distanceToPoint(camera.position)<-2)')""")
            assert probe("Math.abs(driveSlice.distanceToPoint(shaftCenter)-.08)<1e-6")
            assert probe("pickPartAt(innerWidth/2,innerHeight/2)?.part") == 'gearbox'
    q.locator('[data-view="cut"]').click()
    assert probe("clipPlane.normal.x===-1 && clipPlane.distanceToPoint(camera.position)>0")
    q.locator('[data-view="outside"]').click()
    assert probe("""(()=>{
        let left=0;
        for(const root of [towerShell,shellG,hubG,gearG,frameG,genG,fixedRing])
          root.traverse(o=>{if(o.isMesh&&(o.material.clippingPlanes?.length||o.userData.fullMaterial))left++});
        return left===0 && !internals.visible;
    })()""")
    q.locator('[data-view="xray"]').click()
    probe("window.oldAngle=rotatingGears[0].wheel.rotation.z;window.oldYaw=nacelle.rotation.y;setRotor(true)")
    q.wait_for_function("()=>probe('rotatingGears[0].wheel.rotation.z!==window.oldAngle')")
    assert probe("nacelle.rotation.y===window.oldYaw")
    assert not errors, errors
    assert not probe("ui('err').textContent")
    print("PASS: X-ray shell, tower, hub, both sides, yaw, picking, fixed cut, full restore and moving gears")
    b.close()
