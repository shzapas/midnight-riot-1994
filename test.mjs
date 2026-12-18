import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.mkdirSync('shots',{recursive:true})
for(let browser of process.env.WK?[webkit]:[chromium,webkit]){
let cr=browser===chromium
let b=await browser.launch(cr&&fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:{executablePath:process.env.WLIB?"/tmp/browser/pw_run.sh":undefined}),page=await b.newPage({viewport:{width:960,height:540}})
let errors=[]
page.on('pageerror',e=>{errors.push(e);console.log(e)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.route('**/*',r=>r.fulfill({path:'dist'+new URL(r.request().url()).pathname}))
let open=async()=>{await page.goto('https://riot.test/index.html?qa');await page.waitForFunction(()=>window.read?.().time>5)}
let shot=async n=>{if(cr)await page.screenshot({path:'shots/'+n+'.png'})}
await open();await shot('menu')
await page.keyboard.press('Enter');await shot('pick')
await page.keyboard.press('Enter')
await page.waitForFunction(()=>read().stage.intro===0)
await shot('street')
await page.evaluate(()=>{
 let pressed=new Set();window.moves=new Set()
 window.framesSeen=0
 function bot(){
 window.framesSeen++
 let {mode,stage:s}=read(),h=s.hero,a=s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0]
 let x=(a?.x??1000)-h.x,y=(a?.y??h.y)-h.y
 moves.add(h.move);for(let [key,on] of Object.entries({d:x>82,a:x< -82,w:y< -15,s:y>15,j:!!a&&Math.abs(x)<119&&Math.abs(y)<37,' ':!!a&&s.energy>=50&&s.combo>=2})){
 if(!!on!==pressed.has(key)){dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key}));if(on)pressed.add(key);else pressed.delete(key)}
 }
 if(mode==='play')requestAnimationFrame(bot)
 }
 bot()
})
let start=Date.now()
await page.waitForFunction(()=>read().stage.combo>=2);await shot('combo')
await page.waitForFunction(()=>read().stage.wave===3);await page.waitForFunction(()=>read().stage.intro===0);await shot('boss')
await page.waitForFunction(()=>read().mode==='won')
console.log(browser.name(),await page.evaluate(()=>[read().stage.score,framesSeen,performance.memory?.usedJSHeapSize,localStorage.riot]),Date.now()-start)
assert(await page.evaluate(()=>moves.has(15)&&read().loaded));await shot('win')
await open();await page.keyboard.press('c');assert.equal(await page.evaluate(()=>read().stage.wave),3)
if(cr){
await page.evaluate(()=>{navigator.getGamepads=()=>[{buttons:Array.from({length:10},(_,i)=>({pressed:i===9})),axes:[0,0]}]})
await page.waitForFunction(()=>read().mode==='pause')
await open();await page.keyboard.press('Enter');await page.keyboard.press('Enter')
let client=await page.context().newCDPSession(page)
await client.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
await page.waitForFunction(()=>read().stage.intro===0)
await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:185,y:424,id:1},{x:825,y:444,id:2}]})
await page.waitForFunction(()=>read().sx>0&&read().stage.hero.move===4)
await shot('mobile')
}
await b.close();assert.deepEqual(errors,[])
}
