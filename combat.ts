import {tone} from './audio'
export const campaign=['Неоновые улицы','Метрополитен','Ночной клуб','Китайский квартал','Порт','Лаборатория','Магистраль','Радиобашня']
export const waves=[[3,4],[5,6],[4,7,3],[8]]
export class Actor{
 hp:number;max:number;face=1;move=0;lock=0;age=0;air=0;cd=0;push=0
 constructor(public id:number,public x:number,public y:number){
 this.hp=this.max=[160,125,110,48,42,90,65,76,340,122,67,61,420][id]}
 act(move:number,d=0){if(move!==this.move||d)this.age=0;this.move=move;this.lock=d}
 get z(){return 98*Math.sin(Math.PI*this.air/38)}
 tick(){this.age++;if(this.lock>0)this.lock--;if(this.air)this.air--;this.cd--;this.x+=this.push;this.push*=.82;this.bound()}
 bound(){this.x=Math.max(52,Math.min(908,this.x));this.y=Math.max(389,Math.min(515,this.y))}
}
export class Stage{
 hero:Actor; enemies:Actor[]=[];wave=0;score=0;energy=50;lives=3;combo=0;timer=0;stop=0;intro=0;box=1;shake=0;state='fight';particles:number[][]=[]
 reinforced=false;shock=0;ticks=0;peak=0;counter=0;flash='';flashTime=0;rescued=false;found=false;reward=0
 constructor(id:number,public metro=false,public level=1){this.hero=new Actor(id,320,451);this.spawn()}
 spawn(){this.reinforced=false;this.shock=0;this.box=1;this.enemies=(this.metro?[[10,11],[11,4,10],[10,6,11],[12]]:waves)[this.wave].map((id,i)=>new Actor(id,[738,110,870][i],410+39*i));this.intro=this.wave===3?140:50}
 spark(a:Actor){
 for(let i=0;i<18;i++)this.particles.push([a.x,a.y-77-a.z,Math.random()*22-11,Math.random()*18-10,15])
 }
 attack(m:number){
 let h=this.hero
 if(this.intro||this.stop||this.state!=='fight')return
 if(h.lock&&!(h.move===4&&m===5&&h.age>=6||h.move===11&&m===4&&h.age>7||h.move===7&&m===4&&h.age>8))return
 if(h.move===11&&m===4)this.counter=12
 if(this.level>=3&&m===5&&h.air&&this.energy>=15){this.energy-=15;this.counter=18;h.push=h.face*10}
 if(m===15){if(this.energy<50)return;this.energy-=50}
 if(m===3){if(!h.air){h.air=38;tone(580);h.act(3)}return}
 if(m===11){h.push=h.face*(h.id===2||h.id===9?18:13);h.act(11,17);return}
 let targets=this.enemies.filter(e=>e.hp>0&&Math.abs(e.y-h.y)<49&&Math.abs(e.x-h.x)<137)
 if(m===8){targets=targets.filter(e=>Math.abs(e.x-h.x)<85);if(!targets.length)return}
 if(h.air&&m!==15)m=7
 else if(m===4&&this.combo%3===2)m=6
 h.act(m,m===15?32:m===4?([14,10,12][h.id]||9):m===7?13:22)
 tone(130)
 if(m===15)targets=this.enemies.filter(e=>e.hp>0)
 if(targets.length)h.face=Math.sign(targets[0].x-h.x)||1
 if(this.box===1&&Math.abs(h.x-530)<123&&Math.abs(h.y-462)<58){this.box=2;tone(950,.3)
 if(this.metro){
 this.shock=38
 for(let a of this.enemies)if(a.hp>0&&Math.abs(a.x-530)<210){a.hp-=32;this.spark(a);a.act(a.hp<=0?13:12,32)}
 }}
 for(let e of targets){
 let dir=Math.sign(e.x-h.x)||1
 if(dir!==h.face&&m!==15)continue
 if(e.move===10&&m===4){tone(65);continue}
 let crit=Math.random()<.12||this.counter>0
 let finish=e.move===13&&m===5, special=m===15
 let chain=m===6||this.level>=2&&m===5&&this.combo>0
 if(finish||special||chain||crit||m===7){
 this.flash=finish?'ФИНИШ':special?(['ГРОМ','ЦИКЛОН','КОМЕТА'][h.id]||'ЛУННАЯ ТЕНЬ'):this.counter>0?'КОНТРУДАР':m===7?'ВОЗДУХ':chain?'КАСКАД':'КРИТ!'
 this.flashTime=36
 }
 if(finish)e.hp-=45
 if(chain)e.hp-=this.level>=2?17:6
 if(m===7&&h.id===2)e.hp-=15
 if(special&&h.id===9){h.hp=Math.min(h.max,h.hp+12);e.air=36}
 if(special&&h.id===1)e.hp-=18
 if(special&&h.id===2)h.air=38
 if(h.id===9&&m===6)e.air=34
 if(special)tone(760,.56,1,'sawtooth')
 e.hp-=(m===15?62:m===8?35:m===4?13:22)*([1.25,1,1.05][h.id]||1.06)*(crit?1.6:1)
 this.score+=crit?250:100;this.combo++;this.peak=Math.max(this.peak,this.combo);this.timer=100
 if(m!==15)this.energy=Math.min(100,this.energy+9)
 this.spark(e);this.shake=crit||m!==4?8:3;this.stop=this.shake/2|0;tone(crit?450:210,.22,1,'sawtooth')
 e.push=dir*(m===8?27:m===4?2:8)
 if(e.hp<=0||m===8||m===15)e.act(13,36)
 else if(![8,12].includes(e.id)||e.move!==15)e.act(12,[8,12].includes(e.id)?6:15)
 }
 }
 step(dx:number,dy:number,block:boolean){
 if(this.stop){this.stop--;return}
 if(this.intro){this.intro--;return}
 let h=this.hero
 this.shock--;this.ticks++;this.flashTime--;this.counter--
 if(this.wave===1&&!this.rescued&&Math.hypot(h.x-690,h.y-405)<64){this.rescued=true;this.score+=500;tone(700)}
 if(this.wave===2&&!this.found&&Math.hypot(h.x-286,h.y-486)<52){this.found=true;this.score+=500;tone(850)}
 this.shake*=.78;this.particles=this.particles.filter(p=>{p[0]+=p[2];p[1]+=p[3]++;return --p[4]})
 if(--this.timer<=0)this.combo=0
 h.tick()
 if(h.move===8&&h.lock===13)h.act(9,13)
 if(h.hp<=0){
 if(!h.lock){if(--this.lives===0)this.state='lost';else{h.hp=h.max;h.act(14,24);h.x=430;this.energy=100}}
 return}
 if(!h.lock){
 if(dx)h.face=Math.sign(dx)
 h.act(h.air?3:block?10:dx||dy?2:0)
 if(!block){h.x+=dx*([5,6,6.6][h.id]||7);h.y+=dy*4;h.bound()}
 if(h.move===2&&h.age%14===1)tone(70,.05)
 }
 if(this.box===2&&Math.hypot(h.x-530,h.y-462)<46){this.box=0;h.hp=Math.min(h.max,h.hp+40);tone(890)}
 this.enemies=this.enemies.filter(e=>e.hp>0||e.lock)
 if(!this.enemies.length&&this.metro&&this.wave<3&&!this.reinforced){
 this.reinforced=true
 this.enemies=[[11,10],[5,11],[10,7,11]][this.wave].map((id,i)=>new Actor(id,[70,890,110][i],410+38*i))
 this.flash='ПОДКРЕПЛЕНИЕ';this.flashTime=80;return
 }
 if(!this.enemies.length){if(this.wave===3){this.reward=100+50*(+this.rescued + +this.found + +(this.ticks<3600) + +(this.peak>=6));this.state='won';h.act(16)}else if(h.x>857){this.wave++;h.x=190;this.spawn()}return}
 for(let [i,e] of this.enemies.entries()){
 e.tick();if(e.hp<=0)continue
 let x=h.x-e.x,y=h.y-e.y,boss=[8,12].includes(e.id),rage=boss&&e.hp<e.max/2
 if(e.lock){
 if(e.id===12&&e.move===15&&e.lock<17&&e.lock>5)e.x+=e.face*10
 if(e.lock===5&&[4,5,6,15].includes(e.move)&&Math.abs(x)<(e.move===15?200:120)&&Math.abs(y)<51&&![11,14].includes(h.move)&&h.z<49&&h.hp>0){
 if(h.move===10&&h.age<(h.id===9?28:12)){this.counter=26;this.energy=Math.min(100,this.energy+12);e.act(12,21);this.spark(e);tone(460);continue}
 h.hp-=h.move===10?2:e.move===15?30:boss?17:10
 if(h.move!==10){h.push=-e.face*6;h.act(h.hp<=0?13:12,h.hp<=0?40:10);this.combo=0}
 this.spark(h);tone(99,.25);this.shake=5
 }continue}
 if(e.move===13){e.act(14,14);continue}
 e.face=Math.sign(x)||1
 if((e.id===6||e.id===10)&&e.cd<0&&Math.abs(x)<165&&Math.random()<.06){e.act(10,28);e.cd=22;continue}
 if(Math.abs(x)<(rage?155:96)&&Math.abs(y)<36&&e.cd<=0&&!this.enemies.some(a=>a.lock&&[4,5,6,15].includes(a.move))){
 let heavy=boss&&Math.random()<(rage?.7:.35)
 e.act(heavy?15:[4,5,6][(e.id+Math.floor(Math.random()*2))%3],heavy?39:rage?14:23)
 e.cd=rage?43:58+i*15;continue}
 let speed=rage?4:e.id===11?4.1:e.id===4?3.5:e.id===5?1.5:2.2
 let lateral=y+(Math.abs(x)>155?(i%2?54:-54):0)
 if(Math.abs(x)>74)e.x+=e.face*speed
 e.y+=Math.sign(lateral)*Math.min(Math.abs(lateral),speed);e.bound();e.act(Math.abs(x)>80?1:0)
 }
 }
}
