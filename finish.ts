import type {Actor,Player} from './combat'
let sheet:HTMLImageElement
export function prepareMoves(){
 if(!sheet){sheet=new Image();sheet.src='./city/finish.webp'}
 return sheet
}
export function accent(c:CanvasRenderingContext2D,a:Actor,mirror:boolean){
 const row=[0,1,2,9,19].indexOf(a.id)
 if(row<0)return false
 const p=a as Player,t=a.age
 let col=-1
 if(a.move===8&&t>=2)col=0
 if(a.move===9&&t<9)col=1
 if(a.move===14&&t>=3&&a.lock>=5)col=2
 if(a.move===10)col=4
 if([4,5,6].includes(a.move)){
 if(p.swing>3)col=3
 else if(p.counter>0&&t<8)col=t<2?4:5
 }
 if(a.move===15&&((p.linked&&t<7)||t>=12&&t<20))col=t<7?4:5
 if(a.move===16)col=6
 if(col<0||!prepareMoves().naturalWidth)return false
 const xs=[0,235,445,626,870,1064,1264,1484]
 const left=col===4?893:xs[col],right=col===3?888:xs[col+1]
 const top=[0,235,455,657,864][row],base=[229,451,653,861,1056][row]
 const y=col===5?top-[0,14,34,22,32][row]:top
 const h=base-y,w=right-left
 const k=[160,154,146,153,162][row]/(base-top)
 c.save();c.translate(a.x,a.y)
 if(mirror){c.globalAlpha=.18;c.scale(1,-.38)}
 c.scale(a.face*k,k)
 c.drawImage(sheet,left,y,w,h,-w*(col===3?.39:.49),-h-a.z/k,w,h)
 c.restore();return true
}
