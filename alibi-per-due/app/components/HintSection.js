import { el } from '../i18n.js';
import { renderBackToMenuBar } from './CaseNavigation.js';
import { renderInvestigatorBanner } from './InvestigatorCard.js';
import { renderHintCard } from './HintCard.js?v=3';

export function renderHintSection({
  t,
  investigator,
  casePublic,
  assets,
  openHintsMap,
  onToggleHint,
  onBackToMenu
}) {
  const isMara = investigator === 'mara';
  const portrait = isMara ? assets.mara_portrait : assets.elias_portrait;
  const portraitAlt = isMara ? t('alt.maraPortrait') : t('alt.eliasPortrait');
  const sectionTitle = isMara ? t('hints.maraSectionTitle') : t('hints.eliasSectionTitle');
  const sectionSubtitle = isMara ? t('hints.maraSectionSubtitle') : t('hints.eliasSectionSubtitle');
  const instructions = isMara ? t('hints.maraInstructions') : t('hints.eliasInstructions');
  const investigatorHints = casePublic.hints[investigator];

  function renderPhaseBlock(phaseTitle, groups) {
    return el('section', { className: 'hint-phase' }, [
      el('h2', { className: 'hint-phase-heading', text: phaseTitle }),
      ...groups.map((grp) =>
        el('div', { className: 'hint-group' }, [
          el('div', { className: 'hint-group-header' }, [
            el('h3', { className: 'hint-group-topic', text: grp.topic }),
            el('span', {
              className: 'hint-group-meta',
              text: [grp.printedPage && `${t('hints.pageLabel')} ${grp.printedPage}`, `${t('hints.cluesLabel')} ${grp.clues}`].filter(Boolean).join(' · ')
            })
          ]),
          el('div', { className: 'hint-levels' },
            grp.levels.map((levelText, idx) => {
              const levelNumber = idx + 1;
              const key = `${investigator}:${grp.id}:${levelNumber}`;
              return renderHintCard({
                t,
                hintId: `${investigator}-${grp.id}`,
                levelNumber,
                text: levelText,
                isOpen: Boolean(openHintsMap[key]),
                onToggle: (isOpen) => onToggleHint(key, isOpen)
              });
            })
          )
        ])
      )
    ]);
  }

  return el('main', {}, [
    renderBackToMenuBar(t, onBackToMenu),
    renderInvestigatorBanner({
      caseLabel: t('caseLabel'),
      caseId: casePublic.caseId,
      caseTitle: casePublic.title,
      sectionTitle,
      sectionSubtitle,
      portraitSrc: portrait.path,
      portraitAlt
    }),
    el('p', { className: 'hints-instructions', text: instructions }),
    renderPhaseBlock(t('hints.phase1Title'), investigatorHints.phase1),
    renderPhaseBlock(t('hints.phase2Title'), investigatorHints.phase2),
    investigatorHints.phase3 && renderPhaseBlock(t('hints.phase3Title'), investigatorHints.phase3),
    renderBackToMenuBar(t, onBackToMenu)
  ]);
}
