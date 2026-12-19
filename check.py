from PIL import Image
for i in range(19):
 im=Image.open('public/%d.png'%i)
 assert im.size==(1536,2720)
 counts=[]
 for y in range(17):
  frames=[im.crop((x*192,y*160,x*192+192,y*160+160)) for x in range(8)]
  assert all(f.getbbox() for f in frames)
  counts.append(len(set(f.tobytes() for f in frames)))
 print(i,counts)
