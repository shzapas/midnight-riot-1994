import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
for(const driver of [chromium,webkit]){
 const b=await driver.launch(driver===chromium&&fs.existsSync('/usr/bin/chromium')?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:driver===webkit&&process.env.WLIB?{executablePath:'/tmp/browser/pw_run.sh'}:{})
 try{
 const p=await b.newPage({viewport:{width:960,height:540},offline:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(String(e));console.log(e)})
 p.on('request',r=>{if(!r.isNavigationRequest()&&/^https?:/.test(r.url()))errors.push(r.url())})
 await p.route('https://preview.test/?qa',r=>r.fulfill({path:'../Street-Legends-Preview.html'}))
 await p.goto('https://preview.test/?qa')
 await p.waitForFunction(()=>window.read?.().time>5)
 await p.keyboard.press('Enter')
 await p.waitForFunction(()=>read().stage.ticks>=12)
 await p.screenshot({path:'shots/file-'+driver.name()+'.png'})
 assert.deepEqual(errors,[]);console.log(driver.name(),'file offline OK')
 }finally{await b.close()}
}
