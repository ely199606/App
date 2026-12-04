#!/usr/bin/env python3
"""Add the family-only Academia library and reader to the preserved Android2.0 frontend."""
from pathlib import Path
import json
import shutil
import sys

project=Path(sys.argv[1]).resolve()
assets=Path(__file__).resolve().parent
www=project/'app/src/main/assets/www'
def once(text,old,new,label):
    if text.count(old)!=1:raise ValueError('Unexpected anchor: '+label)
    return text.replace(old,new,1)

data=json.loads((assets/'academy/boletines.json').read_text())
if len(data)!=2 or any(a.get('status')!='published' for a in data):raise ValueError('Expected the two supplied published bulletins')
for article in data:
    for _,html in article['sections']:
        if '<script' in html.lower() or 'onchange=' in html.lower() or 'onclick=' in html.lower():raise ValueError('Unexpected active publication markup')
module=(assets/'academy21.template.js').read_text().replace('__ACADEMY_ARTICLES__',json.dumps(data,ensure_ascii=False).replace('</','<\\/'))
(www/'academy21.js').write_text(module)
shutil.copyfile(assets/'academy21.css',www/'academy21.css')
shutil.copytree(assets/'academy',www/'academy',dirs_exist_ok=True)

appfile=www/'app.js';app=appfile.read_text()
if "academia:()=>window.AppSchoolingAcademy.home()" not in app:
    app=once(app,'const sections={avisos:','const sections={academia:()=>window.AppSchoolingAcademy.home(),boletines:()=>window.AppSchoolingAcademy.library(),boletin:()=>window.AppSchoolingAcademy.reader(),avisos:','reader routes')
    app=once(app,'updateClock();updateBreath();window.AppSchoolingManzanin.mount();', 'updateClock();updateBreath();window.AppSchoolingManzanin.mount();window.AppSchoolingAcademy?.mount(page);','reader mount')
    app=once(app,"if(!['inicio','planner','recursos','estrategias','familia','calma','avisos','examenes','ajustes'].includes(x))", "if(!['inicio','planner','recursos','estrategias','familia','calma','avisos','examenes','academia','boletines','boletin','ajustes'].includes(x))",'route allowlist')
    app=once(app,'clearCompanionMessage();cleanupGames();exerciseStop();','window.AppSchoolingAcademy?.cleanup();clearCompanionMessage();cleanupGames();exerciseStop();','reader navigation cleanup')
    hook="""document.addEventListener('appschooling:academy-navigate',ev=>{
 if(!window.AppSchoolingAccess?.authorized?.())return;
 const destination=ev.detail?.page;
 if(!['academia','boletines','boletin'].includes(destination))return;
 if(page==='boletin'&&destination==='boletines'){goBackInsideApp();return;}
 changePage(destination);
});
"""
    app=once(app,"window.AppSchoolingNavigation=Object.freeze({back:goBackInsideApp});", "window.AppSchoolingNavigation=Object.freeze({back:goBackInsideApp});\n"+hook,'authorized academy navigation')
appfile.write_text(app)

menufile=www/'family-menu.js';menu=menufile.read_text()
if "['academia', 'Academia<br>Homeschool', 'Academia Homeschool']" not in menu:
    menu=once(menu,"  const bell = svg(","  icons.academia = '<img class=\"menu15-icon academy21-house-icon\" src=\"academy/academy-house-blue.png\" width=\"100\" height=\"100\" alt=\"\" aria-hidden=\"true\">';\n  const bell = svg(",'house icon')
    menu=once(menu,"['calma', 'Bienestar<br>familiar', 'Bienestar familiar']","['academia', 'Academia<br>Homeschool', 'Academia Homeschool']",'replace wellbeing home tile')
    menu=once(menu,'class="menu15-tile-label"','class="menu15-tile-label${page===\'academia\'?\' academy21-tile-label\':\'\'}"','academy label class')
    menu=once(menu,"['examenes','avisos','calma'].includes(page)","['examenes','avisos','calma','academia','boletines','boletin'].includes(page)",'bottom navigation active')
menufile.write_text(menu)

report={'publications':[{k:a[k] for k in ('id','num','title','year')} for a in data],
        'routes':['academia','boletines','boletin'],'house_asset':'academy/academy-house-blue.png',
        'native_or_index_modified':False,'admin_editor_included':False,'offline_publications':True}
(project/'academy21-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
