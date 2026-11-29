import { el } from '../i18n.js';

export function renderMusicSequence({ data, labels }) {
  const table = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: 'Nota / Pos.' }),
        ...data.positions.map((pos) =>
          el('th', {
            style: pos === data.startPos ? 'background:#8F2424;' : '',
            text: pos === data.startPos ? `${pos} ★` : String(pos)
          })
        )
      ])
    ]),
    el('tbody', {},
      data.notes.map((note) =>
        el('tr', {}, [
          el('td', { style: 'font-weight:700;', text: note }),
          ...data.positions.map((pos) => {
            const hasPin = data.pins[String(pos)] === note;
            return el('td', { style: 'text-align:center;' }, [
              hasPin
                ? el('span', { className: pos === data.startPos ? 'pill pill-crimson' : 'pill pill-dark', text: `● ${note}` })
                : '·'
            ]);
          })
        ])
      )
    )
  ]);

  const cassettesTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colCassette }),
        el('th', { text: labels.colMelody }),
        el('th', { text: labels.colSigners })
      ])
    ]),
    el('tbody', {},
      data.cassettes.map((c) =>
        el('tr', { className: c.match ? 'row-highlight' : '' }, [
          el('td', { text: `${c.id} (${c.greek})` }),
          el('td', { text: c.notes }),
          el('td', { text: c.signers.join(' + ') })
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.carillonTitle }),
    el('div', { className: 'diagram-table-wrap' }, [table]),
    el('div', { className: 'excluded-item', style: 'margin-bottom:12px;background:#FFFFFF;border-left:4px solid #8F2424;' }, [
      el('strong', { text: labels.readOrderLabel }),
      labels.melodyResultLabel
    ]),
    el('h3', { className: 'diagram-title', text: labels.cassettesTitle }),
    el('div', { className: 'diagram-table-wrap' }, [cassettesTable])
  ]);
}
