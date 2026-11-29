import { el } from '../i18n.js';

export function renderActionButton({
  badge,
  title,
  subtitle,
  portraitSrc = null,
  portraitAlt = '',
  isSolution = false,
  onClick
}) {
  let visual;
  if (isSolution) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '28');
    svg.setAttribute('height', '28');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>';
    visual = el('div', { className: 'action-dossier-icon' }, [svg]);
  } else {
    visual = el('img', {
      className: 'action-portrait',
      src: portraitSrc,
      alt: portraitAlt,
      loading: 'eager',
      decoding: 'async'
    });
  }

  return el('button', {
    type: 'button',
    className: isSolution ? 'menu-action-btn is-solution' : 'menu-action-btn',
    onClick
  }, [
    visual,
    el('span', { className: 'action-text' }, [
      el('span', { className: 'action-badge', text: badge }),
      el('span', { className: 'action-title', text: title }),
      el('span', { className: 'action-subtitle', text: subtitle })
    ]),
    el('span', { className: 'action-chevron', 'aria-hidden': 'true', text: '›' })
  ]);
}

export function renderInvestigatorBanner({
  caseLabel,
  caseId,
  caseTitle,
  sectionTitle,
  sectionSubtitle,
  portraitSrc,
  portraitAlt
}) {
  return el('section', { className: 'investigator-banner' }, [
    el('img', {
      className: 'investigator-banner-portrait',
      src: portraitSrc,
      alt: portraitAlt,
      loading: 'eager',
      decoding: 'async'
    }),
    el('div', { className: 'investigator-banner-info' }, [
      el('div', { className: 'investigator-banner-case', text: `${caseLabel} ${caseId} · ${caseTitle}` }),
      el('h1', { className: 'investigator-banner-title', text: sectionTitle }),
      el('p', { className: 'investigator-banner-sub', text: sectionSubtitle })
    ])
  ]);
}
