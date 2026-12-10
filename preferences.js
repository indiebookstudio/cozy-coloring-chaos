/* Country defaults and independent visitor preferences for the public site. */
(() => {
  const links = {
    en: ['Books', 'Authors'], it: ['Libri', 'Autori'], de: ['Bücher', 'Autoren'],
    fr: ['Livres', 'Auteurs'], es: ['Libros', 'Autores'], nl: ['Boeken', 'Auteurs'],
    pl: ['Książki', 'Autorzy'], sv: ['Böcker', 'Författare'], ja: ['本', '著者']
  };
  const regions = {
    AT: ['de', 'de'], AU: ['au', 'en'], BE: ['be', 'nl', 'fr', 'de'],
    CA: ['ca', 'en', 'fr'], CH: ['de', 'de', 'fr', 'it'],
    DE: ['de', 'de'], ES: ['es', 'es'], FR: ['fr', 'fr'], GB: ['uk', 'en'],
    IE: ['ie', 'en'], IT: ['it', 'it'], JP: ['jp', 'ja'], NL: ['nl', 'nl'],
    PL: ['pl', 'pl'], SE: ['se', 'sv'], US: ['us', 'en']
  };
  const marketCodes = new Set(Object.values(regions).map(([market]) => market));
  const bookLanguages = ['all', 'en', 'it', 'fr', 'es'];
  const browserTags = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
  const browserLocales = browserTags.map(tag => tag.toLowerCase().split('-')[0]);
  const browserLocale = browserLocales.find(locale => Object.hasOwn(links, locale)) || 'en';
  const browserRegion = browserTags.map(tag => new Intl.Locale(tag).region).find(Boolean);
  const localeMarket = {it: 'it', de: 'de', fr: 'fr', es: 'es', nl: 'nl', pl: 'pl', sv: 'se', ja: 'jp'};

  function defaults(country) {
    const [marketplace, ...languages] = regions[country] || [];
    const uiLocale = browserLocales.find(locale => languages.includes(locale)) || languages[0] || browserLocale;
    return {
      uiLocale,
      bookLanguage: bookLanguages.includes(uiLocale) ? uiLocale : 'en',
      marketplace: marketplace || localeMarket[uiLocale] || 'us'
    };
  }

  const storageKeys = {
    uiLocale: value => Object.hasOwn(links, value),
    bookLanguage: value => bookLanguages.includes(value),
    marketplace: value => marketCodes.has(value)
  };
  const saved = {};
  for (const [key, valid] of Object.entries(storageKeys)) {
    try {
      const value = localStorage.getItem('ccc_' + key);
      if (valid(value)) saved[key] = value;
    } catch {}
  }

  let country;
  try {
    const cached = JSON.parse(sessionStorage.getItem('ccc_country'));
    if (cached?.expires > Date.now() && /^[A-Z]{2}$/.test(cached.country)) country = cached.country;
  } catch {}

  function pageLanguage() {
    const locale = new URL(location.href).searchParams.get('lang');
    return Object.hasOwn(links, locale) ? {uiLocale: locale} : {};
  }
  const state = {...defaults(country || browserRegion), ...saved, ...pageLanguage()};
  document.documentElement.lang = state.uiLocale;
  document.documentElement.classList.add('localize-topbar');
  const listeners = new Set();
  const notify = () => listeners.forEach(fn => fn(state));

  function localizeNavigation(root = document) {
    const [navBooks, navAuthors] = links[state.uiLocale];
    const labels = {navBooks, navAuthors, navFanVideos:'Fan Videos'};
    const carryPageLocale = Boolean(pageLanguage().uiLocale);
    for (const [key, label] of Object.entries(labels)) {
      root.querySelectorAll(`[data-i18n="${key}"]`).forEach(element => {
        element.textContent = label;
        const link = element.closest('.topbar-btn');
        if (link) {
          link.setAttribute('aria-label', label);
          const target = new URL(link.href, location.href);
          if (carryPageLocale) {
            target.searchParams.set('lang', state.uiLocale);
          } else {
            target.searchParams.delete('lang');
          }
          link.href = target.href;
        }
      });
    }
    const topbar = root === document ? document.querySelector('.site-topbar-sticky') : root;
    if (topbar) topbar.dataset.navReady = '';
  }

  window.CCCPreferences = {
    state,
    localizeNavigation,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    set(key, value) {
      if (!storageKeys[key]?.(value)) return;
      const changed = state[key] !== value;
      state[key] = value;
      saved[key] = value;
      try { localStorage.setItem('ccc_' + key, value); } catch {}
      if (changed) notify();
    }
  };

  if (country || (saved.marketplace && (saved.uiLocale || pageLanguage().uiLocale))) return;

  fetch('https://api.country.is/', {credentials:'omit', signal: AbortSignal.timeout(2500)})
    .then(response => response.ok ? response.json() : null)
    .then(result => {
      if (!/^[A-Z]{2}$/.test(result?.country || '')) return;
      try {
        sessionStorage.setItem('ccc_country', JSON.stringify({
          country: result.country, expires: Date.now() + 5 * 60 * 1000
        }));
      } catch {}

      const detected = defaults(result.country);
      const next = {...detected, ...saved, ...pageLanguage()};
      if (Object.keys(state).every(key => state[key] === next[key])) return;
      Object.assign(state, next);
      document.documentElement.lang = state.uiLocale;
      localizeNavigation();
      notify();
    }).catch(() => {});
})();
