"""Twelve original stereo arrangements. Render locally with numpy and ffmpeg."""
import numpy as np,subprocess,sys
R=32000
rng=np.random.default_rng(1994)
pi=np.pi
for track,(tempo,key,roots,hook) in enumerate([
 (96,38,[0,-5,3,-2,0,7,5,-2],[12,7,10,14,15,12,19,17]),
 (130,41,[0,0,3,-2,5,3,7,-2],[7,10,12,15,12,7,5,3]),
 (138,36,[0,0,-1,0,3,0,-5,-1],[12,13,7,3,7,10,7,0]),
 (146,35,[0,1,0,3,0,6,5,1],[0,0,7,6,3,0,1,7]),
 (116,43,[0,5,9,7,0,-3,5,7],[4,7,12,14,16,19,16,12]),
 (120,38,[0,3,-2,0,7,5,0,-2],[0,7,12,10,19,12,14,15]),
 (108,41,[0,5,7,0,3,7,-2,5],[12,15,17,19,22,17,15,7]),
 (120,36,[0,0,-2,1,7,6,3,-2],[12,13,7,0,12,10,7,3]),
 (144,38,[0,7,5,3,-2,3,7,5],[0,3,5,10,12,15,17,19]),
 (148,43,[0,4,7,5,9,7,4,2],[0,7,11,12,19,16,12,7]),
 (136,40,[0,0,3,7,10,5,0,7],[12,7,10,19,22,24,17,12]),
 (122,37,[0,7,3,5,-2,0,3,-2],[0,3,5,7,10,14,12,7]),
 (134,36,[0,0,-2,-2,3,5,0,1],[0,12,3,7,0,6,5,3]), # Underground
 (102,42,[0,5,-2,3,0,-4,3,7],[19,12,14,10,7,5,0,7]), # Ghost
 (124,35,[0,0,5,3,0,7,1,-2],[12,7,0,3,7,12,10,17]), # Docks
 (142,33,[0,1,0,-2,0,3,6,1],[0,7,0,6,3,0,13,12]), # Iron Dock
 (118,40,[0,3,1,-2,0,3,-4,1],[19,20,19,14,12,13,7,8]), # Echo
 (150,38,[0,-1,0,5,0,3,1,7],[0,1,12,7,13,19,6,10])]):
 if track>=12:
  rng=np.random.default_rng(13494+track)
 if '--street' in sys.argv and track<12:continue
 style=[0,1,2,3,4,2,0,3,1,4,2,1,1,0,1,3,2,3][track]
 bars=8*round(tempo*0.075)
 step=15/tempo
 N=round(R*step*16*bars)
 mix=np.zeros((N,2),np.float32)
 def layer(b,n,d,v,kind,pan=0):
  t=np.arange(int(d*step*R))/R
  f=440*2**((key+n-69)/12)
  p=2*pi*f*t
  env=np.minimum(1,t*180)*np.minimum(1,(t[-1]-t)*38)
  if kind=='pluck':
   x=(np.sin(p+.15*np.sin(29*t))+.62*np.sin(p*2.002)+.36*np.sin(p*3.01)+.2*np.sin(p*5.003))*np.exp(-5*t)
  elif kind=='kick':x=np.sin(295*t+38*(1-np.exp(-43*t)))*np.exp(-13*t)
  elif kind in ('sn','hat'):
   noise=rng.normal(size=len(t))
   x=(np.diff(noise,prepend=0)*.35 if kind=='hat' else noise*.45+.45*np.sin(1130*t))*np.exp(-t*(54 if kind=='hat' else 17))
  elif kind=='lead' and track in (2,5,7,9,12,14,17):
   saw=sum(np.sin(k*p)*np.exp(-k*t*3)/k for k in range(1,8))
   x=np.tanh(saw+.56*np.sin(1.007*p))*(1-np.exp(-66*t))*np.exp(-3.2*t)
  elif kind=='lead' and track in (0,6,8,13,16):
   x=(np.sin(p+.14*np.sin(32*t))+.3*np.sin(2.003*p)+.14*np.sin(3*p))*(1-np.exp(-15*t))*np.exp(-2.2*t)
  elif kind=='pad':
   x=(np.sin(p*.997)+np.sin(p*1.004)+.33*np.sin(2*p))*.48*np.maximum(0,np.sin(pi*t/t[-1]))**.8
  elif kind=='guitar':
   x=np.tanh(4*(np.sin(p+.08*np.sin(39*t))+.66*np.sin(p*1.499)+.3*np.sin(2.01*p)))*np.exp(-t*3)
  elif kind=='bass':x=np.tanh(1.7*np.sin(p)+.52*np.sin(2*p)+.26*np.sin(3*p))*np.exp(-t*2)
  else:x=np.sin(p+2.7*np.sin(2*p)*np.exp(-8*t)+.06*np.sin(32*t))*np.exp(-3.9*t)
  i=round(b*step*R);idx=np.arange(i,i+len(t))%N
  mix[idx]+=((x*env*v)[:,None]*[1-pan,1+pan])
 for bar in range(bars):
  b=bar*16;root=roots[bar%8];section=(bar//8)%4
  for k,o in enumerate([12,16 if style==4 else 15,19,26]):
   layer(b,root+o,19,.082,'pad',(-1)**k*.52)
  if bar%8!=7 and bar//8!=4:
   for j in ([0,4,8,12] if style!=1 else [0,3,7,10,14]):
    if (style or bar>=4) and (track!=6 or j in (0,12)):layer(b+j,0,2,.73,'kick')
   for j in [4,12,15] if bar%4==3 else [4,12]:layer(b+j,0,2,.23 if track in (0,6) else .38,'sn')
   for j in range(2,16,1 if section==3 else 2):layer(b+j,0,.65,.13 if j%4 else .06,'hat',.32)
  for j in [[0,6,10],[0,3,6,9,11,14],[2,6,10,14],[0,2,3,6,8,10,14],[0,4,7,10,12]][style]:
   layer(b+j,root+(12 if j==10 else 0),2 if style else 5,.31,'bass')
   if track==5 and bar%8 in (2,3,6,7):layer(b+j,root+12,1,.09,'guitar',.4)
   if style==3 or style==4 and section>=2:layer(b+j,root+12,3,.16,'guitar',.42*(-1)**bar)
  if track>=12:
   if track==12 and section!=0:
    for j in (0,3,6,10,14):layer(b+j,root+12+(7 if j==6 else 0),2,.15,'guitar',-.42)
   if track in (13,16):
    for j in (0,7,11):
     for delay,amp in ((0,.17),(3,.052),(6,.032)):
      layer(b+j+delay,root+hook[(bar+j)%8]+12,6,amp,'pluck',-.45 if delay else .4)
   if track==14:
    for j in (2,5,8,13):
     layer(b+j,root+7,2,.084,'guitar',.4)
     layer(b+j,0,.7,.073,'sn',-.6)
   if track==15 and bar%4==3:
    for j in (1,2,3,6,7,9,13,14):layer(b+j,0,1,.29,'kick')
   if track==17:
    for j in (1,4,6,11,13,14):layer(b+j,hook[(bar-j)%8]+12,3,.094,'pluck',-.6)
  if track==8:
   for j in [0,3,6,7,10,12,15]:layer(b+j,0,1.3,.25,'kick')
  if track in (6,8):
   for j in [0,3,6,11,13]:
    layer(b+j,hook[(bar+j)%8]+12,8,.139,'pluck',.35)
    layer(b+j+2,hook[(bar+j)%8]+12,6,.053,'pluck',-.45)
  if bar>=16:
   for j in ([1,5,9,13] if section==2 else [2,10]):
    layer(b+j,root+19+(bar%3)*5,3,.064,'lead',.46)
  if bar%8>=2 or section in (1,3):
   for j in range(0,16,2 if section==3 or style==2 else 4):
    note=hook[(j//2+bar+section)%8]+(root if track in (0,5,6,8) else 0)+(24 if style!=3 else 12)
    for lag,gain in [(0,.14),(3,.044),(6,.021)]:layer(b+j+lag,note,4,gain,'lead',-.36 if lag else .19)
 data=(np.tanh(mix*.98)*24900).astype('<i2')
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(R),'-ac','2','-i','-','-b:a','112k',f'public/music{track}.mp3'],input=data.tobytes(),check=True)
