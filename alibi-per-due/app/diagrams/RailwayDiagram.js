import { el } from '../i18n.js';
import { svgEl } from './SeatingDiagram.js';

export function renderRailwayDiagram({ data, labels, t }) {
  const svg = svgEl('svg', { className: 'diagram-svg', viewBox: '0 0 640 165', role: 'img', 'aria-label': labels.routeTitle });

  // Track line
  svg.appendChild(svgEl('line', { x1: 50, y1: 68, x2: 590, y2: 68, stroke: '#171614', 'stroke-width': 4 }));

  // Map km 0..85 onto x 50..590
  const xForKm = (km) => 50 + (km / 85) * 540;

  // Highlight Tratta 3 (40..65)
  const xStart3 = xForKm(40);
  const xEnd3 = xForKm(65);
  svg.appendChild(svgEl('line', { x1: xStart3, y1: 68, x2: xEnd3, y2: 68, stroke: '#8F2424', 'stroke-width': 7 }));

  // Leg labels
  for (let i = 0; i < data.stations.length - 1; i++) {
    const midX = (xForKm(data.stations[i].km) + xForKm(data.stations[i + 1].km)) / 2;
    const isLeg3 = data.stations[i].legToNext === data.incidentLeg;
    svg.appendChild(svgEl('text', {
      x: midX,
      y: 88,
      fill: isLeg3 ? '#8F2424' : '#4A443C',
      'font-size': 10.5,
      'font-weight': 700,
      'text-anchor': 'middle'
    }, `${labels.legLabel} ${data.stations[i].legToNext}`));
  }

  // Stations
  data.stations.forEach((st) => {
    const cx = xForKm(st.km);
    svg.appendChild(svgEl('circle', { cx, cy: 68, r: 7, fill: '#F2EDE3', stroke: '#171614', 'stroke-width': 3 }));
    svg.appendChild(svgEl('text', { x: cx, y: 112, fill: '#171614', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, st.name));
    svg.appendChild(svgEl('text', { x: cx, y: 127, fill: '#4A443C', 'font-size': 10, 'text-anchor': 'middle' }, `${st.km} km`));
    const timeStr = st.arrival === '—' ? st.departure : st.departure === '—' ? st.arrival : `${st.arrival}/${st.departure}`;
    svg.appendChild(svgEl('text', { x: cx, y: 142, fill: '#171614', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, timeStr));
  });

  // Incident pin at km 52
  const incX = xForKm(data.incidentKm);
  svg.appendChild(svgEl('circle', { cx: incX, cy: 68, r: 8, fill: '#8F2424', stroke: '#F2EDE3', 'stroke-width': 2 }));
  svg.appendChild(svgEl('line', { x1: incX, y1: 60, x2: incX, y2: 34, stroke: '#8F2424', 'stroke-width': 2 }));
  svg.appendChild(svgEl('rect', { x: incX - 75, y: 8, width: 150, height: 24, rx: 4, fill: '#8F2424' }));
  svg.appendChild(svgEl('text', { x: incX, y: 24, fill: '#F2EDE3', 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'middle' }, labels.incidentBadge));

  const alibiTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.passengerCol }),
        el('th', { text: labels.leg2Col }),
        el('th', { text: labels.leg3Col }),
        el('th', { text: labels.leg4Col })
      ])
    ]),
    el('tbody', {},
      data.alibis.map((a) => {
        const noAlibiLeg3 = !a.leg3;
        return el('tr', { className: noAlibiLeg3 ? 'row-highlight' : '' }, [
          el('td', { text: a.name }),
          el('td', {}, [el('span', { className: a.leg2 ? 'pill pill-ok' : 'pill pill-muted', text: a.leg2 ? t('diagrams.alibi') : t('diagrams.noAlibi') })]),
          el('td', {}, [el('span', { className: a.leg3 ? 'pill pill-ok' : 'pill pill-crimson', text: a.leg3 ? t('diagrams.alibi') : t('diagrams.noAlibi') })]),
          el('td', {}, [el('span', { className: a.leg4 ? 'pill pill-ok' : 'pill pill-muted', text: a.leg4 ? t('diagrams.alibi') : t('diagrams.noAlibi') })])
        ]);
      })
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.routeTitle }),
    svg,
    el('h3', { className: 'diagram-title', style: 'margin-top:14px', text: labels.alibiTitle }),
    el('div', { className: 'diagram-table-wrap' }, [alibiTable])
  ]);
}
