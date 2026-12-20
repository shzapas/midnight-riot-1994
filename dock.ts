import type {Actor} from './combat'

// Flush loading skids move in the floor plane. A rider can step off any edge.
export function skids(t:number,wave:number){
 const pulse=(time:number)=>Math.sin(time/94+wave)*185
 return [0,1].map(i=>{
 const sign=i?-1:1
 return {x:480+sign*pulse(t),y:418+i*68,dx:sign*(pulse(t)-pulse(t-1))}
 })
}
export function transport(t:number,wave:number,actors:Actor[]){
 const decks=skids(t,wave)
 for(const a of actors){
 if(a.air>0)continue
 for(const d of decks)if(Math.abs(a.y-d.y)<=27&&Math.abs(a.x-(d.x-d.dx))<=121){
 a.x+=d.dx;a.bound();break
 }
 }
}
export function loadingBay(c:CanvasRenderingContext2D,t:number,wave:number){
 c.save()
 const fill=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const rail='#1a1b30',amber='#ffa529'
 for(const {x,y} of skids(t,wave)){
 for(const dy of [-16,14]){
 fill(158,y+dy,644,6,rail);fill(158,y+dy,644,1,'#96b2bd')
 }
 fill(x-124,y-27,248,61,'#060819bf')
 fill(x-122,y-28,244,56,'#24364d')
 for(let j=0;j<20;j++){
 const u=x-119+j*12
 fill(u,y-22,11,43,'#405169');fill(u,y-22,1,43,'#5e758c')
 for(const v of [-27,22])fill(u,y+v,6,5,amber)
 }
 for(const v of [-115,108])fill(x+v,y+25,7,3,t%52<32?'#adffff':'#387a84')
 }
 const x=480+Math.sin(t/109)*315,y=163+Math.cos(t/45)*42
 fill(0,42,960,12,rail);fill(0,48,960,3,amber)
 for(const offset of [-25,25])fill(x+offset,50,2,y-50,rail)
 fill(x-39,46,78,25,rail);fill(x-36,50,72,16,amber)
 fill(x-55,y,110,12,amber);fill(x-50,y+12,100,47,'#122135')
 for(let j=-47;j<49;j+=9){fill(x+j,y+15,7,40,'#8e3b2e');fill(x+j,y+15,2,40,'#e57538')}
 fill(x-4,y-5,8,5,t%40<24?'#fff095':'#fc4944')
 c.restore()
}
