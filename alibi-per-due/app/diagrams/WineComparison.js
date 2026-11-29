import { el } from '../i18n.js';
import { svgEl } from './SeatingDiagram.js';

export function renderWinePhase1({ data, labels }) {
  const keysTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colBand }),
        el('th', { text: labels.colBrass }),
        el('th', { text: labels.colIron })
      ])
    ]),
    el('tbody', {},
      data.keyBands.map((b) =>
        el('tr', { className: b.crimeBand ? 'row-highlight' : '' }, [
          el('td', {}, [el('span', { className: b.crimeBand ? 'pill pill-crimson' : 'pill pill-dark', text: `${b.band} (${b.interval})` })]),
          el('td', { text: b.brass }),
          el('td', { text: b.iron })
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.spillTitle }),
    el('div', { className: 'excluded-item', style: 'margin-bottom:12px;background:#FFFFFF;border-left:4px solid #8F2424;' }, labels.spillFormula),
    el('h3', { className: 'diagram-title', text: labels.keysTitle }),
    el('div', { className: 'diagram-table-wrap' }, [keysTable])
  ]);
}

export function renderWinePhase2({ data, labels }) {
  const svg = svgEl('svg', { className: 'diagram-svg', viewBox: '0 0 640 190', role: 'img', 'aria-label': labels.wineTitle });

  const maxL = 200;
  data.barrels.forEach((b, idx) => {
    const xBase = 55 + idx * 145;
    const hTheo = Math.round((b.theoretical / maxL) * 115);
    const hMeas = Math.round((b.measured / maxL) * 115);
    const yBase = 148;

    // Theoretical bar
    svg.appendChild(svgEl('rect', { x: xBase, y: yBase - hTheo, width: 42, height: hTheo, rx: 3, fill: '#26231F' }));
    svg.appendChild(svgEl('text', { x: xBase + 21, y: yBase - hTheo - 5, fill: '#171614', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, `${b.theoretical} L`));

    // Measured bar
    const measFill = b.excess > 0 ? '#8F2424' : '#7C7469';
    svg.appendChild(svgEl('rect', { x: xBase + 48, y: yBase - hMeas, width: 42, height: hMeas, rx: 3, fill: measFill }));
    svg.appendChild(svgEl('text', { x: xBase + 69, y: yBase - hMeas - 5, fill: b.excess > 0 ? '#8F2424' : '#171614', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, `${b.measured} L`));

    if (b.excess > 0) {
      svg.appendChild(svgEl('rect', { x: xBase + 38, y: 8, width: 64, height: 18, rx: 4, fill: '#8F2424' }));
      svg.appendChild(svgEl('text', { x: xBase + 70, y: 21, fill: '#F2EDE3', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, `+${b.excess} L`));
    }

    svg.appendChild(svgEl('text', { x: xBase + 45, y: 168, fill: '#171614', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, String(b.year)));
  });

  // Legend
  svg.appendChild(svgEl('rect', { x: 55, y: 176, width: 12, height: 10, fill: '#26231F' }));
  svg.appendChild(svgEl('text', { x: 72, y: 185, fill: '#171614', 'font-size': 10 }, labels.theoreticalLabel));
  svg.appendChild(svgEl('rect', { x: 205, y: 176, width: 12, height: 10, fill: '#7C7469' }));
  svg.appendChild(svgEl('text', { x: 222, y: 185, fill: '#171614', 'font-size': 10 }, labels.measuredLabel));
  svg.appendChild(svgEl('rect', { x: 380, y: 176, width: 12, height: 10, fill: '#8F2424' }));
  svg.appendChild(svgEl('text', { x: 397, y: 185, fill: '#8F2424', 'font-size': 10, 'font-weight': 700 }, labels.excessLabel));

  const filesTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colFile }),
        el('th', { text: labels.colYear }),
        el('th', { text: labels.colSigners })
      ])
    ]),
    el('tbody', {},
      data.barrels.map((b) =>
        el('tr', { className: b.excess > 0 ? 'row-highlight' : '' }, [
          el('td', { text: b.file }),
          el('td', { text: String(b.year) }),
          el('td', { text: b.signers.join(' + ') })
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.wineTitle }),
    svg,
    el('h3', { className: 'diagram-title', style: 'margin-top:14px', text: labels.filesTitle }),
    el('div', { className: 'diagram-table-wrap' }, [filesTable])
  ]);
}
