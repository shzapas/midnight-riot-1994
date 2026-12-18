from pathlib import Path
import base64,json,re
d=Path('dist')
data={p.name:'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in d.glob('*.png')}
js=next(d.glob('assets/*.js')).read_text()
js,count=re.subn(r'(\.src=)([^,]+?\+\x60\.png\x60)',r'\1sprites[\2]',js)
assert count==1
page=re.sub('<script.*?</script>','',(d/'index.html').read_text())
Path('../Riot.html').write_text(page+'<script type="module">const sprites='+json.dumps(data)+';'+js+'</script>')
