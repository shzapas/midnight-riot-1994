from PIL import Image,ImageDraw,ImageFilter,ImageFont
from math import *
from random import *
seed(94)
ink='#0b0921'
white='#fff4c9'
pink='#ff2874'
cyan='#55ffff'
def poly(c,*a,o=ink):
 d.polygon(list(zip(a[::2],a[1::2])),c,o)
def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
def limb(x,y,u,v,r,c,h):
 a=atan2(v-y,u-x)
 l=hypot(u-x,v-y)
 def draw(col,*points,o=None):
  poly(col,*[z for i,j in zip(points[::2],points[1::2]) for z in (x+i*cos(a)-j*sin(a),y+i*sin(a)+j*cos(a))],o=o)
 draw(c,-r*.6,-r*.6,2,-r,l,-r*.65,l+3,0,l,r*.68,l*.35,r,-2,r*.76,o=ink)
 draw(h,0,-r*.4,3,-r+1,l-2,-r*.48,l*.5,-1,l*.68,0,2,1)
 draw(ink,l-5,2,l-1,0,l-3,3)
for n,color in enumerate([pink,'#ffb537','#15e8e4','#92ea37','#c369ff','#ff6939','#4377ed','#eeeeff','#ff1254']):
 sheet=Image.new('RGBA',(192*8,160*17))
 for m in range(17):
  for f in range(8):
   im=Image.new('RGBA',(96,80));d=ImageDraw.Draw(im)
   t=f/7;s=sin(t*pi);q=sin(f*pi/4);p=min(1,s*1.35)
   skin='#f79766' if n not in (3,5,8) else '#ac5454'
   shade='#763046';dark='#28214d';light='#51487c'
   hair=['#e56325',ink,'#ff377a','#a7ff32',ink,ink,'#6789aa',white,white][n]
   r=[9,7,6,7,6,11,9,8,12][n]
   walk=m in (1,2);kick=m in (5,7) or m==6 and n in (1,2,4,7)
   bend=(12*p if m in (11,14) else 5*s if m in (3,8,9,10) else abs(q)*2)
   x=44;y=42+bend
   lean=3+(8*p if m in (4,6,8,9,11) else -10*p if m==12 or kick else 5 if m==2 else 0)
   if m==13:lean=-18*t;y+=20*t
   X=x+lean;Y=y-18+(12*t if m==13 else 0)
   for i in [1,-1]:
    a=x+i*[16,19,12,17,14,18,14,19,20][n];b=73
    if walk:a=x+i*q*(16 if m==1 else 21);b-=max(0,i*cos(f*pi/4))* (7 if m==1 else 15)
    if m in (3,7):b-=s*(14+i*4)
    if kick and i==1:a+=26*p;b-=47*p
    if m==11:a-=i*7*p
    k=(x+a)/2+5+(5*s if kick else 0);j=(y+b)/2-(8*s if kick or m==3 else 1)
    limb(x+i*3,y,k,j,r*.72,dark,light)
    limb(k,j,a,b,5,dark,color if n in (2,4,6,8) else light)
    poly(dark,a-4,b-4,a+3,b-4,a+5,b-1,a+10,b+1,a+10,b+4,a-5,b+4)
    rect(a-4,b+2,14,1,white);rect(a,b-2,4,2,color)
   def arm(i):
    u=X+i*(r-2);v=Y+3;e=u+i*5;g=v+12;h=u+10;k=v+4+q
    if m==0:
     if n in (1,4,7):h+=8*i;k+=6*i;g-=3
     if n==2:h+=5*i;k-=4*i;g-=4
     if n in (5,8):h+=5*i;k+=12
     if n==6:k-=7
    if walk:h+=i*q*10;k+=10
    if m in (4,6,8,9,15) and (i==(-1 if m==4 else 1) or m>=8):
     h+=(X+40-h)*p;k-=p*(5+i*3+(14 if m==15 else 0));e+=(X+19-e)*p;g-=12*p
    if m in (10,16):h=X+11+i*3;k=Y-7+q-(12 if m==16 else 0);g-=5
    if kick or m in (12,13):h-=20*p;k+=8*p
    limb(u,v,e,g,r*.55,shade,skin)
    limb(e,g,h,k,4,shade,skin)
    poly(color,u-5,v-3,u,v-6,u+5,v-3,u+6,v+4,u-4,v+6,u-6,v)
    rect(u-3,v-3,6,1,white)
    poly(color,h-5,k,h-3,k-5,h+3,k-5,h+5,k,h+2,k+4,h-4,k+4)
    rect(h-2,k-4,5,2,white)
   if n==8:
    poly('#8c1444',X-10,Y-4,x-26,y+25+q*3,x-12,y+20,x-5,y+24,x+6,y-2)
    poly(pink,X-11,Y-4,x-24,y+22,x-15,y+16,X,Y)
   arm(1)
   poly(color,X-r,Y,X,Y-3,X+r,Y,X+r+2,Y+7,x+6,y,x-7,y,X-r-2,Y+6)
   poly(dark,X-3,Y-2,X+3,Y+3,X+6,Y,x+5,y,x-3,y)
   rect(x-7,y-2,14,3,ink);rect(x+1,y-2,4,2,white)
   a=X+2;b=Y-12
   if n in (1,2,4,8):poly(hair,a,b+1,a-12,b-3,a-19,b+5,a-30,b+9+q*4,a-15,b+10,a-6,b+5,a,b+7)
   poly(skin,a-6,b,a+5,b-1,a+6,b+6,a+8,b+8,a+6,b+9,a+5,b+13,a,b+13,a-5,b+9)
   rect(a+2,b+6,4,1,white);rect(a+4,b+6,1,2,ink);rect(a+3,b+10,3,1,shade)
   poly(hair,a-6,b+9,a-9,b+3,a-7,b+3,a-10,b-3,a-5,b-2,a-4,b-(9 if n==3 else 5),a+2,b-3,a+8,b-4,a+6,b,a+9,b,a+3,b+5,a+3,b+2,a-2,b+4,a-3,b+8)
   rect(a-5,b,6,1,white)
   rect(a+1,b+5,5,1,ink)
   if n>=4:rect(a-2,b+8,9,4,dark);rect(a,b+6,6,1,color)
   if n==2:rect(x-6,y-5,11,3,skin)
   if n==1:poly(color,x-6,y-2,x-21,y+6+q*3,x-14,y+7+q*3,x,y)
   if n==8:rect(a-5,b+5,13,2,pink)
   arm(-1)
   sheet.paste(im.resize((192,160),0),(192*f,160*m))
 sheet.save('public/%d.png'%n)
