import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 try{
 const key=k=>p.keyboard.press(k)
 await key('Enter');await key('Enter');await key('Enter');await key('Escape');await key('f')
 for(let i=0;i<3;i++){
 if(i)await key('ArrowRight')
 await key('Enter')
 await p.keyboard.down('j')
 if(i===1)await p.evaluate(()=>{let last='';function follow(){let {arc}=read(),x=(arc.targets[0]?.x||0)-arc.x,k=Math.abs(x)<22?'':x>0?'d':'a';if(k!==last){if(last)dispatchEvent(new KeyboardEvent('keyup',{key:last}));if(k)dispatchEvent(new KeyboardEvent('keydown',{key:k}));last=k}if(!arc.over)requestAnimationFrame(follow)}follow()})
 await p.waitForFunction(()=>read().arc.clock>100)
 await p.screenshot({path:'shots/game'+i+'.png'})
 await p.waitForFunction(()=>read().arc.over)
 await p.keyboard.up('j');await p.keyboard.up('d')
 if(i===1)assert(await p.evaluate(()=>read().arc.won));console.log(driver.name(),i,await p.evaluate(()=>[read().arc.points,read().arc.won]))
 await key('Enter')
 }
 await key('Escape');assert.equal(await p.evaluate(()=>read().mode),'pause')
 await key('Enter');assert.equal(await p.evaluate(()=>read().mode),'play')
 await p.reload();await p.waitForFunction(()=>window.read?.().loaded)
 assert(await p.evaluate(()=>read().profile.records.every(n=>n>=100)&&read().profile.coins>=3))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
