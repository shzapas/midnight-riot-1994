let ctx:AudioContext,beat=0
export let volume=[4,6]
export function unlock(){if(!ctx){ctx=new AudioContext();rain()}ctx.resume()}
export function tone(hz:number,d=.1,m=1,type:OscillatorType='square'){
 if(!ctx||!volume[m])return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.type=type;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(m?35:hz,t+d)
 g.gain.value=.009*volume[m];g.gain.exponentialRampToValueAtTime(.0001,t+d)
 if(!m&&type==="triangle"){let fm=ctx.createOscillator(),gain=ctx.createGain();fm.frequency.value=hz*2;gain.gain.value=hz*.65;fm.connect(gain).connect(o.frequency);fm.start();fm.stop(t+d)}o.connect(g).connect(ctx.destination);o.start();o.stop(t+d)
}
export function music(mode:()=>number,combo:()=>number){
 setInterval(()=>{
 let b=beat++,i=mode(),root=[55,65,49][i]*2**(([0,0,3,5,8,7,3,-2][b>>4&7])/12)
 if(!(b%2))tone(root*(b%8===6?2:1),.23,0,'sawtooth')
 if(b%4===0)tone(b%8?180:76,.16,0,'triangle')
 if(b%4===2||i===2||combo()>4)tone(root*4*2**([0,3,7,10,12,7,15,10][(b*3+(b>>5)+i)&7]/12),.24,0,'triangle')
 },119)
}
function rain(){
 let noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let a=noise.getChannelData(0)
 for(let i=1;i<a.length;i++)a[i]=a[i-1]*.83+(Math.random()-.5)*.24
 let src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=noise;src.loop=true;src.connect(g).connect(ctx.destination);g.gain.value=.025;src.start()
 setInterval(()=>g.gain.value=.005*volume[1],200)
}
