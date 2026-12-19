import {art} from './streetArt'
type Context=CanvasRenderingContext2D
function glow(c:Context,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'#00000000')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function layer(w:number,h:number){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 return canvas.getContext('2d')!
}
const facade=layer(1032,565),haze=layer(64,64),lights=layer(1032,565)
let ready=false
function prepare(){
 const c=facade
 c.drawImage(art[6],0,0,1032,565)
 c.save();c.translate(36,25)
 const shade=c.createLinearGradient(0,0,0,540)
 shade.addColorStop(0,'#030824d9');shade.addColorStop(.33,'#040b2112');shade.addColorStop(.61,'#05052465');shade.addColorStop(.86,'#09052740');shade.addColorStop(1,'#07061c98')
 c.fillStyle=shade;c.fillRect(-36,-25,1032,565)
 c.restore()
 glow(haze,32,32,32,'#ffeadd15')
 glow(lights,799,204,156,'#ff154257')
 glow(lights,525,60,111,'#287aff63')
 ready=true
}
export function avenue(c:Context,camera:number,t:number){
 if(!ready)prepare()
 const road=facade.canvas,offset=Math.round((480-camera)*.054)
 c.save()
 c.drawImage(road,-36+offset,-25)
 // The skyline sits behind the near façades.
 c.drawImage(road,397-Math.round(offset*.7),25,218,190,361+offset,0,218,190)
 for(let y=427;y<540;y+=3){
 const shift=Math.round(2*Math.sin(y*4+t*.075)+Math.sin(y+t*.052)*3)
 c.drawImage(road,36,y+25,960,3,offset+shift,y,960,3)
 }
 c.globalCompositeOperation='screen'
 c.drawImage(lights.canvas,-36+offset,-25)
 if(t%391>5)glow(c,116+offset,170,170,'#00cbff49')
 for(let j=0;j<20;j++){
 const age=(j*19+t)%117,r=8+age*.16
 c.drawImage(haze.canvas,794+offset+Math.sin(j+t*.025)*age*.13-r,299-age*.58-r,2*r,2*r)
 }
 c.restore()
}
export function weather(c:Context,t:number){
 c.save();c.globalCompositeOperation='screen'
 c.lineWidth=1;c.strokeStyle='#b9daf64a';c.beginPath()
 for(let i=0;i<196;i++){
 const y=(i*173+t*(8+i%6))%558,x=((i*487-t*2)%1000+1000)%1000
 c.moveTo(x,y);c.lineTo(x-2,y+7+i%10)
 }
 c.stroke()
 for(let i=0;i<24;i++){
 const age=(t+i*7)%29
 c.strokeStyle=age<10?'#90bfff70':'#b0d7ff21'
 c.beginPath();c.ellipse(i*149%963,409+i*61%130,age*.58+1,age*.11+.2,0,0,Math.PI*2);c.stroke()
 }
 c.restore()
}
