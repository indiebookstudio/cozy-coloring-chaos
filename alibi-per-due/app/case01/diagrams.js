import { el } from '../i18n.js';

function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) {
      node.setAttribute(k, String(v));
    }
  }
  if (text !== null) {
    node.textContent = String(text);
  }
  return node;
}

export function renderScrollTable({ id, caption, headers, rows, stickyFirstCol = true }) {
  const tableId = `table-${id}`;
  const table = el('table', { className: stickyFirstCol ? 'c01-table has-sticky-col' : 'c01-table' }, [
    el('caption', { className: 'c01-table-caption', text: caption }),
    el('thead', {}, [
      el('tr', {}, headers.map((h, idx) =>
        el('th', { scope: 'col', className: idx === 0 && stickyFirstCol ? 'is-sticky-col' : '', text: h })
      ))
    ]),
    el('tbody', {}, rows.map((row) =>
      el('tr', { className: row.rowClass || '' }, row.cells.map((cell, idx) => {
        const tag = idx === 0 ? 'th' : 'td';
        const attrs = idx === 0
          ? { scope: 'row', className: stickyFirstCol ? 'is-sticky-col' : '' }
          : {};
        if (typeof cell === 'object' && cell !== null && cell.pill) {
          return el(tag, attrs, [
            el('span', { className: `c01-pill ${cell.pillClass || ''}`, text: cell.text })
          ]);
        }
        return el(tag, { ...attrs, text: String(cell) });
      }))
    ))
  ]);

  return el('div', { className: 'c01-table-block' }, [
    el('div', { className: 'c01-scroll-hint', 'aria-hidden': 'true', text: 'Scorri orizzontalmente se necessario ↔' }),
    el('div', {
      id: tableId,
      className: 'c01-table-scroll',
      role: 'region',
      tabindex: '0',
      'aria-label': caption
    }, [table])
  ]);
}

export function renderRingsDiagram({ rings, title, note }) {
  const svg = svgEl('svg', {
    className: 'c01-svg',
    viewBox: '0 0 680 195',
    role: 'img',
    'aria-labelledby': 'rings-svg-title rings-svg-desc'
  });

  svg.appendChild(svgEl('title', { id: 'rings-svg-title' }, title));
  svg.appendChild(svgEl(
    'desc',
    { id: 'rings-svg-desc' },
    'Quattro squilli sul nastro: 05:40 (esterna), 09:10 (interna), 15:40 (esterna), 19:10 (interna). La coppia 05:40–15:40 dista 10 minuti e colloca il primo squillo nella Visita 1.'
  ));

  // Discarded pair bracket (bottom)
  svg.appendChild(svgEl('path', {
    d: 'M 250 112 L 250 158 L 590 158 L 590 112',
    fill: 'none',
    stroke: '#8A8276',
    'stroke-width': 1.5,
    'stroke-dasharray': '5 4'
  }));
  svg.appendChild(svgEl('rect', {
    x: 345, y: 147, width: 150, height: 22, rx: 4,
    fill: '#E8E0D1', stroke: '#8A8276', 'stroke-width': 1
  }));
  svg.appendChild(svgEl('text', {
    x: 420, y: 162, fill: '#4A443C', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle'
  }, '10 min · scartata'));

  // Selected pair bracket (top)
  svg.appendChild(svgEl('path', {
    d: 'M 90 78 L 90 36 L 440 36 L 440 78',
    fill: 'none',
    stroke: '#8F2424',
    'stroke-width': 2.5
  }));
  svg.appendChild(svgEl('rect', {
    x: 195, y: 24, width: 140, height: 24, rx: 4,
    fill: '#8F2424'
  }));
  svg.appendChild(svgEl('text', {
    x: 265, y: 40, fill: '#F2EDE3', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle'
  }, '10 minuti (scelta)'));

  // Main axis line
  svg.appendChild(svgEl('line', {
    x1: 36, y1: 95, x2: 644, y2: 95,
    stroke: '#171614', 'stroke-width': 2
  }));

  const xs = [90, 250, 440, 590];
  rings.forEach((r, idx) => {
    const cx = xs[idx];
    const selected = r.selected;
    svg.appendChild(svgEl('circle', {
      cx, cy: 95, r: selected ? 9 : 7,
      fill: selected ? '#8F2424' : '#FFFFFF',
      stroke: selected ? '#8F2424' : '#171614',
      'stroke-width': selected ? 3 : 2
    }));
    svg.appendChild(svgEl('text', {
      x: cx, y: 122, fill: '#171614',
      'font-size': 14, 'font-weight': selected ? 900 : 700, 'text-anchor': 'middle'
    }, r.tape));
    svg.appendChild(svgEl('text', {
      x: cx, y: 139, fill: selected ? '#8F2424' : '#4A443C',
      'font-size': 12, 'font-weight': selected ? 700 : 500, 'text-anchor': 'middle'
    }, r.type));
  });

  return el('figure', { className: 'c01-diagram-box' }, [
    el('h3', { className: 'c01-diagram-title', text: title }),
    svg,
    el('figcaption', { className: 'c01-diagram-caption', text: note })
  ]);
}

