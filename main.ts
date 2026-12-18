import {Actor,Stage,campaign} from './combat'
import {unlock,music,volume,tone} from './audio'
const canvas=document.querySelector('canvas')!,c=canvas.getContext('2d')!,pink='#ff2868',blue='#51fff9',gold='#ffd263',black='#0c0921',names=['АКСЕЛЬ','ДЖЕЙ','НИКА','ШИП','ТЕНЬ','ТАНК','ЩИТ','ПРИЗРАК','РЕЗОНАНС']
const images=Array.from({length:15},(_,i)=>{let a=new Image();a.src=(i<9?i:(i<12?'sky':'st')+i%3)+'.png';return a})
let mode='menu',stage=new Stage(0),id=0,time=0,crt=false,back='menu',touch=navigator.maxTouchPoints>0
let pending='',ttl=0;let keys=new Set<string>(),pad=new Set<string>(),points=new Map<number,string>(),sx=0,sy=0
let held=(k:string)=>keys.has(k)||pad.has(k)||Array.from(points.values()).includes(k)
const buttons:[number,number,string,string][]=[[825,444,'J','j'],[902,378,'K','k'],[735,476,'↑','l'],[902,484,'★',' '],[751,384,'»','shift'],[668,433,'B','b'],[820,331,'G','g']]
function select(k:string){
 if(mode==='play'){if(k==='escape')mode='pause';else if(['j','k','l','g','shift',' '].includes(k)){pending=k;ttl=7}return}
 if(k==='escape'){mode=mode==='pause'?'play':mode==='settings'?back:'menu';return}
 if(mode==='pick'&&['arrowleft','arrowright','a','d'].includes(k))id=(id+(['a','arrowleft'].includes(k)?2:1))%3
 if(k==='s'&&['menu','pause'].includes(mode)){back=mode;mode='settings';return}
 if(k==='m'&&mode==='pause')mode='menu'
 if(k==='c'&&mode==='menu'&&localStorage.riot){let save=JSON.parse(localStorage.riot);stage=new Stage(save.id);stage.wave=save.wave;stage.score=save.score;stage.spawn();mode='play';return}
 if(!['enter','j'].includes(k))return
 tone(600)
 if(mode==='pick'){stage=new Stage(id);mode='play'}
 else mode=mode==='menu'?'pick':mode==='pause'?'play':mode==='settings'?back:'menu'
}
onkeydown=e=>{unlock();let k=e.key.toLowerCase();if(!e.repeat)select(k);keys.add(k)}
onkeyup=e=>{keys.delete(e.key.toLowerCase())}
onblur=()=>{keys.clear();points.clear();sx=sy=0;if(mode==='play')mode='pause'}
oncontextmenu=e=>e.preventDefault()
function pointer(e:PointerEvent){
 let b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*960/b.width,y=(e.clientY-b.top)*540/b.height
 if(points.get(e.pointerId)==='stick'){sx=Math.max(-1,Math.min(1,(x-130)/62));sy=Math.max(-1,Math.min(1,(y-424)/62));return}
 if(e.type!=='pointerdown')return
 unlock();canvas.setPointerCapture(e.pointerId)
 if(e.pointerType==='touch')touch=true
 if(x>889&&y<70){select('escape');return}
 if(mode==='play'){
 if(x<333){points.set(e.pointerId,'stick');pointer(e)}
 else for(let [a,b,,k] of buttons)if(Math.hypot(x-a,y-b)<45)points.set(e.pointerId,k)
 return}
 if(mode==='settings'){
 if(y<295){let i=+(y>224);volume[i]=(volume[i]+(x<480?10:1))%11}
 else if(y<365)crt=!crt
 else if(y<425)canvas.requestFullscreen?.().catch(()=>{})
 else select('escape')
 return}
 if(mode==='pick'&&y<427){id=Math.floor(x/320);return}
 select(mode==='menu'&&y>396&&y<448?'c':mode==='pause'&&y>399?'m':['menu','pause'].includes(mode)&&y>(mode==='menu'?448:325)?'s':'enter')
}
canvas.onpointerdown=canvas.onpointermove=pointer
canvas.onpointerup=canvas.onpointercancel=e=>{if(points.get(e.pointerId)==='stick')sx=sy=0;points.delete(e.pointerId)}
function tick(){
 time++
 let gp=navigator.getGamepads?.()[0],next=new Set<string>()
 if(gp){['j','k','l',' ','shift','b','g','','','escape','','','arrowup','arrowdown','arrowleft','arrowright'].forEach((k,i)=>{if(gp.buttons[i]?.pressed){next.add(k);if(!pad.has(k)){unlock();select(k)}}})}
 pad=next
 if(mode!=='play')return
 let axis=(i:number)=>Math.abs(gp?.axes[i]||0)>.2?gp!.axes[i]:0
 let dir=(a:string,b:string)=>+(held(a)||held('arrow'+b))
 let old=stage.wave
 stage.step(sx||axis(0)||dir('d','right')-dir('a','left'),sy||axis(1)||dir('s','down')-dir('w','up'),held('b'))
 if(ttl>0)ttl--;if(stage.hero.hp>0)for(let [,, ,k] of buttons.filter(b=>b[3]!=='b').reverse())if(held(k)||ttl&&pending===k)stage.attack(({j:4,k:5,l:3,' ':15,shift:11,g:8} as any)[k]||4)
 if(old!==stage.wave)localStorage.riot=JSON.stringify({id:stage.hero.id,wave:stage.wave,score:stage.score})
 if(stage.state!=='fight'){mode=stage.state;localStorage.best=Math.max(stage.score,+(localStorage.best||0));if(mode==='won')localStorage.clearRiot='1'}
}
function box(x:number,y:number,w:number,h:number,col=black){c.fillStyle=col;c.fillRect(x,y,w,h)}
function txt(s:string,x:number,y:number,size=23,col='white',align:CanvasTextAlign='center'){
 c.textAlign=align;c.font='italic 1000 '+size+'px DejaVu Sans,sans-serif';c.lineWidth=5;c.strokeStyle=black;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
function panel(x:number,y:number,w:number,h:number,col=blue){box(x,y,w,h,'#8e92b2');box(x+2,y+2,w-4,h-4);box(x,y,6,h,col)}
function sprite(a:Actor,scale=1){
 c.save();c.translate(Math.round(a.x),Math.round(a.y-a.z));c.scale(scale*a.face,scale)
 let frame=a.lock?Math.min(7,Math.floor(a.age*8/(a.age+a.lock))):Math.floor(time/5)%8
 c.drawImage(images[a.id],frame*192,a.move*160,192,160,-88,-154,192,160);c.restore()}
function circle(x:number,y:number,r:number,col:string){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function draw(){
 let g=stage,play=['play','pause','won','lost'].includes(mode),n=play?Math.min(2,g.wave):0,h=g.hero
 c.imageSmoothingEnabled=false;c.save()
 if(play)c.translate(g.shake*(Math.random()-.5),0)
 c.drawImage(images[9+n],-150-(play?h.x*.04:Math.sin(time/130)*50),0,1280,540)
 c.drawImage(images[12+n],0,0,960,540)
 for(let i=0;i<165;i++)box((i*73+960-time*2%960)%960,(i*193+time*8)%540,1,11,'#ccddff60')
 if(play){
 if(g.box===1){panel(499,402,62,60,gold);txt('╳',530,445,36,gold)}
 if(g.box===2){box(509,429,42,32,'white');txt('+',530,457,29,pink)}
 for(let a of [...g.enemies,h].sort((a,b)=>a.y-b.y)){
 c.fillStyle='#08051dba';c.beginPath();c.ellipse(a.x,a.y,58-a.z*.3,10,0,0,7);c.fill()
 c.save();if(a.id===8&&g.intro>60)c.translate((g.intro-60)*5,0);sprite(a,a.id===8?1.38:a.id===5?1.15:1);c.restore()
 if(a!==h&&a.hp>0){let y=a.y-(a.id===8?225:170);txt(a.move===15?'⚠  !':names[a.id],a.x,y,15,a.move===15?gold:'white');box(a.x-32,y+4,64,5);box(a.x-32,y+4,64*a.hp/a.max,5,pink)}
 }
 for(let [x,y] of g.particles)box(x,y,9,4,gold)
 panel(22,18,409,75,pink);c.drawImage(images[h.id],64,9,56,52,353,20,75,70);txt(names[h.id]+'   × '+g.lives,40,44,21,'white','left');txt(String(g.score).padStart(6,'0'),335,44,20,gold,'right')
 box(40,52,294*Math.max(0,h.hp)/h.max,16,pink);box(40,74,g.energy*2.94,9,blue)
 txt('Ⅱ',924,51,30)
 if(g.wave===3){let a=g.enemies[0];txt('РЕЗОНАНС',690,45);box(511,55,360,16);if(a)box(511,55,360*Math.max(0,a.hp)/340,16,gold)}
 else txt('01  /  '+campaign[0].toUpperCase(),700,51,19)
 if(g.combo>1)txt(g.combo+' HITS',120,155,40,gold)
 if(!g.enemies.length&&mode==='play')txt('ВПЕРЁД ➜',810,235,30,gold)
 if(g.intro){box(0,99,960,78,'#08051deb');txt(['00:01   /   ПРОСПЕКТ','00:14   /   ВОКЗАЛ','00:27   /   ГАРАЖИ','⚡  РЕЗОНАНС   /   94.0 FM'][g.wave],480,151,36,g.wave===3?pink:blue)}
 if(touch&&mode==='play'){circle(130,424,82,'#10173599');circle(130+sx*58,424+sy*58,33,'#befaffaa');for(let [x,y,l,k] of buttons){circle(x,y,36,held(k)?pink:'#101332bb');txt(l,x,y+9,26,blue)}}
 }
 c.restore()
 if(mode!=='play')box(0,0,960,540,'#09082290')
 if(mode==='menu'){
 txt('◆   1 9 9 4   ◆',480,64,29,gold)
 c.save();c.translate(480,0);c.transform(1,0,-.17,1,30,0)
 for(let i=9;i>=0;i-=3){txt('MIDNIGHT',0,157+i,97,i?'#383775':blue);txt('RIOT',0,276+i,146,i?'#932452':pink)}
 c.restore()
 txt('Одна ночь. Один город. Никаких правил.',480,316,21)
 panel(323,340,314,54,pink);txt('▶   НАЧАТЬ',480,377,29,time%80<65?gold:'white')
 txt(localStorage.riot?'C   ПРОДОЛЖИТЬ':'ENTER   /   ИГРАТЬ',480,427,18,blue)
 txt('S   НАСТРОЙКИ',480,471,18);txt('V 1.0',61,515,15);txt('BEST  '+(localStorage.best||0),865,515,16,gold)}
 if(mode==='pick'){
 txt('ВЫБЕРИ БОЙЦА',480,54,34)
 for(let i=0;i<3;i++){let x=160+i*320,col=i===id?gold:'#756f92'
 panel(x-137,78,274,335,col);sprite(new Actor(i,x,309),1.48)
 txt(names[i],x,346,26,col);txt(['БОКС • СИЛА 5','УШУ • СКОРОСТЬ 5','АКРОБАТИКА • ПРЫЖОК'][i],x,385,16)}
 txt('◀     ENTER  /  В БОЙ     ▶',480,462,25,gold)
 txt('WASD  ходьба    J/K  удары    L  прыжок    B  блок    G  бросок    Shift  рывок    Space  супер',480,512,16)}
 if(mode==='settings'||mode==='pause'){
 panel(210,74,540,415);txt(mode==='pause'?'ПАУЗА':'НАСТРОЙКИ',480,140,38,gold)
 ;(mode==='pause'?['','ENTER   ПРОДОЛЖИТЬ','S   НАСТРОЙКИ','','M   В МЕНЮ']:['−   Музыка   '+volume[0]+'   +','−   Эффекты   '+volume[1]+'   +','CRT   '+(crt?'ВКЛ':'ВЫКЛ'),'На весь экран','Назад']).forEach((s,i)=>txt(s,480,206+i*61))}
 if(['lost','won'].includes(mode)){txt(mode==='won'?'РАЙОН ОСВОБОЖДЁН':'GAME OVER',480,246,52,gold);txt(g.score+'   /   ENTER',480,315)}
 if(crt)for(let y=0;y<540;y+=3)box(0,y,960,1,'#0004')
}
music(()=>mode!=='play'?0:stage.wave===3?2:1,()=>stage.combo)
let last=0
function loop(now:number){if(now-last>100)last=now-17;while(now-last>=1000/60){tick();last+=1000/60}draw();requestAnimationFrame(loop)}
Promise.all(images.map(a=>a.decode())).then(()=>requestAnimationFrame(loop))
if(location.search==='?qa')Object.assign(window,{read:()=>({mode,time,stage,id,sx,sy,loaded:images.every(a=>a.naturalWidth)})})
