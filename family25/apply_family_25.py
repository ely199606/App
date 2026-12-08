#!/usr/bin/env python3
"""Refine the school-news curve, study callouts and bulletin-cover entry."""
import argparse,hashlib,json,re,shutil
from pathlib import Path

def sha(data):return hashlib.sha256(data).hexdigest()

def main():
    p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
    project=a.project.resolve();www=project/'app/src/main/assets/www'
    before={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name in ('transitions25.css','interaction25.js'):shutil.copyfile(a.assets/name,www/name)
    f=www/'family-menu.js';s=f.read_text();old='fill="#9b0000" opacity=".86"';assert s.count(old)==1
    f.write_text(s.replace(old,'class="home25-news-green" fill="#1f7a43" opacity="1"',1))
    f=www/'family-resources.js';s=f.read_text()
    old='''${item.example?`<p class="family16-example"><b>Por ejemplo:</b> ${escape(item.example)}</p>`:''}'''
    assert s.count(old)==1;s=s.replace(old,'',1)
    replacements={
      'Las estrategias incluyen pasos concretos y ejemplos para acompañar al/la estudiante.':'Las estrategias incluyen pasos concretos para acompañar al/la estudiante.',
      'Pasos y ejemplos según la necesidad de aprendizaje.':'Pasos concretos según la necesidad de aprendizaje.'
    }
    for old,new in replacements.items():assert s.count(old)==1,old;s=s.replace(old,new,1)
    f.write_text(s)
    f=www/'app.js';s=f.read_text();assert "const BUILD='2.4';" in s;f.write_text(s.replace("const BUILD='2.4';","const BUILD='2.5';",1))
    f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.4' in s and 'index.html?build=24' in s
    f.write_text(s.replace('AppSchoolingAndroid/2.4','AppSchoolingAndroid/2.5').replace('index.html?build=24','index.html?build=25'))
    f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+240\b','versionCode 250',s);assert n==1 and "versionName '2.4.0'" in s;f.write_text(s.replace("versionName '2.4.0'","versionName '2.5.0'",1))
    f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_4','AppSchooling_Manzanin_2_5'))
    f=www/'index.html';html=f.read_text()
    html,n=re.subn(r'<script data-source="interaction24.js">[\s\S]*?</script>\s*','',html,count=1);assert n==1
    html=html.replace('</head>','<style data-source="transitions25.css">\n'+(www/'transitions25.css').read_text()+'\n</style>\n</head>',1)
    marker='<script data-source="access20.js">';assert html.count(marker)==1
    html=html.replace(marker,'<script data-source="interaction25.js">\n'+(www/'interaction25.js').read_text()+'\n</script>\n'+marker,1)
    for name in ('app.js','family-menu.js','family-resources.js'):
        pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
        html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,name
    f.write_text(html)
    after={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name,digest in before.items():
        if name.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.otf','.woff','.woff2')):assert after[name]==digest,'Approved media changed: '+name
    assert after['academy21.js']==before['academy21.js'] and after['academy/boletines.json']==before['academy/boletines.json'],'Bulletin content must remain intact'
    report={'version':'2.5.0','version_code':250,'approved_base':'2.4.0','theme_file':'family-menu.js','theme_sha256':after['family-menu.js'],'frontend_files':len(after),'school_news_curve':{'fill':'#1f7a43','opacity':1,'geometry_preserved':True},'school_news_text_area':'original red gradient and white lettering','example_scope':'Only dedicated Por ejemplo callouts in study strategies, as clarified by the user','strategy_steps_preserved':True,'bulletins_unchanged':True,'existing_media_unchanged':True,'native_auth_notices_and_data_preserved':True,'changed_existing_frontend':sorted(k for k,v in before.items() if after.get(k)!=v),'added_frontend':sorted(set(after)-set(before))}
    report['reader_cover_transition']={'duration_ms':480,'translation_px':6,'scale_from':1.015,'waits_for_decode':True,'waits_until_visible':True,'respects_reduced_motion':True,'only_on_reader_entry':True}
    (project/'family25-report.json').write_text(json.dumps(report,indent=2)+'\n')
    (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APPSCHOOLING FAMILIAS 2.5.0\n\nAbrir AppSchooling_AndroidStudio_2_5.\nSemicírculo verde oscuro en Novedades del Colegio, manteniendo el área de texto roja. Se retiran únicamente los recuadros Por ejemplo de las estrategias; se conservan sus pasos y los boletines originales.\n')
    print(json.dumps(report))

if __name__=='__main__':main()
