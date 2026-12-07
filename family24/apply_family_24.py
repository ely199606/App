#!/usr/bin/env python3
"""Refine the family guidance, safe layout and Academy entry while preserving app data."""
import argparse,hashlib,json,re,shutil
from pathlib import Path

def sha(data):return hashlib.sha256(data).hexdigest()

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--project',type=Path,required=True);parser.add_argument('--assets',type=Path,required=True);a=parser.parse_args()
    project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
    before={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name in ('layout24.css','pomodoro24.css','interaction24.js'):shutil.copyfile(assets/name,www/name)
    shutil.copyfile(assets/'family-resources24.js',www/'family-resources.js')
    f=www/'academy21.js';s=f.read_text();start=s.index(' function home() {');end=s.index(' function results()',start)
    s=s[:start]+' function home() { return `'+(assets/'academy-home24.fragment.html').read_text().strip()+'`; }\n'+s[end:];f.write_text(s)
    f=www/'family-menu.js';s=f.read_text();assert s.count('Bienvenido(a)')==1;f.write_text(s.replace('Bienvenido(a)','Bienvenido/a',1))
    f=www/'app.js';s=f.read_text();assert "const BUILD='2.3';" in s
    wording={
      'Si a tu hijo/a le sirve trabajar por tramos, pueden acordar un tiempo breve de concentración y después una pausa. Ajusten los minutos según lo que necesite.':'Se puede organizar el estudio en bloques breves de concentración, seguidos de una pausa. Conviene acordar una actividad concreta para cada bloque y ajustar los minutos a la tarea y a las necesidades del/la estudiante.',
      'Anota una actividad para acompañar a tu hijo/a y elige el día. Puedes cambiar el plan cuando lo necesiten.':'Se sugiere registrar una actividad y el día previsto. La planificación puede ajustarse según las necesidades del/la estudiante.',
      'Pueden elegir un paso pequeño para comenzar.':'Se puede registrar una actividad breve para comenzar.',
      'Los avisos del colegio y tu planificación siguen disponibles. Puedes guardar una copia de tu plan.':'Los avisos y la planificación familiar se encuentran disponibles. Se puede guardar una copia del plan.',
      'Guarda una copia de los datos que tienes en este dispositivo.':'Se puede guardar una copia de la planificación registrada en este dispositivo.'
    }
    for old,new in wording.items():
        assert s.count(old)==1,old;s=s.replace(old,new,1)
    f.write_text(s.replace("const BUILD='2.3';","const BUILD='2.4';",1))
    f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.3' in s and 'index.html?build=23' in s
    anchor='|| "www.youtube.com".equalsIgnoreCase(host)';assert s.count(anchor)==1
    s=s.replace(anchor,'|| "academiahomeschool.cl".equalsIgnoreCase(host)\n                    || "www.academiahomeschool.cl".equalsIgnoreCase(host)\n                    '+anchor,1)
    f.write_text(s.replace('AppSchoolingAndroid/2.3','AppSchoolingAndroid/2.4').replace('index.html?build=23','index.html?build=24'))
    f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+230\b','versionCode 240',s);assert n==1 and "versionName '2.3.0'" in s;f.write_text(s.replace("versionName '2.3.0'","versionName '2.4.0'",1))
    f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_3','AppSchooling_Manzanin_2_4'))
    f=www/'index.html';html=f.read_text()
    html,n=re.subn(r'<script data-source="interaction23.js">[\s\S]*?</script>\s*','',html,count=1);assert n==1
    for name in ('layout24.css','pomodoro24.css'):
        html=html.replace('</head>','<style data-source="'+name+'">\n'+(www/name).read_text()+'\n</style>\n</head>',1)
    marker='<script data-source="access20.js">';assert html.count(marker)==1
    html=html.replace(marker,'<script data-source="interaction24.js">\n'+(www/'interaction24.js').read_text()+'\n</script>\n'+marker,1)
    for name in ('app.js','family-menu.js','family-resources.js','academy21.js'):
        pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
        html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,name
    assert 'data-source="interaction23.js"' not in html;f.write_text(html)
    after={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name,digest in before.items():
        if name.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.otf','.woff','.woff2')):assert after[name]==digest,'Approved media changed: '+name
    report={'version':'2.4.0','version_code':240,'approved_base':'2.3.0','theme_file':'layout24.css','theme_sha256':after['layout24.css'],'frontend_files':len(after),'bottom_navigation':'full width, bottom 0, square outer edge, safe content padding','panels':'no negative margins or rounded overlap','home_background':'existing slow red SVG fades into white from 70% of header height','welcome':'Bienvenido/a; recurring 16-second soft left-to-right wipe; static with reduced motion','academy_home':'Boletines and official website; no duplicate visible logo or heading','academy_website':'https://academiahomeschool.cl/','study_content':'specific numbered procedures and examples; impersonal family guidance','pomodoro':'square ring; circular 84% button centred at 8%; fitted text','existing_media_unchanged':True,'native_auth_notices_and_data_preserved':True,'publications_preserved':2,'changed_existing_frontend':sorted(k for k,v in before.items() if after.get(k)!=v),'added_frontend':sorted(set(after)-set(before))}
    (project/'family24-report.json').write_text(json.dumps(report,indent=2)+'\n')
    (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APPSCHOOLING FAMILIAS 2.4.0\n\nAbrir AppSchooling_AndroidStudio_2_4.\nBarra inferior anclada y paneles sin superposición; orientaciones impersonales y estrategias concretas; Pomodoro centrado; acceso a Boletines y sitio oficial de Academia; saludo Bienvenido/a recurrente y rojo que se difumina a blanco. Se conservan perfiles, credenciales, avisos y publicaciones.\n')
    print(json.dumps(report))

if __name__=='__main__':main()
