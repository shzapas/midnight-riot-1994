import {Actor,Stage} from './combat'

export const events=['RAINFALL AVENUE','ТРЕНИРОВКА','ТУРНИР','ВЫЖИВАНИЕ','BOSS RUSH']
export const bosses=[8,12,17,18,20,21]
export const bossNames=['RESONANCE','CONDUCTOR','OVERDRIVE','PHANTOM','IRON DOCK','ECHO PRIME']
export class Ring extends Stage{
 round=0
 best=0
 sparring=false
 get final(){return true}
 constructor(public event:number,hero:number,second?:number){
 super(hero,false,3,second,3)
 this.sparring=event===1
 try{this.best=Number(localStorage.getItem('ring13.'+event))||0}catch{}
 if(event===3)this.players.forEach(p=>p.lives=1)
 this.resetRound()
 }
 resetRound(){
 const survivors=[0,1,2,9,3].filter(id=>!this.players.some(p=>p.id===id))
 let roster=[3]
 if(this.event===2)roster=[survivors[this.round%survivors.length]]
 if(this.event===3)roster=Array.from({length:Math.min(3,this.players.length+Math.floor(this.round/3))},(_,j)=>survivors[(this.round+j)%survivors.length])
 if(this.event===4)roster=[bosses[this.round]]
 this.enemies=roster.map((id,i)=>{
 const enemy=new Actor(id,[744,854,92][i],451+i*28)
 enemy.face=i===2?1:-1
 const hp=this.event===0?360:this.event===1?260:this.event===2?150+this.round*75:this.event===3?95+this.round*9:enemy.max
 enemy.hp=enemy.max=Math.round(hp*(this.players.length===2&&this.event!==3?1.65:1))
 return enemy
 })
 if(this.event===3)this.difficulty=Math.min(3,1+Math.floor(this.round/3))
 this.intro=this.round?64:0;this.box=0;this.beat=this.danger=this.repeat=0;this.phase=1
 this.state='fight'
 this.players.forEach((p,i)=>{
 p.x=i?433:226;p.y=i?491:451
 p.air=p.push=p.lock=0;p.face=1;p.act(0)
 if(this.sparring){p.hp=p.max;p.energy=100}
 else if(this.round&&p.hp>0&&this.event!==3)p.hp=Math.min(p.max,p.hp+35)
 })
 }
 advance(){
 if(this.state==='fight')return
 if(this.event&&this.score>this.best){
 this.best=this.score
 try{localStorage.setItem('ring13.'+this.event,String(this.best))}catch{}
 }
 if(this.state!=='won'||!this.event)return
 if(this.event===2&&this.round>=2||this.event===4&&this.round>=bosses.length-1)return
 this.round++
 this.resetRound()
 }
}
