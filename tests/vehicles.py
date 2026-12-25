"""두 소방차의 유리, 바퀴, 그늘 지도와 풍경 반사를 검사한다."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# 옆 유리 너머로 좌석이 보여야 한다: 유리를 지난 광선이 차 안에서 멈추는지 본다
GLASS = """(()=>{const out=[];for(const [x,y,z] of [[1,1.95,2.62],[-1,1.95,2.62],[1,2.05,1.5],[-1,2.05,1.5]]){
  truck.updateMatrixWorld(true);const a=truck.localToWorld(new THREE.Vector3(x*3,y,z)),b=truck.localToWorld(new THREE.Vector3(0,y,z));
  const ray=new THREE.Raycaster(a,b.sub(a).normalize(),0,6);
  const hit=ray.intersectObject(truck,true).filter(h=>h.object.visible).map(h=>[Math.abs(truck.worldToLocal(h.point.clone()).x),!!h.object.material.transparent]);
  out.push([hit.length&&hit[0][1],hit.filter(h=>!h[1]).map(h=>h[0])[0]??0])}return out})()"""
WHEEL = """[truck,crusher].map(c=>{let low=9;c.updateMatrixWorld(true);const inv=c.matrixWorld.clone().invert();
  c.traverse(o=>{if(!o.isMesh||o.userData.noIso)return;o.geometry.computeBoundingBox();
    low=Math.min(low,o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)).min.y)});return low})"""
MAP = """(()=>{const d=carVol.gVolT.value.image,n=[0,0];for(let i=0;i<d.data.length;i++)if(d.data[i])n[i%160<72?0:1]++;return [d.width,d.height,d.depth,n]})()"""


def main():
    html = (ROOT / 'index.html').read_text('utf8')
    mark = 'animate();\n})();'
    assert html.count(mark) == 1
    html = html.replace(mark, 'window.probe=s=>eval(s);animate();\n})();')
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', headless=True,
                                    args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        page = browser.new_context(viewport={'width': 1100, 'height': 720}).new_page()
        page.set_default_timeout(60000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        page.add_init_script("localStorage.setItem('wind.welcome','skip')")
        page.route('**/yeonggwang.json', lambda r: r.abort())
        page.route('**/index.html', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8'))
        page.goto('https://example.test/index.html')
        page.locator('#loading').wait_for(state='detached')
        probe = lambda s: page.evaluate('s=>probe(s)', s)

        glass = probe(GLASS)
        assert all(first and depth < 1.05 for first, depth in glass), ('옆 유리가 막혀 있음', glass)
        low = probe(WHEEL)
        assert all(-.03 < y < .06 for y in low), ('바퀴가 바닥에서 떨어짐', low)
        if probe('softwareRenderer'):
            print('소프트웨어 렌더링 환경이라 그늘과 반사 검사는 건너뜁니다.')
        else:
            w, h, d, filled = probe(MAP)
            assert (w, h, d) == (160, 80, 256) and all(8000 < n < 400000 for n in filled), ('그늘 지도가 비었음', filled)
            page.wait_for_function("probe('xrayReady&&!!controlSet&&!warmParts&&carView.shown===dayShown')", polling=300)
            # 풍경 반사를 새로 만들어도 차량 셰이더는 다시 만들지 않는다
            n = probe('renderer.info.programs.length')
            probe("manualCamera();camTween=null;controls.target.copy(truck.position);camera.position.set(29,3,10);controls.update();0")
            page.wait_for_timeout(500)
            probe("setDayTime('night');0")
            page.wait_for_function("probe(\"carView.shown==='night'\")")
            page.wait_for_timeout(300)
            assert probe('renderer.info.programs.length') - n <= 1, '차량 셰이더를 다시 만듦'
            assert probe('[...carView.mats].every(m=>m.envMap===carView.map.texture)')
            # 분리해 보는 복제 차량도 같은 그늘 지도를 따라간다
            probe("setDayTime('day');isolatePart('truck',truck,'펌프차');0")
            page.wait_for_timeout(900)
            follow = probe("(()=>{const m=iso.clone.matrixWorld.clone().multiply(carVol.gInvA.value);return Math.max(...m.elements.map((v,i)=>Math.abs(v-(i%5?0:1))))})()")
            assert follow < .02, ('분리 화면의 그늘이 어긋남', follow)
            probe("returnIso(true,true);0")
        assert not errors, errors
        browser.close()
    print('차량 검사 통과', json.dumps({'유리': glass, '바닥': low}, ensure_ascii=False))


if __name__ == '__main__':
    main()
