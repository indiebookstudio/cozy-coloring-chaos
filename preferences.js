/* Independent visitor preferences. Shared by public pages only. */
(() => {
  const locales = ['en','it','de','fr','es','nl','pl','sv','ja'];
  const markets = ['us','uk','de','fr','es','it','nl','pl','se','be','ie','jp','ca','au'];
  const countryDefaults = country => {
    const c = String(country || '').toUpperCase();
    const locale = ({IT:'it',DE:'de',AT:'de',FR:'fr',ES:'es',NL:'nl',PL:'pl',SE:'sv',JP:'ja'})[c] || 'en';
    const marketplace = ({US:'us',GB:'uk',IT:'it',DE:'de',AT:'de',CH:'de',FR:'fr',ES:'es',NL:'nl',PL:'pl',SE:'se',BE:'be',IE:'ie',JP:'jp',CA:'ca',AU:'au'})[c] || 'us';
    return {uiLocale:locale, bookLanguage:locale === 'en' || ['it','fr','es'].includes(locale) ? locale : 'en', marketplace};
  };
  const saved = {};
  for (const key of ['uiLocale','bookLanguage','marketplace']) {
    try { saved[key] = localStorage.getItem('ccc_' + key); } catch {}
  }
  const browserLocale = navigator.language || 'en-US';
  const fallback = countryDefaults(browserLocale.split('-')[1] || ({it:'IT',de:'DE',fr:'FR',es:'ES',nl:'NL',pl:'PL',sv:'SE',ja:'JP'})[browserLocale.split('-')[0]] || 'US');
  const url = new URL(location.href);
  if (locales.includes(url.searchParams.get('lang'))) saved.uiLocale = url.searchParams.get('lang');
  if (!locales.includes(saved.uiLocale)) delete saved.uiLocale;
  if (!['all','en','it','fr','es'].includes(saved.bookLanguage)) delete saved.bookLanguage;
  if (!markets.includes(saved.marketplace)) delete saved.marketplace;
  const state = {...fallback, ...Object.fromEntries(Object.entries(saved).filter(([,v]) => v))};
  const listeners = new Set();
  let resolving = false;
  const notify = () => listeners.forEach(fn => fn(state));
  window.CCCPreferences = {state, countryDefaults, subscribe(fn) {listeners.add(fn); return () => listeners.delete(fn);}, set(key,value) {
    if (!Object.hasOwn(state,key) || state[key] === value) return;
    state[key] = value; saved[key] = value;
    try {localStorage.setItem('ccc_' + key,value);} catch {}
    if (!resolving) notify();
  }};
  // IP country, not browser language. Explicit choices always take precedence.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(),4000);
  fetch('https://api.country.is/', {signal:controller.signal, credentials:'omit'})
    .then(r => {if (!r.ok) throw new Error('Country lookup unavailable'); return r.json();})
    .then(data => {
      if (!/^[A-Z]{2}$/.test(data.country)) return;
      const defaults = countryDefaults(data.country);
      resolving = true;
      for (const key of Object.keys(defaults)) if (!saved[key]) state[key] = defaults[key];
      resolving = false; document.documentElement.dataset.visitorCountry=data.country; notify();
    }).catch(() => {}).finally(() => clearTimeout(timeout));
})();
