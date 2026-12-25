"""소리 검사: 처음에는 꺼져 있고, 켜면 장면에 맞는 소리가 제때 나며, 끄면 완전히 멈춘다."""
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
HTML = (Path(__file__).parents[1] / 'index.html').read_text('utf-8')
END = "animate();\n})();"
assert HTML.count(END) == 1
HTML = HTML.replace(END, "window.probe=s=>eval(s);animate();\n})();")
ALL = "probe('sound.ready===soundLab(8000).order.length')"
BEDS = "Object.keys(sound.beds).filter(k=>sound.beds[k].gain.gain.value>.02)"


def open_page(browser, width, height, phone=False, saved=None, worker=True):
    page = browser.new_context(viewport={'width': width, 'height': height}, is_mobile=phone, has_touch=phone).new_page()
    page.set_default_timeout(45000)
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.add_init_script("localStorage.setItem('wind.welcome','skip');" + (f"localStorage.setItem('wind.sound','{saved}');" if saved else '')
                         + ('' if worker else 'window.Worker=function(){throw Error("blocked")};'))
    page.route('**/yeonggwang.json', lambda r: r.abort())
    page.route('**/index.html*', lambda r: r.fulfill(body=HTML, content_type='text/html; charset=utf-8'))
    page.goto('https://example.test/index.html')
    page.locator('#loading').wait_for(state='detached')
    return page


def boxes_clear(page, one, others):
    """버튼이 화면 안에 있고 다른 조작부와 겹치지 않는다."""
    return page.evaluate("""([a,list])=>{const r=e=>e&&getComputedStyle(e).display!=='none'?e.getBoundingClientRect():null,x=r(document.querySelector(a));
      if(!x||!x.width||x.left<0||x.right>innerWidth+.5||x.top<0||x.bottom>innerHeight+.5)return a+' 화면 밖';
      const hit=list.filter(q=>[...document.querySelectorAll(q)].some(e=>{const y=r(e);return y&&y.width&&x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1}));
      return hit.length?a+' 겹침 '+hit:''}""", [one, others])


def scenes(browser):
    page = open_page(browser, 1366, 768)
    run = lambda s: page.evaluate('s=>probe(s)', s)
    until = lambda s: page.wait_for_function('s=>probe(s)', arg=s)
    # 켜기 전에는 소리 장치도 재료도 없다
    assert run("!sound.on&&sound.ctx===null&&sound.ready===0")
    assert page.locator('#windBar .sndBtn').inner_text() == '소리 켜기'
    page.locator('#windBar .sndBtn').click()
    until("sound.ctx.state==='running'")
    page.wait_for_function(ALL)
    assert page.locator('#windBar .sndBtn').inner_text() == '소리 끄기'

    bad = run("""Object.keys(sound.bufs).filter(k=>{const b=sound.bufs[k];for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);let m=0;
      for(const v of a){if(!isFinite(v))return true;m=Math.max(m,Math.abs(v));}if(m<.05||(m>1&&k.slice(0,2)!=='rv'))return true;}return false;})""")
    assert not bad, bad
    missing = run("""(()=>{const have=k=>sound.bufs[k]||sound.bufs[k+0],out=[];Object.values(sound.SITE).forEach(r=>(r.l||[]).concat(r.o||[]).forEach(x=>have(x[0])||out.push(x[0])));
      Object.values(sound.CUES).forEach(r=>r.forEach(x=>have(x[1])||out.push(x[1])));return out;})()""")
    assert not missing, missing
    code = (Path(__file__).parents[1] / 'src' / 'sound.js').read_text('utf-8')
    for name in set(re.findall(r"(?:hit|bed\([^,()]+,)\(?'(\w+)'", code)):
        assert run(f"!!(sound.bufs['{name}']||sound.bufs['{name}0'])"), name

    # 날개: 돌리면 나고 멈추면 사라진다
    run("setRotor(true);if(!spinDemo){spinRate=weather.omega;spinDemo=true;}0")
    until(BEDS + ".some(k=>k.startsWith('swish'))")
    run("setRotor(false);0")
    until("!" + BEDS + ".some(k=>k.startsWith('swish'))")

    # 불: 타는 소리 → 물소리와 수증기 → 꺼지면 타는 소리가 사라진다
    run("startSuppression('base');0")
    until("['roar','crackle','jet','splash','steam','truckPump','siren'].every(k=>" + BEDS + ".includes(k))")
    run("soak=.98;0")
    until("fireOut&&!" + BEDS + ".includes('roar')")
    run("toggleWater(false);setScenario('none');0")
    until("!['jet','splash','steam','crackle'].some(k=>sound.beds[k])")

    # 전원 차단: 두 차단기 소리가 화면 동작과 같은 때(2.3초와 4.6초) 난다
    run("startElectric();powerStep(3);window.mark=sound.clock-incident.demo.sec;0")
    until("incident.demo.i===3&&incident.demo.sec>5")
    times = run("sound.log.filter(r=>r[0]==='breaker').map(r=>r[1]-window.mark)")
    assert len(times) == 2 and abs(times[1] - times[0] - 2.3) < .35 and abs(times[0] - 2.3) < .5, times
    assert run("sound.where") == 3
    page.locator('[data-do=exit]').click()

    # 대원 체험: 발소리, 타워 안에서는 바깥 소리가 줄어든다
    run("beginWalk();0")
    until("walk.active&&walk.mode==='yard'")
    run("sound.log.length=0;0")
    page.keyboard.down('w')
    until("sound.log.filter(r=>r[0].startsWith('stepGrit')).length>3")
    page.keyboard.up('w')
    outside = run("sound.bus.out.gain.value")
    run("walkMode('base');walk.x=0;walk.z=1;0")
    until("sound.where===1&&sound.bus.out.gain.value<.3")
    assert outside > .9
    # 낙하산: 펴지는 소리와 착지 소리
    run("walk.x=0;walk.z=launchZ;walk.y=roofY;walkMode('roof');0")
    page.wait_for_timeout(700)
    run("sound.log.length=0;doWalk('p');0")
    until("sound.log.some(r=>r[0]==='canopy')&&" + BEDS + ".includes('flap')")
    run("walk.drop.progress=12.8;0")
    until("walk.landed&&sound.log.some(r=>r[0]==='land')")
    run("leaveWalk();0")

    # 끄면 장치까지 멈춘다. M 키로도 켜고 끈다. 글자를 쓰는 중에는 반응하지 않는다.
    page.keyboard.press('m')
    until("!sound.on&&sound.ctx.state==='suspended'")
    page.keyboard.press('m')
    until("sound.on&&sound.ctx.state==='running'")
    run("(()=>{const i=document.createElement('input');i.id='typing';document.body.append(i);i.focus();})()")
    page.keyboard.press('m')
    assert run("sound.on")
    run("ui('typing').remove()")
    page.locator('[aria-controls=tgls]').click()
    page.locator('[data-snd="1"]').click()
    until("Math.abs(sound.out.gain.value-.42)<.03")
    page.locator('[data-snd="0"]').click()
    assert run("!sound.on") and page.evaluate("localStorage.getItem('wind.sound')") == 'off'
    assert not page.errors, page.errors
    page.context.close()


