#!/usr/bin/env python3
"""Integrate the approved 2.11 access gates and visual overrides without changing native data paths."""
import argparse,hashlib,json,re,shutil
from pathlib import Path

def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--project',type=Path,required=True);parser.add_argument('--assets',type=Path,required=True);args=parser.parse_args()
 project=args.project.resolve();assets=args.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(project).as_posix():sha(f) for f in project.rglob('*') if f.is_file()}
 required=('access20.js','login31.css','visual31.css','visual31.js')
 for name in required:
  source=assets/name;assert source.is_file() and not source.is_symlink(),'Required integration asset is missing: '+name
  shutil.copyfile(source,www/name)
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.10';" in s;f.write_text(s.replace("const BUILD='2.10';","const BUILD='2.11';",1))
 f=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.10' in s and 'index.html?build=30' in s
 f.write_text(s.replace('AppSchoolingAndroid/2.10','AppSchoolingAndroid/2.11').replace('index.html?build=30','index.html?build=31'))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+300\b','versionCode 310',s);assert n==1 and "versionName '2.10.0'" in s
 f.write_text(s.replace("versionName '2.10.0'","versionName '2.11.0'",1))
 f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_10','AppSchooling_Manzanin_2_11'))
 f=www/'index.html';html=f.read_text();assert 'data-source="login31.css"' not in html and 'data-source="visual31.js"' not in html
 for name in ('login31.css','visual31.css'):
  html=html.replace('</head>','<style data-source="'+name+'">\n'+(www/name).read_text()+'\n</style>\n</head>',1)
 for name in ('app.js','access20.js'):
  pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
  html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,'Inline source missing: '+name
 html=html.replace('</body>','<script data-source="visual31.js">\n'+(www/'visual31.js').read_text()+'\n</script>\n</body>',1);f.write_text(html)
 allowed={'app/src/main/assets/www/access20.js','app/src/main/assets/www/app.js','app/src/main/assets/www/index.html','app/src/main/java/com/ritmocasa/appdemo/MainActivity.java','app/build.gradle','settings.gradle','ABRIR_ESTA_VERSION_PRIMERO.txt'}
 for relative,digest in before.items():
  if relative not in allowed:assert sha(project/relative)==digest,'An unrelated approved file changed: '+relative
 report={'version':'2.11.0','version_code':310,'theme_file':'visual31.css','theme_sha256':sha(www/'visual31.css'),'login_theme_file':'login31.css','login_theme_sha256':sha(www/'login31.css'),'access_module_sha256':sha(www/'access20.js'),'visual_module_sha256':sha(www/'visual31.js'),'scope':'access-gate handoff and approved visual refinements','single_active_access_gate':True,'privacy_version':'2026-12-08.3','native_data_paths_unchanged':True,'approved_media_and_educational_content_preserved':True,'approved_base_version':'2.10.0'}
 (project/'family31-report.json').write_text(json.dumps(report,indent=2)+'\n')
 (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('COLEGIO VIRTUAL DE CHILE 2.11.0\nAbrir AppSchooling_AndroidStudio_2_11.\nMejoras del paso entre credenciales, contraseña temporal, privacidad y menú; ajustes visuales de cabecera y transiciones. Se conservan la identidad Android, la firma, los niveles, los avisos y el contenido educativo aprobado.\n')
 print(json.dumps(report))

if __name__=='__main__':main()
