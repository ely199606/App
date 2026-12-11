#!/usr/bin/env python3
"""Compact institutional interface and authenticated multi-level notifications."""
import argparse,hashlib,json,re,shutil
from pathlib import Path
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args();project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(www).as_posix():sha(f) for f in www.rglob('*') if f.is_file()}
 names=('presentation29.css','school29.js','app.js','access20.js','privacy26.js','enrollment27.js','password26.js')
 for name in names:
  if (assets/name).exists():shutil.copyfile(assets/name,www/name)
 native=project/'app/src/main/java/com/ritmocasa/appdemo'
 for f in (assets/'native').glob('*.java'):shutil.copyfile(f,native/f.name)
 f=native/'MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.8' in s and 'index.html?build=28' in s;f.write_text(s.replace('AppSchoolingAndroid/2.8','AppSchoolingAndroid/2.9').replace('index.html?build=28','index.html?build=29'))
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.8';" in s;f.write_text(s.replace("const BUILD='2.8';","const BUILD='2.9';",1).replace("notice('AppSchooling',","notice('Colegio Virtual de Chile',"))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+280\b','versionCode 290',s);assert n==1 and "versionName '2.8.0'" in s;f.write_text(s.replace("versionName '2.8.0'","versionName '2.9.0'",1))
 f=project/'settings.gradle';f.write_text(f.read_text().replace('AppSchooling_Manzanin_2_8','AppSchooling_Manzanin_2_9'))
 f=project/'app/src/main/AndroidManifest.xml';s=f.read_text();s,n=re.subn(r'android:label="[^"]+"','android:label="Colegio Virtual de Chile"',s,count=1);assert n==1
 assert (native/'NoticeDeliveryJob.java').exists(),'Native notice delivery job must be complete before staging.'
 if 'android.permission.ACCESS_NETWORK_STATE' not in s:s=s.replace('<application','<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE"/>\n    <application',1)
 assert '.NoticeDeliveryJob' not in s;s=s.replace('</application>','<service android:name=".NoticeDeliveryJob" android:permission="android.permission.BIND_JOB_SERVICE" android:exported="false" />\n    </application>',1);f.write_text(s)
 for name in ('manifest.webmanifest','manifest.json'):
  f=www/name
  if f.exists():
   data=json.loads(f.read_text());data['name']='Colegio Virtual de Chile';data['short_name']='Colegio Virtual';f.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 # Replace only the visible old school name; technical package/bridge/storage identifiers remain stable.
 for f in www.rglob('*'):
  if f.is_file() and f.suffix in ('.html','.js','.json','.webmanifest','.txt'):
   s=f.read_text();changed=s.replace('APP Colegio Virtual de Chile','Colegio Virtual de Chile').replace('APP COLEGIO VIRTUAL DE CHILE','COLEGIO VIRTUAL DE CHILE')
   if changed!=s:f.write_text(changed)
 f=www/'index.html';html=re.sub(r'<title>[\s\S]*?</title>','<title>Colegio Virtual de Chile</title>',f.read_text(),count=1);assert 'data-source="presentation29.css"' not in html
 html=html.replace('</head>','<style data-source="presentation29.css">\n'+(www/'presentation29.css').read_text()+'\n</style>\n</head>',1)
 html=html.replace('</body>','<script data-source="school29.js">\n'+(www/'school29.js').read_text()+'\n</script>\n</body>',1)
 for name in ('app.js','access20.js','privacy26.js','enrollment27.js','password26.js'):
  if not (www/name).exists():continue
  pat=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)';html,n=re.subn(pat,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,name
 f.write_text(html)
 for rel,d in before.items():
  if rel.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.woff','.woff2')):assert sha(www/rel)==d,'Approved media changed: '+rel
 for name in ('academy21.js','academy/boletines.json','academy/full-source-proof.json','family-resources.js'):assert sha(www/name)==before[name],'Approved educational content changed: '+name
 report={'version':'2.9.0','version_code':290,'theme_file':'presentation29.css','theme_sha256':sha(www/'presentation29.css'),'home_header':'smaller, 148–180 px','quick_links':'larger icons and names','all_header_halftones_removed':True,'header_motion':'dark-to-light red, 7.5 seconds each way','institutional_name':'Colegio Virtual de Chile','formal_app_notice_font':'serif','reading_alignment':'justified','level_claim':'schoolLevels','multiple_levels_per_guardian':True,'targeted_notice_deduplication':'account + id + revision','privacy_version':'2026-12-08.3','approved_original_media_and_bulletins_preserved':True,'approved_base_version':'2.8.0'}
 (project/'family29-report.json').write_text(json.dumps(report,indent=2)+'\n')
 (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('COLEGIO VIRTUAL DE CHILE 2.9.0\nAbrir AppSchooling_AndroidStudio_2_9.\nCabecera más compacta y movimiento rojo de oscuro a claro; sin círculos; iconos y nombres mayores. Avisos propios con tipografía formal. Registro y avisos por uno o varios niveles de los hijos del apoderado. Se conservan la identidad Android, la firma y el contenido aprobado.\n')
 print(json.dumps(report))
if __name__=='__main__':main()
