import { el } from '../i18n.js';
import { renderBackToMenuBar } from './CaseNavigation.js';
import { renderCulpritCard } from './CulpritCard.js';
import { renderCaseDiagrams, renderConvergenceDiagram } from './DeductionDiagram.js';

function renderApprovedBlock(block) {
  if (typeof block === 'string') {
    return el('p', { className: 'solution-prose', text: block });
  }
  const [header, ...rows] = block.rows;
  return el('div', { className: 'solution-table-wrap' }, [
    el('table', { className: 'solution-table' }, [
      el('thead', {}, el('tr', {}, header.map((text) => el('th', { scope: 'col', text })))),
      el('tbody', {}, rows.map((row) => el('tr', {}, row.map((text) => el('td', { text })))))
    ])
  ]);
}

export function renderSolutionView({
  t,
  casePublic,
  caseSecret,
  solutionData,
  assets,
  onOpenEpilogue,
  onBackToMenu
}) {
  const { culprit, phase1, phase2, intersection, motiveSection, convergence, steps } = caseSecret;

  const sectionF = el('section', { className: 'ivory-sheet epilogue-cta-box' }, [
    el('button', {
      type: 'button',
      className: 'btn-primary-crimson',
      onClick: onOpenEpilogue
    }, t('solution.readEpilogueBtn'))
  ]);

  if (steps) {
    return el('main', {}, [
      renderBackToMenuBar(t, onBackToMenu),
      el('section', { className: 'ivory-sheet' }, [
        el('h1', { className: 'solution-heading', text: t('solution.culpritTag') }),
        el('p', { className: 'culprit-name', text: culprit.name }),
        culprit.role && el('p', { className: 'culprit-role', text: culprit.role })
      ]),
      ...steps.map(({ title, clues, sections }) => el('section', { className: 'ivory-sheet' }, [
        el('h2', { className: 'solution-heading', text: title }),
        clues && el('p', { className: 'solution-clues', text: clues }),
        ...sections.map((section) => el('section', { className: 'solution-subsection' }, [
          el('h3', { text: section.title }),
          ...section.blocks.map(renderApprovedBlock)
        ]))
      ])),
      sectionF,
      renderBackToMenuBar(t, onBackToMenu)
    ]);
  }

  const sectionB = el('section', { className: 'ivory-sheet' }, [
    el('p', { className: 'section-kicker', text: t('solution.sectionBLabel') }),
    el('h2', { className: 'solution-heading', text: phase1.title }),
    el('p', { className: 'solution-clues', text: `${t('solution.cluesUsedLabel')} ${phase1.clues}` }),
    el('p', { className: 'solution-prose', text: phase1.summary }),
    renderCaseDiagrams({ phase: 1, caseId: casePublic.caseId, solutionData, caseSecret, t }),
    el('p', { className: 'diagram-caption', text: phase1.diagramCaption }),
    el('div', { className: 'key-result-banner' }, [
      el('strong', { text: `${t('solution.keyResultLabel')} ` }),
      phase1.keyResult
    ])
  ]);

  const sectionC = el('section', { className: 'ivory-sheet' }, [
    el('p', { className: 'section-kicker', text: t('solution.sectionCLabel') }),
    el('h2', { className: 'solution-heading', text: phase2.title }),
    el('p', { className: 'solution-clues', text: `${t('solution.cluesUsedLabel')} ${phase2.clues}` }),
    el('p', { className: 'solution-prose', text: phase2.summary }),
    renderCaseDiagrams({ phase: 2, caseId: casePublic.caseId, solutionData, caseSecret, t }),
    el('p', { className: 'diagram-caption', text: phase2.diagramCaption }),
    el('div', { className: 'key-result-banner' }, [
      el('strong', { text: `${t('solution.keyResultLabel')} ` }),
      phase2.keyResult
    ])
  ]);

  const sectionD = el('section', { className: 'ivory-sheet' }, [
    el('p', { className: 'section-kicker', text: t('solution.sectionDLabel') }),
    el('h2', { className: 'solution-heading', text: intersection.title }),
    el('p', { className: 'solution-prose', text: intersection.summary }),
    renderConvergenceDiagram({ convergence, t }),
    el('ul', { className: 'excluded-list', 'aria-label': t('solution.convergence.excludedHeader') },
      intersection.excluded.map((ex) =>
        el('li', { className: 'excluded-item' }, [
          el('strong', { text: ex.name }),
          ex.reason
        ])
      )
    )
  ]);

  const sectionE = el('section', { className: 'ivory-sheet' }, [
    el('p', { className: 'section-kicker', text: t('solution.sectionELabel') }),
    el('h2', { className: 'solution-heading', text: motiveSection.title }),
    el('p', { className: 'solution-clues', text: `${t('solution.cluesUsedLabel')} ${motiveSection.clues}` }),
    ...motiveSection.paragraphs.map((p) => el('p', { className: 'solution-prose', text: p }))
  ]);

  return el('main', {}, [
    renderBackToMenuBar(t, onBackToMenu),
    renderCulpritCard({ t, culprit, assets }),
    sectionB,
    sectionC,
    sectionD,
    sectionE,
    sectionF,
    renderBackToMenuBar(t, onBackToMenu)
  ]);
}
