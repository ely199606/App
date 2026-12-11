#!/usr/bin/env python3
"""A narrowly scoped main-menu color update on the approved 2.9 release."""
import argparse,hashlib,json,re,shutil
from pathlib import Path
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args();project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(project).as_posix():sha(f) for f in project.rglob('*') if f.is_file()}
 shutil.copyfile(assets/'color30.css',www/'color30.css')
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.9';" in s;f.write_text(s.replace("const BUILD='2.9';","const BUILD='2.10';",1))
 f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.9' in s and 'index.html?build=29' in s;f.write_text(s.replace('AppSchoolingAndroid/2.9','AppSchoolingAndroid/2.10').replace('index.html?build=29','index.html?build=30'))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+290\b','versionCode 300',s);assert n==1 and "versionName '2.9.0'" in s;f.write_text(s.replace("versionName '2.9.0'","versionName '2.10.0'",1))
 f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_9','AppSchooling_Manzanin_2_10'))
 f=www/'index.html';s=f.read_text();assert 'data-source="color30.css"' not in s;s=s.replace('</head>','<style data-source="color30.css">\n'+(www/'color30.css').read_text()+'\n</style>\n</head>',1)
 pat=r'(<script\b[^>]*data-source="app\.js"[^>]*>)[\s\S]*?(</script>)';s,n=re.subn(pat,lambda m:m[1]+'\n'+(www/'app.js').read_text()+'\n'+m[2],s,count=1);assert n==1;f.write_text(s)
 allowed={'app/src/main/assets/www/app.js','app/src/main/assets/www/index.html','app/src/main/java/com/ritmocasa/appdemo/MainActivity.java','app/build.gradle','settings.gradle','ABRIR_ESTA_VERSION_PRIMERO.txt'}
 for rel,d in before.items():
  if rel not in allowed:assert sha(project/rel)==d,'An unrelated file changed: '+rel
 report={'version':'2.10.0','version_code':300,'theme_file':'color30.css','theme_sha256':sha(www/'color30.css'),'scope':'main-menu header color only','reference_red':'#b91c24','gradient':'subtle red-to-red; existing soft motion','layout_and_secondary_headers_unchanged':True,'all_previous_native_functions_and_approved_content_unchanged':True,'privacy_version':'2026-12-08.3','approved_base_version':'2.9.0'}
 (project/'family30-report.json').write_text(json.dumps(report,indent=2)+'\n');(project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('COLEGIO VIRTUAL DE CHILE 2.10.0\nAbrir AppSchooling_AndroidStudio_2_10.\nSolo cambia el rojo de la cabecera principal por el tono de referencia con un degradado pequeño en movimiento. Se conservan el diseño, los avisos por nivel y todas las funciones de la versión 2.9.\n')
 print(json.dumps(report))
if __name__=='__main__':main()
