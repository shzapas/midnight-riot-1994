export const ids=[0,1,2,9,19]
export const padDefaults=()=>({positions:[] as (number[]|null)[],dpad:false,size:1,opacity:.7,bind:[0,1,2,3,4,5],sensitivity:1})
type Controls=ReturnType<typeof padDefaults>
export type Checkpoint={id:number,second?:number,district:number,wave:number,score:number,ticks:number,peak:number,found:boolean,rescued:boolean,roof?:boolean}
const empty=()=>({schema:12,ambience:5,ghost:false,lantern:false,tailor:false,impulse:[0,0,0,0],leaf:[0,0,0,0],paths:[0,0,0,0],xp:{} as Record<number,number>,pads:[padDefaults(),padDefaults()],volume:[4,6],checkpoint:null as Checkpoint|null,done:0,awards:0,missions:0,skins:[0,0,0,0],fx:[0,0,0,0],boards:[[],[],[]] as number[][],records:[0,0,0],runs:[0,0],difficulty:1,quality:1,crt:0,coins:0})
const number=(n:unknown,max=1e9)=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max
const list=(v:any,n:number,max:number)=>Array.isArray(v)&&v.length===n&&v.every(x=>number(x,max))
function validPad(p:Controls){
 if(p&&typeof p==='object'&&p.positions===undefined)p.positions=[]
 return p&&Array.isArray(p.positions)&&p.positions.length<=7&&p.positions.every(pt=>pt===null||list(pt,2,960)&&pt[1]<=540)&&typeof p.dpad==='boolean'&&list(p.bind,6,5)&&new Set(p.bind).size===6&&
 [p.opacity,p.size,p.sensitivity].every(Number.isFinite)&&p.opacity>=.24&&p.opacity<=1&&p.size>=.74&&p.size<=1.17&&p.sensitivity>=.5&&p.sensitivity<=2
}
function validPoint(c:Checkpoint){
 return c&&ids.includes(c.id)&&(c.second===undefined||ids.includes(c.second))&&number(c.district,5)&&number(c.wave,[3,3,4,8,3,3][c.district])&&
 [c.ticks,c.score,c.peak].every(n=>number(n))&&[c.found,c.rescued,c.roof??false].every(v=>typeof v==='boolean')
}
export function parse(raw:string){
 const v=JSON.parse(raw)
 if(v.ambience===undefined)v.ambience=5
 if(!number(v.ambience,10))throw Error("Фон")
 for(const flag of ['ghost','lantern','tailor']){
 if(v[flag]===undefined)v[flag]=false
 if(typeof v[flag]!=='boolean')throw Error('Файл повреждён')
 }
 if(!v.ghost&&(v.checkpoint?.id===19||v.checkpoint?.second===19))throw Error('GHOST')
 const slots=v.ghost?5:4
 if(slots===5)for(const key of ['skins','fx','leaf','paths','impulse']){
 if(v[key]===undefined&&['leaf','paths','impulse'].includes(key))v[key]=Array(5).fill(0)
 }
 if(v?.schema!==12||!v.xp||Array.isArray(v.xp)||typeof v.xp!=='object'||!Object.keys(v.xp).every(k=>ids.map(String).includes(k)&&number(v.xp[k]))||
 !Array.isArray(v.pads)||v.pads.length!==2||!v.pads.every(validPad)||!list(v.volume,2,10)||!list(v.skins,slots,2)||!list(v.fx,slots,2)||!list(v.records,3,1e9)||!list(v.runs,2,1e9)||
 !number(v.difficulty,3)||!number(v.quality,2)||!number(v.crt,2)||!number(v.done,63)||![v.awards,v.missions,v.coins].every(n=>number(n))||
 !(v.checkpoint===null||validPoint(v.checkpoint)))throw Error('Файл повреждён или несовместим')
 for(const key of ['impulse','leaf']){
 if(v[key]===undefined)v[key]=[0,0,0,0]
 if(!list(v[key],slots,key==='leaf'?2:1))throw Error('Повреждены способности')
 }
 if(v.paths===undefined)v.paths=[0,0,0,0]
 if(!list(v.paths,slots,2))throw Error('Неизвестный боевой стиль')
 if(v.boards===undefined)v.boards=v.records.map((n:number)=>n?[n]:[])
 if(!Array.isArray(v.boards)||v.boards.length!==3||!v.boards.every((row:any,i:number)=>
 Array.isArray(row)&&row.length<=5&&(row[0]??0)===v.records[i]&&
 row.every((score:number,j:number)=>number(score)&&score>0&&(!j||score<=row[j-1]))))throw Error('Повреждены рекорды')
 return v as ReturnType<typeof empty>
}
function old(k:string){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
export function load(){
 for(let key of ['riot12','riot12.last'])try{return parse(localStorage.getItem(key)||'')}catch{}
 let data=empty()
 for(let id of ids){const n=old('riotXP')?.[id];if(number(n))data.xp[id]=n}
 const p={...padDefaults(),...old('riotPad')}
 if(validPad(p))data.pads[0]=p
 const volume=old('riotVolume');if(list(volume,2,10))data.volume=volume
 for(let k of ['riot11','riot']){
 const v=old(k)
 if(v){const c={ticks:0,peak:0,found:false,rescued:false,...v,district:v.metro?1:0}
 if(validPoint(c)){data.checkpoint=c;break}}
 }
 return data
}
export const profile=load()
export function persist(){
 const raw=JSON.stringify(profile)
 parse(raw)
 try{
 const prev=localStorage.getItem('riot12')
 if(prev){try{parse(prev);localStorage.setItem('riot12.last',prev)}catch{}}
 localStorage.setItem('riot12',raw)
 return true
 }catch{return false}
}
export function exportSave(){
 const blob=new Blob([JSON.stringify(profile,null,2)],{type:'application/json'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download='midnight-1994.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
export function importSave(){
 if(document.querySelector('dialog[open]'))return
 const dialog=document.createElement('dialog')
 dialog.style.cssText='color:#fff;background:#100e26;border:2px solid #55efff;padding:24px;font:bold 17px sans-serif;max-width:80vw'
 dialog.innerHTML='<form method="dialog"><label>Загрузить сохранение JSON<br><br><input type="file" accept=".json,application/json"></label><br><br><button>Отмена</button></form><p role="alert"></p>'
 document.body.append(dialog)
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('close',()=>dialog.remove(),{once:true})
 const file=dialog.querySelector('input')!
 dialog.showModal()
 file.focus()
 file.onchange=async()=>{
 const item=file.files?.[0];if(!item)return
 try{
 if(item.size>65536)throw Error()
 const value=parse(await item.text())
 if(!confirm('Загрузить сохранение? Текущий прогресс останется в резервной копии.'))return
 localStorage.setItem('riot12.import-backup',JSON.stringify(profile))
 localStorage.setItem('riot12',JSON.stringify(value));location.reload()
 }catch{
 file.value=''
 dialog.querySelector('p')!.textContent='Проверьте файл и свободное место.'
 }
 }
}

export function submitScore(game:number,score:number){
 if(!number(game,2)||!number(score)||!score)return
 const row=profile.boards[game]
 row.push(score)
 row.sort((a,b)=>b-a)
 row.splice(5)
 profile.records[game]=row[0]
}
