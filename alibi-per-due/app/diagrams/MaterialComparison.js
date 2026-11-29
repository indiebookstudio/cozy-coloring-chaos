import { el } from '../i18n.js';

export function renderMaterialPhase1({ data, labels, t }) {
  const tTables = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colTable }),
        el('th', { text: labels.colDept }),
        el('th', { text: labels.colGuest }),
        el('th', { text: labels.colMaterials }),
        el('th', { text: labels.colTruth })
      ])
    ]),
    el('tbody', {},
      data.tables.map((row) =>
        el('tr', { className: row.hasUmber ? 'row-highlight' : '' }, [
          el('td', { text: row.table }),
          el('td', { text: labels.depts[row.table] }),
          el('td', { text: row.guest }),
          el('td', { text: labels.materials[row.table] }),
          el('td', {}, [el('span', { className: row.lied ? 'pill pill-crimson' : 'pill pill-ok', text: row.lied ? labels.truthLie : labels.truthOk })])
        ])
      )
    )
  ]);

  const tSub = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colSubstance }),
        el('th', { text: labels.colUv }),
        el('th', { text: labels.colWater }),
        el('th', { text: labels.colLens }),
        el('th', { text: labels.colResult })
      ])
    ]),
    el('tbody', {},
      data.substances.map((s) =>
        el('tr', { className: s.match ? 'row-highlight' : 'row-muted' }, [
          el('td', { text: labels.substanceNames[s.id] }),
          el('td', { text: s.uvOpaque ? t('diagrams.yes') : t('diagrams.no') }),
          el('td', { text: s.insolubleHotWater ? t('diagrams.yes') : t('diagrams.no') }),
          el('td', { text: s.flatFlakes ? t('diagrams.yes') : t('diagrams.no') }),
          el('td', {}, [el('span', { className: s.match ? 'pill pill-crimson' : 'pill pill-muted', text: s.match ? t('diagrams.compatible') : t('diagrams.excluded') })])
        ])
      )
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.tablesTitle }),
    el('div', { className: 'diagram-table-wrap' }, [tTables]),
    el('h3', { className: 'diagram-title', text: labels.substancesTitle }),
    el('div', { className: 'diagram-table-wrap' }, [tSub])
  ]);
}

export function renderMaterialPhase2({ data, labels }) {
  const timelineWrap = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(58px,1fr));gap:5px;margin-bottom:10px;' },
    data.years.map((y) => {
      let cls = 'strip-cell';
      if (y.final) cls += ' is-scene';
      else if (y.titaniumOk && y.varnishKOk && y.oddYear) cls += ' is-sound';
      const style = y.final
        ? 'background:#8F2424;color:#F2EDE3;font-weight:700;border-color:#8F2424;'
        : y.titaniumOk && y.varnishKOk && y.oddYear
          ? 'border:2px solid #171614;font-weight:700;text-decoration:line-through;'
          : 'color:#8A8276;text-decoration:line-through;background:#F1ECE2;';
      return el('div', { className: cls, style, text: String(y.year) });
    })
  );

  const years = [1944, 1945, 1946, 1947, 1948, 1949];
  const tPres = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.colGuestPres }),
        ...years.map((yr) => el('th', { text: String(yr) }))
      ])
    ]),
    el('tbody', {},
      data.presence.map((p) => {
        const is1947 = p.y1947;
        return el('tr', { className: is1947 ? 'row-highlight' : '' }, [
          el('td', { text: p.name }),
          ...years.map((yr) => {
            const ok = p[`y${yr}`];
            const isTargetCol = yr === 1947;
            return el('td', {
              style: isTargetCol ? 'border-left:2px solid #8F2424;border-right:2px solid #8F2424;font-weight:700;' : ''
            }, [
              el('span', { className: ok ? (isTargetCol ? 'pill pill-crimson' : 'pill pill-ok') : 'pill pill-muted', text: ok ? '✓' : '✕' })
            ]);
          })
        ]);
      })
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('h3', { className: 'diagram-title', text: labels.timelineTitle }),
    timelineWrap,
    el('p', { className: 'diagram-caption', style: 'margin-bottom:12px', text: labels.timelineLegend }),
    el('h3', { className: 'diagram-title', text: labels.presenceTitle }),
    el('div', { className: 'diagram-table-wrap' }, [tPres])
  ]);
}
