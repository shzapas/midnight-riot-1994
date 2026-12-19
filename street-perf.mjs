import {chromium,webkit} from 'playwright'
import {setup} from './campaign.mjs'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 try{
 for(const duo of [false,true]){
 await p.goto('https://riot.test/index.html?street&qa')
 await p.waitForFunction(()=>window.read?.().time>5)
 if(!duo)await p.keyboard.press('2')
 await p.keyboard.press('Enter')
 await p.keyboard.down('d')
 await p.waitForFunction(()=>read().stage.hero.x>=405)
 await p.keyboard.up('d')
 await p.keyboard.down('b')
 if(duo)await p.keyboard.down('5')
 const data=await p.evaluate(()=>new Promise(resolve=>{
 let frames=0,delays=[],start=performance.now(),prev=start
 function measure(t){
 if(t<=start){requestAnimationFrame(measure);return}
 delays.push(t-prev);prev=t;frames++
 if(t-start<8000)requestAnimationFrame(measure)
 else resolve({fps:+(1000*frames/(t-start)).toFixed(2),p95:delays.sort((a,b)=>a-b)[Math.floor(frames*.95)],ticks:read().stage.ticks,mode:read().mode})
 }
 requestAnimationFrame(measure)
 }))
 console.log(driver.name(),duo?'coop':'solo',data)
 assert.equal(data.mode,'fight');await p.keyboard.up('5');await p.keyboard.up('b')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
