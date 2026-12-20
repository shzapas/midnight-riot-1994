import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 const key=k=>p.keyboard.press(k)
 try{
 await key('s');await p.mouse.click(608,324);await key('r')
 assert.equal(await p.evaluate(()=>read().mode),'layout')
 for(const [x,y,a,b] of [[695,458,534,400],[130,424,261,380]]){
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps:5});await p.mouse.up()
 }
 await key('Enter')
 await p.reload();await p.waitForFunction(()=>window.read?.().time>5)
 assert.deepEqual(await p.evaluate(()=>[read().config.positions[0],read().config.positions[6]]),[[534,400],[261,380]])
 await key('p');await p.waitForFunction(()=>read().sound.active===18)
 await key('ArrowRight');await p.waitForFunction(()=>read().sound.active===19);await key('Enter')
 await key('z');assert.equal(await p.evaluate(()=>localStorage['riot.display']),'Widescreen')
 await p.setViewportSize({width:844,height:390})
 await key('F11')
 await p.waitForFunction(()=>document.querySelector('canvas').width>960)
 await key('Enter');await key('Enter');await key('Enter')
 await p.waitForFunction(()=>!read().stage.intro)
 await p.screenshot({path:'shots/'+driver.name()+'-fullscreen.png'})
 await p.setViewportSize({width:390,height:844})
 await p.waitForFunction(()=>document.querySelector('canvas').width===960)
 await p.setViewportSize({width:844,height:390})
 await p.waitForFunction(()=>document.querySelector('canvas').width>960)
 const api=await p.evaluate(()=>!!document.fullscreenElement)
 await key('F11')
 await p.waitForFunction(()=>!document.fullscreenElement&&document.querySelector('canvas').width===960)
 await p.setViewportSize({width:960,height:540})
 await p.evaluate(()=>{if(read().mode==='pause')dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))})
 await p.mouse.move(261,380);await p.mouse.down();await p.mouse.move(316,380)
 assert(await p.evaluate(()=>read().sx>0))
 await p.evaluate(()=>{
 const el=document.querySelector('canvas')
 el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))
 })
 await p.mouse.up()
 assert.equal(await p.evaluate(()=>read().sx),0)
 assert(await p.evaluate(()=>!document.querySelector('canvas').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))))
 await p.evaluate(()=>dispatchEvent(new Event('blur')))
 await key('Escape')
 assert.equal(await p.evaluate(()=>read().mode),'play')
 await p.evaluate(()=>dispatchEvent(new Event('blur')))
 assert.equal(await p.evaluate(()=>read().mode),'pause')
 assert.deepEqual(errors,[])
 console.log(driver.name(),'layout persistence, radio change, widescreen, landscape, resize, blur',api)
 }finally{await b.close()}
}
