/**
 * Custom theme-aware visual diagram renderer for guided solutions.
 * Every question in the 100-question bank defines `solution.visual` using one
 * of these 11 clean, responsive diagram types:
 *   timeline | grid | bars | table | array | flow | tree | cycle | cards | clock | numberline
 */

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toneClass(tone) {
  const allowed = new Set(['accent', 'warm', 'success', 'danger', 'warning', 'muted', 'soft', 'dark', 'light']);
  return allowed.has(tone) ? `tone-${tone}` : 'tone-soft';
}

export function renderSolutionDiagram(visual) {
  if (!visual || !visual.type) return '';

  let bodyHtml = '';
  switch (visual.type) {
    case 'timeline':
      bodyHtml = renderTimeline(visual);
      break;
    case 'grid':
      bodyHtml = renderGrid(visual);
      break;
    case 'bars':
      bodyHtml = renderBars(visual);
      break;
    case 'table':
      bodyHtml = renderTable(visual);
      break;
    case 'array':
      bodyHtml = renderArray(visual);
      break;
    case 'flow':
      bodyHtml = renderFlow(visual);
      break;
    case 'tree':
      bodyHtml = renderTree(visual);
      break;
    case 'cycle':
      bodyHtml = renderCycle(visual);
      break;
    case 'cards':
      bodyHtml = renderCards(visual);
      break;
    case 'clock':
      bodyHtml = renderClock(visual);
      break;
    case 'numberline':
      bodyHtml = renderNumberline(visual);
      break;
    default:
      return '';
  }

  return `
    <figure class="sol-diagram" aria-label="${esc(visual.title || 'המחשה ויזואלית')}">
      ${
        visual.title
          ? `<div class="sol-diagram-head">
              <span class="sol-diagram-badge">המחשה ויזואלית</span>
              <h4 class="sol-diagram-title">${esc(visual.title)}</h4>
            </div>`
          : ''
      }
      <div class="sol-diagram-body">${bodyHtml}</div>
      ${visual.caption ? `<figcaption class="sol-diagram-caption">${esc(visual.caption)}</figcaption>` : ''}
    </figure>
  `;
}

/* 1. Timeline (burning ropes, bridge crossing, intervals, scheduling) */
function renderTimeline(v) {
  const max = Number(v.max) || 60;
  const unit = v.unit || '';
  const tracks = v.tracks || [];
  const tickCount = 4;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => Math.round((max * i) / tickCount));

  return `
    <div class="dg-timeline">
      ${tracks
        .map((t) => {
          const segs = (t.segments || [])
            .map((s) => {
              const leftPct = Math.max(0, Math.min(100, (s.start / max) * 100));
              const widthPct = Math.max(4, Math.min(100 - leftPct, ((s.end - s.start) / max) * 100));
              return `
                <div
                  class="dg-tl-seg ${toneClass(s.tone || 'accent')}"
                  style="right: ${leftPct}%; width: ${widthPct}%;"
                  title="${esc(s.text)} (${s.start}–${s.end} ${esc(unit)})"
                >
                  <span>${esc(s.text)}</span>
                </div>
              `;
            })
            .join('');
          return `
            <div class="dg-tl-row">
              <span class="dg-tl-label">${esc(t.label)}</span>
              <div class="dg-tl-track">${segs}</div>
            </div>
          `;
        })
        .join('')}
      <div class="dg-tl-axis">
        ${ticks.map((val) => `<span class="mono">${val}${unit ? ' ' + esc(unit) : ''}</span>`).join('')}
      </div>
    </div>
  `;
}

