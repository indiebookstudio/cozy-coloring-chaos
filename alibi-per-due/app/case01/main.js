import { el } from '../i18n.js';
import {
  renderScrollTable,
  renderRingsDiagram,
  renderVisitSequencesDiagram,
  renderFundsComparisonDiagram,
  renderSwapsHypothesesDiagram,
  renderDepotTimelineDiagram
} from './diagrams.js';

const BASE_PATH = '/alibi-per-due';
const LOCALE = 'it';
const CASE_ID = '01';
const ASSET_V = '2.3';

const VIEWS = {
  MENU: 'menu',
  MARA: 'mara',
  ELIAS: 'elias',
  SOLUTION: 'solution',
  EPILOGUE: 'epilogue'
};

function fmtLire(num) {
  return new Intl.NumberFormat('it-IT').format(num);
}

async function fetchJson(url) {
  const res = await fetch(url, { credentials: 'same-origin' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} (${url})`);
  }
  return res.json();
}

function renderMasthead(common, casePublic) {
  return el('header', { className: 'c01-masthead' }, [
    el('div', { className: 'c01-brand' }, [
      el('p', { className: 'c01-brand-title' }, [
        `${common.bookTitleLeft} `,
        el('span', { className: 'c01-brand-accent', text: common.bookTitleRight })
      ]),
      el('span', { className: 'c01-brand-author', text: `${common.authorBy} ${common.authorName}` })
    ]),
    el('div', { className: 'c01-case-pill', text: `${common.caseLabel} ${casePublic.caseId}` })
  ]);
}

function renderFooter(common) {
  return el('footer', { className: 'c01-footer' }, [
    el('p', { text: common.ui.footerNote })
  ]);
}

function renderEvidenceFigure({ asset, alt, caption }) {
  return el('figure', { className: 'c01-evidence-figure' }, [
    el('img', {
      className: 'c01-evidence-img',
      src: asset.path,
      width: asset.width,
      height: asset.height,
      alt,
      loading: 'lazy',
      decoding: 'async'
    }),
    el('figcaption', { className: 'c01-evidence-caption', text: caption })
  ]);
}

async function boot() {
  const root = document.getElementById('alibi-app');
  if (!root) return;

  const state = {
    common: null,
    casePublic: null,
    caseSecret: null,
    solutionData: null,
    assets: null,
    view: VIEWS.MENU,
    openHintsMap: {},
    solutionUnlocked: false,
    epilogueUnlocked: false,
    loadingSpoiler: false
  };

  let activeDialog = null;

  function closeAllSpoilers() {
    state.openHintsMap = {};
    state.solutionUnlocked = false;
    state.epilogueUnlocked = false;
    state.caseSecret = null;
    state.solutionData = null;
  }

  function setHashForView(view) {
    const nextHash = view === VIEWS.MENU ? '' : `#${view}`;
    if (window.location.hash !== nextHash) {
      if (nextHash === '') {
        history.pushState(null, '', window.location.pathname + window.location.search);
      } else {
        window.location.hash = view;
      }
    }
  }

  function goToMenu() {
    closeAllSpoilers();
    state.view = VIEWS.MENU;
    setHashForView(VIEWS.MENU);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function goToRole(role) {
    // Switching role closes any open hints and spoilers
    closeAllSpoilers();
    state.view = role;
    setHashForView(role);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  async function ensureSecretLoaded() {
    if (state.caseSecret && state.solutionData) return;
    const [caseSecret, solutionData] = await Promise.all([
      fetchJson(`${BASE_PATH}/locales/${LOCALE}/cases/${CASE_ID}.secret.json?v=${ASSET_V}`),
      fetchJson(`${BASE_PATH}/data/cases/${CASE_ID}.solution.json?v=${ASSET_V}`)
    ]);
    state.caseSecret = caseSecret;
    state.solutionData = solutionData;
  }

  function openConfirmDialog({ kind, triggerEl }) {
    if (activeDialog) {
      activeDialog.remove();
      activeDialog = null;
    }

    const isSolution = kind === 'solution';
    const titleText = isSolution
      ? 'Aprire la soluzione completa?'
      : 'Aprire l’epilogo «Il nome sbagliato»?';
    const bodyText = isSolution
      ? 'Questa sezione rivela l’identità del colpevole, i calcoli completi, le tabelle, i diagrammi e tutte le sette parti della soluzione. Apri solo dopo aver completato il verbale.'
      : 'L’epilogo narrativo rivela la confessione e l’esito del caso. Conferma di voler leggere il racconto conclusivo.';
    const confirmLabel = isSolution
      ? 'Conferma e apri la soluzione'
      : 'Conferma e apri l’epilogo';

    const titleId = `c01-dialog-title-${kind}`;
    const descId = `c01-dialog-desc-${kind}`;

    const cancelBtn = el('button', {
      type: 'button',
      className: 'c01-btn c01-btn-secondary',
      onClick: () => closeModal(true)
    }, 'Annulla e torna indietro');

    const confirmBtn = el('button', {
      type: 'button',
      className: 'c01-btn c01-btn-primary',
      onClick: async () => {
        if (state.loadingSpoiler) return;
        state.loadingSpoiler = true;
        confirmBtn.disabled = true;
        cancelBtn.disabled = true;
        confirmBtn.textContent = 'Apertura in corso…';
        try {
          await ensureSecretLoaded();
          if (isSolution) {
            state.solutionUnlocked = true;
            state.view = VIEWS.SOLUTION;
          } else {
            state.epilogueUnlocked = true;
            state.view = VIEWS.EPILOGUE;
          }
          state.loadingSpoiler = false;
          closeModal(false);
          setHashForView(state.view);
          render();
          window.scrollTo({ top: 0, behavior: 'auto' });
        } catch (err) {
          console.error(err);
          state.loadingSpoiler = false;
          confirmBtn.disabled = false;
          cancelBtn.disabled = false;
          confirmBtn.textContent = confirmLabel;
          errBox.textContent = 'Impossibile caricare i contenuti riservati. Riprova.';
          errBox.hidden = false;
        }
      }
    }, confirmLabel);

    const errBox = el('p', { className: 'c01-dialog-error', hidden: true });

    const dialog = el('dialog', {
      className: 'c01-dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId,
      'aria-describedby': descId
    }, [
      el('div', { className: 'c01-dialog-card' }, [
        el('span', { className: 'c01-dialog-badge', text: 'Protezione anti-spoiler' }),
        el('h2', { id: titleId, className: 'c01-dialog-title', text: titleText }),
        el('p', { id: descId, className: 'c01-dialog-body', text: bodyText }),
        errBox,
        el('div', { className: 'c01-dialog-actions' }, [cancelBtn, confirmBtn])
      ])
    ]);

    function closeModal(restoreFocus) {
      dialog.close();
      dialog.remove();
      activeDialog = null;
      if (restoreFocus && triggerEl && typeof triggerEl.focus === 'function') {
        triggerEl.focus();
      }
    }

    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeModal(true);
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        closeModal(true);
      }
    });

    document.body.appendChild(dialog);
    activeDialog = dialog;
    dialog.showModal();
    cancelBtn.focus();
  }

  function renderMenuView() {
    const { casePublic, assets } = state;
    const sceneAsset = assets[casePublic.sceneAssetId];
    const maraAsset = assets.mara_portrait;
    const eliasAsset = assets.elias_portrait;

    const hero = el('section', { className: 'c01-hero' }, [
      el('div', { className: 'c01-hero-head' }, [
        el('div', { className: 'c01-case-box' }, [
          el('span', { className: 'c01-case-box-label', text: 'Caso' }),
          el('span', { className: 'c01-case-box-num', text: casePublic.caseId })
        ]),
        el('div', { className: 'c01-hero-titles' }, [
          el('h1', { className: 'c01-title', text: casePublic.title }),
          el('p', { className: 'c01-setting', text: casePublic.setting })
        ])
      ]),
      el('div', { className: 'c01-scene-frame' }, [
        el('img', {
          className: 'c01-scene-img',
          src: sceneAsset.path,
          width: sceneAsset.width,
          height: sceneAsset.height,
          alt: '',
          'aria-hidden': 'true',
          loading: 'eager',
          decoding: 'async'
        })
      ]),
      el('p', { className: 'c01-brief', text: casePublic.introParagraphs[0] })
    ]);

    const roleChoices = el('section', { className: 'c01-section', 'aria-labelledby': 'c01-roles-heading' }, [
      el('h2', { id: 'c01-roles-heading', className: 'c01-section-heading', text: 'Scegli il tuo investigatore' }),
      el('div', { className: 'c01-role-grid' }, [
        el('button', {
          type: 'button',
          className: 'c01-role-btn',
          onClick: () => goToRole(VIEWS.MARA)
        }, [
          el('img', {
            className: 'c01-role-portrait',
            src: maraAsset.path,
            width: maraAsset.width,
            height: maraAsset.height,
            alt: 'Ritratto di Mara Vale',
            loading: 'eager',
            decoding: 'async'
          }),
          el('span', { className: 'c01-role-text' }, [
            el('span', { className: 'c01-role-badge', text: casePublic.investigatorMenu.mara.badge }),
            el('span', { className: 'c01-role-name', text: casePublic.investigatorMenu.mara.roleTitle }),
            el('span', { className: 'c01-role-sub', text: casePublic.investigatorMenu.mara.subtitle })
          ]),
          el('span', { className: 'c01-chevron', 'aria-hidden': 'true', text: '›' })
        ]),
        el('button', {
          type: 'button',
          className: 'c01-role-btn',
          onClick: () => goToRole(VIEWS.ELIAS)
        }, [
          el('img', {
            className: 'c01-role-portrait',
            src: eliasAsset.path,
            width: eliasAsset.width,
            height: eliasAsset.height,
            alt: 'Ritratto di Elias Ward',
            loading: 'eager',
            decoding: 'async'
          }),
          el('span', { className: 'c01-role-text' }, [
            el('span', { className: 'c01-role-badge', text: casePublic.investigatorMenu.elias.badge }),
            el('span', { className: 'c01-role-name', text: casePublic.investigatorMenu.elias.roleTitle }),
            el('span', { className: 'c01-role-sub', text: casePublic.investigatorMenu.elias.subtitle })
          ]),
          el('span', { className: 'c01-chevron', 'aria-hidden': 'true', text: '›' })
        ])
      ])
    ]);

    const spoilerSection = el('section', { className: 'c01-section c01-spoiler-zone', 'aria-labelledby': 'c01-spoiler-heading' }, [
      el('h2', { id: 'c01-spoiler-heading', className: 'c01-section-heading', text: 'Fine dell’indagine · Sezioni con conferma' }),
      el('div', { className: 'c01-spoiler-grid' }, [
        el('button', {
          type: 'button',
          className: 'c01-spoiler-entry',
          onClick: (e) => openConfirmDialog({ kind: 'solution', triggerEl: e.currentTarget })
        }, [
          el('span', { className: 'c01-spoiler-tag', text: 'Fascicolo riservato' }),
          el('span', { className: 'c01-spoiler-title', text: 'Soluzione completa' }),
          el('span', { className: 'c01-spoiler-desc', text: 'Tutti i sette passaggi, tabelle e diagrammi. Richiede conferma esplicita.' })
        ]),
        el('button', {
          type: 'button',
          className: 'c01-spoiler-entry',
          onClick: (e) => openConfirmDialog({ kind: 'epilogue', triggerEl: e.currentTarget })
        }, [
          el('span', { className: 'c01-spoiler-tag', text: 'Epilogo narrativo' }),
          el('span', { className: 'c01-spoiler-title', text: 'Epilogo · Il nome sbagliato' }),
          el('span', { className: 'c01-spoiler-desc', text: 'Racconto conclusivo integrale. Accesso separato con conferma esplicita.' })
        ])
      ])
    ]);

    return el('main', {}, [hero, roleChoices, spoilerSection]);
  }

  function renderInvestigatorView(role) {
    const { casePublic, assets } = state;
    const isMara = role === VIEWS.MARA;
    const otherRole = isMara ? VIEWS.ELIAS : VIEWS.MARA;
    const otherLabel = isMara ? 'Passa a Elias' : 'Passa a Mara';
    const portrait = isMara ? assets.mara_portrait : assets.elias_portrait;
    const portraitAlt = isMara ? 'Ritratto di Mara Vale' : 'Ritratto di Elias Ward';
    const roleTitle = isMara ? 'Aiuti per Mara' : 'Aiuti per Elias';
    const roleSub = isMara
      ? casePublic.investigatorMenu.mara.subtitle
      : casePublic.investigatorMenu.elias.subtitle;

    const invData = casePublic.hints[role];
    const groups = [invData.phase1[0], invData.phase2[0], invData.phase3[0]];

    const navBar = el('nav', { className: 'c01-nav-row', 'aria-label': 'Navigazione ruolo' }, [
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: goToMenu
      }, '← Torna alla home'),
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: () => goToRole(otherRole)
      }, `${otherLabel} (chiude gli aiuti)`)
    ]);

    const banner = el('section', { className: 'c01-inv-banner' }, [
      el('img', {
        className: 'c01-inv-portrait',
        src: portrait.path,
        width: portrait.width,
        height: portrait.height,
        alt: portraitAlt,
        loading: 'eager',
        decoding: 'async'
      }),
      el('div', { className: 'c01-inv-info' }, [
        el('p', { className: 'c01-inv-case', text: `Caso ${casePublic.caseId} · ${casePublic.title}` }),
        el('h1', { className: 'c01-inv-title', text: roleTitle }),
        el('p', { className: 'c01-inv-sub', text: roleSub })
      ])
    ]);

    const ruleNote = el('p', {
      className: 'c01-rule-note',
      text: 'Apri un livello alla volta solo dove serve. Aprire un aiuto non apre gli altri; cambiare ruolo o tornare alla home richiude tutti gli spoiler.'
    });

    const investigations = groups.map((grp) => {
      const cards = grp.levels.map((levelText, idx) => {
        const levelNum = idx + 1;
        const key = `${role}:${grp.id}:${levelNum}`;
        const isOpen = Boolean(state.openHintsMap[key]);
        const bodyId = `c01-hint-${role}-${grp.id}-${levelNum}`;
        const levelTitle = casePublic.levelLabels[idx];

        const btn = el('button', {
          type: 'button',
          className: 'c01-hint-toggle',
          'aria-expanded': isOpen ? 'true' : 'false',
          'aria-controls': bodyId,
          text: isOpen ? 'Nascondi aiuto' : 'Mostra aiuto',
          onClick: () => {
            state.openHintsMap[key] = !state.openHintsMap[key];
            render();
          }
        });

        const body = el('div', {
          id: bodyId,
          className: 'c01-hint-body',
          hidden: !isOpen
        }, isOpen ? [el('p', { text: levelText })] : []);

        return el('div', { className: 'c01-hint-card' }, [
          el('div', { className: 'c01-hint-top' }, [
            el('span', { className: 'c01-hint-label', text: levelTitle }),
            btn
          ]),
          body
        ]);
      });

      return el('section', { className: 'c01-inv-card', 'aria-labelledby': `inv-h-${grp.id}` }, [
        el('div', { className: 'c01-inv-card-head' }, [
          el('span', { className: 'c01-inv-tag', text: `Indagine ${grp.investigation}` }),
          el('span', { className: 'c01-inv-clues', text: `Indizi ${grp.clues}` })
        ]),
        el('h2', { id: `inv-h-${grp.id}`, className: 'c01-inv-topic', text: grp.topic }),
        el('div', { className: 'c01-hint-list' }, cards)
      ]);
    });

    const bottomActions = el('div', { className: 'c01-bottom-nav' }, [
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: goToMenu
      }, '← Torna alla home'),
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: () => goToRole(otherRole)
      }, otherLabel)
    ]);

    return el('main', {}, [navBar, banner, ruleNote, ...investigations, bottomActions]);
  }

  function renderSolutionView() {
    const { caseSecret, solutionData, assets } = state;
    const { culprit, parts } = caseSecret;

    const topNav = el('nav', { className: 'c01-nav-row', 'aria-label': 'Navigazione soluzione' }, [
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: goToMenu
      }, '← Torna alla home (chiude gli spoiler)'),
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: (e) => {
          if (state.epilogueUnlocked) {
            state.view = VIEWS.EPILOGUE;
            setHashForView(VIEWS.EPILOGUE);
            render();
            window.scrollTo({ top: 0, behavior: 'auto' });
          } else {
            openConfirmDialog({ kind: 'epilogue', triggerEl: e.currentTarget });
          }
        }
      }, 'Apri epilogo · Il nome sbagliato')
    ]);

    // PART 1/7
    const p1 = parts.part1;
    const culpritAsset = assets[culprit.assetId];
    const sec1 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p1.kicker }),
      el('h1', { className: 'c01-sheet-h1', text: p1.title }),
      el('p', { className: 'c01-sheet-sub', text: p1.subtitle }),
      el('div', { className: 'c01-culprit-card' }, [
        el('div', { className: 'c01-culprit-photo-wrap' }, [
          el('img', {
            className: 'c01-culprit-photo',
            src: `${culpritAsset.path}?v=${ASSET_V}`,
            width: culpritAsset.width,
            height: culpritAsset.height,
            alt: `Ritratto di ${culprit.name}`,
            loading: 'eager',
            decoding: 'async'
          })
        ]),
        el('div', { className: 'c01-culprit-details' }, [
          el('div', { className: 'c01-culprit-name', text: culprit.name.toUpperCase() }),
          el('p', { className: 'c01-culprit-role', text: culprit.role }),
          el('div', { className: 'c01-culprit-box' }, [
            el('span', { className: 'c01-culprit-box-label', text: culprit.conclusionTitle }),
            el('p', { text: culprit.summary })
          ]),
          el('div', { className: 'c01-culprit-box' }, [
            el('span', { className: 'c01-culprit-box-label', text: 'Movente' }),
            el('p', { text: culprit.motive })
          ])
        ])
      ]),
      el('p', { className: 'c01-prose', text: culprit.othersNote }),
      renderEvidenceFigure({
        asset: assets.case_01_paperweight,
        alt: 'Fermacarte di bronzo dello studio del Teatro del Porto',
        caption: 'Reperto dello studio: il fermacarte di bronzo usato durante la colluttazione delle 21:16.'
      }),
      renderScrollTable({
        id: 'three-investigations',
        caption: p1.tableTitle,
        headers: p1.tableHeaders,
        rows: p1.tableRows.map((r) => ({ cells: r })),
        stickyFirstCol: false
      }),
      el('p', { className: 'c01-prose c01-note-top', text: p1.closingNote })
    ]);

    // PART 2/7
    const p2 = parts.part2;
    const sec2 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p2.kicker }),
      el('h2', { className: 'c01-sheet-h2', text: p2.title }),
      el('p', { className: 'c01-sheet-sub', text: p2.subtitle }),
      el('p', { className: 'c01-prose', text: p2.intro }),
      renderEvidenceFigure({
        asset: assets.case_01_recorder,
        alt: 'Registratore a bobine sullo studio del Teatro del Porto',
        caption: 'Il registratore a bobine rimasto acceso nello studio: inizio registrazione alle 20:57:20.'
      }),
      renderRingsDiagram({
        rings: solutionData.timeline.rings,
        title: p2.diagramTitle,
        note: p2.diagramNote
      }),
      el('p', { className: 'c01-prose', text: p2.conversionProse }),
      renderScrollTable({
        id: 'timeline',
        caption: p2.tableTitle,
        headers: p2.tableHeaders,
        rows: solutionData.timeline.events.map((ev) => ({
          rowClass: ev.highlight ? 'is-highlight' : '',
          cells: [ev.event, ev.tape, ev.real]
        }))
      }),
      el('p', { className: 'c01-prose', text: p2.clockProse }),
      el('div', { className: 'c01-callout' }, [
        el('span', { className: 'c01-callout-label', text: p2.calloutTitle }),
        el('p', { text: p2.calloutText })
      ])
    ]);

    // PART 3/7
    const p3 = parts.part3;
    const sec3 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p3.kicker }),
      el('h2', { className: 'c01-sheet-h2', text: p3.title }),
      el('p', { className: 'c01-sheet-sub', text: p3.subtitle }),
      el('p', { className: 'c01-prose', text: p3.intro }),
      renderScrollTable({
        id: 'sequences',
        caption: p3.tableTitle,
        headers: p3.tableHeaders,
        rows: solutionData.visitSequences.map((s) => ({
          rowClass: s.status === 'Scartata' ? 'is-muted' : '',
          cells: [
            s.id,
            s.visits[0],
            s.visits[1],
            s.visits[2],
            s.visits[3],
            {
              pill: true,
              pillClass: s.status === 'Scartata' ? 'is-muted' : 'is-dark',
              text: s.status
            }
          ]
        }))
      }),
      el('p', { className: 'c01-prose', text: p3.eliminationProse }),
      el('p', { className: 'c01-prose', text: p3.remainingProse }),
      renderVisitSequencesDiagram({
        sequences: solutionData.visitSequences,
        title: p3.diagramTitle,
        note: p3.diagramNote
      }),
      el('div', { className: 'c01-callout' }, [
        el('span', { className: 'c01-callout-label', text: p3.calloutTitle }),
        el('p', { text: p3.calloutText })
      ])
    ]);

    // PART 4/7
    const p4 = parts.part4;
    const acct = solutionData.accounting;
    const sec4 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p4.kicker }),
      el('h2', { className: 'c01-sheet-h2', text: p4.title }),
      el('p', { className: 'c01-sheet-sub', text: p4.subtitle }),
      el('h3', { className: 'c01-sheet-h3', text: p4.step1Title }),
      ...p4.step1Paragraphs.map((txt) => el('p', { className: 'c01-prose', text: txt })),
      el('h3', { className: 'c01-sheet-h3', text: p4.step2Title }),
      renderScrollTable({
        id: 'accounting',
        caption: p4.step2Title,
        headers: p4.tableHeaders,
        rows: [
          ...acct.practices.map((pr) => ({
            rowClass: pr.code === 'P20' ? 'is-highlight' : '',
            cells: [
              pr.code,
              fmtLire(pr.advance),
              pr.balance > 0 ? `${fmtLire(pr.balance)} (${pr.balanceMethod})` : '—',
              pr.refund > 0 ? fmtLire(pr.refund) : '—',
              fmtLire(pr.net)
            ]
          })),
          {
            rowClass: 'is-total',
            cells: ['Totale', '6.600', '5.000', '700', '10.900']
          }
        ]
      }),
      el('div', { className: 'c01-distinction-box' }, [
        el('strong', { text: 'Distinzione chiave · Anticipo vs Saldo vs Netto: ' }),
        el('span', { text: p4.distinctionNote })
      ]),
      el('div', { className: 'c01-callout' }, [
        el('span', { className: 'c01-callout-label', text: p4.calloutTitle }),
        el('p', { text: p4.calloutText })
      ])
    ]);

    // PART 5/7
    const p5 = parts.part5;
    const sec5 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p5.kicker }),
      el('h2', { className: 'c01-sheet-h2', text: p5.title }),
      el('p', { className: 'c01-sheet-sub', text: p5.subtitle }),
      ...p5.introParagraphs.map((txt) => el('p', { className: 'c01-prose', text: txt })),
      renderScrollTable({
        id: 'assignments',
        caption: p5.assignTableTitle,
        headers: p5.assignTableHeaders,
        rows: acct.assignments.map((a) => ({
          rowClass: a.valid ? 'is-highlight' : 'is-muted',
          cells: [a.id, a.iris, a.silas, a.gideon, a.diffText]
        }))
      }),
      el('p', { className: 'c01-prose', text: p5.assignProse }),
      renderScrollTable({
        id: 'frauds',
        caption: p5.fraudTableTitle,
        headers: p5.fraudTableHeaders,
        rows: [
          ...acct.frauds.map((f) => ({
            rowClass: f.excess > 0 ? 'is-highlight' : '',
            cells: [f.person, f.formula, fmtLire(f.net), fmtLire(f.excess)]
          })),
          {
            rowClass: 'is-total',
            cells: ['Totale', '8.500', '10.900', '2.400']
          }
        ]
      }),
      renderFundsComparisonDiagram({
        accounting: acct,
        title: p5.fundDiagramTitle
      }),
      el('p', { className: 'c01-prose c01-note-top', text: p5.closingNote })
    ]);

    // PART 6/7
    const p6 = parts.part6;
    const fld = solutionData.folders;
    const sec6 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p6.kicker }),
      el('h2', { className: 'c01-sheet-h2', text: p6.title }),
      el('p', { className: 'c01-sheet-sub', text: p6.subtitle }),
      el('p', { className: 'c01-prose', text: p6.intro }),
      renderEvidenceFigure({
        asset: assets.case_01_folders,
        alt: 'Quattro cartelline chiuse identiche senza scritte sul tavolo',
        caption: 'All’esterno le quattro cartelline sono identiche; il numero interno (12, 14, 17, 19) distingue possessore iniziale, al colpo (21:16) e al sequestro.'
      }),
      renderScrollTable({
        id: 'custody',
        caption: p6.custodyTableTitle,
        headers: p6.custodyTableHeaders,
        rows: fld.custody.map((c) => ({
          rowClass: c.seizedNum === 14 ? 'is-highlight' : '',
          cells: [c.person, c.initial, c.seized]
        }))
      }),
      el('p', { className: 'c01-prose', text: p6.juneProse }),
      renderScrollTable({
        id: 'swaps',
        caption: p6.hypTableTitle,
        headers: p6.hypTableHeaders,
        rows: fld.hypotheses.map((h) => ({
          rowClass: h.valid ? 'is-highlight' : 'is-muted',
          cells: [h.id, h.swap1, h.between, h.swap2, h.holderAtStrike]
        }))
      }),
      renderSwapsHypothesesDiagram({
        folders: fld,
        title: p6.diagramTitle
      }),
      ...p6.elimParagraphs.map((txt) => el('p', { className: 'c01-prose', text: txt })),
      el('div', { className: 'c01-callout' }, [
        el('span', { className: 'c01-callout-label', text: p6.calloutTitle }),
        el('p', { text: p6.calloutText })
      ])
    ]);

    // PART 7/7
    const p7 = parts.part7;
    const sec7 = el('section', { className: 'c01-sheet' }, [
      el('p', { className: 'c01-kicker', text: p7.kicker }),
      el('h2', { className: 'c01-sheet-h2', text: p7.title }),
      el('p', { className: 'c01-sheet-sub', text: p7.subtitle }),
      el('p', { className: 'c01-prose', text: p7.intro }),
      renderScrollTable({
        id: 'depot-docs',
        caption: p7.tableTitle,
        headers: p7.tableHeaders,
        rows: solutionData.depotDocuments.map((d) => ({
          rowClass: d.kind === 'falso-collaudo' || d.kind === 'annullamento' ? 'is-highlight' : '',
          cells: [d.date, d.text]
        }))
      }),
      renderDepotTimelineDiagram({
        docs: solutionData.depotDocuments,
        title: p7.diagramTitle
      }),
      el('div', { className: 'c01-distinction-box' }, [
        el('strong', { text: 'Limiti della prova documentale: ' }),
        el('span', { text: p7.proofDistinction })
      ]),
      el('h3', { className: 'c01-sheet-h3', text: p7.clearedTitle }),
      el('p', { className: 'c01-prose', text: p7.clearedText }),
      el('div', { className: 'c01-callout is-verdict' }, [
        el('span', { className: 'c01-callout-label', text: p7.verdictTitle }),
        el('p', { text: p7.verdictText })
      ])
    ]);

    const bottomBar = el('div', { className: 'c01-bottom-nav' }, [
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: goToMenu
      }, '← Torna alla home'),
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-primary',
        onClick: (e) => {
          if (state.epilogueUnlocked) {
            state.view = VIEWS.EPILOGUE;
            setHashForView(VIEWS.EPILOGUE);
            render();
            window.scrollTo({ top: 0, behavior: 'auto' });
          } else {
            openConfirmDialog({ kind: 'epilogue', triggerEl: e.currentTarget });
          }
        }
      }, 'Apri l’epilogo «Il nome sbagliato»')
    ]);

    return el('main', {}, [topNav, sec1, sec2, sec3, sec4, sec5, sec6, sec7, bottomBar]);
  }

  function renderEpilogueView() {
    const { casePublic, caseSecret } = state;
    const ep = caseSecret.epilogue;

    const topNav = el('nav', { className: 'c01-nav-row', 'aria-label': 'Navigazione epilogo' }, [
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: goToMenu
      }, '← Torna alla home (chiude gli spoiler)'),
      el('button', {
        type: 'button',
        className: 'c01-btn c01-btn-secondary',
        onClick: (e) => {
          if (state.solutionUnlocked) {
            state.view = VIEWS.SOLUTION;
            setHashForView(VIEWS.SOLUTION);
            render();
            window.scrollTo({ top: 0, behavior: 'auto' });
          } else {
            openConfirmDialog({ kind: 'solution', triggerEl: e.currentTarget });
          }
        }
      }, 'Apri soluzione completa')
    ]);

    const sheet = el('article', { className: 'c01-sheet c01-epilogue' }, [
      el('p', { className: 'c01-kicker', text: `CASO ${casePublic.caseId} · SPOILER · EPILOGO` }),
      el('h1', { className: 'c01-sheet-h1', text: ep.title }),
      el('p', { className: 'c01-sheet-sub', text: ep.subtitle }),
      el('div', { className: 'c01-epilogue-prose' }, ep.paragraphs.map((p) => el('p', { text: p }))),
      el('div', { className: 'c01-epilogue-actions' }, [
        el('button', {
          type: 'button',
          className: 'c01-btn c01-btn-outline-dark',
          onClick: (e) => {
            if (state.solutionUnlocked) {
              state.view = VIEWS.SOLUTION;
              setHashForView(VIEWS.SOLUTION);
              render();
              window.scrollTo({ top: 0, behavior: 'auto' });
            } else {
              openConfirmDialog({ kind: 'solution', triggerEl: e.currentTarget });
            }
          }
        }, 'Apri soluzione completa'),
        el('button', {
          type: 'button',
          className: 'c01-btn c01-btn-primary',
          onClick: goToMenu
        }, 'Torna alla home')
      ])
    ]);

    return el('main', {}, [topNav, sheet]);
  }

  function render() {
    root.innerHTML = '';
    root.appendChild(renderMasthead(state.common, state.casePublic));

    if (state.view === VIEWS.MARA || state.view === VIEWS.ELIAS) {
      root.appendChild(renderInvestigatorView(state.view));
    } else if (state.view === VIEWS.SOLUTION && state.solutionUnlocked && state.caseSecret && state.solutionData) {
      root.appendChild(renderSolutionView());
    } else if (state.view === VIEWS.EPILOGUE && state.epilogueUnlocked && state.caseSecret) {
      root.appendChild(renderEpilogueView());
    } else {
      root.appendChild(renderMenuView());
    }

    root.appendChild(renderFooter(state.common));
  }

  function syncViewFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '');
    if (raw === VIEWS.MARA || raw === VIEWS.ELIAS) {
      if (state.view !== raw) {
        closeAllSpoilers();
        state.view = raw;
      }
      return;
    }
    if (raw === VIEWS.SOLUTION && state.solutionUnlocked) {
      state.view = VIEWS.SOLUTION;
      return;
    }
    if (raw === VIEWS.EPILOGUE && state.epilogueUnlocked) {
      state.view = VIEWS.EPILOGUE;
      return;
    }
    closeAllSpoilers();
    state.view = VIEWS.MENU;
  }

  try {
    const [common, casePublic, manifest] = await Promise.all([
      fetchJson(`${BASE_PATH}/locales/${LOCALE}/common.json?v=${ASSET_V}`),
      fetchJson(`${BASE_PATH}/locales/${LOCALE}/cases/${CASE_ID}.public.json?v=${ASSET_V}`),
      fetchJson(`${BASE_PATH}/config/asset-manifest.json?v=${ASSET_V}`)
    ]);

    state.common = common;
    state.casePublic = casePublic;
    state.assets = manifest.assets;

    // Strictly spoiler-free browser tab title
    document.title = `${common.bookTitle} · ${common.caseLabel} ${casePublic.caseId} — ${casePublic.title}`;

    syncViewFromHash();
    window.addEventListener('hashchange', () => {
      syncViewFromHash();
      render();
    });

    render();
  } catch (err) {
    console.error(err);
    root.innerHTML = '';
    root.appendChild(
      el('div', { className: 'c01-error' }, [
        el('h1', { text: 'Fascicolo non disponibile' }),
        el('p', { text: 'Impossibile caricare i documenti del caso. Verifica la connessione e riprova.' }),
        el('button', {
          type: 'button',
          className: 'c01-btn c01-btn-primary',
          onClick: () => window.location.reload()
        }, 'Riprova')
      ])
    );
  }
}

boot();
