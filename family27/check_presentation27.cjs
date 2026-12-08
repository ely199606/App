/* Exercise the integrated local APK page; external video responses are fixtures, never real requests. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const args=process.argv.slice(2),arg=(n,d)=>args.includes(n)?args[args.indexOf(n)+1]:d;
const project=path.resolve(arg('--project','/workspace/dec8/AppSchooling_AndroidStudio_2_7'));
const root=path.join(project,'app/src/main/assets/www'),out=path.resolve(arg('--out','/workspace/dec8/qa-presentation27'));fs.mkdirSync(out,{recursive:true});
const report={success:false,mock_native_bridge:true,real_youtube_playback_tested:false,checks:[],screenshots:[]},errors=[];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ttf':'font/ttf','.json':'application/json'};
const server=http.createServer((req,res)=>{let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);});
let browser;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:390,height:760},locale:'es-CL',isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  const status={configured:true,authorized:true,usable:true,privacyRequired:false,privacyVersion:'2026-12-08.2',researchOptIn:false,busy:false,email:'presentation-qa@example.invalid',error:''};
  window.__schoolVideos=[];
  window.AppSchoolingNative={getAccessStatus:()=>JSON.stringify(status),getPrivacyStatus:()=>JSON.stringify({accepted:true,version:status.privacyVersion,researchOptIn:false}),openSchoolVideo:id=>window.__schoolVideos.push(id),signIn:()=>{},signOut:()=>{},getNotices:()=>JSON.stringify([]),getNoticeStatus:()=>JSON.stringify({configured:true,permission:'denied',enabled:false,registration:'off'}),syncStudyReminders:()=>{},applyReminders:()=>{},markNoticeRead:()=>{},markAllNoticesRead:()=>{},requestNoticePermission:()=>{},openNoticeSettings:()=>{}};
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 let youtubeRequests=0;
 await context.route(/https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\//,async route=>{youtubeRequests++;await route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html><body><button>Fixture de video</button></body></html>'});});
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'networkidle'});await page.locator('#app').waitFor({state:'visible'});
 const homeHeader=await page.locator('.family16-header').evaluate(h=>({mask:getComputedStyle(h.querySelector('.header22-wave')).maskImage,after:getComputedStyle(h,'::after').backgroundImage,height:parseFloat(getComputedStyle(h,'::after').height)}));
 assert.equal(homeHeader.mask,'none');assert.match(homeHeader.after,/data:image\/svg\+xml/);assert(homeHeader.height>=24&&homeHeader.height<=48);report.checks.push('The red header ends in an original SVG halftone and retains the animated wave without a gradient mask.');
 await page.locator('.menu15-tile[data-page="academia"]').click();await page.locator('[data-academy-action="bank"]').click();await page.locator('[data-academy-action="open"][data-academy-id="26"]').click();
 await page.locator('.video27-resource').waitFor();
 const paragraph=page.locator('.academy21-article-section:not([hidden]) p').filter({hasText:'homeschool'}).first();assert.equal(await paragraph.evaluate(p=>getComputedStyle(p).textAlign),'justify');
 const caption=await page.locator('.header23-section-name').evaluate(p=>getComputedStyle(p).textAlign);assert.notEqual(caption,'justify');
 assert.equal(await page.locator('.video27-resource iframe').count(),0);assert.equal(youtubeRequests,0);
 const archived=page.locator('.academy21-article-section[data-video27-archived="true"]');assert.equal(await archived.count(),1);assert.equal(await archived.isVisible(),false);assert(await archived.locator('img').count());
 const proof=JSON.parse(fs.readFileSync(path.join(root,'academy/full-source-proof.json'),'utf8')).publications.find(p=>p.id==='26');
 const original=await page.locator('.academy21-article-section').evaluateAll(nodes=>nodes.map((node,i)=>((i?node.querySelector('h2').textContent+' ':'')+[...node.children].filter(e=>e.tagName!=='H2').map(e=>e.textContent).join(' '))).join(' ').replace(/\s+/g,' ').trim());
 assert.equal(crypto.createHash('sha256').update(original).digest('hex'),proof.source_text_sha256);report.checks.push('Reading paragraphs are justified; the requested resource presentation preserves every original Word paragraph in the source archive.');
 await page.locator('[data-video27-play]').click();assert.deepEqual(await page.evaluate(()=>window.__schoolVideos),['cjkmDOE5pm8']);assert.equal(await page.locator('iframe').count(),0);assert.equal(youtubeRequests,0);report.checks.push('The native video action calls its allowlisted isolated player and creates no remote iframe in the bridged app WebView.');
 const videoId=await page.locator('.video27-resource').getAttribute('id');assert.match(videoId,/^academy21-section-\d+$/);
 await page.locator('.academy21-toc summary').click();await page.locator('[data-academy-action="section"]').last().click();await page.waitForFunction(id=>document.activeElement?.id===id,videoId);report.checks.push('The bulletin index still targets the visible audiovisual resource instead of its hidden original QR section.');
 // A normal web page can embed a player after a click. The bridge is absent in this branch.
 await page.evaluate(()=>{window.__savedNative=window.AppSchoolingNative;delete window.AppSchoolingNative;const host=document.createElement('div');host.id='video27-web-fixture';host.innerHTML=window.AppSchoolingVideo27.markup({videoId:'fb506ebswb8'});document.body.appendChild(host);});
 assert.equal(await page.locator('#video27-web-fixture iframe').count(),0);assert.equal(youtubeRequests,0);
 await page.locator('#video27-web-fixture [data-video27-play]').click();await page.waitForFunction(()=>!!document.querySelector('#video27-web-fixture iframe'));
 const iframe=page.locator('#video27-web-fixture iframe');assert.equal(await iframe.getAttribute('src'),'https://www.youtube-nocookie.com/embed/fb506ebswb8?rel=0&playsinline=1');assert.equal(await iframe.getAttribute('sandbox'),'allow-scripts allow-same-origin allow-presentation');assert.equal(await iframe.getAttribute('referrerpolicy'),'strict-origin-when-cross-origin');
 await page.waitForFunction(()=>document.querySelector('#video27-web-fixture .video27-status')?.textContent.includes('Puede iniciar'));
 assert.equal(youtubeRequests,1);await page.evaluate(()=>{document.dispatchEvent(new CustomEvent('appschooling:access-locked'));window.AppSchoolingNative=window.__savedNative;});assert.equal(await page.locator('iframe').count(),0);report.checks.push('The web player makes no external request before an explicit click, uses the privacy-enhanced host and is removed when access locks.');
 await page.evaluate(()=>document.getElementById('video27-web-fixture').remove());
 for(const width of [320,390,412]){await page.setViewportSize({width,height:760});await page.locator('.video27-resource').scrollIntoViewIfNeeded();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}
 await page.screenshot({path:path.join(out,'video-resource-412.png')});report.screenshots.push('video-resource-412.png');
 await page.locator('.mobile-nav [data-page="inicio"]').click();await page.locator('.menu15-tile[data-page="academia"]').click();await page.locator('[data-academy-action="bank"]').click();await page.locator('[data-academy-action="open"][data-academy-id="14"]').click();await page.locator('.video27-resource').waitFor();assert.match(await page.locator('.video27-source-description').textContent(),/Educar Portal/);assert.equal(await page.locator('.video27-resource').getAttribute('data-video27-id'),'fb506ebswb8');
 report.checks.push('The second bulletin retains the original audiovisual author credit and its own video.');
 assert.deepEqual(errors,[]);report.success=true;
})().catch(e=>{report.error=e.stack;process.exitCode=1;}).finally(async()=>{report.errors=errors;fs.writeFileSync(path.join(out,'presentation27-report.json'),JSON.stringify(report,null,2));await browser?.close();server.close();console.log(JSON.stringify(report));});
