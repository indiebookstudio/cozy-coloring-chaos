import { el } from '../i18n.js';

export function renderCulpritCard({ t, culprit, assets }) {
  const asset = assets[culprit.assetId];
  const alt = t('alt.culpritPortraitTemplate', { name: culprit.name });

  return el('section', { className: 'ivory-sheet' }, [
    el('p', { className: 'section-kicker', text: t('solution.sectionALabel') }),
    el('div', { className: 'culprit-card' }, [
      el('div', { className: 'culprit-photo-wrap' }, [
        el('img', {
          className: 'culprit-photo',
          src: asset.path,
          width: asset.width,
          height: asset.height,
          alt,
          loading: 'eager',
          decoding: 'async'
        })
      ]),
      el('div', { className: 'culprit-details' }, [
        el('h1', { className: 'culprit-name', text: culprit.name }),
        el('p', { className: 'culprit-role', text: culprit.role }),
        el('div', { className: 'culprit-box' }, [
          el('span', { className: 'culprit-box-label', text: t('solution.summaryLabel') }),
          el('p', { text: culprit.summary })
        ]),
        el('div', { className: 'culprit-box' }, [
          el('span', { className: 'culprit-box-label', text: t('solution.motiveLabel') }),
          el('p', { text: culprit.motive })
        ])
      ])
    ])
  ]);
}
