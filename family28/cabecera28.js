(() => {
 'use strict';
 const base=window.AppSchoolingBackground;
 const preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const sync=()=>document.documentElement.dataset.homeHeader28Paused=String(document.hidden);
 const home=()=>{const h=document.querySelector('.family16-home .family16-header');return h?.getClientRects().length?h:null;};
 function status(){
  const host=home();if(!host)return base?.status?.()||{running:false};
  const css=getComputedStyle(host,'::before'),animation=host.getAnimations({subtree:true}).find(a=>a.animationName==='red-only-home-header28');
  return {renderer:'home-red-css',available:true,running:!document.hidden&&!preference?.matches&&css.animationName==='red-only-home-header28'&&css.animationPlayState==='running',reducedMotion:!!preference?.matches,hidden:document.hidden,elapsedMs:Math.round(Number(animation?.currentTime)||0),durations:[css.animationDuration],width:innerWidth,height:innerHeight};
 }
 window.AppSchoolingBackground=Object.freeze({...base,status});
 document.addEventListener('visibilitychange',sync);sync();
})();
