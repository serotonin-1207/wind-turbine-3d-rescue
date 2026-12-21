"""Measure the moving rig and digging tool across time, without adding a debug API to the site."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html = Path('index.html').read_text('utf8')
def inject(needle, replacement):
    global html
    assert html.count(needle)==1, needle
    html=html.replace(needle,replacement)

inject("return {open,frame,fit,get active()", """window.getBuild=(n,t,expr)=>{
 if(i!==n)setStep(n);paused=true;time=t;elapsedStep=t*duration();
 pose();world.updateMatrixWorld(true);return eval(expr)
};return {open,frame,fit,get active()""")
inject("return top.y-hitch.y-1.12", """if(top.y-hitch.y<1.12)throw Error('hook above boom '+[i,time]);
 if(Math.hypot(top.x-hitch.x,top.z-hitch.z)>.001)throw Error('hoist misalignment');
 window.minClear=Math.min(window.minClear||999,top.y-hitch.y-1.12);
 return top.y-hitch.y-1.12""")
inject("const out=lip.getWorldPosition(new V());","""const out=lip.getWorldPosition(new V());
 window.digCheck={load,y:out.y,turn:house.rotation.y,pile:mound.scale.y};
 """)
with sync_playwright() as w:
    b=w.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    q=b.new_page(viewport={"width":1050,"height":680},device_scale_factor=.54)
    errors=[]
    q.on('pageerror',lambda err:errors.append(str(err)))
    q.route('**/index.html*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
    q.goto('https://localhost/index.html?view=construction&step=5',timeout=95000)
    q.locator('#loading').wait_for(state='detached')
    assert q.locator('#bList').input_value()=='4'
    print(q.evaluate("""()=>{
     const check=(ok,s)=>{if(!ok)throw Error(s)};
     const pose=(n,t,expr)=>window.getBuild(n,t,expr);
     let minTip=Infinity,ground=[],release=[];
     check(pose(4,0,"(()=>{const ray=new THREE.Raycaster(at(-6,10,0),at(0,-1,0));return ray.intersectObjects(cover,true).length===0})()"),'road across excavation');
     check(pose(20,1,"carriers.userData.axles.every(o=>Math.abs(o.position.y-.54)<.0001)"),'floating wheels');
     for(let j=0;j<=120;j++){
       for(const n of [20,21,23,24,25,30,31])pose(n,j/120);
       minTip=Math.min(minTip,pose(30,j/120,'wheel.position.y+at(0,-ROTOR_RADIUS,ROTOR_RADIUS*Math.tan(coneAngle)).applyAxisAngle(at(1,0,0),wheel.rotation.x).y'));
     }
     for(const n of [21,23,24,25]){
       check(pose(n,1,"lifts.filter(l=>l.n===i).every(l=>Math.abs(l.lo-l.g.position.y)<1e-5&&Math.abs(l.g.position.x)<1e-6)"),'landing '+n);
     }
     for(let j=0;j<3;j++){
       pose(4,(j+.16)/3);ground.push(digCheck.y);
       pose(4,(j+.53)/3);check(digCheck.load>.98&&digCheck.y>2,'load');
       pose(4,(j+.8)/3);release.push(digCheck.pile);check(digCheck.load<.001&&digCheck.turn>1.55,'dump');
     }
     check(release[2]>release[1]&&release[1]>release[0]&&ground[0]<0&&ground[2]<ground[1],'soil cycle');
     check(minTip>3.9&&pose(31,1,'wheel.position.distanceTo(at(0,HUB_Y,HUB_Z))')<1e-6,'rotor');
     return {minTip,minClear,ground,release}
    }"""))
    assert not errors,errors
    b.close()
