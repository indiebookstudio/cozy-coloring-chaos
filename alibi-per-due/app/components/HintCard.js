import { el } from '../i18n.js';

/**
 * Reusable single hint level card with explicit Show/Hide toggle.
 * Never reveals content automatically; toggling one card never opens others.
 */
export function renderHintCard({ t, hintId, levelNumber, text, isOpen, onToggle }) {
  const bodyId = `hint-body-${hintId}-l${levelNumber}`;
  const levelTitle = t(`hints.levelNames.${levelNumber}`);

  const btn = el('button', {
    type: 'button',
    className: 'hint-toggle-btn',
    'aria-expanded': isOpen ? 'true' : 'false',
    'aria-controls': bodyId,
    text: isOpen ? t('hints.hideHint') : t('hints.showHint'),
    onClick: () => {
      const expanded = body.hidden;
      body.hidden = !expanded;
      btn.setAttribute('aria-expanded', String(expanded));
      btn.textContent = expanded ? t('hints.hideHint') : t('hints.showHint');
      onToggle(expanded);
    }
  });

  const body = el('div', {
    id: bodyId,
    className: 'hint-card-body',
    hidden: !isOpen
  }, [el('p', { style: 'margin:0', text })]);

  return el('div', { className: 'hint-card' }, [
    el('div', { className: 'hint-card-top' }, [
      el('span', { className: 'hint-level-label', text: levelTitle }),
      btn
    ]),
    body
  ]);
}
