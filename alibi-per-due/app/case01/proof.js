import { el } from '../i18n.js';
import {
  renderScrollTable,
  renderRingsDiagram,
  renderVisitSequencesDiagram,
  renderFundsComparisonDiagram,
  renderSwapsHypothesesDiagram,
  renderDepotTimelineDiagram
} from './diagrams.js';

function fmtLire(num) {
  return new Intl.NumberFormat('it-IT').format(num);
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

export function renderTheatreProof({ parts, solutionData, assets, heading = 'h3', subheading = 'h4' }) {
  // PART 2/7
  const p2 = parts.part2;
  const sec2 = el('section', { className: 'c01-sheet' }, [
    el('p', { className: 'c01-kicker', text: p2.kicker }),
    el(heading, { className: 'c01-sheet-h2', text: p2.title }),
    el('p', { className: 'c01-sheet-sub', text: p2.subtitle }),
    el('p', { className: 'c01-prose', text: p2.intro }),
    renderEvidenceFigure({
      asset: assets.case_01_recorder,
      alt: 'Registratore a bobine sulla scrivania dello studio',
      caption: 'Il nastro del registratore trovato nello studio parte alle 20:57:20.'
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
    el(heading, { className: 'c01-sheet-h2', text: p3.title }),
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
    el(heading, { className: 'c01-sheet-h2', text: p4.title }),
    el('p', { className: 'c01-sheet-sub', text: p4.subtitle }),
    el(subheading, { className: 'c01-sheet-h3', text: p4.step1Title }),
    ...p4.step1Paragraphs.map((txt) => el('p', { className: 'c01-prose', text: txt })),
    el(subheading, { className: 'c01-sheet-h3', text: p4.step2Title }),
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
    el(heading, { className: 'c01-sheet-h2', text: p5.title }),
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
    el(heading, { className: 'c01-sheet-h2', text: p6.title }),
    el('p', { className: 'c01-sheet-sub', text: p6.subtitle }),
    el('p', { className: 'c01-prose', text: p6.intro }),
    renderEvidenceFigure({
      asset: assets.case_01_folders,
      alt: 'Quattro cartelline identiche, chiuse e senza scritte',
      caption: 'Le quattro cartelline sono identiche all’esterno. Il numero interno permette di seguirne gli scambi fino al sequestro.'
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
    el(heading, { className: 'c01-sheet-h2', text: p7.title }),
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
    el(subheading, { className: 'c01-sheet-h3', text: p7.clearedTitle }),
    el('p', { className: 'c01-prose', text: p7.clearedText })
  ]);
  return [sec2, sec3, sec4, sec5, sec6, sec7];
}

export function renderPaperweight(assets) {
  return renderEvidenceFigure({
    asset: assets.case_01_paperweight,
    alt: 'Il fermacarte di bronzo del Teatro del Porto',
    caption: 'Il fermacarte di bronzo trovato accanto a Leonard Voss.'
  });
}
