import { el } from '../i18n.js';
import { renderActionButton } from './InvestigatorCard.js';

export function renderCaseMenu({ t, casePublic, assets, onSelectMara, onSelectElias, onSelectSolution, solutionDisclosure }) {
  const sceneAsset = assets[casePublic.sceneAssetId];
  const maraAsset = assets.mara_portrait;
  const eliasAsset = assets.elias_portrait;

  const sceneAlt = t('alt.sceneTemplate', {
    caseLabel: t('caseLabel'),
    caseNumber: casePublic.caseId,
    setting: casePublic.setting
  });

  const hero = el('section', { className: 'case-hero' }, [
    el('div', { className: 'case-hero-header' }, [
      el('div', { className: 'case-number-box' }, [
        el('span', { className: 'case-number-label', text: t('caseLabel') }),
        el('span', { className: 'case-number-val', text: casePublic.caseId })
      ]),
      el('div', { className: 'case-title-group' }, [
        el('h1', { className: 'case-title', text: casePublic.title }),
        el('p', { className: 'case-setting', text: casePublic.setting })
      ])
    ]),
    el('div', { className: 'case-scene-frame' }, [
      el('img', {
        className: 'case-scene-img',
        src: `${sceneAsset.path}?v=${sceneAsset.bytes}`,
        width: sceneAsset.width,
        height: sceneAsset.height,
        alt: sceneAlt,
        loading: 'eager',
        decoding: 'async'
      })
    ]),
    el('div', { className: 'case-intro' },
      casePublic.introParagraphs.map((p) => el('p', { text: p }))
    )
  ]);

  const actions = el('section', { 'aria-label': t('menu.actionsHeading') }, [
    el('h2', { className: 'menu-actions-heading', text: t('menu.actionsHeading') }),
    el('div', { className: 'menu-actions' }, [
      renderActionButton({
        badge: t('menu.mara.badge'),
        title: t('menu.mara.title'),
        subtitle: t('menu.mara.subtitle'),
        portraitSrc: maraAsset.path,
        portraitAlt: t('alt.maraPortrait'),
        onClick: onSelectMara
      }),
      renderActionButton({
        badge: t('menu.elias.badge'),
        title: t('menu.elias.title'),
        subtitle: t('menu.elias.subtitle'),
        portraitSrc: eliasAsset.path,
        portraitAlt: t('alt.eliasPortrait'),
        onClick: onSelectElias
      }),
      solutionDisclosure ?? renderActionButton({
        badge: t('menu.solution.badge'),
        title: t('menu.solution.title'),
        subtitle: t('menu.solution.subtitle'),
        isSolution: true,
        onClick: onSelectSolution
      })
    ])
  ]);

  return el('main', {}, [hero, actions]);
}
