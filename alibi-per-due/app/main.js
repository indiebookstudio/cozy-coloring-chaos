import { createTranslator, el } from './i18n.js';
import { VIEWS, readCurrentView, navigateToView } from './router.js';
import { renderMasthead, renderFooter } from './components/CaseNavigation.js';
import { renderCaseMenu } from './components/CaseMenu.js?v=4';
import { renderHintSection } from './components/HintSection.js?v=3';
import { renderSpoilerWarning } from './components/SpoilerWarning.js';
import { renderSolutionView } from './components/SolutionStep.js?v=4';
import { renderEpilogueView } from './components/Epilogue.js';

const BASE_PATH = '/alibi-per-due';
const IT_VERSION = '3';

async function fetchJson(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} loading ${url}`);
  }
  return res.json();
}

async function boot() {
  const root = document.getElementById('alibi-app');
  const locale = document.body.dataset.locale;
  const caseId = document.body.dataset.case;
  const isItalian = locale === 'it';
  const version = isItalian ? IT_VERSION : '1.0';

  if (!root || !locale || !caseId) {
    return;
  }

  const state = {
    common: null,
    casePublic: null,
    caseSecret: null,
    solutionData: null,
    assets: null,
    solutionUnlocked: false,
    loadingSecret: false,
    openHintsMap: {},
    view: VIEWS.MENU
  };

  function getT() {
    return createTranslator(state.common, state.casePublic, state.caseSecret);
  }

  function render() {
    const t = getT();
    root.innerHTML = '';
    root.appendChild(renderMasthead(t, state.casePublic));

    if (state.view === VIEWS.MENU) {
      root.appendChild(
        renderCaseMenu({
          t,
          casePublic: state.casePublic,
          assets: state.assets,
          onSelectMara: () => navigateToView(VIEWS.MARA, setView),
          onSelectElias: () => navigateToView(VIEWS.ELIAS, setView),
          onSelectSolution: () => {
            const target = state.solutionUnlocked ? VIEWS.SOLUTION : VIEWS.SPOILER_CHECK;
            navigateToView(target, setView);
          }
        })
      );
    } else if (state.view === VIEWS.MARA || state.view === VIEWS.ELIAS) {
      root.appendChild(
        renderHintSection({
          t,
          investigator: state.view,
          casePublic: state.casePublic,
          assets: state.assets,
          openHintsMap: state.openHintsMap,
          onToggleHint: (key, isOpen) => { state.openHintsMap[key] = isOpen; },
          onBackToMenu: () => navigateToView(VIEWS.MENU, setView)
        })
      );
    } else if (state.view === VIEWS.SPOILER_CHECK) {
      root.appendChild(
        renderSpoilerWarning({
          t,
          isLoading: state.loadingSecret,
          onBack: () => navigateToView(VIEWS.MENU, setView),
          onReveal: revealSolution
        })
      );
    } else if (state.view === VIEWS.SOLUTION && state.solutionUnlocked) {
      root.appendChild(
        renderSolutionView({
          t,
          casePublic: state.casePublic,
          caseSecret: state.caseSecret,
          solutionData: state.solutionData,
          assets: state.assets,
          onOpenEpilogue: () => navigateToView(VIEWS.EPILOGUE, setView),
          onBackToMenu: () => navigateToView(VIEWS.MENU, setView)
        })
      );
    } else if (state.view === VIEWS.EPILOGUE && state.solutionUnlocked) {
      root.appendChild(
        renderEpilogueView({
          t,
          casePublic: state.casePublic,
          epilogue: state.caseSecret.epilogue,
          assets: state.assets,
          onBackToSolution: () => navigateToView(VIEWS.SOLUTION, setView),
          onBackToMenu: () => navigateToView(VIEWS.MENU, setView)
        })
      );
    }

    root.appendChild(renderFooter(t));
  }

  function setView(nextView) {
    if (nextView !== state.view) state.openHintsMap = {};
    state.view = nextView;
    render();
  }

  async function revealSolution() {
    if (state.solutionUnlocked) {
      navigateToView(VIEWS.SOLUTION, setView);
      return;
    }
    state.loadingSecret = true;
    render();
    try {
      const [caseSecret, solutionData] = await Promise.all([
        fetchJson(`${BASE_PATH}/locales/${locale}/cases/${caseId}.secret.json?v=${version}`),
        isItalian ? null : fetchJson(`${BASE_PATH}/data/cases/${caseId}.solution.json?v=${version}`)
      ]);
      state.caseSecret = caseSecret;
      state.solutionData = solutionData;
      state.solutionUnlocked = true;
      state.loadingSecret = false;
      navigateToView(VIEWS.SOLUTION, setView);
    } catch (err) {
      console.error(err);
      state.loadingSecret = false;
      renderError(getT());
    }
  }

  function renderError(t) {
    root.innerHTML = '';
    root.appendChild(
      el('div', { className: 'alibi-error' }, [
        el('h1', { className: 'spoiler-title', text: t('ui.errorTitle') }),
        el('p', { className: 'spoiler-body', text: t('ui.errorLoad') }),
        el('button', {
          type: 'button',
          className: 'btn-primary-crimson',
          onClick: () => window.location.reload()
        }, t('ui.retryBtn'))
      ])
    );
  }

  try {
    const [common, casePublic, manifest] = await Promise.all([
      fetchJson(`${BASE_PATH}/locales/${locale}/common.json?v=${version}`),
      fetchJson(`${BASE_PATH}/locales/${locale}/cases/${caseId}.public.json?v=${version}`),
      fetchJson(`${BASE_PATH}/config/asset-manifest.json?v=4`)
    ]);

    state.common = common;
    state.casePublic = casePublic;
    state.assets = manifest.assets;

    // Set spoiler-free page title (never includes culprit!)
    document.title = `${common.bookTitle} · ${common.caseLabel} ${casePublic.caseId} — ${casePublic.title}`;

    state.view = readCurrentView(state.solutionUnlocked);
    window.addEventListener('hashchange', () => {
      const nextView = readCurrentView(state.solutionUnlocked);
      if (nextView !== state.view) setView(nextView);
    });

    render();
  } catch (err) {
    console.error(err);
    root.innerHTML = '';
    root.appendChild(
      el('div', { className: 'alibi-error' }, [
        el('p', { text: err.message })
      ])
    );
  }
}

boot();
