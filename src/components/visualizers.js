import { icon } from './icons.js';

/**
 * Mounts an interactive visualizer inside a container element for key flagship puzzles.
 */
export function mountVisualizer(container, visualizerId) {
  if (!container) return;
  switch (visualizerId) {
    case 'two-eggs':
      mountTwoEggsVisualizer(container);
      break;
    case 'monty-hall':
      mountMontyHallVisualizer(container);
      break;
    case 'balance-scale':
      mountBalanceScaleVisualizer(container);
      break;
    case 'prisoners-cycles':
      mountPrisonersVisualizer(container);
      break;
    case 'burning-ropes':
      mountBurningRopesVisualizer(container);
      break;
    case 'bridge-torch':
      mountBridgeTorchVisualizer(container);
      break;
    case 'hundred-lockers':
      mountHundredLockersVisualizer(container);
      break;
    case 'poisoned-wine-binary':
      mountBinaryWineVisualizer(container);
      break;
    case 'deadlock-sim':
      mountDeadlockVisualizer(container);
      break;
    case 'tcp-handshake':
      mountTcpHandshakeVisualizer(container);
      break;
    default:
      container.innerHTML = '';
  }
}

/* ============================================================================
   1. Two Eggs & 100 Floors Interactive Explorer
   ============================================================================ */
function computeTwoEggPlan(strategy, customStep) {
  const jumps = [];
  if (strategy === 'binary') {
    jumps.push(50, 75, 88, 94, 97, 99, 100);
  } else if (strategy === 'fixed10') {
    for (let f = 10; f <= 100; f += 10) jumps.push(f);
  } else if (strategy === 'optimal') {
    let f = 0;
    let step = 14;
    while (f < 100 && step > 0) {
      f = Math.min(100, f + step);
      jumps.push(f);
      step -= 1;
    }
  } else {
    // custom decreasing starting from customStep
    let f = 0;
    let step = customStep;
    while (f < 100) {
      const nextStep = Math.max(1, step);
      f = Math.min(100, f + nextStep);
      jumps.push(f);
      if (step > 1) step -= 1;
    }
  }
  return jumps;
}

function simulateTwoEggs(jumps, criticalFloor) {
  let prevSafe = 0;
  let egg1Drops = [];
  let brokeAt = null;

  for (const floor of jumps) {
    egg1Drops.push(floor);
    if (floor > criticalFloor) {
      brokeAt = floor;
      break;
    }
    prevSafe = floor;
  }

  const egg2Drops = [];
  if (brokeAt !== null) {
    for (let f = prevSafe + 1; f < brokeAt; f++) {
      egg2Drops.push(f);
      if (f > criticalFloor) {
        break;
      }
    }
  }

  return {
    egg1Drops,
    egg2Drops,
    brokeAt,
    totalDrops: egg1Drops.length + egg2Drops.length,
  };
}

function computeWorstCase(jumps) {
  let worst = 0;
  let worstFloor = 0;
  for (let crit = 0; crit <= 100; crit++) {
    const res = simulateTwoEggs(jumps, crit);
    if (res.totalDrops > worst) {
      worst = res.totalDrops;
      worstFloor = crit;
    }
  }
  return { worst, worstFloor };
}

function mountTwoEggsVisualizer(container) {
  let strategy = 'optimal';
  let criticalFloor = 38;
  let customStep = 14;

  function render() {
    const jumps = computeTwoEggPlan(strategy, customStep);
    const sim = simulateTwoEggs(jumps, criticalFloor);
    const { worst, worstFloor } = computeWorstCase(jumps);

    const egg1Set = new Set(sim.egg1Drops);
    const egg2Set = new Set(sim.egg2Drops);
    const planSet = new Set(jumps);

    let cellsHtml = '';
    for (let f = 1; f <= 100; f++) {
      let cls = 'egg-cell';
      if (f === sim.brokeAt) cls += ' is-break';
      else if (egg1Set.has(f)) cls += ' is-egg1';
      else if (egg2Set.has(f)) cls += ' is-egg2';
      else if (planSet.has(f)) cls += ' is-planned';
      if (f === criticalFloor) cls += ' is-critical';

      cellsHtml += `<button type="button" class="${cls}" data-floor="${f}" title="קומה ${f}">${f}</button>`;
    }

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">מעבדת 2 ביצים ו-100 קומות</h4>
              <p class="viz-subtitle">השווה אסטרטגיות ולחץ על כל קומה כדי לבחור היכן נמצאת הקומה הקריטית הסודית</p>
            </div>
          </div>
        </div>

        <div class="viz-tabs" role="tablist" aria-label="בחירת אסטרטגיה">
          <button type="button" class="viz-tab ${strategy === 'binary' ? 'active' : ''}" data-strat="binary">חיפוש בינארי (50)</button>
          <button type="button" class="viz-tab ${strategy === 'fixed10' ? 'active' : ''}" data-strat="fixed10">קפיצות קבועות של 10</button>
          <button type="button" class="viz-tab ${strategy === 'optimal' ? 'active' : ''}" data-strat="optimal">אופטימלי (14→27→39…)</button>
          <button type="button" class="viz-tab ${strategy === 'custom' ? 'active' : ''}" data-strat="custom">התאמה אישית</button>
        </div>

        ${
          strategy === 'custom'
            ? `
          <div class="viz-slider-row">
            <label for="egg-step-slider">גודל קפיצה ראשונה (יורד ב-1 בכל שלב): <strong class="mono">${customStep}</strong></label>
            <input id="egg-step-slider" type="range" min="6" max="24" value="${customStep}" />
          </div>
        `
            : ''
        }

        <div class="viz-slider-row">
          <label for="egg-crit-slider">
            קומה קריטית סודית (הגבוהה ביותר שבה הביצה שורדת): <strong class="mono">${criticalFloor}</strong>
          </label>
          <input id="egg-crit-slider" type="range" min="0" max="100" value="${criticalFloor}" />
        </div>

        <div class="viz-stats-grid">
          <div class="viz-stat">
            <span class="viz-stat-label">הטלות בתרחיש הזה</span>
            <strong class="viz-stat-value mono">${sim.totalDrops}</strong>
            <span class="viz-stat-note">ביצה 1: ${sim.egg1Drops.length} · ביצה 2: ${sim.egg2Drops.length}</span>
          </div>
          <div class="viz-stat ${worst === 14 ? 'is-highlight' : ''}">
            <span class="viz-stat-label">המקרה הגרוע ביותר (0–100)</span>
            <strong class="viz-stat-value mono">${worst}</strong>
            <span class="viz-stat-note">קורה למשל בקומה ${worstFloor}</span>
          </div>
          <div class="viz-stat">
            <span class="viz-stat-label">רצף קפיצות מתוכנן</span>
            <strong class="viz-stat-small mono" dir="ltr">${jumps.slice(0, 8).join(', ')}${jumps.length > 8 ? '…' : ''}</strong>
          </div>
        </div>

        <div class="egg-grid" dir="ltr" aria-label="קומות 1 עד 100">
          ${cellsHtml}
        </div>

        <div class="viz-legend">
          <span class="legend-item"><i class="dot dot-egg1"></i> ביצה 1 שרדה</span>
          <span class="legend-item"><i class="dot dot-break"></i> ביצה 1 נשברה</span>
          <span class="legend-item"><i class="dot dot-egg2"></i> סריקה של ביצה 2</span>
          <span class="legend-item"><i class="dot dot-crit"></i> קומה קריטית (${criticalFloor})</span>
        </div>

        <div class="viz-actions">
          <button type="button" class="btn btn-subtle btn-sm" id="egg-jump-worst">
            הראה את המקרה הגרוע (קומה ${worstFloor})
          </button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-strat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        strategy = btn.dataset.strat;
        render();
      });
    });

    const stepSlider = container.querySelector('#egg-step-slider');
    if (stepSlider) {
      stepSlider.addEventListener('input', (e) => {
        customStep = Number(e.target.value);
        render();
      });
    }

    const critSlider = container.querySelector('#egg-crit-slider');
    if (critSlider) {
      critSlider.addEventListener('input', (e) => {
        criticalFloor = Number(e.target.value);
        render();
      });
    }

    container.querySelectorAll('.egg-cell').forEach((cell) => {
      cell.addEventListener('click', () => {
        criticalFloor = Number(cell.dataset.floor);
        render();
      });
    });

    const worstBtn = container.querySelector('#egg-jump-worst');
    if (worstBtn) {
      worstBtn.addEventListener('click', () => {
        criticalFloor = worstFloor;
        render();
      });
    }
  }

  render();
}

