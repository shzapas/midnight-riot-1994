"""Street Legends: original 8-part arrangements, bar clock and circular delay."""
import numpy as np,subprocess,functools
R=32000
for j,(bpm,key,roots,hook) in enumerate([
(134,38,[0,-2,-4,-2,3,5,0,7],[7,10,12,14,12,19,17,15]),
(96,41,[0,3,-2,5,0,-4,3,-2],[19,15,12,7,10,14,12,7]),
(109,40,[0,5,7,3,0,-2,5,-2],[12,15,19,22,19,15,12,7]),
(86,36,[0,-4,3,-2,0,7,3,5],[14,15,10,7,3,7,12,19]),
(102,42,[0,-4,-2,3,5,3,-2,0],[12,7,10,14,15,14,10,7]),
(126,33,[0,1,-2,0,6,5,1,0],[0,12,7,6,3,1,0,7]),
(148,35,[0,3,5,0,7,5,3,-2],[0,7,12,15,14,7,5,3]),
(98,43,[0,5,9,7,4,5,0,7],[4,7,12,14,16,19,14,12])]):
 rng=np.random.default_rng(1994+j)
 step=15/bpm;bars=16*round(210*bpm/3840);N=round(R*step*16*bars)
 mix=np.zeros((N,2),np.float32)
 @functools.lru_cache(None)
 def sound(kind,n,d):
  t=np.arange(int(d*step*R))/R
  p=2*np.pi*t*440*2**((key+n-69)/12)
  att=.006
  if kind=='kick':x=np.sin(302*t+47*(1-np.exp(-53*t)))*np.exp(-11*t)
  if kind=='snare':x=(rng.normal(size=len(t))*.55+.6*np.sin(t*1120))*np.exp(-12*t)
  if kind=='hat':x=np.diff(rng.normal(size=len(t)),prepend=0)*np.exp(-46*t)
  if kind=='bass':x=np.tanh(2*np.sin(p)+.42*np.sin(2*p)+.33*np.sin(3*p))*np.exp(-2*t)
  if kind=='wash':
   att=.37;x=(np.sin(p*.996)+np.sin(p*1.003)+.45*np.sin(2*p+.5*np.sin(t*4)))*.52
   x*=np.sin(np.pi*t/(t[-1]+.0001))**.45
  if kind=='keys':x=(np.sin(p+.9*np.exp(-4*t)*np.sin(2*p))+.32*np.sin(p*2.01)+.18*np.sin(p*5))*np.exp(-4*t)
  if kind=='drive':x=np.tanh(4*(np.sin(p)+.66*np.sin(p*1.5)+.27*np.sin(3*p)))*np.exp(-2.2*t)
  if kind=='lead':
   att=.035
   x=sum((np.sin(k*p*1.002)+np.sin(k*p*.998+.13*np.sin(28*t)))*np.exp(-k*t*1.35)/k for k in range(1,8))*.5
  return (x*np.minimum(1,t/att)*np.minimum(1,(t[-1]-t)*33)).astype('f')
 def put(kind,start,n,d,gain,pan=0):
  a=sound(kind,n,d)[:,None]*np.array([gain*(1-pan),gain*(1+pan)],dtype='f')
  i=round(start*step*R)%N;m=min(N-i,len(a));mix[i:i+m]+=a[:m]
  if m<len(a):mix[:len(a)-m]+=a[m:]
 for b in range(bars):
  sec=b*8//bars;root=roots[b%8];s=b*16;strong=sec in (2,3,5,6)
  chord=[0,4 if j==7 else 3,7,14 if b%2 else 10]
  for k,o in enumerate(chord):put('wash',s,root+12+o,23,.098,(-1)**k*.6)
  if sec not in (0,4,7) or b%8>=4:
   for q in ([0,3,8,11,14] if j in (2,4,6) else [0,4,8,12]):put('kick',s+q,0,3,.65)
   for q in ([4,12,14,15] if b%8==7 else [4,12]):put('snare',s+q,0,2,.29)
   for q in range(2,16,1 if strong else 2):put('hat',s+q,0,1,.08 if q%2==0 else .04,.35)
  if sec!=4:
   for q in ([0,3,6,10,12,14] if strong else [0,6,10]):put('bass',s+q,root+(12 if q==10 else 0),2 if strong else 5,.31)
  for q in range(0,16,1 if strong and j in (0,5) else 2):
   put('keys',s+q,root+24+chord[(q//2+b)%4],3,.1,(-1)**(q//2)*.5)
  if j in (5,6) and strong:
   for q in [0,2,6,7,10,14]:put('drive',s+q,root+12,2,.18,(-1)**b*.3)
  if sec or b>=4:
   for k,q in enumerate(([0,3,6,10,12] if strong else [0,5,10])):
    n=hook[(k+b*3+sec)%8]+(12 if j not in (5,6) else 24)+(root if b%4!=3 else 0)
    put('keys' if sec in (0,4,7) or j in (2,3) else 'lead',s+q,n,4 if strong else 7,.21)
    if sec==6:put('lead',s+q,n+12,3,.06,-.45)
 for lag,gain in [(3,.16),(6,.08),(.67,.065)]:
  mix+=np.roll(mix[:,::-1],round(step*R*lag),axis=0)*gain
 data=(np.tanh(mix)*25600).astype('<i2')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(R),'-ac','2','-i','-','-b:a','112k',f'public/music{18+j}.mp3'],input=data.tobytes(),check=True)
 print(j+18,round(N/R,1),flush=True)
