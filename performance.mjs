import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const b=await driver.launch(driver===chromium?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:{executablePath:'/tmp/browser/pw_run.sh'})
 try{
 for(const mode of ['solo','coop','landscape']){
 const mobile=mode==='landscape'
 const p=await b.newPage({viewport:mobile?{width:844,height:390}:{width:960,height:540},hasTouch:mobile,isMobile:mobile})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 if(!process.env.LIVE)await p.route('**/*',r=>r.fulfill({path:'dist'+new URL(r.request().url()).pathname}))
 await p.goto((process.env.LIVE||'https://riot.test/index.html')+'?qa')
 await p.waitForFunction(()=>window.read?.().time>4)
 if(mobile){
 for(let [x,y] of [[342,264],[408,328],[408,337]])await p.touchscreen.tap(x,y)
 }else for(const k of (mode==='solo'?['Enter','Enter','Enter']:['2','Enter','Enter','Enter']))await p.keyboard.press(k)
 await p.waitForFunction(()=>read().mode==='play'&&!read().stage.intro&&read().sound.active===1)
 if(mobile){
 await p.setViewportSize({width:390,height:844});await p.setViewportSize({width:844,height:390})
 assert(await p.evaluate(()=>{let a=document.querySelector('canvas').getBoundingClientRect();return a.left>=-.1&&a.bottom<=innerHeight+1}))
 await p.screenshot({path:'shots/'+driver.name()+'-landscape.png'})
 }
 await p.keyboard.down('j');if(mode==='coop')await p.keyboard.down('1')
 let stats=await p.evaluate(()=>new Promise(resolve=>{
 const start=performance.now();let frames=0,last=start;const delays=[]
 function frame(t){
 frames++;delays.push(t-last);last=t
 if(t-start<8000)requestAnimationFrame(frame)
 else resolve({fps:+(frames*1000/(t-start)).toFixed(2),p95:delays.sort((a,b)=>a-b)[Math.floor(frames*.95)],heap:performance.memory?.usedJSHeapSize,hits:read().stage.players.map(p=>p.hits)})
 }
 requestAnimationFrame(frame)
 }))
 console.log(driver.name(),mode,stats)
 assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await b.close()}
}
