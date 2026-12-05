import { getCategoryLabel, getLevelById } from '../data/levels.js';
import { getPrincipleById } from '../data/principles.js';
import { QUESTIONS, getNextQuestionInOrder } from '../data/questions.js';
import { icon } from '../components/icons.js';
import { renderSolutionDiagram } from '../components/diagrams.js';
import { mountVisualizer } from '../components/visualizers.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSeconds(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function renderQuestionView(
  container,
  question,
  { store, onBack, onOpenQuestion, onOpenPrinciple, onToast }
) {
  let timerVisible = false;
  let timerRunning = false;
  let timerSeconds = 0;
  let timerHandle = null;

  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
    timerRunning = false;
  }

  // Mark as in_progress lightly when opening if untouched
  const initialProg = store.getQuestionProgress(question.id);
  if (initialProg.status === 'none') {
    store.updateQuestionProgress(question.id, { status: 'in_progress' });
  }

  const level = getLevelById(question.level);
  const nextQ = getNextQuestionInOrder(question.id);

  function buildHintsHtml(prog) {
    const count = prog.revealedHints || 0;
    const revealed = question.hints
      .slice(0, count)
      .map(
        (h, idx) => `
        <div class="hint-item">
          <span class="hint-label">רמז ${idx + 1} מתוך ${question.hints.length}</span>
          <p class="hint-text">${escapeHtml(h)}</p>
        </div>
      `
      )
      .join('');

    const hasMore = count < question.hints.length;
    return `
      ${count > 0 ? `<div class="hints-list">${revealed}</div>` : ''}
      ${
        hasMore
          ? `
        <button type="button" class="btn btn-subtle btn-sm" id="reveal-next-hint">
          ${icon('lightbulb', 'icon icon-sm')}
          <span>${count === 0 ? `חשוף רמז ראשון (1 מתוך ${question.hints.length})` : `חשוף רמז ${count + 1} מתוך ${question.hints.length}`}</span>
        </button>
      `
          : `<span class="muted" style="font-size: 0.86rem;">חשפת את כל ${question.hints.length} הרמזים לשאלה זו.</span>`
      }
    `;
  }

  function buildCheckpointsHtml(prog) {
    const answers = prog.checkpointAnswers || {};
    return question.checkpoints
      .map((cp, cpIdx) => {
        const chosenIdx = answers[cpIdx];
        const hasAnswered = chosenIdx !== undefined && chosenIdx !== null;
        const chosenOpt = hasAnswered ? cp.options[chosenIdx] : null;

        const optsHtml = cp.options
          .map((opt, optIdx) => {
            let cls = 'checkpoint-opt';
            if (hasAnswered && chosenIdx === optIdx) {
              cls += opt.isCorrect ? ' is-selected-correct' : ' is-selected-wrong';
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-cp="${cpIdx}"
                data-opt="${optIdx}"
              >
                ${escapeHtml(opt.label)}
              </button>
            `;
          })
          .join('');

        return `
          <div class="checkpoint-card">
            <p class="checkpoint-q">${cpIdx + 1}. ${escapeHtml(cp.prompt)}</p>
            <div class="checkpoint-options">${optsHtml}</div>
            ${
              chosenOpt
                ? `
              <div class="checkpoint-feedback ${chosenOpt.isCorrect ? 'is-ok' : 'is-try'}">
                <strong>${chosenOpt.isCorrect ? 'כיוון מצוין: ' : 'בוא נבחן את זה מקרוב: '}</strong>
                ${escapeHtml(chosenOpt.feedback)}
              </div>
            `
                : ''
            }
          </div>
        `;
      })
      .join('');
  }

  function buildSolutionHtml(prog) {
    if (!prog.solutionRevealed) {
      return `
        <div class="solution-gate">
          <p>מומלץ לחשוב כמה דקות ולעבור על צמתי החשיבה למעלה לפני חשיפת הפתרון המלא.</p>
          <button type="button" class="btn btn-primary" id="reveal-solution-btn">
            <span>הצג את הפתרון המודרך המלא</span>
          </button>
        </div>
      `;
    }

    const sol = question.solution;
    const principlesHtml = (question.principles || [])
      .map((pid) => {
        const p = getPrincipleById(pid);
        if (!p) return '';
        return `<button type="button" class="principle-link-pill" data-open-principle="${p.id}">${escapeHtml(p.title)}</button>`;
      })
      .join('');

    return `
      <div class="solution-content">
        <div class="answer-callout">
          <span class="answer-callout-label">תמצית התשובה</span>
          <p class="answer-callout-text">${escapeHtml(sol.answer)}</p>
        </div>

        ${sol.visual ? renderSolutionDiagram(sol.visual) : ''}

        <div class="naive-box">
          <strong>מה הנטייה הראשונית — ולמה היא לא מספיקה?</strong>
          ${escapeHtml(sol.naiveApproach)}
        </div>

        <div class="steps-list">
          ${sol.steps
            .map(
              (st, idx) => `
            <div class="step-card">
              <span class="step-badge mono">${idx + 1}</span>
              <div class="step-body">
                <h4>${escapeHtml(st.title)}</h4>
                <p>${escapeHtml(st.body)}</p>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="insights-grid">
          <div class="insight-box is-good">
            <h4>מה המראיין מחפש כאן?</h4>
            <ul>
              ${sol.interviewerLooksFor.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
          <div class="insight-box is-pitfall">
            <h4>טעויות נפוצות שכדאי להימנע מהן</h4>
            <ul>
              ${sol.commonMistakes.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </div>

        ${
          sol.followUp
            ? `
          <div class="followup-card">
            <span class="followup-label">שאלת המשך נפוצה בראיון</span>
            <p class="followup-q">${escapeHtml(sol.followUp.question)}</p>
            ${
              prog.followUpRevealed
                ? `<p class="followup-ans">${escapeHtml(sol.followUp.answer)}</p>`
                : `<button type="button" class="btn btn-subtle btn-sm" id="reveal-followup-btn">הצג תשובה לשאלת ההמשך</button>`
            }
          </div>
        `
            : ''
        }

        ${
          principlesHtml
            ? `
          <div class="linked-principles">
            <span class="muted" style="font-size: 0.84rem;">עקרונות חשיבה שפגשנו כאן:</span>
            ${principlesHtml}
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  function buildMasteryHtml(prog) {
    const nextUnlocked = nextQ ? store.isLevelUnlocked(nextQ.level, QUESTIONS) : false;
    return `
      <h3 class="mastery-title">איך הרגשת עם השאלה הזו?</h3>
      <div class="mastery-buttons">
        <button
          type="button"
          class="btn btn-success ${prog.status === 'solved' ? 'is-active' : ''}"
          id="mark-solved-btn"
        >
          ${icon('checkCircle', 'icon icon-sm')}
          <span>${prog.status === 'solved' ? 'נפתרה והובנה ✓' : 'פתרתי והבנתי'}</span>
        </button>
        <button
          type="button"
          class="btn btn-warning ${prog.status === 'review' ? 'is-active' : ''}"
          id="mark-review-btn"
        >
          ${icon('bookmark', 'icon icon-sm')}
          <span>${prog.status === 'review' ? 'מסומנת לחזרה ✓' : 'סמן לחזרה בהמשך'}</span>
        </button>
      </div>
      <div class="mastery-footer">
        <button type="button" class="btn btn-ghost btn-sm" id="reset-question-btn">
          ${icon('refresh', 'icon icon-sm')}
          <span>איפוס רמזים וטיוטה לשאלה זו</span>
        </button>
        ${
          nextQ
            ? `
          <button
            type="button"
            class="btn btn-primary btn-sm"
            id="next-question-btn"
            ${!nextUnlocked ? 'title="פתח עוד שאלות ברמה הזו או הפעל פתיחה חופשית"' : ''}
          >
            <span>${nextUnlocked ? `לשאלה הבאה: ${nextQ.title}` : 'חזרה למסלול הרמות'}</span>
            ${icon('arrowLeft', 'icon icon-sm')}
          </button>
        `
            : `
          <button type="button" class="btn btn-primary btn-sm" id="back-finish-btn">
            <span>חזרה למסלול המלא</span>
          </button>
        `
        }
      </div>
    `;
  }

  function buildTimerHtml() {
    if (!timerVisible) {
      return `
        <button type="button" class="btn btn-subtle btn-sm" id="show-timer-btn">
          ${icon('clock', 'icon icon-sm')}
          <span>טיימר ראיון (אופציונלי)</span>
        </button>
      `;
    }
    return `
      <div class="timer-box">
        ${icon('clock', 'icon icon-sm')}
        <span class="timer-readout mono" id="timer-readout">${formatSeconds(timerSeconds)}</span>
        <button type="button" class="timer-mini-btn" id="timer-toggle" title="${timerRunning ? 'השהה' : 'הפעל'}">
          ${icon(timerRunning ? 'pause' : 'play', 'icon icon-sm')}
        </button>
        <button type="button" class="timer-mini-btn" id="timer-reset" title="אפס">
          ${icon('refresh', 'icon icon-sm')}
        </button>
        <button type="button" class="timer-mini-btn" id="timer-hide" title="הסתר טיימר">
          ${icon('close', 'icon icon-sm')}
        </button>
      </div>
    `;
  }

  const prog = store.getQuestionProgress(question.id);

  container.innerHTML = `
    <div class="q-topbar">
      <button type="button" class="back-link" id="back-to-home">
        ${icon('arrowRight', 'icon icon-sm')}
        <span>חזרה למסלול</span>
      </button>
      <div id="timer-slot">${buildTimerHtml()}</div>
    </div>

    <div class="workspace-stack">
      <!-- Stage 1: Problem Statement -->
      <article class="paper-card">
        <div class="q-header-pills">
          <span class="badge-pill" style="background: ${level.softVar}; color: ${level.colorVar};">${level.badge} · ${level.title}</span>
          <span class="badge-pill">${getCategoryLabel(question.category)}</span>
          <span class="badge-pill">${icon('clock', 'icon icon-sm')} ~${question.estimatedMinutes} דקות</span>
        </div>
        <h1 class="q-main-title">${escapeHtml(question.title)}</h1>
        <p class="q-main-subtitle">${escapeHtml(question.subtitle)}</p>
        <p class="q-prompt-body">${escapeHtml(question.prompt)}</p>

        ${
          question.clarifications && question.clarifications.length > 0
            ? `
          <details class="gentle-details">
            <summary>
              <span>שאלות הבהרה שכדאי לשאול מראיין (${question.clarifications.length})</span>
              ${icon('chevronDown', 'icon icon-sm')}
            </summary>
            <div class="gentle-details-body">
              <ul>
                ${question.clarifications.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
              </ul>
            </div>
          </details>
        `
            : ''
        }
      </article>

      <!-- Stage 2: Personal Scratchpad -->
      <section class="paper-card" aria-label="אזור טיוטה אישי">
        <div class="stage-header">
          <h2 class="stage-title">
            <span class="stage-num">1</span>
            <span>טיוטת המחשבות שלך</span>
          </h2>
          <span class="save-indicator" id="scratchpad-status">${prog.scratchpad ? 'נשמר מקומית' : 'נשמר אוטומטית'}</span>
        </div>
        <textarea
          id="scratchpad-input"
          class="scratchpad-input"
          placeholder="רשום כאן כיוונים, מקרי קצה, נוסחה קטנה או אינטואיציה ראשונה לפני שפותחים רמזים..."
        >${escapeHtml(prog.scratchpad)}</textarea>
      </section>

      <!-- Stage 3: Progressive Hints -->
      <section class="paper-card" aria-label="רמזים מדורגים">
        <div class="stage-header">
          <h2 class="stage-title">
            <span class="stage-num">2</span>
            <span>רמזים מדורגים</span>
          </h2>
          <span class="muted" style="font-size: 0.82rem;">נפתחים אחד-אחד בלי להרוס את הפיצוח</span>
        </div>
        <div id="hints-slot">${buildHintsHtml(prog)}</div>
      </section>

      <!-- Stage 4: Interactive Thinking Checkpoints -->
      <section class="paper-card" aria-label="צמתי חשיבה אינטראקטיביים">
        <div class="stage-header">
          <h2 class="stage-title">
            <span class="stage-num">3</span>
            <span>צמתי חשיבה מנחים</span>
          </h2>
          <span class="muted" style="font-size: 0.82rem;">בחן את האינטואיציה צעד-אחר-צעד</span>
        </div>
        <div class="checkpoints-list" id="checkpoints-slot">${buildCheckpointsHtml(prog)}</div>
      </section>

      <!-- Optional Flagship Interactive Visualizer -->
      ${question.visualizerId ? `<section id="visualizer-slot" aria-label="המחשה אינטראקטיבית"></section>` : ''}

      <!-- Stage 5: Full Guided Solution -->
      <section class="paper-card" aria-label="פתרון מודרך מלא">
        <div class="stage-header">
          <h2 class="stage-title">
            <span class="stage-num">4</span>
            <span>הפתרון המודרך המלא</span>
          </h2>
        </div>
        <div id="solution-slot">${buildSolutionHtml(prog)}</div>
      </section>

      <!-- Bottom Mastery Bar -->
      <section class="mastery-card" id="mastery-slot" aria-label="סימון שליטה והמשך">
        ${buildMasteryHtml(prog)}
      </section>
    </div>
  `;

  // Wire back button
  container.querySelector('#back-to-home').addEventListener('click', () => {
    stopTimer();
    onBack();
  });

  // Wire Timer controls
  function bindTimer() {
    const slot = container.querySelector('#timer-slot');
    if (!slot) return;
    slot.innerHTML = buildTimerHtml();

    const showBtn = slot.querySelector('#show-timer-btn');
    if (showBtn) {
      showBtn.addEventListener('click', () => {
        timerVisible = true;
        timerRunning = true;
        timerHandle = setInterval(() => {
          timerSeconds += 1;
          const ro = container.querySelector('#timer-readout');
          if (ro) ro.textContent = formatSeconds(timerSeconds);
        }, 1000);
        bindTimer();
      });
    }

    const toggleBtn = slot.querySelector('#timer-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (timerRunning) {
          stopTimer();
        } else {
          timerRunning = true;
          timerHandle = setInterval(() => {
            timerSeconds += 1;
            const ro = container.querySelector('#timer-readout');
            if (ro) ro.textContent = formatSeconds(timerSeconds);
          }, 1000);
        }
        bindTimer();
      });
    }

    const resetBtn = slot.querySelector('#timer-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        timerSeconds = 0;
        const ro = container.querySelector('#timer-readout');
        if (ro) ro.textContent = formatSeconds(0);
      });
    }

    const hideBtn = slot.querySelector('#timer-hide');
    if (hideBtn) {
      hideBtn.addEventListener('click', () => {
        stopTimer();
        timerVisible = false;
        bindTimer();
      });
    }
  }
  bindTimer();

  // Wire Scratchpad (debounced autosave without re-rendering)
  const scratchInput = container.querySelector('#scratchpad-input');
  const scratchStatus = container.querySelector('#scratchpad-status');
  let saveTimeout = null;
  scratchInput.addEventListener('input', () => {
    scratchStatus.textContent = 'שומר...';
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      store.updateQuestionProgress(question.id, { scratchpad: scratchInput.value });
      scratchStatus.textContent = 'נשמר ✓';
    }, 320);
  });

  // Wire Hints
  function bindHints() {
    const slot = container.querySelector('#hints-slot');
    const cur = store.getQuestionProgress(question.id);
    slot.innerHTML = buildHintsHtml(cur);
    const btn = slot.querySelector('#reveal-next-hint');
    if (btn) {
      btn.addEventListener('click', () => {
        const nextCount = Math.min(question.hints.length, (cur.revealedHints || 0) + 1);
        store.updateQuestionProgress(question.id, { revealedHints: nextCount }, { countActivity: true });
        bindHints();
      });
    }
  }
  bindHints();

  // Wire Checkpoints
  function bindCheckpoints() {
    const slot = container.querySelector('#checkpoints-slot');
    const cur = store.getQuestionProgress(question.id);
    slot.innerHTML = buildCheckpointsHtml(cur);
    slot.querySelectorAll('[data-cp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cpIdx = Number(btn.dataset.cp);
        const optIdx = Number(btn.dataset.opt);
        const nextAnswers = { ...(cur.checkpointAnswers || {}), [cpIdx]: optIdx };
        store.updateQuestionProgress(question.id, { checkpointAnswers: nextAnswers }, { countActivity: true });
        bindCheckpoints();
      });
    });
  }
  bindCheckpoints();

  // Mount Interactive Visualizer if present
  if (question.visualizerId) {
    mountVisualizer(container.querySelector('#visualizer-slot'), question.visualizerId);
  }

  // Wire Solution
  function bindSolution() {
    const slot = container.querySelector('#solution-slot');
    const cur = store.getQuestionProgress(question.id);
    slot.innerHTML = buildSolutionHtml(cur);

    const revBtn = slot.querySelector('#reveal-solution-btn');
    if (revBtn) {
      revBtn.addEventListener('click', () => {
        store.updateQuestionProgress(question.id, { solutionRevealed: true }, { countActivity: true });
        bindSolution();
      });
    }

    const fuBtn = slot.querySelector('#reveal-followup-btn');
    if (fuBtn) {
      fuBtn.addEventListener('click', () => {
        store.updateQuestionProgress(question.id, { followUpRevealed: true });
        bindSolution();
      });
    }

    slot.querySelectorAll('[data-open-principle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopTimer();
        onOpenPrinciple(btn.dataset.openPrinciple);
      });
    });
  }
  bindSolution();

  // Wire Mastery controls
  function bindMastery() {
    const slot = container.querySelector('#mastery-slot');
    const cur = store.getQuestionProgress(question.id);
    slot.innerHTML = buildMasteryHtml(cur);

    const solvedBtn = slot.querySelector('#mark-solved-btn');
    if (solvedBtn) {
      solvedBtn.addEventListener('click', () => {
        const wasUnlockedNext =
          question.level < 5 ? store.isLevelUnlocked(question.level + 1, QUESTIONS) : true;
        const newStatus = cur.status === 'solved' ? 'in_progress' : 'solved';
        store.updateQuestionProgress(question.id, { status: newStatus }, { countActivity: true });
        const nowUnlockedNext =
          question.level < 5 ? store.isLevelUnlocked(question.level + 1, QUESTIONS) : true;

        if (!wasUnlockedNext && nowUnlockedNext) {
          onToast(`כל הכבוד! רמה ${question.level + 1} נפתחה כעת במסלול!`);
        } else if (newStatus === 'solved') {
          onToast('מעולה! השאלה סומנה כנפתרה.');
        }
        bindMastery();
      });
    }

    const reviewBtn = slot.querySelector('#mark-review-btn');
    if (reviewBtn) {
      reviewBtn.addEventListener('click', () => {
        const newStatus = cur.status === 'review' ? 'in_progress' : 'review';
        store.updateQuestionProgress(question.id, { status: newStatus }, { countActivity: true });
        onToast(
          newStatus === 'review'
            ? 'נוספה לרשימת החזרה שלך במסך הבית'
            : 'הוסרה מרשימת החזרה'
        );
        bindMastery();
      });
    }

    const resetBtn = slot.querySelector('#reset-question-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        store.updateQuestionProgress(question.id, {
          status: 'in_progress',
          scratchpad: '',
          revealedHints: 0,
          checkpointAnswers: {},
          solutionRevealed: false,
          followUpRevealed: false,
        });
        scratchInput.value = '';
        scratchStatus.textContent = 'אופס';
        bindHints();
        bindCheckpoints();
        bindSolution();
        bindMastery();
        onToast('השאלה אופסה לתרגול מחדש');
      });
    }

    const nextBtn = slot.querySelector('#next-question-btn');
    if (nextBtn && nextQ) {
      nextBtn.addEventListener('click', () => {
        stopTimer();
        if (store.isLevelUnlocked(nextQ.level, QUESTIONS)) {
          onOpenQuestion(nextQ.id);
        } else {
          onBack();
        }
      });
    }

    const finishBtn = slot.querySelector('#back-finish-btn');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => {
        stopTimer();
        onBack();
      });
    }
  }
  bindMastery();

  return () => {
    stopTimer();
    clearTimeout(saveTimeout);
  };
}
