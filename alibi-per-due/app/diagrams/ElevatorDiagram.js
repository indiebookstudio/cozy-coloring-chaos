import { el } from '../i18n.js';
import { svgEl } from './SeatingDiagram.js';

export function renderElevatorPhase1({ data, labels }) {
  const floorsGrid = el('div', { style: 'display:flex;flex-direction:column;gap:5px;margin-bottom:14px;' },
    data.floors.map((fl) =>
      el('div', {
        className: 'excluded-item',
        style: fl.visitedMinus1
          ? 'background:rgba(143,36,36,0.12);border-color:#8F2424;display:flex;justify-content:space-between;align-items:center;'
          : fl.floor === -1
            ? 'background:#171614;color:#F2EDE3;display:flex;justify-content:space-between;align-items:center;'
            : 'background:#FFFFFF;display:flex;justify-content:space-between;align-items:center;'
      }, [
        el('span', { style: 'font-weight:700;', text: labels.floorLabels[String(fl.floor)] }),
        fl.visitedMinus1
          ? el('span', { className: 'pill pill-crimson', text: '→ −1' })
          : null
      ])
    )
  );

  // SVG chart of dumbwaiter moves (step 0..9 on x, floor -1..4 on y)
  const svg = svgEl('svg', { className: 'diagram-svg', viewBox: '0 0 640 205', role: 'img', 'aria-label': labels.elevatorTitle });
  const xForStep = (st) => 65 + st * 58;
  const yForFloor = (fl) => 24 + (4 - fl) * 30; // floor 4 -> y=24, floor -1 -> y=174

  // Horizontal grid lines for floors -1..4
  for (let fl = -1; fl <= 4; fl++) {
    const y = yForFloor(fl);
    svg.appendChild(svgEl('line', { x1: 50, y1: y, x2: 615, y2: y, stroke: fl === -1 ? '#8F2424' : '#D5CFC3', 'stroke-width': fl === -1 ? 1.8 : 1 }));
    svg.appendChild(svgEl('text', { x: 40, y: y + 4, fill: fl === -1 ? '#8F2424' : '#4A443C', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'end' }, String(fl)));
  }

  // Polyline trajectory
  const pts = data.moves.map((m) => `${xForStep(m.step)},${yForFloor(m.floor)}`).join(' ');
  svg.appendChild(svgEl('polyline', { points: pts, fill: 'none', stroke: '#171614', 'stroke-width': 2.5 }));

  // Nodes
  data.moves.forEach((m) => {
    const cx = xForStep(m.step);
    const cy = yForFloor(m.floor);
    const isMinus1 = m.floor === -1;
    const isDeparture = m.step === 3 || m.step === 6;
    const fill = isMinus1 ? '#8F2424' : isDeparture ? '#26231F' : '#FFFFFF';
    const stroke = isMinus1 ? '#8F2424' : '#171614';
    svg.appendChild(svgEl('circle', { cx, cy, r: isMinus1 ? 7 : 5.5, fill, stroke, 'stroke-width': 2 }));
    const label = m.delta ? `${m.delta}` : '0';
    svg.appendChild(svgEl('text', { x: cx, y: 196, fill: '#4A443C', 'font-size': 9.5, 'text-anchor': 'middle' }, `${m.step}: ${label}`));
  });

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.palaceTitle }),
    floorsGrid,
    el('h3', { className: 'diagram-title', text: labels.elevatorTitle }),
    svg,
    el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;' }, [
      el('span', { className: 'pill pill-dark', text: labels.visit1Badge }),
      el('span', { className: 'pill pill-crimson', text: labels.visit2Badge })
    ])
  ]);
}

export function renderElevatorPhase2Table({ data, labels }) {
  const table = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colAttachment }),
        el('th', { text: labels.colType }),
        el('th', { text: labels.colSigners })
      ])
    ]),
    el('tbody', {},
      data.attachments.map((att) =>
        el('tr', { className: att.isTarget ? 'row-highlight' : '' }, [
          el('td', { text: `#${att.id}` }),
          el('td', {}, [el('span', { className: att.isTarget ? 'pill pill-crimson' : 'pill pill-dark', text: labels.types[att.typeKey] })]),
          el('td', { text: att.signers.join(' + ') })
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.attachmentsTitle }),
    el('div', { className: 'diagram-table-wrap' }, [table])
  ]);
}
