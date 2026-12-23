"""메인 화면의 전원 차단·화재 진압 버튼과 변전소 제어동 검사."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
HTML = (Path(__file__).parents[1] / 'index.html').read_text('utf-8')
END = "animate();\n})();"
assert HTML.count(END) == 1
HTML = HTML.replace(END, "window.probe=s=>eval(s);animate();\n})();")


def overlap(page, a, b):
    return page.evaluate("""([a,b])=>{const r=q=>{const e=document.querySelector(q);return e&&getComputedStyle(e).display!=='none'?e.getBoundingClientRect():null},x=r(a),y=r(b);
      return !!(x&&y&&x.width&&y.width&&x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)}""", [a, b])


with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
                                args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    for width, height, phone in ((1440, 810, False), (390, 844, True)):
        page = browser.new_context(viewport={'width': width, 'height': height}, is_mobile=phone, has_touch=phone).new_page()
        page.set_default_timeout(40000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("localStorage.setItem('wind.welcome','skip')")
        page.route('**/yeonggwang.json', lambda r: r.abort())
        page.route('**/index.html', lambda r: r.fulfill(body=HTML, content_type='text/html; charset=utf-8'))
        page.goto('https://example.test/index.html')
        page.locator('#loading').wait_for(state='detached')
        for other in ('#windBar', '#keyGuide', '#info', '#joyWrap'):
            assert not overlap(page, '#quick', other), (width, other)
        assert page.evaluate("probe('substationHall.visible')")

        # 준비가 덜 됐어도 눌리고, 하부 화재와 펌프차 방수로 시작한다
        page.locator('#quickFire').click()
        page.wait_for_function("probe('waterOn&&scenario===\"base\"')", timeout=20000)
        assert page.locator('#quickFire').get_attribute('aria-pressed') == 'true'
        page.wait_for_function("probe('truckJet.u.front.value>1.9&&soak>.05')")
        assert '전원 미확인' in page.locator('#jetPanel').inner_text()
        first = page.evaluate("probe('plume.sizeFX.value')")
        page.evaluate("probe('soak=.6;0')")
        page.wait_for_function("document.querySelector('#jetState').textContent.includes('줄고')")
        assert 0 < page.evaluate("probe('burnNow')") < .6
        page.evaluate("probe('soak=.99;0')")
        page.wait_for_function("probe('fireOut')")
        page.wait_for_function("document.querySelector('#jetState').textContent.includes('재발화 감시')")
        assert '꺼졌습니다' in page.locator('#alert').inner_text()
        assert page.evaluate("probe('plume.sizeFX.value')") < first * .5
        assert page.evaluate("probe('burnNow+fireLight.intensity')") == 0

        # 물을 멈춰도 꺼진 불은 되살아나지 않고, 다시 누르면 처음부터 시작한다
        page.locator('#jetPanel [data-shot=stop]').click()
        page.wait_for_timeout(500)
        assert page.evaluate("probe('fireOut&&soak===1&&burnNow===0')")
        page.locator('.alertGo').click()
        page.wait_for_function("probe('waterOn&&!fireOut&&burnNow>.5')")

        # 끄다 말면 불길이 다시 커진다
        page.evaluate("probe('soak=.6;toggleWater(false);0')")
        page.wait_for_timeout(1500)
        assert page.evaluate("probe('soak<.6&&!fireOut')")
        page.evaluate("probe('toggleWater(true);0')")

        # 드론 방수로 높은 곳의 불도 꺼지며, 실제로는 어렵다는 안내가 나온다
        page.locator('[data-fire=nacelle]').click()
        page.wait_for_function("probe('droneWaterOn&&!waterOn&&scenario===\"nacelle\"')")
        page.wait_for_function("probe('airJet.u.front.value>1.9')")
        page.evaluate("probe('soak=.99;0')")
        page.wait_for_function("probe('fireOut')")
        page.wait_for_function("document.querySelector('#jetState').textContent.includes('실제 높은 곳')")
        page.locator('#jetPanel [data-shot=stop]').click()
        assert page.locator('#quickFire').get_attribute('aria-pressed') == 'false'
        assert not page.locator('#jetPanel').is_visible()
        assert '다시 보기' in page.locator('.alertGo').inner_text()
        page.locator('.alertGo').click()
        page.wait_for_function("probe('droneWaterOn&&!fireOut')")
        page.evaluate("probe('toggleDroneWater(false);setScenario(\"none\");0')")

        # 전원 차단: 시연 동안 건물 대신 내부가 보이고, 닫으면 건물이 돌아온다
        page.locator('#quickPower').click()
        page.wait_for_function("probe('!!(incident&&incident.demo)')")
        page.wait_for_function("probe('controlSet.room.visible!==substationHall.visible')")
        page.evaluate("probe('closeRecord();0')")
        page.wait_for_function("probe('substationHall.visible&&!controlSet.room.visible')")
        assert not errors, errors
        page.context.close()
        print(width, '통과')
    browser.close()
print('메인 버튼, 진압 단계, 변전소 제어동 통과')
