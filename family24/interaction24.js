/* Gentle route entries and a readable, recurring home greeting. */
(() => {
  'use strict';
  let queued = false;
  let lastRoute = null, entries = 0;
  const authorized = () => document.documentElement.dataset.schoolAccess === 'authorized';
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
  window.AppSchoolingTransition23 = Object.freeze({status: () => ({
    route:lastRoute, entries,
    enabled:!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })});
  sync();
})();
