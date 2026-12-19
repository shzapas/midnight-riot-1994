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
const wait=f=>p.waitForFunction(f,null,{timeout:90000})
const track=n=>p.waitForFunction(i=>read().sound.active===i&&read().sound.state==='running',n,{timeout:12000})
try{
await open()
await p.evaluate(()=>localStorage.riot=JSON.stringify({id:1,wave:2,score:777}))
await key('c');assert.equal(await p.evaluate(()=>read().stage.score),777)
await open();await shot('menu')
for(let i=0;i<4;i++){
 await key('Enter')
 for(let j=0;j<i;j++)await key('ArrowRight')
 assert.equal(await p.evaluate(()=>read().id),i)
 await track(0)
 if(i===3)await shot('pick')
 await key('Enter')
 if(i===3)await shot('map')
 await key('Enter')
 await wait(()=>!read().stage.intro)
 assert.equal(await p.evaluate(()=>read().stage.hero.id),[0,1,2,9][i])
 {
 await shot('street'+i);if(i===0)await shot('street')
 for(let level=0;level<2;level++){
 if(level){await key('Enter');await key('Enter');await wait(()=>!read().stage.intro);await shot('metro')}
 await track(1+level)
 await p.evaluate(()=>{
 let pressed=new Set();window.moves=new Set();window.framesSeen=0
 function bot(){
 window.framesSeen++
 let {mode,stage:s}=read(),h=s.hero,a=s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0]
 let goal=a||(!s.rescued&&s.wave===1?{x:690,y:405}:!s.found&&s.wave===2?{x:286,y:486}:{x:1000,y:h.y})
 let x=goal.x-h.x,y=goal.y-h.y,gap=a?78:13
 moves.add(h.move)
 for(let [key,on] of Object.entries({d:x>gap,a:x< -gap,w:y< -14,s:y>14,j:!!a&&Math.abs(x)<119&&Math.abs(y)<37,' ':!!a&&s.energy>=50&&s.combo>=2})){
 if(!!on!==pressed.has(key)){dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key}));if(on)pressed.add(key);else pressed.delete(key)}
 }
 if(mode==='play')requestAnimationFrame(bot)
 }
 bot()
 })
 let start=Date.now()
 await wait(()=>read().stage.combo>=2);await shot('combo')
 await wait(()=>read().stage.wave===3);await track(3);await wait(()=>!read().stage.intro);await shot(level?'conductor':'boss')
 await wait(()=>read().mode==='won')
 let info=await p.evaluate(()=>{let {stage:s,loaded}=read();return [s.hero.id,s.metro,s.score,framesSeen,s.reward,s.rescued,s.found,moves.has(15),loaded]})
 console.log(browser.name(),info,Date.now()-start)
 assert(info.slice(5).every(Boolean));await track(4);await shot('win')
 }
 assert(await p.evaluate(()=>read().xp[read().stage.hero.id]>=300))
 await open();await key('c');assert.equal(await p.evaluate(()=>read().stage.wave),3)
 }
 await open()
}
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
 await wait(()=>!read().sx)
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
