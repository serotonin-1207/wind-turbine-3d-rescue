"""Play the full construction lesson using real Chrome and the offline build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
source=Path(sys.argv[1] if len(sys.argv)>1 else "index.html").resolve()
with sync_playwright() as w:
 b=w.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
 q=b.new_page(viewport={"width":1140,"height":720},offline=True,device_scale_factor=.56)
 errors=[]
 q.on("pageerror",lambda e:errors.append(str(e)))
 q.set_default_timeout(65000)
 q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
 q.goto(source.as_uri()+'?view=construction',timeout=125000)
 q.locator('#loading').wait_for(state='detached')
 assert q.locator('#build').is_visible()
 q.evaluate("""()=>{
    const log=window.regressionLog=[0],select=document.getElementById('bList');
    new MutationObserver(()=>log.push(+select.value)).observe(document.getElementById('bTitle'),{childList:true});
 }""")
 assert q.locator('#bPlay').inner_text()=='일시정지'
 assert q.locator('#bTasks li').count()==3
 assert q.locator('#bTasks .current').count()==1
 assert q.locator('#bProof div').inner_text()
 assert q.locator('#bSpeed').inner_text()=='2×'
 assert q.locator('#bFilm').get_attribute('aria-pressed')=='true'
 q.wait_for_function('bList.value==="2"')
 q.locator('#bPlay').click()
 q.wait_for_timeout(3000)
 assert q.locator('#bList').input_value()=='2'
 q.locator('#bPlay').click()
 q.wait_for_function("bPlay.textContent==='처음부터'",timeout=700000)
 assert q.evaluate('regressionLog')==list(range(35)),q.evaluate('regressionLog')
 print('35 stages in sequence, pause and resume OK',flush=True)
 q.locator('#bPlay').click()
 assert q.locator('#bList').input_value()=='0'
 for label in ['0.5×','1×','2×']:
    q.locator('#bSpeed').click()
    assert q.locator('#bSpeed').inner_text()==label
 q.locator('#bList').select_option('19')
 q.locator('#bSlice').click()
 assert q.locator('#bSlice').get_attribute('aria-pressed')=='true'
 q.locator('#bPrev').click()
 assert q.locator('#bList').input_value()=='18'
 q.locator('#bNext').click()
 q.locator('#bRepeat').click()
 q.mouse.move(350,275)
 q.mouse.down()
 q.mouse.move(510,360,steps=6)
 q.mouse.up()
 q.mouse.wheel(0,250)
 assert q.locator('#bFilm').get_attribute('aria-pressed')=='false'
 q.locator('#bFilm').click()
 assert q.locator('#bFilm').get_attribute('aria-pressed')=='true'
 q.locator('#bFit').click()
 for a,h in [(390,844),(320,600),(844,390),(568,320),(1024,768)]:
    q.set_viewport_size({"width":a,"height":h})
    q.wait_for_timeout(430)
    o=q.evaluate("""()=>[...document.querySelectorAll('#build button,#bList,#bSeek')].filter(o=>{
      const r=o.getBoundingClientRect();
      return r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||o.scrollWidth>o.clientWidth+2
    }).map(e=>e.id)""")
    assert not o,(a,o)
 q.set_viewport_size({'width':1200,'height':750})
 q.locator('#bList').select_option('25')
 assert q.locator('#bPlay').inner_text()=='일시정지'
 q.locator('#bMotion').fill('300')
 assert q.locator('#bPlay').inner_text()=='계속 재생'
 q.locator('#bFreeze').click()
 assert q.locator('#bPlay').inner_text()=='일시정지'
 q.wait_for_function("bList.value==='26'")
 q.locator('#bClose').click()
 assert q.locator('#scene canvas').is_visible()
 q.locator('[data-view=xray]').click()
 q.locator('#buildTab').click()
 assert q.locator('#bPlay').inner_text()=='일시정지'
 q.locator('#bList').select_option('34')
 q.keyboard.press('Escape')
 q.locator('#build').wait_for(state='hidden')
 assert q.locator('[data-view=xray]').evaluate("e=>e.classList.contains('on')")
 assert q.locator('[data-tgl=zone]').get_attribute('aria-pressed')=='true'
 assert q.locator('[data-tgl=disc]').get_attribute('aria-pressed')=='true'
 assert not errors and not q.locator('#err').inner_text(),(errors,q.locator('#err').inner_text())
 print('PASS: replay, cutaway, drag, wheel, five layouts, training state')
 b.close()
