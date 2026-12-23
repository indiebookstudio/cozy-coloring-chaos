import { el } from '../i18n.js';

// KDP paperback stores. A change of store must never change the book's edition.
const stores = {
  US: 'com', GB: 'co.uk', CA: 'ca', AU: 'com.au', IE: 'ie', BE: 'com.be',
  FR: 'fr', DE: 'de', IT: 'it', JP: 'co.jp', NL: 'nl', PL: 'pl', ES: 'es', SE: 'se'
};
const neighbours = { AT: 'DE', CH: 'DE', NZ: 'AU', PT: 'ES', GG: 'GB', IM: 'GB', JE: 'GB' };
const countryURL = 'https://cozy-coloring-chaos-saluccimarco-3318s-projects.vercel.app/api/alibi-country';
const preferenceKey = 'alibi.en.reviewStore';

export function marketFor(country) {
  if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) return 'US';
  return Object.hasOwn(stores, country) ? country : neighbours[country] || 'US';
}

function browserMarket() {
  try { return marketFor(new Intl.Locale(navigator.language).region); }
  catch { return 'US'; }
}

async function detectMarket() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(countryURL, {
      signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
    });
    if (response.ok) {
      const { country } = await response.json();
      if (typeof country === 'string' && /^[A-Z]{2}$/.test(country)) return marketFor(country);
    }
  } catch { /* A failed lookup must not interrupt the epilogue. */ }
  finally { clearTimeout(timer); }
  return browserMarket();
}

export function reviewTarget(market, asin) {
  const suffix = stores[marketFor(market)];
  const direct = typeof asin === 'string' && /^[A-Z0-9]{10}$/.test(asin);
  const path = direct ? 'create-review?asin=' + asin : 'review-your-purchases';
  return { href: 'https://www.amazon.' + suffix + '/review/' + path, direct, store: 'Amazon.' + suffix };
}

export function renderReview(t, asin) {
  const locale = t('locale');
  const button = el('a', { className: 'btn-primary-crimson', target: '_blank', rel: 'noopener noreferrer' });
  const instruction = el('p', { className: 'review-instruction' });
  const card = el('aside', { className: 'ivory-sheet reader-review', 'aria-labelledby': 'review-title' }, [
    el('h3', { id: 'review-title', className: 'solution-heading', text: t('review.heading') }),
    el('p', { className: 'solution-prose', text: t('review.body') }),
    instruction, button
  ]);
  function show(market) {
    const { href, direct, store } = reviewTarget(market, asin);
    instruction.hidden = direct;
    if (!direct) instruction.textContent = t('review.chooseBook');
    button.textContent = t('review.button', { store });
    button.href = href;
    button.removeAttribute('aria-busy');
  }
  if (locale !== 'en') {
    show(locale === 'it' ? 'IT' : 'FR');
    return card;
  }

  const selector = el('select', {}, Object.entries(stores).map(([value, suffix]) =>
    el('option', { value, text: 'Amazon.' + suffix })));
  card.insertBefore(el('label', { className: 'review-store' }, [t('review.store'), selector]), button);
  let chosen = false;
  selector.addEventListener('change', () => {
    chosen = true;
    show(selector.value);
    try { sessionStorage.setItem(preferenceKey, selector.value); } catch { /* Storage is optional. */ }
  });
  let saved;
  try { saved = sessionStorage.getItem(preferenceKey); } catch { /* Private browsing. */ }
  if (Object.hasOwn(stores, saved)) {
    selector.value = saved;
    show(saved);
  } else {
    selector.value = browserMarket();
    button.setAttribute('aria-busy', 'true');
    button.textContent = t('review.detecting');
    detectMarket().then(market => {
      if (chosen || !card.isConnected) return;
      selector.value = market;
      show(market);
    });
  }
  return card;
}
