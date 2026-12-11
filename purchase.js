/* One purchase presentation in cards, previews and sample confirmations. */
(() => {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.CCCPurchase = {
    productUrl(book, market) {
      const { domain } = AMAZON_MARKETS[market] || AMAZON_MARKETS.us;
      return `https://www.${domain}/dp/${book.asin}`;
    },
    renderOffers(book, market, language) {
      const target = this.productUrl(book, market);
      const label = new URL(target).hostname.replace(/^www\.amazon/, 'Amazon');
      const amazon = `<a class="btn-buy btn-buy-amazon" href="${escape(target)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(book.title)} · ${escape(label)}">${AMAZON_ICON_SVG}<span>${escape(label)}</span></a>`;
      const comingSoon = window.TRANSLATIONS?.[language]?.badgeComingSoon || 'Coming Soon';
      const lulu = book.luluUrl
        ? `<a class="btn-buy btn-buy-lulu" href="${escape(book.luluUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(book.title)} · Lulu">${LULU_FULL_LOGO_SVG}</a>`
        : `<button type="button" class="btn-buy btn-buy-lulu" disabled aria-label="Lulu · ${escape(comingSoon)}">${LULU_FULL_LOGO_SVG}<span>${escape(comingSoon)}</span></button>`;
      return `<div class="purchase-buttons">${amazon}${lulu}</div>`;
    },
    render(book, market, language, selector) {
      const options = selector ? Object.entries(selector.markets).map(([key, info]) =>
        `<option value="${escape(key)}"${market === key ? ' selected' : ''}>${escape(info.name)}</option>`
      ).join('') : '';
      return `<div class="purchase-component" data-purchase-book="${escape(book.id)}">
        ${selector ? `<select class="purchase-market" data-purchase-market aria-label="${escape(selector.label)}">${options}</select>` : ''}
        <div class="purchase-offer" data-purchase-offer${selector ? ' aria-live="polite"' : ''}>${this.renderOffers(book, market, language)}</div>
      </div>`;
    }
  };
})();
