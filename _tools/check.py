from pathlib import Path
from html.parser import HTMLParser
import json,xml.etree.ElementTree as ET,os
os.chdir(Path(__file__).resolve().parent.parent)
class Page(HTMLParser):
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  for key in ('href','src'):
   ref=a.get(key,'').split('#')[0].split('?')[0]
   if ref and ':' not in ref: assert Path(ref).is_file(),(f,ref)
  if tag=='link' and a.get('rel')=='canonical':urls.add(a['href'])
  if tag=='script': self.ld=a.get('type')=='application/ld+json'
 def handle_data(self,data):
  if getattr(self,'ld',False): json.loads(data)
 def handle_endtag(self,tag):
  if tag=='script':self.ld=False
urls=set()
files=list(Path().glob('*.html'))
for f in files:
 s=f.read_text(encoding='utf8')
 if f.name.startswith('guide-'):assert s.count('<fieldset')==3,f
 if f.name!='garden.html':assert s.count('<h1')==1,f
 Page().feed(s)
site={loc.text for loc in ET.parse('sitemap.xml').findall('.//{*}loc')}
assert site=={x for x in urls if not x.endswith('garden.html')},site^urls
data=json.loads(Path('assets/app.js').read_text(encoding='utf8').split('=',1)[1].split(';\n',1)[0])
for row in data['entries']:
 assert Path(row['key']+'.html').exists() and Path(row['img']).exists(),row
assert len(site)==len(data['entries'])+5
print('OK',len(files),'pages',len(site),'sitemap URLs',len(data['entries']),'search entries')
