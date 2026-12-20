import {transport} from './dock'
import {tone} from './audio'
export const campaign=['Неоновые улицы','Метрополитен','Ночной клуб','Китайский квартал','Порт','Лаборатория','Магистраль','Радиобашня']
export const waves=[[3,4],[5,6],[4,7,3],[8]]
export class Actor{
 hp:number;max:number;face=1;move=0;lock=0;age=0;air=0;cd=0;push=0
 constructor(public id:number,public x:number,public y:number){
 this.hp=this.max=[160,125,110,48,42,90,65,76,340,122,67,61,420,78,59,48,125,530,520,118,595,640][id]}
 act(move:number,d=0){if(move!==this.move||d)this.age=0;this.move=move;this.lock=d}
 get z(){return 98*Math.sin(Math.PI*this.air/38)}
 tick(){this.age++;if(this.lock>0)this.lock--;if(this.air)this.air--;this.cd--;this.x+=this.push;this.push*=.82;this.bound()}
 margin=0
 bound(){this.x=Math.max(52-this.margin,Math.min(908+this.margin,this.x));this.y=Math.max(389,Math.min(515,this.y))}
}
export class Player extends Actor{
 linked=false;charges=0;swing=0
 path=0;mastery=0
 get impulse(){return this.level>=2&&this.path===3}
 get cost(){return this.impulse&&this.level>=4?40:50}
 get fury(){return this.path===1&&this.level>=2}
 get guard(){return this.path===2&&this.level>=2}
 energy=50;lives=3;combo=0;timer=0;counter=0;points=0;hits=0;shield=0;down=0;revive=0;rescues=0;supers=0;grabs=0
 constructor(id:number,x:number,y:number,public level=1){super(id,x,y)}
}
export type Motion=[number,number,boolean]
export class Stage{
 drops:{kind:'pulse'|'cell',x:number,y:number}[]=[]
 laneRadius=35;phase=1;beat=0;danger=0;lane=0
 sparring=false
 get final(){return this.wave===this.lineup.length-1}
 repeat=0;last=0
 get misty(){return this.players.some(p=>p.id===9)}
 get zone(){
 if(this.district!==3)return this.wave
 const route=this.misty&&this.found?[0,1,2,5,4,3,7,6,8]:this.roof?[0,1,2,3,4,7,5,6,8]:[0,1,2,3,4,5,6,7,8]
 return route[this.wave]
 }
 get lineup(){
 if(this.district===5)return [[10,11,7],[6,14],[16,7,11],[21]]
 if(this.district===4)return [[5,13],[10,16,4],[5,11],[20]]
 if(this.district===3)return [[11,15],[10,16],[7,11],this.roof?[15,4,14]:[5,7], [6,10],[14,15],[7,16],[11,4],[18]]
 return this.district===2?[[13,13],[15,14,13],[14,15,15],[16,13,14],[17]]:this.metro?[[10,11],[11,4,10],[10,6,11],[12]]:waves}

 players:Player[]=[];camera=480;teamHits=0
 get hero(){return this.players[0]}
 get energy(){return this.hero.energy}
 get lives(){return this.hero.lives}
 get combo(){return this.hero.combo}
 get level(){return this.hero.level}
 join(id:number,level=1){if(this.players.length===1)this.players.push(new Player(id,Math.min(840,this.hero.x+108),490,level))}

