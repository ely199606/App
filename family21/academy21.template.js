/* Academia Homeschool: publicaciones incluidas para las familias, disponibles sin conexión. */
(() => {
 'use strict';
 const ARTICLES = __ACADEMY_ARTICLES__;
 const STORE = 'appschooling_academy21_v1';
 const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const known = id => ARTICLES.some(article=>article.id===id);
 const allowed = () => window.AppSchoolingAccess?.authorized?.() === true;
 const book = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M16 8c-4-3-9-4-13-2v20c5-2 9-1 13 2 4-3 8-4 13-2V6c-4-2-9-1-13 2Z"/><path d="M16 8v20M7 11h5m-5 5h5m8-5h5m-5 5h5"/></svg>';
 let preferences = {saved:[],large:false,checks:{},read:{}};
 try {
  const stored=JSON.parse(localStorage.getItem(STORE)||'null');
  if(stored&&typeof stored==='object') {
   preferences.saved=Array.isArray(stored.saved)?stored.saved.filter(id=>typeof id==='string'&&known(id)):[];
   preferences.large=stored.large===true;
   if(stored.checks&&typeof stored.checks==='object'&&!Array.isArray(stored.checks))preferences.checks=stored.checks;
   if(stored.read&&typeof stored.read==='object'&&!Array.isArray(stored.read))preferences.read=stored.read;
  }
 } catch (_) {}
 let selectedId=ARTICLES[0]?.id||'', query='',year='all',category='all',savedOnly=false;
 let scrollListener=null,resizeListener=null,raf=0;
 const save = () => { try {localStorage.setItem(STORE,JSON.stringify(preferences));} catch (_) {} };
 const notifyRoute = page => {if(allowed())document.dispatchEvent(new CustomEvent('appschooling:academy-navigate',{detail:{page}}));};
 const imagePath = name => 'academy/'+name;

 function content(html) {
  // Only the supplied publication markup is allowed inside the local reader.
  const doc=new DOMParser().parseFromString(html,'text/html');
  const tags=new Set(['P','DIV','STRONG','EM','B','I','UL','OL','LI','H3','H4','SPAN','SMALL','FIGURE','IMG','FIGCAPTION','LABEL','INPUT','PROGRESS','BR']);
  for(const element of [...doc.body.querySelectorAll('*')]) {
   if(!tags.has(element.tagName)){element.remove();continue;}
   for(const attr of [...element.attributes]) {
    const allowedAttr=['class','id','alt','type','data-academy-check','max','value'].includes(attr.name)
      ||(element.tagName==='IMG'&&attr.name==='src');
    if(!allowedAttr)element.removeAttribute(attr.name);
   }
   if(element.tagName==='IMG'){
    const src=element.getAttribute('src')||'';
    if(!/^images\/photo-\d+\.jpg$/.test(src)){element.remove();continue;}
    element.setAttribute('src',imagePath(src));element.setAttribute('loading','lazy');element.setAttribute('decoding','async');
   }
   if(element.tagName==='INPUT'&&element.getAttribute('type')!=='checkbox')element.remove();
  }
  return doc.body.innerHTML;
 }
 const htmlById = Object.fromEntries(ARTICLES.map(a=>[a.id,a.sections.map(([heading,html])=>[heading,content(html)])]));
 function heading(title,description) {
  return `<div class="academy21-heading"><h1>${esc(title)}</h1>${description?`<p>${esc(description)}</p>`:''}</div>`;
 }
 function home() {
  return `<section class="academy21 academy21-home" aria-labelledby="academy21-title"><div class="academy21-welcome"><img class="academy21-brand-house" src="academy/academy-house-blue.png" width="128" height="128" alt=""><h1 id="academy21-title">Academia Homeschool</h1><p>Un espacio para acompañar el aprendizaje y la vida en familia.</p></div><button type="button" class="academy21-menu-card" data-academy-action="bank"><span class="academy21-menu-icon">${book}</span><span><strong>BOLETINES</strong><small>Publicaciones y orientaciones para leer en familia.</small></span></button></section>`;
 }
 function results() {
  const text=normalize(query);
  return ARTICLES.filter(a=>(!savedOnly||preferences.saved.includes(a.id))&&(year==='all'||String(a.year)===year)&&(category==='all'||a.cat===category)&&(!text||normalize([a.title,a.short,a.intro,a.cat].join(' ')).includes(text)));
 }
 function cards() {
  const items=results();
  if(!items.length)return `<div class="academy21-empty"><h2>${savedOnly&&!preferences.saved.length?'Aún no tienes boletines guardados':'No encontramos boletines con esos filtros'}</h2><p>${savedOnly&&!preferences.saved.length?'Puedes guardar una publicación al abrirla para encontrarla aquí.':'Prueba con otra palabra o restablece los filtros.'}</p><button type="button" class="academy21-secondary" data-academy-action="reset">Ver todos los boletines</button></div>`;
  return items.map(a=>`<article class="academy21-publication"><img class="academy21-cover" src="${esc(imagePath(a.cover))}" alt="" loading="lazy" decoding="async"><div class="academy21-publication-copy"><p class="academy21-edition">Boletín ${esc(a.num)} · ${esc(a.year)} · ${esc(a.cat)}</p><h2>${esc(a.title)}</h2><p>${esc(a.intro)}</p><div class="academy21-publication-meta"><span>${esc(a.time)}</span>${preferences.saved.includes(a.id)?'<span>Guardado</span>':''}</div><button type="button" class="academy21-primary" data-academy-action="open" data-academy-id="${esc(a.id)}">Leer boletín</button></div></article>`).join('');
 }
 function library() {
  const years=[...new Set(ARTICLES.map(a=>a.year))].sort((a,b)=>b-a),cats=[...new Set(ARTICLES.map(a=>a.cat))];
  return `<section class="academy21 academy21-library">${heading('Banco de boletines','Explora las publicaciones de Academia Homeschool y ábrelas para leerlas aquí.')}<div class="academy21-library-tabs" role="group" aria-label="Publicaciones"><button type="button" class="${savedOnly?'':'is-active'}" data-academy-action="all" aria-pressed="${!savedOnly}">Todos</button><button type="button" class="${savedOnly?'is-active':''}" data-academy-action="saved" aria-pressed="${savedOnly}">Guardados</button></div><div class="academy21-filters"><label class="academy21-search">Buscar boletines<input type="search" name="academy-query" data-academy-filter="query" value="${esc(query)}" placeholder="Tema o palabra clave" autocomplete="off"></label><label>Año<select data-academy-filter="year"><option value="all">Todos los años</option>${years.map(y=>`<option value="${y}" ${String(y)===year?'selected':''}>${y}</option>`).join('')}</select></label><label>Tema<select data-academy-filter="category"><option value="all">Todos los temas</option>${cats.map(c=>`<option value="${esc(c)}" ${c===category?'selected':''}>${esc(c)}</option>`).join('')}</select></label></div><p class="academy21-result-count" role="status" aria-live="polite">${results().length} publicaciones</p><div class="academy21-cards" id="academy21-cards">${cards()}</div><p class="academy21-library-foot">Puedes leer estas publicaciones sin conexión. Los videos complementarios se abren en YouTube.</p></section>`;
 }
 function reader() {
  const article=ARTICLES.find(a=>a.id===selectedId);
  if(!article)return library();
  const stored=preferences.saved.includes(article.id);
  return `<section class="academy21 academy21-reader ${preferences.large?'academy21-large':''}" data-academy-article="${esc(article.id)}"><div class="academy21-reader-controls"><button type="button" class="academy21-secondary" data-academy-action="bank">Banco de boletines</button><button type="button" class="academy21-secondary" data-academy-action="font" aria-pressed="${preferences.large}" aria-label="${preferences.large?'Usar tamaño de texto normal':'Ampliar el tamaño del texto'}">${preferences.large?'Texto normal':'Ampliar texto'}</button><button type="button" class="academy21-secondary" data-academy-action="save" aria-pressed="${stored}">${stored?'Guardado':'Guardar boletín'}</button></div><div class="academy21-reading-progress"><label for="academy21-reading-progress">Progreso de lectura <span id="academy21-reading-percent">0%</span></label><progress id="academy21-reading-progress" max="100" value="0">0%</progress></div><header class="academy21-article-head"><p class="academy21-edition">Academia Homeschool · Boletín ${esc(article.num)} · ${esc(article.year)}</p><h1>${esc(article.title)}</h1><p class="academy21-article-intro">${esc(article.intro)}</p><p class="academy21-time">${esc(article.time)}</p><img class="academy21-reader-cover" src="${esc(imagePath(article.cover))}" alt=""></header><details class="academy21-toc"><summary>En este boletín</summary><ol>${article.sections.map(([title],i)=>`<li><button type="button" data-academy-action="section" data-academy-section="${i}">${esc(title)}</button></li>`).join('')}</ol></details><article class="academy21-article-body">${htmlById[article.id].map(([title,html],i)=>`<section class="academy21-article-section" id="academy21-section-${i}" tabindex="-1"><h2>${esc(title)}</h2>${html}</section>`).join('')}</article>${article.video?`<aside class="academy21-video"><h2>Recurso complementario</h2><p>${esc(article.vtitle)}</p><a class="academy21-primary" href="https://www.youtube.com/watch?v=${esc(article.video)}" ${window.AppSchoolingNative?'':'target="_blank"'} rel="noopener noreferrer">Ver video en YouTube</a><small>Requiere conexión a internet.</small></aside>`:''}<div class="academy21-reader-end"><p>Gracias por compartir este momento de aprendizaje en familia.</p><button type="button" class="academy21-primary" data-academy-action="bank">Volver al banco de boletines</button></div></section>`;
 }
 function refreshBank() {
  const list=document.getElementById('academy21-cards');if(!list)return;
  list.innerHTML=cards();
  const count=document.querySelector('.academy21-result-count');if(count)count.textContent=`${results().length} publicaciones`;
  for(const button of document.querySelectorAll('.academy21-library-tabs button')){
   const active=button.dataset.academyAction===(savedOnly?'saved':'all');button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));
  }
 }
 function checklist() {
  const inputs=[...document.querySelectorAll('.academy21-reader [data-academy-check]')];
  const selected=inputs.filter(input=>input.checked).map(input=>Number(input.dataset.academyCheck));
  preferences.checks[selectedId]=selected;
  const progress=document.getElementById('academy-checkprogress');if(progress)progress.value=selected.length;
  const count=document.getElementById('academy-checkcount');if(count)count.textContent=`${selected.length} de ${inputs.length} acciones seleccionadas`;
 }
 function cleanup() {
  if(scrollListener)window.removeEventListener('scroll',scrollListener);
  if(resizeListener)window.removeEventListener('resize',resizeListener);
  if(raf)cancelAnimationFrame(raf);
  scrollListener=resizeListener=null;raf=0;
 }
 function mount(page) {
  cleanup();
  if(page!=='boletin'||!allowed())return;
  const selected=Array.isArray(preferences.checks[selectedId])?preferences.checks[selectedId]:[];
  for(const input of document.querySelectorAll('.academy21-reader [data-academy-check]'))input.checked=selected.includes(Number(input.dataset.academyCheck));
  checklist();
  const update=()=>{
   raf=0;if(!allowed()||!document.querySelector('.academy21-reader'))return;
   const total=Math.max(1,document.documentElement.scrollHeight-innerHeight),ratio=Math.max(0,Math.min(1,scrollY/total));
   const percent=Math.round(ratio*100),progress=document.getElementById('academy21-reading-progress');
   if(progress){progress.value=percent;progress.textContent=percent+'%';}
   const label=document.getElementById('academy21-reading-percent');if(label)label.textContent=percent+'%';
   preferences.read[selectedId]=ratio;
  };
  scrollListener=resizeListener=()=>{if(!raf)raf=requestAnimationFrame(update);};
  window.addEventListener('scroll',scrollListener,{passive:true});window.addEventListener('resize',resizeListener,{passive:true});update();
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-academy-action]');if(!button||!allowed())return;
  const action=button.dataset.academyAction;
  if(action==='bank'){event.preventDefault();save();notifyRoute('boletines');return;}
  if(action==='open'){
   const id=button.dataset.academyId;if(!known(id))return;selectedId=id;notifyRoute('boletin');return;
  }
  if(action==='all'||action==='saved'){savedOnly=action==='saved';refreshBank();return;}
  if(action==='reset'){
   query='';year=category='all';savedOnly=false;
   for(const input of document.querySelectorAll('[data-academy-filter]'))input.value=input.dataset.academyFilter==='query'?'':'all';
   refreshBank();return;
  }
  if(action==='save'){
   preferences.saved=preferences.saved.includes(selectedId)?preferences.saved.filter(id=>id!==selectedId):[...preferences.saved,selectedId];
   const saved=preferences.saved.includes(selectedId);button.setAttribute('aria-pressed',String(saved));button.textContent=saved?'Guardado':'Guardar boletín';save();return;
  }
  if(action==='font'){
   preferences.large=!preferences.large;document.querySelector('.academy21-reader')?.classList.toggle('academy21-large',preferences.large);
   button.setAttribute('aria-pressed',String(preferences.large));button.setAttribute('aria-label',preferences.large?'Usar tamaño de texto normal':'Ampliar el tamaño del texto');button.textContent=preferences.large?'Texto normal':'Ampliar texto';save();scrollListener?.();return;
  }
  if(action==='section'){
   const section=document.getElementById('academy21-section-'+button.dataset.academySection);if(!section)return;
   document.querySelector('.academy21-toc')?.removeAttribute('open');section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});section.focus({preventScroll:true});
  }
 });
 document.addEventListener('input',event=>{
  if(!allowed()||event.target.dataset?.academyFilter!=='query')return;query=event.target.value;refreshBank();
 });
 document.addEventListener('change',event=>{
  if(!allowed())return;
  const filter=event.target.dataset?.academyFilter;
  if(filter==='year'){year=event.target.value;refreshBank();}
  if(filter==='category'){category=event.target.value;refreshBank();}
  if(event.target.matches?.('[data-academy-check]')){checklist();save();}
 });
 document.addEventListener('appschooling:access-locked',cleanup);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
 window.AppSchoolingAcademy=Object.freeze({home,library,reader,mount,cleanup,
  publications:()=>ARTICLES.map(({id,title,num,year,sections})=>({id,title,num,year,sections:sections.length})),
  state:()=>({selectedId,saved:[...preferences.saved],large:preferences.large})
 });
})();
