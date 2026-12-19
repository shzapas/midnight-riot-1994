from PIL import Image
from pathlib import Path
p=Path('public')
for f in [*(p/f'{i}.png' for i in range(19)),*p.glob('s?-?.png')]:
 a=Image.open(f)
 assert a.size==(1536,2720)
 for y in range(17):
  frames=[a.crop((x*192,y*160,x*192+192,y*160+160)) for x in range(8)]
  assert all(f.getbbox() for f in frames)
  assert len({f.tobytes() for f in frames})>=4,(f,y)
assert len(list(p.glob('s?-?.png')))==8
assert len(list(p.glob('face*.png')))==8
for file in p.glob('*.png'): Image.open(file).verify()
print('27 atlases validated')
