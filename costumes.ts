import {Actor} from './combat'
let actions:HTMLImageElement
const sheets=new Map<number,HTMLImageElement>()
// Each outfit sheet is registered to hand-picked boot and hip anchors.
const left=[
 [0,212,470,650,923,1186,1374],
 [0,215,470,640,910,1175,1374],
 [0,202,468,638,906,1160,1374],
 [0,212,483,638,899,1158,1374],
 [0,218,460,637,910,1147,1374]
]
const feet=[232,471,705,943,1145]
const tops=[0,237,473,710,946]
const roots=[108,354,552,760,1006,1287]
export function costume(c:CanvasRenderingContext2D,a:Actor,skin:number,mirror=false){
 const r=[0,1,2,9,19].indexOf(a.id)
 if(!skin||r<0)return false
 if(!sheets.has(skin)){
 const img=new Image()
 img.src=skin===1?'./city/streetwear.webp':'./city/dynasty.webp'
 sheets.set(skin,img)
 }
 const img=sheets.get(skin)!
 if(!img.naturalWidth)return false
 if(!actions){actions=new Image();actions.src='./city/outfit-actions.webp'}
 const extra=a.move===13&&a.age>6?0:a.move===14&&a.lock>4?1:a.move===16?2:-1
 if(extra>=0&&actions.naturalWidth){
 const n=extra+3*(skin-1),y=[35,202,421,728,900,1111][n],h=[190,416,701,884,1106,1374][n]-y
 const w=actions.width/5,k=(extra===0?.73:.64)*[1.05,1,.95,1,1.04][r]
 c.save();c.translate(a.x,a.y)
 if(mirror){c.globalAlpha=.18;c.scale(1,-.38)}
 c.scale(a.face*k,k)
 c.drawImage(actions,r*w,y,w,h,-w/2,-h-a.z/k,w,h);c.restore()
 return true
 }
 const seq=[[0],[0,1],[1,0],[1,2,2,0],[0,3,3,0],[1,4,4,0],[3,4,3],[2,4,2],[1,3,3],[3,1,4,0],[0],[1,2,1],[5,5,0],[5],[5,2,1,0],[1,3,2,4,3,0],[0]][a.move]||[0]
 const j=seq[a.lock?Math.floor(seq.length*a.age/(a.age+a.lock)):Math.floor(a.age/7)%seq.length]
 const x=left[r][j],w=left[r][j+1]-x
 const y=j===2?[0,222,445,671,925][r]:tops[r],bottom=j===2?[185,417,651,890,1104][r]:feet[r]
 const s=[.73,.71,.67,.68,.77][r]
 c.save();c.translate(a.x,a.y)
 if(mirror){c.globalAlpha=.18;c.scale(1,-.38)}
 c.scale(a.face*s,s)
 c.drawImage(img,x,y,w,bottom-y,x-roots[j],y-bottom-a.z/s,w,bottom-y)
 c.restore()
 return true
}
