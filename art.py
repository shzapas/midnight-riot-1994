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
for n,color in enumerate([pink,'#ffb537','#15e8e4','#92ea37','#c369ff','#ff6939','#4377ed','#eeeeff','#ff1254','#bf75ff','#fadc53','#4cfdec','#fe8245','#5797eb','#e844ac','#54f6c6','#eda32e','#de41ff','#43ffb6']):
 suits=[Image.new('RGBA',(192*8,160*17)) for _ in range(2)] if n in (0,1,2,9) else []
 sheet=Image.new('RGBA',(192*8,160*17))
 for m in range(17):
  for f in range(8):
   im=Image.new('RGBA',(96,80));d=ImageDraw.Draw(im)
   t=f/7;s=sin(t*pi);q=sin(f*pi/4);p=min(1,s*1.35)
   if m in (4,5,6,7,8,9,15):p=[0,-.12,.33,1,.96,.65,.25,0][f]
   skin='#f79766' if n not in (3,5,8) else '#ac5454'
   shade='#763046';dark='#28214d';light='#51487c'
   hair=['#e56325',ink,'#ff377a','#a7ff32',ink,ink,'#6789aa',white,white,"#ede6ff",ink,ink,"#aaebff",ink,pink,cyan,ink,white,ink][n]
   r=[9,7,6,7,6,11,9,8,12,6,8,7,11,9,6,7,12,10,8][n]
   walk=m in (1,2);kick=m in (5,7) or m==6 and n in (1,2,4,7)
   bend=(12*p if m in (11,14) else 5*s if m in (3,8,9,10) else abs(q)*2)
   x=44;y=42+bend
   lean=3+(8*p if m in (4,6,8,9,11) else -10*p if m==12 or kick else 5 if m==2 else 0)
   if n==9:
    y+=5+2*q;lean+=4
    if m in (6,15,7):kick=True;lean-=17*s;y-=11*s
   if m in (4,5,6,8,9,15):
    x+=[0,-3,-1,4,5,4,2,0][f]
    y+=[0,3,2,-1,-1,0,1,0][f]
   if m==16:y+=3*q;lean+=2*q
   if m==8:lean+=4*p
   if m==9:lean-=14*p
   if m==3:lean-=6*s;y+=4*sin(3*pi*t)
   if m==13:lean=-21*t;y+=26*t
   if m==14:lean-=15*(1-t);y+=19*(1-t)
   if n==0:y-=2
   if n==2:y+=2
   if n==1 and m==0:y+=q;lean-=4

   X=x+lean;Y=y-18+(22*t if m==13 else 0)
   for i in [1,-1]:
    a=x+i*[16,19,12,17,14,18,14,19,20,20,14,17,18,16,19,21,14,20,22][n];b=73
    if walk:a=x+i*q*(16 if m==1 else 21);b-=max(0,i*cos(f*pi/4))* (7 if m==1 else 15)
    if m in (3,7):b-=s*(14+i*4)
    if kick and i==1:a=min(84,a+25*p);b-=47*p
    if n in (9,18) and m in (6,7,15) and i<0:a-=16*s;b-=24*s
    if m==13:a+=t*16;b-=t*(6+5*i)
    if m==3:a+=s*7*i
    if m==11:a-=i*7*p
    k=(x+a)/2+5+(5*s if kick else 0);j=(y+b)/2-(8*s if kick or m==3 else 1)
    limb(x+i*3,y,k,j,r*.72,dark,light)
    limb(k,j,a,b,4 if n in (2,9) else 5,dark,light)
    limb(k,j,a,b,2,color if n in (2,6,9,10) else dark,light)
    rect(k-3,j,6,2,color);rect(k-2,j-1,4,1,white)
    rect(a-3,b-6,7,2,ink);rect(a-2,b-6,5,1,color)
    poly(dark,a-4,b-4,a+3,b-4,a+5,b-1,a+10,b+1,a+10,b+4,a-5,b+4)
    d.line((a-3,b-3,a+2,b-2),white)
    rect(a+3,b-1,2,2,ink)
    rect(a-4,b+2,14,1,white);rect(a,b-2,4,2,color)
   def arm(i):
    u=X+i*(r-2);v=Y+3;e=u+i*5;g=v+12;h=u+10;k=v+4+q
    if m==0:
     if n in (1,4,7):h+=8*i;k+=6*i;g-=3
     if n==2:h+=5*i;k-=4*i;g-=4
     if n in (5,8):h+=5*i;k+=12
     if n==6:k-=7
     if n in (9,18):h+=i*13;k-=i*10;g-=6*i
     if n==12:h-=5;k+=9;g+=3
    if n==9 and m==15:h-=i*18*s;k-=i*19*s
    if walk:h+=i*q*10;k+=10
    if m in (4,6,8,9,15) and (i==(-1 if m==4 else 1) or m>=8):
     h+=(min(89,X+34)-h)*p;k-=p*(5+i*3+(14 if m==15 else 0));e+=(X+19-e)*p;g-=12*p
    if m==9:h-=27*p;k-=12*p
    if m==8:h-=7*p;k+=7*p
    if m==13:h-=14*t;k-=3*t
    if m in (10,16):h=X+11+i*3;k=Y-7+q-(12 if m==16 else 0);g-=5
    if m==16:h+=i*(10+q*4);k+=6+4*i
    if kick or m in (12,13):h-=20*p;k+=8*p
    k=max(6,min(73,k));h=max(6,min(89,h))
    limb(u,v,e,g,r*.55,shade,skin)
    limb(e,g,h,k,4,shade if n<9 else dark,skin if n<9 else color)
    rect(e-2,g-2,4,1,white)
    rect(e-2,g+1,4,2,shade)
    poly(color,u-5,v-3,u,v-6,u+5,v-3,u+6,v+4,u-4,v+6,u-6,v)
    rect(u-3,v-3,6,1,white)
    poly(shade,u-4,v,u+2,v+3,u+5,v,u+4,v+5,u-3,v+4,o=None)
    d.line((u-5,v-2,u-5,v+2),cyan)
    d.line((u-2,v-1,u+1,v+1),white)
    poly(color,h-5,k,h-3,k-5,h+3,k-5,h+5,k,h+2,k+4,h-4,k+4)
    rect(h-2,k-4,5,2,white);rect(h-2,k+2,5,1,shade)
    d.line((h+1,k-2,h+4,k-1),dark)
    rect(h-4,k-2,1,4,white)
   if n==8:
    poly('#8c1444',X-10,Y-4,x-26,y+25+q*3,x-12,y+20,x-5,y+24,x+6,y-2)
    poly(pink,X-11,Y-4,x-24,y+22,x-15,y+16,X,Y)
   if n in (9,12,18):
    for i in [-1,1]:
     poly('#573689' if n==9 else '#553037',X-6,Y+1,x-10,y,x-26+i*9,y+8+q*6,x-11,y+5,x-8,y+12,x+6,y-2)
     d.line((x-25+i*9,y+8+q*6,x-6,y-1),color)
   arm(1)
   poly(color,X-r,Y,X,Y-3,X+r,Y,X+r+2,Y+7,x+6,y,x-7,y,X-r-2,Y+6)
   poly(dark,X-3,Y-2,X+3,Y+3,X+6,Y,x+5,y,x-3,y)
   rect(x-7,y-2,14,3,ink);rect(x+1,y-2,4,2,white)
   poly(light,X-r,Y+1,X-3,Y-2,x+1,y-6,X-6,Y+6,X-5,Y+9,o=None)
   d.line((X+1,Y+1,x+2,y-3),white)
   for j in range(3):rect(x-6+j*3,y-2,2,2,shade)
   if n==0:
    poly('#df2446',X-10,Y-4,X-6,Y-6,X-1,Y+6,x-5,y-3)
    rect(X-5,Y+5,4,1,white)
   if n==9:poly('#523377',X-7,Y,X+6,Y-4,X+7,Y+4,x-2,y-3)
   if n in (0,1,2,9):
    poly('#171635',X-4,Y+2,X+1,Y+4,X+7,Y+1,x+6,y-3,x-3,y-3)
    poly(light,X-3,Y+4,X+1,Y+6,X+5,Y+3,X+4,Y+8,X-3,Y+9,o=None)
    d.line((X-3,Y+3,X+1,Y+6,X+6,Y+2),color)
    d.line((X+6,Y+5,x+6,y-5),white)
    for j in [0,1]:rect(x-1,y-9+j*3,5,1,light)
   a=X+2;b=Y-12
   if n in (1,2,4,8):poly(hair,a,b+1,a-12,b-3,a-19,b+5,a-30,b+9+q*4,a-15,b+10,a-6,b+5,a,b+7)
   poly(skin,a-6,b,a+5,b-1,a+6,b+6,a+8,b+8,a+6,b+9,a+5,b+13,a,b+13,a-5,b+9)
   rect(a+2,b+6,4,1,white);rect(a+4,b+6,1,2,ink);rect(a+3,b+10,3,1,shade)
   poly(hair,a-6,b+9,a-9,b+3,a-7,b+3,a-10,b-3,a-5,b-2,a-4,b-(9 if n==3 else 5),a+2,b-3,a+8,b-4,a+6,b,a+9,b,a+3,b+5,a+3,b+2,a-2,b+4,a-3,b+8)
   rect(a-5,b,6,1,white)
   d.line((a-7,b-2,a-4,b+2,a-1,b),cyan if n in (1,9) else white)
   if n==0:
    poly('#b7322d',a-8,b+3,a-10,b-6,a-5,b-3,a-4,b+1,o=None)
    d.line((a-8,b-4,a-3,b-1,a+4,b-3),white)
   if n==2:
    poly(hair,a-6,b-4,a-17,b-8+q*2,a-31,b+3+q*5,a-17,b+1+q*2,a-8,b+4)
    rect(a-12,b-3,3,6,cyan)
   d.line((a+1,b+7,a+4,b+8),white)
   rect(a+4,b+9,2,1,shade)
   rect(a+1,b+5,5,1,ink)
   poly(shade,a-5,b+6,a-1,b+7,a,b+11,a+4,b+12,a,b+12,a-4,b+9,o=None)
   rect(a-3,b+6,2,3,skin);rect(a-2,b+9,1,2,white)
   if m==12:rect(a+1,b+6,5,1,ink)
   if m in (5,15):rect(a+3,b+10,3,2,ink)
   if n==9:
    poly(hair,a-6,b-4,a+4,b-4,a+8,b-1,a-2,b+6,a-4,b+15,a-10,b+10,a-9,b+1)
    poly('#9370ca',a-7,b,a-5,b+13,a-10,b+10,a-10,b+2,o=None)
    d.ellipse((a-14,b-5,a-6,b+3),hair,ink)
    rect(a-9,b+2,7,2,color);rect(a-2,b+7,2,4,cyan)
   if n in (10,11,12):
    poly(dark,a-8,b+4,a-7,b-4,a+4,b-5,a+8,b+1,a+12,b+3,a-1,b+4)
    rect(a-7,b,13,2,color);rect(a-1,b-3,3,4,white)
    if n==12:rect(a-4,b+5,11,3,ink)
   if 4<=n<=8 or n>=10:rect(a-2,b+8,9,4,dark);rect(a,b+6,6,1,color)
   if n==2:rect(x-6,y-5,11,3,skin)
   if n==1:poly(color,x-6,y-2,x-21,y+6+q*3,x-14,y+7+q*3,x,y)
   if n==8:rect(a-5,b+5,13,2,pink)
   if n in (13,16):
    poly(ink,X-9,Y-4,X+7,Y-2,x+7,y-1,x-7,y-1);rect(X+1,Y,2,9,white);rect(a-2,b+5,9,3,ink)
   if n in (14,15):
    poly(color,a-3,b,a-18,b-3,a-11,b+9+q*4,a-5,b+8);rect(a-5,b+1,11,2,white)
   if n==17:
    poly(dark,a-8,b+4,a-6,b-4,a+4,b-4,a+8,b+4,a+7,b+12,a-4,b+11)
    rect(a-4,b+4,12,3,cyan);rect(a-8,b+1,5,9,color);rect(a-7,b+2,3,6,white)
    for z in range(5):rect(X+z-2,Y+7-abs(z-2),1,3,cyan)
   if n==18:
    poly('#136253',X-10,Y-3,X+7,Y-2,x+9,y+8,x-14,y+3)
    d.line((X+6,Y-3,x-7,y+3),gold if False else white,2)
    poly(ink,a-15,b+4,a,b-10,a+16,b+3)
    rect(a-14,b+3,28,2,color);rect(a-4,b+5,10,2,white)
    poly(color,a-9,b+3,a-19,b+6+4*q,a-26,b+15+5*q,a-19,b+11,a-7,b+8)
   base=im
   for mode,atlas in enumerate(suits):
    im=base.copy();d=ImageDraw.Draw(im)
    if mode==0:
     poly('#344579',X-r-4,Y-5,X-4,Y-6,x+1,y-2,x-3,y+10,x-14,y+6,X-r-3,Y+9)
     d.line((X-6,Y-3,x-1,y+1),cyan,2)
     poly(dark,a-9,b+3,a-10,b-3,a-6,b-6,a+3,b-6,a+7,b,a+14,b+3)
     rect(a-7,b,13,2,color);rect(a,b-4,2,4,white)
     rect(x-12,y+2,7,2,white)
    else:
     poly('#941f45',X-10,Y-6,x-13,y+1,x-28,y+14+q*7,x-16,y+11,x-7,y+16,x+5,y+1)
     for j in range(4):rect(x-9,y-j*4,15,2,'#fdb44d')
     poly('#fb9738',a-8,b+6,a-12,b-6,a-5,b-2,a,b-7,a+4,b-3,a+12,b-6,a+6,b+3)
     rect(a-5,b,11,2,white);rect(a-1,b-4,3,6,pink)
     poly('#bc2654',a-5,b+8,a+7,b+8,a+5,b+14,X-11,Y+5)
    arm(-1)
    atlas.paste(im.resize((192,160),0),(192*f,160*m))
   im=base;d=ImageDraw.Draw(im)
   arm(-1)
   sheet.paste(im.resize((192,160),0),(192*f,160*m))
 sheet.save('public/%d.png'%n)
 for mode,atlas in enumerate(suits):atlas.save(f'public/s{n}-{mode+1}.png')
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
# Close-ups for the radio interludes
for i,(c,h) in enumerate([(pink,'#fd772c'),('#ffb537','#26204a'),(cyan,pink),('#c58aff','#ebe7ff')]):
 im=Image.new('RGB',(84,84),'#241837');d=ImageDraw.Draw(im)
 for j in range(0,84,5):d.line((0,j,84,j-24),'#593875')
 poly(c,0,84,2,70,26,58,54,59,80,74,83,84)
 poly('#a34c5b',24,64,32,41,54,52,48,76,45,82)
 poly('#f4a16f',21,19,59,15,63,34,61,40,67,48,61,50,59,59,52,66,34,58,20,42)
 poly('#b55559',24,28,44,32,37,48,49,61,33,56,22,44,o=None)
 poly('#ffcf8e',45,43,54,40,55,45,60,48,48,49,o=None)
 poly(white,39,36,54,37,50,41,42,40)
 rect(47,37,4,4,ink);rect(48,37,1,1,white)
 poly(ink,36,30,53,35,54,37,41,34)
 d.line((50,54,59,53),ink,2);rect(52,56,5,1,white)
 poly(h,20,51,10,37,13,36,4,16,19,19,13,5,35,10,42,2,48,7,69,2,65,13,77,12,64,28,58,35,56,21,34,37,35,28,27,42,22,36)
 poly('#533560',11,25,26,31,20,44,16,36,o=None)
 d.line((21,16,35,19,57,11),white,2)
 if i in (1,2):poly(h,17,13,4,4,0,43,10,30,5,60,23,30)
 if i==3:
  d.ellipse((3,4,31,32),h,ink)
  poly(h,13,23,37,6,66,13,37,32,30,59,21,69,14,43)
  poly('#9475c3',14,34,24,52,32,40,21,66,13,47,o=None)
  rect(13,20,17,4,c)
 if i==0:
  poly("#874148",34,50,45,57,58,58,52,66,34,58,o=None);d.line((45,28,40,44),white)
 if i==1:
  poly(ink,35,34,62,34,59,43,41,43);d.line((41,36,55,36),cyan,2);rect(21,27,17,3,c)
 if i>=2:
  d.line((49,54,59,53),pink,2);d.line((34,34,44,37),ink,2);rect(44,45,7,1,c)
 if i==2:poly(h,14,20,45,11,54,16,29,25,32,55,17,40)
 rect(29,43,3,10,c)
 poly(c,1,55,28,61,47,83,29,77,19,72,8,75)
 d.line((7,58,28,64,43,81),white,2)
 im.save('public/p%d.png'%i)
 base=im
 for suit in [1,2]:
  im=base.copy();d=ImageDraw.Draw(im)
  if suit==1:
   poly('#344579',7,28,10,9,37,2,57,9,64,23,82,28,42,27)
   rect(13,19,44,4,c);rect(38,10,6,9,white)
   poly('#344579',0,48,29,60,45,84,0,84)
  else:
   poly('#ed9a2c',14,30,4,5,30,16,43,2,55,14,76,6,57,28)
   rect(32,21,24,3,white);rect(41,13,6,9,pink)
   poly('#b42240',11,58,33,45,62,47,56,64,28,68)
   d.line((18,58,54,54),'#ffc454',3)
  im.save(f'public/face{i}-{suit}.png')
