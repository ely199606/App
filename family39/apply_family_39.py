#!/usr/bin/env python3
"""Integrate uniform header waves and a scoped credential-layout correction offline."""
import argparse,hashlib,json,re,shutil
from pathlib import Path

def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
 p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
 project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(project).as_posix():sha(f) for f in project.rglob('*') if f.is_file()}
 for name in ('waves39.css','waves39.js','login39.css'):
  source=assets/name;assert source.is_file() and not source.is_symlink(),'Required wave asset missing: '+name
  shutil.copyfile(source,www/name)
 optional_access=assets/'access20.js';access_replaced=optional_access.exists()
 if access_replaced:
  assert optional_access.is_file() and not optional_access.is_symlink(),'Optional access module must be a plain source file'
  shutil.copyfile(optional_access,www/'access20.js')
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.11';" in s;f.write_text(s.replace("const BUILD='2.11';","const BUILD='2.12';",1))
 f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.11' in s and 'index.html?build=31' in s
 f.write_text(s.replace('AppSchoolingAndroid/2.11','AppSchoolingAndroid/2.12').replace('index.html?build=31','index.html?build=39'))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+310\b','versionCode 320',s);assert n==1 and "versionName '2.11.0'" in s
 f.write_text(s.replace("versionName '2.11.0'","versionName '2.12.0'",1))
 f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_11','AppSchooling_Manzanin_2_12'))
 f=www/'index.html';html=f.read_text();assert 'data-source="waves39.css"' not in html and 'data-source="waves39.js"' not in html and 'data-source="login39.css"' not in html
 assert 'data-source="visual31.css"' in html and 'data-source="visual31.js"' in html
 for name in ('waves39.css','login39.css'):
  html=html.replace('</head>','<style data-source="'+name+'">\n'+(www/name).read_text()+'\n</style>\n</head>',1)
 pattern=r'(<script\b[^>]*data-source="app\.js"[^>]*>)[\s\S]*?(</script>)'
 html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/'app.js').read_text()+'\n'+m[2],html,count=1);assert n==1,'Inlined application module missing'
 if access_replaced:
  pattern=r'(<script\b[^>]*data-source="access20\.js"[^>]*>)[\s\S]*?(</script>)'
  html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/'access20.js').read_text()+'\n'+m[2],html,count=1);assert n==1,'Inlined access module missing'
 html=html.replace('</body>','<script data-source="waves39.js">\n'+(www/'waves39.js').read_text()+'\n</script>\n</body>',1)
 assert html.index('data-source="waves39.css"')>html.index('data-source="visual31.css"')
 assert html.index('data-source="login39.css"')>html.index('data-source="waves39.css"')
 assert html.index('data-source="waves39.js"')>html.index('data-source="visual31.js"');f.write_text(html)
 allowed={'app/src/main/assets/www/app.js','app/src/main/assets/www/index.html','app/src/main/java/com/ritmocasa/appdemo/MainActivity.java','app/build.gradle','settings.gradle','ABRIR_ESTA_VERSION_PRIMERO.txt'}
 if access_replaced and before['app/src/main/assets/www/access20.js']!=sha(www/'access20.js'):allowed.add('app/src/main/assets/www/access20.js')
 for relative,digest in before.items():
  if relative not in allowed:assert sha(project/relative)==digest,'An unrelated approved file changed: '+relative
 report={'version':'2.12.0','version_code':320,'theme_file':'waves39.css','theme_sha256':sha(www/'waves39.css'),'wave_module_sha256':sha(www/'waves39.js'),'scope':'uniform header waves and scoped credential-layout correction','reference':'user-provided five-second visual clip; no video or new media embedded','privacy_version':'2026-12-08.3','login_layout_corrected':True,'login_layout_sha256':sha(www/'login39.css'),'access_module_replaced':access_replaced,'access_module_sha256':sha(www/'access20.js'),'help_fonts_study_and_notice_data_preserved':True,'native_data_paths_unchanged':True,'all_approved_media_and_content_preserved':True,'approved_base_version':'2.11.0'}
 (project/'family39-report.json').write_text(json.dumps(report,indent=2)+'\n')
 (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('COLEGIO VIRTUAL DE CHILE 2.12.0\nAbrir AppSchooling_AndroidStudio_2_12.\nSe unifican las ondas de las cabeceras según la referencia visual y se corrige la distribución de las credenciales. Se conservan las funciones de acceso, las tipografías, la ayuda, las estrategias, los avisos por nivel, los datos y los recursos aprobados de la versión 2.11.\n')
 print(json.dumps(report))

if __name__=='__main__':main()
