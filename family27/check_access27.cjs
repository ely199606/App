'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const args=process.argv.slice(2),arg=(n,d)=>args.includes(n)?args[args.indexOf(n)+1]:d;
const root=path.join(path.resolve(arg('--project','/workspace/dec8/AppSchooling_AndroidStudio_2_7')),'app/src/main/assets/www');
const out=path.resolve(arg('--out','/workspace/dec8/qa-access26'));fs.mkdirSync(out,{recursive:true});
const report={version:'2.7.0',mock_native_bridge:true,physical_device_tested:false,success:false,checks:[]},errors=[];
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return;}const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.ttf':'font/ttf','.json':'application/json'};res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
let browser;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:390,height:760},locale:'es-CL',isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  const version='2026-12-08.2';let account='a',authorized=true,enrollment=false;
  const db=()=>JSON.parse(localStorage.getItem('qaPrivacy26')||'{}'),entry=()=>db()[account]||{};
  window.__initialRequests=[];window.__privacyCalls=[];window.__usage=[];window.__resetRequests=[];
  const status=()=>({configured:true,authorized,usable:authorized&&!enrollment&&entry().accepted===version,privacyRequired:authorized&&!enrollment&&entry().accepted!==version,passwordChangeRequired:authorized&&enrollment,privacyVersion:version,researchOptIn:authorized&&entry().research===true,email:account+'@example.invalid',busy:false,error:''});
  const emit=()=>document.dispatchEvent(new CustomEvent('appschooling:access-status',{detail:status()}));
  const save=(value)=>{const d=db();d[account]={...entry(),...value};localStorage.setItem('qaPrivacy26',JSON.stringify(d));emit();};
  window.__privacyAccount=id=>{account=id;authorized=true;emit();};
  window.__setEnrollment=()=>{account='pending';authorized=true;enrollment=true;emit();};
  window.AppSchoolingNative={getInitialPasswordStatus:()=>JSON.stringify({busy:false,success:false,error:''}),completeInitialPassword:value=>{window.__initialRequests.push({length:value.length});enrollment=false;save({accepted:null,research:false});},refreshInitialPasswordStatus:()=>{},requestPasswordReset:email=>{window.__resetRequests.push(email);document.dispatchEvent(new CustomEvent('appschooling:password-reset-status',{detail:{busy:false,success:true,message:'Si el correo corresponde a una cuenta registrada, recibirá un enlace. Revise correo no deseado.'}}));},getAccessStatus:()=>JSON.stringify(status()),getPrivacyStatus:()=>JSON.stringify(status()),signIn:()=>{authorized=true;emit();},signOut:()=>{authorized=false;emit();},
   acceptPrivacy:(v,r)=>{window.__privacyCalls.push({type:'accept',version:v,research:r});if(v===version)save({accepted:v,research:r===true});},
   declinePrivacy:()=>{window.__privacyCalls.push({type:'decline'});authorized=false;emit();},
   setResearchConsent:r=>{window.__privacyCalls.push({type:'research',value:r});if(!r)window.__usage=[];save({research:r===true});},
   recordUsage:code=>{if(status().usable&&status().researchOptIn)window.__usage.push(code);},
   getNoticeStatus:()=>JSON.stringify({configured:true,permission:'denied',enabled:false,registration:'off'}),getNotices:()=>JSON.stringify([]),markNoticeRead:()=>{},markAllNoticesRead:()=>{},syncStudyReminders:()=>{},applyReminders:()=>{},requestNoticePermission:()=>{},openNoticeSettings:()=>{}};
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('.privacy26-dialog').waitFor();
 assert.equal(await page.locator('#app').isVisible(),false);assert.equal(await page.locator('#app').evaluate(e=>e.inert),true);
 assert.equal(await page.locator('#privacy26-research').isChecked(),false);
 assert.equal(await page.locator('.privacy26-actions button').count(),2);
 const rights=page.locator('.privacy26-detail').filter({has:page.locator('summary', {hasText:'Sus derechos y cómo contactarnos'})});
 await rights.locator(':scope > summary').click();
 await rights.locator('a[href="mailto:investigacion@colegiovirtualdechile.cl"]').waitFor({state:'visible'});
 assert.match(await rights.innerText(),/investigacion@colegiovirtualdechile.cl/);
 const action=await page.locator('[data-privacy26="accept"]').boundingBox();assert(action&&action.y+action.height<=760&&action.width>80,'Decision controls are on screen');
 assert.deepEqual(await page.evaluate(()=>window.__usage),[]);report.checks.push('First authorized use is locked; optional research unchecked; both choices visible; no usage recorded.');
 await page.screenshot({path:path.join(out,'privacy-first-use-390.png')});
 await page.keyboard.press('Escape');assert.equal(await page.locator('.privacy26-dialog').isVisible(),true,'Mandatory notice cannot silently dismiss');
 await page.locator('[data-privacy26="decline"]').click();await page.locator('#school-access').waitFor({state:'visible'});assert.equal(await page.locator('#app').isVisible(),false);assert.equal(await page.locator('.privacy26-dialog').count(),0);report.checks.push('No acepto returns to sign-in and does not grant access.');
 await page.locator('[data-school-recover]').click();await page.locator('.password26-overlay').waitFor();await page.locator('#password26-email').fill('family@example.invalid');await page.locator('.password26-send').click();await page.waitForFunction(()=>window.__resetRequests.length===1);assert.match(await page.locator('.password26-status').textContent(),/Si el correo/);assert.equal(await page.locator('.password26-send').isDisabled(),true);await page.evaluate(()=>window.AppSchoolingAccess.back());assert.equal(await page.locator('.password26-overlay').count(),0);assert.equal(await page.locator('#app').isVisible(),false);report.checks.push('Forgot password requests one email, shows a generic confirmation and returns to sign-in without granting access.');
 await page.locator('#access20-email').fill('a@example.invalid');await page.locator('#access20-password').fill('fixture-password');await page.locator('.access20-submit').click();await page.locator('.privacy26-dialog').waitFor();
 await page.locator('[data-privacy26="accept"]').click();await page.locator('#app').waitFor({state:'visible'});
 assert.equal(await page.locator('.privacy26-dialog').count(),0);assert.deepEqual(await page.evaluate(()=>window.__privacyCalls.find(x=>x.type==='accept')), {type:'accept',version:'2026-12-08.2',research:false});
 await page.locator('[data-action="go"][data-page="recursos"]').first().click();await page.waitForFunction(()=>document.documentElement.dataset.appPage==='recursos');
 assert.deepEqual(await page.evaluate(()=>window.__usage),[]);report.checks.push('Acceptance without research grants core access and records no research.');
 await page.reload();await page.locator('#app').waitFor({state:'visible'});assert.equal(await page.locator('.privacy26-dialog').count(),0);report.checks.push('Same-account persisted acknowledgment is reused after reload.');
 await page.locator('[data-action="go"][data-page="ajustes"]').first().click();await page.locator('.privacy26-settings [data-privacy26="review"]').click();await page.locator('.privacy26-dialog').waitFor();assert.equal(await page.locator('#privacy26-research').isChecked(),false);
 await page.locator('#privacy26-research').check();await page.locator('[data-privacy26="accept"]').click();
 await page.locator('[data-action="go"][data-page="inicio"]').first().click();await page.locator('[data-action="go"][data-page="recursos"]').first().click();await page.waitForFunction(()=>window.__usage.includes('section_recursos'));
 const usage=await page.evaluate(()=>window.__usage);assert(usage.every(x=>/^(section_(examenes|avisos|academia|boletines|planner|recursos|estrategias|familia|ajustes)|strategy_open|bulletin_open)$/.test(x)));report.checks.push('Separate explicit opt-in enables strictly named category counts.');
 await page.locator('[data-action="go"][data-page="ajustes"]').first().click();await page.locator('[data-privacy26="withdraw"]').click();
 await page.locator('[data-action="go"][data-page="inicio"]').first().click();await page.locator('[data-action="go"][data-page="recursos"]').first().click();assert.deepEqual(await page.evaluate(()=>window.__usage),[]);assert.equal(await page.locator('#app').isVisible(),true);report.checks.push('Withdrawal clears fixture queue and preserves core access; new navigation remains unrecorded.');
 await page.evaluate(()=>window.__privacyAccount('b'));await page.locator('.privacy26-dialog').waitFor();assert.equal(await page.locator('#privacy26-research').isChecked(),false);assert.equal(await page.locator('#app').isVisible(),false);report.checks.push('A different account receives its own notice and cannot inherit acceptance.');
 await page.setViewportSize({width:320,height:568});const small=await page.locator('[data-privacy26="accept"]').boundingBox();assert(small&&small.x>=0&&small.y+small.height<=568);await page.screenshot({path:path.join(out,'privacy-first-use-320.png')});
 await page.setViewportSize({width:390,height:760});await page.evaluate(()=>window.__setEnrollment());await page.locator('.enrollment27-overlay').waitFor();assert.equal(await page.locator('#app').isVisible(),false);await page.evaluate(()=>window.AppSchoolingAccess.back());assert.equal(await page.locator('.enrollment27-overlay').isVisible(),true);await page.locator('#enrollment27-password').fill('personal-fixture-password');await page.locator('#enrollment27-confirm').fill('does-not-match');await page.locator('#enrollment27-form button').click();assert.equal(await page.evaluate(()=>window.__initialRequests.length),0);await page.locator('#enrollment27-confirm').fill('personal-fixture-password');await page.locator('#enrollment27-form button').click();await page.waitForFunction(()=>window.__initialRequests.length===1);await page.locator('.enrollment27-overlay').waitFor({state:'detached'});await page.locator('.privacy26-dialog').waitFor();assert.equal(await page.locator('#privacy26-research').isChecked(),false);report.checks.push('Pending enrollments cannot enter before changing the initial password; mismatch makes no native request, success advances to privacy.');
 assert.deepEqual(errors,[]);report.success=true;
})().catch(e=>{report.error=e.stack;process.exitCode=1;}).finally(async()=>{report.errors=errors;fs.writeFileSync(path.join(out,'privacy-report.json'),JSON.stringify(report,null,2));await browser?.close();server.close();console.log(JSON.stringify(report));});
