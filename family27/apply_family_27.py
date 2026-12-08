#!/usr/bin/env python3
"""Integrate the institutional presentation, course guidance and secure first-password flow."""
import argparse,hashlib,json,re,shutil
from pathlib import Path
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args();project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(www).as_posix():digest(f) for f in www.rglob('*') if f.is_file()}
 for name in ('presentation27.css','header27-vector.svg','video27.js','enrollment27.js','app.js','access20.js','privacy26.js','examenes.js'):shutil.copyfile(assets/name,www/name)
 shutil.copyfile(assets/'course-provenance27.json',www/'course-provenance27.json')
 native=project/'app/src/main/java/com/ritmocasa/appdemo'
 for f in (assets/'native').glob('*.java'):shutil.copyfile(f,native/f.name)
 f=native/'MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.6' in s and 'index.html?build=26' in s;f.write_text(s.replace('AppSchoolingAndroid/2.6','AppSchoolingAndroid/2.7').replace('index.html?build=26','index.html?build=27'))
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.6';" in s;f.write_text(s.replace("const BUILD='2.6';","const BUILD='2.7';",1))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+260\b','versionCode 270',s);assert n==1 and "versionName '2.6.0'" in s;f.write_text(s.replace("versionName '2.6.0'","versionName '2.7.0'",1))
 f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_6','AppSchooling_Manzanin_2_7'))
 f=project/'app/src/main/AndroidManifest.xml';s=f.read_text();s,n=re.subn(r'android:label="[^"]+"','android:label="APP Colegio Virtual de Chile"',s,count=1);assert n==1;f.write_text(s)
 f=www/'index.html';html=f.read_text();assert 'data-source="presentation27.css"' not in html
 html=html.replace('</head>','<style data-source="presentation27.css">\n'+(www/'presentation27.css').read_text()+'\n</style>\n</head>',1)
 marker='<script data-source="access20.js">';assert marker in html
 for name in ('video27.js','enrollment27.js'):html=html.replace(marker,'<script data-source="'+name+'">\n'+(www/name).read_text()+'\n</script>\n'+marker,1)
 for name in ('app.js','access20.js','privacy26.js','examenes.js'):
  pat=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)';html,n=re.subn(pat,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,name
 f.write_text(html)
 for name,d in before.items():
  if name.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.woff','.woff2')):assert digest(www/name)==d,'Approved media changed: '+name
 for name in ('academy21.js','academy/boletines.json','academy/full-source-proof.json','family-resources.js'):assert digest(www/name)==before[name],'Complete approved content changed: '+name
 report={'version':'2.7.0','version_code':270,'theme_file':'presentation27.css','theme_sha256':digest(www/'presentation27.css'),'reading_alignment':'justified','header_end':'original SVG halftone','font':'Arial, Helvetica, sans-serif','full_original_bulletins_preserved':True,'qr_presentation':'replaced by audiovisual resource; original source archived in DOM','native_video':'isolated WebView without privileged bridge','exam_expandable_panels':9,'source_personal_certificate_excluded':True,'enrollment_password_gate':True,'notification_first_use_invitation':True,'profile_actions':['Mis avisos','Cerrar sesión'],'privacy_settings_location':'Recursos de apoyo > Información de la aplicación','privacy_version':'2026-12-08.2','existing_media_unchanged':True}
 (project/'family27-report.json').write_text(json.dumps(report,indent=2)+'\n');(project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APP COLEGIO VIRTUAL DE CHILE 2.7.0\nAbrir AppSchooling_AndroidStudio_2_7.\nLectura justificada, cabecera vectorial, recursos audiovisuales, Exámenes Libres ampliados y cambio de contraseña temporal al primer ingreso.\n')
 print(json.dumps(report))
if __name__=='__main__':main()
