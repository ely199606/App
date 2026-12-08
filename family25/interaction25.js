/* Gentle route entries and a readable, recurring home greeting. */
(() => {
  'use strict';
  let queued = false;
  let lastRoute = null, entries = 0, coverReveals = 0, activeCoverObserver = null;
  const authorized = () => document.documentElement.dataset.schoolAccess === 'authorized';
  function revealCover(content) {
    const cover = content.querySelector('.academy21-reader-cover');
    if (!cover || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cover.classList.add('academy25-cover-pending');
    let ready = false, inView = !('IntersectionObserver' in window), done = false, observer = null;
    const stop = () => {
      observer?.disconnect();
      if (activeCoverObserver === observer) activeCoverObserver = null;
    };
    const showStatic = () => { done = true; stop(); cover.classList.remove('academy25-cover-pending'); };
    const reveal = () => {
      if (done || !ready || !inView) return;
      if (!cover.isConnected) { stop(); return; }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { showStatic(); return; }
      done = true; stop();
      cover.classList.remove('academy25-cover-pending');
      cover.classList.add('academy25-cover-enter');
      coverReveals += 1;
      setTimeout(() => cover.classList.remove('academy25-cover-enter'), 620);
    };
    if ('IntersectionObserver' in window) {
      const bottom = Math.ceil(document.querySelector('.mobile-nav')?.getBoundingClientRect().height || 76);
      observer = new IntersectionObserver(records => {
        inView = records.some(record => record.isIntersecting && record.intersectionRatio >= .16);
        reveal();
      }, {threshold:[0,.16],rootMargin:'0px 0px -' + bottom + 'px 0px'});
      activeCoverObserver = observer; observer.observe(cover);
    }
    const loaded = () => { ready = true; reveal(); };
    if (cover.complete && cover.naturalWidth > 0) loaded();
    else if (typeof cover.decode === 'function') cover.decode().then(loaded, showStatic);
    else {
      cover.addEventListener('load', loaded, {once:true});
      cover.addEventListener('error', showStatic, {once:true});
    }
  }
  function enterRoute() {
    if (!authorized()) { activeCoverObserver?.disconnect(); activeCoverObserver = null; lastRoute = null; return; }
    const route = document.documentElement.dataset.appPage;
    if (route === lastRoute) return;
    activeCoverObserver?.disconnect(); activeCoverObserver = null;
    if (['academia','boletines','boletin'].includes(route)) {
      const content = document.querySelector('.page-content .academy21');
      if (!content) return;
      content.classList.add('academy23-enter');
      if (route === 'boletin') revealCover(content);
      const cards = [...content.querySelectorAll('.academy21-publication')];
      cards.forEach(card => card.classList.add('academy23-card-enter'));
      entries += 1;
      setTimeout(() => {
        content.classList.remove('academy23-enter');
        cards.forEach(card => card.classList.remove('academy23-card-enter'));
      }, 320);
    }
    lastRoute = route;
  }
  function sync() {
    queued = false;
    enterRoute();
    const greeting = document.querySelector('.home22-greeting');
    if (greeting) {
      const show = authorized() && document.documentElement.dataset.appPage === 'inicio';
      greeting.dataset.welcomeVisible = String(show);
      greeting.setAttribute('aria-hidden', String(!show));
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    queueMicrotask(sync);
  }
  document.addEventListener('appschooling:access-ready', schedule);
  document.addEventListener('appschooling:access-locked', schedule);
  document.addEventListener('appschooling:access-status', schedule);
  new MutationObserver(schedule).observe(document.body, {childList:true,subtree:true});
  window.AppSchoolingWelcome24 = Object.freeze({status: () => ({
    visible:authorized() && document.documentElement.dataset.appPage === 'inicio' && !!document.querySelector('.home22-greeting')?.getClientRects().length,
    cycleSeconds:16,
    reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })});
  window.AppSchoolingCover25 = Object.freeze({status: () => ({reveals:coverReveals,reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches})});
  window.AppSchoolingTransition23 = Object.freeze({status: () => ({
    route:lastRoute, entries,
    enabled:!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })});
  sync();
})();
