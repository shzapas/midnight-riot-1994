import {chromium,webkit} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
fs.mkdirSync('shots',{recursive:true})
export async function setup(driver){
 const b=await driver.launch(driver===chromium&&fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:driver===webkit&&process.env.WLIB?{executablePath:'/tmp/browser/pw_run.sh'}:{})
 const p=await b.newPage({...(process.env.MOVIE?{recordVideo:{dir:'shots/video',size:{width:960,height:540}}}:{}),viewport:{width:960,height:540}})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 if(!process.env.LIVE)await p.route('**/*',r=>r.fulfill({path:'dist'+new URL(r.request().url()).pathname}))
 if(!process.env.REAL)await p.addInitScript(()=>{
 const original=window.requestAnimationFrame.bind(window)
 let last=-1,clock=0
 window.requestAnimationFrame=fn=>original(now=>{if(last!==now){last=now;clock+=83}fn(clock)})
 })
 await p.goto((process.env.LIVE||'https://riot.test/index.html')+'?qa')
 await p.waitForFunction(()=>window.read?.().time>5)
 return {p,b,errors}
}
async function run(driver){
 const {p,b,errors}=await setup(driver)
 // Use an already unlocked save for the five-hero matrix. street-test verifies the unlock independently.
 const slots=process.env.PAIRS?.includes('4')?5:4
 if(slots===5)await p.evaluate(()=>localStorage.setItem('riot13.signal','2'))
 const track=n=>p.waitForFunction(i=>read().sound.active===i&&read().sound.state==='running',n,{timeout:16000})
 const key=k=>p.keyboard.press(k)
 const shot=async n=>{if(driver===chromium)await p.screenshot({path:'shots/'+n+'.png'})}
 try{
 for(const pair of (process.env.PAIRS||'01').split(',')){
 await p.reload();await p.waitForFunction(()=>window.read?.().time>5)
 const duo=pair.length===2
 await key(duo?'2':'Enter')
 for(let j=0;j<+pair[0];j++)await key('ArrowRight')
 await key('Enter')
 if(duo){
 for(let j=0;j<(+pair[1]-Number(pair[0])+slots-1)%slots;j++)await key('ArrowRight')
 await key('Enter')
 }
 for(let skip=0;skip<Number(process.env.START||0);skip++)await key('ArrowRight')
 for(let level=Number(process.env.START||0);level<Number(process.env.LEVELS||2);level++){
 if(level===3&&duo)await key('r')
 await key('Enter')
 await p.waitForFunction(()=>read().mode==='play'&&!read().stage.intro)
 const actual=await p.evaluate(()=>read().stage.players.map(p=>[0,1,2,9,19].indexOf(p.id)).join(''))
 assert.equal(actual,pair)
 assert.equal(await p.evaluate(()=>read().stage.district),level)
 if(level===3)assert.equal(await p.evaluate(()=>read().stage.roof),duo)
 if(process.env.REAL)await track(!level&&pair.includes('3')?22:!level&&pair[0]==='4'?23:[1,2,5,20,14,16][level])
 await shot((duo?'coop':'solo')+level)
 if(level===3)await shot('market-0')
 await p.evaluate(()=>{
 let held=new Set();window.bounds=true;window.t0=performance.now();window.count=0
 function bot(){
 const {mode,stage:s}=read(),ps=s.players
 window.count++;const next=new Set();if(ps.some(h=>h.x<52||h.x>908||h.y<389||h.y>515))window.bounds=false
 if(mode==='play'&&!s.intro){
 const joint=ps.every(p=>p.energy>=50&&p.hp>0&&!p.lock)&&s.enemies.some(e=>e.hp>0)
 ps.forEach((h,i)=>{
 const targets=s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))
 const down=ps.find(p=>p!==h&&p.hp<=0)
 const a=down||targets[0],goal=a||(!s.rescued&&s.wave===1?{x:690,y:405}:!s.found&&s.wave===2?{x:286,y:486}:{x:1000,y:h.y})
 const x=goal.x-h.x,y=goal.y-h.y,gap=a&&!down?74:13
 const controls=i?['arrowright','arrowleft','arrowup','arrowdown','1','6','5']:['d','a','w','s','j',' ','b']
 ;[x>gap,x< -gap,y< -14,y>14,!!a&&!down&&!joint&&Math.abs(x)<119&&Math.abs(y)<37,joint,down&&Math.hypot(x,y)<65].forEach((on,j)=>{if(on)next.add(controls[j])})
 })
 }
 for(const k of held)if(!next.has(k))dispatchEvent(new KeyboardEvent('keyup',{key:k}))
 for(const k of next)if(!held.has(k))dispatchEvent(new KeyboardEvent('keydown',{key:k}))
 held=next
 if(mode==='play')requestAnimationFrame(bot)
 }
 bot()
 })
 if(level===3&&driver===chromium)for(let wave=1;wave<=8;wave++){
 await p.waitForFunction(w=>read().stage.wave===w&&!read().stage.intro,wave,{timeout:35000})
 const zone=await p.evaluate(()=>read().stage.zone)
 await shot('market-'+zone)
 }
 await p.waitForFunction(()=>read().stage.wave===[3,3,4,8,3,3][read().stage.district]&&!read().stage.intro,null,{timeout:85000})
 if(process.env.REAL)await track([3,24,7,8,15,17][level])
 await shot((duo?'duoboss':'boss')+level)
 await p.waitForFunction(()=>read().mode==='won',null,{timeout:60000})
 if(process.env.REAL){
 console.log('FPS',driver.name(),pair,level,await p.evaluate(()=>[1000*window.count/(performance.now()-window.t0),performance.memory?.usedJSHeapSize]))
 await track(level===5?25:4)}
 await shot(duo?'coop-win':'win')
 let summary=await p.evaluate(()=>{let {stage:s}=read();return [s.district,s.wave,s.teamHits,s.reward,s.players.map(a=>a.points),s.rescued,s.found]})
 console.log(driver.name(),pair,level,JSON.stringify(summary))
 assert(await p.evaluate(()=>window.bounds));assert.equal(summary[0],level);assert(summary[5]&&summary[6]);assert(summary[4].every(n=>n>0));assert(!duo||summary[2]>0)
 await key('Enter')
 }
 }
 if(Number(process.env.LEVELS)===6){
 assert.equal(await p.evaluate(()=>read().profile.done),63)
 if(process.env.PAIRS.includes('3'))assert(await p.evaluate(()=>read().profile.lantern))
 await p.reload();await p.waitForFunction(()=>window.read?.().time>5)
 await key('c');assert(await p.evaluate(()=>read().stage.wave===3&&read().stage.district===5))
 }
 if(Number(process.env.LEVELS)===4){
 await key('Escape');await key('v')
 await key('1');assert.equal(await p.evaluate(()=>read().profile.paths[read().id]),1)
 await key('2');assert.equal(await p.evaluate(()=>read().profile.paths[read().id]),2)
 await shot('skills')
 await key('d');await key('d');await key('Enter')
 assert(await p.evaluate(()=>read().profile.skins[read().id]===2))
 await p.reload();await p.waitForFunction(()=>window.read?.().loaded)
 await key('c');assert(await p.evaluate(()=>read().stage.wave===8&&read().stage.district===3))
 assert.equal(await p.evaluate(()=>read().stage.hero.path),2)
 }
 assert.deepEqual(errors,[])
 }catch(e){console.error(errors,await p.evaluate(()=>window.read?.()));throw e}finally{await b.close()}
}
if(!process.env.IMPORT_ONLY)await Promise.all((process.env.CR?[chromium]:[chromium,webkit]).map(run))
