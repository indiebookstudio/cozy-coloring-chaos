import { el } from '../i18n.js';

export function renderConvergenceDiagram({ convergence, t }) {
  return el('div', { className: 'diagram-box', role: 'region', 'aria-label': t('solution.convergence.title') }, [
    el('h3', { className: 'diagram-title', text: t('solution.convergence.title') }),
    el('div', { className: 'convergence-grid' }, [
      el('div', { className: 'convergence-card' }, [
        el('span', { className: 'convergence-card-label', text: t('solution.convergence.maraHeader') }),
        el('p', { text: convergence.mara })
      ]),
      el('div', { className: 'convergence-card' }, [
        el('span', { className: 'convergence-card-label', text: t('solution.convergence.eliasHeader') }),
        el('p', { text: convergence.elias })
      ]),
      el('div', { className: 'convergence-result' }, [
        el('span', { className: 'convergence-result-label', text: t('solution.convergence.intersectionHeader') }),
        el('span', { className: 'convergence-result-text', text: convergence.result })
      ])
    ])
  ]);
}