export function renderVisitSequencesDiagram({ sequences, title, note }) {
  const activeSeqs = sequences.filter((s) => s.id === 'B' || s.id === 'C');
  const times = ['21:02–21:05', '21:07–21:10', '21:13:20–21:17', '21:19–21:20'];
  const labels = ['Visita 1', 'Visita 2', 'Visita 3 · 21:16 (colpo)', 'Visita 4'];

  const container = el('div', { className: 'c01-seq-grid' });
  activeSeqs.forEach((seq) => {
    const row = el('div', { className: 'c01-seq-row', role: 'group', 'aria-label': `Sequenza ${seq.id}` }, [
      el('div', { className: 'c01-seq-badge', text: seq.id }),
      el('div', { className: 'c01-seq-slots' }, seq.visits.map((person, idx) => {
        const isStrike = idx === 2;
        return el('div', { className: isStrike ? 'c01-seq-slot is-strike' : 'c01-seq-slot' }, [
          el('span', { className: 'c01-seq-visit', text: labels[idx] }),
          el('strong', { className: 'c01-seq-person', text: person }),
          el('span', { className: 'c01-seq-time', text: times[idx] })
        ]);
      }))
    ]);
    container.appendChild(row);
  });

  return el('figure', { className: 'c01-diagram-box' }, [
    el('h3', { className: 'c01-diagram-title', text: title }),
    container,
    el('figcaption', { className: 'c01-diagram-caption', text: note })
  ]);
}

export function renderFundsComparisonDiagram({ accounting, title }) {
  const total = accounting.initialFund; // 24000
  const pct = (val) => ((val / total) * 100).toFixed(2) + '%';

  const dueBar = el('div', { className: 'c01-fund-group' }, [
    el('div', { className: 'c01-fund-label', text: 'Fondo dovuto alle famiglie (totale incasso 24.000 L)' }),
    el('div', { className: 'c01-fund-bar', role: 'img', 'aria-label': 'Fondo dovuto: 8.500 L spese ammesse e 15.500 L dovute alle famiglie' }, [
      el('div', {
        className: 'c01-fund-seg is-expenses',
        style: `width:${pct(accounting.admittedTotal)}`
      }, [el('span', { text: '8.500 L spese' })]),
      el('div', {
        className: 'c01-fund-seg is-due',
        style: `width:${pct(accounting.dueToFamilies)}`
      }, [el('span', { text: '15.500 L famiglie' })])
    ])
  ]);

  const actualBar = el('div', { className: 'c01-fund-group' }, [
    el('div', { className: 'c01-fund-label', text: 'Fondo effettivo (13.100 L residue + 2.400 L di eccesso)' }),
    el('div', { className: 'c01-fund-bar', role: 'img', 'aria-label': 'Fondo effettivo: 8.500 L spese ammesse, 13.100 L alle famiglie e 2.400 L di eccesso indebito' }, [
      el('div', {
        className: 'c01-fund-seg is-expenses',
        style: `width:${pct(accounting.admittedTotal)}`
      }, [el('span', { text: '8.500 L spese' })]),
      el('div', {
        className: 'c01-fund-seg is-actual',
        style: `width:${pct(accounting.finalResidual)}`
      }, [el('span', { text: '13.100 L famiglie' })]),
      el('div', {
        className: 'c01-fund-seg is-excess',
        style: `width:${pct(accounting.excessTotal)}`
      }, [el('span', { text: '2.400 L' })])
    ]),
    el('p', {
      className: 'c01-fund-subnote',
      text: 'Differenza di 2.400 L = 600 L (Silas · P19) + 1.800 L (Gideon · P20).'
    })
  ]);

  return el('figure', { className: 'c01-diagram-box' }, [
    el('h3', { className: 'c01-diagram-title', text: title }),
    dueBar,
    actualBar
  ]);
}

