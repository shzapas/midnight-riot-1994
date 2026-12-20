const assert=require('node:assert/strict')
global.localStorage={getItem:()=>null}
const {Stage}=require(process.argv[2]+'/combat.js')
for(let id of [0,1,2,9]){
 let s=new Stage(id,false,1,9),[a,b]=s.players
 for(let i=0;i<51;i++)s.step(0,0,false)
 s.actions([[15],[15]])
 assert.equal(s.teamHits,1);assert.equal(a.energy+b.energy,0)
 assert(a.points>0&&b.points>0)
 let t=new Stage(id,false,1,1)
 for(let i=0;i<3000&&t.hero.hp>0;i++)t.step(0,0,false,[0,0,true])
 assert(t.hero.hp<=0)
 const p=t.players[1]
 for(let i=0;i<350&&!p.rescues;i++){
 let x=t.hero.x-p.x,y=t.hero.y-p.y;t.step(0,0,false,[Math.sign(x),Math.sign(y),Math.hypot(x,y)<70])
 }
 assert(t.hero.shield>0&&p.rescues===1)
}
console.log('joint specials, independent damage and rescues passed')
// Isolated boss encounter. Let the full warning expire via regular simulation ticks.
for(const response of ['stand','block','leave','dodge']){
 const s=new Stage(0,false,1,undefined,1,1,2)
 s.wave=4;s.spawn()
 while(s.intro)s.step(0,0,false)
 for(let tick=0;tick<25;tick++)s.step(0,0,false)
 assert(s.danger>0)
 const before=s.hero.hp
 while(s.danger){
 if(response==='dodge'&&s.danger===4)s.attack(11)
 s.step(0,response==='leave'?1:0,response==='block')
 }
 assert.equal(before-s.hero.hp,response==='stand'?17:0,response)
}
{
 const s=new Stage(0,false,1,9)
 for(let i=0;i<51;i++)s.step(0,0,false)
 s.actions([[8],[]])
 assert.equal(s.hero.charges,4)
 assert.equal(s.players[1].charges,0)
 assert.equal(s.drops.length,1)
 for(let i=0;i<12;i++)s.step(0,0,false)
 s.actions([[4],[]]);assert.equal(s.hero.charges,3)
 console.log('pickup ownership and weapon charge passed')
}
{
 const s=new Stage(0,false,6,9,6)
 for(let i=0;i<51;i++)s.step(0,0,false)
 s.players.forEach((p,i)=>{p.path=3;p.mastery=i+1})
 s.actions([[15],[15]])
 assert.deepEqual(s.players.map(p=>p.energy),[20,10])
 assert(s.players.every(p=>p.shield===48))
}
{
 const {Actor}=require(process.argv[2]+'/combat.js')
 const {transport,skids}=require(process.argv[2]+'/dock.js')
 for(let wave=0;wave<4;wave++){
 const riders=skids(0,wave).map(({x,y},i)=>new Actor(i?19:9,x,y))
 const enemy=new Actor(16,riders[0].x+80,418)
 const jumping=new Actor(2,riders[0].x,418);jumping.air=12
 for(let t=1;t<=1850;t++){
 transport(t,wave,[...riders,enemy,jumping])
 skids(t,wave).forEach(({x},i)=>assert(Math.abs(riders[i].x-x)<.001))
 assert(Math.abs(enemy.x-riders[0].x-80)<.001)
 assert.equal(jumping.x,skids(0,wave)[0].x)
 }
 }
 console.log('Both riders, enemy and jumping actor passed dock transport tests')
}
