import { el } from '../i18n.js';

export function renderPolybiusCipherGrid({ data, labels }) {
  const usedCoords = new Set([...data.word1Codes, ...data.word2Codes]);

  const grid = el('div', {
    className: 'matrix-grid',
    style: 'grid-template-columns: repeat(6, minmax(0, 1fr)); max-width: 320px;'
  });

  // Top header row
  grid.appendChild(el('div', { className: 'matrix-cell is-header', text: 'R\\C' }));
  for (let c = 1; c <= 5; c++) {
    grid.appendChild(el('div', { className: 'matrix-cell is-header', text: String(c) }));
  }

  for (let r = 0; r < 5; r++) {
    grid.appendChild(el('div', { className: 'matrix-cell is-header', text: String(r + 1) }));
    for (let c = 0; c < 5; c++) {
      const code = `${r + 1}${c + 1}`;
      const isUsed = usedCoords.has(code);
      grid.appendChild(el('div', {
        className: isUsed ? 'matrix-cell is-path' : 'matrix-cell'
      }, [
        el('span', { text: data.matrix[r][c] }),
        el('span', { className: 'matrix-cell-sub', text: code })
      ]));
    }
  }

  const w1 = data.word1Codes.map((cd, i) => `${cd}=${data.word1Letters[i]}`).join(' · ');
  const w2 = data.word2Codes.map((cd, i) => `${cd}=${data.word2Letters[i]}`).join(' · ');

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.cipherTitle }),
    grid,
    el('div', { className: 'excluded-item', style: 'margin-top:10px' }, [
      el('strong', { text: `${labels.word1Label} ${data.word1Letters.join('')}` }),
      w1
    ]),
    el('div', { className: 'excluded-item', style: 'margin-top:8px' }, [
      el('strong', { text: `${labels.word2Label} ${data.word2Letters.join('')}` }),
      w2
    ]),
    el('div', { className: 'key-result-banner', style: 'margin-top:10px' }, labels.sectorLabel)
  ]);
}

export function renderDirectionalCipherGrid({ data, labels }) {
  const path1Map = new Map(data.pathWord1.map((p, idx) => [`${p.r},${p.c}`, { step: idx + 1, word: 1, ...p }]));
  const path2Map = new Map(data.pathWord2.map((p, idx) => [`${p.r},${p.c}`, { step: idx + 1, word: 2, ...p }]));

  const grid = el('div', {
    className: 'matrix-grid',
    style: 'grid-template-columns: repeat(5, minmax(0, 1fr)); max-width: 300px;'
  });

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const k = `${r},${c}`;
      const p1 = path1Map.get(k);
      const p2 = path2Map.get(k);
      let cls = 'matrix-cell';
      if (r === 0 && c === 1) cls += ' is-target';
      else if (p1 || p2) cls += ' is-path';

      const sub = p1 ? `1.${p1.step}(${p1.dir})` : p2 ? `2.${p2.step}(${p2.dir})` : '';
      grid.appendChild(el('div', { className: cls }, [
        el('span', { text: data.matrix[r][c] }),
        sub ? el('span', { className: 'matrix-cell-sub', text: sub }) : null
      ]));
    }
  }

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.gridTitle }),
    grid,
    el('div', { className: 'excluded-item', style: 'margin-top:10px' }, [
      el('strong', { text: `${labels.word1Label} ${data.pathWord1.map((p) => p.letter).join('')}` }),
      data.pathWord1.map((p) => `${p.dir}→${p.letter}`).join(' · ')
    ]),
    el('div', { className: 'excluded-item', style: 'margin-top:8px' }, [
      el('strong', { text: `${labels.word2Label} ${data.pathWord2.map((p) => p.letter).join('')}` }),
      data.pathWord2.map((p) => `${p.dir}→${p.letter}`).join(' · ')
    ])
  ]);
}
