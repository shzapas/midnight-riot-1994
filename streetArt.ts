import {Actor} from './combat'

// Source-space root X and boot baseline. Keep the pelvis stable through extension.
const roots=[
 [125,391,648,888,1158,1411, 120,367,620,855,1148,1407, 126,382,623,874,1132,1408, 118,350,582,854,1130,1401],
 [119,381,654,906,1185,1430, 130,376,621,858,1149,1425, 120,379,637,871,1144,1416, 117,358,583,870,1146,1391],
 [126,389,646,885,1156,1417, 121,384,625,851,1146,1410, 120,376,627,875,1145,1402, 112,354,582,856,1153,1401]
]
const feet=[
 [249,249,249,249,249,249,505,505,468,432,489,505,760,760,760,760,760,760,1016,1016,1016,1016,1016,1016],
 [246,246,246,246,246,246,503,499,442,435,504,504,764,764,764,764,764,764,1019,1019,1019,1019,1019,1019],
 [250,250,250,250,250,250,501,502,460,408,492,499,755,755,755,755,755,755,1009,1009,1009,1009,1009,1009]
]
const cuts=[
 [[255,512,768,1024,1280],[255,512,750,1035,1280],[255,506,754,1030,1280],[250,485,765,1008,1242]],
 [[257,510,751,1040,1290],[261,504,739,1040,1280],[252,500,753,1032,1280],[247,474,772,990,1246]],
 [[255,512,768,1024,1280],[255,512,750,1040,1280],[255,505,760,1040,1280],[250,485,775,1006,1263]]
]
export const art=['axel','misty','raze','street'].map(name=>{
 const img=new Image();img.src='./street/'+name+'.png';return img
})
export const index=(a:Actor)=>a.id===0?0:a.id===9?1:2
const walking=[[1,2,3,4,5,0],[0,1,2,3,4,5],[1,2,3,4,5,0]]
const poses=[
 [12,12,17,0,0,17],[12,17,17,16,17,12],[12,0,0,17,17,12]
]
export function pose(a:Actor,wind:number){
 const n=index(a),age=a.age,len=age+a.lock
 const play=(frames:number[])=>frames[Math.min(frames.length-1,Math.floor(age*frames.length/Math.max(1,len)))]
 if(wind)return wind
 switch(a.move){
 case 1:case 2:return walking[n][Math.floor(age/(n===2?6:5))%6]
 case 3:return [6,7,8,8,10,10,11][Math.min(6,Math.floor((38-a.air)*7/38))]
 case 4:case 6:return n===2?play([12,13,14,14,14,15,15]):play([15,15,16,17,12])
 case 5:return n===2?play([18,19,19,19,19,20,20]):play([20,20,21,19,17,12])
 case 7:return play([9,9,9,10,8])
 case 8:return play([14,15,15,18])
 case 9:return play([18,13,14,15,16])
 case 10:return 0
 case 11:return play([18,6,11,7,12])
 case 12:return play([22,22,18,12])
 case 13:return a.lock<=1||age>=9?23:22
 case 14:return play([23,6,7,12])
 case 15:return play(n===1?[18,19,8,9,20,21,11,12]:[13,14,15,16,14,15,15,12])
 case 16:return 12
 default:return poses[n][Math.floor(age/11)%6]
 }
}
export function paint(c:CanvasRenderingContext2D,a:Actor,frame:number,reflection=false){
 const n=index(a),row=Math.floor(frame/6),col=frame%6
 const boundaries=[0,...cuts[n][row],1536],left=boundaries[col],width=boundaries[col+1]-left
 const s=[.73,.69,.79][n]
 c.save()
 c.translate(Math.round(a.x),Math.round(a.y))
 if(reflection){c.globalAlpha=.19;c.scale(1,-.38)}
 c.scale(a.face*s,s)
 c.drawImage(art[n],left,row*256,width,256,left-roots[n][frame],row*256-feet[n][frame]-a.z/s,width,256)
 c.restore()
}
