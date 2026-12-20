import {costume} from './costumes'
import {villain,fighters,loadFighter} from './city'
import {styles,equip} from './skills'
import {events,Ring,bosses,bossNames} from './underground'
import {equipped,floorItems} from './weapons'
import {Actor,Stage} from './combat'
import {music,unlock} from './audio'
import {Pads,actions} from './input'
import {profile} from './save'
import {art,loadArt,pose,paint,index} from './streetArt'
import {avenue,weather} from './streetLight'

const canvas=document.querySelector('canvas')!,c=canvas.getContext('2d')!
const gold='#ffd174',red='#ff4562',cyan='#50faff',ink='#080d20'
const keys=new Set<string>(),pads=new Pads(),fingers=new Map<number,string>()
let touch=navigator.maxTouchPoints>0,sx=0,sy=0,t=0,last=0
let mode='choose',chosen=0,second=9,duo=true
const roster=[0,9,1,2,19],names=['AXEL','MISTY','RAZE','JAY','NIKA','GHOST']
const nameOf=(a:Actor)=>names[index(a)]
let signal=Number(localStorage.getItem('riot13.signal'))||0
if(![0,1,2].includes(signal))signal=0
let tuned=0,earned=false
function cycle(id:number,direction:number){
 const count=signal===2?5:4
 return roster[(roster.indexOf(id)+direction+count)%count]
}
let eventId=new URLSearchParams(location.search).has('ring')?1:0
const tests=[0,0]
function reset(){
 const ring=new Ring(eventId,chosen,duo?second:undefined)
 ring.players.forEach((p,i)=>{
 if(tests[i])p.level=6
 equip(p,Math.ceil(tests[i]/2),tests[i]%2?1:2)
 })
 return ring
}
let game=reset()
const wind=[0,0],order=[0,0]
function begin(){
 game=reset();tuned=0;earned=false;wind.fill(0);order.fill(0);clear();mode='fight'
}
function clear(){keys.clear();fingers.clear();sx=sy=0}
function command(k:string){
 unlock()
 if(k==='m'&&mode==='pause'){mode='choose';game=reset();return}
 if(k==='escape'){
 if(mode==='fight')mode='pause'
 else if(mode==='pause')mode='fight'
 else if(mode==='choose')location.search=''
 else mode='choose'
 clear();return
 }
 if(mode==='choose'){
 if(k==='q'||k==='e'||k==='g'||k==='b'){
 const slot=+(k==='e'||k==='b')
 tests[slot]=(tests[slot]+1)%7;game=reset()
 }
 if(k==='m'||k==='k'||k==='w'||k==='s'){
 eventId=(eventId+(k==='w'?events.length-1:1))%events.length;game=reset()
 }
 if(['a','d','arrowright','arrowleft'].includes(k)){
 const direction=k==='a'||k==='arrowleft'?-1:1
 if(duo&&k.startsWith('arrow'))second=cycle(second,direction)
 else chosen=cycle(chosen,direction)
 game=reset()
 }
 if(k==='2'||k==='l'){duo=!duo;game=reset()}
 }
 if(['enter','j'].includes(k)&&mode!=='fight'){
 if(mode==='pause')mode='fight'
 else if(mode==='result'){mode='choose';game=reset()}
 else begin()
 }
}
onkeydown=e=>{if(e.repeat)return;let k=e.key.toLowerCase();command(k);keys.add(k)}
onkeyup=e=>keys.delete(e.key.toLowerCase())
const loseFocus=()=>{clear();if(mode==='fight')mode='pause'}
onblur=loseFocus
document.onvisibilitychange=()=>{if(document.hidden)loseFocus()}
oncontextmenu=e=>e.preventDefault()
const cfg=profile.pads[0],stick=cfg.positions[6]||[115,429]
const buttons=()=>Array.from('ABCXYZ',(name,i)=>({x:cfg.positions[i]?.[0]??788+(i%3-1)*94*cfg.size,y:cfg.positions[i]?.[1]??429+(i<3?42:-47)*cfg.size,name,k:actions[profile.pads[0].bind[i]]}))
canvas.onpointerdown=canvas.onpointermove=e=>{
 const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width,y=(e.clientY-b.top)*540/b.height
 if(e.type==='pointerdown'){
 unlock();canvas.setPointerCapture(e.pointerId);if(e.pointerType==='touch')touch=true
 if(y<95&&x>838){command('escape');return}
 if(mode==='choose'&&y>384&&y<444){command(x<480?'q':'e');return}
 if(mode==='choose'&&y<96){command('m');return}
 if(mode==='pause'&&y>300){command('m');return}
 if(mode!=='fight'){command(mode==='choose'&&y>430?(x<245?'d':x<480?'arrowright':x<700?'2':'enter'):'enter');return}
 if(Math.hypot(x-stick[0],y-stick[1])<110*cfg.size&&!Array.from(fingers.values()).includes('stick'))fingers.set(e.pointerId,'stick')
 else for(const b of buttons())if(Math.hypot(b.x-x,b.y-y)<44*cfg.size){fingers.set(e.pointerId,b.k);break}
 }
 if(fingers.get(e.pointerId)==='stick'){
 sx=Math.min(1,Math.max(-1,(x-stick[0])*cfg.sensitivity/(58*cfg.size)));sy=Math.min(1,Math.max(-1,(y-stick[1])*cfg.sensitivity/(58*cfg.size)))
 }
}
canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{
 if(fingers.get(e.pointerId)==='stick')sx=sy=0;fingers.delete(e.pointerId)
}
function down(i:number,k:string){
 return pads.held[i].has(k)||(i?keys.has(({'a':'arrowleft','d':'arrowright','w':'arrowup','s':'arrowdown','j':'1','l':'2','k':'3','g':'4','b':'5',' ':'6'} as Record<string,string>)[k]):keys.has(k)||Array.from(fingers.values()).includes(k))
}
function motion(i:number):[number,number,boolean]{
 return [(!i&&sx)||pads.axes[i][0]||+down(i,'d')-+down(i,'a'),(!i&&sy)||pads.axes[i][1]||+down(i,'s')-+down(i,'w'),down(i,'b')]
}
function tick(){
 pads.poll(duo&&mode==='fight',(k,i)=>{
 if(mode!=='fight'||k==='escape')command(i&&k==='a'?'arrowleft':i&&k==='d'?'arrowright':k)
 })
 if(mode==='pause')return
 t++
 if(mode!=='fight')return
 game.step(...motion(0),motion(1))
 if(game.intro)return
 if(game.sparring)game.players.forEach(p=>p.energy=100)
 game.advance()
 if(!eventId&&signal===1&&tuned<42){
 const listening=game.players.some(p=>p.hp>0&&p.x<=170&&p.move===10)
 tuned=listening?tuned+1:0
 }
 if(game.state!=='fight'){
 if(!eventId&&game.state==='won'&&(signal===0||signal===1&&tuned>=42)){
 signal++;earned=true
 try{localStorage.setItem('riot13.signal',String(signal))}catch{}
 }
 mode='result';clear();return
 }
 if(game.stop||game.intro)return
 // Cancel a normal wind-up when both players commit to the team finisher.
 if(duo&&game.players.every((p,i)=>down(i,' ')&&p.energy>=p.cost&&p.hp>0)){
 if(game.players.some(p=>p.lock||p.air))return
 wind.fill(0);game.actions([[15],[15]]);return
 }
 const orders=game.players.map((a,i)=>{
 if(a.hp<=0||a.lock){wind[i]=0;return []}
 if(down(i,'b')&&!down(i,'l')){wind[i]=0;return []}
 if(wind[i]>0)return --wind[i]===0?[order[i]]:[]
 if(down(i,'shift')||down(i,'l')&&down(i,'b'))return [11]
 if(down(i,' '))return [15]
 if(down(i,'g'))return [8]
 if(!a.air&&down(i,'l'))return [3]
 if(down(i,'j')||down(i,'k')){
 order[i]=down(i,'k')?5:4
 wind[i]=a.air?2:order[i]===5?7:a.id===9?3:5
 }
 return []
 })
 game.actions(orders)
}
function label(s:string,x:number,y:number,size:number,color='white',align:CanvasTextAlign='center'){
 c.font='italic 900 '+size+'px DejaVu Sans,sans-serif';c.textAlign=align;c.lineWidth=4;c.strokeStyle=ink;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
function rect(x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h)}
function round(x:number,y:number,r:number,color:string){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function hud(a:Actor,x:number,name:string,color:string,power:number){
 rect(x,16,260,65,'#080d20ec');rect(x,16,4,65,color)
 const n=index(a)
 if(bosses.includes(a.id)){label('VS',x+34,58,22,gold)}else c.drawImage(art[7],n%3*512,Math.floor(n/3)*512,512,512,x+5,18,61,61)
 label(name,x+74,41,17,color,'left')
 rect(x+74,49,174,11,'#36283c');rect(x+74,49,174*Math.max(0,a.hp)/a.max,11,color)
 if(power>=0)rect(x+74,66,174*power/100,5,gold)
 else for(let j=0;j<12;j++)rect(x+74+j*14,66,10,5,j<Math.ceil(a.hp*12/a.max)?color:'#392140')
}
function draw(){
 c.save()
 if(game.shake&&mode==='fight')c.translate(Math.sin(t*7)*game.shake*.62,0)
 if(eventId){
 c.drawImage(art[8],-15+(480-game.camera)*.025,0,990,540)
 if(game.danger){
 rect(0,game.lane-game.laneRadius,960,game.laneRadius*2,'#ff154488')
 label('BLOCK    '+game.danger,480,game.lane,20,gold)
 }
 }else avenue(c,game.camera,t)
 if(!eventId&&signal===1&&mode==='fight'){
 rect(24,118,298,39,'#060d20df')
 label(tuned>=42?'94.0   /   ПОБЕДИ РЕЙЗА':'94.0   /   БЛОК У ЛЕВОГО КРАЯ',173,143,14,cyan)
 rect(24,154,298*tuned/42,3,cyan)
 if(tuned<42)label('◀ 94.0',78,383,17,gold)
 }
 if(mode==='choose')c.translate(0,-54)
 if(mode==='fight')floorItems(c,game,t)
 const actors=[...game.enemies,...game.players].sort((a,b)=>a.y-b.y)
 const frames=actors.map(a=>{
 const i=game.players.findIndex(p=>p===a),w=wind[i]||0
 return pose(a,!w?0:a.air?8:order[i]===5?w>4?18:19:w>2?13:14)
 })
 actors.forEach((a,i)=>{
 if(!eventId&&!costume(c,a,profile.skins[[0,1,2,9,19].indexOf(a.id)],true))paint(c,a,frames[i],true)
 c.fillStyle='#070323bc';c.beginPath();c.ellipse(a.x,a.y-2,64-a.z*.31,9,0,0,Math.PI*2);c.fill()
 })
 actors.forEach((a,i)=>{
 const boss=bosses.indexOf(a.id)
 if(boss<0){if(!costume(c,a,profile.skins[[0,1,2,9,19].indexOf(a.id)]))paint(c,a,frames[i])}
 else {
 c.save();c.translate(a.x,a.y);c.scale(1.38,1.38);c.translate(-a.x,-a.y)
 villain(c,a);c.restore()
 }
 const j=game.players.findIndex(p=>p===a)
 if(j>=0&&!(game.players[j].swing>3&&!profile.skins[[0,1,2,9,19].indexOf(a.id)]))equipped(c,game.players[j])
 if(j>=0&&duo&&mode==='fight')label(a.hp<=0?'Y +':'P'+(j+1),a.x,Math.max(108,a.y-188-a.z),14,j?cyan:red)
 })
 if(mode==='choose')c.translate(0,54)
 if(!eventId)weather(c,t)
 for(const [x,y,vx,vy,life] of game.particles){
 c.strokeStyle=life>10?'#ffffdd':gold;c.lineWidth=life>8?3:1;c.beginPath();c.moveTo(x,y);c.lineTo(x-vx*1.7,y-vy*1.7);c.stroke()
 }
 c.restore()
 game.players.forEach((p,i)=>{
 hud(p,18+i*273,'P'+(i+1)+'   '+nameOf(p)+'   ×'+p.lives,i?cyan:red,p.energy)
 if(p.combo>1)label(p.combo+' HITS',85+i*273,112,23,gold)
 })
 if(game.flashTime>0&&game.flash==='ДУЭТ'){
 label('DUAL   /   BREAK',480,139,30,gold)
 c.save();c.globalCompositeOperation='screen'
 for(const p of game.players){
 c.strokeStyle=p===game.hero?red:cyan;c.lineWidth=4
 c.globalAlpha=game.flashTime/55
 c.beginPath();c.arc(p.x,p.y-80,45+(55-game.flashTime)*2,t*.3,t*.3+4.1);c.stroke()
 }
 c.restore()
 }
 const enemy=game.enemies.find(a=>a.hp>0)||game.enemies[0]
 if(enemy)hud(enemy,629,bossNames[bosses.indexOf(enemy.id)]||nameOf(enemy),gold,-1)
 if(eventId&&mode==='fight'){
 label(events[eventId]+'  /  '+(game.round+1)+'    •    '+game.score+'   HI '+game.best,480,108,16,gold)
 if(game.intro)label('ROUND   '+(game.round+1),480,226,40,gold)
 }
 label(mode==='fight'?'Ⅱ':'×',922,61,30)
 if(mode==='choose'){
 rect(0,0,960,90,'#080e20');label('MIDNIGHT RIOT   /   STREET LEGENDS',480,43,29,gold)
 label('1.3.0    •    M   ◀   '+events[eventId]+'   ▶',480,70,15,cyan);label('×',922,61,30)
 game.players.forEach((p,i)=>label((i?'E':'Q')+'  /  '+styles[p.path]+(p.path?' '+p.mastery:''),i?677:268,403,15,i?cyan:red))
 rect(0,444,960,96,'#070920ed')
 label('A / D   '+nameOf(game.hero),122,485,20,red)
 if(duo)label('← →   '+nameOf(game.players[1]),357,485,20,cyan)
 if(!eventId&&signal===1)label('94.0     •     УДЕРЖИВАЙ БЛОК СЛЕВА, ЗАТЕМ ПОБЕДИ РЕЙЗА',480,118,16,gold)
 label('2  /  '+(duo?'ВДВОЁМ':'СОЛО'),580,485,20,cyan)
 label('ENTER   /   В БОЙ',814,485,20,gold)
 label('P1    WASD   J L K   G B SPACE               P2    ← ↑ ↓ →    1 2 3    4 5 6',480,522,16)
 }else if(mode!=='fight'){
 if(mode==='pause')label('M   /   К ВЫБОРУ',480,340,19,cyan)
 if(mode==='result'&&earned)label(signal===2?'94.0   /   GHOST ОТКРЫТ':'СИГНАЛ 94.0    /    НАЙДИ ИСТОЧНИК У ПРАЧЕЧНОЙ',480,338,22,cyan)
 rect(0,164,960,135,'#070920df');label(mode==='pause'?'ПАУЗА':game.state==='won'?eventId?'ЧЕМПИОН':'УЛИЦА СВОБОДНА':'ПОРАЖЕНИЕ',480,223,40,gold)
 label(mode==='pause'?'ENTER   /   ПРОДОЛЖИТЬ':'ENTER   /   К ВЫБОРУ',480,270,18,cyan)
 }else if(touch){
 c.save();c.globalAlpha=profile.pads[0].opacity;round(stick[0],stick[1],78*cfg.size,ink);round(stick[0]+sx*47,stick[1]+sy*47,31*cfg.size,cyan)
 for(const b of buttons()){round(b.x,b.y,42*cfg.size,ink);round(b.x,b.y,39*cfg.size,down(0,b.k)?red:'#244766');label(b.name,b.x,b.y+9,24)}c.restore()
 }
}
function frame(now:number){
 if(now-last>100)last=now-17
 while(now-last>=1000/60){tick();last+=1000/60}
 draw();requestAnimationFrame(frame)
}
music(()=>mode==='result'?4:eventId?12:chosen===19||duo&&second===19?13:1,()=>game.hero.combo,()=>game.beat)
if(new URLSearchParams(location.search).has('qa'))Object.assign(window,{read:()=>({stage:game,mode,time:t,wind,sx,sy,signal,tuned})})
Promise.all([...art.map((_,i)=>loadArt(i)),...fighters.map((_,i)=>loadFighter(i))].map(img=>img.decode())).then(()=>requestAnimationFrame(frame))
