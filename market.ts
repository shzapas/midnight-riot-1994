import type {Stage} from './combat'
type Ctx=CanvasRenderingContext2D
let kitchen:HTMLCanvasElement,room:HTMLImageElement
export function prepareMarket(){
 if(room)return
 room=new Image();room.src='./city/shop.webp'
 const characters=new Image()
 characters.onload=()=>{
 kitchen=document.createElement('canvas');kitchen.width=characters.width;kitchen.height=characters.height
 const ctx=kitchen.getContext('2d')!
 ctx.drawImage(characters,0,0)
 const data=ctx.getImageData(0,0,kitchen.width,kitchen.height)
 for(let i=3;i<data.data.length;i+=4)if(data.data[i]<190)data.data[i]=0
 ctx.putImageData(data,0,0)
 }
 characters.src='./city/vendors.webp'
}
function person(c:Ctx,row:number,t:number,x:number,y:number,w:number){
 if(!kitchen)return
 const frame=Math.floor(t/(row===2?9:13))%4
 c.drawImage(kitchen,frame*362,row*362,362,362,x-w/2,y-w,w,w)
}
export function activity(c:Ctx,g:Stage,t:number,shift:number,plate:HTMLImageElement){
 const n=g.zone
 prepareMarket()
 if(n>6)return
 c.save()
 const drift=shift*1.35
 if(n===1||n===2||n===3){
 // Displace only the fabric strip. Stall uprights and counters stay fixed.
 const sx=2+(n%2)*836,sy=2+(n>>1)*470
 for(let j=0;j<52;j+=2){
 const sway=Math.sin(t*.046+j*.043)*j*.09
 c.drawImage(plate,sx,sy+118+j,832,2.1,-36+shift+sway,-32+(118+j)*578/466,1032,2.8)
 }
 }
 if(n===1||n===3)person(c,0,t,194+drift,391,161)
 if(n===1||n===2||n===4)person(c,1,t+19,748+drift,395,155)
 if(n!==3){
 c.globalAlpha=.78;person(c,2,t,(t*1.08+220*n)%1260-140+shift,385,127)
 }
 c.restore()
}
export function storeInterior(c:Ctx,t:number,zone:number,side:number){
 if(!room?.naturalWidth)return
 c.save()
 const scale=(960+2*side)/960
 c.drawImage(room,-side,(1-scale)*320,960*scale,540*scale)
 c.fillStyle='#16041d55';c.fillRect(-side,0,960+side*2,540)
 person(c,zone===3||zone===1?0:1,t,749,472,338)
 c.restore()
}
