import type {Stage,Player} from './combat'

type Ctx=CanvasRenderingContext2D
// Pixel-scale insulated handle, collar, charge indicators and split electrode.
function baton(c:Ctx){
 c.fillStyle='#0b0925';c.fillRect(-8,-7,84,14)
 c.fillStyle='#6b6589';c.fillRect(-6,-5,30,10)
 for(let x=-5;x<22;x+=5){c.fillStyle='#241f48';c.fillRect(x,-4,3,9)}
 c.fillStyle='#ffab37';c.fillRect(20,-7,6,14)
 c.fillStyle='#5b65a3';c.fillRect(26,-5,41,10)
 c.fillStyle='#d2f3ff';c.fillRect(28,-5,38,2)
 c.fillStyle='#43eaf9';c.fillRect(38,-1,25,3)
 c.fillRect(68,-5,9,3);c.fillRect(68,2,9,3)
}
export function floorItems(c:Ctx,s:Stage,time:number){
 for(const item of s.drops){
 c.save();c.translate(item.x,item.y)
 c.fillStyle='#080720bb';c.beginPath();c.ellipse(0,0,45,7,0,0,Math.PI*2);c.fill()
 c.font='900 14px sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#100c29';c.fillStyle='#9dfbff'
 const label=item.kind==='pulse'?'X   /   VOLT':'X   /   +35'
 c.strokeText(label,0,-41);c.fillText(label,0,-41)
 c.translate(0,-14+Math.sin(time/14)*2)
 if(item.kind==='pulse'){c.rotate(-.16);c.translate(-34,0);baton(c)}
 else{
 c.fillStyle='#141030';c.fillRect(-10,-19,20,27)
 c.fillStyle='#918fb2';c.fillRect(-7,-22,14,4)
 c.fillStyle='#18ccc9';c.fillRect(-8,-17,16,22)
 c.fillStyle='#162e59';c.fillRect(-8,-14,16,15)
 c.fillStyle='#ffe186';c.fillText('ϟ',0,-2)
 }
 c.restore()
 }
}
export function equipped(c:Ctx,p:Player,scale=1){
 if(!(p.charges||p.swing)||p.hp<=0)return
 c.save();c.translate(p.x,p.y-p.z);c.scale(scale*p.face,scale)
 if(p.swing&&[4,6].includes(p.move)){
 c.translate(60,-107);c.rotate(-.5+1.2*(1-p.swing/12))
 c.shadowColor='#69ffff';c.shadowBlur=10
 baton(c)
 }else if(p.move<=2||p.move===10){
 c.translate(21,-102);c.rotate(-1.06);baton(c)
 }
 c.restore()
 c.fillStyle='#59edff';for(let i=0;i<p.charges;i++)c.fillRect(p.x-22+i*12,p.y+5,9,4)
}
