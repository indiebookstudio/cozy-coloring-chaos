/**
 * Intra-case hash router (#menu, #mara, #elias, #spoiler-check, #solution, #epilogue).
 * Never exposes or links to any other case.
 */

export const VIEWS = {
  MENU: 'menu',
  MARA: 'mara',
  ELIAS: 'elias',
  SPOILER_CHECK: 'spoiler-check',
  SOLUTION: 'solution',
  EPILOGUE: 'epilogue'
};

const VALID_VIEWS = new Set(Object.values(VIEWS));

export function readCurrentView(solutionUnlocked) {
  const raw = (window.location.hash || '').replace(/^#/, '');
  if (!VALID_VIEWS.has(raw)) return VIEWS.MENU;
  if ((raw === VIEWS.SOLUTION || raw === VIEWS.EPILOGUE) && !solutionUnlocked) {
    return VIEWS.SPOILER_CHECK;
  }
  return raw;
}

export function navigateToView(view, onChange) {
  const target = VALID_VIEWS.has(view) ? view : VIEWS.MENU;
  const nextHash = target === VIEWS.MENU ? '' : `#${target}`;
  if (window.location.hash !== nextHash) {
    if (nextHash === '') {
      history.pushState(null, '', window.location.pathname + window.location.search);
    } else {
      window.location.hash = target;
    }
  }
  onChange(target);
  window.scrollTo({ top: 0, behavior: 'auto' });
}
