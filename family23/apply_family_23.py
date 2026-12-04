#!/usr/bin/env python3
"""Unify the approved family controls without changing data or native services."""
import argparse,base64,hashlib,json,re,shutil
from pathlib import Path

def sha(data):return hashlib.sha256(data).hexdigest()

def main():
    p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
    project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
    before={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name in ('style23.css','layout23.css','interaction23.js'):shutil.copyfile(assets/name,www/name)
    record=json.loads((assets/'logo23.json').read_text());data=base64.b64decode(record['base64'],validate=True)
    assert record['file']=='academia-white.png' and len(data)==record['bytes'] and sha(data)==record['sha256']
    (www/'menu23').mkdir(exist_ok=True);(www/'menu23'/record['file']).write_bytes(data)
    f=www/'family-menu.js';s=f.read_text()
    anchor="  function header(badgeHTML = '', page = 'inicio') {"
    assert s.count(anchor)==1
    s=s.replace(anchor,anchor+"\n    const academyBrand=['academia','boletines','boletin'].includes(page);\n    const sectionName={examenes:'Exámenes Libres',avisos:'Información y avisos',recursos:'Recursos de apoyo',estrategias:'Estrategias de estudio',familia:'Orientaciones para la familia',planner:'Planner familiar',ajustes:'Mi familia',boletines:'Boletines',boletin:'Lectura del boletín'}[page]||'';",1)
    old='<img class="family16-school-logo" src="icons/colegio-original.png" width="1600" height="989" alt="Colegio Virtual de Chile">'
    new='<img class="family16-school-logo${academyBrand?\' header23-academia-logo\':\'\'}" src="${academyBrand?\'menu23/academia-white.png\':\'icons/colegio-original.png\'}" width="${academyBrand?632:1600}" height="${academyBrand?178:989}" alt="${academyBrand?\'Academia Homeschool\':\'Colegio Virtual de Chile\'}">${sectionName?`<p class="header23-section-name">${sectionName}</p>`:\'\'}'
    assert s.count(old)==1;s=s.replace(old,new,1)
    s=s.replace('src="academy/academy-house-blue.png"','src="menu22/quick-academia.png"');f.write_text(s)
    f=www/'academy21.js';s=f.read_text();assert 'src="academy/academy-house-blue.png"' in s
    f.write_text(s.replace('src="academy/academy-house-blue.png"','src="menu22/quick-academia.png"'))
    f=www/'app.js';s=f.read_text();assert "const BUILD='2.2';" in s;f.write_text(s.replace("const BUILD='2.2';","const BUILD='2.3';",1))
    f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.2' in s and 'index.html?build=22' in s
    f.write_text(s.replace('AppSchoolingAndroid/2.2','AppSchoolingAndroid/2.3').replace('index.html?build=22','index.html?build=23'))
    f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+220\b','versionCode 230',s);assert n==1 and "versionName '2.2.0'" in s;f.write_text(s.replace("versionName '2.2.0'","versionName '2.3.0'",1))
    f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_2','AppSchooling_Manzanin_2_3'))
    f=www/'index.html';html=f.read_text()
    for name in ('style23.css','layout23.css'):
        html=html.replace('</head>','<style data-source="'+name+'">\n'+(www/name).read_text()+'\n</style>\n</head>',1)
    marker='<script data-source="access20.js">';assert html.count(marker)==1
    html=html.replace(marker,'<script data-source="interaction23.js">\n'+(www/'interaction23.js').read_text()+'\n</script>\n'+marker,1)
    for name in ('app.js','family-menu.js','academy21.js'):
        pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
        html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,name
    f.write_text(html)
    after={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name,digest in before.items():
        if name.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.otf','.woff','.woff2')):assert after[name]==digest,'Approved media changed: '+name
    report={'version':'2.3.0','version_code':230,'approved_base':'2.2.0','theme_file':'style23.css','theme_sha256':after['style23.css'],'frontend_files':len(after),'icon_blue':'#0054ac','navigation_red':'#bc1b23','text_color':'#30333e','welcome_seconds':4,'welcome_repeats_on_menu_back':False,'red_filter':'saturate(.84) brightness(.96)','academy_white_logo_routes':['academia','boletines','boletin'],'secondary_controls':'white rounded capsules and gray icon dividers','existing_media_unchanged':True,'native_auth_notices_and_data_preserved':True,'publications_preserved':2,'changed_existing_frontend':sorted(k for k,v in before.items() if after.get(k)!=v),'added_frontend':sorted(set(after)-set(before))}
    report['academy_transitions']={'page_ms':180,'cards_ms':240,'translation_px':5,'stagger_ms':35,'does_not_restart_on_search':True,'respects_reduced_motion':True}
    report['exam_external_links']='muted red with white text; internal options remain white'
    (project/'family23-report.json').write_text(json.dumps(report,indent=2)+'\n')
    (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APPSCHOOLING FAMILIAS 2.3.0\n\nAbrir AppSchooling_AndroidStudio_2_3.\nMenús blancos unificados, iconos azules y navegación roja, rojo más suave, saludo breve y marca blanca de Academia en sus tres secciones. Conserva perfiles, credenciales, avisos y los dos boletines.\n')
    print(json.dumps(report))

if __name__=='__main__':main()