for n,c in enumerate([pink,cyan,'#ff6926']):
 im=Image.new('RGB',(640,270));d=ImageDraw.Draw(im)
 for y in range(270):rect(0,y,640,1,(14+y//6,9+y//12,47+y//3))
 for i in range(170):rect(randrange(640),randrange(130),1,1,'#ab9bce')
 d.ellipse((265,26,366,127),'#ffbd99')
 for y in range(70,130,5):rect(260,y,112,2,'#633279')
 for z in range(3):
  for x in range(0,640,25+10*z):
   y=randrange(55,158)+z*22
   col=['#452965','#241d51',ink][z]
   rect(x+7,y-14,2,20,col);rect(x+7,y-15,2,1,pink)
   rect(x,y,36+z*10,230,col)
   for j in range(y+4,225,6):
    for k in range(x+3,x+31+z*10,6):
     if random()<.48:rect(k,j,3,2,choice(['#684286','#36518c',c,'#ffc980']))
 im.save('public/sky%d.png'%n)
 im=Image.new('RGBA',(640,270));d=ImageDraw.Draw(im)
 for x,w,label,col in [(0,162,['ARCADE','METRO','GARAGE'][n],c),(398,242,['NIGHT   BAR','HOTEL  99','RADIO  FM'][n],cyan if n!=1 else pink)]:
  rect(x,0,w,190,ink)
  for y in range(0,182,5):
   for j in range(x,w+x-10,13):rect(j+y%2*6,y,12,4,choice(['#221935','#1d1833','#281c3b']))
  for j in range(x+9,x+w-26,36):
   for y in (5,47,131):
    rect(j,y,29,39,ink);rect(j+2,y+2,25,34,choice(['#443268','#ab365e','#236086']))
    for k in range(4,34,4):rect(j+2,y+k,25,2,'#251636')
    rect(j+13,y,2,37,ink)
  rect(x,90,w,38,ink)
  for y in [91,124]:rect(x,y,w,2,col)
  d.text((x+w//2,108),label,col,ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26),anchor='mm')
  rect(x,174,w,3,col)
 if n==1:
  for x in range(0,640,48):
   poly(ink,x,64,x+5,64,x+49,100,x+44,100)
   poly(ink,x+44,64,x+49,64,x+5,100,x,100)
  for y in [62,97]:
   rect(156,y,245,6,ink);rect(156,y,245,1,cyan)
  for x in [169,385]:rect(x,100,10,90,ink)
 if n==2:
  for x in [211,362]:
   for i in range(7):
    y=16+i*25
    poly(ink,x,y,x+27,y+25,x+24,y+25,x-3,y)
    poly(ink,x+24,y,x-3,y+25,x,y+25,x+27,y)
    rect(x-3,y,30,3,ink)
    rect(x,y,3,2,pink)
   rect(x+10,1,2,16,ink);rect(x+9,1,4,3,pink)
 for x in [186,374]:
  rect(x,69,4,124,ink);rect(x-9,68,23,4,white)
  for y in range(3):d.line((x,75+y,x-202,23+y),ink)
 rect(0,190,640,80,'#171332')
 for i in range(3500):
  x=randrange(640);y=randrange(191,270)
  rect(x,y,randrange(1,21),1,choice(['#382354','#211c41',ink,('#832552' if x<220 else '#226291')]))
 for x in range(0,640,62):rect(x,235,34,2,'#b3776a')
 for x in range(0,640,32):rect(x,188,31,4,'#61507e')
 im=Image.alpha_composite(im,im.filter(ImageFilter.GaussianBlur(6))) if False else im
 from PIL import ImageChops
 glow=im.convert('RGB').point(lambda a:max(0,a-100)).filter(ImageFilter.GaussianBlur(5))
 out=ImageChops.add(im.convert('RGB'),glow);out.putalpha(im.getchannel('A'));out.save('public/st%d.png'%n)
