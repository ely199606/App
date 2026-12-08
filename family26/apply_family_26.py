#!/usr/bin/env python3
"""Install the 2.6 transition refinements and account-scoped privacy gate."""
import argparse,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
 p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
 project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
 before={f.relative_to(www).as_posix():sha(f) for f in www.rglob('*') if f.is_file()}
 subprocess.run([sys.executable,str(assets/'apply_ui26.py'),'--project',str(project),'--assets',str(assets)],check=True)
 for name in ('privacy26.js','privacy26.css','access20.js','password26.js','bulletins26.css'):shutil.copyfile(assets/name,www/name)
 native=project/'app/src/main/java/com/ritmocasa/appdemo'
 for name in ('MainActivity.java','SchoolAccess.java','SchoolPrivacy.java','NoticeRuntime.java','ReminderReceiver.java','BootReceiver.java','ResearchTransport.java','SchoolPasswordReset.java'):shutil.copyfile(assets/'native'/name,native/name)
 f=www/'app.js';s=f.read_text();assert "const BUILD='2.5';" in s;f.write_text(s.replace("const BUILD='2.5';","const BUILD='2.6';",1))
 f=native/'MainActivity.java';s=f.read_text();assert 'AppSchoolingAndroid/2.5' in s and 'index.html?build=25' in s;f.write_text(s.replace('AppSchoolingAndroid/2.5','AppSchoolingAndroid/2.6').replace('index.html?build=25','index.html?build=26'))
 f=project/'app/build.gradle';s=f.read_text();s,n=re.subn(r'\bversionCode\s+250\b','versionCode 260',s);assert n==1 and "versionName '2.5.0'" in s;f.write_text(s.replace("versionName '2.5.0'","versionName '2.6.0'",1))
 f=project/'settings.gradle';s=f.read_text();assert 'AppSchooling_Manzanin_2_5' in s;f.write_text(s.replace('AppSchooling_Manzanin_2_5','AppSchooling_Manzanin_2_6'))
 subprocess.run([sys.executable,str(assets/'apply_full_bulletins26.py'),'--project',str(project),'--assets',str(assets)],check=True)
 f=www/'index.html';html=f.read_text();assert 'data-source="privacy26.js"' not in html
 html=html.replace('</head>','<style data-source="bulletins26.css">\n'+(www/'bulletins26.css').read_text()+'\n</style>\n</head>',1)
 html=html.replace('</head>','<style data-source="privacy26.css">\n'+(www/'privacy26.css').read_text()+'\n</style>\n</head>',1)
 marker='<script data-source="access20.js">';assert html.count(marker)==1
 html=html.replace(marker,'<script data-source="password26.js">\n'+(www/'password26.js').read_text()+'\n</script>\n'+marker,1)
 html=html.replace(marker,'<script data-source="privacy26.js">\n'+(www/'privacy26.js').read_text()+'\n</script>\n'+marker,1)
 for name in ('app.js','access20.js','academy21.js'):
  pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
  html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1,name
 f.write_text(html)
 after={f.relative_to(www).as_posix():sha(f) for f in www.rglob('*') if f.is_file()}
 for name,digest in before.items():
  if name.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.mp3','.wav','.ogg','.ttf','.otf','.woff','.woff2')):assert after[name]==digest,'Approved media changed: '+name
 for name in ('family-resources.js',):assert after[name]==before[name],'Approved content changed: '+name
 report={'version':'2.6.0','version_code':260,'policy_version':'2026-12-08.1','contact':'investigacion@colegiovirtualdechile.cl','first_use_policy_required':True,'research_optional_default':False,'research_collection':'automatic_panel','research_retention_days':90,'research_display_threshold_accounts':5,'existing_media_unchanged':True,'study_content_unchanged':True,'original_bulletins_restored':True,'changed_frontend':sorted(k for k in before if after[k]!=before[k]),'added_frontend':sorted(set(after)-set(before))}
 (project/'family26-report.json').write_text(json.dumps(report,indent=2)+'\n')
 (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APPSCHOOLING FAMILIAS 2.6.0\n\nAbrir AppSchooling_AndroidStudio_2_6.\nTransiciones de apertura y cierre, verde más claro, accesos rápidos legibles y aviso inicial de privacidad. La investigación es opcional e independiente del acceso.\n')
 print(json.dumps(report))
if __name__=='__main__':main()
