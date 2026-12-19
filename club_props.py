"""Original 2x nearest-neighbour pixel props for the five club rooms."""
from PIL import Image,ImageDraw
sheet=Image.new('RGBA',(320,48))
ink='#120d24'
for i in range(5):
 im=Image.new('RGBA',(64,48))
 d=ImageDraw.Draw(im)
 def rect(x,y,r,b,c):d.rectangle((x,y,r,b),fill=c)
 def line(pts,c):d.line(pts,fill=c)
 def oval(x,y,r,b,c):d.ellipse((x,y,r,b),fill=c)
 oval(2,40,61,46,'#090720ac')
 if i in (0,3):
  for x in (11,46):
   rect(x,37,x+5,43,ink);rect(x+1,41,x+4,42,'#797095')
  rect(6,11,56,39,ink);rect(7,12,55,37,'#635776')
  rect(8,13,54,36,'#342b55')
  for y in (13,19,36):
   rect(8,y,54,y+1,'#9686ad');rect(8,y,54,y,'#bfc4da')
  for x in (9,46):
   rect(x,17,x+6,23,ink);rect(x+1,18,x+5,21,'#8e849f');rect(x+2,18,x+3,19,'white')
  for x in range(10,52,5):line((x,33,x+3,29),'#f18d32')
  if i==0:
   for x in (12,37):
    rect(x,6,x+12,11,ink);rect(x+1,7,x+11,10,'#ed315f');rect(x+2,7,x+10,8,'#ffc397')
  else:
   rect(14,3,48,13,ink)
   for x in range(17,46,4):
    rect(x,6,x+1,10,'#625781');rect(x,6+x%3,x+1,7+x%3,'#40ffd6')
 elif i==1:
  rect(7,22,55,42,ink)
  for x in range(9,53,6):
   rect(x,24,x+4,39,'#63243c');rect(x,25,x,38,'#b85550')
  for y in (26,39):rect(8,y,54,y,'#eb944b')
  rect(3,18,59,24,ink);rect(4,19,58,22,'#bb446a');rect(4,20,58,20,'#ffc99c')
  for x,y,col in [(11,4,'#179789'),(19,8,'#dc623a'),(40,2,'#674ab4'),(47,6,'#108da7')]:
   rect(x+1,y,x+4,18,ink);rect(x,y+5,x+5,18,ink);rect(x+1,y+6,x+4,17,col)
   rect(x+2,y+2,x+3,y+8,col);rect(x+1,12,x+4,14,'#ffd595');rect(x+1,y+6,x+1,y+8,'white')
  line((27,13,29,18,33,18,35,13,27,13),'#8fdefd');rect(29,15,33,16,'#ff4972')
 else:
  for x in (6,34):
   rect(x,7,x+23,42,ink);rect(x+1,8,x+22,40,'#594e79');rect(x+2,9,x+21,39,'#201936')
   for r,y in [(4,15),(9,29)]:
    for dr,col in [(0,ink),(1,'#de3467' if i==2 else '#4adbe8'),(2,'#53395d'),(3,ink)]:
     a=r-dr;oval(x+11-a,y-a,x+11+a,y+a,col)
    oval(x+9,y-2,x+13,y+2,'#665071');rect(x+10,y-1,x+11,y-1,'#ccc0ec')
   rect(x+2,8,x+21,8,'#bea6d8')
  if i==4:
   rect(4,3,59,10,ink)
   for x in range(7,57,3):rect(x,8-(x%5),x+1,8,'#fc386b' if x%2 else '#5eeef4')
 sheet.paste(im,(64*i,0))
sheet.save('public/club-props.png')
