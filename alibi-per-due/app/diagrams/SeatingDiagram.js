import { el } from '../i18n.js';

export function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = String(text);
  return node;
}

export function renderSeatingPhase1({ data, labels, t }) {
  const svg = svgEl('svg', { class: 'diagram-svg', viewBox: '0 0 640 230', role: 'img', 'aria-label': labels.faroScene });

  // Piano & Clock landmarks
  svg.appendChild(svgEl('rect', { x: 10, y: 18, width: 78, height: 194, rx: 6, fill: '#26231F' }));
  svg.appendChild(svgEl('text', { x: 49, y: 118, fill: '#F2EDE3', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, labels.piano));

  svg.appendChild(svgEl('rect', { x: 552, y: 18, width: 78, height: 194, rx: 6, fill: '#26231F' }));
  svg.appendChild(svgEl('text', { x: 591, y: 118, fill: '#F2EDE3', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, labels.clock));

  // Scene labels
  svg.appendChild(svgEl('text', { x: 320, y: 24, fill: '#171614', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, labels.faroScene));
  svg.appendChild(svgEl('text', { x: 320, y: 134, fill: '#171614', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, labels.naveScene));

  data.seats.forEach((s, idx) => {
    const x = 104 + idx * 110;
    // Row 1: FARO
    const fill1 = s.emptyInFaro ? '#8F2424' : '#FFFFFF';
    const ink1 = s.emptyInFaro ? '#F2EDE3' : '#171614';
    svg.appendChild(svgEl('rect', { x, y: 34, width: 98, height: 74, rx: 6, fill: fill1, stroke: '#171614', 'stroke-width': s.emptyInFaro ? 2 : 1.5 }));
    svg.appendChild(svgEl('text', { x: x + 49, y: 54, fill: ink1, 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, `${labels.seatPrefix} ${s.num}`));
    svg.appendChild(svgEl('text', { x: x + 49, y: 74, fill: ink1, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, s.person));
    svg.appendChild(svgEl('text', { x: x + 49, y: 94, fill: ink1, 'font-size': 10, 'text-anchor': 'middle' }, s.emptyInFaro ? labels.emptyLabel : labels.occupiedLabel));

    // Row 2: NAVE
    const fill2 = s.emptyInNave ? '#26231F' : '#FFFFFF';
    const ink2 = s.emptyInNave ? '#F2EDE3' : '#171614';
    svg.appendChild(svgEl('rect', { x, y: 144, width: 98, height: 74, rx: 6, fill: fill2, stroke: '#171614', 'stroke-width': 1.5 }));
    svg.appendChild(svgEl('text', { x: x + 49, y: 164, fill: ink2, 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' }, `${labels.seatPrefix} ${s.num}`));
    svg.appendChild(svgEl('text', { x: x + 49, y: 184, fill: ink2, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' }, s.person));
    svg.appendChild(svgEl('text', { x: x + 49, y: 204, fill: ink2, 'font-size': 10, 'text-anchor': 'middle' }, s.emptyInNave ? labels.emptyLabel : labels.occupiedLabel));
  });

  return el('div', { className: 'diagram-box' }, [svg]);
}

export function renderSeatingPhase2({ data, labels }) {
  const box = el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.stripsTitle })
  ]);

  data.strips.forEach((strip) => {
    const row = el('div', { className: 'strip-row' }, [
      el('div', { className: 'strip-num', text: `#${strip.id}` }),
      ...strip.cells.map((c) => {
        let cls = 'strip-cell';
        if (c === 'FARO' || c === 'NAVE') cls += ' is-scene';
        else if (c === 'CAMPANA' || c === 'LEGNO') cls += ' is-sound';
        return el('div', { className: cls, text: c });
      })
    ]);
    box.appendChild(row);
  });

  box.appendChild(
    el('div', { className: 'key-result-banner', style: 'margin-top:10px' }, [
      el('strong', { text: `${labels.truePhraseLabel} ` }),
      labels.truePhraseText
    ])
  );

  return box;
}
