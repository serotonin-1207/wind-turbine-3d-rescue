"""Chrome regression for the shared X-ray view, hub and camera presets."""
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
    q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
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
    # The shaft and hub faces must coincide throughout a full turn, even with yaw.
    gap = probe("""(()=>{
      let worst=0;
      const contact=(part,sign)=>{
        const g=part.geometry.parameters;
        return part.localToWorld(new THREE.Vector3(.4,sign*g.height/2,0));
      };
      const yaw=nacelle.rotation.y, angle=rotor.rotation.z;
      for(const dir of [0,1.2,-2.4]){
        orientHead(dir);
        for(let i=0;i<36;i++){
          rotor.rotation.z=inputHub.rotation.z=i*Math.PI/18;
          worst=Math.max(worst,contact(shaft,1).distanceTo(contact(hubShoulder,-1)));
        }
      }
      orientHead(yaw);rotor.rotation.z=inputHub.rotation.z=angle;
      return worst;
    })()""")
    assert gap<1e-6, gap
    assert probe("""(()=>{
      let cut=0, solid=0;
      hubG.traverse(o=>{
        if(!o.isMesh)return;
        if(o.material.clippingPlanes?.length)cut++;else solid++;
      });
      return cut===2 && solid>5 && !hubShoulder.material.clippingPlanes?.length &&
          spinner.material.clippingPlanes[0]===hubSlice &&
          !hubG.getObjectByName('Hub flange').material.clippingPlanes?.length;
    })()""")
    print('108 hub/shaft contact poses, max gap',gap,flush=True)
    probe("manualCamera();setRotor(false);controls.target.copy(shaftCenter)")
    for yaw in (0, 1.2):
        for sign in (1, -1):
            probe(f"""orientHead({yaw});
                camera.position.set({sign*12},64,1).applyAxisAngle(axisYFX,{yaw});
                controls.update();camera.updateMatrixWorld()""")
            q.wait_for_function("""()=>probe('[towerSlice,driveSlice,hubSlice].every(p=>p.distanceToPoint(camera.position)<-2)')""")
            assert probe("Math.abs(driveSlice.distanceToPoint(shaftCenter)-.08)<1e-6")
            assert probe("pickPartAt(innerWidth/2,innerHeight/2)?.part") == 'gearbox'
    assert q.locator("#viewSeg button").all_text_contents()==["외부","투시"]
    for name in ("tower","nacelle"):
        q.locator('[data-cam="'+name+'"]').click()
        q.wait_for_function("()=>probe('!camTween')")
        assert probe("viewMode==='xray'")
        assert q.locator("#viewSeg .on").inner_text()=="투시"
        if name=="tower":
            assert probe("liftCage.position.y===27.7 && towerSlice.distanceToPoint(camera.position)<0")
        else:
            assert probe("driveSlice.distanceToPoint(camera.position)<-10 && liftCage.position.y<4")
    q.locator('[data-cam="inside"]').click()
    for n in range(8):
        assert probe(f"tourIndex==={n} && viewMode==='inside'")
        q.locator('#tourNext').click()
    q.locator('[data-view="xray"]').click()
    assert probe("ui('tour').hidden && viewMode==='xray' && rotor.visible")
    q.wait_for_function("()=>probe('!camTween')")
    start=probe("camera.position.toArray()")
    q.locator('[data-view="outside"]').click()
    assert probe("""(()=>{
        let left=0;
        for(const root of [towerShell,shellG,hubG,gearG,frameG,genG,fixedRing])
          root.traverse(o=>{if(o.isMesh&&(o.material.clippingPlanes?.length||o.userData.fullMaterial))left++});
        return left===0 && !internals.visible;
    })()""")
    q.locator('[data-view="xray"]').click()
    assert probe("camera.position.toArray()")==start
    probe("window.oldAngle=rotatingGears[0].wheel.rotation.z;window.oldYaw=nacelle.rotation.y;setRotor(true)")
    q.wait_for_function("()=>probe('rotatingGears[0].wheel.rotation.z!==window.oldAngle')")
    assert probe("nacelle.rotation.y===window.oldYaw")
    assert not errors, errors
    assert not probe("ui('err').textContent")
    print("PASS: X-ray shell, tower, hub, both sides, yaw, picking, presets and tour, full restore and moving gears")
    b.close()
