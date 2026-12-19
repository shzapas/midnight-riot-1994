from pathlib import Path
import base64,json,re
d=Path('dist')
data={p.name:'data:'+('audio/mpeg' if p.suffix=='.mp3' else 'image/png')+';base64,'+base64.b64encode(p.read_bytes()).decode() for p in d.iterdir() if p.suffix in ('.png','.mp3')}
js=next(d.glob('assets/*.js')).read_text()
page=re.sub('<script.*?</script>','',(d/'index.html').read_text())
loader="""
const load=window.fetch
window.fetch=(url,options)=>load(data[String(url).split('/').pop()]||url,options)
const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(value){src.set.call(this,data[value]||value)}})
"""
Path('../Riot11.html').write_text(page+'<script type="module">const data='+json.dumps(data)+';'+loader+';'+js+'</script>')
