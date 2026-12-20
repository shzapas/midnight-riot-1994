import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 const key=k=>p.keyboard.press(k)
 try{
 await p.evaluate(()=>localStorage.setItem('riot13.signal','2'))
 await p.reload();await p.waitForFunction(()=>window.read?.().time>5)
 await key('s')
 await p.mouse.click(568,206);await p.mouse.click(568,260);await key('n')
 const gains=await p.evaluate(()=>[...read().profile.volume,read().profile.ambience])
 await p.reload();await p.waitForFunction(()=>window.read?.().time>5)
 assert.deepEqual(await p.evaluate(()=>[...read().profile.volume,read().profile.ambience]),gains)
 await key('v')
 for(let h=0;h<5;h++){
 assert.equal(await p.evaluate(()=>read().id),h)
 for(let i=0;i<3;i++){
 await p.waitForTimeout(330)
 if(driver===chromium)await p.screenshot({path:'shots/look-'+h+'-'+i+'.png'})
 await key('d')
 }
 await key('ArrowRight')
 }
 await key('Escape');await key('p')
 for(let i=0;i<26;i++){
 const j=(i+18)%26
 await p.waitForFunction(song=>read().sound.active===song&&read().sound.state==='running',j,{timeout:16000})
 console.log(driver.name(),j,'playing')
 if(i===2)await p.screenshot({path:'shots/radio-'+driver.name()+'.png'})
 await p.waitForTimeout(500)
 await key('ArrowRight')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
