'use strict';

/* Superior Security — public site behaviour: mobile menu, dropdown menus,
   copyright year, and the quote-click alert: a click on a SafeStreets quote
   link emails Superior Security a notice without contact details. Commercial
   and builder inquiries use the separate contact form. */

const navigation = document.querySelector('#navigation');
const menuToggle = document.querySelector('.menu-toggle');
const groups = Array.from(document.querySelectorAll('.nav-group'));

function closeGroups(except) {
  groups.forEach((group) => {
    if (group === except) return;
    group.classList.remove('open');
    group.querySelector('button').setAttribute('aria-expanded', 'false');
  });
}

function closeNavigation() {
  if (!navigation || !menuToggle) return;
  navigation.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  closeGroups();
}

if (navigation && menuToggle) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    navigation.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNavigation));
}

groups.forEach((group) => {
  const button = group.querySelector('button');
  button.addEventListener('click', () => {
    const open = !group.classList.contains('open');
    closeGroups(group);
    group.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  });
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-group')) closeGroups();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeNavigation();
});

// Mark the current page in the menu.
const here = window.location.pathname.replace(/\/$/, '/index.html');
document.querySelectorAll('#navigation a').forEach((link) => {
  if (link.getAttribute('href').includes('#')) return;
  const target = link.getAttribute('href');
  if (target && target !== '/admin/' && (target === here || (target === '/' && here === '/index.html'))) {
    link.setAttribute('aria-current', 'page');
    const group = link.closest('.nav-group');
    if (group) group.querySelector('button').classList.add('current');
  }
});

const year = document.querySelector('#copyright-year');
if (year) year.textContent = String(new Date().getFullYear());

// ---- Quote alerts -----------------------------------------------------------
// A click on a SafeStreets quote link tells Superior Security that a visitor
// went to the quote page. No personal details are sent, and the link opens
// whether or not the alert gets through.
document.querySelectorAll('[data-quote-link]').forEach((link) => {
  link.addEventListener('click', () => {
    // One alert per browser every 30 minutes, so a visitor who clicks several
    // buttons counts once. Different visitors each send their own alert.
    try {
      const last = Number(window.localStorage.getItem('quoteClickAlert') || 0);
      if (Date.now() - last < 30 * 60 * 1000) return;
      window.localStorage.setItem('quoteClickAlert', String(Date.now()));
    } catch { /* storage unavailable: send the alert anyway */ }
    try {
      fetch('/api/quote-clicks', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: window.location.pathname, label: link.dataset.quoteLink })
      }).catch(() => {});
    } catch { /* never block the link */ }
  });
});