/* 2. Grid (chessboard, 5x5 horses, 100 lockers, DP table, islands) */
function renderGrid(v) {
  const cols = Number(v.cols) || 4;
  const cells = v.cells || [];
  const styleCls = v.cellStyle === 'wide' ? 'is-wide' : 'is-square';
  return `
    <div class="dg-grid ${styleCls}" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));" dir="${v.dir || 'ltr'}">
      ${cells
        .map(
          (c) => `
        <div class="dg-grid-cell ${toneClass(c.tone)}">
          <span class="dg-grid-main">${esc(c.text)}</span>
          ${c.sub ? `<span class="dg-grid-sub">${esc(c.sub)}</span>` : ''}
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

/* 3. Bars (2-eggs drop profile, Monty Hall probs, harmonic steps, comparisons) */
function renderBars(v) {
  const items = v.items || [];
  const maxVal = Number(v.max) || Math.max(...items.map((i) => Number(i.value) || 0), 1);
  return `
    <div class="dg-bars">
      ${items
        .map((item) => {
          const pct = Math.max(4, Math.min(100, (Number(item.value) / maxVal) * 100));
          const display = item.display ?? `${item.value}${v.unit ? ' ' + v.unit : ''}`;
          return `
            <div class="dg-bar-row">
              <div class="dg-bar-meta">
                <span class="dg-bar-label">${esc(item.label)}</span>
                <strong class="dg-bar-val mono">${esc(display)}</strong>
              </div>
              <div class="dg-bar-track">
                <div class="dg-bar-fill ${toneClass(item.tone || 'accent')}" style="width: ${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

/* 4. Table (pirates backward induction, binary encoding, sample spaces, DP) */
function renderTable(v) {
  const headers = v.headers || [];
  const rows = v.rows || [];
  return `
    <div class="dg-table-wrap">
      <table class="dg-table">
        ${
          headers.length
            ? `<thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>`
            : ''
        }
        <tbody>
          ${rows
            .map((r) => {
              const cells = Array.isArray(r) ? r : r.cells || [];
              const hl = !Array.isArray(r) && r.highlight ? 'is-highlight' : '';
              return `<tr class="${hl}">${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

/* 5. Array / Pointers / Sliding Window */
function renderArray(v) {
  const cells = v.cells || [];
  const pointers = v.pointers || [];
  const ptrMap = new Map();
  pointers.forEach((p) => {
    const arr = ptrMap.get(p.idx) || [];
    arr.push(p);
    ptrMap.set(p.idx, arr);
  });

  return `
    <div class="dg-array-wrap">
      <div class="dg-array" dir="ltr">
        ${cells
          .map((c, idx) => {
            const pList = ptrMap.get(idx) || [];
            const val = typeof c === 'object' ? c.val : c;
            const tone = typeof c === 'object' ? c.tone : 'soft';
            const indexLabel = typeof c === 'object' && c.idx !== undefined ? c.idx : idx;
            return `
              <div class="dg-arr-col">
                <span class="dg-arr-idx mono">${esc(indexLabel)}</span>
                <div class="dg-arr-box ${toneClass(tone)} mono">${esc(val)}</div>
                <div class="dg-arr-ptrs">
                  ${pList
                    .map(
                      (p) => `<span class="dg-ptr ${toneClass(p.tone || 'accent')}">↑ ${esc(p.label)}</span>`
                    )
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
      ${
        v.note
          ? `<div class="dg-flow-note">${esc(v.note)}</div>`
          : ''
      }
    </div>
  `;
}

/* 6. Flow / Reduction / Fermi Breakdown */
function renderFlow(v) {
  const nodes = v.nodes || [];
  const isCol = v.direction === 'col';
  const arrow = isCol ? '↓' : '←';
  return `
    <div class="dg-flow ${isCol ? 'is-col' : 'is-row'}">
      ${nodes
        .map(
          (n, idx) => `
        <div class="dg-flow-node ${toneClass(n.tone || 'soft')}">
          <strong class="dg-flow-title">${esc(n.title)}</strong>
          ${n.sub ? `<span class="dg-flow-sub">${esc(n.sub)}</span>` : ''}
        </div>
        ${idx < nodes.length - 1 ? `<span class="dg-flow-arrow" aria-hidden="true">${arrow}</span>` : ''}
      `
        )
        .join('')}
    </div>
    ${v.note ? `<div class="dg-flow-note">${esc(v.note)}</div>` : ''}
  `;
}

/* 7. Decision / Probability Tree */
function renderTree(v) {
  const root = v.root;
  if (!root) return '';
  const branches = root.branches || [];
  return `
    <div class="dg-tree">
      <div class="dg-tree-root ${toneClass(root.tone || 'accent')}">
        <strong>${esc(root.label)}</strong>
        ${root.sub ? `<span>${esc(root.sub)}</span>` : ''}
      </div>
      <div class="dg-tree-branches">
        ${branches
          .map(
            (b) => `
          <div class="dg-tree-branch">
            <span class="dg-tree-edge">${esc(b.edge)}</span>
            <div class="dg-tree-node ${toneClass(b.tone || 'soft')}">
              <strong>${esc(b.label)}</strong>
              ${b.sub ? `<span>${esc(b.sub)}</span>` : ''}
            </div>
            ${
              b.children && b.children.length
                ? `
              <div class="dg-tree-sub">
                ${b.children
                  .map(
                    (ch) => `
                  <div class="dg-tree-leaf ${toneClass(ch.tone || 'soft')}">
                    <span class="dg-leaf-edge">${esc(ch.edge)}:</span>
                    <strong>${esc(ch.label)}</strong>
                    ${ch.sub ? `<small>${esc(ch.sub)}</small>` : ''}
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
                : ''
            }
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

/* 8. Cycles / Loops (100 prisoners, linked list cycle, modular states) */
function renderCycle(v) {
  const loops = v.loops || [];
  return `
    <div class="dg-cycles">
      ${loops
        .map(
          (lp) => `
        <div class="dg-cycle-row ${toneClass(lp.tone || 'accent')}">
          ${lp.label ? `<span class="dg-cycle-label">${esc(lp.label)}</span>` : ''}
          <div class="dg-cycle-nodes" dir="ltr">
            ${(lp.nodes || [])
              .map(
                (n, i) => `
              <span class="dg-cycle-node mono">${esc(n)}</span>
              ${i < lp.nodes.length - 1 ? '<span class="dg-cycle-arr">→</span>' : ''}
            `
              )
              .join('')}
            ${lp.closed !== false ? '<span class="dg-cycle-arr">↩</span>' : ''}
          </div>
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

/* 9. Cards Strip (jars, switches, hats, doors, coins, pigeonholes) */
function renderCards(v) {
  const items = v.items || [];
  return `
    <div class="dg-cards">
      ${items
        .map(
          (item) => `
        <div class="dg-card ${toneClass(item.tone || 'soft')}">
          ${item.top ? `<span class="dg-card-top">${esc(item.top)}</span>` : ''}
          <strong class="dg-card-main">${esc(item.main)}</strong>
          ${item.bottom ? `<span class="dg-card-bottom">${esc(item.bottom)}</span>` : ''}
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

/* 10. Exact Geometric Analog Clock SVG */
function renderClock(v) {
  const hour = Number(v.hour) || 3;
  const minute = Number(v.minute) || 15;
  const minDeg = minute * 6;
  const hourDeg = ((hour % 12) + minute / 60) * 30;

  const toRad = (deg) => ((deg - 90) * Math.PI) / 180;
  const cx = 100;
  const cy = 100;

  const hx = cx + 44 * Math.cos(toRad(hourDeg));
  const hy = cy + 44 * Math.sin(toRad(hourDeg));
  const mx = cx + 66 * Math.cos(toRad(minDeg));
  const my = cy + 66 * Math.sin(toRad(minDeg));

  // Arc between minute and hour hand (smaller arc)
  const startA = Math.min(minDeg, hourDeg);
  const endA = Math.max(minDeg, hourDeg);
  const arcR = 32;
  const ax1 = cx + arcR * Math.cos(toRad(startA));
  const ay1 = cy + arcR * Math.sin(toRad(startA));
  const ax2 = cx + arcR * Math.cos(toRad(endA));
  const ay2 = cy + arcR * Math.sin(toRad(endA));
  const largeArc = endA - startA > 180 ? 1 : 0;

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = toRad(i * 30);
    const x1 = cx + 76 * Math.cos(a);
    const y1 = cy + 76 * Math.sin(a);
    const x2 = cx + 84 * Math.cos(a);
    const y2 = cy + 84 * Math.sin(a);
    const lx = cx + 64 * Math.cos(a);
    const ly = cy + 64 * Math.sin(a);
    const num = i === 0 ? 12 : i;
    return `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--border-strong)" stroke-width="${i % 3 === 0 ? 2.4 : 1.3}" />
      ${i % 3 === 0 ? `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-secondary)">${num}</text>` : ''}
    `;
  }).join('');

  return `
    <div class="dg-clock-wrap">
      <svg class="dg-clock-svg" viewBox="0 0 200 200" width="180" height="180" role="img" aria-label="שעון המציג ${hour}:${String(minute).padStart(2, '0')}">
        <circle cx="100" cy="100" r="88" fill="var(--bg-surface)" stroke="var(--border-strong)" stroke-width="2.5" />
        ${ticks}
        <path d="M ${cx} ${cy} L ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${arcR} ${arcR} 0 ${largeArc} 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)} Z" fill="var(--warm)" fill-opacity="0.28" />
        <line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="var(--accent)" stroke-width="3.2" stroke-linecap="round" />
        <line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="var(--warm)" stroke-width="4.2" stroke-linecap="round" />
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="var(--text-primary)" />
      </svg>
      <div class="dg-clock-meta">
        <span class="dg-clock-chip tone-accent">מחוג דקות: <strong class="mono">${minDeg}°</strong></span>
        <span class="dg-clock-chip tone-warm">מחוג שעות: <strong class="mono">${hourDeg}°</strong></span>
        ${v.highlightAngle ? `<span class="dg-clock-chip tone-success">פער זווית: <strong class="mono">${esc(v.highlightAngle)}</strong></span>` : ''}
      </div>
    </div>
  `;
}

/* 11. Number Line (ants on stick, intervals, binary search range) */
function renderNumberline(v) {
  const min = Number(v.min ?? 0);
  const max = Number(v.max ?? 100);
  const span = Math.max(1, max - min);
  const toPct = (val) => Math.max(0, Math.min(100, ((val - min) / span) * 100));

  const ranges = (v.ranges || [])
    .map((r) => {
      const left = toPct(r.from);
      const right = toPct(r.to);
      return `
        <div class="dg-nl-range ${toneClass(r.tone || 'accent')}" style="left: ${left}%; width: ${Math.max(2, right - left)}%;">
          ${r.label ? `<span>${esc(r.label)}</span>` : ''}
        </div>
      `;
    })
    .join('');

  const markers = (v.markers || [])
    .map((m) => {
      const left = toPct(m.pos);
      const dirSym = m.dir === 'right' ? ' →' : m.dir === 'left' ? '← ' : '';
      return `
        <div class="dg-nl-marker ${toneClass(m.tone || 'accent')}" style="left: ${left}%;">
          <span class="dg-nl-dot"></span>
          <span class="dg-nl-label">${esc(dirSym + m.label)}</span>
        </div>
      `;
    })
    .join('');

  const ticks = (v.ticks || [min, Math.round((min + max) / 2), max])
    .map((t) => `<span class="dg-nl-tick mono" style="left: ${toPct(t)}%;">${esc(t)}</span>`)
    .join('');

  return `
    <div class="dg-numberline" dir="ltr">
      <div class="dg-nl-bar">
        ${ranges}
        ${markers}
      </div>
      <div class="dg-nl-ticks">${ticks}</div>
    </div>
  `;
}
