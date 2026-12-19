import {profile} from './save'
export const actions=['j','l','k','g','b',' ']
export class Pads{
 held=[new Set<string>(),new Set<string>()]
 axes=[[0,0],[0,0]]
 count=0
 private wasDuo=false
 private slots=[-1,-1]
 private previous=new Map<number,Set<string>>()
 poll(duo:boolean,press:(key:string,i:number)=>void){
 const devices=new Map<number,Gamepad>()
 Array.from(navigator.getGamepads?.()||[]).forEach((pad,i)=>{
 if(pad&&pad.connected!==false)devices.set(pad.index??i,pad)
 })
 this.count=devices.size
 // Keep the surviving controller on its original fighter during hot-plug.
 if(!duo)this.slots=Array.from(devices.keys()).slice(0,2)
 else {
 this.slots=[0,1].map(i=>devices.has(this.slots[i])?this.slots[i]:-1)
 if(devices.size===1&&!this.wasDuo)this.slots=[-1,...devices.keys()]
 for(const index of devices.keys()){
 if(this.slots.includes(index))continue
 const open=devices.size===1?1:this.slots.indexOf(-1)
 if(open>=0)this.slots[open]=index
 }
 }
 this.wasDuo=duo
 const current=new Map<number,Set<string>>()
 for(let i=0;i<2;i++){
 const index=this.slots[i],gp=devices.get(index),settings=profile.pads[i],next=new Set<string>()
 this.axes[i]=[0,1].map(n=>Math.abs(gp?.axes[n]||0)>.2?Math.min(1,Math.max(-1,gp!.axes[n]*settings.sensitivity)):0)
 if(gp)[0,2,1,5,-1,4,3,-2,-2,-2,-2,-2,-2,-2,-2,-2].forEach((a,b)=>{
 const k=a>=0?actions[settings.bind[a]]:({4:'shift',9:'escape',12:'w',13:'s',14:'a',15:'d'} as Record<number,string>)[b]
 if(k&&gp.buttons[b]?.pressed){next.add(k);if(!this.previous.get(index)?.has(k))press(k,i)}
 })
 this.held[i]=next
 if(gp)current.set(index,next)
 }
 this.previous=current
 }
}