  enemies:Actor[]=[];wave=0;score=0;stop=0;intro=0;box=1;shake=0;state='fight';particles:number[][]=[]
 reinforced=false;shock=0;ticks=0;peak=0;flash='';flashTime=0;rescued=false;found=false;reward=0
 constructor(id:number,public metro=false,level=1,second?:number,level2=1,public difficulty=1,public district=metro?1:0,public roof=false){this.players=[new Player(id,320,451,level)];if(second!==undefined)this.join(second,level2);this.spawn()}
 spawn(){
 this.drops=[{kind:'pulse',x:350,y:455},{kind:'cell',x:797,y:484}]
 this.beat=this.danger=0;this.reinforced=false;this.shock=0;this.box=1;this.enemies=this.lineup[this.wave].map((id,i)=>new Actor(id,[738,110,870][i],410+39*i));if(this.players.length===2)this.enemies.push(new Actor(this.wave%2?7:4,600,495));this.intro=this.final?140:50}
 spark(a:Actor){
 for(let i=0;i<18&&this.particles.length<150;i++)this.particles.push([a.x,a.y-77-a.z,Math.random()*22-11,Math.random()*18-10,15])
 }
 attack(m:number,h=this.hero,team=false){
 if(h.hp<=0)return
 if(this.intro||this.stop&&!team||this.state!=='fight')return
 if(h.lock&&!(h.move===4&&m===5&&h.age>=6||h.move===11&&m===4&&h.age>7||h.move===7&&m===4&&h.age>8))return
 if(h.move===11&&m===4)h.counter=12
 if(h.level>=3&&m===5&&h.air&&h.energy>=15){h.energy-=15;h.counter=18;h.push=h.face*10}
 if(m===15){if(h.energy<h.cost)return;h.energy-=h.cost;h.supers++;if(h.impulse&&h.mastery===1)h.energy+=10}
 if(m===3){if(!h.air){h.air=38;tone(580);h.act(3)}return}
 if(m===11){h.push=h.face*(h.id===2||h.id===9?18:13);h.act(11,17);return}
 if(m===8&&!team&&!h.air){
 const item=this.drops.find(d=>Math.hypot(d.x-h.x,d.y-h.y)<54)
 if(item&&(item.kind==='cell'?h.energy<100:h.charges===0)){
 if(item.kind==='pulse')h.charges=4
 else h.energy=Math.min(100,h.energy+35)
 this.drops.splice(this.drops.indexOf(item),1);h.act(10,9);tone(880,.14);return
 }
 }
 const powered=m===4&&!h.air&&h.charges>0
 if(powered){h.charges--;h.swing=12;tone(750,.1)}
 let targets=this.enemies.filter(e=>e.hp>0&&Math.abs(e.y-h.y)<49&&Math.abs(e.x-h.x)<(powered?175:137))
 if(m===8){targets=targets.filter(e=>Math.abs(e.x-h.x)<85);if(!targets.length)return;h.grabs++}
 if(h.air&&m!==15)m=7
 else if(m===4&&h.combo%3===2)m=6
 h.linked=team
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
 if(e.id===18||e.id===21){
 this.repeat=m===this.last?this.repeat+1:1;this.last=m
 if(this.repeat>=(e.id===21?2:3)&&m!==15&&!h.counter){
 this.repeat=0;e.face=-dir;e.push=dir*6;e.act(15,29);this.flash='ОТВЕТ • БЛОК!';this.flashTime=28;continue
 }}
 let crit=Math.random()<.12||h.counter>0
 let finish=e.move===13&&m===5, special=m===15
 let chain=m===6||h.level>=2&&m===5&&h.combo>0
 if(finish||special||chain||crit||m===7){
 this.flash=finish?'ФИНИШ':special?(['ГРОМ','ЦИКЛОН','КОМЕТА'][h.id]||'ЛУННАЯ ТЕНЬ'):h.counter>0?'КОНТРУДАР':m===7?'ВОЗДУХ':chain?'КАСКАД':'КРИТ!'
 this.flashTime=36
 }
 if(team){e.hp-=25;this.flash=m===8?"ДВОЙНОЙ БРОСОК":"ДУЭТ";this.flashTime=55}
 if(powered){e.hp-=24;this.spark(e)}
 if(h.fury&&h.mastery===1&&m===4)e.hp-=6
 if(h.guard&&h.mastery===2&&h.counter>0)e.hp-=22
 if(finish)e.hp-=h.fury&&h.mastery===2?75:45
 if(chain)e.hp-=h.fury?25:h.level>=2?17:6
 if(m===7&&h.fury&&h.level>=4)e.hp-=12
 if(m===7&&h.id===2)e.hp-=15
 if(h.id===9&&m===7&&h.combo>=2){e.hp-=15;h.energy=Math.min(100,h.energy+10);this.flash='ВОЗДУШНАЯ ПЕТЛЯ';this.flashTime=35}
 if(special&&h.id===9){h.hp=Math.min(h.max,h.hp+12);e.air=36}
 if(special&&h.id===1)e.hp-=18
 if(special&&h.id===2)h.air=38
 if(h.id===9&&m===6)e.air=34
 if(h.id===19&&(special||h.counter>0)){
 // Ghost materialises behind the victim and briefly avoids the return swing.
 h.x=e.x+dir*68;h.bound();h.face=-dir;h.shield=32
 this.flash='ФАЗОВЫЙ СДВИГ';this.flashTime=35
 }
 if(special)tone(760,.56,1,'sawtooth')
 e.hp-=(m===15?62:m===8?35:m===4?13:22)*([1.25,1,1.05][h.id]||1.06)*(crit?1.6:1)
 h.hits++;h.points+=crit?250:100;this.score+=crit?250:100;h.combo++;this.peak=Math.max(this.peak,h.combo);h.timer=100
 if(m!==15)h.energy=Math.min(100,h.energy+(h.impulse?13:9))
 this.spark(e);this.shake=crit||m!==4?8:3;this.stop=this.shake/2|0;tone(crit?450:210,.22,1,'sawtooth')
 e.push=dir*(m===8?27:m===4?2:8)
 if(e.hp<=0||m===8||m===15)e.act(13,36)
 else if(![8,12,17,18,20,21].includes(e.id)||e.move!==15)e.act(12,[8,12,17,18,20,21].includes(e.id)?6:15)
 }
 }
 recover(h:Player){h.hp=Math.ceil(h.max*.85);h.revive=h.down=0;h.shield=135;h.act(14,20);h.energy=100;this.spark(h)}
 actions(orders:number[][]){
 const [a,b]=this.players
 const joint=b&&[15,8].find(m=>orders.every(q=>q.includes(m))&&this.players.every(p=>p.hp>0&&!p.lock&&!p.air&&(m===15?p.energy>=p.cost:this.enemies.some(e=>Math.abs(p.x-e.x)<85&&Math.abs(p.y-e.y)<49))))
 if(joint&&!this.intro&&!this.stop&&this.players.some(p=>p.impulse&&p.mastery===2))this.players.forEach(p=>p.shield=Math.max(p.shield,48))
 if(joint&&!this.intro&&!this.stop){this.teamHits++;const x=a.points,y=b.points;this.attack(joint,a,true);this.attack(joint,b,true);const share=(a.points+b.points-x-y)/2;a.points=x+share;b.points=y+share;return}
 if(this.stop)return
 let freeze=0
 this.players.forEach((p,i)=>{for(const m of orders[i]||[]){this.attack(m,p);if(p.lock)break}
 freeze=Math.max(freeze,this.stop);this.stop=0})
 this.stop=freeze
 }
 step(dx:number,dy:number,block:boolean,other:Motion=[0,0,false]){
 if(this.stop){this.stop--;return}
 if(this.intro){this.intro--;return}
 this.shock--;this.ticks++;this.flashTime--
 if(this.district===4)transport(this.ticks,this.wave,[...this.players,...this.enemies])
 const inputs:Motion[]=[[dx,dy,block],other]
 this.camera+=(this.players.reduce((sum,p)=>sum+p.x,0)/this.players.length-this.camera)*.085
 this.shake*=.78;this.particles=this.particles.filter(p=>{p[0]+=p[2];p[1]+=p[3]++;return --p[4]})
 for(const [index,h] of this.players.entries()){
 const [dx,dy,block]=inputs[index];h.counter--;if(h.swing>0)h.swing--;if(h.shield>0)h.shield--
 if(this.wave===1&&!this.rescued&&Math.hypot(h.x-690,h.y-405)<64){this.rescued=true;this.score+=500;tone(700)}
 if(this.wave===2&&!this.found&&Math.hypot(h.x-286,h.y-486)<52){this.found=true;this.score+=500;tone(850)}
 if(--h.timer<=0)h.combo=0
 h.tick()
 if(h.move===8&&h.lock===13)h.act(9,13)
 if(h.hp<=0){
 h.down++
 let friend=this.players.find(p=>p!==h&&p.hp>0)
 if(friend&&Math.hypot(friend.x-h.x,friend.y-h.y)<86&&inputs[this.players.indexOf(friend)]?.[2])h.revive++
 else h.revive=0
 if(h.revive>=35&&friend){friend.rescues++;this.recover(h)}
 else if(h.down>= (friend?360:45)&&h.lives>1){h.lives--;this.recover(h)}
 else if(!h.lock)h.act(13,1)
 continue}
 if(!h.lock){
 if(dx)h.face=Math.sign(dx)
 h.act(h.air?3:block?10:dx||dy?2:0)
 if(!block){h.x+=dx*([5,6,6.6][h.id]||7);h.y+=dy*4;h.bound()}
 if(h.move===2&&h.age%14===1)tone(70,.05)
 }
 if(this.box===2&&Math.hypot(h.x-530,h.y-462)<46){this.box=0;h.hp=Math.min(h.max,h.hp+40);tone(890)}
 }
 const alive=this.players.filter(p=>p.hp>0)
 if(!alive.length){if(this.players.every(p=>p.lives<=1&&p.down>45))this.state='lost';return}
 this.enemies=this.enemies.filter(e=>e.hp>0||e.lock)
 if(!this.enemies.length&&this.metro&&this.wave<3&&!this.reinforced){
 this.reinforced=true
 this.enemies=[[11,10],[5,11],[10,7,11]][this.wave].map((id,i)=>new Actor(id,[70,890,110][i],410+38*i))
 this.flash='ПОДКРЕПЛЕНИЕ';this.flashTime=80;return
 }
 if(!this.enemies.length){if(this.final){this.reward=(this.district===3&&this.roof&&this.found?175:100)+50*(+this.rescued + +this.found + +(this.ticks<3600) + +(this.peak>=6));this.state='won';this.players.forEach(p=>p.act(16))}else if(alive.every(h=>h.x>850+h.margin)){this.wave++;this.players.forEach((p,i)=>{p.x=160+i*95});this.spawn()}return}
 this.beat++
 const bossActor=this.enemies.find(a=>(a.id===17||a.id===20)&&a.hp>0)
 const jade=this.enemies.find(a=>(a.id===18||a.id===21)&&a.hp>0)
 if(jade){
 this.phase=jade.hp>350?1:jade.hp>170?2:3
 if(this.beat%90===40&&!jade.lock){jade.act(11,14);jade.push=-jade.face*11}
 }
 if(bossActor){
 this.phase=bossActor.hp>bossActor.max*.67?1:bossActor.hp>bossActor.max*.33?2:3
 if(this.beat%(this.phase===3?60:120)===25){this.laneRadius=this.phase===1?35:60;this.danger=this.phase===3?30:45;this.lane=this.phase===1?alive[0].y:this.lane<450?485:409;tone(570)}
 if(this.danger>0&&!--this.danger){
 for(const p of alive)if(Math.abs(p.y-this.lane)<this.laneRadius&&p.z<38&&!p.shield&&![10,11].includes(p.move)){
 p.hp-=17;p.act(12,9);p.shield=24;this.spark(p)
 }
 tone(88,.4)
 }
 }
 for(let [i,e] of this.enemies.entries()){
 e.tick();if(e.hp<=0)continue
 if(this.sparring){if(!e.lock){e.face=Math.sign(this.hero.x-e.x)||1;e.act(0)}continue}
 let h=alive[i%alive.length]
 let x=h.x-e.x,y=h.y-e.y,boss=[8,12,17,18,20,21].includes(e.id),rage=boss&&e.hp<e.max/2
 if(e.lock){
 if((e.id===12||e.id===18)&&e.move===15&&e.lock<17&&e.lock>5)e.x+=e.face*10
 if(h.shield<=0&&e.lock===5&&[4,5,6,15].includes(e.move)&&Math.abs(x)<(e.move===15?200:120)&&Math.abs(y)<51&&![11,14].includes(h.move)&&h.z<49&&h.hp>0){
 if(h.move===10&&h.age<(h.id===9?28:12)+(h.guard?5:0)){h.counter=26;if(h.guard&&h.level>=4)h.shield=32;if(h.guard&&h.mastery===1)h.hp=Math.min(h.max,h.hp+6);if(e.move===15){e.hp-=18;this.spark(e)}h.energy=Math.min(100,h.energy+12);e.act(12,21);this.spark(e);tone(460);continue}
 h.hp-=h.move===10?2:e.move===15?30:boss?17:10
 if(h.move!==10){h.push=-e.face*6;h.act(h.hp<=0?13:12,h.hp<=0?40:10);h.combo=0}
 this.spark(h);tone(99,.25);this.shake=5
 }continue}
 if(e.move===13){e.act(14,14);continue}
 e.face=Math.sign(x)||1
 if((e.id===13||e.id===6||e.id===10)&&e.cd<0&&Math.abs(x)<165&&Math.random()<.06){e.act(10,28);e.cd=22;continue}
 if(Math.abs(x)<(rage?155:96)&&Math.abs(y)<36&&e.cd<=0&&this.enemies.filter(a=>a.lock&&[4,5,6,15].includes(a.move)).length<alive.length){
 let heavy=boss&&Math.random()<(rage?.7:.35)
 e.act(heavy?15:[4,5,6][(e.id+Math.floor(Math.random()*2))%3],heavy?39:rage?14:23)
 e.cd=(e.id===18?57-this.phase*10:rage?43:58+i*10)+(1-this.difficulty)*8;continue}
 let speed=e.id===18?3+this.phase:rage?4:e.id===15?5:e.id===14?3.9:e.id===16?1.65:e.id===11?4.1:e.id===4?3.5:e.id===5?1.5:2.2
 speed*=.84+.16*this.difficulty
 let lateral=y+(Math.abs(x)>155?(i%2?54:-54):0)
 if(Math.abs(x)>74)e.x+=e.face*speed
 e.y+=Math.sign(lateral)*Math.min(Math.abs(lateral),speed);e.bound();e.act(Math.abs(x)>80?1:0)
 }
 }
}
