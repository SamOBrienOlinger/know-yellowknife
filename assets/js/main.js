import './privacy.js?v=20261212-guide';
import { initialiseTranslationControl } from './translation.js?v=20261230';

const toggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('#site-menu');

if (toggle && menu) {
  const label = toggle.querySelector('.nav-toggle-label');
  // The unenhanced HTML keeps navigation visible. Collapse it only once this
  // controller is ready, so a failed module never strands mobile readers.
  const nav = toggle.closest('nav');
  nav.dataset.enhanced = 'true';
  toggle.hidden = false;

  function closeSections(except = null) {
    for (const section of menu.querySelectorAll('.nav-dropdown[open]')) {
      if (!section.contains(except)) section.open = false;
    }
  }

  function setMenu(open) {
    if (!open) closeSections();
    if (menu.classList.contains('open') === open) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (label) label.textContent = open ? 'Close' : 'Menu';
  }

  toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) {
      setMenu(false);
    } else {
      closeSections(event.target);
    }
  });

  // Let pointer clicks finish before collapsing a panel above the next button.
  document.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible') || document.querySelector('#site-privacy-dialog[open]')) return;
    if (!nav.contains(event.target)) setMenu(false);
    else closeSections(event.target);
  });

  document.addEventListener('keydown', event => {
    // Let a nested translation disclosure or modal consume its own first Escape.
    const nestedOpen = menu.querySelector('.translate-toggle[aria-expanded="true"]') || document.querySelector('#site-privacy-dialog[open]');
    if (event.key === 'Escape' && !nestedOpen) {
      const section = menu.querySelector('.nav-dropdown[open]');
      if (section) {
        section.open = false;
        section.querySelector('summary').focus();
      } else if (toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    }
  });

  // Keep the first destination visible even on short landscape screens.
  menu.addEventListener('toggle', event => {
    const section = event.target;
    if (section.open && menu.classList.contains('open') && section.matches('.nav-dropdown')) {
      const firstLink = section.querySelector('a');
      if (firstLink.getBoundingClientRect().bottom > menu.getBoundingClientRect().bottom) {
        menu.scrollTop += section.getBoundingClientRect().top - menu.getBoundingClientRect().top;
      }
    }
  }, true);

  const desktopMenu = window.matchMedia('(min-width: 761px)');
  desktopMenu.addEventListener('change', () => setMenu(false));
}

document.querySelectorAll('a[target="_blank"]').forEach(link => {
  link.rel = 'noopener noreferrer';
});

const projectLinks = document.querySelector('.site-footer .footer-grid > div:last-child ul');
if (projectLinks && !projectLinks.querySelector('a[href="accessibility.html"]')) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = 'accessibility.html';
  link.textContent = 'Accessibility';
  item.append(link);
  projectLinks.prepend(item);
}

initialiseTranslationControl(menu);

document.querySelectorAll('[data-print]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => window.print());
});
