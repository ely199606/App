/* A brief welcome for each verified sign-in; menu navigation never restarts it. */
(() => {
  'use strict';
  let deadline = null, timer = null, queued = false;
  const authorized = () => document.documentElement.dataset.schoolAccess === 'authorized';
  const remaining = () => deadline === null ? 0 : Math.max(0, deadline - performance.now());
  function sync() {
    queued = false;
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
  sync();
})();
