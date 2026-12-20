import {profile} from './save'
// ffmpeg ebur128 integrated LUFS in track order. Match at -16 LUFS before user gain.
const loudness=[-16.7, -14.5, -15.7, -13.2, -14.6, -15.5, -15.6, -13.8, -13.2, -14.3, -14.7, -15.0, -14.6, -15.4, -15.1, -13.5, -14.9, -12.9, -12.4, -13.2, -12.6, -13.8, -12.8, -12.4, -11.7, -13.0]
let bus:DynamicsCompressorNode
let ctx:AudioContext,noise:AudioBuffer,active=-1,sequence=0
let current:AudioBufferSourceNode, gain:GainNode,filter:BiquadFilterNode
let desired=()=>0,intensity=()=>0
export let volume:number[]=profile.volume
export const soundState=()=>({active,state:ctx?.state,time:ctx?.currentTime})
export function unlock(){
 if(!ctx){
 ctx=new AudioContext()
 bus=ctx.createDynamicsCompressor()
 bus.threshold.value=-5;bus.knee.value=4;bus.ratio.value=12;bus.attack.value=.003;bus.release.value=.19
 bus.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let a=noise.getChannelData(0)
 for(let i=1;i<a.length;i++)a[i]=Math.random()*2-1
 let src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter()
 src.buffer=noise;src.loop=true;f.frequency.value=880;src.connect(f).connect(g).connect(bus);g.gain.value=.012;src.start()
 setInterval(()=>{const id=desired(),t=ctx.currentTime
 g.gain.setTargetAtTime(.003*profile.ambience,t,.16)
 const hz=id===2?280:[14,15].includes(id)?380+170*Math.sin(t*.53):[16,17].includes(id)?165:900+Math.sin(t)*240
 f.frequency.setTargetAtTime(hz,t,.16)
 if(profile.ambience&&Math.random()<.06&&[20,21,14,15,16,17].includes(id)){
 const o=ctx.createOscillator(),env=ctx.createGain()
 o.frequency.value=id>=20?1490+Math.random()*800:id<16?96:740
 env.gain.value=.003*profile.ambience
 env.gain.exponentialRampToValueAtTime(.00001,t+(id<16?2:.32))
 o.connect(env).connect(bus);o.start();o.stop(t+2)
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
 src.connect(eq).connect(g).connect(bus);src.start();src.stop(t+length)}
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
 let requested=-1,download:AbortController|undefined
 setInterval(async()=>{
 if(!ctx||ctx.state!=='running')return
 const rhythm=Math.floor(beat()/15)
 if(rhythm!==previousBeat&&intensity()>=5&&gain){
 const lead=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime
 lead.type='triangle';lead.frequency.value=220*2**([0,7,10,12,15,12,7,3][rhythm%8]/12)
 lead.connect(env).connect(gain);env.gain.value=.18;env.gain.exponentialRampToValueAtTime(.0001,t+.25);lead.start();lead.stop(t+.26)}
 previousBeat=rhythm
 gain?.gain.setTargetAtTime(volume[0]*10**((-16-(loudness[active]??-16))/20)*(intensity()<0?.043:.079),ctx.currentTime,.18)
 filter?.frequency.setTargetAtTime(6000+Math.min(8,intensity())*1300,ctx.currentTime,.22)
 let n=desired()
 if(requested===n)return
 requested=n;let version=++sequence
 try{
 download?.abort();download=new AbortController()
 const file=await fetch('./music'+n+'.mp3',{signal:download.signal})
 if(!file.ok)throw Error('Missing track '+n)
 const bytes=await file.arrayBuffer()
 if(version!==sequence)return
 let buffer=await ctx.decodeAudioData(bytes)
 // Smooth the loop edges over 5ms without shortening the beat grid.
 for(let channel=0;channel<buffer.numberOfChannels;channel++){
 const pcm=buffer.getChannelData(channel),ramp=Math.round(buffer.sampleRate*.005)
 for(let i=0;i<ramp;i++){
 const w=.5-.5*Math.cos(Math.PI*i/ramp)
 pcm[i]*=w;pcm[pcm.length-1-i]*=w
 }
 }
 if(version!==sequence)return
 let now=ctx.currentTime
 if(current){gain.gain.setTargetAtTime(0,now,.28);current.stop(now+1.5)}
 current=ctx.createBufferSource();gain=ctx.createGain();filter=ctx.createBiquadFilter()
 current.buffer=buffer;current.loop=true;gain.gain.value=0;current.connect(filter).connect(gain).connect(bus)
 current.start(0,n===5||n===7?(beat()%120)/60:0);active=n
 }catch(e){if(version===sequence){requested=-1;console.warn(e)}}
 },125)
}
