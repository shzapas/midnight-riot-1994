import {setup} from './campaign.mjs'
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
for(const driver of [chromium,webkit]){
 const {p,b,errors}=await setup(driver)
 const key=k=>p.keyboard.press(k)
 const wait=f=>p.waitForFunction(f,null,{timeout:10000})
 const reload=async()=>{await p.reload();await wait(()=>window.read?.().loaded)}
 try{
 await p.evaluate(()=>{localStorage.riot='{ "id":1,"wave":2,"score":777 }';localStorage.riot12='malformed'})
 await reload();await key('c');assert.equal(await p.evaluate(()=>read().stage.score),777)
 await p.evaluate(()=>localStorage.riot11='{"id":9,"metro":true,"wave":1,"score":345,"rescued":true}')
 await reload();await key('c');assert(await p.evaluate(()=>read().stage.metro&&read().stage.score===345))
 await reload();await key('s');await key('q');await key('h')
 const [dl]=await Promise.all([p.waitForEvent('download'),key('e')]);const path=await dl.path()
 await key('h')
 p.on('dialog',d=>d.accept())
 await key('i')
 const picker=p.locator('dialog[open] input[type=file]')
 const [file]=await Promise.all([p.waitForEvent('filechooser'),picker.click()])
 await file.setFiles(path)
 await wait(()=>window.read?.().mode==='menu'&&read().profile.difficulty===2)
 await key('s');await key('h');await key('h');await key('h');await key('Escape')
 await key('2');await key('Enter');await key('Enter');await key('Enter')
 await wait(()=>read().mode==='play'&&!read().stage.intro)
 await p.evaluate(()=>{
 window.devices=[1,-1]
 navigator.getGamepads=()=>devices.map((n,i)=>n===null?null:{index:i,axes:[n,0],buttons:Array.from({length:16},()=>({pressed:false}))})
 })
 await wait(()=>read().stage.players[0].x>350&&read().stage.players[1].x<398)
 await p.evaluate(()=>window.devices=[null,1])
 await wait(()=>read().stage.players[1].x>430)
 await p.evaluate(()=>window.devices=[-1,1])
 await wait(()=>read().stage.players[0].x<320&&read().stage.players[1].x>460)
 await p.evaluate(()=>window.devices=[1,null])
 await wait(()=>read().stage.players[0].x>365)
 const still=await p.evaluate(()=>read().stage.players[1].x)
 await wait(()=>read().stage.players[0].x>440)
 assert.equal(await p.evaluate(()=>read().stage.players[1].x),still)
 await p.evaluate(()=>window.devices=[0,-1])
 await wait(()=>read().stage.players[1].x<410)
 await p.evaluate(()=>{window.devices=[];dispatchEvent(new Event('blur'))})
 await wait(()=>read().mode==='pause')
 await key('Escape');await wait(()=>read().mode==='play')
 assert.deepEqual(errors,[])
 console.log(driver.name(),'import, export, legacy, corruption, disconnect, reconnect, focus OK')
 }catch(e){console.error(errors,await p.evaluate(()=>window.read?.().mode));throw e}finally{await b.close()}
}
