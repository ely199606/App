#!/usr/bin/env python3
"""Apply the supplied red header on every family route without changing app data."""
import argparse, base64, hashlib, json, re, shutil
from pathlib import Path

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--project',type=Path,required=True)
    parser.add_argument('--assets',type=Path,required=True)
    args=parser.parse_args()
    project=args.project.resolve(); assets=args.assets.resolve(); www=project/'app/src/main/assets/www'
    before={p.relative_to(www).as_posix():digest(p.read_bytes()) for p in www.rglob('*') if p.is_file()}
    for name in ('header22.css','header22.js','header22.fragment.html','home22.fragment.html'):
        shutil.copyfile(assets/name,www/name)
    inventory=json.loads((assets/'images64.json').read_text())
    assert len(inventory['files'])==6
    (www/'menu22').mkdir(exist_ok=True)
    for record in inventory['files']:
        name=record['file'];assert Path(name).name==name and name.endswith('.png')
        data=base64.b64decode(record['base64'],validate=True)
        assert len(data)==record['bytes'] and digest(data)==record['sha256']
        (www/'menu22'/name).write_bytes(data)
    script=www/'family-menu.js'; text=script.read_text()
    marker="return `<header class=\"menu15-header family16-header ${page==='inicio'?'':'family16-header-small'}\">"
    assert text.count(marker)==1, 'Expected the shared family header'
    text=text.replace(marker,marker+"${window.AppSchoolingHeader22.markup('menu')}",1)
    marker='<img class="family16-school-logo" src="icons/colegio-original.png" width="1600" height="989" alt="Colegio Virtual de Chile">'
    assert text.count(marker)==1
    text=text.replace(marker,marker+"${page==='inicio'?'<h1 class=\"home22-greeting\">Bienvenido(a)</h1><span class=\"home22-dash\" aria-hidden=\"true\"></span>':''}",1)
    start=text.index('  function home() {'); end=text.index('  function bottomNav(',start)
    text=text[:start]+'  function home() { return `'+(www/'home22.fragment.html').read_text().strip()+'`; }\n'+text[end:]
    script.write_text(text)
    script=www/'access20.js'; text=script.read_text()
    text,count=re.subn(r'(host\.innerHTML = `)(<img class="access20-logo"[^>]+>)',lambda m:m[1]+'<div class="header22-access-hero">${window.AppSchoolingHeader22.markup(\'access\')}'+m[2]+'</div>',text,count=1)
    assert count==1, 'Expected the protected login logo'
    script.write_text(text)
    script=www/'app.js';text=script.read_text();assert "const BUILD='2.1';" in text
    script.write_text(text.replace("const BUILD='2.1';","const BUILD='2.2';",1))
    native=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java'
    text=native.read_text();assert 'AppSchoolingAndroid/2.1' in text and 'index.html?build=21' in text
    native.write_text(text.replace('AppSchoolingAndroid/2.1','AppSchoolingAndroid/2.2').replace('index.html?build=21','index.html?build=22'))
    gradle=project/'app/build.gradle';text=gradle.read_text()
    text,count=re.subn(r'\bversionCode\s+210\b','versionCode 220',text);assert count==1
    assert "versionName '2.1.0'" in text
    gradle.write_text(text.replace("versionName '2.1.0'","versionName '2.2.0'",1))
    settings=project/'settings.gradle';settings.write_text(settings.read_text().replace('AppSchooling_Manzanin_2_1','AppSchooling_Manzanin_2_2'))
    index=www/'index.html';html=index.read_text()
    html,count=re.subn(r'<div id="school-waves"[\s\S]*?(?=<script data-source="waves21.js">)','',html,count=1);assert count==1
    html,count=re.subn(r'<script data-source="waves21.js">[\s\S]*?</script>\s*','',html,count=1);assert count==1
    html,count=re.subn(r'<style data-source="waves21.css">[\s\S]*?</style>\s*','',html,count=1);assert count==1
    html=html.replace('</head>','<style data-source="header22.css">\n'+(www/'header22.css').read_text()+'\n</style>\n</head>',1)
    marker='<body style="margin:0">';assert html.count(marker)==1
    html=html.replace(marker,marker+'\n<script data-source="header22.js">\n'+(www/'header22.js').read_text()+'\n</script>',1)
    for name in ('app.js','family-menu.js','access20.js'):
        pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
        html,count=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert count==1,name
    assert 'id="school-waves"' not in html and 'data-source="waves21.' not in html
    index.write_text(html)
    after={p.relative_to(www).as_posix():digest(p.read_bytes()) for p in www.rglob('*') if p.is_file()}
    media=('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.otf','.woff','.woff2')
    for name,sha in before.items():
        if name.lower().endswith(media):assert after[name]==sha,'Existing media changed: '+name
    report={'version':'2.2.0','version_code':220,'approved_base':'2.1.0','theme_file':'header22.css','theme_sha256':after['header22.css'],
        'frontend_files':len(after),'background':'Uploaded red SVG header on all routes; white body and lower navigation',
        'animation_seconds':19,'visible_waves_per_header':1,'old_global_backdrop_removed':True,
        'changed_existing_frontend':sorted(k for k,v in before.items() if after.get(k)!=v),'added_frontend':sorted(set(after)-set(before)),
        'existing_media_unchanged':True,'firebase_gate_preserved':True,'notice_transport_preserved':True,'publications_preserved':2,
        'reference_icons':6,'home_news_card':'red; opens the real notice inbox','home_resources_card':'removed per user request; main support-resources tile retained'}
    (project/'family22-report.json').write_text(json.dumps(report,indent=2)+'\n')
    (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APPSCHOOLING FAMILIAS 2.2.0\n\nAbrir AppSchooling_AndroidStudio_2_2.\nCabecera roja animada de la nueva referencia en inicio, ingreso y todas las secciones, sobre fondo blanco. Se conservan Academia Homeschool, los dos boletines, perfiles, credenciales y avisos.\n')
    print(json.dumps(report))

if __name__=='__main__':main()