def sign(x,y,label,size,col):
 d.text((x,y),label,col,ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size),anchor='mm')
for n in range(3):
 im=Image.open('public/st%d.png'%n);d=ImageDraw.Draw(im)
 for x,w in [(0,155),(405,235)]:
  for a in range(x,x+w-32,32):
   rect(a,127,31,9,pink if a%64==x%64 else '#812952')
   rect(a,136,30,2,white)
   rect(a,140,30,32,'#321d49')
   poly('#4f3968',a,141,a+19,141,a,164,o=None)
   for j in range(2):
    for k in range(5):rect(a+2+k*5,154+j*10-randint(1,4),3,6,choice([cyan,pink,'#ed9068','#9c6498']))
    rect(a,159+j*10,30,2,ink)
   rect(a,141,2,33,ink)
  for a in range(x+4,x+w-26,32):
   for j in range(28):
    rect(a+randint(-14,14),194+randint(0,75),randint(2,18),1,choice([pink+'54',cyan+'52',white+'4a']))
 for x in [173,377]:
  rect(x,139,3,51,ink);rect(x-9,137,19,3,ink)
  for y in range(146,184,6):rect(x-5,y,13,2,ink)
 im.save('public/st%d.png'%n)
im=Image.new('RGB',(480,270),ink);d=ImageDraw.Draw(im)
for y in range(0,170,7):
 for x in range(0,480,14):rect(x+y%2*6,y,13,6,choice(['#201c3a','#181934','#282443']))
