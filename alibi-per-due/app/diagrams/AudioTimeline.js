import { el } from '../i18n.js';

export function renderAudioTimeline({ data, labels, t }) {
  const table = el('table', { className: 'diagram-table' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { text: labels.secCol }),
        el('th', { text: labels.archCol }),
        el('th', { text: labels.clipCol }),
        el('th', { text: labels.residualCol })
      ])
    ]),
    el('tbody', {},
      data.rows.map((r) => {
        let rowCls = '';
        if (r.ignored) rowCls = 'row-muted';
        else if (r.residual) rowCls = 'row-highlight';
        else if (r.anchor) rowCls = 'row-ok';

        const archLabel = r.archiveSec ? `#${r.archiveSec} · ${r.archiveSound}` : '—';
        let residualNode = '—';
        if (r.ignored) residualNode = el('span', { className: 'pill pill-muted', text: labels.ignoredLabel });
        else if (r.residual) residualNode = el('span', { className: 'pill pill-crimson', text: r.residual });
        else if (r.anchor) residualNode = el('span', { className: 'pill pill-dark', text: labels.anchorLabel });

        return el('tr', { className: rowCls }, [
          el('td', { text: `${r.clipSec} s` }),
          el('td', { text: archLabel }),
          el('td', { text: r.clipSound }),
          el('td', {}, [residualNode])
        ]);
      })
    )
  ]);

  return el('div', { className: 'diagram-box' }, [
    el('div', { className: 'diagram-table-wrap' }, [table])
  ]);
}
