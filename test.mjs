import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.mkdirSync('shots',{recursive:true})
async function run(browser){
const cr=browser===chromium
const b=await browser.launch(cr&&fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:!cr&&process.env.WLIB?{executablePath:'/tmp/browser/pw_run.sh'}:{})
let p=await b.newPage({viewport:{width:960,height:540}}),errors=[]
p.on('pageerror',e=>{errors.push(e);console.log(e)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
if(!process.env.LIVE)await p.route('**/*',r=>r.fulfill({path:'dist'+new URL(r.request().url()).pathname}))
const open=async()=>{await p.goto((process.env.LIVE||'https://riot.test/index.html')+'?qa');await p.waitForFunction(()=>window.read?.().time>4)}
const shot=async n=>{if(cr)await p.screenshot({path:'shots/'+n+'.png'})}
const key=k=>p.keyboard.press(k)
const wait=f=>p.waitForFunction(f,null,{timeout:22000})
const track=n=>p.waitForFunction(i=>read().sound.active===i&&read().sound.state==='running',n,{timeout:12000})
try{
await open()
await p.evaluate(()=>localStorage.riot=JSON.stringify({id:1,wave:2,score:777}))
await open();await key('c');assert.equal(await p.evaluate(()=>read().stage.score),777)
await open();await shot('menu')
await key('Enter');await track(0);await shot('pick')
await key('Enter');await shot('map');await key('Enter');await track(1)
await wait(()=>!read().stage.intro);await shot('street')
await key('Escape');await wait(()=>read().mode==='pause')
await open()
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.riot).score),777)
if(cr){
 await p.evaluate(()=>{navigator.getGamepads=()=>[{buttons:Array.from({length:10},(_,i)=>({pressed:i===0})),axes:[0,0]}]})
 await wait(()=>read().mode==='pick')
 await open()
 const client=await p.context().newCDPSession(p)
 await client.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
 const press=(...pts)=>client.send('Input.dispatchTouchEvent',{type:pts.length?'touchStart':'touchEnd',touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
 for(let [x,y] of [[480,363],[840,240],[480,464],[480,465]]){await press([x,y]);await press()}
 await wait(()=>read().stage.hero.id===9&&!read().stage.intro)
 await press([178,424],[695,458]);await wait(()=>read().sx>0&&read().stage.hero.move===4);await shot('mobile');await press()
 await wait(()=>!read().sx);await p.setViewportSize({width:844,height:390});await p.setViewportSize({width:960,height:540})
 for(let [x,y,m] of [[790,458,3],[885,458,5],[790,366,10],[695,366,8],[885,366,15]]){
 await wait(()=>!read().stage.hero.lock&&!read().stage.hero.air)
 await press([x,y])
 await p.waitForFunction(m=>read().stage.hero.move===m,m,{timeout:9000});await press()
 }
 await press([905,45]);await press();await wait(()=>read().mode==='pause')
 await p.mouse.click(480,357);await p.mouse.click(603,326);await shot('controls')
 await p.mouse.click(480,125);await p.mouse.click(260,400);await p.mouse.click(480,400)
 await open();assert(await p.evaluate(()=>read().config.dpad&&read().config.bind[0]===1))
}
assert.deepEqual(errors,[]);console.log(browser.name(),'OK')
}catch(e){console.error(browser.name(),e,errors,await p.evaluate(()=>window.read?.()).catch(()=>null));await p.screenshot({path:'shots/error'+browser.name()+'.png'});throw e}
finally{await b.close()}
}
await Promise.all((process.env.CR?[chromium]:[chromium,webkit]).map(run))