export function renderSwapsHypothesesDiagram({ folders, title }) {
  const initBanner = el('div', { className: 'c01-swap-anchor' }, [
    el('span', { className: 'c01-swap-anchor-label', text: 'Stato iniziale (M8)' }),
    el('span', { className: 'c01-swap-state', text: 'June 12 · Iris 14 · Gideon 17 · Silas 19' })
  ]);

  const cards = el('div', { className: 'c01-swap-cards' }, folders.hypotheses.map((h) => {
    const stateChips = Object.entries(h.betweenMap).map(([letter, num]) =>
      el('span', {
        className: num === 14 ? 'c01-chip is-broken' : 'c01-chip',
        text: `${letter}:${num}`
      })
    );

    return el('div', { className: h.valid ? 'c01-swap-card is-valid' : 'c01-swap-card is-eliminated' }, [
      el('div', { className: 'c01-swap-head' }, [
        el('strong', { text: `Ipotesi ${h.id}` }),
        el('span', { className: h.valid ? 'c01-pill is-dark' : 'c01-pill is-muted', text: h.status })
      ]),
      el('div', { className: 'c01-swap-steps' }, [
        el('div', { className: 'c01-swap-step' }, [
          el('span', { className: 'c01-swap-step-k', text: 'Scambio 1 (21:11)' }),
          el('span', { className: 'c01-swap-step-v', text: h.swap1 })
        ]),
        el('div', { className: 'c01-swap-step' }, [
          el('span', { className: 'c01-swap-step-k', text: 'Tra gli scambi · 21:16 (colpo)' }),
          el('div', { className: 'c01-chip-row' }, stateChips),
          el('span', { className: 'c01-swap-holder', text: `14 (R2 spezzata) in mano a: ${h.holderAtStrike}` })
        ]),
        el('div', { className: 'c01-swap-step' }, [
          el('span', { className: 'c01-swap-step-k', text: 'Scambio 2 (21:18)' }),
          el('span', { className: 'c01-swap-step-v', text: h.swap2 })
        ])
      ]),
      el('p', { className: 'c01-swap-reason', text: h.reason })
    ]);
  }));

  const finalBanner = el('div', { className: 'c01-swap-anchor is-bottom' }, [
    el('span', { className: 'c01-swap-anchor-label', text: 'Stato al sequestro (M11 + E7)' }),
    el('span', { className: 'c01-swap-state', text: 'June 12 (R3) · Iris 19 (R1) · Gideon 14 (R2) · Silas 17 (R4)' })
  ]);

  return el('figure', { className: 'c01-diagram-box' }, [
    el('h3', { className: 'c01-diagram-title', text: title }),
    initBanner,
    cards,
    finalBanner
  ]);
}

export function renderDepotTimelineDiagram({ docs, title }) {
  const list = el('ol', { className: 'c01-depot-timeline' }, docs.map((d) => {
    const isContradiction = d.kind === 'annullamento' || d.kind === 'falso-collaudo';
    return el('li', { className: isContradiction ? 'c01-depot-item is-key' : 'c01-depot-item' }, [
      el('div', { className: 'c01-depot-meta' }, [
        el('span', { className: 'c01-depot-date', text: d.date }),
        el('span', { className: 'c01-pill is-outline', text: d.order.toUpperCase() })
      ]),
      el('p', { className: 'c01-depot-text', text: d.text })
    ]);
  }));

  return el('figure', { className: 'c01-diagram-box' }, [
    el('h3', { className: 'c01-diagram-title', text: title }),
    list,
    el('figcaption', {
      className: 'c01-diagram-caption',
      text: 'L-6: consegnata il 30 settembre e firmata da Gideon il 1° ottobre (coerente). L-8: annullata il 2 ottobre ma collaudata da Silas il 3 ottobre (falso collaudo).'
    })
  ]);
}
