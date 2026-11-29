import { el } from '../i18n.js';

export function renderClockComparison({ data, labels, t }) {
  const clocksTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colClock }),
        el('th', { text: labels.colDrift }),
        el('th', { text: labels.col2000 }),
        el('th', { text: labels.col2030 }),
        el('th', { text: labels.col2100 }),
        el('th', { text: labels.colStopped })
      ])
    ]),
    el('tbody', {},
      data.clocks.map((c) => {
        const sign = c.driftMinPerHr > 0 ? `+${c.driftMinPerHr}` : `${c.driftMinPerHr}`;
        return el('tr', { className: c.tampered ? 'row-highlight' : 'row-ok' }, [
          el('td', { style: 'font-weight:700;', text: c.id }),
          el('td', { text: `${sign} min/h` }),
          el('td', { text: c.at2000 }),
          el('td', { text: c.at2030 }),
          el('td', { style: 'font-weight:700;', text: c.at2100 }),
          el('td', {}, [
            el('span', {
              className: c.tampered ? 'pill pill-crimson' : 'pill pill-ok',
              text: c.tampered ? `${c.stoppedAt} · ${t('diagrams.tampered')}` : `${c.stoppedAt} · ${t('diagrams.confirmed')}`
            })
          ])
        ]);
      })
    )
  ]);

  const alibiTable = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colSuspect }),
        el('th', { text: '20:00' }),
        el('th', { text: '20:30' }),
        el('th', { text: '21:00' })
      ])
    ]),
    el('tbody', {},
      data.alibis.map((a) =>
        el('tr', { className: !a.at2100 ? 'row-highlight' : '' }, [
          el('td', { text: a.name }),
          el('td', {}, [el('span', { className: a.at2000 ? 'pill pill-ok' : 'pill pill-muted', text: a.at2000 ? t('diagrams.alibi') : t('diagrams.noAlibi') })]),
          el('td', {}, [el('span', { className: a.at2030 ? 'pill pill-ok' : 'pill pill-muted', text: a.at2030 ? t('diagrams.alibi') : t('diagrams.noAlibi') })]),
          el('td', {}, [el('span', { className: a.at2100 ? 'pill pill-ok' : 'pill pill-crimson', text: a.at2100 ? t('diagrams.alibi') : t('diagrams.noAlibi') })])
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.clocksTitle }),
    el('div', { className: 'diagram-table-wrap' }, [clocksTable]),
    el('h3', { className: 'diagram-title', style: 'margin-top:12px', text: labels.alibiTitle }),
    el('div', { className: 'diagram-table-wrap' }, [alibiTable])
  ]);
}
