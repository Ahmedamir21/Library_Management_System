// helpers used by every page

async function api(path, options) {
  options = options || {};
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);   // do not wait forever
  const headers = { 'Content-Type': 'application/json' };
  const csrf = document.querySelector('meta[name="csrf-token"]');
  if (csrf) headers['X-CSRF-Token'] = csrf.getAttribute('content');
  let res;
  try {
    res = await fetch('/api' + path, {
      method: options.method || 'GET',
      headers: headers,
      credentials: 'same-origin',
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    const err = new Error('Cannot reach the server, check that it is running and try again');
    err.status = 0;
    throw err;
  } finally {
    clearTimeout(timer);
  }
  let data = {};
  try { data = await res.json(); } catch (e) { /* no body */ }
  if (res.status === 401 && !location.pathname.startsWith('/login')) {
    location.href = '/login';
  }
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

function toast(text, type) {
  let box = document.getElementById('toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtDate(d) {
  if (!d) return '-';
  const text = new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  // bdi keeps the date in one left-to-right piece inside Arabic (right-to-left) pages
  return '<bdi>' + text + '</bdi>';
}

function statusBadge(b) {
  let html = '<span class="badge ' + b.status + '">' + b.status + '</span>';
  if (b.is_overdue) html += '<span class="badge overdue">Overdue</span>';
  return html;
}

function sortList(list, key, dir) {
  const sign = dir === 'desc' ? -1 : 1;
  return list.slice().sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
    return String(x).localeCompare(String(y)) * sign;
  });
}

async function logout() {
  await api('/logout', { method: 'POST' });
  // the PWA cache keeps copies of private pages: clear it before leaving
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'clear-cache' });
    }
  } catch (e) { /* the cache is optional */ }
  location.href = '/login';
}

// password fields: hold the eye to see the password, release to hide it
document.querySelectorAll('[data-eye]').forEach(btn => {
  const input = document.getElementById(btn.dataset.eye);
  if (!input) return;
  const show = () => { input.type = 'text'; btn.classList.add('on'); };
  const hide = () => { input.type = 'password'; btn.classList.remove('on'); };
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); show(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, hide));
  btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  btn.addEventListener('keyup', hide);
  btn.addEventListener('blur', hide);
});

// PWA: register the service worker so the app can be installed and the pages
// already visited keep working offline. The API is never cached.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {
      /* offline mode is optional: the app works normally without it */
    });
  });
}

// PWA: the install button inside the page. Chrome, Edge and Android browsers
// fire beforeinstallprompt when the app can be installed; we keep the event
// and use it when the user presses the button. iPhone has no such event, so it
// sees a short "Add to Home Screen" hint instead.
let installPrompt = null;

function pwaInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function showInstall(show) {
  document.querySelectorAll('[data-install]').forEach(function (b) { b.hidden = !show; });
}

window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  installPrompt = e;
  showInstall(true);
});

window.addEventListener('appinstalled', function () {
  installPrompt = null;
  showInstall(false);
});

async function installApp() {
  if (!installPrompt) return;
  installPrompt.prompt();
  const choice = await installPrompt.userChoice;
  if (choice.outcome === 'accepted') {
    installPrompt = null;
    showInstall(false);
  }
}

document.addEventListener('DOMContentLoaded', function () {
  if (pwaInstalled()) showInstall(false);
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /safari/i.test(navigator.userAgent) && !/chrome|chromium|crios|fxios|edg/i.test(navigator.userAgent);
  if (isIOS && isSafari && !pwaInstalled()) {
    document.querySelectorAll('[data-install-ios]').forEach(function (h) { h.hidden = false; });
  }
});
