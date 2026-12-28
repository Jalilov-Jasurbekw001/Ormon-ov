from lxml import html
from pathlib import Path
import json
p=Path('index.html')
root=html.document_fromstring(p.read_text())
fields=[]
i=max([int(e.get('data-cms')[1:]) for e in root.iter() if (e.get('data-cms') or '').startswith('c') and e.get('data-cms')[1:].isdigit()] or [0])
def group(e):
 for a in [e,*e.iterancestors()]:
  if a.tag=='header':return 'header'
  if a.tag=='footer':return 'footer'
  if 'stats' in a.get('class','').split():return 'stats'
  if a.tag=='section':return a.get('id','other')
  if a.tag=='dialog':return 'interface'
 return 'settings'
def field(e,kind,key,value):
 global i
 if not e.get('data-cms'):
  i+=1;e.set('data-cms',f'c{i}')
 fields.append(dict(id=e.get('data-cms')+'-'+key,selector=e.get('data-cms'),group=group(e),kind=kind,key=key,uz=value.strip()))
for e in root.iter():
 if not isinstance(e.tag,str) or e.tag in ['script','style','svg','i'] or 'data-icon' in e.attrib or e.get('id')=='year' or 'data-lang' in e.attrib:continue
 if e.tag=='meta' and e.get('name')=='description':field(e,'text','content',e.get('content'))
 for k in ['alt','placeholder','aria-label','title']:
  if e.get(k,'').strip():field(e,'text',k,e.get(k))
 if e.tag=='img' and e.get('src'):field(e,'image','src',e.get('src'))
 if e.tag=='link' and e.get('rel')=='icon':field(e,'image','href',e.get('href'))
 if e.tag=='a' and e.get('href','').startswith('https://'):field(e,'url','href',e.get('href'))
 vals=[e.text]+[child.tail for child in e]
 idx=0
 for v in vals:
  if v and v.strip():
   if v.strip() not in ['A+','UZ','RU','+','↗','*','0 / 2000']:
    field(e,'text',f't{idx}',v)
   idx+=1
fields.append(dict(id='hero-background',selector='hero-background',group='home',kind='image',key='background',uz='assets/wildlife.webp'))
p.write_text(html.tostring(root,encoding='unicode',doctype='<!doctype html>',method='html')+'\n')
Path('cms-fields.js').write_text('export const fields = '+json.dumps(fields,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(fields))
