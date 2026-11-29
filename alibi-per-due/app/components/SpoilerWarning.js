import { el } from '../i18n.js';
import { renderBackToMenuBar } from './CaseNavigation.js';

export function renderSpoilerWarning({ t, onBack, onReveal, isLoading }) {
  return el('main', {}, [
    renderBackToMenuBar(t, onBack),
    el('section', { className: 'spoiler-gate', role: 'alertdialog', 'aria-labelledby': 'spoiler-title' }, [
      el('span', { className: 'spoiler-badge', text: t('spoiler.badge') }),
      el('h1', { id: 'spoiler-title', className: 'spoiler-title', text: t('spoiler.title') }),
      el('p', { className: 'spoiler-body', text: t('spoiler.body') }),
      el('div', { className: 'spoiler-actions' }, [
        el('button', {
          type: 'button',
          className: 'btn-secondary',
          onClick: onBack,
          disabled: isLoading
        }, t('spoiler.backBtn')),
        el('button', {
          type: 'button',
          className: 'btn-primary-crimson',
          onClick: onReveal,
          disabled: isLoading
        }, isLoading ? t('ui.loadingSolution') : t('spoiler.revealBtn'))
      ])
    ])
  ]);
}
