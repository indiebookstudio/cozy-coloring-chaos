import { el } from '../i18n.js';

export function renderEpilogueView({
  t,
  casePublic,
  epilogue,
  assets,
  onBackToSolution,
  onBackToMenu
}) {
  const asset = assets[epilogue.assetId];
  const alt = epilogue.imageAlt || t('alt.epilogueImageTemplate', { title: epilogue.title });

  const sheet = el('article', { className: 'ivory-sheet' }, [
    el('p', { className: 'section-kicker', text: `${t('caseLabel')} ${casePublic.caseId} · ${t('epilogue.badge')}` }),
    el('h1', { className: 'epilogue-title', text: epilogue.title }),
    el('div', { className: 'epilogue-image-wrap' }, [
      el('img', {
        src: asset.path,
        width: asset.width,
        height: asset.height,
        alt,
        loading: 'lazy',
        decoding: 'async'
      })
    ]),
    el('div', { className: 'epilogue-prose' },
      epilogue.paragraphs.map((p) => el('p', { text: p }))
    ),
    el('div', { className: 'epilogue-actions' }, [
      el('button', {
        type: 'button',
        className: 'btn-ivory-outline',
        onClick: onBackToSolution
      }, `← ${t('epilogue.backToSolutionBtn')}`),
      el('button', {
        type: 'button',
        className: 'btn-primary-crimson',
        onClick: onBackToMenu
      }, t('epilogue.backToMenuBtn'))
    ])
  ]);

  return el('main', {}, [sheet]);
}
