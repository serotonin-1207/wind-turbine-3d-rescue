"""Chrome navigation, responsive layout, and consecutive part viewer regression checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
document.getElementById('loading').remove();
window.testMenu=function(){
  function check(ok,why){if(!ok)throw Error(why);}
  function press(id){ui(id).click();}
  function settle(){
    if(camTween){
      camera.position.copy(camTween.toP);
      controls.target.copy(camTween.toT);
      camTween=null;
    }
    controls.update();
  }
  // Test rotating shells, blade seats and instanced bolt heads in the fixed shaft frame.
  const originalSpin=rotor.rotation.z;
  turbine.updateWorldMatrix(true,true);
  const inv=fixedNose.matrixWorld.clone().invert();
  function limit(group,sign){
    let z=-Infinity;
    const p=new THREE.Vector3(),m=new THREE.Matrix4(),instance=new THREE.Matrix4();
    group.traverse(o=>{
      if(!o.isMesh)return;
      const a=o.geometry.attributes.position;
      for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
        m.multiplyMatrices(inv,o.matrixWorld);
        if(o.isInstancedMesh){o.getMatrixAt(k,instance);m.multiply(instance);}
        for(let v=0;v<a.count;v++){
          p.fromBufferAttribute(a,v).applyMatrix4(m);
          if(p.x*p.x+p.y*p.y>.63*.63)z=Math.max(z,p.z*sign);
        }
      }
    });
    check(Number.isFinite(z),'missing joint geometry');
    return z*sign;
  }
  const lip=limit(shellG,1);
  for(let n=0;n<36;n++){
    rotor.rotation.z=n*Math.PI/18;
    rotor.updateWorldMatrix(true,true);
    const back=limit(rotor,-1);
    check(back-lip>.06,'nacelle contact at '+n*10+' deg: '+lip+' / '+back);
  }
  rotor.rotation.z=originalSpin;rotor.updateWorldMatrix(true,true);
  function same(v,w){return v.distanceTo(w)<1e-5;}
  check(!document.querySelector('#review,[data-review],[data-route=lift],[data-cond=conscious],[data-cond=unconscious],[data-plan=rescue]'),'obsolete controls');
  check(!document.querySelector('#missionStart,#missionHUD,#openIncidents,#rverSeg,[data-route=ground]'),'no public transfer or team entry');
  check([...ui('quick').querySelectorAll('button')].map(b=>b.id).join()==='embark,quickPower,quickFire','solo only');
  for(const part of [PARTS.ladder,PARTS.hatch,PARTS.rescue]){
    renderInfo(part,true);
    check(infoEl.innerText.includes('들것 하강을 제외한 이유') && infoEl.innerText.includes('수평'),'missing reason');
  }
  renderInfo(PARTS.overview,false);
  for(const b of document.querySelectorAll('[data-plan]')){
    b.click();check(infoEl.querySelector('h2').textContent===PLANS[b.dataset.plan].name,'guide '+b.dataset.plan);
  }
  document.querySelector('[data-cam=van]').click();settle();
  var pos=camera.position.clone(),target=controls.target.clone(),info=infoEl.innerHTML;
  function select(i){
    ui('partChips').querySelector('[data-index="'+i+'"]').click();settle();
  }
  press('partsMain');check(pickerEl.open,'list open');select(0);
  press('infoToggle');
  check(waterBranches.length===6,'three water supply and return pairs');
  check(towerLandings.length===5,'lower safety platform');
  check(Math.abs((blades[0].children[0].scale.y*32.58*Math.cos(2*Math.PI/180)+1.55)*UNIT_M-50)<.0001,'rotor radius');
  for(let i=0;i<PART_LIST.length;i++){
    check(iso.active&&partIndex()===i&&iso.stack.length===1,'index '+i);
    check(ui('isoName').textContent===PART_LIST[i][1]&&infoOpen,'title or info '+i);
    check(iso.fitPoints.length&&Number.isFinite(camera.position.x),'empty '+i);
    check(infoEl.innerText.includes('찾아볼 부분'),'missing details '+i);
    if(i===1){
      const skin=iso.clone.getObjectByName('bladeSkin');
      check(skin.geometry.index.count<BLADE_GEO.index.count,'blade section');
      check(blades[1].getObjectByName('bladeSkin').geometry===BLADE_GEO,'original blade');
    }
    if(i===2)check(iso.clone.getObjectByName('spinnerShell').geometry.index.count<spinnerGeo.index.count,'hub section');
    press('isoNext');settle();
  }
  check(partIndex()===0,'wrap to start');
  press('isoPrev');settle();check(partIndex()===23,'wrap to last');
  press('isoList');check(pickerEl.querySelector('[aria-current=true]').dataset.index==='23','selected');
  select(4);
  const child=iso.clone.children.find(o=>o.userData.detailName);
  enterIsolation('gearbox',child,makePartClone(child),'detail');settle();
  check(iso.stack.length===2&&!ui('isoBack').hidden,'nested view');
  press('isoBack');settle();check(partIndex()===4&&infoOpen,'parent');
  enterIsolation('gearbox',child,makePartClone(child),'detail');settle();
  press('isoNext');settle();
  check(partIndex()===5&&iso.stack.length===1,'nested to next');
  press('isoReturn');settle();
  check(!iso.active&&same(pos,camera.position)&&same(target,controls.target),'return camera');
  check(infoEl.innerHTML===info,'return info');
  press('resetScene');
  return 'PASS: all 24 parts, five lessons, details, wrap, return camera and info';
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
    page.on('pageerror', lambda e: errors.append(str(e)))
    print(page.evaluate("testMenu()"))
    page.set_default_timeout(3500)
    for w,h in [(320,640),(360,800),(390,844),(568,320),(844,390),(768,1024),
                (800,600),(960,650),(960,540),(820,570),(1024,600),(1280,560),(900,760),(780,560),(1024,768),(1200,800),(1366,768),(1920,1080)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(75)
        problems = page.evaluate("""()=>{
          let problems=[];
          const el=[...document.querySelectorAll('#topbar button,#credit a,#credit>span,#bottom button,#quick button,#keyGuide,#zoomCtl')].filter(b=>b.offsetWidth);
          el.forEach((b,i)=>{
            const r=b.getBoundingClientRect(),name=b.id||b.innerText;
            if(r.left<-.1||r.top<-.1||r.bottom>innerHeight+.1||r.right>innerWidth+.1||b.scrollWidth>b.clientWidth+2)problems.push('bounds '+name);
            for(const other of el.slice(i+1)){
              const p=other.getBoundingClientRect();
              if(Math.min(r.right,p.right)>Math.max(r.left,p.left)+1&&Math.min(r.bottom,p.bottom)>Math.max(r.top,p.top)+1)problems.push(name+' vs '+(other.id||other.innerText));
            }
          });
          return problems;
        }""")
        if problems:
            errors.append((w,h,problems,page.evaluate("['keyGuide','quick','zoomCtl'].map(k=>[k,document.getElementById(k).getBoundingClientRect().top])")))
    page.locator('#partsMain').click()
    page.locator('[data-index="15"]').click()
    page.keyboard.press('ArrowRight')
    assert '리프트' in page.locator('#isoName').inner_text()
    page.locator('#isoList').click()
    page.keyboard.press('Escape')
    assert page.locator('#isoBar').is_visible()
    page.keyboard.press('Escape')
    assert not page.locator('#isoBar').is_visible()
    assert not errors, errors
    print('PASS: desktop and mobile toolbars, mouse, arrows, escape')
    browser.close()
