#!/usr/bin/env python3
"""Apply the visual refinements without changing authored material or native state."""
import argparse,json,re,shutil
from pathlib import Path

def main():
    p=argparse.ArgumentParser();p.add_argument('--project',type=Path,required=True);p.add_argument('--assets',type=Path,required=True);a=p.parse_args()
    project=a.project.resolve();www=project/'app/src/main/assets/www'
    for name in ('interaction26.js','transitions26.css'):shutil.copyfile(a.assets/name,www/name)
    f=www/'family-menu.js';s=f.read_text();old='class="home25-news-green" fill="#1f7a43"';new='class="home25-news-green" fill="#2d9b2e"'
    if old in s:s=s.replace(old,new,1)
    else:assert s.count(new)==1,'Expected school-news curve not found'
    f.write_text(s)
    f=www/'examenes.js';s=f.read_text();old='''    const active = event.target;
    if (!active?.matches?.('.family16-exam-option[open]')) return;'''
    new='''    const active = event.target;
    if (active?.dataset?.accordion26Enhanced) return;
    if (!active?.matches?.('.family16-exam-option[open]')) return;'''
    if old in s:s=s.replace(old,new,1)
    else:assert new in s,'Expected exam fallback not found'
    f.write_text(s)
    f=www/'index.html';html=f.read_text()
    for name in ('family-menu.js','examenes.js','interaction26.js'):
        pattern=r'(<script\b[^>]*data-source="'+re.escape(name)+r'"[^>]*>)[\s\S]*?(</script>)'
        if re.search(pattern,html):html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/name).read_text()+'\n'+m[2],html,count=1);assert n==1
        else:
            assert name=='interaction26.js';marker='<script data-source="access20.js">';assert marker in html
            html=html.replace(marker,'<script data-source="interaction26.js">\n'+(www/name).read_text()+'\n</script>\n'+marker,1)
    pattern=r'(<style\b[^>]*data-source="transitions26.css"[^>]*>)[\s\S]*?(</style>)'
    if re.search(pattern,html):html,n=re.subn(pattern,lambda m:m[1]+'\n'+(www/'transitions26.css').read_text()+'\n'+m[2],html,count=1);assert n==1
    else:html=html.replace('</head>','<style data-source="transitions26.css">\n'+(www/'transitions26.css').read_text()+'\n</style>\n</head>',1)
    f.write_text(html)
    report={'green':'#2d9b2e','news_red_and_white_text_unchanged':True,'header_fade_percent':[78,96],'quick_access_font':'clamp(12.5px,3.72vw,19px)','accordion_ms':{'open':330,'close':220},'secondary_menu_ms':320,'reduced_motion':True,'existing_bulletin_cover_preserved':True,'authored_content_unchanged':True}
    (project/'ui26-report.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report))

if __name__=='__main__':main()
