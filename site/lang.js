// English / French switch. English is the markup; French sits in data-fr. No dependency, no cookie.
(() => {
  const root = document.documentElement, KEY = 'hic.site.lang';
  const texts = [...document.querySelectorAll('[data-fr]')], labels = [...document.querySelectorAll('[data-fr-label]')];
  texts.forEach((n) => { n.dataset.en = n.innerHTML; });
  labels.forEach((n) => { n.dataset.enLabel = n.getAttribute('aria-label'); });
  const titles = { en: document.title, fr: root.dataset.frTitle };
  const button = document.querySelector('.lang');
  let lang;

  function show(next) {
    lang = next;
    root.lang = lang;
    document.title = titles[lang];
    texts.forEach((n) => { n.innerHTML = n.dataset[lang]; });
    labels.forEach((n) => { n.setAttribute('aria-label', n.dataset[lang + 'Label']); });
    button.querySelectorAll('b').forEach((b) => b.classList.toggle('on', b.dataset.l === lang));
    dispatchEvent(new Event('hic:lang'));
  }

  // ?lang=fr or ?lang=en wins, then the visitor's last choice, then their browser, then English.
  const known = (l) => l === 'fr' || l === 'en';
  let first = new URLSearchParams(location.search).get('lang');
  if (!known(first)) try { first = localStorage.getItem(KEY); } catch (e) { /* storage may be blocked */ }
  if (!known(first)) first = (navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  show(first);

  button.addEventListener('click', () => {
    const next = lang === 'fr' ? 'en' : 'fr';
    try { localStorage.setItem(KEY, next); } catch (e) { /* keep the choice for this visit only */ }
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) { url.searchParams.set('lang', next); history.replaceState(null, '', url); }
    if (document.startViewTransition) document.startViewTransition(() => show(next)); else show(next);
  });
})();
