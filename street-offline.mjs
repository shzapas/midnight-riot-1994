import {build} from 'vite'
import {readFileSync as read, writeFileSync as write, readdirSync} from 'node:fs'
const assets={}
for(const path of [...readdirSync('public/street').map(n=>'street/'+n),'city/enemy-actions.webp','city/outfit-actions.webp','city/finish.webp','city/streetwear.webp','city/dynasty.webp','city/boss.webp','city/gang.webp','music1.mp3','music4.mp3','music12.mp3','music13.mp3']){
 assets['./'+path]='data:'+(path.endsWith('.webp')?'image/webp':'audio/mpeg')+';base64,'+read('public/'+path).toString('base64')
}
const [bundle]=await build({configFile:false,publicDir:false,build:{write:false,lib:{entry:'street.ts',formats:['iife'],name:'Street'}}})
const html=read('index.html','utf8').replace(/<script.*?<\/script>/,'')
 .replace(/<link [^>]+>/g,'')
 .replace('<title>','<link rel="icon" href="data:image/svg+xml;base64,'+read('public/riot.svg').toString('base64')+'"><title>')
const loader=`
const offlineAssets=${JSON.stringify(assets)}
const originalFetch=window.fetch.bind(window)
window.fetch=(url,options)=>originalFetch(offlineAssets[url]||url,options)
const imageSrc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
Object.defineProperty(HTMLImageElement.prototype,'src',{...imageSrc,set(v){imageSrc.set.call(this,offlineAssets[v]||v)}})
`
write('../Street-Legends-Preview.html',html+'<script>'+loader+';'+bundle.output[0].code+'</script>')
