/* One purchase presentation in cards, previews and sample confirmations. */
(() => {
  const notices = {
    en:'No verified offer for the selected store. Available at:',
    it:'Nessuna offerta verificata nello store selezionato. Disponibile su:',
    fr:'Aucune offre vérifiée dans la boutique sélectionnée. Disponible sur :',
    es:'Sin oferta verificada en la tienda seleccionada. Disponible en:',
    de:'Kein geprüftes Angebot im gewählten Store. Verfügbar bei:',
    nl:'Geen geverifieerd aanbod in de gekozen winkel. Verkrijgbaar bij:',
    pl:'Brak zweryfikowanej oferty w wybranym sklepie. Dostępne w:',
    sv:'Inget verifierat erbjudande i den valda butiken. Finns hos:',
    pt:'Sem oferta verificada na loja selecionada. Disponível em:',
    ja:'選択したストアで確認済みの販売先はありません。販売先：',
    ko:'선택한 스토어의 확인된 판매처가 없습니다. 판매처:',
    zh:'所选商店暂无已核实的购买链接。可在以下商店购买：'
  };
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.CCCPurchase = {
    render(book, market, language) {
      const offer = window.CCCCatalog.offer(book, market);
      const label = offer.url ? new URL(offer.url).hostname.replace('www.','') : '';
      return `<div class="purchase-component">${!offer.exact ? `<p class="purchase-note">${notices[language] || notices.en}</p>` : ''}<div class="purchase-buttons">${offer.url ? `<a class="btn-buy btn-buy-amazon" href="${escape(offer.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(book.title)} — ${escape(label)}">${escape(label)} ↗</a>` : ''}${offer.lulu ? `<a class="btn-buy btn-buy-lulu" href="${escape(offer.lulu)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(book.title)} — Lulu">Lulu ↗</a>` : ''}</div></div>`;
    }
  };
})();
