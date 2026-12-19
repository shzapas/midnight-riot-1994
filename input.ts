import {profile} from './save'
export const actions=['j','l','k','g','b',' ']
export class Pads{
 held=[new Set<string>(),new Set<string>()]
 axes=[[0,0],[0,0]]
 count=0
 poll(duo:boolean,press:(key:string,i:number)=>void){
 const connected=Array.from(navigator.getGamepads?.()||[]).filter(Boolean) as Gamepad[]
 const chosen=duo&&connected.length===1?[null,connected[0]]:connected
 this.count=connected.length
 for(let i=0;i<2;i++){
 const gp=chosen[i],settings=profile.pads[i],next=new Set<string>()
 this.axes[i]=[0,1].map(n=>Math.abs(gp?.axes[n]||0)>.2?Math.min(1,Math.max(-1,gp!.axes[n]*settings.sensitivity)):0)
 if(gp)[0,2,1,5,-1,4,3,-2,-2,-2,-2,-2,-2,-2,-2,-2].forEach((a,b)=>{
 const k=a>=0?actions[settings.bind[a]]:({4:'shift',9:'escape',12:'w',13:'s',14:'a',15:'d'} as Record<number,string>)[b]
 if(k&&gp.buttons[b]?.pressed){next.add(k);if(!this.held[i].has(k))press(k,i)}
 })
 this.held[i]=next
 }
 }
}
