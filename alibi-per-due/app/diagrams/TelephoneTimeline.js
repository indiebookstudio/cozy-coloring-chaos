import { el } from '../i18n.js';

export function renderTelephonePhase1({ data, labels, t }) {
  const roomsGrid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:14px;' },
    data.rooms.map((rm) =>
      el('div', {
        className: 'excluded-item',
        style: rm.activeAt2300 ? 'background:#FFFFFF;' : 'background:rgba(143,36,36,0.12);border-color:#8F2424;'
      }, [
        el('strong', { text: `${rm.room} · ${rm.guest}` }),
        el('span', {
          className: rm.activeAt2300 ? 'pill pill-ok' : 'pill pill-crimson',
          text: rm.activeAt2300 ? `${t('diagrams.alibi')} (${rm.cable})` : t('diagrams.noAlibi')
        })
      ])
    )
  );

  const callsTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colCable }),
        el('th', { text: labels.colRoute }),
        el('th', { text: labels.colInterval }),
        el('th', { text: labels.colAt23 })
      ])
    ]),
    el('tbody', {},
      data.calls.map((c) => {
        const routeStr = c.to === 'Ext 1' ? `${c.from} ↔ ${labels.ext1}` : c.to === 'Ext 2' ? `${c.from} ↔ ${labels.ext2}` : `${c.from} ↔ ${c.to}`;
        return el('tr', { className: c.activeAt2300 ? 'row-ok' : 'row-muted' }, [
          el('td', { text: c.cable }),
          el('td', { text: routeStr }),
          el('td', { text: `${c.start}–${c.end}` }),
          el('td', {}, [
            el('span', {
              className: c.activeAt2300 ? 'pill pill-ok' : 'pill pill-muted',
              text: c.activeAt2300 ? t('diagrams.active') : t('diagrams.closed')
            })
          ])
        ]);
      })
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.roomsTitle }),
    roomsGrid,
    el('h3', { className: 'diagram-title', text: labels.callsTitle }),
    el('div', { className: 'diagram-table-wrap' }, [callsTable])
  ]);
}

export function renderTelephonePhase2({ data, labels, t }) {
  const langTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colGuest }),
        el('th', { text: labels.colFr }),
        el('th', { text: labels.colDe }),
        el('th', { text: labels.colPl }),
        el('th', { text: labels.colSv }),
        el('th', { text: labels.colAlibi })
      ])
    ]),
    el('tbody', {},
      data.languages.map((row) =>
        el('tr', { className: row.culprit ? 'row-highlight' : '' }, [
          el('td', { text: row.name }),
          el('td', { text: row.fr ? '✓' : '—' }),
          el('td', { text: row.de ? '✓' : '—' }),
          el('td', { style: 'font-weight:700;', text: row.pl ? '✓' : '—' }),
          el('td', { text: row.sv ? '✓' : '—' }),
          el('td', {}, [
            el('span', {
              className: row.noAlibi ? 'pill pill-crimson' : 'pill pill-ok',
              text: row.noAlibi ? t('diagrams.noAlibi') : t('diagrams.alibi')
            })
          ])
        ])
      )
    )
  ]);

  const epigraphBox = el('div', { className: 'excluded-item', style: 'margin-bottom:10px;background:#FFFFFF;' },
    labels.epigraph.map((line) => el('div', { style: 'font-size:0.84rem;', text: line }))
  );

  const w1 = el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px;' },
    labels.word1Decoded.map((item) =>
      el('span', { className: 'pill pill-dark', text: `${item.code}: ${item.word} → ${item.letter}` })
    )
  );
  const w2 = el('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px;' },
    labels.word2Decoded.map((item) =>
      el('span', { className: 'pill pill-crimson', text: `${item.code}: ${item.word} → ${item.letter}` })
    )
  );

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.cipherTitle }),
    epigraphBox,
    w1,
    w2,
    el('h3', { className: 'diagram-title', text: labels.langTitle }),
    el('div', { className: 'diagram-table-wrap' }, [langTable])
  ]);
}
