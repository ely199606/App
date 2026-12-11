(() => {
  'use strict';
  const root = document.documentElement;
  const host = document.createElement('section');
  host.id = 'school-access';
  host.hidden = true;
  host.inert = true;
  host.tabIndex = -1;
  host.setAttribute('aria-label', 'Acceso de familias');
  host.innerHTML = `<div class="header22-access-hero">${window.AppSchoolingHeader22.markup('access')}<img class="access20-logo" src="icons/colegio-original.png" width="1600" height="989" alt="Colegio Virtual de Chile"></div><div class="access20-card"><h1>Bienvenida, familia</h1><p class="access20-intro">Ingresa con el correo autorizado por el colegio.</p><form class="access20-form" novalidate><label for="access20-email">Correo electrónico</label><input id="access20-email" name="username" type="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="254" required><label for="access20-password">Contraseña</label><div class="access20-password"><input id="access20-password" name="password" type="password" autocomplete="current-password" required><button class="access20-show" type="button" aria-controls="access20-password" aria-pressed="false">Mostrar</button></div><button class="access20-submit" type="submit">Ingresar</button><button type="button" class="access20-recover" data-school-recover>¿Olvidó su contraseña?</button><p class="access20-status" role="status" aria-live="polite"></p></form><p class="access20-help">Si aún no tienes acceso o necesitas ayuda con tu contraseña, comunícate con el colegio.</p><button type="button" class="access20-contact privacy26-login-link" data-privacy26="review">Información de uso y privacidad</button><a class="access20-contact" href="https://colegiovirtualdechile.cl/" target="_blank" rel="noopener noreferrer">Contactar al colegio</a></div>`;
  document.body.appendChild(host);
  const app = document.getElementById('app');
  const form = host.querySelector('form');
  const emailInput = form.elements.username;
  const passwordInput = form.elements.password;
  const submit = host.querySelector('.access20-submit');
  const message = host.querySelector('.access20-status');
  const show = host.querySelector('.access20-show');
  let access = { authorized: false, configured: false, busy: false, email: '', error: '' };
  let surface = '';
  let accountKey = '';
  let pendingTimer;
  const native = () => window.AppSchoolingNative;
  const hasBridge = () => native() && typeof native().getAccessStatus === 'function';
  const escapeText = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function accountCard() {
    return `<div class="card access20-account"><p class="access20-account-email">${escapeText(access.email)}</p><p class="school29-account-levels">${access.levelsKnown?('Niveles registrados: '+escapeText((access.levels||[]).map(id=>({prekinder:'Prekínder',kinder:'Kínder',...Object.fromEntries(Array.from({length:8},(_,i)=>['basico_'+(i+1),(i+1)+'° básico'])),...Object.fromEntries(Array.from({length:4},(_,i)=>['medio_'+(i+1),(i+1)+'° medio']))}[id]||'')).filter(Boolean).join(', ')||'sin niveles asignados')):'El colegio aún debe completar los niveles de esta cuenta.'}</p><div class="family27-account-actions"><button type="button" class="button" data-action="go" data-page="avisos">Mis avisos</button><button type="button" class="button secondary access20-signout" data-school-signout>Cerrar sesión</button></div></div>`;
  }

  function lockInteractions() {
    const dialogOpen = !!document.querySelector('.privacy26-overlay:not([hidden])');
    const appInactive = surface !== 'app' || dialogOpen;
    const loginInactive = surface !== 'login' || dialogOpen;
    if (app) {
      app.inert = appInactive;
      app.setAttribute('aria-hidden', String(appInactive));
    }
    host.inert = loginInactive;
    host.setAttribute('aria-hidden', String(loginInactive));
    const focused = document.activeElement;
    if ((appInactive && app?.contains(focused)) || (loginInactive && host.contains(focused))) focused?.blur?.();
  }

  function blurActiveControl() {
    // Release the Android keyboard before replacing a credential form or dialog.
    if (document.activeElement !== document.body) document.activeElement?.blur?.();
  }

  function clearAccessDialogs() {
    // These APIs close DOM surfaces only; no Firebase or native account action.
    window.AppSchoolingPassword26?.back?.();
    window.AppSchoolingPrivacy26?.sync?.({ authorized: false, usable: false });
    window.AppSchoolingEnrollment27?.sync?.({ authorized: false });
    // Older dialogs restore their opener; it may belong to the outgoing form.
    blurActiveControl();
  }

  function apply(status) {
    const wasAuthorized = access.authorized;
    access = { configured: false, authorized: false, busy: false, error: '', email: '', ...(status || {}) };
    const verified = access.authorized === true && access.configured === true;
    const nextSurface = !verified ? 'login' : access.passwordChangeRequired === true ? 'enrollment' : access.privacyRequired === true ? 'privacy' : access.usable === true ? 'app' : 'login';
    const nextAccountKey = verified ? String(access.uid || access.email || '').trim().toLowerCase() : '';
    const accountChanged = !!accountKey && !!nextAccountKey && accountKey !== nextAccountKey;
    const surfaceChanged = surface !== nextSurface;
    access.authorized = nextSurface === 'app';
    if (surfaceChanged || accountChanged) {
      if (app) app.inert = true;
      host.inert = true;
      blurActiveControl();
      clearAccessDialogs();
    }
    surface = nextSurface;
    accountKey = nextAccountKey;
    // Hide outgoing surfaces before opening the next gate or rendering the app.
    root.dataset.schoolAccess = access.authorized ? 'authorized' : 'locked';
    root.dataset.schoolSurface = surface;
    host.hidden = surface !== 'login';
    if (app) app.hidden = surface !== 'app';
    if (wasAuthorized && (!access.authorized || accountChanged)) document.dispatchEvent(new CustomEvent('appschooling:access-locked'));
    window.AppSchoolingEnrollment27?.sync?.({ ...access, authorized: verified && surface === 'enrollment' });
    window.AppSchoolingPrivacy26?.sync?.({ ...access, authorized: verified && surface !== 'enrollment' });
    lockInteractions();
    submit.disabled = access.busy || !access.configured;
    submit.textContent = access.busy ? 'Verificando…' : 'Ingresar';
    emailInput.disabled = passwordInput.disabled = !!access.busy;
    show.disabled = !!access.busy;
    host.querySelectorAll('[data-school-recover], [data-privacy26]').forEach(button => button.disabled = !!access.busy);
    form.setAttribute('aria-busy', access.busy ? 'true' : 'false');
    message.textContent = access.error || (!access.configured ? 'Abre la aplicación del colegio para ingresar con tus credenciales.' : access.busy ? 'Estamos verificando tu acceso.' : '');
    if (!access.busy) clearTimeout(pendingTimer);
    if (access.authorized) {
      passwordInput.value = '';
      passwordInput.type = 'password';
      show.textContent = 'Mostrar';
      show.setAttribute('aria-pressed', 'false');
      if (!wasAuthorized || accountChanged) {
        blurActiveControl();
        window.scrollTo(0, 0);
        document.dispatchEvent(new CustomEvent('appschooling:access-ready'));
        lockInteractions();
        if (app && !app.inert) {
          app.tabIndex = -1;
          app.focus({ preventScroll: true });
        }
        window.AppSchoolingAvisos?.syncNative?.();
        try { native()?.offerNoticePermission?.(); } catch (_) {}
      }
    }
    document.querySelectorAll('[data-school-account-host]').forEach(el => el.innerHTML = accountCard());
    document.querySelectorAll('[data-school-privacy-host]').forEach(el => el.innerHTML = window.AppSchoolingPrivacy26?.card?.() || '');
  }

  function sync() {
    if (!hasBridge()) { apply(null); return; }
    try { apply(JSON.parse(native().getAccessStatus())); }
    catch (_) { apply({ configured: false, error: 'No pudimos abrir el acceso. Cierra y vuelve a abrir la aplicación.' }); }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (access.busy || !hasBridge()) return;
    const email = emailInput.value.trim();
    if (!email || !emailInput.validity.valid || !passwordInput.value) {
      message.textContent = 'Escribe tu correo y contraseña para ingresar.';
      (!email || !emailInput.validity.valid ? emailInput : passwordInput).focus();
      return;
    }
    const password = passwordInput.value;
    blurActiveControl();
    apply({ ...access, busy: true, error: '' });
    try {
      native().signIn(email, password);
      passwordInput.value = '';
      pendingTimer = setTimeout(sync, 20000);
    } catch (_) {
      passwordInput.value = '';
      apply({ ...access, busy: false, error: 'No pudimos ingresar. Vuelve a intentarlo.' });
    }
  });

  show.addEventListener('click', () => {
    const visible = passwordInput.type === 'password';
    passwordInput.type = visible ? 'text' : 'password';
    show.textContent = visible ? 'Ocultar' : 'Mostrar';
    show.setAttribute('aria-pressed', String(visible));
  });
  document.addEventListener('appschooling:access-status', event => apply(event.detail));
  document.addEventListener('click', event => {
    if (!event.target.closest?.('[data-school-signout]')) return;
    event.preventDefault();
    if (!hasBridge()) return;
    // Hide immediately; native signOut invalidates all pending authentication callbacks.
    apply({ ...access, authorized: false, email: '' });
    native().signOut();
    window.scrollTo(0, 0);
  });
  window.AppSchoolingAccess = Object.freeze({
    authorized: () => access.authorized,
    accountCard,
    sync,
    back: () => { if (window.AppSchoolingEnrollment27?.back?.()) return true; if (window.AppSchoolingPassword26?.back?.()) return true; if (window.AppSchoolingPrivacy26?.back?.()) return true; if (access.authorized) return false; document.activeElement?.blur?.(); return true; }
  });
  // Recovery, privacy review and enrollment can be opened independently. Keep
  // their underlying surface inert, including when an asynchronous close restores focus.
  new MutationObserver(lockInteractions).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  sync();
})();
