/* Accessible details retain their native semantics while panels slide open and closed. */
(() => {
  'use strict';
  const selector='details.family16-exam-option,details.family16-group,details.family16-strategy,details.family17-pomodoro,details.notice-status-settings,details.academy21-toc';
  const states=new WeakMap(), active=new Set();
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let queued=false,opens=0,closes=0,lastRoute=null;
  const children=details=>[...details.children].filter(el=>el.tagName!=='SUMMARY');
  function clearAnimations(details,state){
    state.animation?.cancel(); state.animation=null;
    state.contentAnimations.forEach(animation=>animation.cancel());state.contentAnimations=[];
    details.style.removeProperty('height');
    delete details.dataset.accordion26State;
    active.delete(details);
  }
  function settle(details,state){
    clearAnimations(details,state);
    details.open=state.desired;
    children(details).forEach(el=>{el.inert=false;});
  }
  function closePeers(details){
    const group=details.dataset.accordion26Group;
    if(!group)return;
    document.querySelectorAll(selector).forEach(peer=>{
      if(peer===details||peer.dataset.accordion26Group!==group)return;
      const state=states.get(peer);
      if(state?.desired)animate(peer,false);
    });
  }
  function animate(details,opening,external=false){
    const state=states.get(details);if(!state)return;
    // A nested selection must not remain clipped by a still-expanding outer panel.
    for(let parent=details.parentElement?.closest(selector);parent;parent=parent.parentElement?.closest(selector)){
      const ancestor=states.get(parent);if(ancestor?.desired&&active.has(parent))settle(parent,ancestor);
    }
    let start=details.getBoundingClientRect().height;
    if(external&&opening){const summary=details.querySelector(':scope > summary');start=(summary?.getBoundingClientRect().height||0)+2;}
    state.desired=opening;
    clearAnimations(details,state);
    if(opening){closePeers(details);opens+=1;}else closes+=1;
    if(motion.matches||!details.animate||!details.isConnected){settle(details,state);return;}
    // Keep the native answer available until its closing motion has completed.
    details.open=true;
    details.style.height='auto';
    const natural=details.getBoundingClientRect().height;
    const summary=details.querySelector(':scope > summary');
    const css=getComputedStyle(details);
    const closed=(summary?.getBoundingClientRect().height||0)+parseFloat(css.borderTopWidth||0)+parseFloat(css.borderBottomWidth||0);
    const end=opening?natural:closed;
    details.style.height=start+'px';
    details.dataset.accordion26State=opening?'opening':'closing';active.add(details);
    const duration=opening?330:220;
    state.animation=details.animate([{height:start+'px'},{height:end+'px'}],{duration,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'});
    children(details).forEach(el=>{
      el.inert=!opening;
      state.contentAnimations.push(el.animate(opening?[
        {opacity:0,transform:'translateY(-9px)'},{opacity:1,transform:'none'}
      ]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:opening?280:170,easing:'ease-out',fill:'both'}));
    });
    const current=state.animation;
    current.onfinish=()=>{if(state.animation===current)settle(details,state);};
  }
  function prepare(){
    document.querySelectorAll(selector).forEach(details=>{
      if(states.has(details))return;
      // Move exclusive-group identity out of native name so both peers can finish their motion.
      const group=details.getAttribute('name');
      if(group){details.dataset.accordion26Group=group;details.removeAttribute('name');}
      details.dataset.accordion26Enhanced='true';
      states.set(details,{desired:details.open,animation:null,contentAnimations:[]});
    });
    const route=document.documentElement.dataset.appPage;
    const authorized=document.documentElement.dataset.schoolAccess==='authorized';
    if(!authorized){lastRoute=null;return;}
    if(route!==lastRoute){
      if(route!=='inicio'&&!['academia','boletines','boletin'].includes(route)){
        const content=document.querySelector('.page-content');
        if(content&&!motion.matches){content.classList.add('family26-menu-enter');setTimeout(()=>content.classList.remove('family26-menu-enter'),400);}
      }
      lastRoute=route;
    }
  }
  function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;prepare();});}
  document.addEventListener('click',event=>{
    const summary=event.target.closest?.('summary');
    const details=summary?.parentElement;
    if(!details?.matches(selector))return;
    // Preserve links and form controls if a future summary contains one.
    if(event.target.closest('a,button,input,select,textarea'))return;
    prepare();event.preventDefault();
    animate(details,!states.get(details).desired);
  },true);
  document.addEventListener('toggle',event=>{
    const details=event.target,state=states.get(details);
    if(!state)return;
    // Reader section links close their table of contents programmatically. Respect
    // that request even if its opening transition has not finished yet.
    if(active.has(details)){
      if(!details.open){state.desired=false;settle(details,state);}
      return;
    }
    if(details.open===state.desired)return;
    if(details.open)animate(details,true,true);else{state.desired=false;settle(details,state);}
  },true);
  const finishAll=()=>{for(const details of [...active]){const state=states.get(details);if(state)settle(details,state);}};
  window.addEventListener('resize',finishAll);
  if(motion.addEventListener)motion.addEventListener('change',finishAll);
  document.addEventListener('appschooling:access-ready',schedule);
  document.addEventListener('appschooling:access-locked',schedule);
  document.addEventListener('appschooling:access-status',schedule);
  new MutationObserver(()=>{for(const details of [...active])if(!details.isConnected){const state=states.get(details);if(state)clearAnimations(details,state);}schedule();}).observe(document.body,{childList:true,subtree:true});
  window.AppSchoolingAccordion26=Object.freeze({status:()=>({active:active.size,opens,closes,reducedMotion:motion.matches,openingDuration:330,closingDuration:220})});
  prepare();
})();
