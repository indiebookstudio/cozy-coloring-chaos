import { el } from '../i18n.js';

function buildGridBox(title, { cols, rows, catalogDots, highlightCoord, highlightClass }) {
  const catalogSet = new Set(catalogDots);
  const grid = el('div', {
    className: 'matrix-grid',
    style: 'grid-template-columns: repeat(7, minmax(0, 1fr)); max-width: 280px;'
  });

  grid.appendChild(el('div', { className: 'matrix-cell is-header', text: '' }));
  cols.forEach((c) => grid.appendChild(el('div', { className: 'matrix-cell is-header', text: c })));

  rows.forEach((r) => {
    grid.appendChild(el('div', { className: 'matrix-cell is-header', text: String(r) }));
    cols.forEach((c) => {
      const coord = `${c}${r}`;
      const isCatalog = catalogSet.has(coord);
      const isHighlight = coord === highlightCoord;
      let cls = 'matrix-cell';
      let content = '';
      if (isHighlight) {
        cls += ` ${highlightClass}`;
        content = '★';
      } else if (isCatalog) {
        cls += ' is-crossed';
        content = '✕';
      }
      grid.appendChild(el('div', { className: cls, text: content, title: coord }));
    });
  });

  return el('div', { style: 'flex:1;min-width:220px;' }, [
    el('p', { style: 'margin:0 0 6px;font-size:0.8rem;font-weight:700;text-align:center;', text: title }),
    grid
  ]);
}

export function renderStarGrid({ data, labels }) {
  const gridsWrap = el('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px;margin-bottom:14px;' }, [
    buildGridBox(labels.gridBeforeLabel, {
      cols: data.cols,
      rows: data.rows,
      catalogDots: data.catalogDots,
      highlightCoord: data.rawAnomaly,
      highlightClass: 'is-path'
    }),
    el('div', { className: 'pill pill-dark', text: labels.gridMirrorArrow }),
    buildGridBox(labels.gridAfterLabel, {
      cols: data.cols,
      rows: data.rows,
      catalogDots: [],
      highlightCoord: data.mirroredSource,
      highlightClass: 'is-target'
    })
  ]);

  const platesTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colPlate }),
        el('th', { text: labels.colCoord }),
        el('th', { text: labels.colSigners })
      ])
    ]),
    el('tbody', {},
      data.plates.map((p) =>
        el('tr', { className: p.culpritPlate ? 'row-highlight' : '' }, [
          el('td', { text: p.id }),
          el('td', {}, [el('span', { className: p.culpritPlate ? 'pill pill-crimson' : 'pill pill-dark', text: p.coord })]),
          el('td', { text: p.signers.join(' + ') })
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.gridTitle }),
    gridsWrap,
    el('h3', { className: 'diagram-title', text: labels.platesTitle }),
    el('div', { className: 'diagram-table-wrap' }, [platesTable])
  ]);
}
