import {loadingBay} from './dock'
import {prepareMarket,storeInterior} from './market'
import {prepareMoves} from './finish'
import {costume} from './costumes'
import {view,display} from './display'
import {art,loadArt,pose,paint} from './streetArt'
import {avenue,weather} from './streetLight'
import {city,villain,loadFighter,downtown} from './city'
import {scenes,lines} from './story'
import {equip,styles,milestones} from './skills'
import {equipped,floorItems} from './weapons'
import {introLine} from './story'
import {Arcade,titles as games} from './arcade'
import {profile,persist,exportSave,importSave} from './save'
import {Pads,actions} from './input'
import {Actor,Stage,campaign} from './combat'
import {unlock,music,volume,tone,soundState} from './audio'
const canvas=document.querySelector('canvas')!,c=canvas.getContext('2d')!,pink='#ff2868',blue='#51fff9',gold='#ffd263',black='#0c0921',names=['АКСЕЛЬ','ДЖЕЙ','НИКА','ШИП','ТЕНЬ','ТАНК','ЩИТ','ПРИЗРАК','РЕЗОНАНС','МИСТИ','ДОЗОР','ДУГА','КОНДУКТОР','ОХРАНА','ФЛИП','РИТМ','СКАЛА','DJ OVERDRIVE','JADE PHANTOM','GHOST','IRON DOCK','ECHO PRIME']
const images:HTMLImageElement[]=[]
for(const [id,file] of [[24,'train'],[25,'car']] as const){
 const img=new Image();img.src=file+'.png';images[id]=img
}
let mode='menu',stage=new Stage(0),id=0,time=0,crt=profile.crt>0,back='menu',touch=navigator.maxTouchPoints>0
let pending='',ttl=0;let keys=new Set<string>(),pad=new Set<string>(),points=new Map<number,string>(),sx=0,sy=0
let held=(k:string)=>keys.has(k)||pad.has(k)||Array.from(points.values()).includes(k)
if(localStorage.getItem('riot13.signal')==='2'&&!profile.ghost){
 profile.ghost=true
 for(const a of [profile.paths,profile.impulse,profile.leaf,profile.fx,profile.skins])a.push(0)
 persist()
}
if(profile.ghost)localStorage.setItem('riot13.signal','2')
const heroes=profile.ghost?[0,1,2,9,19]:[0,1,2,9],labels='ABCXYZ',titles=['Удар','Прыжок','Нога','Бросок','Блок','Супер']
let config=profile.pads[0],playerEdit=0
const xp=profile.xp,pads=new Pads()
let duo=false,id2=1,picking2=false,joining=false
const p2=['1','2','3','4','5','6']
const lvl=(hero:number)=>1+Math.floor((xp[hero]||0)/100)
const layout=()=>config.positions
const stick=()=>layout()[6]||[130,424]
let drag=-1,owner=-1
const buttons=()=>Array.from(labels,(l,i):[number,number,string,string]=>{
 const [x,y]=layout()[i]||[790+(i%3-1)*95*config.size,412+(i<3?46:-46)*config.size]
 return [x,y,l,actions[config.bind[i]]]
})
const districts=()=>profile.done&16?6:profile.done&8?5:profile.done&4?4:3
let district=0,roof=false,metro=false,swap=-1
function release(){pending="";drag=owner=-1;keys.clear();points.clear();sx=sy=ttl=0}
function checkpoint(){return profile.checkpoint}
function applyPaths(){
 for(const fighter of stage.players){
 const slot=heroes.indexOf(fighter.id)
 equip(fighter,profile.impulse[slot]?3:profile.paths[slot],profile.leaf[slot])
 }
}
function launch(){
 secret=false
 prepareMoves();loadFighter(1);loadArt(7)
 if(district===3)prepareMarket()
 if(district>=1)loadFighter(0)
 if(district===2||district===3)asset('club-props')
 transition=0;code=''

 metro=district===1;stage=new Stage(heroes[id],metro,lvl(heroes[id]),duo?heroes[id2]:undefined,lvl(heroes[id2]),profile.difficulty,district,roof);applyPaths();mode='play';release()
}
let cabinet=0,arc=new Arcade(0),arcReturn='menu'
let preview=0,boot=profile.crt?95:0
const levels=['CASUAL','NORMAL','HARD','ARCADE LEGEND']
const qualities=['RETRO','HD','CINEMATIC']
const conclusions=['Перехват с частоты 94.0 ведёт на линию метро №9.','Кондуктор возил усилители в клуб After Hours.','В пульте DJ — схема передатчика школы Тигра.','Печать на ключе ведёт к причалу 94.','Адрес лаборатории был выбит на пломбе.','Передатчик замолчал. В городе зажёгся свет.']
let secret=false
const unlocked=(skin:number)=>!skin||profile.tailor||(skin===1?!!(profile.done||profile.coins):!!(profile.done&8||(profile.awards&7)===7))
function outfit(i:number){if(i<0)return 0;return mode==='wardrobe'?preview:profile.skins[i]||0}
const faces=new Map<number,HTMLCanvasElement>()
function face(i:number){
 if(!loadArt(7).naturalWidth)return art[7]
 if(!faces.has(i)){
 const icon=document.createElement('canvas'),n=[0,3,4,1,5][i]
 icon.width=icon.height=84
 icon.getContext('2d')!.drawImage(art[7],n%3*512,Math.floor(n/3)*512,512,512,0,0,84,84)
 faces.set(i,icon)
 }
 return faces.get(i)!
}
const tracks=['Cold Start','Wet Concrete','Negative Rail','Static Hammer','Light Returns','After Hours','Paper Moons','Feedback Loop','Jade Phantom','Redline','Ion Curtain','Last Credit','Below the Tracks','Dead Frequency','Tidal Lock','Iron Lungs','Cold Glass','Recursive Pulse','Midnight Highway','Neon Memories','Red Lantern Dreams','Tokyo Rain','Misty’s Theme','Ghost Protocol','Electric Revenge','Last Night in 1994']
const previous=document.createElement('canvas')
let transition=0,code='',song=18
const terminal=()=>district===5&&stage.wave===2&&!stage.enemies.length&&code!=='940'
function terminalKey(k:string){
 if(['escape','enter'].includes(k)){mode='play';release();return}
 if(!/^[0-9]$/.test(k))return
 code+=k;tone(300+Number(k)*45)
 if(code.length<3)return
 if(code==='940'){
 for(const fighter of stage.players){fighter.hp=fighter.max;fighter.energy=100}
 profile.coins+=3;persist();mode='play';release()
 }else{code='';tone(77)}
}
const market=()=>district===3&&!stage.enemies.length&&[1,2,3,4,5].includes(stage.zone)
function select(k:string,slot=0){
 if(k==='f11'){display(view.mode===2?0:2);return}
 if(['menu','pause','settings'].includes(mode)&&k==='z'){display((view.mode+1)%3);return}
 if(mode==='controls'&&k==='r'){mode='layout';release();return}
 if(mode==='layout'){
 if(k==='r'){config.positions=[];persist()}
 if(k==='escape'||k==='enter'){mode='controls';release();persist()}
 return}
 if(mode==='settings'&&k==='n'){profile.ambience=(profile.ambience+1)%11;persist();return}
 if(mode==='menu'&&k==='u'){location.search='?street&ring';return}
 if(mode==='menu'&&k==='p'){mode='radio';return}
 if(mode==='radio'){
 if(['escape','enter'].includes(k))mode='menu'
 if(['arrowleft','a','arrowright','d'].includes(k))song=(song+(['arrowleft','a'].includes(k)?tracks.length-1:1))%tracks.length
 return}
 if(mode==='play'&&terminal()&&k==='e'){mode='terminal';code='';release();return}
 if(mode==='terminal'){terminalKey(k);return}
 if(mode==='play'&&market()&&(k==='e'||k==='arrowup'&&!duo&&stage.players.some(p=>Math.abs(p.x-[0,195,743,190,746,460][stage.zone])<85&&p.y<450))){mode='shop';release();return}
 if(mode==='shop'){
 if(['escape','enter','e'].includes(k)){mode='play';release();return}
 const item=['1','2','3'].indexOf(k),cost=[1,2,4][item]
 if(item<0||profile.coins<cost||item===2&&profile.tailor)return
 profile.coins-=cost
 if(item===2)profile.tailor=true
 for(const p of stage.players){
 if(item===0)p.hp=Math.min(p.max,p.hp+60)
 if(item===1){p.energy=100;p.shield=240}
 }
 persist();tone(860);return
 }
 if(mode==='menu'&&k==='f3'){location.search='?street';return}
 boot=0
 if(mode==='play'&&stage.intro&&k==='enter'){stage.intro=0;return}
 if(mode==='menu'&&k==='t'){duo=false;district=0;mode='map';return}
 if(mode==='settings'){
 if(k==='q'){profile.quality=(profile.quality+1)%3;persist();return}
 if(k==='h'){profile.difficulty=(profile.difficulty+1)%4;persist();return}
 if(k==='e'){exportSave();return}
 if(k==='i'){importSave();return}
 }
 if(mode==='play'&&k==='f'&&stage.found){mode='hall';arcReturn='play';release();return}

 if(mode==='menu'&&k==='v'){mode='wardrobe';preview=profile.skins[id];return}
 if(mode==='wardrobe'){
 if(k==='escape')mode='menu'
 if(k==='arrowleft'||k==='arrowright'){id=(id+(k==='arrowleft'?heroes.length-1:1))%heroes.length;preview=profile.skins[id]}
 if(k==='a'||k==='d'||k==='w'||k==='s')preview=(preview+(k==='a'||k==='w'?2:1))%3
 const selected=profile.impulse[id]?3:profile.paths[id]
 if(k==='g'||['1','2','3'].includes(k)){
 if(lvl(heroes[id])<2){tone(75);return}
 const path=k==='g'?(selected+1)%4:selected===Number(k)?0:Number(k)
 profile.paths[id]=path===3?0:path;profile.impulse[id]=+(path===3)
 profile.leaf[id]=0;persist();tone(560);return
 }
 if(k==='b'||k==='4'||k==='5'){
 if(!selected||lvl(heroes[id])<6){tone(75);return}
 profile.leaf[id]=k==='b'?profile.leaf[id]%2+1:Number(k)-3
 persist();tone(780);return
 }
 if(k==='k'){profile.fx[id]=(profile.fx[id]+1)%3;persist()}
 if(k==='enter'||k==='j'){if(unlocked(preview)){profile.skins[id]=preview;persist();tone(740)}else tone(75)}
 return}

 if((mode==='menu'||mode==='pause')&&k==='f'){
 arcReturn=mode;mode='hall';release();return}
 if(mode==='hall'){
 if(k==='escape')mode=arcReturn
 if(k==='a'||k==='arrowleft')cabinet=(cabinet+2)%3
 if(k==='d'||k==='arrowright')cabinet=(cabinet+1)%3
 if(k==='enter'||k==='j'){arc=new Arcade(cabinet);mode='arcade';release()}
 return}
 if(mode==='arcade'){if(k==='escape'||arc.over&&['enter','j'].includes(k)){mode='hall';release()}return}

 if(mode==='menu'&&k==='2'){duo=true;joining=picking2=false;mode='pick';return}
 if(mode==='menu'&&['enter','j'].includes(k))duo=joining=picking2=false
 if(mode==='play'&&!duo&&!stage.enemies.length&&k==='2'){joining=picking2=true;mode='pick';release();return}
 if(mode==='pick'&&picking2){
 if(k==='escape'){mode=joining?'play':'pick';joining=picking2=false;return}
 if(['arrowright','d','arrowleft','a'].includes(k))id2=(id2+(['a','arrowleft'].includes(k)?heroes.length-1:1))%heroes.length
 if(['enter','1','j'].includes(k)){picking2=false;duo=true
 if(joining){joining=false;stage.join(heroes[id2],lvl(heroes[id2]));applyPaths();mode='play'}else mode='map'}
 return}
 if(mode==='pick'&&duo&&['enter','j'].includes(k)){picking2=true;id2=(id+1)%heroes.length;return}
 if(mode==='play'&&slot===1&&k!=='escape')return

 if(mode==='play'){if(k==='escape'){mode='pause';release()}else if(['j','k','l','g','shift',' '].includes(k)){pending=k;ttl=7}return}
 if(mode==='map'&&district===3&&k==='r')roof=!roof
 if(mode==='map'&&['a','d','arrowright','arrowleft'].includes(k))district=(district+(['arrowleft','a'].includes(k)?districts()-1:1))%districts()
 if(k==='escape'&&mode==='controls'){mode='settings';config=profile.pads[playerEdit=0];swap=-1;return}
 if(k==='escape'){mode=mode==='pause'?'play':mode==='settings'?back:'menu';return}
 if(mode==='pick'&&['arrowleft','arrowright','a','d'].includes(k))id=(id+(['a','arrowleft'].includes(k)?heroes.length-1:1))%heroes.length
 if(k==='s'&&['menu','pause'].includes(mode)){back=mode;mode='settings';return}
 if(k==='m'&&mode==='pause')mode='menu'
 if(k==='c'&&mode==='menu'&&checkpoint()){
 let save=checkpoint()!;duo=save.second!==undefined;id2=heroes.indexOf(save.second??1);id=Math.max(0,heroes.indexOf(save.id));district=save.district;roof=!!save.roof;launch()
 Object.assign(stage,{wave:save.wave,score:save.score,ticks:save.ticks||0,peak:save.peak||0,rescued:!!save.rescued,found:!!save.found});stage.spawn();return}
 if(!['enter','j'].includes(k))return
 tone(600)
 if(mode==='pick'||mode==='won'){district=mode==='won'?(stage.district+1)%districts():0;mode='map'}
 else if(mode==='map')launch()
 else mode=mode==='menu'?'pick':mode==='pause'?'play':mode==='settings'?back:'menu'
}
onkeydown=e=>{unlock();let k=e.key.toLowerCase();if(k==="f11")e.preventDefault();if(!e.repeat)select(k);keys.add(k)}
onkeyup=e=>{keys.delete(e.key.toLowerCase())}
addEventListener('resize',release)
onblur=()=>{release();if(mode==='play')mode='pause'}
document.onvisibilitychange=()=>{if(document.hidden){release();if(mode==='play')mode='pause'}}
oncontextmenu=e=>e.preventDefault()
function pointer(e:PointerEvent){
 let b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*canvas.width/b.width-view.side,y=(e.clientY-b.top)*540/b.height
 if(mode==='layout'){
 if(e.type==='pointerdown'){
 if(y<74){select(x<480?'r':'enter');return}
 if(owner!==-1)return
 drag=[...buttons(),stick()].findIndex(([a,b])=>Math.hypot(x-Number(a),y-Number(b))<53*config.size)
 if(drag<0)return
 owner=e.pointerId;canvas.setPointerCapture(owner)
 }
 if(e.pointerId===owner&&drag>=0){
 const r=(drag===6?88:44)*config.size
 config.positions[drag]=[Math.round(Math.max(r,Math.min(960-r,x))),Math.round(Math.max(75+r,Math.min(540-r,y)))]
 }
 return}
 if(points.get(e.pointerId)==='stick'){sx=Math.max(-1,Math.min(1,(x-stick()[0])*config.sensitivity/(62*config.size)));sy=Math.max(-1,Math.min(1,(y-stick()[1])*config.sensitivity/(62*config.size)));if(config.dpad){sx=Math.round(sx);sy=Math.round(sy)}return}
 if(e.type!=='pointerdown')return
 if(mode==='menu'&&y>490&&x>300&&x<660){select('f3');return}
 unlock();canvas.setPointerCapture(e.pointerId)
 if((mode==='menu'||mode==='pause')&&x>692&&y<76){select(x>862?'f11':'z');return}
 if(mode==='controls'&&y>441&&x<480){select('r');return}
 if(x<0||x>=960)return
 if(mode==='radio'){select(y>365?'enter':x<480?'arrowleft':'arrowright');return}
 if(mode==='menu'&&x<228&&y>=78&&y<131){select('u');return}
 if(mode==='menu'&&x<228&&y<78){select('p');return}
 if(mode==='terminal'){select(y>=260&&y<360?String(Math.floor(x/96)):'escape');return}
 if(mode==='play'&&market()&&y>270&&y<335&&Math.abs(x-[0,195,743,190,746,460][stage.zone])<66){select('e');return}
 if(mode==='play'&&(market()||terminal())&&y>178&&y<279&&x<340){select('e');return}
 if(mode==='shop'){select(x<125||x>606||y<190||y>385?'enter':y<260?'1':y<323?'2':'3');return}
 if(e.pointerType==='touch')touch=true
 if(mode==='menu'&&y>397&&y<448&&x<320){select('t');return}
 if(mode==='play'&&stage.found&&y>93&&y<145&&x<318){select('f');return}
 if(mode==='play'&&!duo&&!stage.enemies.length&&y>192&&y<266&&x>660){select('2');return}
 if(x>860&&y<70){select('escape');return}
 if(mode==='menu'&&y>449&&x>620){select('v');return}
 if(mode==='wardrobe'){
 if(x>458&&x<878&&y>177&&y<306){select(String(1+Math.floor((x-458)/140)));return}
 if(x>458&&x<878&&y>=306&&y<367){select(x<668?'4':'5');return}
 select(y<162?x<480?'arrowleft':'arrowright':y<387?x<480?'a':'d':x<480?'k':'enter');return}
 if(mode==='menu'&&y>449&&x<320||mode==='pause'&&y>462){select('f');return}
 if(mode==='hall'){cabinet=Math.min(2,Math.floor(x/320));select('enter');return}
 if(mode==='arcade'&&arc.over){select('enter');return}
 if(mode==='play'||mode==='arcade'){
 if(Math.hypot(x-stick()[0],y-stick()[1])<110*config.size&&![...points.values()].includes('stick')){points.set(e.pointerId,'stick');pointer(e)}
 else for(let [a,b,,k] of buttons())if(Math.hypot(x-a,y-b)<46*config.size){points.set(e.pointerId,k);navigator.vibrate?.(9);select(k);break}
 return}
 if(mode==='map'){if(y>418)select('enter');else if(y<188)district=Math.min(districts()-1,Math.max(0,Math.round((x-135)/138)));else if(y<260)district=Math.min(districts()-1,Math.floor(x/160));else if(district===3)roof=!roof;return}
 if(mode==='controls'){
 if(y<98&&x>690)config.sensitivity=config.sensitivity>=1.5?.75:config.sensitivity+.25
 else if(y<98){playerEdit=1-playerEdit;config=profile.pads[playerEdit];swap=-1}
 else if(y>441){mode='settings';swap=-1;config=profile.pads[playerEdit=0]}
 else if(y<148)config.dpad=!config.dpad
 else if(y<201)config.size=Math.min(1.16,Math.max(.75,config.size+(x<480?-.08:.08)))
 else if(y<254)config.opacity=Math.min(1,Math.max(.25,config.opacity+(x<480?-.1:.1)))
 else if(x>150&&x<810){let i=Math.floor((x-150)/220)+(y>348?0:3)
 if(swap<0)swap=i
 else{let b=config.bind;[b[i],b[swap]]=[b[swap],b[i]];swap=-1}}
 persist();return}
 if(mode==='settings'){
 if(y<79){select(x<480?'h':'q');return}
 if(y>485){select(x<385?'e':x>575?'i':'n');return}
 if(y<295){let i=+(y>224);volume[i]=(volume[i]+(x<480?10:1))%11}
 else if(y<365){if(x<480){profile.crt=(profile.crt+1)%3;crt=profile.crt>0;boot=crt?90:0}else mode='controls'}
 else if(y<425)select('f11')
 else select('escape');persist()
 return}
 if(mode==='pick'&&y<427){if(picking2)id2=Math.floor(x*heroes.length/960);else id=Math.floor(x*heroes.length/960);return}
 if(mode==='menu'&&y>336&&y<395&&x>560){select('2');return}
 select(mode==='menu'&&y>396&&y<448?'c':mode==='pause'&&y>399?'m':['menu','pause'].includes(mode)&&y>(mode==='menu'?448:325)?'s':'enter')
}
canvas.onpointerdown=canvas.onpointermove=pointer
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(owner===e.pointerId){owner=drag=-1;persist()}if(points.get(e.pointerId)==='stick')sx=sy=0;points.delete(e.pointerId)}
function tick(){
 time++
 pads.poll((duo||picking2)&&!['menu','hall','arcade','wardrobe'].includes(mode),(k,i)=>{
 unlock()
 if(mode==='menu')k=({l:'2',k:'f',g:'v',b:'t'} as Record<string,string>)[k]||k
 if(mode==='pick'&&duo&&pads.count>1&&i!==Number(picking2))return
 select(mode!=='play'&&k==='j'?'enter':k,i)
 })
 pad=pads.held[0]
 if(mode==='arcade'){arc.tick(sx||pads.axes[0][0]||+(held('d')||held('arrowright'))-+(held('a')||held('arrowleft')),sy||pads.axes[0][1]||+(held('s')||held('arrowdown'))-+(held('w')||held('arrowup')),held('j'),held('b'));return}
 if(mode!=='play')return
 const pressed=(i:number,k:string)=>pads.held[i].has(k)||(i===0?held(k):keys.has(p2[profile.pads[1].bind.indexOf(actions.indexOf(k))]))
 const motion=(i:number):[number,number,boolean]=>{
 const dir=(k:string,a:string)=>+(pads.held[i].has(k)||!i&&keys.has(k)||(!duo||i===1)&&keys.has('arrow'+a))
 return [(!i?sx:0)||pads.axes[i][0]||dir('d','right')-dir('a','left'),(!i?sy:0)||pads.axes[i][1]||dir('s','down')-dir('w','up'),pressed(i,'b')]
 }
 for(const actor of [...stage.players,...stage.enemies])actor.margin=view.margin
 let old=stage.wave
 stage.step(...motion(0),motion(1))
 if(ttl>0)ttl--
 stage.actions(stage.players.map((_,i)=>{
 let down=(k:string)=>pressed(i,k)||!i&&ttl>0&&pending===k
 return down('shift')||down('b')&&down('l')?[11]:[' ','g','l','k','j'].flatMap((k,j)=>down(k)?[[15,8,3,5,4][j]]:[])
 }))
 if(old!==stage.wave){
 previous.width=canvas.width;previous.height=540;previous.getContext('2d')!.drawImage(canvas,0,0)
 transition=time
 if(district===3)profile.coins++;let {wave,score,ticks,peak,rescued,found}=stage;profile.checkpoint={id:stage.hero.id,second:stage.players[1]?.id,district,roof,wave,score,ticks,peak,rescued,found};persist()}
 if(stage.found&&!secret){secret=true;if(district===3&&stage.misty)profile.lantern=true;profile.awards|=8;persist()}
 if(stage.state!=='fight'){
 mode=stage.state;localStorage.best=Math.max(stage.score,+(localStorage.best||0));release()
 if(mode==='won'){
 profile.awards|=(stage.peak>=12?16:0)|(stage.teamHits?32:0)|(stage.rescued?64:0)|(stage.roof&&district===3?128:0);profile.done|=1<<district;profile.runs[+duo]++;profile.missions|=+stage.found+2*Number(stage.rescued)
 for(const p of stage.players)xp[p.id]=(xp[p.id]||0)+stage.reward+p.rescues*20
 persist()
 }}
}
function box(x:number,y:number,w:number,h:number,col=black){c.fillStyle=col;c.fillRect(x,y,w,h)}
function txt(s:string,x:number,y:number,size=23,col='white',align:CanvasTextAlign='center'){
 c.textAlign=align;c.font='italic 1000 '+size+'px DejaVu Sans,sans-serif';c.lineWidth=5;c.strokeStyle=black;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
function panel(x:number,y:number,w:number,h:number,col=blue){box(x,y,w,h,'#8e92b2');box(x+2,y+2,w-4,h-4);box(x,y,6,h,col)}
const extra=new Map<string,HTMLImageElement>()
function asset(name:string){if(!extra.has(name)){const img=new Image();img.src=name+'.png';extra.set(name,img)}return extra.get(name)!}
function sprite(a:Actor,scale=1){
 c.save();c.translate(a.x,a.y);c.scale(scale,scale);c.translate(-a.x,-a.y)
 if(villain(c,a)){c.restore();return}
 const skin=outfit(heroes.indexOf(a.id)),frame=pose(a,0)
 if(mode==='play'&&profile.quality&&!costume(c,a,skin,true))paint(c,a,frame,true)
 if(!costume(c,a,skin))paint(c,a,frame)
 c.restore()
}
function circle(x:number,y:number,r:number,col:string){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function draw(){
 let g=stage,play=['play','pause','won','lost','shop','terminal'].includes(mode),h=g.hero
 c.setTransform(1,0,0,1,view.side,0)
 c.imageSmoothingEnabled=false;c.save()
 if(play&&transition&&g.intro&&time-transition<32)c.translate(Math.round(180*(1-(time-transition)/32)**2),0)
 if(play&&g.shake)c.translate(g.shake*(Math.random()-.5),0)
 if(play&&g.district>=3){if(!city(c,g,time,profile.quality))avenue(c,g.camera,time)}
 else if(play&&g.district===2)club(g)
 else if(!play||!g.district&&!g.wave){avenue(c,play?g.camera:480+Math.sin(time/140)*320,time);if(profile.quality)weather(c,time)}
 else if(!downtown(c,g,time,images[24],profile.quality))avenue(c,g.camera,time)
 if(view.side){
 // Overscan the painted scenery uniformly, keeping the pavement at the actors' feet.
 const z=canvas.width/960
 c.drawImage(canvas,view.side,0,960,540,-view.side,378*(1-z),canvas.width,540*z)
 }
 if(play){
 c.save();c.translate(480,380);c.scale(view.zoom,view.zoom);c.translate(-480,-380)
 if(g.district===4)loadingBay(c,g.ticks,g.wave)
 if(district>=3)box(-view.margin,-50,960+view.margin*2,640,'#08062226')
 if(g.danger)warning(g)
 if(g.wave===1&&!g.rescued){let citizen=new Actor(1,690,405);citizen.move=10;sprite(citizen,.73);txt('SOS',690,275,22,gold)}
 if(g.wave===2&&!g.found)txt('◆',286,486+Math.sin(time/9)*4,32,blue)
 if(g.shock>0){for(let i=0;i<42;i++)box(320+i*10,450+Math.sin(i*2+time)*14,12,5,blue)}
 if(g.box===1&&g.district===3&&[1,2,3].includes(g.zone))c.drawImage(asset('club-props'),0,0,64,48,466,374,128,96)
 else if(g.box===1&&g.district===2)c.drawImage(asset('club-props'),64*g.wave,0,64,48,466,374,128,96)
 else if(g.box===1){panel(499,402,62,60,gold);for(let y=409;y<461;y+=9){box(506,y,53,7,'#65343b');box(506,y,53,1,'#da8854')}txt(g.metro?'⚡':'╳',530,445,36,gold)}
 if(g.box===2){box(509,429,42,32,'white');txt('+',530,457,29,pink)}
 floorItems(c,g,time)
 for(let a of [...g.enemies,...g.players].sort((a,b)=>a.y-b.y)){
 c.fillStyle='#08051dba';c.beginPath();c.ellipse(a.x+Math.sin(time/65)*11,a.y,58-a.z*.3,10,0,0,7);c.fill()
 c.save();if([8,12,17,18,20,21].includes(a.id)&&g.intro>60)c.translate((g.intro-60)*5,0);sprite(a,[8,12,17,18,20,21].includes(a.id)?1.38:a.id===5?1.15:1);c.restore()
 const carrier=g.players.find(p=>p===a);if(carrier&&!(carrier.swing>3&&!outfit(heroes.indexOf(a.id))))equipped(c,carrier,.82)
 if(g.players.some(p=>p===a)&&duo){let p=g.players.find(p=>p===a)!;txt(p.hp<=0?'Y '+p.revive+'/35':p===h?'P1':'P2',a.x,a.y-159-a.z,19,p.shield>0?gold:p===h?pink:blue)}
 if(g.enemies.includes(a)&&a.hp>0){let y=a.y-([8,12,17,18,20,21].includes(a.id)?225:170);box(a.x-53,y-17,106,22,'#100923c9');txt(a.move===15?'⚠  !':names[a.id],a.x,y,15,a.move===15?gold:'white');box(a.x-32,y+4,64,5);box(a.x-32,y+4,64*a.hp/a.max,5,pink)}
 }
 for(let [x,y] of g.particles){box(x,y,12,3,pink);box(x+4,y-4,3,11,gold);box(x+3,y,6,3,"white")}
 c.restore()
 panel(22,18,409,75,pink);c.drawImage(face(heroes.indexOf(h.id)),0,0,84,84,353,20,75,70);txt(names[h.id]+'   × '+g.lives,40,44,21,'white','left');txt(String(g.score).padStart(6,'0'),335,44,20,gold,'right')
 box(40,52,294*Math.max(0,h.hp)/h.max,16,pink);box(40,74,g.energy*2.94,9,blue)
 txt('START',905,51,19)
 if(duo){
 const p=g.players[1];panel(450,18,390,75);txt('P2   '+names[p.id]+' × '+p.lives+'   LV '+p.level+'   '+p.combo+' HIT',645,44,19,blue)
 box(465,52,350*Math.max(0,p.hp)/p.max,16,blue);box(465,74,p.energy*3.5,9,gold)
 txt('XP '+(xp[p.id]||0)+'  •  '+p.points+'  •  PAD '+pads.count,686,115,16)
 if(g.final&&g.enemies[0])box(330,126,300*Math.max(0,g.enemies[0].hp)/g.enemies[0].max,9,gold)
 }else if(g.final){let a=g.enemies[0];txt(names[g.lineup[g.wave][0]],650,45);box(511,55,360,16);if(a)box(511,55,360*Math.max(0,a.hp)/a.max,16,gold)}
 else txt('0'+(g.district+1)+'  /  '+campaign[g.district].toUpperCase(),700,51,19)
 if(g.found)txt('F • ЗАЛ',282,116,15,gold)
 txt('XP '+(xp[h.id]||0)+'   LV '+g.level+'   '+Math.floor(g.ticks/60)+' s   '+(g.rescued?'✓ SOS  ':'')+(g.found?'◆':''),36,116,16,blue,'left')
 if(g.combo>0)txt(['D','C','B','A','S','SS','SSS'][Math.min(6,(g.combo-1)>>1)]+'  '+g.combo+' HITS',145,161,34,gold)
 if(h.move===15&&h.lock>0){
 c.save();c.translate(480,380);c.scale(view.zoom,view.zoom);c.translate(-480,-380);c.strokeStyle=[[pink,gold,blue,'#d3a1ff','#adff60'][heroes.indexOf(h.id)],'#fc842d','#65ffbd'][profile.fx[heroes.indexOf(h.id)]];c.lineWidth=7;c.globalAlpha=h.lock/32
 for(let j=0;j<4;j++){c.beginPath();c.ellipse(h.x,h.y-65-h.z,38+h.age*6,33+h.age*2,j*.8,time/6,time/6+4);c.stroke()}c.restore()}
 if(g.final&&g.district>=2)txt('PHASE '+g.phase,480,100,14,gold)
 if(g.flashTime>0)txt(g.flash,480,184,26,blue)
 if(mode==='play'&&terminal())txt('E • ТЕРМИНАЛ',153,235,21,blue)
 if(mode==='play'&&market()){
 const door=[0,195,743,190,746,460][g.zone]
 const near=g.players.some(p=>Math.abs(p.x-door)<85&&p.y<450)
 txt('E • ЛАВКА   ◆ '+profile.coins,153,235,21,gold)
 txt((near?'▲ ВОЙТИ':'E  •  ВХОД'),door,309+Math.sin(time/12)*4,19,near?gold:blue)
 }
 if(!g.enemies.length&&mode==='play')txt(duo?'ОБА ➜':'2  +P2     ➜',793,235,26,gold)
 if(g.intro){
 box(0,100,960,90,'#08051deb')
 c.drawImage(face(heroes.indexOf(h.id)),68,106,78,78);txt(g.district>=3?scenes[g.district-3][g.zone]:g.district===2?['ПАРКОВКА','VIP-БАР','ТАНЦПОЛ','ЗАКУЛИСЬЕ','DJ OVERDRIVE','JADE PHANTOM'][g.wave]:(g.metro?['ВХОД • ЛИНИЯ 9','ПЛАТФОРМА','ДЕПО','КОНДУКТОР','ОХРАНА','ФЛИП','РИТМ','СКАЛА','DJ OVERDRIVE','JADE PHANTOM']:['ПРОСПЕКТ','ВОКЗАЛ','ГАРАЖИ','РЕЗОНАНС'])[g.wave],480,138,29,gold)
 if(!g.wave&&duo)c.drawImage(face(heroes.indexOf(g.players[1].id)),814,106,78,78)
 txt((!g.wave?introLine(heroes.indexOf(h.id),duo?heroes.indexOf(g.players[1].id):-1,g.district):g.district>=3?(g.misty&&g.district===3&&g.zone===5&&g.found?'GHOST в эфире. Мисти, ключ сестры откроет капсулу.':lines[g.district-3][g.zone]):g.district===2?['Охрана перекрыла вход.','Спаси гостя у стойки.','В колонках спрятана запись.','Провода ведут за сцену.','Уходи из красной зоны!'][g.wave]:(g.metro?['Поезд идёт без машиниста.','Выведи пассажира к свету!','Забери ключ от передатчика.','Билеты в один конец.']:['Сигнал заглушил все частоты.','Найди выжившего у бара!','Ищи осколок сигнала.','Город слушает меня!'])[g.wave]).slice(0,Math.max(1,(g.final?140:50)-g.intro)*2),480,173,duo&&!g.wave?17:20)
 }
 if(transition&&g.intro&&time-transition<32){
 const p=(time-transition)/32
 c.save();c.globalAlpha=1-p*p;c.setTransform(1,0,0,1,0,0)
 c.drawImage(previous,-Math.round(220*p*p),0,canvas.width,540)
 c.restore()
 }
 if(touch&&mode==='play')padView()
 }
 c.restore()
 if(mode!=='play')box(-view.side,0,canvas.width,540,'#09082290')
 if(mode==='layout'){txt('R   •   СБРОС',204,51,21,gold);txt('ENTER   •   ГОТОВО',740,51,21,blue);padView()}
 if(mode==='menu'||mode==='pause'){txt('Z  '+view.name,770,48,17,blue);txt('⛶  F11',905,48,18,gold)}
 if(mode==='wardrobe'){
 panel(68,35,824,470);txt('◀     '+names[heroes[id]]+'    /    LV '+lvl(heroes[id])+'     ▶',480,91,31,gold)
 c.drawImage(face(id),120,145,145,145)
 const man=new Actor(heroes[id],370,369);man.age=time
 sprite(man,1.4)
 txt(['КЛАССИКА','УЛИЦА','ДИНАСТИЯ'][preview],221,343,23,blue)
 const level=lvl(man.id)
 txt('HP '+man.max+'    /    XP '+(xp[man.id]||0),675,130,19)
 txt('LV 2   A → C    /    LV 3   B → C',675,163,16,blue)
 const path=profile.impulse[id]?3:profile.paths[id]
 for(let branch=1;branch<=3;branch++){
 const x=388+branch*140,color=path===branch?gold:level<2?'#8886a2':blue
 panel(x-67,185,134,115,color)
 txt(branch+' '+styles[branch],x,213,16,color)
 txt(milestones[branch-1][0],x,241,14,level>=2?'white':'#8886a2')
 txt('LV 4',x,264,13,color)
 txt(milestones[branch-1][1],x,285,14,level>=4?'white':'#8886a2')
 }
 if(path){
 const x=388+path*140
 box(x,300,2,10,gold);box(565,308,210,2,gold)
 for(const i of [1,2]){
 const col=level<6?'#8886a2':profile.leaf[id]===i?gold:blue
 panel(463+(i-1)*210,314,202,45,col)
 txt((i+3)+'   '+milestones[path-1][i+1],564+(i-1)*210,342,16,col)
 }
 }
 txt(level<2?'Ветки с LV 2':!path?'1 / 2 / 3   •   выбери ветку':level<6?'LV 6   •   выбери усиление':'4 / 5   •   усиление',668,379,14,gold)
 txt('A / D  костюм     •     ← / →  герой     •     ESC  назад',480,395,19)
 txt('K  •  Эффект '+(1+profile.fx[id]),230,461,18,blue)
 txt(unlocked(preview)?profile.skins[id]===preview?'НАДЕТО':'ENTER • НАДЕТЬ':preview===1?'Пройди район или автомат':'Победи Фантома или 3 автомата',650,461,18,gold)
 }
 if(mode==='hall'){
 txt('MIDNIGHT   /   ARCADE',480,66,34,gold)
 games.forEach((v,i)=>{
 const x=160+i*320,col=i===cabinet?gold:blue
 panel(x-145,96,290,330,col)
 txt(v,x,137,21,col)
 const icon=[
 ['001111100','012222210','111111111','122111221','011111110','010000010'],
 ['000010000','000111000','010121010','011121110','111111111','100202001'],
 ['011101110','121101121','011101110','011101110','001101100','001101100']
 ][i]
 icon.forEach((line,y)=>[...line].forEach((n,j)=>{
 if(n!=='0')box(x-27+j*6,151+y*6,6,6,n==='1'?pink:blue)
 }))
 for(let rank=0;rank<5;rank++){
 const y=218+rank*32,n=profile.boards[i][rank]
 box(x-115,y-21,230,27,rank%2?'#171632':'#272042')
 txt('0'+(rank+1),x-86,y,17,rank?blue:gold)
 txt(n?String(n).padStart(6,'0'):'—',x+42,y,18,n?rank?'#ffffff':gold:'#88839c')
 }
 txt(i===cabinet?'▶  START':'INSERT COIN',x,397,18,col)
 })
 txt('◀  ▶   ENTER    •    ESC / START    НАЗАД',480,474,20)
 }
 if(mode==='arcade'){
 arc.draw(c,sprite);txt(games[cabinet],220,49,26,blue);txt(arc.points+'    '+Math.ceil(((cabinet===0?1860:2700)-arc.clock)/60)+' s',674,49,25,gold)
 txt('START',897,49,16)
 if(touch)padView()
 if(arc.over){panel(215,160,530,190);txt(arc.won?'VICTORY':'GAME OVER',480,224,40,gold);txt(arc.points+'  •  '+(arc.points>=100?'+1 ◆':'')+'  ENTER',480,294)}
 }
 if(mode==='radio'){
 panel(126,108,708,330,pink);txt('MIDNIGHT   /   FM 94.0',480,171,29,blue)
 txt('◀     '+tracks[song]+'     ▶',480,263,34,gold)
 txt((song+1)+'   /   '+tracks.length,480,328,18);txt('ENTER   •   НАЗАД',480,402,19)
 }
 if(mode==='terminal'){
 panel(68,102,824,330,blue)
 txt('ECHO   /   ЧАСТОТА ПЕРЕДАТЧИКА',480,156,27,blue)
 txt(code.padEnd(3,'_').split('').join('  '),480,232,42,gold)
 for(let i=0;i<10;i++){panel(i*96+5,269,86,80);txt(String(i),48+i*96,320,26)}
 txt('Код FM без точки    •    ESC  /  ВЫХОД',480,393,18)
 }
 if(mode==='shop'){
 storeInterior(c,time,g.zone,view.side)
 c.save();c.translate(-115,0)
 panel(239,93,482,358,pink)
 txt('ЛАВКА ЛИ   ◆ '+profile.coins,480,159,31,gold)
 txt('1    Аптечка   +60 HP    ◆ 1',480,231)
 txt('2    Щит и заряд    ◆ 2',480,294)
 txt(profile.tailor?'Костюмы открыты':'3    Костюмы    ◆ 4',480,357)
 txt('ENTER   •   НА УЛИЦУ',480,419,18,blue);c.restore()
 }
 if(mode==='pause')txt('F  •  АВТОМАТЫ',480,515,18,blue)
 if(mode==='menu'){
 txt('P  •  FM 94.0',114,47,19,blue);txt('U  •  БОЙЦОВСКИЙ КЛУБ',129,102,16,gold)
 txt('T  •  РАЙОН',190,427,18,blue)
 txt('◆ '+profile.coins+'   ★ '+(profile.awards.toString(2).split('1').length-1),754,427,16,gold)
 txt('V  •  КОСТЮМЫ',762,471,18,blue);txt('F  •  АВТОМАТЫ',190,471,18,blue)
 txt('◆   1 9 9 4   ◆',480,64,29,gold)
 c.save();c.translate(480,0);c.transform(1,0,-.17,1,30,0)
 for(let i=9;i>=0;i-=3){txt('MIDNIGHT',0,157+i,97,i?'#383775':blue);txt('RIOT',0,276+i,146,i?'#932452':pink)}
 c.restore()
 txt('Одна ночь. Один город. Никаких правил.',480,316,21)
 panel(215,340,310,54,pink);txt('▶   СОЛО',370,377,27,gold);panel(550,340,234,54);txt('2   ВДВОЁМ',666,377,24,blue)
 txt(checkpoint()?'C   ПРОДОЛЖИТЬ':'ENTER   /   ИГРАТЬ',480,427,18,blue)
 txt('S   НАСТРОЙКИ',480,471,18);txt('1.3.0',75,515,15);txt('F3   •   STREET LEGENDS',480,515,16,blue);txt('BEST  '+(localStorage.best||0),865,515,16,gold)}
 if(mode==='pick'){
 loadArt(7);loadFighter(1);prepareMoves()
 txt((picking2?'P2':duo?'P1':'')+'  ВЫБЕРИ БОЙЦА',480,54,34)
 for(let i=0;i<heroes.length;i++){let w=960/heroes.length,x=w*(i+.5),col=i===(picking2?id2:id)?gold:'#756f92'
 panel(x-w/2+6,78,w-12,335,col)
 const actor=new Actor(heroes[i],x,307);actor.age=time;sprite(actor,1.14)
 txt(names[heroes[i]],x,346,26,col);txt(['БОКС • СИЛА 5','УШУ • СКОРОСТЬ 5','АКРОБАТИКА','КОНТРАТАКИ','ФАЗОВЫЙ РЫВОК'][i],x,385,16)}
 txt('◀     ENTER  /  КАРТА     ▶',480,462,25,gold)
 txt('WASD  ходьба    J/K  удары    L  прыжок    B  блок    G  бросок    Shift  рывок    Space  супер',480,512,16)}
 if(mode==='settings'){
 txt('H  •  '+levels[profile.difficulty],317,54,20,gold)
 txt('Q  •  '+qualities[profile.quality],644,54,20,blue)
 txt('E    Экспорт',278,518,19);txt('N  Фон  '+profile.ambience,480,518,19,blue);txt('I    Импорт',684,518,19)
 }
 if(mode==='map'||mode==='controls')extraUI();if(mode==='settings'||mode==='pause'){
 panel(210,74,540,415);txt(mode==='pause'?'ПАУЗА':'НАСТРОЙКИ',480,140,38,gold)
 ;(mode==='pause'?['','ENTER   ПРОДОЛЖИТЬ','S   НАСТРОЙКИ','','M   В МЕНЮ']:['−   Музыка   '+volume[0]+'   +','−   Эффекты   '+volume[1]+'   +','CRT '+(crt?String(profile.crt):'ВЫКЛ')+'     |     Контроллер','На весь экран','Назад']).forEach((s,i)=>txt(s,480,206+i*61))}
 if(['lost','won'].includes(mode)){txt(mode==='won'?'РАЙОН ОСВОБОЖДЁН':'GAME OVER',480,246,52,gold);txt(g.score+'   /   ENTER',480,315);if(mode==='won'){
 txt(g.misty&&g.district===5?(profile.lantern?'Мисти повернула ключ. «Сестра, я здесь». Капсула открылась.':'Сигнал стих. Чтобы найти сестру, вернись за ключом на рынок.'):conclusions[g.district],480,460,20)
 if(duo)txt(g.players.map((a,i)=>'P'+(i+1)+'   '+a.points+'   /   '+a.hits+' HIT   /   '+a.rescues+' SOS').join('       '),480,502,18,blue)
 txt('+'+g.reward+' XP    LV '+lvl(h.id)+'    •    КАСКАД ОТКРЫТ',480,365,22,blue);txt((g.rescued?'SOS ✓   ':'')+(g.found?'◆ ✓   ':'')+(g.peak>=6?'6 HITS ✓  ':'')+(g.ticks<3600?'60 s ✓':''),480,405,20,gold)}}
 if(boot>0){
 box(0,0,960,540);boot--
 panel(305,95+boot,350,240,pink);box(320,130+boot,320,115,'#37235a')
 txt('MIDNIGHT',480,190+boot,42,blue);txt('SYSTEM',480,226+boot,31,pink)
 for(let i=0;i<30;i++)box(331+i*10,290+boot,6,36,gold)
 txt('POWER   •   94',480,462,22,blue)
 }
 if(crt)for(let y=0;y<540;y+=3)box(-view.side,y,canvas.width,1,profile.crt===1?'#0003':'#0007')
}
music(()=>mode==='radio'?song:mode==='shop'?21:mode==='arcade'?9+cabinet:mode==='won'?district===5?25:4:mode!=='play'?0:stage.final?[3,24,7,8,15,17][stage.district]:!district&&stage.misty?22:!district&&stage.hero.id===19?23:[1,2,5,20,14,16][stage.district],
 ()=>mode!=='play'?0:!stage.enemies.length?-1:Math.max(...stage.players.map(p=>p.combo),stage.phase===3?8:0),()=>stage.beat)
let last=0
function loop(now:number){if(now-last>100)last=now-17;while(now-last>=1000/60){tick();last+=1000/60}draw();requestAnimationFrame(loop)}
loadArt(6).decode().then(()=>requestAnimationFrame(loop))
if(location.search==='?qa')Object.assign(window,{read:()=>({arc,cabinet,profile,mode,time,stage,id,duo,id2,picking2,sx,sy,sound:soundState(),xp,config,loaded:images.every(a=>a.naturalWidth)})})
function padView(){
 c.save();c.globalAlpha=config.opacity
 const r=config.size
 c.translate(stick()[0],stick()[1]);c.scale(r,r)
 if(config.dpad){
 box(-87,-28,174,56);box(-28,-87,56,174)
 for(let i=0;i<4;i++){txt('▲',0,-51,20,blue);c.rotate(Math.PI/2)}
 }else{circle(0,0,88,'#111531');circle(0,0,82,'#333b5f')}
 circle(sx*55,sy*55,31,blue);circle(sx*55,sy*55,26,'#10152c');c.restore()
 c.save();c.globalAlpha=config.opacity
 for(let [x,y,l,k] of buttons()){
 let col='ABC'.includes(l)?pink:blue
 circle(x,y,44*r,black);circle(x,y,40*r,col);circle(x,y,36*r,held(k)?col:'#1e1c39')
 txt(l,x,y+11,31*r)
 }
 c.restore()
}
function extraUI(){
 panel(65,30,830,480)
 if(mode==='controls'){
 txt('× '+config.sensitivity,783,82,20,blue);txt('КОНТРОЛЛЕР   P'+(1+playerEdit)+'  ⇄',480,83,30,gold)
 txt(config.dpad?'◀    Крестовина    ▶':'◀    Джойстик    ▶',480,134)
 txt('−    Размер   '+Math.round(config.size*100)+'%    +',480,187)
 txt('−    Непрозрачность   '+Math.round(config.opacity*100)+'%    +',480,240)
 for(let i=0;i<6;i++)txt(labels[i]+'   '+titles[config.bind[i]],260+i%3*220,i<3?400:313,22,i===swap?gold:blue)
 txt('R  •  РАСПОЛОЖЕНИЕ',285,481,19,blue);txt('НАЗАД',684,481,19)
 return}
 txt('ГОРОД   /   00:01     •     LV '+lvl(heroes[id]),480,80,28,gold)
 for(let i=0;i<6;i++){
 let x=135+i*138,y=145+Math.sin(i*2)*22
 if(i){c.strokeStyle=i===1?blue:'#514d68';c.lineWidth=4;c.beginPath();c.moveTo(x-138,145+Math.sin((i-1)*2)*22);c.lineTo(x,y);c.stroke()}
 circle(x,y,14,i===district?pink:i<districts()?blue:'#514d68');txt(String(i+1),x,y+6,15)
 }
 for(let i=0;i<6;i++)txt(i>=districts()?"0"+(i+1)+" • ЗАКРЫТО":campaign[i].toUpperCase(),80+160*i,230,13,i===district?gold:'white')
 
 c.drawImage(face(id),111,262,129,129)
 txt(names[heroes[id]]+'    /    '+(xp[heroes[id]]||0)+' XP',268,286,21,blue,'left')
 txt(introLine(id,duo?id2:-1,district),268,325,20,'white','left')
 txt(['Победи Резонанса','Останови Кондуктора','Сорви сет DJ Overdrive',roof?'R • Крыши / найди ◆ за +75 XP':'R • Тайный проход через рынок','Останови IRON DOCK','Заглуши ECHO PRIME'][district],268,368,23,gold,'left')
 txt('Бонусы по 50 XP    /    спаси жителя • найди ◆ • 6 ударов • до 60 с',480,420,17)
 txt('◀     ENTER    /    В БОЙ     ▶',480,474,26,blue)
}

function club(g:Stage){
 if(!downtown(c,g,time,images[24],profile.quality))avenue(c,g.camera,time)
 if(g.wave===0)c.drawImage(images[25],98,279,245,92)
 if(g.wave===2||g.wave===4){
 c.save();c.globalAlpha=.44;for(let i=0;i<13;i++){
 let a=new Actor(1+i%6,50+72*i,351+Math.sin(g.beat*Math.PI/15+i)*9);a.move=i%2?16:10;sprite(a,.6)
 }
 c.restore();circle(480,212,34,'#634586')
 for(let j=0;j<52;j++){let t=g.beat*.039+j*2.35;box(480+26*Math.sin(t)*Math.cos(j),211+26*Math.sin(j),5,5,j%2?blue:'white')}
 }
 c.save();c.globalAlpha=.16+.18*(1-g.beat%30/30)
 for(let i=0;i<5;i++){c.fillStyle=i%2?blue:pink;c.beginPath();c.moveTo(i*235,70);let x=i*235+Math.sin(g.beat/44+i)*243;c.lineTo(x,358);c.lineTo(x+95,358);c.fill()}
 c.restore()
}
function warning(g:Stage){
 if(g.danger){
 const top=g.lane-g.laneRadius,h=g.laneRadius*2
 box(-view.margin,top,960+view.margin*2,h,g.danger<10?'#ff174c99':'#ff175551')
 for(const y of [top,top+h-3]){
 box(0,y,960,3,pink)
 for(let x=-32+g.beat*3%32;x<960;x+=32)box(x,y,16,3,gold)
 }
 txt('БЛОК   Y    /    '+g.danger,480,g.lane+7,20,gold)
 }
}