/* ============================================================================
   2. Monty Hall Interactive Simulator
   ============================================================================ */
function mountMontyHallVisualizer(container) {
  let state = newRound();
  let stats = { stayWins: 0, stayTotal: 0, switchWins: 0, switchTotal: 0 };

  function newRound() {
    return {
      prize: Math.floor(Math.random() * 3),
      picked: null,
      hostOpened: null,
      finalChoice: null,
      phase: 'pick', // 'pick' | 'decide' | 'done'
    };
  }

  function pickDoor(idx) {
    if (state.phase !== 'pick') return;
    state.picked = idx;
    const goatChoices = [0, 1, 2].filter((d) => d !== idx && d !== state.prize);
    state.hostOpened = goatChoices[Math.floor(Math.random() * goatChoices.length)];
    state.phase = 'decide';
    render();
  }

  function decide(shouldSwitch) {
    if (state.phase !== 'decide') return;
    const otherDoor = [0, 1, 2].find((d) => d !== state.picked && d !== state.hostOpened);
    state.finalChoice = shouldSwitch ? otherDoor : state.picked;
    const won = state.finalChoice === state.prize;
    if (shouldSwitch) {
      stats.switchTotal += 1;
      if (won) stats.switchWins += 1;
    } else {
      stats.stayTotal += 1;
      if (won) stats.stayWins += 1;
    }
    state.phase = 'done';
    render();
  }

  function runBatch(n) {
    for (let i = 0; i < n; i++) {
      const prize = Math.floor(Math.random() * 3);
      const pick = Math.floor(Math.random() * 3);
      // Stay wins iff pick === prize; Switch wins iff pick !== prize
      stats.stayTotal += 1;
      if (pick === prize) stats.stayWins += 1;
      stats.switchTotal += 1;
      if (pick !== prize) stats.switchWins += 1;
    }
    render();
  }

  function render() {
    const stayPct = stats.stayTotal ? ((stats.stayWins / stats.stayTotal) * 100).toFixed(1) : '0.0';
    const switchPct = stats.switchTotal ? ((stats.switchWins / stats.switchTotal) * 100).toFixed(1) : '0.0';
    const otherDoor =
      state.phase !== 'pick'
        ? [0, 1, 2].find((d) => d !== state.picked && d !== state.hostOpened)
        : null;

    let promptMsg = 'בחר דלת אחת להתחלה (דלת 1, 2 או 3):';
    if (state.phase === 'decide') {
      promptMsg = `בחרת בדלת ${state.picked + 1}. המנחה פתח את דלת ${state.hostOpened + 1} (עז!). האם להישאר עם דלת ${state.picked + 1} או להחליף לדלת ${otherDoor + 1}?`;
    } else if (state.phase === 'done') {
      const won = state.finalChoice === state.prize;
      promptMsg = won
        ? `זכית! הפרס אכן היה מאחורי דלת ${state.prize + 1}.`
        : `הפעם יצאה עז — הפרס היה מאחורי דלת ${state.prize + 1}.`;
    }

    const doorsHtml = [0, 1, 2]
      .map((d) => {
        const isOpen = d === state.hostOpened || state.phase === 'done';
        const isPicked = d === state.picked;
        const isFinal = d === state.finalChoice;
        const isPrize = d === state.prize;

        let cls = 'mh-door';
        if (isOpen) cls += ' is-open';
        if (isPicked && state.phase !== 'done') cls += ' is-picked';
        if (isFinal) cls += isPrize ? ' is-win' : ' is-lose';

        let inside = 'דלת סגורה';
        if (isOpen) {
          inside = isPrize ? '🏆 פרס!' : '🐐 עז';
        }

        return `
          <button type="button" class="${cls}" data-door="${d}" ${state.phase !== 'pick' ? 'disabled' : ''}>
            <span class="mh-door-num">דלת ${d + 1}</span>
            <span class="mh-door-state">${inside}</span>
            ${isPicked && state.phase === 'decide' ? '<span class="mh-tag">הבחירה שלך</span>' : ''}
          </button>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">סימולטור שלוש הדלתות</h4>
              <p class="viz-subtitle">שחק בעצמך או הרץ 1,000 סיבובים כדי לראות את ההסתברות מתכנסת ל-66.7% מול 33.3%</p>
            </div>
          </div>
        </div>

        <p class="viz-status-banner">${promptMsg}</p>

        <div class="mh-doors">${doorsHtml}</div>

        <div class="viz-actions">
          ${
            state.phase === 'decide'
              ? `
            <button type="button" class="btn btn-primary btn-sm" id="mh-switch">החלף לדלת ${otherDoor + 1}</button>
            <button type="button" class="btn btn-subtle btn-sm" id="mh-stay">הישאר עם דלת ${state.picked + 1}</button>
          `
              : ''
          }
          ${
            state.phase === 'done'
              ? `<button type="button" class="btn btn-primary btn-sm" id="mh-next">סיבוב חדש</button>`
              : ''
          }
          <button type="button" class="btn btn-subtle btn-sm" id="mh-sim-1000">הרץ 1,000 סיבובים אוטומטיים</button>
          ${
            stats.stayTotal + stats.switchTotal > 0
              ? `<button type="button" class="btn btn-ghost btn-sm" id="mh-reset">אפס נתונים</button>`
              : ''
          }
        </div>

        <div class="mh-bars">
          <div class="mh-bar-row">
            <div class="mh-bar-label">
              <span>אסטרטגיית <strong>החלפה</strong></span>
              <span class="mono">${switchPct}% (${stats.switchWins}/${stats.switchTotal})</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${switchPct}%"></div>
            </div>
          </div>
          <div class="mh-bar-row">
            <div class="mh-bar-label">
              <span>אסטרטגיית <strong>הישארות</strong></span>
              <span class="mono">${stayPct}% (${stats.stayWins}/${stats.stayTotal})</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill is-warm" style="width: ${stayPct}%"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-door]').forEach((btn) => {
      btn.addEventListener('click', () => pickDoor(Number(btn.dataset.door)));
    });
    const swBtn = container.querySelector('#mh-switch');
    if (swBtn) swBtn.addEventListener('click', () => decide(true));
    const stBtn = container.querySelector('#mh-stay');
    if (stBtn) stBtn.addEventListener('click', () => decide(false));
    const nextBtn = container.querySelector('#mh-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        state = newRound();
        render();
      });
    }
    const simBtn = container.querySelector('#mh-sim-1000');
    if (simBtn) simBtn.addEventListener('click', () => runBatch(1000));
    const resetBtn = container.querySelector('#mh-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stats = { stayWins: 0, stayTotal: 0, switchWins: 0, switchTotal: 0 };
        state = newRound();
        render();
      });
    }
  }

  render();
}

/* ============================================================================
   3. Balance Scale (8 Coins, 1 Heavy) Interactive Lab
   ============================================================================ */
function mountBalanceScaleVisualizer(container) {
  let secretHeavy = 1 + Math.floor(Math.random() * 8);
  let placement = {}; // coin -> 'right' | 'left' | 'off'
  for (let i = 1; i <= 8; i++) placement[i] = 'off';
  let history = [];
  let lastTilt = 'even'; // 'right' | 'left' | 'even'
  let guessResult = null;

  function resetGame() {
    secretHeavy = 1 + Math.floor(Math.random() * 8);
    for (let i = 1; i <= 8; i++) placement[i] = 'off';
    history = [];
    lastTilt = 'even';
    guessResult = null;
    render();
  }

  function cycleCoin(coin) {
    const order = ['off', 'right', 'left'];
    const next = order[(order.indexOf(placement[coin]) + 1) % order.length];
    placement[coin] = next;
    render();
  }

  function doWeigh() {
    const rightCoins = Object.keys(placement)
      .map(Number)
      .filter((c) => placement[c] === 'right');
    const leftCoins = Object.keys(placement)
      .map(Number)
      .filter((c) => placement[c] === 'left');

    if (rightCoins.length === 0 || leftCoins.length === 0) return;

    const rightWeight = rightCoins.reduce((acc, c) => acc + (c === secretHeavy ? 1.2 : 1), 0);
    const leftWeight = leftCoins.reduce((acc, c) => acc + (c === secretHeavy ? 1.2 : 1), 0);

    let outcomeText = 'מאוזן (שווה)';
    if (rightWeight > leftWeight) {
      lastTilt = 'right';
      outcomeText = 'כף ימין כבדה יותר';
    } else if (leftWeight > rightWeight) {
      lastTilt = 'left';
      outcomeText = 'כף שמאל כבדה יותר';
    } else {
      lastTilt = 'even';
    }

    history.push({
      step: history.length + 1,
      right: rightCoins,
      left: leftCoins,
      outcome: outcomeText,
    });
    render();
  }

  function render() {
    const rightCoins = Object.keys(placement).map(Number).filter((c) => placement[c] === 'right');
    const leftCoins = Object.keys(placement).map(Number).filter((c) => placement[c] === 'left');
    const offCoins = Object.keys(placement).map(Number).filter((c) => placement[c] === 'off');

    const renderCoinChips = (list, zone) =>
      list.length === 0
        ? `<span class="scale-empty">ריק</span>`
        : list
            .map(
              (c) =>
                `<button type="button" class="coin-chip zone-${zone}" data-coin="${c}" title="לחץ להעברה">${c}</button>`
            )
            .join('');

    const tiltClass =
      lastTilt === 'right' ? 'tilt-right' : lastTilt === 'left' ? 'tilt-left' : 'tilt-even';

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">מעבדת מאזני הכפות (8 מטבעות)</h4>
              <p class="viz-subtitle">לחץ על כל מטבע כדי להעביר אותו בין השולחן, כף ימין וכף שמאל — ונסה לאתר את המטבע הכבד ב-2 שקילות!</p>
            </div>
          </div>
          <span class="badge-pill mono">שקילות: ${history.length} / 2</span>
        </div>

        <div class="scale-stage">
          <div class="scale-beam ${tiltClass}">
            <div class="scale-pan">
              <span class="scale-pan-title">כף ימין (${rightCoins.length})</span>
              <div class="scale-pan-coins">${renderCoinChips(rightCoins, 'right')}</div>
            </div>
            <div class="scale-fulcrum" aria-hidden="true">▲</div>
            <div class="scale-pan">
              <span class="scale-pan-title">כף שמאל (${leftCoins.length})</span>
              <div class="scale-pan-coins">${renderCoinChips(leftCoins, 'left')}</div>
            </div>
          </div>

          <div class="scale-table">
            <span class="scale-pan-title">בצד (על השולחן):</span>
            <div class="scale-pan-coins">${renderCoinChips(offCoins, 'off')}</div>
          </div>
        </div>

        <div class="viz-actions">
          <button type="button" class="btn btn-primary btn-sm" id="scale-weigh" ${
            rightCoins.length === 0 || leftCoins.length === 0 ? 'disabled' : ''
          }>
            שקול עכשיו
          </button>
          <button type="button" class="btn btn-subtle btn-sm" id="scale-preset-33">
            הצב 3 מול 3
          </button>
          <button type="button" class="btn btn-subtle btn-sm" id="scale-clear">
            נקה כפות
          </button>
          <button type="button" class="btn btn-ghost btn-sm" id="scale-new">
            הגרל מטבע חדש
          </button>
        </div>

        ${
          history.length > 0
            ? `
          <div class="scale-history">
            ${history
              .map(
                (h) => `
              <div class="scale-history-row">
                <span class="mono">שקילה ${h.step}:</span>
                <span>ימין [${h.right.join(',')}] מול שמאל [${h.left.join(',')}]</span>
                <strong>${h.outcome}</strong>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }

        <div class="scale-guess">
          <span class="scale-guess-label">זיהית את המטבע הכבד? בחר מספר לבדיקה:</span>
          <div class="scale-guess-buttons">
            ${[1, 2, 3, 4, 5, 6, 7, 8]
              .map(
                (c) => `<button type="button" class="coin-guess-btn" data-guess="${c}">${c}</button>`
              )
              .join('')}
          </div>
          ${
            guessResult
              ? `<p class="viz-feedback ${guessResult.ok ? 'is-ok' : 'is-err'}">${guessResult.msg}</p>`
              : ''
          }
        </div>
      </div>
    `;

    container.querySelectorAll('[data-coin]').forEach((btn) => {
      btn.addEventListener('click', () => cycleCoin(Number(btn.dataset.coin)));
    });

    const weighBtn = container.querySelector('#scale-weigh');
    if (weighBtn) weighBtn.addEventListener('click', doWeigh);

    const presetBtn = container.querySelector('#scale-preset-33');
    if (presetBtn) {
      presetBtn.addEventListener('click', () => {
        placement = { 1: 'right', 2: 'right', 3: 'right', 4: 'left', 5: 'left', 6: 'left', 7: 'off', 8: 'off' };
        lastTilt = 'even';
        render();
      });
    }

    const clearBtn = container.querySelector('#scale-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        for (let i = 1; i <= 8; i++) placement[i] = 'off';
        lastTilt = 'even';
        render();
      });
    }

    const newBtn = container.querySelector('#scale-new');
    if (newBtn) newBtn.addEventListener('click', resetGame);

    container.querySelectorAll('[data-guess]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = Number(btn.dataset.guess);
        if (g === secretHeavy) {
          guessResult = {
            ok: true,
            msg:
              history.length <= 2
                ? `כל הכבוד! מטבע ${g} הוא הכבד — וזיהית אותו ב-${history.length} שקילות בלבד!`
                : `נכון, מטבע ${g} הוא הכבד (השתמשת ב-${history.length} שקילות — נסה לרדת ל-2!).`,
          };
        } else {
          guessResult = {
            ok: false,
            msg: `לא מטבע ${g} — נסה להסיק מתוצאות השקילה או להגרל מחדש.`,
          };
        }
        render();
      });
    });
  }

  render();
}

