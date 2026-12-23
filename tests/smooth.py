"""장면 전환이 멈추지 않는지, 지붕에서 낙하산과 로프로 내려올 수 있는지 검사한다.

첫 화면 뒤에 미리 준비하는 일이 끝나면, 장면을 바꿀 때 셰이더와 모형을 새로 만들지 않아야 한다.
시간은 PC마다 달라서 재지 않고, 새로 만든 개수를 센다.
"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STEPS = [
    ('투시', "document.querySelector('[data-view=xray]').click()"),
    ('외부', "document.querySelector('[data-view=outside]').click()"),
    ('나셀', "document.querySelector('[data-cam=nacelle]').click()"),
    ('내부 탐방', "document.querySelector('[data-cam=inside]').click()"),
    ('하부 화재', "document.querySelector('[data-scen=base]').click()"),
    ('나셀 화재', "document.querySelector('[data-scen=nacelle]').click()"),
    ('정상', "document.querySelector('[data-scen=none]').click()"),
    ('특고압반실', "document.querySelector('#quickPower').click();powerStep(4)"),
    ('차단 종료', "document.querySelector('[data-do=exit]').click();setScenario('none')"),
    ('대원 체험', "beginWalk()"),
    ('하부 전기실', "arrive('base')"),
    ('리프트', "arrive('lift')"),
    ('승강장', "arrive('landing')"),
    ('나셀 통로', "walk.x=0;walk.z=-1;walk.y=railFloor;walkMode('deck')"),
    ('지붕', "walk.x=0;walk.z=-1;walk.y=roofY;walkMode('roof')"),
]
RUN = """async steps=>{
  const P=probe,R=P('renderer'),out=[];
  const frames=async n=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame);};
  for(const [name,js] of steps){
    const p0=R.info.programs.length,g0=R.info.memory.geometries;
    P(js+';0');await frames(8);
    out.push([name,R.info.programs.length-p0,R.info.memory.geometries-g0]);
  }
  return out;
}"""
DROP = """key=>{
  const P=probe;
  if(P('walk.mode')!=='roof')throw Error('지붕이 아님: '+P('walk.mode'));
  if(P("ui('airChoices').hidden"))throw Error('지붕에 하강 메뉴가 없음');
  P("ui('"+key+"').click();0");
  if(!P('!!walk.drop'))throw Error('하강이 시작되지 않음');
  let top=P('walk.y'),n=0;
  while(!P('walk.landed')&&n++<4000)P('stepWalk(.05);0');
  const end=[P('walk.landed'),P('walk.mode'),P('walk.y')];
  P("doWalk('b');0");
  return [top,end,P('walk.mode')];
}"""


def main():
    html = (ROOT / 'index.html').read_text('utf8')
    mark = 'animate();\n})();'
    assert html.count(mark) == 1
    html = html.replace(mark, 'window.probe=s=>eval(s);animate();\n})();')
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', headless=True,
                                    args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        page = browser.new_context(viewport={'width': 1100, 'height': 720}).new_page()
        page.set_default_timeout(120000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("localStorage.setItem('wind.welcome','skip')")
        page.route('**/yeonggwang.json', lambda r: r.abort())
        page.route('**/index.html', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8'))
        page.goto('https://example.test/index.html')
        page.locator('#loading').wait_for(state='detached')
        assert page.locator('#airChoices').is_hidden()
        if page.evaluate("probe('softwareRenderer')"):
            print('소프트웨어 렌더링 환경이라 미리 준비 검사는 건너뜁니다.')
        else:
            page.wait_for_function("probe('xrayReady&&!!controlSet&&!warmParts')", polling=500)
            # 준비하느라 잠깐 켠 것이 모두 제자리로 돌아왔는지 본다.
            state = page.evaluate("probe('[interior.visible,rooms.visible,controlSet.room.visible,controlSet.field.visible,cabinWalls.children[0].layers.mask]')")
            assert state == [False, False, False, False, 1], state
            made = page.evaluate(RUN, STEPS)
            print(json.dumps(made, ensure_ascii=False))
            assert all(n <= 3 for _, n, _ in made), '장면을 바꿀 때 셰이더를 다시 만듦'
            assert sum(n for _, n, _ in made) <= 8, '새 셰이더가 너무 많음'
            assert all(g <= 12 for _, _, g in made), '미리 올리지 않은 모형이 있음'
        if page.evaluate("probe('walk.mode')") != 'roof':
            page.evaluate("probe(\"setScenario('none');beginWalk();walk.x=0;walk.z=-1;walk.y=roofY;walkMode('roof');0\")")
        for key, word in (('glideBtn', '낙하산'), ('lineBtn', '로프')):
            top, end, back = page.evaluate(DROP, key)
            assert end[0] == word and end[1] == 'yard' and top - end[2] > 50, (word, top, end)
            assert back == 'roof', back
        page.evaluate("probe('leaveWalk();0')")
        assert page.locator('#airChoices').is_hidden()
        assert not errors, errors
        browser.close()
    print('ok: 장면 전환 준비, 지붕 낙하산과 로프 하강')


if __name__ == '__main__':
    main()
