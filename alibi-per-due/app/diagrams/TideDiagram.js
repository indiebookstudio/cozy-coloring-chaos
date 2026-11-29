import { el } from '../i18n.js';
import { svgEl } from './SeatingDiagram.js';

export function renderTidePhase1({ data, labels, t }) {
  const svg = svgEl('svg', { className: 'diagram-svg', viewBox: '0 0 640 190', role: 'img', 'aria-label': labels.channelTitle });

  // Scale: 4.30m total height -> map 0..4.6m onto y 165..22 (31 px per m)
  const yBottom = 165;
  const pxPerM = 31;
  const yWater = yBottom - data.depthAt2330M * pxPerM; // 2.10m above threshold
  const yBridge = yBottom - data.bridgeHeightM * pxPerM; // 4.30m

  // Water fill
  svg.appendChild(svgEl('rect', { x: 20, y: yWater, width: 600, height: yBottom - yWater, fill: 'rgba(38, 35, 31, 0.16)' }));
  svg.appendChild(svgEl('line', { x1: 20, y1: yWater, x2: 620, y2: yWater, stroke: '#171614', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));

  // Bridge deck
  svg.appendChild(svgEl('rect', { x: 20, y: yBridge - 14, width: 600, height: 14, fill: '#171614' }));
  svg.appendChild(svgEl('text', { x: 320, y: yBridge - 3, fill: '#F2EDE3', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, labels.bridgeDeck));

  // Threshold bottom
  svg.appendChild(svgEl('rect', { x: 20, y: yBottom, width: 600, height: 14, fill: '#4A443C' }));
  svg.appendChild(svgEl('text', { x: 320, y: yBottom + 11, fill: '#F2EDE3', 'font-size': 9.5, 'text-anchor': 'middle' }, labels.thresholdLabel));

  // Clearance & depth markers on left
  svg.appendChild(svgEl('line', { x1: 42, y1: yBridge, x2: 42, y2: yWater, stroke: '#235335', 'stroke-width': 2 }));
  svg.appendChild(svgEl('text', { x: 50, y: (yBridge + yWater) / 2 + 4, fill: '#235335', 'font-size': 10.5, 'font-weight': 700 }, labels.clearanceLabel));

  svg.appendChild(svgEl('line', { x1: 42, y1: yWater, x2: 42, y2: yBottom, stroke: '#8F2424', 'stroke-width': 2 }));
  svg.appendChild(svgEl('text', { x: 50, y: (yWater + yBottom) / 2 + 4, fill: '#8F2424', 'font-size': 10.5, 'font-weight': 700 }, labels.depthLabel));

  // Draw 4 boats visually relative to water line
  data.boats.forEach((b, idx) => {
    const bx = 260 + idx * 92;
    const bw = 62;
    const hAbove = b.heightM * pxPerM;
    const dBelow = b.draftM * pxPerM;
    const fill = b.passes ? '#235335' : '#8F2424';

    svg.appendChild(svgEl('rect', {
      x: bx,
      y: yWater - hAbove,
      width: bw,
      height: hAbove + dBelow,
      rx: 4,
      fill,
      opacity: b.passes ? '0.88' : '0.45',
      stroke: fill,
      'stroke-width': 2
    }));
    svg.appendChild(svgEl('text', { x: bx + bw / 2, y: yWater - 6, fill: '#FFFFFF', 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle' }, b.name));
  });

  const boatsTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colBoat }),
        el('th', { text: labels.colDraft }),
        el('th', { text: labels.colHeight }),
        el('th', { text: labels.colPass })
      ])
    ]),
    el('tbody', {},
      data.boats.map((b) =>
        el('tr', { className: b.passes ? 'row-ok' : 'row-muted' }, [
          el('td', { text: `${b.name} (${b.pilot})` }),
          el('td', { text: `${b.draftM.toFixed(2).replace('.', ',')} m` }),
          el('td', { text: `${b.heightM.toFixed(2).replace('.', ',')} m` }),
          el('td', {}, [el('span', { className: b.passes ? 'pill pill-ok' : 'pill pill-crimson', text: b.passes ? t('diagrams.yes') : t('diagrams.no') })])
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.channelTitle }),
    svg,
    el('h3', { className: 'diagram-title', style: 'margin-top:12px', text: labels.boatsTitle }),
    el('div', { className: 'diagram-table-wrap' }, [boatsTable])
  ]);
}

export function renderTidePhase2({ data, labels, t }) {
  const sealsTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colBill }),
        el('th', { text: labels.colCrate }),
        el('th', { text: labels.colCode }),
        el('th', { text: labels.colSum }),
        el('th', { text: labels.colCheck })
      ])
    ]),
    el('tbody', {},
      data.seals.map((s) =>
        el('tr', { className: s.valid ? '' : 'row-highlight' }, [
          el('td', { text: `${s.bill} (${labels.billGoods[s.bill]})` }),
          el('td', { text: s.crate }),
          el('td', { style: 'font-weight:700;', text: s.code }),
          el('td', { text: `${s.sum} → ${s.expected}` }),
          el('td', {}, [
            el('span', {
              className: s.valid ? 'pill pill-ok' : 'pill pill-crimson',
              text: s.valid ? t('diagrams.authentic') : `${t('diagrams.forged')} (${s.actual} ≠ ${s.expected})`
            })
          ])
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.sealsTitle }),
    el('div', { className: 'diagram-table-wrap' }, [sealsTable])
  ]);
}
