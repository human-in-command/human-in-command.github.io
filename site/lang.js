// Language menu. It works without this file; this adds the remembered choice and the ways to close it.
(() => {
  const menu = document.getElementById('lang');
  const remember = (a) => { try { localStorage.setItem('hic.site.lang', a.hreflang); } catch { /* storage may be blocked */ } };
  for (const a of menu.querySelectorAll('a')) {
    a.addEventListener('auxclick', () => remember(a));
    a.addEventListener('click', (e) => {
      remember(a);
      if (a.getAttribute('aria-current')) { e.preventDefault(); menu.open = false; }
      else a.hash = location.hash;
    });
  }
  addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
})();
