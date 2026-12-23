"""Exercise panel, native fullscreen, wide camera and fallback in offline Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    errors=[]
    for phone in (False,True):
        q=b.new_page(viewport={'width':390 if phone else 1366,'height':844 if phone else 768},device_scale_factor=.7,has_touch=phone,is_mobile=phone)
        q.on("pageerror",lambda e:errors.append(str(e)))
        q.set_default_timeout(60000)
        if phone:
            q.add_init_script("Object.defineProperty(document,'fullscreenEnabled',{value:false})")
        url=Path('index.html').resolve().as_uri()
        q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
        q.goto(url+'?view=construction&step=26',timeout=125000)
        q.locator('#loading').wait_for(state='detached')
        q.locator('#bMotion').fill('714')
        def click(s):q.locator('#'+s).click()
        def check():
            q.wait_for_function("siteStage.offsetWidth===innerWidth && siteStage.offsetHeight===innerHeight && siteStage.querySelector('canvas').offsetWidth===innerWidth && siteStage.querySelector('canvas').offsetHeight===innerHeight")
            assert not q.locator('#buildPane').is_visible()
            assert q.locator('#bCinema').is_visible()
            bad=q.evaluate("""()=>{
                const items=[...document.querySelectorAll('#build button,#bMotion')].filter(x=>x.offsetWidth>0);
                return items.filter(a=>{
                    const r=a.getBoundingClientRect();
                    return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||
                      items.some(b=>{const s=b.getBoundingClientRect();return b!==a&&r.left<s.right-1&&r.right>s.left+1&&r.top<s.bottom-1&&r.bottom>s.top+1})
                }).map(x=>x.id)
            }""")
            assert not bad,(q.viewport_size,bad)
        click('bScreen')
        check()
        print("Fullscreen",q.evaluate("!!document.fullscreenElement"),q.viewport_size,flush=True)
        click('bWide')
        assert q.locator('#bWide').get_attribute('aria-pressed')=='true'
        assert q.locator('#bMotion').input_value()=='714'
        click('bForward')
        assert q.locator('#bList').input_value()=='26'
        assert q.locator('#bWide').get_attribute('aria-pressed')=='true'
        click('bBack')
        assert q.locator('#bList').input_value()=='25'
        click('bTrack')
        assert q.locator('#bFilm').get_attribute('aria-pressed')=='true'
        assert q.locator('#bWide').get_attribute('aria-pressed')=='false'
        q.locator('#bMotion').fill('614')
        if phone:
            for w,h in [(320,600),(568,320),(844,390),(390,844)]:
                q.set_viewport_size(dict(width=w,height=h))
                check()
        if len(sys.argv)>1:
            q.screenshot(path=sys.argv[1]+('m.jpg' if phone else 'd.jpg'),quality=90)
        click('bScreen')
        q.locator('#buildPane').wait_for(state='visible')
        assert q.locator('#bMotion').input_value()=='614'
        q.keyboard.press('f')
        check()
        q.keyboard.press('Escape')
        q.locator('#buildPane').wait_for(state='visible')
        assert not q.locator('#err').inner_text()
        q.close()
    b.close()
    assert not errors,errors
    print('PASS fullscreen, panel recovery, keys and layout')
