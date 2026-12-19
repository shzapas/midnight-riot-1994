from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageFont
from random import choice,randint,seed
seed(120)
black='#0c0920';cyan='#48eeff';rose='#ff2078';gold='#ffc451';wine='#512045'
def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
def sign(x,y,t,k,c):d.text((x,y),t,c,ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',k),anchor='mm',stroke_width=1,stroke_fill=black)
def start(c):
 global im,d
 im=Image.new('RGB',(480,270),c);d=ImageDraw.Draw(im)
def finish(n,k):
 bg=im.crop((0,106,480,184)).transpose(Image.Transpose.FLIP_TOP_BOTTOM).resize((480,86))
 rect(0,184,480,86,black)
 for y in range(86):
  dx=randint(-3,3);im.paste(bg.crop((0,y,480,y+1)).point(lambda a:int(a*(.45-.003*y))),(dx,y+184))
 for x in range(-400,960,53):d.line((240+(x-240)*.28,184,x,270),black)
 for y in [185,192,201,216,239,265]:rect(0,y,480,2,black)
 for j in range(380):rect(randint(0,479),randint(185,269),randint(2,19),1,choice([black,wine,'#47325a']))
 halo=im.point(lambda a:max(0,a-120)).filter(ImageFilter.GaussianBlur(4))
 ImageChops.add(im,halo).save(f'public/{n}{k}.png')
def speakers(x,y):
 rect(x,y,45,75,black)
 for cy,r in [(y+18,13),(y+51,19)]:
  for i,c in [(r,'#544172'),(r-2,black),(r-4,'#352346'),(r//3,rose)]:d.ellipse((x+22-i,cy-i,x+22+i,cy+i),c)
for k in range(5):
 start('#21103f')
 for x in range(0,480,24):
  rect(x,0,3,184,black)
  for y in range(0,180,13):rect(x+3,y,19,2,'#412263')
 if k==0:
  for x in [9,104,293,385]:
   rect(x,65,84,114,black)
   for y in range(71,163,10):rect(x+4,y,75,6,'#253574')
   rect(x+2,168,80,2,rose)
  for x in [182,241]:
   rect(x,80,57,102,black);rect(x+3,84,50,95,'#64164d');rect(x+4,86,4,91,rose)
  for x in [125,350]:
   rect(x,135,4,48,gold);d.ellipse((x-2,131,x+6,139),gold)
 elif k==1:
  for y in range(51,134,25):
   rect(0,y+22,480,4,cyan)
   for x in range(4,479,9):
    c=choice([gold,rose,cyan]);rect(x,y+9,6,13,c);rect(x+2,y+5,2,6,c);rect(x+1,y+13,5,5,black)
  rect(0,134,480,48,black);rect(0,135,480,3,rose)
  for x in range(0,480,50):
   rect(x,145,45,32,'#54204d');rect(x+16,147,4,33,cyan);rect(x+6,145,25,5,rose)
 elif k==3:
  for x in range(0,480,75):
   rect(x,63,72,115,black)
   for y in range(68,166,19):
    rect(x+4,y,64,16,'#272344')
    for j in range(12):rect(x+7+j*5,y+5,3,5,choice([cyan,rose,black]))
   d.arc((x,131,x+89,179),0,180,gold,2)
 else:
  for x in range(65,412,7):
   for j in range(randint(4,26)):rect(x,160-j*4,5,3,cyan if j<12 else rose)
  rect(100,155,280,26,black);rect(100,156,280,2,cyan)
  for x in [8,54,377,423]:speakers(x,105)
  if k==4:
   for x in [65,370]:speakers(x,40)
   sign(240,147,'94.0 FM',27,gold)
 for y in [36,47,181]:rect(0,y,480,2,rose)
 for x in range(0,480,21):d.line((x,36,x+21,47),cyan)
 label=['AFTER HOURS','VIP  •  BAR','DANCE FLOOR','BACKSTAGE','OVERDRIVE'][k]
 rect(114,53,252,31,black);sign(240,69,label,24,rose if k%2 else cyan)
 finish('club',k)
def roof(x,y,r):
 for i in range(5):
  w=r-i*5
  d.polygon([(x-w,y-7*i-12),(x-w+12,y-7*i-5),(x,y-7*i-16),(x+w-12,y-7*i-5),(x+w,y-7*i-12),(x+w-6,y-7*i),(x-w+6,y-7*i)],choice(['#133439','#17424a','#204958']),black)
  d.line((x-w+4,y-7*i-6,x-w+11,y-7*i-2,x,y-7*i-11,x+w-11,y-7*i-2,x+w-4,y-7*i-6),'#52a19c')
def lantern(x,y):
 rect(x,y-22,1,25,black);d.ellipse((x-8,y,x+8,y+22),'#c52027',black)
 d.ellipse((x-5,y+1,x+5,y+21),'#ff4d1f')
 d.ellipse((x-3,y+3,x+3,y+18),'#ffa232')
 rect(x-5,y,11,2,gold);rect(x-4,y+20,10,2,gold);rect(x,y+22,2,8,rose)
for k in range(6):
 start('#28192e')
 for y in range(150):rect(0,y,480,1,(39+y//2,20+y//6,51+y//4))
 d.ellipse((215,29,290,104),'#f8c188')
 for x in range(0,480,17):
  y=randint(74,135);rect(x,y,16,100,black)
  for j in range(y+4,165,7):rect(x+5,j,4,2,choice([gold,wine,'#2e3135']))
 if k==3:
  for x in [45,420,121,375]:
   for i in range(3):
    y=180-41*i;rect(x-20,y-25,40,29,wine);roof(x,y-26,47-i*5)
  for x in range(0,550,87):roof(x,192,60)
 else:
  for x in ([50,422] if k in (1,5) else [30,143,337,450]):
   rect(x-51,68,102,116,'#561c2b')
   for j in range(x-48,x+49,16):
    rect(j,76,13,98,black)
    for y in range(80,165,8):rect(j+2,y,9,6,choice(['#f3783c','#ab4233','#632335']))
   roof(x,78,72)
   for j in [x-36,x+36]:lantern(j,82)
  if k in (2,4,5):
   rect(140,106,200,78,black)
   for x in [147,181,292,327]:
    rect(x,107,9,79,'#8e2625');rect(x+2,107,2,76,'#ec5333')
   roof(240,110,138)
   sign(240,125,['','','TIGER SCHOOL','','JADE PHANTOM','SILK ROAD'][k],12,gold)
   if k==4:
    for x in [217,263]:lantern(x,135)
  if k in (0,1,5):
   for x in ([0,120,240,360] if k==0 else [0,360]):
    rect(x,134,115,48,black)
    for j in range(10):rect(x+j*12,113,12,24,'#ae2537' if j%2 else '#ff9161')
    for j in range(25):
     a=randint(x+4,x+110);y=randint(157,171);d.ellipse((a-4,y-4,a+4,y+4),choice([gold,'#fe4624','#58a467']),black)
    rect(x,172,118,8,'#a63829');sign(x+57,124,choice(['NOODLES','RICE','TEA HOUSE']),13,white if False else '#ffedcd')
  for x in range(16,480,45):lantern(x,44+int(21*(1-((x-240)/240)**2)))
 finish('jade',k)