for x in range(0,480,60):
 rect(x,0,9,180,'#131227');rect(x+1,0,2,160,'#392c50')
 for y in range(4,163,9):rect(x+4,y,2,2,'#645074')
 rect(x+18,66,30,79,'#53294c');sign(x+33,87,'94',16,'#f77f54')
 rect(x+15,38,38,3,cyan)
for y in [150,159,165]:rect(0,y,480,3,'#635a81')
for y in range(171,270):
 rect(0,y,480,1,(27+(y-170)//3,21+(y-170)//4,48+(y-170)//3))
 if y in [174,182,193,210,234,265]:rect(0,y,480,2,ink)
for x in range(-400,920,52):d.line((240+(x-240)*.24,171,x,270),ink)
for x in range(0,480,9):rect(x,175,7,3,'#ffd072')
for j in range(1200):
 x=randrange(480);y=randrange(184,270);rect(x,y,randrange(1,13),1,choice(['#404364','#443460','#211f3c']))
im.save('public/platform.png')
im=Image.new('RGBA',(250,104));d=ImageDraw.Draw(im)
d.rounded_rectangle((1,1,247,99),10,'#666689',ink,3)
for y,col in [(6,'#a49ebe'),(14,'#323052'),(61,'#eb4840'),(66,'#ffb363'),(76,'#423854'),(89,ink)]:rect(4,y,240,5,col)
for x in range(10,230,39):
 if x in (49,166):rect(x-2,14,37,74,ink);rect(x,16,33,68,'#45405c');rect(x+16,16,1,70,ink)
 rect(x,19,33,37,ink);rect(x+2,21,29,32,'#ffb57d')
 for j in [8,20]:
  a=x+j;d.ellipse((a-4,31,a+4,41),ink);poly(ink,a-6,54,a-4,42,a+4,40,a+8,54)
 rect(x+14,21,2,34,ink)
im.save('public/train.png')
im=Image.new('RGBA',(128,48));d=ImageDraw.Draw(im)
poly('#402353',1,34,6,22,25,19,44,4,80,4,98,19,124,23,126,37,1,37)
poly('#3394bd',29,19,46,6,77,6,93,19);rect(60,6,4,15,ink)
rect(7,24,115,3,pink);rect(108,24,16,4,white);rect(3,25,8,4,pink)
for x in [24,98]:
 d.ellipse((x-10,25,x+10,45),ink);d.ellipse((x-6,29,x+6,41),'#76749a');rect(x-2,33,5,4,ink)
im.save('public/car.png')
for n in range(3):
 im=Image.open('public/st%d.png'%n);d=ImageDraw.Draw(im)
 for x in [9,449]:
  for y in [35,74]:
   for i in range(2):
    d.line((x,y-32+i,x+84,y+7+i),ink,2)
   for i in range(18):rect(x+i*5,y-30+int(i*2.15),6,1,'#886488')
   for i in range(24):rect(x+5*i,y-6,2,16,ink)
   rect(x,y-6,120,2,ink);rect(x,y+9,120,4,ink);rect(x,y+10,120,1,'#9b6681')
 for x in [162,384]:
  rect(x-9,43,23,85,ink);rect(x-6,45,17,81,'#7d244b')
  rect(x-5,47,15,77,ink)
  for j,l in enumerate(['OPEN','LIVE','TAPE'][n]):sign(x+2,57+j*19,l,16,cyan if x>200 else pink)
 for x in [30,110,429,542]:
  rect(x,142,24,44,ink);rect(x+2,144,20,19,'#234482')
  d.line((x+3,156,x+17,145),cyan,2)
  rect(x+2,164,20,2,pink);rect(x+18,160,1,7,white)
 for x in [6,246,550]:
  for j in range(13):d.line((x+j*5,201,x+j*5+17,211),ink,3)
 for i in range(200):
  x=choice([156,381])+randint(-17,17);y=randint(194,269)
  rect(x,y,randint(2,11),1,choice([pink,cyan])+'65')
 im.save('public/st%d.png'%n)
