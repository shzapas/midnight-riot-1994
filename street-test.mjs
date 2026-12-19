import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const root=process.env.SHOTS||'shots/street'
fs.mkdirSync(root,{recursive:true})
for(const driver of process.env.CR?[chromium]:[chromium,webkit]){
 const cr=driver===chromium
 const b=await driver.launch(cr&&fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:!cr&&process.env.WLIB?{executablePath:'/tmp/browser/pw_run.sh'}:{})
 try{
 const p=await b.newPage({viewport:{width:960,height:540},...(cr&&process.env.MOVIE?{recordVideo:{dir:root+'/video',size:{width:960,height:540}}}:{})})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.route('**/*',r=>r.fulfill({path:'dist'+new URL(r.request().url()).pathname}))
 const shot=async n=>p.screenshot({path:root+'/'+driver.name()+'-'+n+'.png'})
 await p.goto('https://riot.test/index.html?street&qa')
 await p.waitForFunction(()=>window.read?.().time>5)
 await shot('select')
 const key=k=>p.keyboard.press(k)
 await key('Enter')
 await p.waitForTimeout(330);await shot('street')
 await p.keyboard.down('d');await p.waitForFunction(()=>read().stage.hero.x>=324);await p.keyboard.up('d')
 await p.keyboard.down('g');await p.waitForFunction(()=>read().stage.hero.charges===4);await p.keyboard.up('g')
 await shot('baton')
 await p.keyboard.down('d');await p.keyboard.down('ArrowRight')
 await p.waitForTimeout(350)
 await p.keyboard.down('2');await p.waitForFunction(()=>read().stage.players[1].air>0);await p.keyboard.up('2')
 await p.keyboard.down('1');await p.waitForFunction(()=>read().stage.players[1].move===7);await p.keyboard.up('1')
 await shot('air')
 await p.keyboard.up('ArrowRight');await p.keyboard.up('d')
 await p.waitForTimeout(270)
 await key('Escape');assert.equal(await p.evaluate(()=>read().mode),'pause');await key('Escape')
 const engage=()=>p.evaluate(()=>{
 let held=new Set()
 function play(){
 const {stage:s,mode}=read(),e=s.enemies[0],next=new Set()
 if(mode!=='fight'||!e)return
 const joint=s.players.every(h=>h.energy>=50)&&s.ticks>145
 s.players.forEach((h,i)=>{
 const x=e.x-h.x,y=e.y-h.y
 const k=i?['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','3','6']:['d','a','w','s','j',' ']
 ;[x>106,x< -106,y< -18,y>18,!joint&&Math.abs(x)<130&&Math.abs(y)<37,joint].forEach((on,j)=>{if(on)next.add(k[j])})
 })
 for(const key of held)if(!next.has(key))dispatchEvent(new KeyboardEvent('keyup',{key}))
 for(const key of next)if(!held.has(key))dispatchEvent(new KeyboardEvent('keydown',{key}))
 held=next
 requestAnimationFrame(play)
 }
 play()
 })
 await engage()
 await p.waitForFunction(()=>read().stage.players.some(h=>h.hits))
 await shot('hit')
 await p.waitForFunction(()=>read().stage.teamHits>0);await shot('duet')
 await p.waitForFunction(()=>read().mode==='result')
 const result=await p.evaluate(()=>{const s=read().stage;return [s.state,s.teamHits,s.players.map(h=>h.hits),localStorage.getItem('riot12')]})
 console.log(driver.name(),result)
 assert.equal(result[0],'won');assert(result[2].every(n=>n>0));assert.equal(result[3],null)
 await shot('win')
 await key('Enter');await key('2');await key('ArrowRight');await key('Enter')
 assert.deepEqual(await p.evaluate(()=>read().stage.players.map(h=>h.id)),[9])
 await shot('solo')
 assert.equal(await p.evaluate(()=>read().signal),1)
 await p.keyboard.down('a');await p.waitForFunction(()=>read().stage.hero.x<155);await p.keyboard.up('a')
 await p.keyboard.down('b');await p.waitForFunction(()=>read().tuned>=42);await p.keyboard.up('b')
 await shot('tuned');await engage()
 await p.waitForFunction(()=>read().mode==='result')
 assert.equal(await p.evaluate(()=>read().signal),2)
 await shot('unlock')
 await p.reload();await p.waitForFunction(()=>window.read?.().time>5)
 assert.equal(await p.evaluate(()=>read().signal),2)
 await key('d');await key('d');await key('ArrowRight');await key('ArrowRight')
 await p.waitForTimeout(100);await shot('jay-nika')
 assert.deepEqual(await p.evaluate(()=>read().stage.players.map(h=>h.id)),[1,2])
 await key('d');await key('d');await key('Enter')
 await p.waitForTimeout(200);await shot('ghost')
 assert.deepEqual(await p.evaluate(()=>read().stage.players.map(h=>h.id)),[19,2])
 await engage();await p.waitForFunction(()=>read().mode==='result')
 assert.equal(await p.evaluate(()=>read().stage.state),'won')
 console.log(driver.name(),'Ghost rescued, persisted and victorious with Nika')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
