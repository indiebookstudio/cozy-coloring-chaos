import { createTranslator, el } from './i18n.js';
import { VIEWS, readCurrentView, navigateToView } from './router.js';
import { renderMasthead, renderFooter } from './components/CaseNavigation.js';
import { renderCaseMenu } from './components/CaseMenu.js?v=6';
import { renderSolutionDisclosure } from './components/ItalianSolution.js?v=11';
import { renderHintSection } from './components/HintSection.js?v=3';
import { renderSpoilerWarning } from './components/SpoilerWarning.js';
import { renderSolutionView } from './components/SolutionStep.js?v=5';
import { renderEpilogueView } from './components/Epilogue.js?v=5';

const BASE_PATH = '/alibi-per-due';
const EDITION_VERSION = '10';

async function fetchJson(url, signal) {
  const res = await fetch(url, { credentials: 'same-origin', signal });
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
  const inlineSolution = isItalian || locale === 'en' || locale === 'fr';
  const version = inlineSolution ? EDITION_VERSION : '1.0';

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
    openHintsMap: {},
    view: VIEWS.MENU
  };
  let solutionRequest;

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
          solutionDisclosure: inlineSolution ? renderSolutionDisclosure({ t, load: loadCaseSolution }) : null,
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
          isLoading: Boolean(solutionRequest),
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
    if (nextView !== state.view) {
      state.openHintsMap = {};
      if (nextView !== VIEWS.SPOILER_CHECK) {
        solutionRequest?.abort();
        solutionRequest = undefined;
      }
      if (nextView === VIEWS.MENU || nextView === VIEWS.MARA || nextView === VIEWS.ELIAS) {
        state.solutionUnlocked = false;
        state.caseSecret = null;
        state.solutionData = null;
      }
    }
    state.view = nextView;
    render();
  }

  function getCurrentView() {
    const view = readCurrentView(state.solutionUnlocked);
    return inlineSolution && view === VIEWS.SPOILER_CHECK ? VIEWS.MENU : view;
  }

  async function loadCaseSolution() {
    const caseSecret = await fetchJson(`${BASE_PATH}/locales/${locale}/cases/${caseId}.secret.json?v=${version}`);
    const model = { caseSecret, assets: state.assets, caseId };
    if (isItalian && caseId === '01') {
      const [solutionData, { renderPaperweight, renderTheatreProof }] = await Promise.all([
        fetchJson(`${BASE_PATH}/data/cases/${caseId}.solution.json?v=${version}`),
        import('./case01/proof.js?v=6')
      ]);
      model.renderProof = () => [
        el('div', { className: 'ivory-sheet' }, renderPaperweight(state.assets)),
        ...renderTheatreProof({ parts: caseSecret.parts, solutionData, assets: state.assets })
      ];
    }
    return model;
  }

  async function revealSolution() {
    if (state.solutionUnlocked) {
      navigateToView(VIEWS.SOLUTION, setView);
      return;
    }
    const request = new AbortController();
    solutionRequest = request;
    render();
    try {
      const caseSecret = await fetchJson(`${BASE_PATH}/locales/${locale}/cases/${caseId}.secret.json?v=${version}`, request.signal);
      const solutionData = caseSecret.steps ? null
        : await fetchJson(`${BASE_PATH}/data/cases/${caseId}.solution.json?v=${version}`, request.signal);
      if (request.signal.aborted) return;
      state.caseSecret = caseSecret;
      state.solutionData = solutionData;
      state.solutionUnlocked = true;
      solutionRequest = undefined;
      navigateToView(VIEWS.SOLUTION, setView);
    } catch (err) {
      if (request.signal.aborted) return;
      console.error(err);
      solutionRequest = undefined;
      renderError(getT());
    }
  }

  function renderError(t) {
    root.innerHTML = '';
    root.appendChild(
      el('div', { className: 'alibi-error' }, [
        el('h1', { className: 'spoiler-title', text: t ? t('ui.errorTitle') : isItalian ? 'Fascicolo non disponibile' : locale === 'fr' ? 'Dossier indisponible' : 'Case file unavailable' }),
        el('p', { className: 'spoiler-body', text: t ? t('ui.errorLoad') : isItalian ? 'Verifica la connessione e riprova.' : locale === 'fr' ? 'Vérifiez votre connexion et réessayez.' : 'Check your connection and try again.' }),
        el('button', {
          type: 'button',
          className: 'btn-primary-crimson',
          onClick: () => window.location.reload()
        }, t ? t('ui.retryBtn') : isItalian ? 'Riprova' : locale === 'fr' ? 'Réessayer' : 'Try again')
      ])
    );
  }

  try {
    const [common, casePublic, manifest] = await Promise.all([
      fetchJson(`${BASE_PATH}/locales/${locale}/common.json?v=${version}`),
      fetchJson(`${BASE_PATH}/locales/${locale}/cases/${caseId}.public.json?v=${version}`),
      fetchJson(`${BASE_PATH}/config/asset-manifest.json?v=7`)
    ]);

    state.common = common;
    state.casePublic = casePublic;
    state.assets = manifest.assets;

    // Set spoiler-free page title (never includes culprit!)
    document.title = `${common.bookTitle} · ${common.caseLabel} ${casePublic.caseId} — ${casePublic.title}`;

    state.view = getCurrentView();
    window.addEventListener('hashchange', () => {
      const nextView = getCurrentView();
      if (nextView !== state.view) setView(nextView);
    });

    render();
  } catch (err) {
    console.error(err);
    renderError(state.common ? getT() : null);
  }
}

boot();
