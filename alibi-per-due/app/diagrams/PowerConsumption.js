import { el } from '../i18n.js';
import { svgEl } from './SeatingDiagram.js';

export function renderPowerConsumption({ data, labels, t }) {
  const svg = svgEl('svg', { className: 'diagram-svg', viewBox: '0 0 640 120', role: 'img', 'aria-label': labels.powerTitle });

  const total = data.totalWatts;
  const segments = [
    { w: data.domeWatts, label: `${labels.domeLabel} (${data.domeWatts} W)`, fill: '#26231F', ink: '#F2EDE3' },
    { w: data.sirenWatts, label: `${labels.sirenLabel} (${data.sirenWatts} W)`, fill: '#575048', ink: '#F2EDE3' },
    { w: 550, label: `Biblioteca (550 W)`, fill: '#235335', ink: '#F2EDE3' },
    { w: 120, label: `Calcoli (120 W)`, fill: '#8F2424', ink: '#F2EDE3' }
  ];

  svg.appendChild(svgEl('text', { x: 10, y: 20, fill: '#171614', 'font-size': 12, 'font-weight': 700 }, `${total} W − 500 W = ${data.remainingWatts} W (550 W + 120 W)`));

  let curX = 10;
  const fullW = 620;
  segments.forEach((seg, idx) => {
    const segW = Math.round((seg.w / total) * fullW);
    svg.appendChild(svgEl('rect', { x: curX, y: 32, width: segW - 2, height: 40, rx: 4, fill: seg.fill }));
    if (segW > 70) {
      svg.appendChild(svgEl('text', { x: curX + (segW - 2) / 2, y: 56, fill: seg.ink, 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'middle' }, `${seg.w} W`));
    }
    svg.appendChild(svgEl('text', { x: 10 + idx * 155, y: 98, fill: '#171614', 'font-size': 10, 'font-weight': 700 }, seg.label));
    curX += segW;
  });

  const roomsGrid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-top:10px;' },
    data.rooms.map((rm) =>
      el('div', {
        className: 'excluded-item',
        style: rm.electricAlibi ? 'background:#FFFFFF;' : 'background:rgba(143,36,36,0.12);border-color:#8F2424;'
      }, [
        el('strong', { text: `${labels.roomNames[rm.id]}` }),
        el('div', { style: 'font-size:0.84rem;margin-bottom:4px;', text: `${rm.guest} · ${rm.watts} W` }),
        el('span', {
          className: rm.electricAlibi ? 'pill pill-ok' : 'pill pill-crimson',
          text: rm.electricAlibi ? t('diagrams.alibi') : t('diagrams.noAlibi')
        })
      ])
    )
  );

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.powerTitle }),
    svg,
    el('h3', { className: 'diagram-title', style: 'margin-top:12px', text: labels.roomsTitle }),
    roomsGrid
  ]);
}
