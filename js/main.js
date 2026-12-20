const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-nav');

menuToggle?.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  primaryNav?.classList.toggle('is-open', !expanded);
});

primaryNav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation');
  primaryNav.classList.remove('is-open');
}));

const previewTabs = [...document.querySelectorAll('[role="tab"]')];
const previewPanels = previewTabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

function activatePreviewTab(index, moveFocus = false) {
  previewTabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.classList.toggle('is-active', selected);
    previewPanels[tabIndex]?.classList.toggle('is-active', selected);
    if (previewPanels[tabIndex]) previewPanels[tabIndex].hidden = !selected;
  });
  if (moveFocus) previewTabs[index]?.focus();
}

previewTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activatePreviewTab(index));
  tab.addEventListener('keydown', (event) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % previewTabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + previewTabs.length) % previewTabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = previewTabs.length - 1;
    else return;
    event.preventDefault();
    activatePreviewTab(nextIndex, true);
  });
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  document.querySelectorAll('[data-reveal]').forEach((item) => revealObserver.observe(item));
}
