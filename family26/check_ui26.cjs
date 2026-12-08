/* Actual bundled frontend: visible slide feedback, grouped controls and responsive quick links. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const args=process.argv.slice(2),arg=(key,fallback)=>{const i=args.indexOf(key);return i<0?fallback:args[i+1];};
const project=path.resolve(arg('--project','/workspace/dec8/AppSchooling_AndroidStudio_2_6'));
const root=path.join(project,'app/src/main/assets/www'),out=path.resolve(arg('--out','/workspace/dec8/qa-ui26'));
fs.mkdirSync(out,{recursive:true});
const report={version:'2.6.0',success:false,mock_native_bridge:true,checks:[],screenshots:[],motionSamples:[]};
const errors=[],mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.json':'application/json'};
const server=http.createServer((req,res)=>{
 let rel;try{rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
 if(rel==='/favicon.ico'){res.writeHead(204).end();return;}
 const file=path.resolve(root,'.'+(rel==='/'?'/index.html':rel));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
});
let browser;
const save=()=>fs.writeFileSync(path.join(out,'interaction-report.json'),JSON.stringify({...report,errors},null,2)+'\n');
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined);
 browser=await chromium.launch({...(executablePath?{executablePath}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:390,height:760},locale:'es-CL',isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 await context.addInitScript(()=>{
  const p={id:'ui26-family',name:'Familia de prueba',age:9,manzaninPose:'saludo',manzaninAccessories:[],manzaninAccessory:'',interests:[],goals:[],habits:[],habitsDone:{},water:{},tasks:[],moods:[],goalDone:{},studyReminders:[],gameBest:0};
  if(!localStorage.getItem('appschooling_manzanin09'))localStorage.setItem('appschooling_manzanin09',JSON.stringify({profiles:[p],activeId:p.id,demo:false,settings:{reminders:false,study:'10:00',water:'12:00',rest:'17:00',notificationLog:{}},created:Date.now()}));
  let status={configured:true,authorized:true,usable:true,busy:false,privacyRequired:false,privacyVersion:'2026-12-08.1',researchOptIn:false,email:'ui26@example.invalid',error:''};
  window.AppSchoolingNative={getAccessStatus:()=>JSON.stringify(status),getPrivacyStatus:()=>JSON.stringify(status),acceptPrivacy:()=>{},declinePrivacy:()=>{},setResearchConsent:()=>{},recordUsage:()=>{},exportUsage:()=>{},signIn:()=>{},signOut:()=>{status={...status,authorized:false,usable:false};document.dispatchEvent(new CustomEvent('appschooling:access-status',{detail:status}));},getNoticeStatus:()=>JSON.stringify({configured:true,permission:'granted',enabled:true,registration:'ready'}),getNotices:()=>JSON.stringify([]),markNoticeRead:()=>{},markAllNoticesRead:()=>{},openNoticeLink:()=>{},syncStudyReminders:()=>{},applyReminders:()=>{},requestNoticePermission:()=>{},openNoticeSettings:()=>{}};
 });
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
 const idle=()=>page.waitForFunction(()=>window.AppSchoolingAccordion26?.status().active===0);
 const route=async name=>{await page.waitForFunction(name=>document.documentElement.dataset.appPage===name,name);await page.locator('#app').waitFor({state:'visible'});await page.evaluate(()=>document.fonts.ready);await idle();};
 const shot=async name=>{await page.screenshot({path:path.join(out,name),fullPage:false});report.screenshots.push(name);};
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'});await route('inicio');
 for(const width of [320,390,412,768]){
  await page.setViewportSize({width,height:760});
  const layout=await page.locator('.home22-quick-button').evaluateAll(buttons=>buttons.map(button=>{const label=button.querySelector('.home22-label'),b=button.getBoundingClientRect(),l=label.getBoundingClientRect();return {text:label.textContent,font:parseFloat(getComputedStyle(label).fontSize),right:l.right,left:l.left,buttonRight:b.right,buttonLeft:b.left,height:b.height};}));
  assert.equal(layout.length,4);
  for(const item of layout){assert(item.font>=12.5,'Quick-access names are enlarged at '+width);assert(item.left>=item.buttonLeft&&item.right<=item.buttonRight-3,'Every enlarged label stays inside its capsule at '+width+': '+item.text);assert(item.height>=57);}
  if(width===390)for(const item of layout)assert(item.font>=14.4,'390px names are noticeably larger than former 13.45px');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow at '+width);
 }
 await page.setViewportSize({width:390,height:760});
 const home=await page.evaluate(()=>({green:document.querySelector('.home25-news-green').getAttribute('fill'),stops:[...document.querySelectorAll('#home22-news-red stop')].map(el=>el.getAttribute('stop-color')),mask:getComputedStyle(document.querySelector('.family16-home .header22-wave')).maskImage}));
 assert.equal(home.green,'#2d9b2e');assert.deepEqual(home.stops,['#b90000','#ef0000','#c40000']);assert(home.mask.includes('78%')&&home.mask.includes('96%'),'Red-to-white fade is shorter than its former 30% span');await shot('home-lighter-green-390.png');
 report.checks.push('Larger quick-access names fit four widths; the lighter curve preserves the red news text panel and the header fade is shorter.');
 await page.locator('.home22-quick-button[data-page="examenes"]').click();await route('examenes');
 const first=page.locator('.family16-exam-option').first();
 const sample=await first.evaluate(async details=>{
  const start=details.getBoundingClientRect().height,samples=[];details.querySelector(':scope > summary').click();
  const begin=performance.now();for(const delay of [35,50,70]){await new Promise(resolve=>setTimeout(resolve,delay));samples.push({ms:performance.now()-begin,height:details.getBoundingClientRect().height,opacity:getComputedStyle(details.querySelector('.family16-exam-body')).opacity,active:window.AppSchoolingAccordion26.status().active});}
  return {start,samples};
 });
 await idle();const final=await first.evaluate(el=>el.getBoundingClientRect().height);assert(await first.evaluate(el=>el.open));
 assert(sample.samples.some(value=>value.height>sample.start+2&&value.height<final-2),'Opening visibly interpolates the panel height instead of instantly appearing');assert(sample.samples.some(value=>Number(value.opacity)>.05&&Number(value.opacity)<.99),'Panel content fades while sliding into view');report.motionSamples.push({opening:{...sample,final}});await shot('exams-slid-open-390.png');
 const closing=await first.evaluate(async details=>{const start=details.getBoundingClientRect().height;details.querySelector(':scope > summary').click();const immediateOpen=details.open,inert=details.querySelector('.family16-exam-body').inert;await new Promise(resolve=>setTimeout(resolve,75));return {start,mid:details.getBoundingClientRect().height,immediateOpen,inert};});
 await idle();const closed=await first.evaluate(el=>el.getBoundingClientRect().height);assert(closing.immediateOpen,'The native answer remains open until the closing animation completes');assert(closing.inert,'Closing content cannot be activated while disappearing');assert(closing.mid>closed+2&&closing.mid<closing.start-2,'Closing visibly shrinks the panel');assert.equal(await first.evaluate(el=>el.open),false);report.motionSamples.push({closing:{...closing,final:closed}});
 await first.locator(':scope > summary').focus();await page.keyboard.press('Enter');await idle();assert(await first.evaluate(el=>el.open),'Enter opens the focused summary');
 const second=page.locator('.family16-exam-option').nth(1);await second.locator(':scope > summary').click();await idle();assert.equal(await page.locator('.family16-exam-option[open]').count(),1,'Only the newly chosen exam panel remains expanded');assert(await second.evaluate(el=>el.open));
 await second.locator(':scope > summary').focus();await page.keyboard.press('Space');await idle();assert.equal(await second.evaluate(el=>el.open),false,'Space closes the focused summary');
 await second.evaluate(async details=>{for(let i=0;i<6;i++){details.querySelector(':scope > summary').click();await new Promise(resolve=>setTimeout(resolve,35));}});await idle();assert.equal(await second.evaluate(el=>el.open),false,'Rapid opposite taps settle in the last requested state');
 report.checks.push('Exam controls visibly slide open and closed; exclusive groups, Enter/Space activation and rapid reversal keep their intended state.');
 await page.locator('.mobile-nav [data-page="inicio"]').click();await route('inicio');await page.locator('.home22-quick-button[data-page="recursos"]').click();await route('recursos');await page.locator('.family16-resource-link[data-page="estrategias"]').click();await route('estrategias');
 const group=page.locator('.family16-group').first();await group.evaluate(async details=>{details.querySelector(':scope > summary').click();await new Promise(resolve=>setTimeout(resolve,100));details.querySelector('.family16-strategy > summary').click();});await idle();
 assert(await group.evaluate(el=>el.open));assert(await group.locator('.family16-strategy').first().evaluate(el=>el.open));assert.equal(await group.evaluate(el=>el.style.height),'','Expanded outer groups release their fixed animation height');assert(await group.locator('.family16-details-body ol li').first().isVisible());
 const pomodoro=page.locator('[data-family-pomodoro]');await pomodoro.locator(':scope > summary').click();await idle();assert(await pomodoro.evaluate(el=>el.open));assert.equal(await group.evaluate(el=>el.open),false,'Pomodoro keeps its shared top-level exclusive group');assert(await pomodoro.locator('.focus-dial-button').isVisible());await shot('pomodoro-slid-open-390.png');
 await page.emulateMedia({reducedMotion:'reduce'});await pomodoro.locator(':scope > summary').click();assert.equal(await pomodoro.evaluate(el=>el.open),false);assert.equal(await page.evaluate(()=>window.AppSchoolingAccordion26.status().active),0);await pomodoro.locator(':scope > summary').click();assert(await pomodoro.evaluate(el=>el.open));assert.equal(await page.evaluate(()=>window.AppSchoolingAccordion26.status().active),0);assert(await pomodoro.locator('.focus-dial-button').isVisible());
 report.checks.push('Nested strategies remain unclipped, Pomodoro participates in its exclusive group, and reduced motion opens answers immediately.');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('.mobile-nav [data-page="inicio"]').click();await route('inicio');await page.locator('.home22-quick-button[data-page="academia"]').click();await route('academia');await page.locator('[data-academy-action="bank"]').click();await route('boletines');await page.locator('[data-academy-action="open"]').first().click();await route('boletin');
 const toc=page.locator('.academy21-toc');await toc.evaluate(async details=>{details.querySelector('summary').click();await new Promise(resolve=>setTimeout(resolve,80));details.querySelector('[data-academy-section="1"]').click();});await idle();await page.waitForTimeout(350);assert.equal(await toc.evaluate(el=>el.open),false,'Selecting a reader section during expansion keeps the TOC closed after the pending animation');assert.equal(await page.evaluate(()=>document.activeElement?.id),'academy21-section-1');
 report.checks.push('Choosing a bulletin section during its index-opening transition respects the reader navigation and never reopens the index.');
 assert.deepEqual(errors,[],'No frontend errors');report.success=true;save();console.log(JSON.stringify({success:true,checks:report.checks.length,out}));
})().catch(error=>{report.error=String(error?.stack||error);save();console.error(error);process.exitCode=1;}).finally(async()=>{await browser?.close();await new Promise(resolve=>server.close(resolve));});
