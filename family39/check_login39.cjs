'use strict';
// Full app integration with a synthetic native bridge. No Firebase accounts,
// email delivery, device tokens or production services are used by this test.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const args=process.argv.slice(2),arg=(name,fallback)=>args.includes(name)?args[args.indexOf(name)+1]:fallback;
const project=path.resolve(arg('--project','/workspace/dec8/AppSchooling_AndroidStudio_2_11'));
const root=path.join(project,'app/src/main/assets/www'),out=path.resolve(arg('--out','/workspace/dec8/qa39-login'));
const integrated=args.includes('--integrated'),baseline=args.includes('--baseline');
fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(!integrated&&!baseline){
 const css=fs.readFileSync(arg('--css',path.join(__dirname,'login39.css')),'utf8');
 html=html.replace('</head>','<style data-source="login39.css">'+css+'</style></head>');
}
const report={success:false,integrated,baseline,mock_native_bridge:true,physical_device_tested:false,android_ime_simulated_by_viewport_resize:true,actual_native_or_firebase:false,checks:[],viewports:[],screenshots:[]},errors=[];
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
 if(integrated)assert.match(html,/<style data-source="login39\.css">/,'The integrated artifact must already contain login39.css.');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [width,height,keyboardHeight] of [[320,568,300],[390,760,420]]){
  const context=await browser.newContext({viewport:{width,height},locale:'es-CL',isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   const blank=()=>({configured:true,authorized:false,usable:false,busy:false,error:'',email:'',privacyRequired:false,passwordChangeRequired:false,levels:[],levelsKnown:false});
   let state=blank();window.__login39Signins=0;window.__login39Offers=0;
   window.__login39Emit=update=>{state={...state,...update};document.dispatchEvent(new CustomEvent('appschooling:access-status',{detail:{...state}}));};
   window.AppSchoolingNative={
    getAccessStatus:()=>JSON.stringify(state),getPrivacyStatus:()=>JSON.stringify({accepted:state.usable,version:'2026-12-08.3',researchOptIn:false}),getInitialPasswordStatus:()=>JSON.stringify({}),
    signIn:()=>window.__login39Signins++,signOut:()=>{state=blank();window.__login39Emit({});},
    acceptPrivacy:()=>window.__login39Emit({privacyRequired:false,usable:true,busy:false}),declinePrivacy:()=>window.AppSchoolingNative.signOut(),setResearchConsent:()=>{},
    offerNoticePermission:()=>window.__login39Offers++,getNoticeStatus:()=>JSON.stringify({configured:true,permission:'granted',enabled:true,registration:'active'}),
    getNotices:()=>JSON.stringify([]),markNoticeRead:()=>{},markAllNoticesRead:()=>{},syncStudyReminders:()=>{},applyReminders:()=>{},requestNoticePermission:()=>{},openNoticeSettings:()=>{},requestPasswordReset:()=>{},recordUsage:()=>{}
   };
  });
  const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'});
  const geometry=()=>page.evaluate(()=>{
   const rect=selector=>{const el=document.querySelector(selector),r=el.getBoundingClientRect();return {x:r.left,y:r.top+window.scrollY,right:r.right,bottom:r.bottom+window.scrollY,width:r.width,height:r.height};};
   return {viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,
    hero:rect('.header22-access-hero'),logo:rect('.header22-access-hero .access20-logo'),card:rect('.access20-card'),title:rect('.access20-card h1'),intro:rect('.access20-intro'),
    emailLabel:rect('label[for="access20-email"]'),email:rect('#access20-email'),passwordLabel:rect('label[for="access20-password"]'),password:rect('#access20-password'),show:rect('.access20-show'),submit:rect('.access20-submit'),recover:rect('.access20-recover'),help:rect('.access20-help')};
  });
  const assertGeometry=async phase=>{
   const g=await geometry();report.viewports.push({phase,...g});
   assert(g.scrollWidth<=width+1,phase+': no horizontal overflow');
   assert(g.card.y>=g.hero.bottom+8,phase+': the credential card must follow the header, with a gap rather than a negative overlap; '+JSON.stringify({hero:g.hero,card:g.card}));
   assert(g.logo.y>=g.hero.y-1&&g.logo.bottom<=g.hero.bottom+1,phase+': the original logo stays inside its header');
   assert(g.card.y>=g.logo.bottom+8,phase+': logo and credential card never intersect');
   assert(g.title.y>=g.card.y+14&&g.title.bottom<=g.intro.y+1,phase+': card title and introductory copy do not intersect');
   for(const key of ['title','intro','emailLabel','email','passwordLabel','password','show','submit','recover','help']){
    const r=g[key];assert(r.x>=g.card.x-1&&r.right<=g.card.right+1,phase+': '+key+' stays within the card');
   }
   for(const [a,b] of [['emailLabel','email'],['email','passwordLabel'],['passwordLabel','password'],['password','submit'],['submit','recover'],['recover','help']])assert(g[a].bottom<=g[b].y+1,phase+': '+a+' and '+b+' do not intersect');
   assert(g.password.right+4<=g.show.x,phase+': the show-password button does not cover the input');
   assert(g.email.height>=48&&g.password.height>=48&&g.submit.height>=48,phase+': touch controls remain usable');
   return g;
  };
  const gates=()=>page.evaluate(()=>{
   const app=document.getElementById('app'),login=document.getElementById('school-access');
   const visible=el=>!!el&&getComputedStyle(el).display!=='none'&&el.getClientRects().length>0;
   return {surface:document.documentElement.dataset.schoolSurface,appVisible:visible(app),loginVisible:visible(login),appInert:app.inert,loginInert:login.inert,focusedLogin:login.contains(document.activeElement),dialogs:[...document.querySelectorAll('.privacy26-overlay')].filter(visible).length};
  });
  assert.equal(await page.locator('#access20-email').inputValue(),'','No family email is prefilled.');
  assert.equal(await page.locator('#access20-password').inputValue(),'');
  let state=await gates();assert(state.loginVisible&&!state.appVisible&&!state.loginInert&&state.appInert&&state.dialogs===0);
  await assertGeometry('full-'+width);
  const screenshot=async name=>{await page.screenshot({path:path.join(out,name)});report.screenshots.push(name);};
  await screenshot('login-'+width+'x'+height+'.png');
  await page.locator('#access20-password').focus();
  await page.setViewportSize({width,height:keyboardHeight});await page.waitForTimeout(60);
  const compact=await assertGeometry('keyboard-'+width);assert(compact.hero.height<=110,'The keyboard-height viewport receives the compact header.');
  const reachable=[];
  for(const selector of ['#access20-email','#access20-password','.access20-submit','.access20-recover']){
   const control=page.locator(selector);await control.scrollIntoViewIfNeeded();
   if(selector.startsWith('#'))await control.focus();
   const r=await control.evaluate(el=>{
    const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,viewportHeight:innerHeight,hit:document.elementsFromPoint(x,y).some(node=>node===el||el.contains(node))};
   });
   assert(r.top>=-1&&r.bottom<=keyboardHeight+1&&r.left>=-1&&r.right<=width+1&&r.hit,'The keyboard viewport can scroll '+selector+' fully into view without an overlapping layer: '+JSON.stringify(r));reachable.push({selector,...r});
  }
  report.viewports.push({phase:'reachable-'+width,width,height:keyboardHeight,controls:reachable});
  await page.locator('#access20-email').fill('family-login39@example.invalid');await page.locator('#access20-password').fill('synthetic-fixture-password');
  await page.locator('.access20-show').click();assert.equal(await page.locator('#access20-password').getAttribute('type'),'text');
  await page.locator('.access20-show').click();assert.equal(await page.locator('#access20-password').getAttribute('type'),'password');
  await page.locator('.access20-submit').scrollIntoViewIfNeeded();await screenshot('keyboard-submit-'+width+'x'+keyboardHeight+'.png');
  await page.locator('#access20-password').focus();await page.locator('.access20-form').evaluate(form=>form.requestSubmit());
  state=await gates();assert(!state.appVisible&&!state.focusedLogin&&state.dialogs===0);assert.equal(await page.evaluate(()=>window.__login39Signins),1);
  await page.evaluate(()=>window.__login39Emit({authorized:true,usable:false,busy:false,privacyRequired:true,email:'family-login39@example.invalid',levels:['basico_1','basico_4'],levelsKnown:true}));
  await page.locator('.privacy26-dialog').waitFor();state=await gates();assert.equal(state.surface,'privacy');assert(!state.appVisible&&!state.loginVisible&&state.appInert&&state.loginInert&&state.dialogs===1);
  assert.equal(await page.locator('#privacy26-research').isChecked(),false);assert.match(await page.locator('.privacy26-reading p').first().evaluate(el=>getComputedStyle(el).fontFamily),/Georgia|serif/);
  assert.equal(await page.locator('.privacy26-reading p').first().evaluate(el=>getComputedStyle(el).textAlign),'justify');
  // An actual Android blur dismisses the IME; restore the unobstructed viewport.
  await page.setViewportSize({width,height});await page.locator('[data-privacy26="accept"]').click();await page.locator('#app').waitFor({state:'visible'});
  state=await gates();assert.equal(state.surface,'app');assert(state.appVisible&&!state.loginVisible&&!state.appInert&&state.loginInert&&!state.focusedLogin&&state.dialogs===0);
  assert.equal(await page.evaluate(()=>window.__login39Offers),1);assert.equal(await page.locator('#access20-password').inputValue(),'');
  await page.locator('.mobile-nav [data-page="ajustes"]').click();assert.match(await page.locator('.school29-account-levels').innerText(),/1° básico, 4° básico/);
  await page.locator('[data-school-signout]').click();await page.locator('#school-access').waitFor({state:'visible'});state=await gates();assert(state.loginVisible&&!state.appVisible&&!state.loginInert&&state.appInert&&state.dialogs===0);
  await page.locator('[data-school-recover]').click();await page.locator('.password26-dialog,.password26-overlay .privacy26-dialog').waitFor();assert.equal((await gates()).dialogs,1);
  await page.locator('.password26-close').click();assert.equal((await gates()).dialogs,0);
  await context.close();
 }
 assert.deepEqual(errors,[]);report.checks.push('The logo, header, card, title and credential controls have no geometric intersection at 320×568 and 390×760.','Resizing an already-focused form to 320×300 and 390×420 simulates the Android IME; email, password, submit and recovery remain reachable by ordinary page scrolling.','Password visibility and recovery preserve their existing selectors and behavior; login → privacy → app → signout retains exactly one active surface.','No email is prefilled, no actual account is used, optional research remains unchecked, and formal justified privacy typography is unchanged.');report.success=true;
})().catch(error=>{report.error=error.stack;process.exitCode=1;}).finally(async()=>{report.errors=errors;fs.writeFileSync(path.join(out,'login39-report.json'),JSON.stringify(report,null,2));await browser?.close();server.close();console.log(JSON.stringify(report));});
