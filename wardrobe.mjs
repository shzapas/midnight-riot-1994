import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 try{
 await p.keyboard.press('v')
 for(let i=0;i<4;i++){
 for(let j=0;j<3;j++){
 await p.waitForTimeout(140);await p.screenshot({path:'shots/suit'+i+j+'.png'})
 await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>read().profile.skins[read().id]),0)
 await p.keyboard.press('d')
 }
 await p.keyboard.press('ArrowRight')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
