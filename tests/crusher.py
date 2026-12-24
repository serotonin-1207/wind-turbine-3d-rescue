"""무인파괴방수차 검사: 펼치는 순서, 노즐이 화점을 겨누는지, 물줄기 자리, 진압, 다시 접기, 펌프차·드론과 바꾸기."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
HTML = (Path(__file__).parents[1] / 'index.html').read_text('utf-8')
END = "animate();\n})();"
assert HTML.count(END) == 1
HTML = HTML.replace(END, "window.probe=s=>eval(s);animate();\n})();")

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
                                args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    page = browser.new_context(viewport={'width': 1366, 'height': 768}).new_page()
    page.set_default_timeout(40000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if 'WebGL' in m.text else None)
    page.add_init_script("localStorage.setItem('wind.welcome','skip')")
    page.route('**/yeonggwang.json', lambda r: r.abort())
    page.route('**/index.html*', lambda r: r.fulfill(body=HTML, content_type='text/html; charset=utf-8'))
    page.goto('https://example.test/index.html?view=crusher')
    page.locator('#loading').wait_for(state='detached')
    probe = lambda s: page.evaluate('s=>probe(s)', s)
    assert '무인파괴방수차' in page.locator('#info').inner_text()

    # 서 있을 자리: 도로, 울타리, 다른 차와 겹치지 않는다
    gap = probe("""(()=>{const c=crusher,out=[];c.updateMatrixWorld(true);
      for(const x of[-3.4,3.4])for(const z of[-6.2,6.2]){const v=c.localToWorld(new THREE.Vector3(x,0,z));
        out.push([Math.hypot(v.x,v.z),Math.abs((v.x-10)*Math.cos(.1)-(v.z-58)*Math.sin(.1))])}return out})()""")
    assert all(r > 16.6 for r, _ in gap) and all(lane > 3.52 for _, lane in gap), gap

    # 크기는 경남소방 영상의 제원(길이 11.87 m, 폭 3.0 m)과 맞고, 접은 붐은 지붕 위에 눕는다
    size = probe("""(()=>{crusher.updateMatrixWorld(true);const inv=crusher.matrixWorld.clone().invert(),b=new THREE.Box3();
      crusher.traverse(o=>{if(!o.isMesh||o.userData.noIso)return;for(let q=o;q;q=q.parent)if(q===crush.turn)return;
        o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)))});
      const low=new THREE.Box3().setFromObject(crush.turn);return [b.max.z-b.min.z,b.min.y,low.min.y]})()""")
    assert 11.6 < size[0] < 12.1 and -.02 < size[1] < .1 and size[2] > 2.9, size
    assert probe("crush.k===0&&crush.ext===0&&Math.abs(crush.low.rotation.x+Math.PI)<1e-6&&Math.abs(crush.wrist.quaternion.w-1)<1e-6")

    # 순서: 붐을 들어 올린 뒤에 돌리고, 그다음에 뻗는다. 움직이는 동안 차체보다 아래로 내려오지 않는다
    order = probe("""(()=>{setScenario('base');toggleWater(true,'crusher');const save=crush.k,log=[];
      for(let k=0;k<=1.0001;k+=.02){crush.k=Math.min(1,k);poseCrusher();crusher.updateMatrixWorld(true);
        log.push([crush.k,new THREE.Box3().setFromObject(crush.turn).min.y,Math.PI+crush.low.rotation.x,crush.ext,crush.turn.rotation.y])}
      crush.k=save;poseCrusher();return log})()""")
    for k, bottom, lift, ext, turn in order:
        assert bottom > 2.8, ('붐이 차체를 뚫고 내려옴', k, bottom)
        if abs(turn) > .01:
            assert lift > .5, ('눕힌 채로 돌림', k, lift)
        if ext > .05:
            assert lift > 1.2, ('덜 일으킨 채로 뻗음', k, lift)
    assert order[-1][3] <= 3.4 and abs(order[-1][4]) <= .5236, order[-1]

    # 물은 다 펼친 뒤에만 나오고, 노즐 축이 물줄기가 떠나는 방향과 같다
    page.wait_for_function("probe('crush.k>.3')")
    assert not probe("crush.jet.root.visible") and probe("soak") == 0
    assert '붐' in page.locator('#jetState').inner_text()
    page.wait_for_function("probe('crush.k===1&&crush.jet.u.front.value>1.9')")
    aim = probe("""(()=>{const s=crush.socket.getWorldPosition(new THREE.Vector3()),d=crush.socket.getWorldDirection(new THREE.Vector3()),
      e=crush.jet.u.landing.value.clone();e.y+=4*crush.jet.u.lift.value;
      return [d.dot(e.sub(s).normalize()),s.distanceTo(crush.jet.u.landing.value),s.y,Math.hypot(s.x,s.z)]})()""")
    assert aim[0] > .999, ('노즐이 화점을 겨누지 않음', aim)
    assert 6 < aim[1] < 11 and aim[3] > 3.2, aim
    assert probe("waterOn&&!truckJet.root.visible&&!airJet.root.visible&&crush.jet.root.visible")
    page.wait_for_function("probe('soak>.03')")
    probe("soak=.99;0")
    page.wait_for_function("probe('fireOut')")

    # 펌프차로 바꾸면 접히고, 드론으로 바꿔도 물줄기는 하나만 남는다
    page.locator('#fireRow [data-fire=base]').click()
    page.wait_for_function("probe('waterOn&&!crush.on&&truckJet.root.visible&&!crush.jet.root.visible')")
    page.wait_for_function("probe('crush.k===0')")
    assert probe("crush.ext===0&&Math.abs(crush.low.rotation.x+Math.PI)<1e-6&&Math.abs(crush.wrist.quaternion.w-1)<1e-6")
    page.locator('#fireRow [data-fire=crusher]').click()
    page.wait_for_function("probe('crush.on&&crush.k>.05')")
    assert page.locator('#fireRow [aria-pressed=true]').inner_text() == '하부 · 파괴방수차'
    page.locator('#fireRow [data-fire=nacelle]').click()
    page.wait_for_function("probe('droneWaterOn&&!waterOn&&!crush.on&&!crush.jet.root.visible')")

    # 불이 없을 때는 메뉴에서 시험 방수를 켜고 끌 수 있다
    probe("toggleDroneWater(false);setScenario('none');0")
    probe("document.querySelector('[data-tgl=crusher]').click();crush.k=.98;0")
    page.wait_for_function("probe('crush.on&&crush.jet.u.front.value>1.5')")
    probe("document.querySelector('[data-tgl=crusher]').click();0")
    page.wait_for_function("probe('!waterOn&&crush.k===0&&!crush.jet.root.visible')")
    assert not page.locator('#jetPanel').is_visible()
    assert not errors, errors
    browser.close()
print('무인파괴방수차 통과')
