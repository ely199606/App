#!/usr/bin/env python3
"""Restore every paragraph and illustration from the two original Word bulletins."""
from pathlib import Path,PurePosixPath
import argparse,base64,hashlib,html,json,re,zipfile,io,xml.etree.ElementTree as E
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
NS={'w':W,'a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','v':'urn:schemas-microsoft-com:vml'}
def q(n):return '{'+W+'}'+n
def norm(s):return re.sub(r'\s+',' ',html.unescape(s)).strip()
def plain(markup):return norm(re.sub('<[^>]+>',' ',markup))
def main():
 a=argparse.ArgumentParser();a.add_argument('--project',type=Path,required=True);a.add_argument('--assets',type=Path,required=True);args=a.parse_args();www=args.project/'app/src/main/assets/www';assets=args.assets/'bulletins';data=json.loads((www/'academy/boletines.json').read_text());proof=[]
 for article in data:
  key=article['id'];raw=base64.b64decode((assets/(key+'.docx.b64')).read_text(),validate=True)
  source=zipfile.ZipFile(io.BytesIO(raw));rels={r.attrib['Id']:r.attrib for r in E.fromstring(source.read('word/_rels/document.xml.rels'))};images={};used=set()
  for n in source.namelist():
   if n.startswith('word/media/'):
    filename=f'original-{key}-{len(images)+1}.png';body=source.read(n);assert body.startswith(b'\x89PNG\r\n\x1a\n');(www/'academy/images'/filename).write_bytes(body);images[n]='images/'+filename
  def inline(node):
   tag=node.tag.rsplit('}',1)[-1]
   if node.tag==q('t'):return html.escape(node.text or '')
   if node.tag==q('tab'):return ' '
   if node.tag in (q('br'),q('cr')):return '<br>'
   if tag in ('blip','imagedata'):
    rid=node.attrib.get('{'+NS['r']+'}embed') or node.attrib.get('{'+NS['r']+'}id');target=rels.get(rid,{}).get('Target','');path='word/'+str(PurePosixPath(target));src=images.get(path)
    if src:used.add(src);return '<img src="'+src+'" alt="Ilustración del boletín original">'
    return ''
   if node.tag in (q('rPr'),q('pPr'),q('instrText')):return ''
   value=''.join(inline(child) for child in node)
   if node.tag==q('r'):
    if node.find('w:rPr/w:b',NS) is not None:value='<strong>'+value+'</strong>'
    if node.find('w:rPr/w:i',NS) is not None:value='<em>'+value+'</em>'
   if node.tag==q('hyperlink'):
    href=rels.get(node.attrib.get('{'+NS['r']+'}id'),{}).get('Target','')
    assert href=='https://www.youtube.com/watch?v='+article['video'],'Unexpected original hyperlink'
    value='<a href="'+html.escape(href,quote=True)+'">'+value+'</a>'
   return value
  doc=E.fromstring(source.read('word/document.xml'));paragraphs=doc.findall('.//w:body/w:p',NS);assert not doc.findall('.//w:tbl',NS),'Review table conversion before adding a different document'
  # Original headings, indexed in source order; no rewriting or summarizing.
  heads={'26':[6,10,18,22,38,45,50,57],'14':[6,8,17,21,35,61]}[key];sections=[['Presentación','']];original_text=[]
  for i,p in enumerate(paragraphs):
   text=''.join(t.text or '' for t in p.findall('.//w:t',NS));markup=inline(p);original_text.append(text)
   if i in heads:sections.append([text.strip(),'']);continue
   if not text.strip() and '<img ' not in markup:continue
   sections[-1][1]+='<p>'+markup+'</p>'
  # Preserve distinct header/footer artwork as well as the in-body illustration.
  seen={hashlib.sha256(source.read(n)).hexdigest() for n,src in images.items() if src in used}
  for n,src in images.items():
   digest=hashlib.sha256(source.read(n)).hexdigest()
   if src not in used and digest not in seen:sections[-1][1]+='<figure><img src="'+src+'" alt="Identidad gráfica del boletín original"></figure>';seen.add(digest)
  expected=norm(' '.join(original_text));rendered=norm(' '.join((heading+' '+plain(body)) if j else plain(body) for j,(heading,body) in enumerate(sections)))
  # Formatting tags must never create spaces inside a Word run's word.
  rendered=norm(' '.join((heading+' '+html.unescape(re.sub('<[^>]+>','',re.sub(r'</p>|</figure>|<br>',' ',body)))) if j else html.unescape(re.sub('<[^>]+>','',re.sub(r'</p>|</figure>|<br>',' ',body))) for j,(heading,body) in enumerate(sections)))
  assert rendered==expected,'Original text not fully preserved: '+key
  article.update(sections=sections,num='0'+key,year=None,time=str(max(1,round(len(expected.split())/190)))+' min de lectura',source_complete=True)
  proof.append({'id':key,'source_sha256':hashlib.sha256(raw).hexdigest(),'paragraphs':len(paragraphs),'text_characters':len(expected),'words':len(expected.split()),'sections':len(sections),'source_text_sha256':hashlib.sha256(expected.encode()).hexdigest(),'all_original_text_preserved':True,'original_images':len(images),'original_hyperlinks_preserved':True})
 (www/'academy/boletines.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 p=www/'academy21.js';s=p.read_text();s,n=re.subn(r'const ARTICLES = \[[\s\S]*?\];',lambda m:'const ARTICLES = '+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';',s,count=1);assert n==1
 s=s.replace("'PROGRESS','BR'","'PROGRESS','BR','A'")
 s=s.replace("||(element.tagName==='IMG'&&attr.name==='src');","||(element.tagName==='IMG'&&attr.name==='src')||(element.tagName==='A'&&attr.name==='href');")
 old="    if(!/^images\\/photo-\\d+\\.jpg$/.test(src)){element.remove();continue;}";new="    if(!/^images\\/(?:photo-\\d+\\.jpg|original-(?:14|26)-\\d+\\.png)$/.test(src)){element.remove();continue;}";assert old in s;s=s.replace(old,new)
 marker="   if(element.tagName==='INPUT'";assert marker in s
 s=s.replace(marker,"   if(element.tagName==='A'){const href=element.getAttribute('href')||'';if(!ARTICLES.some(a=>href==='https://www.youtube.com/watch?v='+a.video)){element.replaceWith(...element.childNodes);continue;}element.setAttribute('rel','noopener noreferrer');}\n"+marker,1)
 s=s.replace(" const imagePath = name => 'academy/'+name;"," const imagePath = name => 'academy/'+name;\n const yearLabel = value => value===null?'Sin fecha indicada':String(value);\n const yearKey = value => value===null?'undated':String(value);")
 s=s.replace("String(a.year)===year","yearKey(a.year)===year").replace("${esc(a.year)}","${esc(yearLabel(a.year))}").replace("${esc(article.year)}","${esc(yearLabel(article.year))}")
 s=s.replace('value="${y}" ${String(y)===year?\'selected\':\'\'}>${y}', 'value="${yearKey(y)}" ${yearKey(y)===year?\'selected\':\'\'}>${yearLabel(y)}')
 p.write_text(s)
 report={'version':'2.6.0','source':'Original Word bulletins from the school Drive','publications':proof,'summaries_replaced':True,'publication_dates_not_invented':True}
 (www/'academy/full-source-proof.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');(args.project/'bulletins26-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(report,ensure_ascii=False))
if __name__=='__main__':main()
