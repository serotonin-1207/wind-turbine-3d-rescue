"""Play each sourced incident in the same browser session and verify cleanup."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.checkCases=function(){
 const test=(ok,msg)=>{if(!ok)throw Error(msg+' / '+rescueRoute+' / '+rescueT+' / '+alertEl.textContent)};
 const hit=s=>board.querySelector(s).click();
 const act=s=>hit('[data-do='+s+']');
 ui('casesMenu').click();
 for(let id of [2,0,3,1]){
   hit('[data-open="'+id+'"]');
   for(let n=0;n<3;n++){
     test(incident.n===n,'step');
     test(!waterOn&&!droneWaterOn,'automatic water');
     if(id===2)test(blades[0].visible===(n===0),'blade state');
     if(id===3)test(droneRescueOn===(n===1),'observation only');
     const a=[[0,1,0],[1,0,1],[1,0,1],[0,1,1]][id][n];
     hit('[data-answer="'+(1-a)+'"]');
     test(!board.querySelector('.feedback').hidden&&incident.n===n,'hint');
     test(!ropeOn && !stretcher.parent.visible,'transfer should stay parked');
     hit('[data-answer="'+a+'"]');
   }
   test(incident.visited.has(id)&&board.querySelector('a').href.startsWith('https:'),'source');
   act('list');
   test(!ropeOn&&scenario==='none'&&!droneRescueOn&&!fireFX.visible&&blades[0].visible&&craneLeaf.rotation.z===0,'restore');
 }
 act('exit');
 test(!incident&&!ropeOn&&truck.visible&&ambulance.visible&&kitLine.visible&&dropKit.visible,'close');
 ui('electricMenu').click();
 test(!board.querySelector('[data-pick]')&&scenario==='base','demo instead of quiz');
 act('pause');tickElectric(3);test(incident.demo.sec===0,'pause');act('pause');
 for(let i=0;i<4;i++){
   test(incident.demo.i===i&&!isolatedDemo&&!waterOn&&!droneWaterOn,'locked until end');
   test(!board.querySelector('[data-do=apply]'),'no skipping');
   test(controlSet.field.visible===(i===1)&&controlSet.room.visible===(i>=2),'set '+i);
   tickElectric(powerScenes[i][2]);
 }
 test(board.innerText.includes('무인 방수'),'report');
 act('rewind');test(incident.demo.i===0,'restart');act('exit');
 test(!incident&&scenario==='none'&&!controlSet.room.visible&&!controlSet.field.visible,'close');
 setScenario('blade');infoEl.querySelector('.electricLink').click();
 tickElectric(5);tickElectric(7);tickElectric(5);
 test(controlSet.key.position.z<-.33,'operator reaches control');
 act('exit');
 test(!incident&&scenario==='blade'&&!isolatedDemo&&!controlSet.room.visible,'abort');
 setScenario('none');
 startGroundTransfer();
 ui('routePanel').querySelector('[data-cond=smoke]').click();
 test(rescuePaused&&rescueRoute==='ground'&&ui('playStage').disabled,'smoke hold');
 ui('endRescue').click();
 return 'PASS: 4 incidents, 12 retries, no water, transfer parked, electrical exercise, smoke hold and restore';
};
"""
with sync_playwright() as pw:
    html = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf8")
    html = html.replace("animate();\n})();", CHECKS + "\n})();")
    browser = pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.route("**/index.html",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
    page.goto("https://localhost/index.html",timeout=120000)
    print(page.evaluate("checkCases()"))
    assert not errors,errors
    browser.close()
