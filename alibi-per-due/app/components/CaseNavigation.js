import { el } from '../i18n.js';

export function renderMasthead(t, casePublic) {
  return el('header', { className: 'dossier-masthead' }, [
    el('div', { className: 'brand-lockup' }, [
      el('p', { className: 'brand-title' }, [
        `${t('bookTitleLeft')} `,
        el('span', { className: 'brand-title-accent', text: t('bookTitleRight') })
      ]),
      el('span', { className: 'brand-author', text: `${t('authorBy')} ${t('authorName')}` })
    ]),
    el('div', { className: 'case-pill' }, `${t('caseLabel')} ${casePublic.caseId}`)
  ]);
}

export function renderBackToMenuBar(t, onBack) {
  return el('div', { className: 'nav-row' }, [
    el('button', {
      type: 'button',
      className: 'btn-secondary',
      onClick: onBack
    }, [`← ${t('ui.backToCaseMenu')}`])
  ]);
}

export function renderFooter(t) {
  return el('footer', { className: 'dossier-footer' }, [
    el('p', { text: t('ui.footerNote') })
  ]);
}
