/* A brief welcome for each verified sign-in; menu navigation never restarts it. */
(() => {
  'use strict';
  let deadline = null, timer = null, queued = false;
  let lastRoute = null, entries = 0;
  const authorized = () => document.documentElement.dataset.schoolAccess === 'authorized';
  const remaining = () => deadline === null ? 0 : Math.max(0, deadline - performance.now());
  function enterRoute() {
    if (!authorized()) { lastRoute = null; return; }
    const route = document.documentElement.dataset.appPage;
    if (route === lastRoute) return;
    if (['academia','boletines','boletin'].includes(route)) {
      const content = document.querySelector('.page-content .academy21');
      if (!content) return;
      content.classList.add('academy23-enter');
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
    if (!authorized()) {
      deadline = null;
      clearTimeout(timer); timer = null;
      if (greeting) { greeting.dataset.welcomeVisible = 'false'; greeting.setAttribute('aria-hidden','true'); }
      return;
    }
    if (greeting && deadline === null) deadline = performance.now() + 4000;
    const show = !!greeting && remaining() > 0;
    if (greeting) {
      greeting.dataset.welcomeVisible = String(show);
      greeting.setAttribute('aria-hidden', String(!show));
    }
    clearTimeout(timer); timer = null;
    if (remaining() > 0) timer = setTimeout(sync, Math.ceil(remaining()));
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
  window.AppSchoolingWelcome23 = Object.freeze({status: () => ({
    shown:authorized() && document.documentElement.dataset.appPage === 'inicio' && deadline !== null && remaining() > 0,
    expired:deadline !== null && remaining() <= 0,
    remainingMs:Math.ceil(remaining())
  })});
  window.AppSchoolingTransition23 = Object.freeze({status: () => ({
    route:lastRoute, entries,
    enabled:!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })});
  sync();
})();
