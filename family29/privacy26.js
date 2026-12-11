(() => {
 'use strict';
 const VERSION='2026-12-08.3';
 let access={},dialog=null,mandatory=false,returnFocus=null,pending=false,lastRoute='';
 const bridge=()=>window.AppSchoolingNative;
 const escape=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const text=()=>`<p class="privacy26-lead">Esta aplicación permite a las familias autorizadas consultar avisos, exámenes libres, boletines, estrategias de estudio y su planificación.</p>
 <div class="privacy26-summary"><h3>Lo necesario para usarla</h3><p>El colegio administra el acceso por correo y contraseña. El colegio registra el o los niveles de los hijos o hijas asociados a cada cuenta de apoderado, para dirigir los avisos correspondientes. No es necesario registrar nombres de estudiantes para esta función. Los niveles son administrados por el colegio y se sincronizan al abrir la aplicación. Firebase, de Google, verifica la cuenta y, cuando se activan los avisos y su permiso, permite entregarlos mediante un identificador del dispositivo. El inicio de sesión ya requiere enviar las credenciales a Firebase. La app no incorpora la contraseña a las estadísticas.</p><p>La planificación, los perfiles locales y las preferencias de lectura se guardan en este dispositivo. No se incluyen en los recuentos de investigación. Permanecen en el dispositivo al cerrar sesión; se recomienda no usar un dispositivo compartido para guardar información privada.</p></div>
 <details class="privacy26-detail"><summary>Datos, confidencialidad y conservación</summary><div><p>El Colegio Virtual de Chile administra las cuentas y los avisos. La Unidad de Investigación del Colegio Virtual de Chile y Academia Homeschool utilizará los recuentos voluntarios para estudiar las dinámicas generales de uso y mejorar los recursos educativos.</p><p>Si se autoriza, se enviarán automáticamente cantidades de aperturas de secciones, estrategias y boletines. No se enviarán nombres de estudiantes, notas, búsquedas, respuestas, teléfonos ni textos de la planificación. Para verificar el permiso se enviará un token de autenticación que puede contener el correo, los permisos y los niveles asociados a la cuenta; el correo y los niveles no se guardan en los recuentos. Para evitar duplicados y poder retirar el permiso, el servidor vinculará temporalmente los recuentos a códigos derivados de la cuenta y de esta instalación; por ello, no se consideran anónimos en esa etapa.</p><p>Los recuentos consultables abarcarán una ventana de 90 días. Los registros vencidos se eliminarán en la siguiente consulta o sincronización del servicio. El panel mostrará resultados conjuntos cuando haya al menos cinco cuentas participantes, sin mostrar recorridos individuales. En el servidor se conservará una referencia al permiso y su revisión durante la actividad de esta instalación; las referencias inactivas por más de 90 días se eliminarán en la siguiente consulta o sincronización. La decisión de esta instalación permanecerá guardada en el dispositivo hasta borrarla o desinstalar la app. Los datos de cuenta y avisos permanecen sujetos a la administración del colegio y de Firebase; los datos locales permanecen hasta borrarlos o desinstalar la app.</p><p>Al seleccionar reproducir un video, YouTube (Google) recibe los datos técnicos necesarios para cargar su reproductor. La reproducción es opcional. Firebase (Google) y el alojamiento del panel (Sites/Cloudflare) procesan datos técnicos para prestar estos servicios y pueden utilizar infraestructura fuera de Chile. Se verifican las credenciales y se usa una conexión cifrada para los envíos. No se publican los recuentos ni se utilizan para publicidad o decisiones automatizadas sobre estudiantes.</p></div></details>
 <details class="privacy26-detail"><summary>Sus derechos y cómo contactarnos</summary><div><p>Puede solicitar información y acceso a sus datos, su rectificación o eliminación, oponerse al tratamiento y solicitar su bloqueo o portabilidad cuando corresponda. Puede retirar el permiso de investigación de esta instalación desde «Información de la aplicación», dentro de «Recursos de apoyo», sin perder las funciones principales de la app. Se detendrá la recopilación local y, con conexión a internet y una sesión autorizada de esta misma cuenta, se solicitará borrar sus aportes de esta instalación. Si se cierra sesión antes del envío, será necesario volver a ingresar con la misma cuenta para completarlo. Para una solicitud que abarque otras instalaciones o todos los datos de la cuenta, utilice el correo de contacto.</p><p>Para solicitudes, dudas o eliminación de datos, escriba a <a href="mailto:investigacion@colegiovirtualdechile.cl">investigacion@colegiovirtualdechile.cl</a>. El colegio verificará la identidad antes de atender una solicitud. Cerrar sesión no elimina la cuenta. Borrar una copia local tampoco elimina la cuenta del colegio.</p><a href="https://colegiovirtualdechile.cl/" target="_blank" rel="noopener noreferrer">Canales oficiales del colegio</a></div></details>`;
 function card(){
  return `<section class="privacy26-settings"><h3>Privacidad y estadísticas</h3><p>Investigación: <strong>${access.researchOptIn?'autorizada':'sin autorizar'}</strong>. Participar es opcional.</p>${access.researchPending?'<p class="privacy26-small" role="status">Hay una actualización pendiente. Se enviará automáticamente cuando haya conexión y una sesión autorizada.</p>':''}<button type="button" class="button secondary" data-privacy26="review">Revisar información y permiso</button>${access.researchOptIn?'<button type="button" class="button ghost" data-privacy26="withdraw">Retirar permiso de investigación</button>':''}<p class="privacy26-small">Contacto: investigacion@colegiovirtualdechile.cl</p></section>`;
 }
 function close(){
  if(dialog)dialog.remove();dialog=null;pending=false;
  const app=document.getElementById('app');if(app)app.inert=access.usable!==true;
  document.getElementById('school-access')?.removeAttribute('inert');
  document.body.classList.remove('privacy26-open');
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
 }
 function open(required){
  if(dialog)return;
  mandatory=required;const preview=access.authorized!==true;returnFocus=document.activeElement;
  dialog=document.createElement('div');dialog.className='privacy26-overlay';
  dialog.innerHTML=`<section class="privacy26-dialog" role="dialog" aria-modal="true" aria-labelledby="privacy26-title" aria-describedby="privacy26-description"><header><img src="icons/colegio-original.png" alt="Colegio Virtual de Chile" width="1600" height="989"><h2 id="privacy26-title" tabindex="-1">Antes de comenzar</h2><p id="privacy26-description">Información de uso y privacidad para el/la apoderado/a.</p></header><div class="privacy26-reading">${text()}<label class="privacy26-choice" ${preview?'hidden':''}><input type="checkbox" id="privacy26-research" ${!required&&access.researchOptIn?'checked':''}><span><strong>Opcional: autorizo los recuentos de investigación</strong><span>La Unidad de Investigación recibirá los recuentos generales descritos arriba. Se puede usar la app sin marcar esta casilla.</span></span></label><p class="privacy26-version">Versión del aviso: 8 de diciembre de 2026 · ${VERSION}</p></div><footer><p class="privacy26-result" role="status" aria-live="polite"></p><p class="privacy26-accept-copy">${preview?'El aviso se presentará después de verificar la cuenta, antes de ingresar a las funciones de la app.':required?'«Acepto» confirma la lectura del aviso y las condiciones de acceso. La casilla de investigación es independiente.':'Puede cambiar el permiso opcional de investigación.'}</p><div class="privacy26-actions"><button type="button" data-privacy26="${required?'decline':'close'}" class="privacy26-secondary">${required?'No acepto':'Cerrar'}</button><button type="button" data-privacy26="accept" class="privacy26-primary" ${preview?'hidden':''}>${required?'Acepto':'Guardar decisión'}</button></div></footer></section>`;
  document.body.appendChild(dialog);document.body.classList.add('privacy26-open');
  const app=document.getElementById('app');if(app)app.inert=true;
  document.getElementById('school-access')?.setAttribute('inert','');
  requestAnimationFrame(()=>dialog?.querySelector('h2')?.focus({preventScroll:true}));
 }
 function error(message){pending=false;if(!dialog)return;dialog.querySelector('.privacy26-result').textContent=message;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}
 function sync(status){
  let privacy={};try{privacy=JSON.parse(bridge()?.getPrivacyStatus?.()||'{}');}catch(_){}
  access={...status,...privacy,authorized:status?.authorized,usable:status?.usable};
  if(status?.authorized===true&&status?.privacyRequired===true){if(!dialog)open(true);}
  else if(dialog&&(mandatory||status?.authorized!==true))close();
  if(status?.usable!==true)lastRoute='';
 }
 function record(code){if(access.usable!==true||access.researchOptIn!==true)return;try{bridge()?.recordUsage?.(code);}catch(_){} }
 function route(){
  const page=document.documentElement.dataset.appPage;if(access.usable!==true||!page||lastRoute===page)return;
  lastRoute=page;if(['examenes','avisos','academia','boletines','planner','recursos','estrategias','familia','ajustes'].includes(page))record('section_'+page);if(page==='boletin')record('bulletin_open');
 }
 document.addEventListener('click',event=>{
  const action=event.target.closest?.('[data-privacy26]')?.dataset.privacy26;if(!action)return;
  event.preventDefault();
  if(action==='review'){open(false);return;}
  if(action==='close'){if(!mandatory)close();return;}
  if(action==='withdraw'){
   try{bridge().setResearchConsent(false);}catch(_){return;}
   return;
  }
  if(pending||!dialog)return;
  pending=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   if(action==='decline'){bridge().declinePrivacy();return;}
   if(action==='accept'){
    const selected=dialog.querySelector('#privacy26-research').checked;
    if(mandatory)bridge().acceptPrivacy(VERSION,selected);
    else{bridge().setResearchConsent(selected);close();}
    return;
   }
  }catch(_){error('No se pudo guardar la decisión. Vuelva a intentarlo.');}
 });
 document.addEventListener('keydown',event=>{
  if(!dialog)return;
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();if(!mandatory)close();return;}
  if(event.key!=='Tab')return;
  const items=[...dialog.querySelectorAll('button,a[href],input,summary')].filter(e=>!e.disabled&&e.getClientRects().length&&!e.closest('details:not([open]) div'));
  const first=items[0],last=items[items.length-1];
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialog.querySelector('h2'))){event.preventDefault();last?.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
 },true);
 document.addEventListener('toggle',event=>{
  if(event.target.matches?.('details[data-family-strategy]')&&event.target.open)record('strategy_open');
 },true);
 document.addEventListener('appschooling:access-ready',route);
 document.addEventListener('appschooling:privacy-status',()=>window.AppSchoolingAccess?.sync?.());
 const observe=()=>{
  new MutationObserver(route).observe(document.documentElement,{attributes:true,attributeFilter:['data-app-page']});
 };
 observe();
 window.AppSchoolingPrivacy26=Object.freeze({version:VERSION,sync,card,record,back:()=>{if(!dialog)return false;if(!mandatory)close();return true;},status:()=>({visible:!!dialog,mandatory,pending})});
})();
