import {activity} from './market'
import {Actor,Stage} from './combat'
import {weather} from './streetLight'

const plates=new Map<number,HTMLImageElement>()
function sheet(id:number){
 if(!plates.has(id)){
 const plate=new Image()
 plate.src='./city/'+id+'.webp'
 plates.set(id,plate)
 if(plates.size>2)plates.delete(plates.keys().next().value!)
 }
 return plates.get(id)!
}
export function city(c:CanvasRenderingContext2D,g:Stage,t:number,quality:number){
 const n=g.district===5?12+g.wave:g.district===4?9+Math.min(2,g.wave):g.zone
 const image=sheet(n>>2)
 if(!image.naturalWidth)return false
 const x=2+836*(n%2),y=2+470*((n>>1)%2)
 const shift=Math.round(Math.max(-32,Math.min(32,(480-g.camera)*.07)))
 c.drawImage(image,x,y,832,466,-36+shift,-32,1032,578)
 if(quality){
 for(let j=405;j<540;j+=4){
 const dx=Math.round(3*Math.sin(t*.08+j*.3))
 c.drawImage(image,x,y+(j+32)*466/578,832,4*466/578,-36+shift+dx,j,1032,4)
 }
 c.save()
 c.globalCompositeOperation='screen'
 const glow=c.createRadialGradient(264+shift,141,1,264+shift,141,200)
 glow.addColorStop(0,n<9?'#ff842f80':'#52bcff77');glow.addColorStop(1,'#0000')
 c.globalAlpha=.5+.3*Math.sin(t/19)
 c.fillStyle=glow;c.fillRect(0,0,510,360)
 c.restore()
 }
 if(n===1||n===3||n===11||n===13){
 for(let j=0;j<20;j++){
 const u=(t+j*11)%121
 c.fillStyle='rgba(204,239,255,'+(.065*(1-u/121))+')'
 c.beginPath();c.arc(208+shift+Math.sin(j+t*.02)*u*.2,353-u,4+u*.16,0,7);c.fill()
 }}
 if(g.district===3)activity(c,g,t,shift,image)
 if([0,5,7,8,9,10].includes(n)&&quality)weather(c,t)
 return true
}

export const fighters=[new Image(),new Image()]
export function loadFighter(i:number){
 const img=fighters[i]
 if(!img.src)img.src='./city/'+['boss','gang'][i]+'.webp'
 return img
}
let actions:HTMLImageElement
const rows=[[5,16],[4,11,14,15],[6,10,12,13],[7,8]]
const atlases=new Map<HTMLImageElement,HTMLCanvasElement>()
export function villain(c:CanvasRenderingContext2D,a:Actor){
 const boss=[20,21,18,17].indexOf(a.id)
 const row=boss>=0?boss:rows.findIndex(group=>group.includes(a.id))
 if(row<0)return false
 const img=loadFighter(Number(boss<0))
 let atlas=atlases.get(img)
 if(row<0||!img.naturalWidth)return false
 if(!atlas){
 atlas=document.createElement('canvas');atlas.width=atlas.height=img.width
 const ctx=atlas.getContext('2d')!
 ctx.drawImage(img,0,0)
 const pixels=ctx.getImageData(0,0,img.width,img.height)
 // Discard residual translucent matte around the ink.
 for(let i=3;i<pixels.data.length;i+=4)if(pixels.data[i]<190)pixels.data[i]=0
 ctx.putImageData(pixels,0,0);atlases.set(img,atlas)
 }
 if(!actions){actions=new Image();actions.src='./city/enemy-actions.webp'}
 const strike=[4,5,6,15].includes(a.move)
 const extra=a.move===13&&a.age>=7?1:a.move===14&&a.lock>3?2:strike&&a.lock>15&&a.age>2?0:-1
 if(extra>=0&&actions.naturalWidth){
 const i=row+(boss<0?4:0)
 const left=[0,264,523,767,1024,1280,1536,1787,2048]
 const y=[32,335,515][extra],height=[234,134,237][extra]
 const width=left[i+1]-left[i],scale=extra===1?.71:.48
 c.save();c.translate(a.x,a.y-a.z);c.scale(a.face*scale,scale)
 c.drawImage(actions,left[i],y,width,height,-width/2,-height,width,height)
 c.restore();return true
 }
 const col=a.move===12||a.move===13?3:strike?(a.lock<4?0:a.lock<15?2:a.move===15?3:1):a.move===1?Math.floor(a.age/[9,5,8,7][row])%2:a.move===11?1:0
 const X=boss>=0?[0,314,627,941,1254]:[0,[284,262,267,255][row],609,[973,951,958,953][row],1261]
 const Y=boss>=0?[0,312,625,941,1254]:[0,314,626,926,1246]
 const w=X[col+1]-X[col],h=Y[row+1]-Y[row]
 c.save();c.translate(a.x,a.y-a.z);c.scale(a.face,1)
 c.drawImage(atlas,X[col],Y[row],w,h,-w*.245,-h*.49,w*.49,h*.49);c.restore()
 return true
}

export function downtown(c:CanvasRenderingContext2D,g:Stage,t:number,train:HTMLImageElement,quality:number){
 const image=sheet(4)
 if(!image.naturalWidth)return false
 const n=g.metro?3+Math.min(g.wave,2):g.district===2?6+[0,1,2,1,2][g.wave]:g.wave-1
 const dx=Math.round((480-g.camera)*.045)
 c.drawImage(image,3+(n%3)*557,3+Math.floor(n/3)*313,550,306,dx-36,-36,1032,576)
 if(n===4){
 const pos=t*5%2900-550
 for(let j=0;j<3;j++)c.drawImage(train,pos-493*j,177,496,149)
 c.drawImage(image,830,316,30,219,dx+472, -36,56,412)
 }
 if(n<3&&quality)weather(c,t)
 return true
}