/* ============================================================================
   4. 100 Prisoners Cycle Decomposition Visualizer
   ============================================================================ */
function randomPermutation(n) {
  const arr = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function decomposeCycles(perm) {
  const visited = new Set();
  const cycles = [];
  for (let i = 1; i <= perm.length; i++) {
    if (visited.has(i)) continue;
    const cycle = [];
    let cur = i;
    while (!visited.has(cur)) {
      visited.add(cur);
      cycle.push(cur);
      cur = perm[cur - 1];
    }
    cycles.push(cycle);
  }
  cycles.sort((a, b) => b.length - a.length);
  return cycles;
}

function mountPrisonersVisualizer(container) {
  const MINI_N = 12;
  const MINI_LIMIT = 6;
  let perm = randomPermutation(MINI_N);
  let simStats = null;

  function run100Sim() {
    let wins = 0;
    const trials = 1000;
    for (let t = 0; t < trials; t++) {
      const p = randomPermutation(100);
      const cycles = decomposeCycles(p);
      if (cycles[0].length <= 50) wins += 1;
    }
    simStats = {
      trials,
      wins,
      pct: ((wins / trials) * 100).toFixed(1),
    };
    render();
  }

  function render() {
    const cycles = decomposeCycles(perm);
    const maxLen = cycles[0].length;
    const survived = maxLen <= MINI_LIMIT;

    const cyclesHtml = cycles
      .map((cyc, idx) => {
        const tooLong = cyc.length > MINI_LIMIT;
        const chain = [...cyc, cyc[0]].join(' → ');
        return `
          <div class="cycle-pill ${tooLong ? 'is-fail' : 'is-pass'}">
            <span class="cycle-meta">לולאה ${idx + 1} · אורך ${cyc.length}</span>
            <span class="cycle-chain mono" dir="ltr">${chain}</span>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">המחשת מחזורי קופסאות (דגם 12 אסירים + סימולטור ל-100)</h4>
              <p class="viz-subtitle">בדגם מוקטן של 12 קופסאות (מותר לפתוח עד 6): כולם ניצלים אם ורק אם אין אף לולאה ארוכה מ-6</p>
            </div>
          </div>
        </div>

        <div class="viz-status-banner ${survived ? 'is-ok' : 'is-err'}">
          ${
            survived
              ? `הצלחה מלאה! הלולאה הארוכה ביותר היא באורך ${maxLen} (≤ ${MINI_LIMIT}) — כל 12 האסירים מוצאים את המספר שלהם!`
              : `כישלון: קיימת לולאה באורך ${maxLen} (> ${MINI_LIMIT}) — כל האסירים שבלולאה הזו ייכשלו.`
          }
        </div>

        <div class="cycles-list">${cyclesHtml}</div>

        <div class="viz-actions">
          <button type="button" class="btn btn-primary btn-sm" id="pris-shuffle">ערבב 12 קופסאות מחדש</button>
          <button type="button" class="btn btn-subtle btn-sm" id="pris-sim-100">הרץ 1,000 ניסויים ל-100 אסירים</button>
        </div>

        ${
          simStats
            ? `
          <div class="viz-sim-summary">
            <span>תוצאת 1,000 ניסויים מלאים עם <strong>100 אסירים ו-50 פתיחות</strong>:</span>
            <strong class="mono">${simStats.wins} / ${simStats.trials} הצלחות (${simStats.pct}%)</strong>
            <span class="muted">(הערך התיאורטי המדויק: 31.18% — לעומת 0% בבחירה אקראית!)</span>
          </div>
        `
            : ''
        }
      </div>
    `;

    const shufBtn = container.querySelector('#pris-shuffle');
    if (shufBtn) {
      shufBtn.addEventListener('click', () => {
        perm = randomPermutation(MINI_N);
        render();
      });
    }
    const simBtn = container.querySelector('#pris-sim-100');
    if (simBtn) simBtn.addEventListener('click', run100Sim);
  }

  render();
}


/* ============================================================================
   5. Burning Ropes Interactive Lab (Measure 45 Minutes)
   ============================================================================ */
function mountBurningRopesVisualizer(container) {
  let state = freshState();

  function freshState() {
    return {
      time: 0,
      ropes: [
        { name: 'חבל א׳', rem: 60, leftLit: false, rightLit: false },
        { name: 'חבל ב׳', rem: 60, leftLit: false, rightLit: false },
      ],
      log: [],
    };
  }

  function rate(r) {
    if (r.rem <= 0) return 0;
    return (r.leftLit ? 1 : 0) + (r.rightLit ? 1 : 0);
  }

  function stepToNextEvent() {
    const times = state.ropes
      .map((r) => {
        const v = rate(r);
        return v > 0 ? r.rem / v : Infinity;
      })
      .filter((t) => t > 0 && Number.isFinite(t));

    if (times.length === 0) return;
    const dt = Math.min(...times);
    state.time = Math.round((state.time + dt) * 10) / 10;
    state.ropes.forEach((r) => {
      const v = rate(r);
      if (v > 0) {
        r.rem = Math.max(0, Math.round((r.rem - v * dt) * 10) / 10);
        if (r.rem === 0) {
          r.leftLit = false;
          r.rightLit = false;
          state.log.push(`דקה ${state.time}: ${r.name} נשרף לגמרי!`);
        }
      }
    });
    render();
  }

  function render() {
    const anyBurning = state.ropes.some((r) => rate(r) > 0);
    const hit45 = Math.abs(state.time - 45) < 0.01 && state.ropes.every((r) => r.rem === 0);

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">מעבדת שני החבלים (מדוד 45 דקות)</h4>
              <p class="viz-subtitle">הדלק קצוות בכל חבל וקדם את הזמן לאירוע הבא כדי למדוד בדיוק 45 דקות</p>
            </div>
          </div>
          <span class="badge-pill mono ${hit45 ? 'is-accent' : ''}">שעון: ${state.time} דק׳</span>
        </div>

        ${
          hit45
            ? `<div class="viz-status-banner is-ok">מדויק! מדדת בדיוק 45 דקות בעזרת שני חבלים בלבד!</div>`
            : ''
        }

        <div class="ropes-stage">
          ${state.ropes
            .map((r, idx) => {
              const pct = Math.round((r.rem / 60) * 100);
              const burned = r.rem === 0;
              return `
                <div class="rope-row">
                  <div class="rope-meta">
                    <strong>${r.name}</strong>
                    <span class="mono muted">${burned ? 'נשרף לגמרי' : `נותר זמן בעירה: ${r.rem} דק׳ (קצב ×${rate(r)})`}</span>
                  </div>
                  <div class="rope-controls">
                    <button type="button" class="btn btn-subtle btn-sm" data-light="${idx}-right" ${burned || r.rightLit ? 'disabled' : ''}>
                      ${r.rightLit ? '🔥 דולק מימין' : 'הדלק קצה ימין'}
                    </button>
                    <div class="rope-bar-wrap">
                      <div class="rope-bar ${rate(r) > 0 ? 'is-burning' : ''}" style="width: ${pct}%"></div>
                    </div>
                    <button type="button" class="btn btn-subtle btn-sm" data-light="${idx}-left" ${burned || r.leftLit ? 'disabled' : ''}>
                      ${r.leftLit ? '🔥 דולק משמאל' : 'הדלק קצה שמאל'}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="viz-actions">
          <button type="button" class="btn btn-primary btn-sm" id="rope-step" ${!anyBurning ? 'disabled' : ''}>
            קדם עד שחבל נגמר
          </button>
          <button type="button" class="btn btn-subtle btn-sm" id="rope-reset">אפס חבלים</button>
        </div>

        ${
          state.log.length
            ? `<div class="scale-history">${state.log
                .map((l) => `<div class="scale-history-row"><span>${l}</span></div>`)
                .join('')}</div>`
            : ''
        }
      </div>
    `;

    container.querySelectorAll('[data-light]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [idxStr, side] = btn.dataset.light.split('-');
        const r = state.ropes[Number(idxStr)];
        if (side === 'right') r.rightLit = true;
        else r.leftLit = true;
        render();
      });
    });

    const stepBtn = container.querySelector('#rope-step');
    if (stepBtn) stepBtn.addEventListener('click', stepToNextEvent);

    const resetBtn = container.querySelector('#rope-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = freshState();
        render();
      });
    }
  }

  render();
}

/* ============================================================================
   6. Bridge & Torch Interactive Lab (1, 2, 5, 10 in 17 Minutes)
   ============================================================================ */
function mountBridgeTorchVisualizer(container) {
  const PEOPLE = [1, 2, 5, 10];
  let state = freshBridge();

  function freshBridge() {
    return {
      sides: { 1: 'start', 2: 'start', 5: 'start', 10: 'start' },
      torch: 'start', // 'start' | 'end'
      selected: [],
      elapsed: 0,
      log: [],
    };
  }

  function togglePerson(p) {
    if (state.sides[p] !== state.torch) return;
    if (state.selected.includes(p)) {
      state.selected = state.selected.filter((x) => x !== p);
    } else if (state.selected.length < 2) {
      state.selected = [...state.selected, p];
    }
    render();
  }

  function crossBridge() {
    if (state.selected.length === 0) return;
    const cost = Math.max(...state.selected);
    const dest = state.torch === 'start' ? 'end' : 'start';
    state.selected.forEach((p) => {
      state.sides[p] = dest;
    });
    state.elapsed += cost;
    state.log.push(
      `${state.selected.join(' ו-')} חצו ${dest === 'end' ? 'לצד היעד' : 'חזרה עם הפנס'} (+${cost} דק׳ → סה״כ ${state.elapsed})`
    );
    state.torch = dest;
    state.selected = [];
    render();
  }

  function render() {
    const startList = PEOPLE.filter((p) => state.sides[p] === 'start');
    const endList = PEOPLE.filter((p) => state.sides[p] === 'end');
    const done = endList.length === 4;

    const renderGroup = (list, side) =>
      list.length === 0
        ? '<span class="scale-empty">אף אחד</span>'
        : list
            .map((p) => {
              const sel = state.selected.includes(p);
              const disabled = state.torch !== side;
              return `
                <button type="button" class="coin-chip ${sel ? 'zone-right' : ''}" data-person="${p}" ${disabled ? 'disabled' : ''}>
                  ${p}
                </button>
              `;
            })
            .join('');

    let banner = 'בחר 1–2 אנשים מהגדה שבה נמצא הפנס ולחץ "חצה את הגשר". נסה להגיע ל-17 דקות!';
    let bannerCls = '';
    if (done) {
      if (state.elapsed === 17) {
        banner = 'שיא מושלם! העברת את כולם ב-17 דקות בדיוק!';
        bannerCls = 'is-ok';
      } else {
        banner = `העברת את כולם ב-${state.elapsed} דקות — אפשר להגיע ל-17 דקות אם מצמידים את 5 ו-10!`;
        bannerCls = 'is-err';
      }
    }

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">סימולטור הגשר והפנס (1, 2, 5, 10)</h4>
              <p class="viz-subtitle">הצמד אנשים בחוכמה כדי להגיע לזמן האופטימלי של 17 דקות</p>
            </div>
          </div>
          <span class="badge-pill mono">זמן: ${state.elapsed} דק׳</span>
        </div>

        <p class="viz-status-banner ${bannerCls}">${banner}</p>

        <div class="scale-beam">
          <div class="scale-pan">
            <span class="scale-pan-title">גדת התחלה ${state.torch === 'start' ? '🔦 (הפנס כאן)' : ''}</span>
            <div class="scale-pan-coins">${renderGroup(startList, 'start')}</div>
          </div>
          <div class="scale-fulcrum" aria-hidden="true">⇄</div>
          <div class="scale-pan">
            <span class="scale-pan-title">גדת היעד ${state.torch === 'end' ? '🔦 (הפנס כאן)' : ''}</span>
            <div class="scale-pan-coins">${renderGroup(endList, 'end')}</div>
          </div>
        </div>

        <div class="viz-actions">
          <button type="button" class="btn btn-primary btn-sm" id="bridge-cross" ${state.selected.length === 0 ? 'disabled' : ''}>
            חצה את הגשר (${state.selected.length ? `+${Math.max(...state.selected)} דק׳` : 'בחר 1–2'})
          </button>
          <button type="button" class="btn btn-subtle btn-sm" id="bridge-reset">התחל מחדש</button>
        </div>

        ${
          state.log.length
            ? `<div class="scale-history">${state.log
                .map((l, i) => `<div class="scale-history-row"><span class="mono">${i + 1}.</span><span>${l}</span></div>`)
                .join('')}</div>`
            : ''
        }
      </div>
    `;

    container.querySelectorAll('[data-person]').forEach((btn) => {
      btn.addEventListener('click', () => togglePerson(Number(btn.dataset.person)));
    });
    const crossBtn = container.querySelector('#bridge-cross');
    if (crossBtn) crossBtn.addEventListener('click', crossBridge);
    const resetBtn = container.querySelector('#bridge-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = freshBridge();
        render();
      });
    }
  }

  render();
}

/* ============================================================================
   7. 100 Lockers Interactive Grid Simulator
   ============================================================================ */
function mountHundredLockersVisualizer(container) {
  let upToStudent = 100;

  function computeLockers(k) {
    const open = new Array(101).fill(false);
    for (let s = 1; s <= k; s++) {
      for (let l = s; l <= 100; l += s) {
        open[l] = !open[l];
      }
    }
    return open;
  }

  function render() {
    const open = computeLockers(upToStudent);
    let openCount = 0;
    let cells = '';
    for (let i = 1; i <= 100; i++) {
      if (open[i]) openCount += 1;
      const isSq = Number.isInteger(Math.sqrt(i));
      cells += `<div class="egg-cell ${open[i] ? 'is-egg1' : ''} ${upToStudent === 100 && isSq ? 'is-critical' : ''}" title="לוקר ${i}: ${open[i] ? 'פתוח' : 'סגור'}">${i}</div>`;
    }

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">סימולטור 100 הלוקרים</h4>
              <p class="viz-subtitle">הזז את הסליידר כדי לראות איך מצב 100 הלוקרים משתנה אחרי כל תלמיד — ואיך בסוף נשארים בדיוק 10 הריבועים השלמים</p>
            </div>
          </div>
          <span class="badge-pill is-accent mono">${openCount} פתוחים</span>
        </div>

        <div class="viz-slider-row">
          <label for="locker-slider">לאחר מעבר תלמידים <strong class="mono">1 עד ${upToStudent}</strong>:</label>
          <input id="locker-slider" type="range" min="0" max="100" value="${upToStudent}" />
        </div>

        <div class="egg-grid" dir="ltr" aria-label="לוקרים 1 עד 100">${cells}</div>

        <div class="viz-actions">
          <button type="button" class="btn btn-subtle btn-sm" id="locker-step-1">תלמיד 1</button>
          <button type="button" class="btn btn-subtle btn-sm" id="locker-step-10">אחרי 10 תלמידים</button>
          <button type="button" class="btn btn-primary btn-sm" id="locker-step-100">סוף המעבר (100 תלמידים)</button>
        </div>
      </div>
    `;

    const sl = container.querySelector('#locker-slider');
    if (sl) {
      sl.addEventListener('input', (e) => {
        upToStudent = Number(e.target.value);
        render();
      });
    }
    container.querySelector('#locker-step-1')?.addEventListener('click', () => {
      upToStudent = 1;
      render();
    });
    container.querySelector('#locker-step-10')?.addEventListener('click', () => {
      upToStudent = 10;
      render();
    });
    container.querySelector('#locker-step-100')?.addEventListener('click', () => {
      upToStudent = 100;
      render();
    });
  }

  render();
}

/* ============================================================================
   8. 1,000 Wine Bottles — 10-Bit Binary Decoder Lab
   ============================================================================ */
function mountBinaryWineVisualizer(container) {
  let bottle = 683;

  function render() {
    const bits = [];
    for (let b = 9; b >= 0; b--) {
      const weight = 1 << b;
      const active = (bottle & weight) !== 0;
      bits.push({ idx: b + 1, weight, active });
    }

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">מעבדת הקידוד הבינארי (10 מקלונים ← 1,000 בקבוקים)</h4>
              <p class="viz-subtitle">בחר מספר בקבוק מורעל או לחץ על המקלונים כדי לראות איך צירוף של 10 ביטים מפענח מיד כל בקבוק</p>
            </div>
          </div>
          <span class="badge-pill is-warm mono">בקבוק #${bottle}</span>
        </div>

        <div class="viz-slider-row">
          <label for="wine-slider">בקבוק מורעל (0–1000): <strong class="mono">${bottle}</strong></label>
          <input id="wine-slider" type="range" min="0" max="1000" value="${bottle}" />
        </div>

        <div class="binary-strips" dir="ltr">
          ${bits
            .map(
              (bit) => `
            <button type="button" class="bit-strip ${bit.active ? 'is-on' : ''}" data-weight="${bit.weight}">
              <span class="bit-val mono">${bit.active ? '1' : '0'}</span>
              <span class="bit-weight mono">${bit.weight}</span>
              <span class="bit-idx">מקלון ${bit.idx}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="viz-sim-summary">
          <span>פענוח המקלונים החיוביים:</span>
          <strong class="mono" dir="ltr">${
            bits.filter((b) => b.active).map((b) => b.weight).join(' + ') || '0'
          } = ${bottle}</strong>
        </div>

        <div class="viz-actions">
          <button type="button" class="btn btn-subtle btn-sm" id="wine-rand">הגרל בקבוק אקראי</button>
        </div>
      </div>
    `;

    container.querySelector('#wine-slider')?.addEventListener('input', (e) => {
      bottle = Number(e.target.value);
      render();
    });

    container.querySelectorAll('[data-weight]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = Number(btn.dataset.weight);
        const next = bottle ^ w;
        if (next <= 1000) {
          bottle = next;
          render();
        }
      });
    });

    container.querySelector('#wine-rand')?.addEventListener('click', () => {
      bottle = 1 + Math.floor(Math.random() * 1000);
      render();
    });
  }

  render();
}


