import {Stage,Actor} from './combat'
import {profile,persist} from './save'
import {tone} from './audio'
export const titles=['NEON RACER ’94','GALAXY RAID','STREET CHAMPION']
type Dot={x:number,y:number,hp:number}
export class Arcade{
 clock=0;points=0;x=0;y=448;speed=0;distance=0;fuel=100;life=7;round=0;over=false;won=false
 shots:Dot[]=[];targets:Dot[]=[];fire:Dot[]=[]
 ring=new Stage(0)
 constructor(public game:number){
 if(game===0)for(let i=0;i<9;i++)this.targets.push({x:i%3-1,y:140+i*132,hp:1})
 if(game===1)this.wave()
 }
 wave(){
 this.round++
 this.targets= this.round===4?[{x:0,y:132,hp:32}]:Array.from({length:10},(_,i)=>({x:(i%5-2)*105,y:95+68*Math.floor(i/5),hp:this.round}))
 }
 end(ok:boolean){
 this.over=true;this.won=ok
 profile.records[this.game]=Math.max(this.points,profile.records[this.game])
 if(this.points>=100){profile.coins++;profile.awards|=1<<this.game}
 persist();tone(ok?850:132,.45)
 }
 tick(dx:number,dy:number,a:boolean,b:boolean){
 if(this.over)return
 this.clock++
 if(this.game===0){
 this.x=Math.min(1.7,Math.max(-1.7,this.x+dx*.055-Math.sin(this.distance/103)*.008))
 let boost=a&&this.fuel>0
 this.fuel=Math.min(100,this.fuel+(boost?-.25:.05))
 this.speed+=((Math.abs(this.x)>1.35?.34:boost?1.88:1.04)-this.speed)*.06
 this.distance+=this.speed
 for(let car of this.targets){
 car.y+=.36
 if(car.hp&&car.y<this.distance){
 car.hp=0
 if(Math.abs(car.x-this.x)<.39){this.speed=-2.7;tone(92,.26)}
 else{this.points+=150;tone(420)}
 }}
 if(this.distance>1660||this.clock>=1860)this.end(this.distance>1660)
 }else if(this.game===1){
 this.x=Math.max(-396,Math.min(396,this.x+dx*7));this.y=Math.max(280,Math.min(489,this.y+dy*6))
 if(a&&this.clock%7===0){for(let i=0;i<Math.min(3,this.round);i++)this.shots.push({x:this.x+(i-(Math.min(3,this.round)-1)/2)*28,y:this.y,hp:1});tone(880,.04)}
 for(let t of this.targets){
 t.x+=Math.cos(this.clock/40)*(this.round===4?5:1.6)
 for(let s of this.shots)if(s.hp&&t.hp>0&&Math.abs(t.x-s.x)<(this.round===4?95:28)&&Math.abs(t.y-s.y)<25){
 t.hp--;s.hp=0;this.points+=30;if(!t.hp)tone(160,.22)}
 }
 this.targets=this.targets.filter(t=>t.hp>0)
 if(this.clock%47===0&&this.targets.length){
 let t=this.targets[(this.clock/47)%this.targets.length]
 for(let i=this.round===4?-2:0;i<=(this.round===4?2:0);i++)this.fire.push({x:t.x+i*58,y:t.y,hp:1})
 }
 this.shots=this.shots.filter(s=>(s.y-=12)>0&&s.hp)
 this.fire=this.fire.filter(s=>{s.y+=5;if(Math.hypot(s.x-this.x,s.y-this.y)<23){this.life--;tone(99);return false}return s.y<540})
 if(!this.life||this.clock>=2700)this.end(false)
 else if(!this.targets.length){if(this.round===4)this.end(true);else this.wave()}
 }else{
 let g=this.ring
 g.step(dx,dy,b)
 g.actions([a?[4]:[]])
 this.points=g.score+g.peak*50
 if(!g.enemies.length&&g.state==='fight'){g.wave++;g.difficulty=Math.min(3,g.wave+1);g.spawn()}
 if(g.state!=='fight'||this.clock>=2700)this.end(g.state==='won')
 }
 }
 draw(c:CanvasRenderingContext2D,sprite:(p:Actor,s?:number)=>void){
 const rect=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const ship=(x:number,y:number,r:number,col:string)=>{
 c.save();c.translate(x,y);c.scale(r/24,r/24)
 const rows=['       W       ','       W       ','      WAW      ','      AWA      ','   B  ACA  B   ','   W AACAA W   ',' B W AWWWA W B ',' WBAABWWWB AABW','AAAWBBACABBWAAA','ABABBBWWWBBBABA','A  WCABBACW  A ','    WB   BW    ','    F     F    ','    C     C    ']
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
 const color=({A:col,B:'#514178',W:'#f8edc3',C:'#32e2ff',F:this.clock%5?'#ff6340':'white'} as Record<string,string>)[rows[j][i]]
 if(color)rect(i*4-30,j*4-27,4,4,color)}
 c.restore()
 }
 if(this.game!==2){
 rect(0,0,960,540,'#100d32')
 for(let i=0;i<170;i++)rect(i*113%960,(i*53+this.clock*(i%3+1))%540,2,2,'#9b95ff')
 }
 if(this.game===0){
 c.fillStyle='#ff4879';c.beginPath();c.arc(480,161,94,0,7);c.fill()
 for(let i=0;i<63;i++)rect(i*16,190-i*43%93,15,114,'#221441')
 const curve=(t:number)=>480+Math.sin(this.distance/103)*(1-t)**2*242
 for(let y=192;y<540;y+=3){
 let t=(y-191)/349,w=36+375*t,x=curve(t),stripe=Math.floor(11/t+this.distance*.12)%2
 rect(0,y,960,3,stripe?'#572271':'#411e62')
 rect(x-w,y,2*w,3,stripe?'#271f48':'#292249')
 for(let side of [-1,1]){rect(x+side*w,y,15*t,3,stripe?'white':'#fd3366');if(stripe)rect(x+side*w/3,y,6*t,3,'#fecf72')}
 }
 const car=(x:number,y:number,t:number,col:string)=>{
 rect(x-53*t,y-33*t,106*t,42*t,col);rect(x-36*t,y-50*t,72*t,21*t,col);rect(x-30*t,y-46*t,60*t,16*t,'#161533')
 for(let j=0;j<4;j++)rect(x-31*t,y-(45-j*5)*t,62*t,2*t,'#74689c');rect(x-13*t,y-4*t,26*t,9*t,'#fff0c1');rect(x-54*t,y-32*t,108*t,3*t,'#ffd7bc');rect(x-49*t,y-23*t,98*t,16*t,'#111023')
 for(let j of [-44,25]){rect(x+j*t,y-20*t,20*t,8*t,'#ffdb7c');rect(x+j*t,y+6*t,20*t,10*t,'#090915')}
 }
 for(let a of this.targets)if(a.hp){let t=1/(1+(a.y-this.distance)/85);car(curve(t)+a.x*(30+200*t),200+270*t,t,'#00d9eb')}
 car(480+230*this.x,470,1,'#ff2666')
 rect(23,82,this.fuel*2,8,'#2bfaff');rect(320,82,this.distance*.19,7,'#ffdc62')
 }else if(this.game===1){
 ship(480+this.x,this.y,23,'#52ffff')
 for(let t of this.targets){ship(480+t.x,t.y,this.round===4?-77:-22,'#ff3579');rect(469+t.x,t.y+25,t.hp*3,4,'#ffe469')}
 for(let a of this.shots)rect(479+a.x,a.y,4,19,'#00ffff')
 for(let a of this.fire)rect(474+a.x,a.y,12,14,'#ff9625')
 rect(23,82,35*this.life,8,'#ff3954')
 }else{
 for(let a of [this.ring.hero,...this.ring.enemies])sprite(a)
 rect(23,82,Math.max(0,this.ring.hero.hp)*2,9,'#ff2764')
 }
 }
}
