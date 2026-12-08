/* Local placeholder; the external YouTube player is created only after an explicit click. */
(() => {
 'use strict';
 const VIDEOS=Object.freeze({cjkmDOE5pm8:'¿Qué es el autocuidado y por qué es importante?',fb506ebswb8:'¿Qué es la huella digital?'});
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const authorized=()=>document.documentElement.dataset.schoolAccess==='authorized';
 const playerButton=()=>`<button type="button" class="video27-load" data-video27-play><span class="video27-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 3 16 9-16 9Z"/></svg></span><span>${window.AppSchoolingNative?'Reproducir en la app':'Mostrar video aquí'}</span></button>`;
 function markup({videoId,title}={}){
  if(!Object.hasOwn(VIDEOS,videoId))return '';
  const name=title||VIDEOS[videoId];
  return `<aside class="video27-resource" data-video27-id="${escape(videoId)}" data-video27-title="${escape(name)}" aria-label="Recurso audiovisual"><h2>Recurso audiovisual</h2><p class="video27-resource-title">${escape(name)}</p><div class="video27-frame">${playerButton()}</div><p class="video27-status" role="status" aria-live="polite"></p><p class="video27-privacy">Requiere conexión a internet. Al cargar el reproductor se establece conexión con YouTube, que aplica sus propias condiciones de privacidad.</p><a class="video27-external" href="https://www.youtube.com/watch?v=${escape(videoId)}" ${window.AppSchoolingNative?'':'target="_blank"'} rel="noopener noreferrer">Abrir en YouTube</a><p class="video27-help">Si el reproductor no está disponible en este dispositivo, puede utilizar el acceso a YouTube.</p></aside>`;
 }
 function mount(){
  if(!authorized())return;
  const reader=document.querySelector('.academy21-reader');if(!reader)return;
  let card=reader.querySelector('.video27-resource');
  if(!card){
   const old=reader.querySelector('.academy21-video'),link=old?.querySelector('a[href]');if(!old||!link)return;
   let id='';try{const url=new URL(link.href);if(url.protocol==='https:'&&url.hostname==='www.youtube.com'&&url.pathname==='/watch')id=url.searchParams.get('v')||'';}catch(_){}
   if(!Object.hasOwn(VIDEOS,id))return;
   const template=document.createElement('template');template.innerHTML=markup({videoId:id,title:old.querySelector('p')?.textContent||VIDEOS[id]});
   card=template.content.firstElementChild;old.replaceWith(card);
  }
  const source=[...reader.querySelectorAll('.academy21-article-section')].find(section=>/^recursos complementarios:?$/.test((section.querySelector('h2')?.textContent||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()));
  if(source&&!card.querySelector('.video27-source-description')){
   const original=[...source.querySelectorAll('p')].map(p=>p.textContent||'').join(' ').replace(/\s+/g,' ').trim();
   const description=original.split(/Puede acceder al recurso audiovisual/i)[0].replace(/https:\/\/\S+/g,'').trim();
   if(description){const paragraph=document.createElement('p');paragraph.className='video27-source-description';paragraph.textContent=description;card.querySelector('.video27-resource-title')?.after(paragraph);}
  }
  if(source&&!source.dataset.video27Archived){
   // This paragraph and the original QR remain in the source archive; the resource is now presented as a player.
   const sectionId=source.id;source.dataset.video27Archived='true';source.hidden=true;
   source.id='academy21-original-'+(reader.dataset.academyArticle||'bulletin')+'-resources';
   card.id=sectionId;card.tabIndex=-1;
  }
 }
 function stopAll(){
  document.querySelectorAll('.video27-resource').forEach(card=>{
   const frame=card.querySelector('.video27-frame');if(frame?.querySelector('iframe'))frame.innerHTML=playerButton();
   const status=card.querySelector('.video27-status');if(status)status.textContent='';
   card.removeAttribute('data-video27-loaded');
  });
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-video27-play]');if(!button||!authorized())return;
  const card=button.closest('.video27-resource'),id=card?.dataset.video27Id;
  if(!Object.hasOwn(VIDEOS,id)||card.dataset.video27Loaded)return;
  event.preventDefault();
  const native=window.AppSchoolingNative;
  if(native){
   const status=card.querySelector('.video27-status');
   if(typeof native.openSchoolVideo!=='function'){
    if(status)status.textContent='El reproductor integrado no está disponible. Puede abrir el recurso en YouTube.';
    return;
   }
   try{native.openSchoolVideo(id);if(status)status.textContent='El recurso se abre en el reproductor de la app.';}
   catch(_){if(status)status.textContent='No se pudo abrir el reproductor. Puede utilizar el acceso a YouTube.';}
   return;
  }
  const host=card.querySelector('.video27-frame'),status=card.querySelector('.video27-status');
  if(!host)return;
  const iframe=document.createElement('iframe');
  iframe.title=card.dataset.video27Title||VIDEOS[id];
  iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&playsinline=1';
  iframe.setAttribute('allow','encrypted-media; picture-in-picture; fullscreen');
  iframe.setAttribute('allowfullscreen','');
  iframe.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');
  iframe.referrerPolicy='strict-origin-when-cross-origin';
  iframe.addEventListener('load',()=>{if(status?.isConnected)status.textContent='Puede iniciar el video desde el reproductor. Si no está disponible, utilice el acceso a YouTube.';},{once:true});
  card.dataset.video27Loaded='true';
  if(status)status.textContent='Cargando el reproductor…';
  host.replaceChildren(iframe);
  iframe.focus({preventScroll:true});
 });
 document.addEventListener('appschooling:access-locked',stopAll);
 document.addEventListener('appschooling:access-ready',mount);
 let scheduled=false;
 new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;mount();});}).observe(document.body,{childList:true,subtree:true});
 window.AppSchoolingVideo27=Object.freeze({markup,mount,stopAll,knownVideo:id=>Object.hasOwn(VIDEOS,id)});
 mount();
})();