/* ============================================================================
   9. Deadlock & Lock Ordering Interactive Simulator
   ============================================================================ */
function mountDeadlockVisualizer(container) {
  let lockOrdering = false;
  let state = freshDeadlock();

  function freshDeadlock() {
    return {
      locks: { A: null, B: null },
      t1: { step: 0, waitingFor: null, done: false },
      t2: { step: 0, waitingFor: null, done: false },
      log: [],
    };
  }

  function orderFor(tid) {
    if (lockOrdering) return ['A', 'B'];
    return tid === 'T1' ? ['A', 'B'] : ['B', 'A'];
  }

  function advance(tid) {
    const t = tid === 'T1' ? state.t1 : state.t2;
    if (t.done) return;
    const [first, second] = orderFor(tid);

    if (t.step === 0) {
      if (state.locks[first] === null) {
        state.locks[first] = tid;
        t.step = 1;
        t.waitingFor = null;
        state.log.push(`${tid} תפס את מנעול ${first}`);
      } else {
        t.waitingFor = first;
        state.log.push(`${tid} נחסם וממתין למנעול ${first} (מוחזק בידי ${state.locks[first]})`);
      }
    } else if (t.step === 1) {
      if (state.locks[second] === null) {
        state.locks[second] = tid;
        t.step = 2;
        t.waitingFor = null;
        state.log.push(`${tid} תפס גם את מנעול ${second} ונכנס לקטע הקריטי!`);
      } else {
        t.waitingFor = second;
        state.log.push(`${tid} ממתין למנעול ${second} (מוחזק בידי ${state.locks[second]})`);
      }
    } else if (t.step === 2) {
      state.locks[second] = null;
      state.locks[first] = null;
      t.step = 3;
      t.done = true;
      t.waitingFor = null;
      state.log.push(`${tid} סיים ושחרר את שני המנעולים (${first}, ${second}) ✓`);
    }
    render();
  }

  function render() {
    const isDeadlock =
      state.t1.waitingFor &&
      state.t2.waitingFor &&
      state.locks[state.t1.waitingFor] === 'T2' &&
      state.locks[state.t2.waitingFor] === 'T1';
    const bothDone = state.t1.done && state.t2.done;

    const describeThread = (tid, t) => {
      const [f, s] = orderFor(tid);
      if (t.done) return 'הסתיים בהצלחה ✓';
      if (t.waitingFor) return `חסום — ממתין למנעול ${t.waitingFor}`;
      if (t.step === 0) return `השלב הבא: נעל את ${f}`;
      if (t.step === 1) return `מחזיק ב-${f} ← הבא: נעל את ${s}`;
      return `מחזיק ב-${f} ו-${s} ← שחרר וסיים`;
    };

    let banner = lockOrdering
      ? 'מצב Lock Ordering פעיל: שני התהליכונים נועלים תמיד A ואז B — נסה לגרום לקיפאון ותראה שאי אפשר!'
      : 'מצב לא מסודר: T1 נועל A→B, ואילו T2 נועל B→A. הרץ צעד אחד ב-T1 ואז צעד אחד ב-T2 כדי לייצר Deadlock!';
    let bannerCls = '';
    if (isDeadlock) {
      banner = 'DEADLOCK! T1 מחזיק ב-A ומחכה ל-B, ו-T2 מחזיק ב-B ומחכה ל-A — מעגל המתנה אינסופי!';
      bannerCls = 'is-err';
    } else if (bothDone) {
      banner = 'שני התהליכונים סיימו את עבודתם בבטחה ללא Deadlock!';
      bannerCls = 'is-ok';
    }

    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">סימולטור Deadlock ו-Lock Ordering</h4>
              <p class="viz-subtitle">שלוט בתזמון של שני תהליכונים כדי לראות מתי נוצר מעגל נעילות ואיך סדר קבוע מונע אותו</p>
            </div>
          </div>
        </div>

        <div class="viz-tabs">
          <button type="button" class="viz-tab ${!lockOrdering ? 'active' : ''}" id="dl-mode-unsafe">ללא סדר קבוע (T1: A→B, T2: B→A)</button>
          <button type="button" class="viz-tab ${lockOrdering ? 'active' : ''}" id="dl-mode-safe">עם Lock Ordering (שניהם: A→B)</button>
        </div>

        <p class="viz-status-banner ${bannerCls}">${banner}</p>

        <div class="viz-stats-grid">
          <div class="viz-stat ${state.t1.waitingFor ? '' : state.t1.done ? 'is-highlight' : ''}">
            <span class="viz-stat-label">Thread 1 (${orderFor('T1').join(' → ')})</span>
            <strong class="viz-stat-small">${describeThread('T1', state.t1)}</strong>
          </div>
          <div class="viz-stat ${state.t2.waitingFor ? '' : state.t2.done ? 'is-highlight' : ''}">
            <span class="viz-stat-label">Thread 2 (${orderFor('T2').join(' → ')})</span>
            <strong class="viz-stat-small">${describeThread('T2', state.t2)}</strong>
          </div>
          <div class="viz-stat">
            <span class="viz-stat-label">מצב המנעולים</span>
            <strong class="viz-stat-small mono">A: ${state.locks.A || 'פנוי'} · B: ${state.locks.B || 'פנוי'}</strong>
          </div>
        </div>

        <div class="viz-actions">
          <button type="button" class="btn btn-primary btn-sm" id="dl-step-t1" ${state.t1.done || isDeadlock ? 'disabled' : ''}>
            הרץ צעד ב-T1
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="dl-step-t2" ${state.t2.done || isDeadlock ? 'disabled' : ''}>
            הרץ צעד ב-T2
          </button>
          <button type="button" class="btn btn-subtle btn-sm" id="dl-reset">אפס סימולציה</button>
        </div>

        ${
          state.log.length
            ? `<div class="scale-history">${state.log
                .slice(-5)
                .map((l) => `<div class="scale-history-row"><span>${l}</span></div>`)
                .join('')}</div>`
            : ''
        }
      </div>
    `;

    container.querySelector('#dl-mode-unsafe')?.addEventListener('click', () => {
      lockOrdering = false;
      state = freshDeadlock();
      render();
    });
    container.querySelector('#dl-mode-safe')?.addEventListener('click', () => {
      lockOrdering = true;
      state = freshDeadlock();
      render();
    });
    container.querySelector('#dl-step-t1')?.addEventListener('click', () => advance('T1'));
    container.querySelector('#dl-step-t2')?.addEventListener('click', () => advance('T2'));
    container.querySelector('#dl-reset')?.addEventListener('click', () => {
      state = freshDeadlock();
      render();
    });
  }

  render();
}

/* ============================================================================
   10. URL Lifecycle (DNS -> TCP 3-Way Handshake -> TLS -> HTTP) Stepper
   ============================================================================ */
function mountTcpHandshakeVisualizer(container) {
  const STAGES = [
    {
      name: '1. DNS Resolution',
      dir: 'דפדפן ⇄ שרת DNS',
      layer: 'UDP / Port 53',
      rtt: '+15 ms',
      detail:
        'הדפדפן בודק מטמון מקומי, ואז שואל Resolver מהי כתובת ה-IP של הדומיין (למשל 93.184.216.34).',
    },
    {
      name: '2. TCP SYN',
      dir: 'דפדפן ⟶ שרת',
      layer: 'TCP (L4) · 3-Way Handshake (1/3)',
      rtt: '+10 ms',
      detail: 'הדפדפן שולח בקשת פתיחת חיבור עם מספר רצף ראשוני (SEQ = x) לפורט 443.',
    },
    {
      name: '3. TCP SYN-ACK',
      dir: 'שרת ⟶ דפדפן',
      layer: 'TCP (L4) · 3-Way Handshake (2/3)',
      rtt: '+10 ms',
      detail: 'השרת מאשר את קבלת ה-SYN (ACK = x+1) ושולח מספר רצף משלו (SEQ = y).',
    },
    {
      name: '4. TCP ACK',
      dir: 'דפדפן ⟶ שרת',
      layer: 'TCP (L4) · חיבור מבוסס!',
      rtt: '+0 ms (נשלח עם TLS)',
      detail: 'הדפדפן מאשר (ACK = y+1) — כעת קיים ערוץ TCP דו-כיווני ואמין.',
    },
    {
      name: '5. TLS 1.3 Handshake',
      dir: 'דפדפן ⇄ שרת',
      layer: 'HTTPS / קריפטוגרפיה',
      rtt: '+20 ms (1 RTT)',
      detail:
        'אימות תעודת השרת (CA) והחלפת מפתחות (ECDHE) ליצירת מפתח סימטרי זמני (AES) מהיר להצפנת כל התעבורה.',
    },
    {
      name: '6. HTTP GET & 200 OK',
      dir: 'דפדפן ⇄ שרת',
      layer: 'HTTP/2 או HTTP/3 (L7)',
      rtt: '+25 ms',
      detail:
        'הבקשה נשלחת מוצפנת, השרת מחזיר HTML/CSS/JS, והדפדפן בונה DOM + CSSOM ומצייר את העמוד על המסך!',
    },
  ];

  let idx = 0;

  function render() {
    const cur = STAGES[idx];
    container.innerHTML = `
      <div class="viz-card">
        <div class="viz-header">
          <div class="viz-title-wrap">
            ${icon('lab', 'icon icon-sm')}
            <div>
              <h4 class="viz-title">מסע בקשת HTTPS מהקלדת URL ועד טעינת העמוד</h4>
              <p class="viz-subtitle">עבור צעד-אחר-צעד על שכבות הרשת שכל מראיין מצפה לשמוע בסדר הנכון</p>
            </div>
          </div>
          <span class="badge-pill is-accent mono">${idx + 1} / ${STAGES.length}</span>
        </div>

        <div class="viz-tabs">
          ${STAGES.map(
            (s, i) => `
            <button type="button" class="viz-tab ${i === idx ? 'active' : ''}" data-tcp-step="${i}">
              ${i + 1}. ${s.name.split('. ')[1]}
            </button>
          `
          ).join('')}
        </div>

        <div class="viz-stats-grid">
          <div class="viz-stat is-highlight">
            <span class="viz-stat-label">כיוון חבילות</span>
            <strong class="viz-stat-small">${cur.dir}</strong>
          </div>
          <div class="viz-stat">
            <span class="viz-stat-label">שכבה / פרוטוקול</span>
            <strong class="viz-stat-small mono" dir="ltr">${cur.layer}</strong>
          </div>
          <div class="viz-stat">
            <span class="viz-stat-label">עלות השהיה טיפוסית</span>
            <strong class="viz-stat-small mono" dir="ltr">${cur.rtt}</strong>
          </div>
        </div>

        <p class="viz-status-banner">${cur.detail}</p>

        <div class="viz-actions">
          <button type="button" class="btn btn-subtle btn-sm" id="tcp-prev" ${idx === 0 ? 'disabled' : ''}>שלב קודם</button>
          <button type="button" class="btn btn-primary btn-sm" id="tcp-next" ${idx === STAGES.length - 1 ? 'disabled' : ''}>שלב הבא</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-tcp-step]').forEach((b) => {
      b.addEventListener('click', () => {
        idx = Number(b.dataset.tcpStep);
        render();
      });
    });
    container.querySelector('#tcp-prev')?.addEventListener('click', () => {
      idx = Math.max(0, idx - 1);
      render();
    });
    container.querySelector('#tcp-next')?.addEventListener('click', () => {
      idx = Math.min(STAGES.length - 1, idx + 1);
      render();
    });
  }

  render();
}
