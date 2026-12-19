import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 try{
 for(let k of ['2','ArrowLeft','Enter','Enter','Enter'])await p.keyboard.press(k)
 await p.keyboard.down('5')
 await p.waitForFunction(()=>read().stage.players[0].hp<=0)
 await p.keyboard.up('5')
 await p.evaluate(()=>{
 const held=new Set()
 function advance(){
 let [h,p]=read().stage.players,x=h.x-p.x,y=h.y-p.y
 for(const [key,down] of Object.entries({arrowleft:x< -10,arrowright:x>10,arrowup:y< -8,arrowdown:y>8,'5':Math.hypot(x,y)<66})){
 if(!!down!==held.has(key)){dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}));if(down)held.add(key);else held.delete(key)}
 }
 if(!p.rescues)requestAnimationFrame(advance)
 }
 advance()
 })
 await p.waitForFunction(()=>read().stage.players[1].rescues===1&&read().stage.players[0].shield>0)
 console.log(driver.name(),'partner revived')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
