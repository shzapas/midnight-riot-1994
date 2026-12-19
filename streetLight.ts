import {art} from './streetArt'
type Context=CanvasRenderingContext2D
function glow(c:Context,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'#00000000')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
export function avenue(c:Context,camera:number,t:number){
 const road=art[6],offset=(480-camera)*.054
 c.save();c.imageSmoothingEnabled=true
 c.drawImage(road,-36+offset,-25,1032,565)
 // Skyline behind girders moves more slowly than the near façades.
 c.save();c.translate(-36+offset,-25);c.scale(1032/1672,565/941)
 c.beginPath();c.rect(642,0,355,357);c.clip()
 c.drawImage(road,-offset*1.14,0);c.restore()
 for(let y=427;y<540;y+=3){
 const shift=2*Math.sin(y*4+t*.075)+Math.sin(y+t*.052)*3
 c.drawImage(road,0,(y+25)*941/565,1672,3*941/565,-36+offset+shift,y,1032,3)
 }
 const shade=c.createLinearGradient(0,0,0,540)
 shade.addColorStop(0,'#030824d9');shade.addColorStop(.33,'#040b2112');shade.addColorStop(.61,'#05052465');shade.addColorStop(.86,'#09052740');shade.addColorStop(1,'#07061c98')
 c.fillStyle=shade;c.fillRect(-10,0,990,540)
 c.globalCompositeOperation='screen'
 if(t%391>5)glow(c,116+offset,170,170,'#00cbff49')
 glow(c,763+offset,179,156,'#ff154257')
 glow(c,489+offset*.3,35,111,'#287aff63')
 for(let j=0;j<20;j++){
 const age=(j*19+t)%117
 glow(c,794+offset+Math.sin(j+t*.025)*age*.13,299-age*.58,8+age*.16,'#ffeadd15')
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
