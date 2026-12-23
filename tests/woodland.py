"""Verify both tree populations, roots, nested wind and actual WebGL pixel changes."""
from pathlib import Path
from playwright.sync_api import sync_playwright

html=Path('index.html').read_text('utf8')
needle="return {open,frame,fit,get active()"
assert html.count(needle)==1
html=html.replace(needle, """window.forestCheck=(isBuild=false)=>{
 const bank=isBuild?buildingTrees:trainingTrees, zone=isBuild?world:scene;
 const lookup=terrainSampler(zone.getObjectByName(isBuild?'Graded terrain':'Training meadow').geometry);
 const root=bank.rows;
 let n=0;
 for(const row of root){
   const y=lookup(row.x,row.z);
   if(y===null||row.y>y+.001||y-row.y>.212)throw Error('Suspended root');
   if(!isBuild&&(yardBoundary(row.x,row.z)<1.39||reservedGround(row.x,row.z)))throw Error('Blocked route '+[row.x,row.z]);
   if(row.kind<4)n++;
 }
 const stem=treeModel(1,2),v=stem.attributes.flex,p=stem.attributes.position;
 let rigid=0,limbs=0,leaves=0;
 for(let i=0;i<v.count;i++){
    if(p.getY(i)<0){if(v.getX(i)||v.getZ(i))throw Error('root bends');rigid++}
    if(v.getX(i)>.5&&v.getZ(i)===0)limbs++;
    if(v.getZ(i)>.9)leaves++;
 }
 if(n<1000||!rigid||!limbs||leaves<1000||!bank.wood.children.every(o=>o.isInstancedMesh&&o.customDepthMaterial===leafDepth&&o.material===leafPaint))throw Error('Missing tree detail');
 if(scene.environment!==world.environment||!scene.environment)throw Error('Lighting');
 return [n,rigid,limbs,leaves]
};
window.groveTime=()=>foliageClock.value;
window.grovePixels=()=>{
 const c=document.createElement('canvas');c.width=200;c.height=128;
 const g=c.getContext('2d',{willReadFrequently:true});
 setRotor(false);
 camera.position.set(33,5,41);controls.target.set(33,6,33);controls.update();
 const pixels=()=>{
   renderer.shadowMap.needsUpdate=true;
   tickLeaves(0,false);
   drawTraining();
   g.drawImage(renderer.domElement,0,0,200,128);
   return g.getImageData(0,0,200,128).data
 };
 const delta=(a,b)=>a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)/a.length;
 const previous=foliageClock.value;
 foliageClock.value=1.2;
 const a=pixels();
 foliageClock.value=3.7;
 const b=pixels(),c2=pixels();
 foliageClock.value=previous;
 return [delta(a,b),delta(b,c2)]
};
"""+needle)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    q=browser.new_page(viewport={'width':1120,'height':700},device_scale_factor=.58,reduced_motion="no-preference")
    q.set_default_timeout(90000)
    errors=[]
    q.on("pageerror",lambda e:errors.append(str(e)))
    q.on("console",lambda m:errors.append(m.text[:580]) if m.type=="error" else None)
    q.route("**/index.html*",lambda r:r.fulfill(body=html,content_type="text/html; charset=utf-8"))
    q.add_init_script("localStorage.setItem('wind.welcome','skip')")  # 시작 화면은 learn.py에서 검사
    q.goto('https://localhost/index.html?view=grove',timeout=150000)
    q.locator('#loading').wait_for(state='detached')
    q.wait_for_timeout(650)
    print('Training trees, root vertices, limb vertices, leaves',q.evaluate('forestCheck()'),flush=True)
    moving,still=q.evaluate('grovePixels()')
    print('Changing vs fixed time',moving,still,flush=True)
    assert moving>1 and still<.01
    q.locator('[aria-controls=tgls]').click()
    toggle=q.locator('[data-tgl=foliage]')
    assert toggle.get_attribute('aria-pressed')=='true'
    toggle.click()
    off,static=q.evaluate('grovePixels()')
    print('Off',off,static,flush=True)
    assert off<.01 and static<.01
    toggle.click()
    q.locator('[aria-controls=tgls]').click()
    q.locator('#buildTab').click()
    q.locator('#bList').select_option("4")
    q.locator('#bMotion').fill('200')
    t=q.evaluate("groveTime()")
    q.wait_for_timeout(350)
    assert q.evaluate('groveTime()')==t
    print('Construction',q.evaluate("forestCheck(true)"),flush=True)
    q.locator('#bFreeze').click()
    q.wait_for_function("t=>groveTime()>t+.085",arg=t)
    q.locator('#bClose').click()
    assert not errors and not q.locator('#err').inner_text(),errors
    print("PASS: terrain, wind shader, toggle, play, pause and shared light")
    browser.close()
