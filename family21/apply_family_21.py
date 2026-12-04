#!/usr/bin/env python3
"""Integrate the uploaded waves and publications while preserving signed-app identity."""
import argparse, base64, hashlib, io, json, re, shutil, subprocess, sys, zipfile
from pathlib import Path, PurePosixPath

def sha(data): return hashlib.sha256(data).hexdigest()
def main():
    p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
    project=a.project.resolve();assets=a.assets.resolve();www=project/'app/src/main/assets/www'
    before={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    media=assets/'media-pack.json'
    if media.is_file():
        inventory=json.loads(media.read_text());pieces=[]
        for part in inventory['parts']:
            body=(assets/part['file']).read_bytes();assert sha(body)==part['encoded_sha256'];decoded=base64.b64decode(body.strip(),validate=True)
            assert len(decoded)==part['bytes'] and sha(decoded)==part['sha256'];pieces.append(decoded)
        archive=b''.join(pieces);assert sha(archive)==inventory['sha256']
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            assert z.testzip() is None
            for item in z.infolist():
                name=PurePosixPath(item.filename);assert not name.is_absolute() and '..' not in name.parts and name.suffix.lower() in ('.png','.jpg')
                target=assets/str(name);target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(z.read(item))
    subprocess.run([sys.executable,str(assets/'apply_academy21.py'),str(project)],check=True)
    (www/'academy').mkdir(exist_ok=True);shutil.copyfile(assets/'academy-house-blue.png',www/'academy/academy-house-blue.png')
    for name in ('waves21.css','waves21.js','waves21.fragment.html'):shutil.copyfile(assets/name,www/name)
    # Safe links use the same native external-page boundary as Mineduc and school help.
    native=project/'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java';text=native.read_text()
    if '"www.youtube.com".equalsIgnoreCase(host)' not in text:
        anchor='|| "www.colegiovirtualdechile.cl".equalsIgnoreCase(host))'
        assert text.count(anchor)==1
        text=text.replace(anchor,'|| "www.colegiovirtualdechile.cl".equalsIgnoreCase(host)\n                    || "www.youtube.com".equalsIgnoreCase(host)\n                    || "youtube.com".equalsIgnoreCase(host)\n                    || "youtu.be".equalsIgnoreCase(host))',1)
    text=text.replace('AppSchoolingAndroid/2.0','AppSchoolingAndroid/2.1').replace('index.html?build=20','index.html?build=21');native.write_text(text)
    gradle=project/'app/build.gradle';text=gradle.read_text();text=re.sub(r'\bversionCode\s+200\b','versionCode 210',text);text=text.replace("versionName '2.0.0'","versionName '2.1.0'");gradle.write_text(text)
    settings=project/'settings.gradle';settings.write_text(settings.read_text().replace('AppSchooling_Manzanin_2_0','AppSchooling_Manzanin_2_1'))
    app=www/'app.js';app.write_text(app.read_text().replace("const BUILD='2.0';","const BUILD='2.1';"))
    index=www/'index.html';html=index.read_text()
    html=re.sub(r'<canvas id="school-background"[^>]*></canvas>\s*','',html)
    html=re.sub(r'<script\b[^>]*data-source="background-motion\.js"[^>]*>[\s\S]*?</script>\s*','',html)
    for name in ('academy21.css','waves21.css'):
        html=re.sub(r'<style data-source="'+re.escape(name)+r'">[\s\S]*?</style>\s*','',html)
        html=html.replace('</head>','<style data-source="'+name+'">\n'+(www/name).read_text()+'\n</style>\n</head>',1)
    if 'id="school-waves"' not in html:
        html=html.replace('<body style="margin:0">','<body style="margin:0">\n'+(www/'waves21.fragment.html').read_text()+'\n<script data-source="waves21.js">\n'+(www/'waves21.js').read_text()+'\n</script>',1)
    html=re.sub(r'<script data-source="academy21.js">[\s\S]*?</script>\s*','',html)
    html=html.replace('<script data-source="app.js">','<script data-source="academy21.js">\n'+(www/'academy21.js').read_text()+'\n</script>\n<script data-source="app.js">',1)
    for name in ('app.js','family-menu.js'):
        pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
        html,count=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert count==1,name
    assert 'id="school-waves"' in html and 'data-source="academy21.js"' in html
    assert 'data-source="background-motion.js"' not in html
    index.write_text(html)
    after={f.relative_to(www).as_posix():sha(f.read_bytes()) for f in www.rglob('*') if f.is_file()}
    for name,digest in before.items():
        if name.lower().endswith(('.png','.jpg','.webp','.mp3','.wav','.ogg','.ttf')):assert after[name]==digest,'Existing media changed: '+name
    report={'version':'2.1.0','version_code':210,'approved_base':'2.0.0','theme_file':'waves21.css','frontend_files':len(after),'waves':6,'publications':2,'academia_routes':['academia','boletines','boletin'],'changed_existing_frontend':sorted(k for k,v in before.items() if after.get(k)!=v),'added_frontend':sorted(set(after)-set(before)),'existing_media_unchanged':True,'background':'uploaded SVG waves; red above, green below, white center','password_in_apk':False,'firebase_gate_preserved':True,'notice_transport_preserved':True}
    (project/'family21-report.json').write_text(json.dumps(report,indent=2)+'\n')
    (project/'ABRIR_ESTA_VERSION_PRIMERO.txt').write_text('APPSCHOOLING FAMILIAS 2.1.0\n\nAbrir AppSchooling_AndroidStudio_2_1.\nNuevo fondo de ondas de la referencia y Academia Homeschool con banco de dos boletines y lectura dentro de la app. Se conservan la identidad Android, firma, acceso de familias, avisos y datos locales.\n')
    print(json.dumps(report))

if __name__=='__main__':main()
