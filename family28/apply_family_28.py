#!/usr/bin/env python3
"""Change only the main welcome header; retain all approved content and native functions."""
import argparse,hashlib,json,re,shutil
from pathlib import Path
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args();project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(project).as_posix():sha(f) for f in project.rglob('*') if f.is_file()}
 for name in ('cabecera28.css','cabecera28.js'):shutil.copyfile(assets/name,www/name)
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.7';" in s;f.write_text(s.replace("const BUILD='2.7';","const BUILD='2.8';",1))
 f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.7' in s and 'index.html?build=27' in s;f.write_text(s.replace('AppSchoolingAndroid/2.7','AppSchoolingAndroid/2.8').replace('index.html?build=27','index.html?build=28'))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+270\b','versionCode 280',s);assert n==1 and "versionName '2.7.0'" in s;f.write_text(s.replace("versionName '2.7.0'","versionName '2.8.0'",1))
 f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_7','AppSchooling_Manzanin_2_8'))
 f=www/'index.html';html=f.read_text();assert 'data-source="cabecera28.css"' not in html
 html=html.replace('</head>','<style data-source="cabecera28.css">\n'+(www/'cabecera28.css').read_text()+'\n</style>\n</head>',1)
 html=html.replace('</body>','<script data-source="cabecera28.js">\n'+(www/'cabecera28.js').read_text()+'\n</script>\n</body>',1)
 pat=r'(<script\b[^>]*data-source="app\.js"[^>]*>)[\s\S]*?(</script>)';html,n=re.subn(pat,lambda m:m[1]+'\n'+(www/'app.js').read_text()+'\n'+m[2],html,count=1);assert n==1;f.write_text(html)
 allowed={'app/src/main/assets/www/app.js','app/src/main/assets/www/index.html','app/src/main/java/com/ritmocasa/appdemo/MainActivity.java','app/build.gradle','settings.gradle','ABRIR_ESTA_VERSION_PRIMERO.txt'}
 for rel,d in before.items():
  if rel not in allowed:assert sha(project/rel)==d,'An unrelated file changed: '+rel
 report={'version':'2.8.0','version_code':280,'theme_file':'cabecera28.css','theme_sha256':sha(www/'cabecera28.css'),'header':'main welcome header only','palette':'muted red tones only','motion':'CSS transform, 20 seconds each way','white_fade':False,'halftone':False,'body_and_secondary_headers_unchanged':True,'reading_alignment':'justified','native_functions_and_existing_media_unchanged':True,'approved_base_version':'2.7.0'}
 (project/'family28-report.json').write_text(json.dumps(report,indent=2)+'\n')
 (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APP COLEGIO VIRTUAL DE CHILE 2.8.0\nAbrir AppSchooling_AndroidStudio_2_8.\nSolo la cabecera del inicio cambia a tonos rojos de movimiento lento, sin fundido a blanco ni semitono. Se conservan contenidos, textos justificados y todas las funciones de la versión anterior.\n')
 print(json.dumps(report))
if __name__=='__main__':main()
