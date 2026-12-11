(() => {
 'use strict';
 const base=window.AppSchoolingBackground,preference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const sync=()=>document.documentElement.dataset.school29MotionPaused=String(document.hidden);
 function status(){
  const host=[...document.querySelectorAll('.family16-header,.header22-access-hero')].find(h=>h.getClientRects().length);
  if(!host)return base?.status?.()||{running:false};
  const css=getComputedStyle(host,'::before'),a=host.getAnimations({subtree:true}).find(a=>a.animationName==='school29-red-tones');
  return {renderer:'school-red-tones29',available:true,running:!document.hidden&&!preference?.matches&&css.animationName==='school29-red-tones'&&css.animationPlayState==='running',reducedMotion:!!preference?.matches,hidden:document.hidden,elapsedMs:Math.round(Number(a?.currentTime)||0),durations:[css.animationDuration],width:innerWidth,height:innerHeight};
 }
 window.AppSchoolingBackground=Object.freeze({...base,status});
 document.addEventListener('visibilitychange',sync);sync();
})();
