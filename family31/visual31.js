/* A real soft red band, and a short entrance for each family menu. */
(() => {
  'use strict';
  const root=document.documentElement;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const oldBackground=window.AppSchoolingBackground;
  const svgNS='http://www.w3.org/2000/svg';
  const wavePaths=[
    'M -120 286 C 166 68 380 90 610 222 C 810 338 1006 290 1120 116 L 1120 220 C 940 374 764 436 564 314 C 328 170 144 168 -120 402 Z',
    'M -120 226 C 172 52 404 144 624 268 C 814 376 1002 228 1120 62 L 1120 166 C 952 338 762 454 552 336 C 310 200 132 128 -120 342 Z'
  ];
  const academyRoutes=new Set(['academia','boletines','boletin']);
  let serial=0,queued=false,lastRoute=null,entries=0;
  const transitionTimers=new Map();
  const authorized=()=>root.dataset.schoolAccess==='authorized';

  function svgElement(name,attrs){
    const node=document.createElementNS(svgNS,name);
    Object.entries(attrs||{}).forEach(([key,value])=>node.setAttribute(key,value));
    return node;
  }
  function makeWave(){
    const filterId=`school31-wave-blur-${++serial}`;
    const svg=svgElement('svg',{
      class:'school31-wave',viewBox:'0 0 1000 400',preserveAspectRatio:'none',
      'aria-hidden':'true',focusable:'false','data-wave31-duration':'14s'
    });
    const defs=svgElement('defs');
    const filter=svgElement('filter',{
      id:filterId,x:'-30%',y:'-60%',width:'160%',height:'220%',
      'color-interpolation-filters':'sRGB'
    });
    filter.append(svgElement('feGaussianBlur',{stdDeviation:'22'}));
    defs.append(filter);
    const path=svgElement('path',{
      d:wavePaths[0],fill:'#de424c',opacity:'.32',filter:`url(#${filterId})`
    });
    path.append(svgElement('animate',{
      attributeName:'d',values:`${wavePaths[0]};${wavePaths[1]};${wavePaths[0]}`,
      dur:'14s',repeatCount:'indefinite',calcMode:'spline',keyTimes:'0;.5;1',
      keySplines:'.42 0 .58 1;.42 0 .58 1'
    }));
    svg.append(defs,path);
    return svg;
  }
  function waves(){
    return [...document.querySelectorAll('.family16-home .family16-header>.school31-wave')];
  }
  function syncWaves(){
    document.querySelectorAll('.family16-home .family16-header').forEach(header=>{
      if(!header.querySelector(':scope>.school31-wave'))header.append(makeWave());
    });
    waves().forEach(svg=>{
      const paused=document.hidden||reduced.matches||!authorized()||!svg.getClientRects().length;
      try{
        if(paused)svg.pauseAnimations();
        else svg.unpauseAnimations();
      }catch(_error){/* Older viewers still show the same static soft band. */}
      svg.dataset.wave31Paused=String(paused);
    });
  }
  function clearTransitions(){
    transitionTimers.forEach((timer,node)=>{
      clearTimeout(timer);
      node.classList.remove('family31-menu-enter');
    });
    transitionTimers.clear();
  }
  function enterMenu(){
    if(!authorized()){
      lastRoute=null;
      clearTransitions();
      return;
    }
    const route=root.dataset.appPage;
    if(!route||route===lastRoute)return;
    const content=document.querySelector('.family16-app .page-content');
    if(!content)return;
    clearTransitions();
    lastRoute=route;
    if(reduced.matches||academyRoutes.has(route))return;
    const panels=[...content.children].filter(node=>
      !['SCRIPT','STYLE','TEMPLATE'].includes(node.tagName)&&
      !['fixed','sticky'].includes(getComputedStyle(node).position)
    );
    if(!panels.length)return;
    entries+=1;
    panels.forEach(node=>{
      node.classList.add('family31-menu-enter');
      transitionTimers.set(node,setTimeout(()=>{
        node.classList.remove('family31-menu-enter');
        transitionTimers.delete(node);
      },360));
    });
  }
  function sync(){
    queued=false;
    syncWaves();
    enterMenu();
  }
  function schedule(){
    if(queued)return;
    queued=true;
    queueMicrotask(sync);
  }
  function backgroundStatus(){
    const svg=waves().find(node=>node.getClientRects().length);
    if(!svg)return oldBackground?.status?.()||{available:false,running:false};
    let elapsed=0,supported=false,paused=true;
    try{
      supported=typeof svg.getCurrentTime==='function'&&typeof svg.pauseAnimations==='function';
      elapsed=supported?svg.getCurrentTime()*1000:0;
      paused=supported?svg.animationsPaused():true;
    }catch(_error){}
    return {
      renderer:'school31-svg-wave',available:true,supported,
      running:supported&&!paused&&!document.hidden&&!reduced.matches&&authorized(),
      reducedMotion:reduced.matches,hidden:document.hidden,
      elapsedMs:Math.round(elapsed),svgCount:waves().length,waveCount:1,
      durations:['14s'],width:innerWidth,height:innerHeight
    };
  }
  window.AppSchoolingBackground=Object.freeze({...oldBackground,status:backgroundStatus});
  window.AppSchoolingVisual31=Object.freeze({status:()=>({
    version:'2.11',route:lastRoute,entries,
    activeEntries:transitionTimers.size,background:backgroundStatus()
  })});
  document.addEventListener('visibilitychange',schedule);
  ['appschooling:access-ready','appschooling:access-locked','appschooling:access-status']
    .forEach(event=>document.addEventListener(event,schedule));
  const motionChanged=()=>{if(reduced.matches)clearTransitions();schedule();};
  if(reduced.addEventListener)reduced.addEventListener('change',motionChanged);
  else reduced.addListener(motionChanged);
  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true});
  observer.observe(root,{attributes:true,attributeFilter:['data-app-page','data-school-access']});
  sync();
})();
