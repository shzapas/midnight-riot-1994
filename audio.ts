import {profile} from './save'
let ctx:AudioContext,noise:AudioBuffer,active=-1,sequence=0
let current:AudioBufferSourceNode, gain:GainNode,filter:BiquadFilterNode
let desired=()=>0,intensity=()=>0
export let volume:number[]=profile.volume
export const soundState=()=>({active,state:ctx?.state,time:ctx?.currentTime})
export function unlock(){
 if(!ctx){
 ctx=new AudioContext()
 noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let a=noise.getChannelData(0)
 for(let i=1;i<a.length;i++)a[i]=Math.random()*2-1
 let src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter()
 src.buffer=noise;src.loop=true;f.frequency.value=880;src.connect(f).connect(g).connect(ctx.destination);g.gain.value=.012;src.start()
 setInterval(()=>{const id=desired(),t=ctx.currentTime
 g.gain.setTargetAtTime(.003*profile.ambience,t,.16)
 const hz=id===2?280:[14,15].includes(id)?380+170*Math.sin(t*.53):[16,17].includes(id)?165:900+Math.sin(t)*240
 f.frequency.setTargetAtTime(hz,t,.16)
 if(profile.ambience&&Math.random()<.06&&[20,21,14,15,16,17].includes(id)){
 const o=ctx.createOscillator(),env=ctx.createGain()
 o.frequency.value=id>=20?1490+Math.random()*800:id<16?96:740
 env.gain.value=.003*profile.ambience
 env.gain.exponentialRampToValueAtTime(.00001,t+(id<16?2:.32))
 o.connect(env).connect(ctx.destination);o.start();o.stop(t+2)
 }},200)
 }
 if(ctx.state!=='running')void ctx.resume()
}
export function tone(hz:number,d=.1,m=1,type:OscillatorType='triangle'){
 if(!ctx||!volume[m])return
 const t=ctx.currentTime,strength=volume[m]*.027
 function envelope(src:AudioScheduledSourceNode,f:number,v:number,length:number){
 let g=ctx.createGain(),eq=ctx.createBiquadFilter()
 eq.type='bandpass';eq.frequency.value=f;eq.Q.value=.7
 g.gain.value=strength*v;g.gain.exponentialRampToValueAtTime(.0001,t+length)
 src.connect(eq).connect(g).connect(ctx.destination);src.start();src.stop(t+length)}
 let hit=ctx.createBufferSource();hit.buffer=noise
 envelope(hit,hz*(4+Math.random()*5),hz===70?.34:2,d*1.6)
 for(let ratio of [1,1.52]){
 let o=ctx.createOscillator();o.type=type;o.frequency.value=hz*ratio*(.92+Math.random()*.16);o.frequency.exponentialRampToValueAtTime(42*ratio,t+d)
 envelope(o,hz,1,d)}
 if(d>.2){
 let voice=ctx.createOscillator();voice.type='sawtooth';voice.frequency.value=125+Math.random()*60;voice.frequency.exponentialRampToValueAtTime(78,t+d)
 envelope(voice,710,.8,d)}
}
export function music(mode:()=>number,combo:()=>number,beat:()=>number){
 let previousBeat=-1

 desired=mode;intensity=combo
 let requested=-1
 setInterval(async()=>{
 if(!ctx||ctx.state!=='running')return
 const rhythm=Math.floor(beat()/15)
 if(rhythm!==previousBeat&&intensity()>=5&&gain){
 const lead=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime
 lead.type='triangle';lead.frequency.value=220*2**([0,7,10,12,15,12,7,3][rhythm%8]/12)
 lead.connect(env).connect(gain);env.gain.value=.18;env.gain.exponentialRampToValueAtTime(.0001,t+.25);lead.start();lead.stop(t+.26)}
 previousBeat=rhythm
 gain?.gain.setTargetAtTime(volume[0]*(intensity()<0?.042:.072),ctx.currentTime,.18)
 filter?.frequency.setTargetAtTime(6000+Math.min(8,intensity())*1300,ctx.currentTime,.22)
 let n=desired()
 if(requested===n)return
 requested=n;let version=++sequence
 try{
 let buffer=await ctx.decodeAudioData(await (await fetch('./music'+n+'.mp3')).arrayBuffer())
 if(version!==sequence)return
 let now=ctx.currentTime
 if(current){gain.gain.setTargetAtTime(0,now,.28);current.stop(now+1.5)}
 current=ctx.createBufferSource();gain=ctx.createGain();filter=ctx.createBiquadFilter()
 current.buffer=buffer;current.loop=true;gain.gain.value=0;current.connect(filter).connect(gain).connect(ctx.destination)
 current.start(0,n===5||n===7?(beat()%120)/60:0);active=n
 }catch(e){if(version===sequence)requested=-1;console.warn(e)}
 },125)
}
