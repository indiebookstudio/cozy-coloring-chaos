import { el } from '../i18n.js';
import { renderActionButton } from './InvestigatorCard.js';
import { renderSolutionSteps } from './SolutionStep.js?v=10';

function reviewLinks(t) {
  const asin = { it: 'B0HTYGJWXG', en: '', fr: '' }[t('locale')];
  if (!/^[A-Z0-9]{10}$/.test(asin)) return [];
  const store = t('locale') === 'it' ? 'www.amazon.it' : t('locale') === 'fr' ? 'www.amazon.fr' : 'www.amazon.com';
  return [el('aside', { className: 'ivory-sheet reader-review' }, [
    el('h3', { className: 'solution-heading', text: t('review.heading') }),
    el('p', { className: 'solution-prose', text: t('review.body') }),
    el('a', { className: 'btn-primary-crimson', href: 'https://' + store + '/review/create-review?asin=' + asin,
      target: '_blank', rel: 'noopener noreferrer', text: t('review.button') })
  ])];
}

function renderVerdict(t, culprit, portrait) {
  return el('section', { className: 'ivory-sheet verdict-card', 'aria-labelledby': 'verdict-name' }, [
    el('div', { className: 'verdict-identity' }, [
      el('img', {
        src: portrait.path,
        width: portrait.width,
        height: portrait.height,
        alt: t('alt.culpritPortraitTemplate', { name: culprit.name }),
        decoding: 'async'
      }),
      el('div', {}, [
        el('p', { className: 'section-kicker', text: t('solution.culpritTag') }),
        el('h2', { id: 'verdict-name', tabindex: -1, text: culprit.name }),
        el('p', { className: 'verdict-role', text: culprit.role })
      ])
    ]),
    el('dl', { className: 'verdict-findings' }, [
      el('dt', { text: t('solution.motiveLabel') }),
      el('dd', { text: culprit.motive }),
      el('dt', { text: t('solution.decisiveClueLabel') }),
      el('dd', { text: culprit.decisiveClue })
    ])
  ]);
}

function renderEpilogue(t, epilogue, image) {
  return el('article', { className: 'ivory-sheet', 'aria-labelledby': 'epilogue-heading' }, [
    el('h2', { id: 'epilogue-heading', className: 'section-kicker', text: t('epilogue.badge') }),
    el('h3', { className: 'epilogue-title', text: epilogue.title }),
    epilogue.subtitle && el('p', { className: 'solution-prose', text: epilogue.subtitle }),
    el('figure', { className: 'epilogue-image-wrap' }, [
      el('img', {
        src: `${image.path}?v=${image.bytes}`,
        width: image.width,
        height: image.height,
        alt: epilogue.imageAlt || t('alt.epilogueImageTemplate', { title: epilogue.title }),
        loading: 'lazy',
        decoding: 'async'
      })
    ]),
    el('div', { className: 'epilogue-prose' }, epilogue.paragraphs.map((text) => el('p', { text })))
  ]);
}

export function renderSolutionDisclosure({ t, load }) {
  const panel = el('div', { id: 'solution-panel', className: 'solution-panel', hidden: true });
  const status = el('p', { className: 'solution-status', role: 'status', hidden: true });
  const trigger = renderActionButton({
    badge: t('menu.solution.badge'),
    title: t('menu.solution.title'),
    subtitle: t('menu.solution.subtitle'),
    isSolution: true,
    onClick: toggle
  });
  const title = trigger.querySelector('.action-title');
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');

  const cancel = el('button', {
    type: 'button',
    className: 'btn-secondary',
    autofocus: true,
    onClick: () => dialog.close()
  }, t('spoiler.backBtn'));
  const dialog = el('dialog', {
    className: 'spoiler-gate solution-confirmation',
    'aria-labelledby': 'solution-confirmation-title',
    'aria-describedby': 'solution-confirmation-description'
  }, [
    el('span', { className: 'spoiler-badge', text: t('spoiler.badge') }),
    el('h2', { id: 'solution-confirmation-title', className: 'spoiler-title', text: t('spoiler.title') }),
    el('p', { id: 'solution-confirmation-description', className: 'spoiler-body', text: t('spoiler.body') }),
    el('div', { className: 'spoiler-actions' }, [
      cancel,
      el('button', {
        type: 'button',
        className: 'btn-primary-crimson',
        onClick: () => {
          dialog.close();
          reveal();
        }
      }, t('spoiler.revealBtn'))
    ])
  ]);

  function close() {
    panel.hidden = true;
    panel.replaceChildren();
    trigger.setAttribute('aria-expanded', 'false');
    title.textContent = t('menu.solution.title');
    trigger.focus({ preventScroll: true });
    trigger.scrollIntoView({ block: 'start' });
  }

  function toggle() {
    if (!panel.hidden) {
      close();
      return;
    }
    if (trigger.getAttribute('aria-busy') === 'true') return;
    trigger.focus({ preventScroll: true });
    dialog.showModal();
  }

  async function reveal() {
    trigger.setAttribute('aria-busy', 'true');
    status.hidden = false;
    status.textContent = t('ui.loadingSolution');
    try {
      const { assets, caseId, caseSecret, renderProof } = await load();
      if (!trigger.isConnected) return;

      const { culprit, epilogue, steps } = caseSecret;
      const portrait = assets[culprit.assetId ?? `case_${caseId}_culprit`];
      const verdict = renderVerdict(t, culprit, portrait);
      panel.replaceChildren(
        verdict,
        el('section', { 'aria-labelledby': 'deduction-heading' }, [
          el('h2', { id: 'deduction-heading', className: 'verdict-section-heading', text: t('solution.deductionLabel') }),
          ...(renderProof ? renderProof() : renderSolutionSteps(steps, 'h3', 'h4'))
        ]),
        renderEpilogue(t, epilogue, assets[epilogue.assetId]),
        ...reviewLinks(t),
        el('button', { type: 'button', className: 'btn-primary-crimson', onClick: close }, t('solution.closeLabel'))
      );
      status.hidden = true;
      status.textContent = '';
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      title.textContent = t('solution.closeLabel');
      verdict.querySelector('#verdict-name').focus({ preventScroll: true });
      trigger.scrollIntoView({ block: 'start' });
    } catch (error) {
      if (!trigger.isConnected) return;
      console.error(error);
      status.textContent = t('solution.loadError');
    } finally {
      trigger.removeAttribute('aria-busy');
    }
  }

  return el('div', {}, [trigger, status, panel, dialog]);
}
