import { el } from '../i18n.js';
import { svgEl } from './SeatingDiagram.js';

export function renderBalancePhase1({ data, labels, t }) {
  const svg = svgEl('svg', { class: 'diagram-svg', viewBox: '0 0 640 235', role: 'img', 'aria-label': labels.southPassage });

  // Top North Corridor
  svg.appendChild(svgEl('rect', { x: 10, y: 12, width: 620, height: 32, rx: 4, fill: '#26231F' }));
  svg.appendChild(svgEl('text', { x: 320, y: 33, fill: '#F2EDE3', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, labels.northCorridor));

  // Left Guardhouse & Right Steam Room
  svg.appendChild(svgEl('rect', { x: 10, y: 50, width: 88, height: 135, rx: 4, fill: '#171614' }));
  svg.appendChild(svgEl('text', { x: 54, y: 112, fill: '#F2EDE3', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, labels.guardhouse));

  svg.appendChild(svgEl('rect', { x: 542, y: 50, width: 88, height: 135, rx: 4, fill: '#8F2424' }));
  svg.appendChild(svgEl('text', { x: 586, y: 112, fill: '#F2EDE3', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, labels.steamRoom));

  // 4 Rooms
  data.rooms.forEach((rm, idx) => {
    const x = 104 + idx * 109;
    const fill = rm.blindAccess ? '#EFE5D5' : '#FFFFFF';
    const stroke = rm.blindAccess ? '#8F2424' : '#171614';
    svg.appendChild(svgEl('rect', { x, y: 50, width: 103, height: 135, rx: 4, fill, stroke, 'stroke-width': rm.blindAccess ? 2.5 : 1.5 }));
    svg.appendChild(svgEl('text', { x: x + 51.5, y: 74, fill: '#171614', 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle' }, rm.num));
    svg.appendChild(svgEl('text', { x: x + 51.5, y: 94, fill: '#171614', 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, labels.roomNames[rm.num]));
    svg.appendChild(svgEl('text', { x: x + 51.5, y: 116, fill: '#4A443C', 'font-size': 11, 'text-anchor': 'middle' }, rm.person));

    const doorStatus = !rm.southDoor ? labels.noDoor : rm.padlocked ? labels.padlock : labels.openDoor;
    const badgeFill = rm.blindAccess ? '#8F2424' : '#E2DDD2';
    const badgeInk = rm.blindAccess ? '#F2EDE3' : '#171614';
    svg.appendChild(svgEl('rect', { x: x + 6, y: 146, width: 91, height: 28, rx: 4, fill: badgeFill }));
    svg.appendChild(svgEl('text', { x: x + 51.5, y: 164, fill: badgeInk, 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle' }, doorStatus));
  });

  // Bottom South Blind Passage
  svg.appendChild(svgEl('rect', { x: 10, y: 191, width: 620, height: 32, rx: 4, fill: '#8F2424' }));
  svg.appendChild(svgEl('text', { x: 320, y: 212, fill: '#F2EDE3', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, labels.southPassage));

  return el('div', { className: 'diagram-box' }, [svg]);
}

export function renderBalancePhase2({ data, labels, t }) {
  const weighList = el('div', { style: 'display:grid;gap:8px;margin-bottom:14px;' },
    data.weighings.map((w) =>
      el('div', { className: 'excluded-item', style: 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;' }, [
        el('span', {}, [el('strong', { style: 'display:inline', text: `#${w.step}: ` }), `${w.left} = ${w.right}`]),
        el('span', { className: w.step >= 3 ? 'pill pill-crimson' : 'pill pill-dark', text: w.equation })
      ])
    )
  );

  const table = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colOwner }),
        el('th', { text: labels.colObject }),
        el('th', { text: labels.colWeight }),
        el('th', { text: labels.colAccess }),
        el('th', { text: labels.colBag })
      ])
    ]),
    el('tbody', {},
      data.pledges.map((p) =>
        el('tr', { className: p.culprit ? 'row-highlight' : '' }, [
          el('td', { text: p.owner }),
          el('td', { text: labels.objects[p.owner] }),
          el('td', { text: `${p.weightG} g` }),
          el('td', {}, [el('span', { className: p.blindAccess ? 'pill pill-dark' : 'pill pill-muted', text: p.blindAccess ? t('diagrams.yes') : t('diagrams.no') })]),
          el('td', {}, [el('span', { className: p.culprit ? 'pill pill-crimson' : 'pill pill-muted', text: p.weightG === 45 ? '45 g (S3/S4)' : t('diagrams.no') })])
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.weighingTitle }),
    weighList,
    el('h3', { className: 'diagram-title', text: labels.pledgeTableTitle }),
    el('div', { className: 'diagram-table-wrap' }, [table])
  ]);
}
