'use strict';
// App-only integration QA. All native/Firebase results below are synthetic.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const args=process.argv.slice(2),arg=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;
const project=path.resolve(arg('--project','/workspace/dec8/AppSchooling_AndroidStudio_2_10'));
const root=path.join(project,'app/src/main/assets/www'),out=path.resolve(arg('--out','/workspace/dec8/qa31-login'));
const baseline=args.includes('--baseline'),integrated=args.includes('--integrated');fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(!baseline&&!integrated){
 const access=fs.readFileSync(arg('--access',path.join(__dirname,'access20.js')),'utf8');
 html=html.replace(/(<script data-source="access20\.js">)[\s\S]*?(<\/script>)/,(_,start,end)=>start+'\n'+access+'\n'+end);
 const css=fs.readFileSync(arg('--css',path.join(__dirname,'login31.css')),'utf8');
 html=html.replace('</head>','<style data-source="login31.css">'+css+'</style></head>');
}
const report={success:false,baseline,integrated,mock_native_bridge:true,physical_device_tested:false,checks:[],viewports:[]},errors=[];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/'||p==='/index.html'){res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
 const f=path.resolve(root,'.'+decodeURIComponent(p));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
let browser;
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [width,height] of [[320,568],[390,760]]){
  const context=await browser.newContext({viewport:{width,height},locale:'es-CL',isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   const blank=()=>({configured:true,authorized:false,usable:false,busy:false,error:'',email:'',privacyRequired:false,passwordChangeRequired:false,levels:[],levelsKnown:false});
   let state=blank();window.__offers31=0;window.__signin31=[];window.__ready31=0;window.__locked31=0;window.__throw31=false;
   document.addEventListener('appschooling:access-ready',()=>window.__ready31++);
   document.addEventListener('appschooling:access-locked',()=>window.__locked31++);
   window.__emit31=update=>{state={...state,...update};document.dispatchEvent(new CustomEvent('appschooling:access-status',{detail:{...state}}));};
   window.AppSchoolingNative={
    getAccessStatus:()=>JSON.stringify(state),getPrivacyStatus:()=>JSON.stringify({accepted:state.usable,version:'2026-12-08.3',researchOptIn:false}),getInitialPasswordStatus:()=>JSON.stringify({}),
    signIn:(email,password)=>{window.__signin31.push({email,password});if(window.__throw31)throw Error('Synthetic network failure');},
    signOut:()=>{state=blank();window.__emit31({});},acceptPrivacy:()=>window.__emit31({privacyRequired:false,usable:true}),declinePrivacy:()=>window.AppSchoolingNative.signOut(),
    setResearchConsent:()=>{},offerNoticePermission:()=>window.__offers31++,getNoticeStatus:()=>JSON.stringify({configured:true,permission:'granted',enabled:true,registration:'active'}),
    getNotices:()=>JSON.stringify([]),markNoticeRead:()=>{},markAllNoticesRead:()=>{},syncStudyReminders:()=>{},applyReminders:()=>{},requestNoticePermission:()=>{},openNoticeSettings:()=>{},requestPasswordReset:()=>{},recordUsage:()=>{}
   };
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'});
  const emit=async status=>{await page.evaluate(update=>window.__emit31(update),status);await page.waitForTimeout(35);};
  const inspect=()=>page.evaluate(()=>{
   const visible=el=>!!el&&getComputedStyle(el).display!=='none'&&el.getClientRects().length>0;
   const app=document.getElementById('app'),login=document.getElementById('school-access'),focus=document.activeElement;
   return {appVisible:visible(app),loginVisible:visible(login),appInert:app.inert,loginInert:login.inert,appAria:app.getAttribute('aria-hidden'),loginAria:login.getAttribute('aria-hidden'),dialogs:[...document.querySelectorAll('.privacy26-overlay')].filter(visible).map(d=>d.querySelector('h2')?.textContent),focusedLogin:login.contains(focus),focusedApp:app.contains(focus),activeTag:focus.tagName,activeId:focus.id,scrollWidth:document.documentElement.scrollWidth,route:document.documentElement.dataset.appPage};
  });
  const expectGate=async kind=>{
   const g=await inspect();assert(g.scrollWidth<=width+1,JSON.stringify(g));
   if(kind==='login'){assert(g.loginVisible&&!g.appVisible,JSON.stringify(g));assert(!g.loginInert&&g.appInert,JSON.stringify(g));assert.equal(g.dialogs.length,0);}
   else if(kind==='app'){assert(g.appVisible&&!g.loginVisible,JSON.stringify(g));assert(!g.appInert&&g.loginInert,JSON.stringify(g));assert(!g.focusedLogin,JSON.stringify(g));assert.equal(g.dialogs.length,0);}
   else {assert(!g.appVisible&&!g.loginVisible,JSON.stringify(g));assert(g.appInert&&g.loginInert,JSON.stringify(g));assert.equal(g.dialogs.length,1,JSON.stringify(g));assert.match(g.dialogs[0],kind==='enrollment'?/contraseña personal/:/Antes de comenzar/);assert(!g.focusedLogin);}
   return g;
  };
  await expectGate('login');
  const enter=async()=>{await page.locator('#access20-email').fill('family-fixture@example.invalid');await page.locator('#access20-password').fill('fixture-password-31');await page.locator('#access20-password').focus();await page.locator('.access20-form').evaluate(form=>form.requestSubmit());};
  await enter();assert.equal(await page.locator('.access20-form').getAttribute('aria-busy'),'true');assert.equal((await inspect()).focusedLogin,false);assert.equal((await inspect()).appVisible,false);if(!baseline)assert(await page.locator('[data-school-recover]').isDisabled());
  await emit({busy:false,error:'No fue posible verificar la cuenta.'});await expectGate('login');assert.equal(await page.locator('#access20-password').inputValue(),'');
  await page.locator('.privacy26-login-link').click();await page.locator('.privacy26-dialog').waitFor();assert((await inspect()).loginInert);
  // A restore callback may arrive while the pre-login privacy preview is open.
  // Baseline leaves that preview and the initial-password gate simultaneously open.
  await emit({authorized:true,email:'family-fixture@example.invalid',uid:'fixture-uid-a',passwordChangeRequired:true,privacyRequired:false,usable:false,error:''});
  await expectGate('enrollment');
  await page.locator('#enrollment27-password').fill('personal-fixture-password');
  await emit({busy:true});assert.equal(await page.locator('#enrollment27-password').inputValue(),'personal-fixture-password');await expectGate('enrollment');
  await emit({busy:false,passwordChangeRequired:false,privacyRequired:true,usable:false});
  await expectGate('privacy');assert.equal(await page.locator('#privacy26-research').isChecked(),false);
  assert.match(await page.locator('.privacy26-reading p').first().evaluate(p=>getComputedStyle(p).fontFamily),/Georgia|serif/);
  assert.equal(await page.locator('.privacy26-reading p').first().evaluate(p=>getComputedStyle(p).textAlign),'justify');
  await page.locator('[data-privacy26="accept"]').click();await page.waitForTimeout(40);await expectGate('app');assert.equal(await page.locator('#access20-password').inputValue(),'');assert.equal(await page.evaluate(()=>window.__offers31),1);
  await page.locator('.mobile-nav [data-page="ajustes"]').click();
  await emit({levels:['basico_1','basico_4'],levelsKnown:true});assert.match(await page.locator('.school29-account-levels').innerText(),/1° básico, 4° básico/);assert.equal(await page.locator('.access20-account input,.access20-account select').count(),0);
  await page.evaluate(()=>{const button=document.createElement('button');button.dataset.privacy26='review';button.id='fixture31-review';button.textContent='Review';document.getElementById('app').appendChild(button);button.click();});
  await page.locator('.privacy26-dialog').waitFor();assert((await inspect()).appInert);
  await emit({uid:'fixture-uid-b',email:'other-fixture@example.invalid',authorized:true,usable:true,privacyRequired:false});
  await expectGate('app');assert.equal((await inspect()).route,'inicio');assert.equal(await page.evaluate(()=>window.__ready31),2);assert.equal(await page.evaluate(()=>window.__locked31),1);
  await page.locator('.mobile-nav [data-page="ajustes"]').click();await page.locator('[data-school-signout]').click();await expectGate('login');
  await page.locator('[data-school-recover]').click();await page.locator('#password26-email').focus();assert((await inspect()).loginInert);
  await emit({uid:'fixture-uid-b',email:'other-fixture@example.invalid',authorized:true,usable:true,privacyRequired:false});
  await expectGate('app');assert.equal(await page.locator('.password26-overlay').count(),0);assert.notEqual((await inspect()).activeTag,'INPUT');
  await emit({authorized:false,usable:false,uid:'',email:''});await expectGate('login');
  await page.evaluate(()=>window.__throw31=true);await enter();await expectGate('login');assert.equal(await page.locator('#access20-password').inputValue(),'');assert.match(await page.locator('.access20-status').innerText(),/Vuelve a intentarlo/);
  // Contradictory/stale flags still must not produce concurrent gates.
  await emit({authorized:true,usable:false,passwordChangeRequired:true,privacyRequired:true,email:'fixture-both@example.invalid',uid:'fixture-both'});await expectGate('enrollment');
  await emit({authorized:false,usable:false,passwordChangeRequired:false,privacyRequired:false,email:'',uid:''});await expectGate('login');
  assert.equal(await page.evaluate(()=>window.__signin31[0].password),'fixture-password-31');
  report.viewports.push({width,height,result:'login, busy, error, password gate, privacy, app, account switch, signout, recovery and reauthentication passed'});
  await page.screenshot({path:path.join(out,'login-'+width+'.png')});await context.close();
 }
 assert.deepEqual(errors,[]);report.checks.push('Exactly one active gate across credentials → temporary password → privacy → app, including asynchronous account restore while a privacy preview is open.','The outgoing credential field loses focus before the app appears; busy, auth errors, recovery, logout and account changes do not retain a form, menu or obsolete dialog.','Initial-password inputs remain intact during repeated busy status, account levels stay read-only, and the formal justified privacy notice is preserved.');report.success=true;
})().catch(error=>{report.error=error.stack;process.exitCode=1;}).finally(async()=>{report.errors=errors;fs.writeFileSync(path.join(out,'login31-report.json'),JSON.stringify(report,null,2));await browser?.close();server.close();console.log(JSON.stringify(report));});
