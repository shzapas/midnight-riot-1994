"""Five original stereo arrangements. Render locally with numpy and ffmpeg."""
import numpy as np,subprocess
R=32000
rng=np.random.default_rng(1994)
pi=np.pi
for style,(tempo,key,roots,hook) in enumerate([
 (96,38,[0,-5,3,-2,0,7,5,-2],[12,7,10,14,15,12,19,17]),
 (130,41,[0,0,3,-2,5,3,7,-2],[7,10,12,15,12,7,5,3]),
 (138,36,[0,0,-1,0,3,0,-5,-1],[12,13,7,3,7,10,7,0]),
 (146,35,[0,1,0,3,0,6,5,1],[0,0,7,6,3,0,1,7]),
 (116,43,[0,5,9,7,0,-3,5,7],[4,7,12,14,16,19,16,12])]):
 step=15/tempo
 N=round(R*step*512)
 mix=np.zeros((N,2),np.float32)
 def layer(b,n,d,v,kind,pan=0):
  t=np.arange(int(d*step*R))/R
  f=440*2**((key+n-69)/12)
  p=2*pi*f*t
  env=np.minimum(1,t*180)*np.minimum(1,(t[-1]-t)*38)
  if kind=='kick':x=np.sin(295*t+38*(1-np.exp(-43*t)))*np.exp(-13*t)
  elif kind in ('sn','hat'):
   noise=rng.normal(size=len(t))
   x=(np.diff(noise,prepend=0)*.35 if kind=='hat' else noise*.45+.45*np.sin(1130*t))*np.exp(-t*(54 if kind=='hat' else 17))
  elif kind=='pad':
   x=(np.sin(p*.997)+np.sin(p*1.004)+.33*np.sin(2*p))*.48*np.sin(pi*t/t[-1])**.8
  elif kind=='guitar':
   x=np.tanh(4*(np.sin(p+.08*np.sin(39*t))+.66*np.sin(p*1.499)+.3*np.sin(2.01*p)))*np.exp(-t*3)
  elif kind=='bass':x=np.tanh(1.7*np.sin(p)+.52*np.sin(2*p)+.26*np.sin(3*p))*np.exp(-t*2)
  else:x=np.sin(p+2.7*np.sin(2*p)*np.exp(-8*t)+.06*np.sin(32*t))*np.exp(-3.9*t)
  i=round(b*step*R);idx=np.arange(i,i+len(t))%N
  mix[idx]+=((x*env*v)[:,None]*[1-pan,1+pan])
 for bar in range(32):
  b=bar*16;root=roots[bar%8];section=bar//8
  for k,o in enumerate([12,16 if style==4 else 15,19,26]):
   layer(b,root+o,19,.082,'pad',(-1)**k*.52)
  if bar not in (7,23):
   for j in ([0,4,8,12] if style!=1 else [0,3,7,10,14]):
    if style or bar>=4:layer(b+j,0,2,.73,'kick')
   for j in [4,12,15] if bar%4==3 else [4,12]:layer(b+j,0,2,.42,'sn')
   for j in range(2,16,1 if section==3 else 2):layer(b+j,0,.65,.13 if j%4 else .06,'hat',.32)
  for j in [[0,6,10],[0,3,6,9,11,14],[2,6,10,14],[0,2,3,6,8,10,14],[0,4,7,10,12]][style]:
   layer(b+j,root+(12 if j==10 else 0),2 if style else 5,.31,'bass')
   if style==3 or style==4 and section>=2:layer(b+j,root+12,3,.16,'guitar',.42*(-1)**bar)
  if bar%8>=2 or section in (1,3):
   for j in range(0,16,2 if section==3 or style==2 else 4):
    note=hook[(j//2+bar+section)%8]+(24 if style!=3 else 12)
    for lag,gain in [(0,.14),(3,.044),(6,.021)]:layer(b+j+lag,note,4,gain,'lead',-.36 if lag else .19)
 data=(np.tanh(mix*1.2)*30000).astype('<i2')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(R),'-ac','2','-i','-','-b:a','112k',f'public/music{style}.mp3'],input=data.tobytes(),check=True)
