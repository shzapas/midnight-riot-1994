import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 try{
 const key=k=>p.keyboard.press(k)
 for(const i of [1,2,3,4]){
 await p.goto('https://riot.test/index.html?street&qa')
 await p.waitForFunction(()=>window.read?.().time>5)
 for(let n=0;n<i;n++)await key('m')
 await key('Enter')
 assert.equal(await p.evaluate(()=>read().stage.event),i)
 await p.waitForFunction(()=>read().stage.ticks>=10)
 await p.screenshot({path:'shots/'+driver.name()+'-club'+i+'.png'})
 await p.evaluate(()=>{
 let held=new Set()
 function frame(){
 const {stage:s,mode}=read(),next=new Set()
 if(mode!=='fight')return
 const joint=s.players.every(h=>h.energy>=50)&&!s.sparring
 for(const [j,h] of s.players.entries()){
 const a=s.enemies.find(a=>a.hp>0)
 if(!a)continue
 const x=a.x-h.x,y=a.y-h.y
 const k=j?['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','3','6']:['d','a','w','s','j',' ']
 ;[x>95,x< -95,y< -14,y>14,!joint&&Math.abs(x)<127&&Math.abs(y)<37,joint].forEach((on,n)=>{if(on)next.add(k[n])})
 }
 for(const key of held)if(!next.has(key))dispatchEvent(new KeyboardEvent('keyup',{key}))
 for(const key of next)if(!held.has(key))dispatchEvent(new KeyboardEvent('keydown',{key}))
 held=next
 requestAnimationFrame(frame)
 }
 frame()
 })
 await p.waitForFunction(i=>i===2||i===4?read().mode==='result':read().stage.round>=(i===1?1:3),i,{timeout:95000})
 const result=await p.evaluate(()=>[read().stage.round,read().stage.state,read().stage.players.map(p=>p.hits),read().stage.best])
 console.log(driver.name(),i,result)
 if(i===2||i===4)assert.equal(result[1],'won')
 assert(result[3]>0)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
