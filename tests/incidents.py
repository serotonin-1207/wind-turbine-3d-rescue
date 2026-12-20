"""Play each sourced incident in the same browser session and verify cleanup."""
from pathlib import Path
from playwright.sync_api import sync_playwright

CHECKS = """
window.checkCases=function(){
 const test=(ok,msg)=>{if(!ok)throw Error(msg+' / '+rescueRoute+' / '+rescueT+' / '+alertEl.textContent)};
 const hit=s=>board.querySelector(s).click();
 const act=s=>hit('[data-do='+s+']');
 ui('openIncidents').click();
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
     if(n===2&&id<2){
       test(ropeOn&&rescuePaused,'stretcher');
       if(id===0)test(craneLeaf.rotation.z<-1&&hatchLid.rotation.x===0&&masterRing.position.y<60,'hatch clearance');
       else test(Math.abs((stretcher.position.y-.35)*UNIT_M-12.192)<.01,'height');
     }
     hit('[data-answer="'+a+'"]');
   }
   if(id<2){
     test(incident.playing,'begin carry');
     act('pause');test(rescuePaused,'pause');act('pause');
     for(let i=0;i<480&&incident.playing;i++){
       updateRescue(.15,0);trackTransfer();
       if(incident.playing&&rescuePaused&&!incident.handover){
         test(Math.abs(rescueT/rescueDuration-.68)<1e-7,'handover point');
         act('advance');test(incident.handover&&!rescuePaused,'ground transfer');
       }
       test(!rescuePaused||!incident.playing,'interruption');
     }
     test(rescueT===rescueDuration,'complete');
   }
   test(incident.visited.has(id)&&board.querySelector('a').href.startsWith('https:'),'source');
   act('list');
   test(!ropeOn&&scenario==='none'&&!droneRescueOn&&!fireFX.visible&&blades[0].visible&&craneLeaf.rotation.z===0,'restore');
 }
 hit('[data-open="1"]');
 for(const a of [1,0,1])hit('[data-answer="'+a+'"]');
 for(let i=0;i<4;i++)act('advance');
 test(!incident.playing&&rescueT===rescueDuration,'skip');
 act('exit');
 test(!incident&&!ropeOn&&truck.visible&&ambulance.visible&&kitLine.visible&&dropKit.visible,'close');
 ui('rverSeg').querySelector('[data-route=internal]').click();
 ui('routePanel').querySelector('[data-cond=smoke]').click();
 test(rescuePaused&&rescueRoute==='internal'&&ui('playStage').disabled,'smoke hold');
 ui('endRescue').click();
 return 'PASS: 4 incidents, 12 retries, no water, both full transports, skip, smoke hold and restore';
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
