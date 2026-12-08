(() => {
 'use strict';let dialog=null,returnFocus=null;
 function close(){if(!dialog)return;dialog.remove();dialog=null;document.getElementById('school-access')?.removeAttribute('inert');if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
 function open(){
  if(dialog)return;returnFocus=document.activeElement;dialog=document.createElement('div');dialog.className='privacy26-overlay password26-overlay';
  dialog.innerHTML=`<section class="privacy26-dialog" role="dialog" aria-modal="true" aria-labelledby="password26-title"><header><h2 id="password26-title" tabindex="-1">Recuperar contraseña</h2><p>Utilice el correo registrado para ingresar a la app.</p></header><form id="password26-form" class="privacy26-reading"><label for="password26-email">Correo electrónico</label><input class="password26-email" id="password26-email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required><p class="password26-status" role="status" aria-live="polite"></p><button class="privacy26-primary password26-send" type="submit">Enviar enlace</button></form><footer><button type="button" class="privacy26-secondary password26-close">Volver al ingreso</button></footer></section>`;
  document.body.appendChild(dialog);document.getElementById('school-access')?.setAttribute('inert','');
  dialog.querySelector('input').value=document.getElementById('access20-email')?.value.trim()||'';
  dialog.querySelector('.password26-close').addEventListener('click',close);
  dialog.querySelector('form').addEventListener('submit',event=>{
   event.preventDefault();const input=dialog.querySelector('input');if(!input.reportValidity())return;
   update({busy:true,message:'Enviando la solicitud…'});
   try{window.AppSchoolingNative.requestPasswordReset(input.value.trim());}catch(_){update({message:'Abra la APK del colegio para solicitar el enlace.'});}
  });
  requestAnimationFrame(()=>dialog?.querySelector('h2')?.focus({preventScroll:true}));
 }
 function update(status){if(!dialog)return;dialog.querySelector('.password26-status').textContent=status.message||'';dialog.querySelector('input').disabled=!!(status.busy||status.success);const button=dialog.querySelector('.password26-send');button.disabled=!!(status.busy||status.success);button.textContent=status.busy?'Solicitando…':status.success?'Solicitud completada':'Enviar enlace';}
 document.addEventListener('click',event=>{if(event.target.closest?.('[data-school-recover]')){event.preventDefault();open();}});
 document.addEventListener('appschooling:password-reset-status',event=>update(event.detail||{}));
 document.addEventListener('appschooling:access-status',event=>{if(event.detail?.authorized===true)close();});
 document.addEventListener('keydown',event=>{if(!dialog)return;if(event.key==='Escape'){event.preventDefault();close();return;}if(event.key==='Tab'){const nodes=[...dialog.querySelectorAll('input:not(:disabled),button:not(:disabled)')];const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&(document.activeElement===first||document.activeElement.tagName==='H2')){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}}},true);
 window.AppSchoolingPassword26=Object.freeze({back:()=>{if(!dialog)return false;close();return true;}});
})();
