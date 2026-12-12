'use strict';
// Portable integrated-app smoke test. Native account/notice results are synthetic.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const args=process.argv.slice(2),arg=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;
const project=path.resolve(arg('--project',path.join(__dirname,'../AppSchooling_AndroidStudio_2_11')));
const root=path.join(project,'app/src/main/assets/www'),out=path.resolve(arg('--out',path.join(__dirname,'../qa31-visual')));
const integrated=args.includes('--integrated');fs.mkdirSync(out,{recursive:true});
const report={version:'2.11.0',success:false,integrated,mock_native_bridge:true,physical_device_tested:false,checks:[],viewports:[]},errors=[];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/favicon.ico'){res.writeHead(204).end();return;}
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':decodeURIComponent(pathname)));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
let browser;
const navBaselines=new WeakMap();
const digest=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const mockNative=()=>{
 const state={configured:true,authorized:true,usable:true,uid:'visual-fixture-31',privacyRequired:false,passwordChangeRequired:false,privacyVersion:'2026-12-08.3',researchOptIn:false,levelsKnown:true,levels:['basico_1','basico_4'],email:'visual-fixture@example.invalid',busy:false,error:''};
 window.AppSchoolingNative={getAccessStatus:()=>JSON.stringify(state),getPrivacyStatus:()=>JSON.stringify({...state,accepted:true,version:state.privacyVersion}),getInitialPasswordStatus:()=>JSON.stringify({}),offerNoticePermission:()=>{},getNoticeStatus:()=>JSON.stringify({configured:true,permission:'granted',enabled:true,registration:'ready'}),getNotices:()=>JSON.stringify([]),syncStudyReminders:()=>{},applyReminders:()=>{},markNoticeRead:()=>{},markAllNoticesRead:()=>{},requestNoticePermission:()=>{},openNoticeSettings:()=>{},recordUsage:()=>{}};
};
const mainInspect=page=>page.evaluate(()=>{
 const header=document.querySelector('.family16-home .family16-header'),svg=header?.querySelector('.school31-wave'),logo=header?.querySelector('.family16-school-logo');
 const box=element=>{const r=element.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
 const nav=document.querySelector('.mobile-nav'),navStyle=getComputedStyle(nav),navMatrix=new DOMMatrixReadOnly(navStyle.transform);
 return{status:window.AppSchoolingVisual31?.status(),header:box(header),logo:box(logo),background:getComputedStyle(header).backgroundColor,beforeAnimation:getComputedStyle(header,'::before').animationName,after:getComputedStyle(header,'::after').display,svgCount:header.querySelectorAll('.school31-wave').length,fill:svg?.querySelector('path')?.getAttribute('fill'),filter:svg?.querySelector('feGaussianBlur')?.getAttribute('stdDeviation'),duration:svg?.querySelector('animate')?.getAttribute('dur'),navTransform:navStyle.transform,navPosition:navStyle.position,navBox:box(nav),navMatrix:{a:navMatrix.a,b:navMatrix.b,c:navMatrix.c,d:navMatrix.d,e:navMatrix.e,f:navMatrix.f},pageTransform:getComputedStyle(document.querySelector('.page-content')).transform,scrollWidth:document.documentElement.scrollWidth};
});
async function navigate(page,selector,route){
 // Read the entry in the same renderer task as navigation, without a timing race
 // caused by Playwright's actionability/frame stabilization.
 const result=await page.evaluate(async({selector,route})=>{
  const button=document.querySelector(selector);if(!button)throw Error('Missing menu: '+selector);
  button.click();await Promise.resolve();await Promise.resolve();await Promise.resolve();
  return{route:document.documentElement.dataset.appPage,expected:route,status:AppSchoolingVisual31.status(),panels:[...document.querySelectorAll('.page-content>.family31-menu-enter')].map(el=>getComputedStyle(el).animationName),container:getComputedStyle(document.querySelector('.page-content')).transform,nav:getComputedStyle(document.querySelector('.mobile-nav')).transform};
 },{selector,route});
 assert.equal(result.route,route);
 assert.equal(result.container,'none','Menu entrance must not transform the page container.');
 assert.equal(result.nav,navBaselines.get(page),'Menu entrance must preserve the approved fixed-navigation centering transform.');
 return result;
}
(async()=>{
 assert(integrated,'Use --integrated; this test never injects replacement app CSS or JS.');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.match(html,/data-source="visual31\.css"/);assert.match(html,/data-source="visual31\.js"/);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [width,height] of [[320,568],[390,760]]){
  const context=await browser.newContext({viewport:{width,height},locale:'es-CL',isMobile:true,hasTouch:true,reducedMotion:'no-preference'});await context.addInitScript(mockNative);
  const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'});
  await page.locator('#app').waitFor({state:'visible'});await page.evaluate(()=>document.fonts.ready);
  const first=await mainInspect(page);assert.equal(first.status.background.renderer,'school31-svg-wave');assert(first.status.background.running);assert.equal(first.svgCount,1);assert.equal(first.duration,'14s');assert.equal(first.fill,'#de424c');assert.equal(first.filter,'22');assert.equal(first.background,'rgb(185, 28, 36)');assert.equal(first.beforeAnimation,'none');assert.equal(first.after,'none');assert(first.header.height>=148&&first.header.height<=181);assert(first.scrollWidth<=width+1);assert.equal(first.pageTransform,'none');
  // menu-v15.css deliberately centers the fixed bar with translateX(-50%).
  // Preserve that matrix; only an additional entrance translation is forbidden.
  assert.equal(first.navPosition,'fixed');assert.deepEqual({a:first.navMatrix.a,b:first.navMatrix.b,c:first.navMatrix.c,d:first.navMatrix.d,f:first.navMatrix.f},{a:1,b:0,c:0,d:1,f:0});assert(Math.abs(first.navMatrix.e+first.navBox.width/2)<1);assert(Math.abs(first.navBox.x+first.navBox.width/2-width/2)<1);navBaselines.set(page,first.navTransform);
  const seek=async time=>page.evaluate(async time=>{const svg=document.querySelector('.school31-wave');svg.pauseAnimations();svg.setCurrentTime(time);await new Promise(resolve=>requestAnimationFrame(resolve));const p=svg.querySelector('path').getPointAtLength(260);return{x:p.x,y:p.y};},time);
  const clip={x:2,y:12,width:20,height:Math.floor(first.header.height)-24};
  const a=await seek(0),imageA=await page.screenshot({clip});const b=await seek(7),imageB=await page.screenshot({clip});
  assert(Math.abs(a.y-b.y)>5,'The actual SVG path must morph, not only its reported clock.');assert.notEqual(digest(imageA),digest(imageB),'The red wave must visibly change.');
  const later=await mainInspect(page);assert.deepEqual(first.logo,later.logo);assert.deepEqual(first.header,later.header);
  await page.evaluate(()=>document.querySelector('.school31-wave').unpauseAnimations());await page.screenshot({path:path.join(out,'inicio-onda-'+width+'.png')});
  const entry=await navigate(page,'.menu15-tile[data-page="examenes"]','examenes');assert.equal(entry.route,'examenes');assert(entry.panels.includes('family31-menu-in'));assert.equal(entry.container,'none');assert.equal(entry.nav,first.navTransform);
  await page.waitForTimeout(390);assert.equal(await page.locator('.family31-menu-enter').count(),0);
  const inner=await page.locator('.family16-header').evaluate(h=>({after:getComputedStyle(h,'::after').display,name:getComputedStyle(h,'::before').animationName,status:AppSchoolingBackground.status()}));assert.equal(inner.after,'none');assert.equal(inner.name,'school29-red-tones');assert.notEqual(inner.status.renderer,'school31-svg-wave');
  await page.locator('[data-school-help]').first().click();await page.locator('.family17-contact-dialog').waitFor();
  const font=await page.locator('.family17-contact-dialog').evaluate(dialog=>({body:getComputedStyle(document.querySelector('.page-content')).fontFamily,dialog:getComputedStyle(dialog).fontFamily,children:[...dialog.querySelectorAll('h2,p,a,strong,span,button')].map(el=>getComputedStyle(el).fontFamily)}));
  assert.equal(font.dialog,font.body);assert(font.children.every(f=>f===font.body));await page.locator('[data-school-close]').click();
  await navigate(page,'.mobile-nav [data-page="inicio"]','inicio');await navigate(page,'.menu15-tile[data-page="recursos"]','recursos');const studyEntry=await navigate(page,'.family16-resource-link[data-page="estrategias"]','estrategias');assert.equal(studyEntry.route,'estrategias');assert(studyEntry.panels.includes('family31-menu-in'));
  const study=await page.locator('.family16-strategies .family16-group').evaluateAll(groups=>groups.map(group=>{const summary=group.querySelector(':scope>summary');return{background:getComputedStyle(summary).backgroundColor,text:getComputedStyle(summary.querySelector('strong')).color,small:getComputedStyle(summary.querySelector('small')).color,icon:getComputedStyle(summary.querySelector('svg')).color,body:getComputedStyle(group.querySelector('.family16-group-body')).backgroundColor};}));
  assert(study.length>=3);study.forEach(group=>{assert.equal(group.background,'rgb(185, 28, 36)');assert.equal(group.text,'rgb(255, 255, 255)');assert.equal(group.small,'rgb(255, 255, 255)');assert.equal(group.icon,'rgb(255, 255, 255)');assert.equal(group.body,'rgb(255, 255, 255)');});
  await page.locator('.family16-strategies .family16-group>summary').first().click();await page.waitForTimeout(390);assert.equal(await page.locator('.family16-strategies .family16-group[open]').count(),1);await page.screenshot({path:path.join(out,'estrategias-'+width+'.png')});
  await navigate(page,'.mobile-nav [data-page="inicio"]','inicio');await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(35);const reduced=await mainInspect(page);assert.equal(reduced.status.background.running,false);assert.equal(reduced.status.background.reducedMotion,true);assert.equal(reduced.status.activeEntries,0);assert.equal(await page.locator('.school31-wave').evaluate(svg=>svg.animationsPaused()),true);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(35);assert.equal((await mainInspect(page)).status.background.running,true);
  // A deterministic visibility callback fixture verifies pause/resume without
  // depending on headless window-manager background-tab behavior.
  const hidden=await page.evaluate(async()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));await Promise.resolve();return AppSchoolingVisual31.status().background;});assert.equal(hidden.running,false);assert.equal(hidden.hidden,true);
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(20);assert.equal((await mainInspect(page)).status.background.running,true);
  report.viewports.push({width,height,header:first.header,logo:first.logo,navBaseline:{transform:first.navTransform,matrix:first.navMatrix,box:first.navBox},main:first.status.background,waveGeometry:{a,b},menuEntry:entry,helpFonts:font,studyGroups:study.length,reduced:reduced.status.background,syntheticHidden:hidden});await context.close();
 }
 assert.deepEqual(errors,[]);report.checks.push('Integrated HTML only: no replacement CSS/JS injection.','Main header keeps its approved compact geometry, base red and still logo; a blurred lighter-red SVG band visibly morphs over 14 seconds.','Main/menu transitions affect content panels for 280 ms, never the fixed navigation or page container; secondary header keeps the approved treatment.','Manzanin help matches the ordinary app Arial family; main study categories are red with white type/icons and white reading bodies.','Reduced-motion preference and visibility callback pause the wave, and normal visibility/preference resumes it.');report.success=true;
})().catch(error=>{report.error=error.stack;process.exitCode=1;}).finally(async()=>{report.errors=errors;fs.writeFileSync(path.join(out,'visual31-report.json'),JSON.stringify(report,null,2));await browser?.close();server.close();console.log(JSON.stringify(report));});