def places(browser):
    others = ['#windChip', '#windRun', '#quick', '#info', '#topbar', '#bottom', '#joyWrap', '#keyGuide', '#zoomCtl', '#alert.show']
    for width, height, phone in ((1440, 810, False), (1024, 768, False), (390, 844, True), (360, 640, True), (844, 390, True)):
        page = open_page(browser, width, height, phone)
        run = lambda s: page.evaluate('s=>probe(s)', s)
        out = [boxes_clear(page, '#windBar .sndBtn', others)]
        run("setScenario('base');0")
        page.wait_for_timeout(300)
        out.append(boxes_clear(page, '#windBar .sndBtn', others))
        run("setScenario('none');startElectric();0")
        page.wait_for_timeout(300)
        out.append(boxes_clear(page, '#incidentPanel .sndBtn', ['[data-do=exit]']))
        page.locator('[data-do=exit]').click()
        run("beginWalk();0")
        page.wait_for_function("probe('walk.active')")
        out.append(boxes_clear(page, '#walkTop .sndBtn', ['#pov', '#leave', '#walkOptions', '#walkPlace', '#alignView']))
        run("leaveWalk();0")
        # 시간대와 소리 단추는 한 줄에 나란히 있다
        page.evaluate("document.querySelector('[aria-controls=tgls]').click()")
        rows = page.evaluate("[...document.querySelectorAll('#tgls .dayRow')].map(r=>new Set([...r.children].map(b=>Math.round(b.getBoundingClientRect().top))).size)")
        assert rows == [1, 1], (width, rows)
        page.evaluate("document.querySelector('[aria-controls=tgls]').click()")
        run("buildMode.open();0")
        page.wait_for_timeout(600)
        out.append(boxes_clear(page, '#buildTools .sndBtn', ['#bScreen', '#bFit', '#bWide', '#bSlice', '#buildBadge']))
        assert not any(out), (width, height, out)
        assert not page.errors, page.errors
        page.context.close()


def start_up(browser):
    # 지난번에 켜 두었어도 첫 조작 전에는 조용하고, 조작하면 켜진다. Worker를 못 써도 소리가 난다.
    page = open_page(browser, 1100, 700, saved='on', worker=False)
    page.wait_for_timeout(500)
    assert page.evaluate("probe('sound.ctx===null')")
    page.mouse.click(600, 400)
    page.wait_for_function("probe('sound.on&&sound.ready>8&&sound.ctx.state===\"running\"')")
    assert not page.errors, page.errors
    page.context.close()


with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    scenes(browser)
    print('장면별 소리 통과', flush=True)
    start_up(browser)
    print('다시 접속 통과', flush=True)
    places(browser)
    print('버튼 자리 통과', flush=True)
    browser.close()
print('sound ok')
