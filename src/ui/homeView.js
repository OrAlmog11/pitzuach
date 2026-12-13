import { TRACKS, LEVELS, CATEGORIES, getCategoryLabel, getLevelById, getLevelsByTrack } from '../data/levels.js';
import { QUESTIONS, getQuestionsByLevel } from '../data/questions.js';
import { icon } from '../components/icons.js';

const STATUS_FILTERS = [
  { id: 'all', label: 'כל הסטטוסים' },
  { id: 'unsolved', label: 'טרם נפתרו' },
  { id: 'solved', label: 'נפתרו' },
  { id: 'review', label: 'לחזרה' },
  { id: 'lab', label: 'עם מעבדה אינטראקטיבית' },
];

const THINKING_CAT_IDS = new Set(['all', 'logic', 'probability', 'strategy', 'algorithmic', 'invariants', 'estimation']);

export function renderHomeView(
  container,
  {
    store,
    activeTrack,
    activeLevel,
    activeCategory,
    activeStatus,
    searchQuery,
    onUpdateFilter,
    onOpenQuestion,
    onToast,
  }
) {
  const state = store.getState();
  const totalSolved = store.getTotalSolved(QUESTIONS);
  const totalQuestions = QUESTIONS.length;
  const pctTotal = Math.round((totalSolved / totalQuestions) * 100);
  const streak = store.getStreak();
  const practicedToday = store.isPracticedToday();
  const reviewList = store.getReviewQuestions(QUESTIONS);
  const dailyQ = store.getDailyQuestion(QUESTIONS);
  const recommended = store.getRecommendedNext(QUESTIONS);
  const dailyLevel = getLevelById(dailyQ.level);

  const thinkingQuestions = QUESTIONS.filter((q) => q.level <= 5);
  const seQuestions = QUESTIONS.filter((q) => q.level >= 6);
  const thinkingSolved = thinkingQuestions.filter((q) => store.getQuestionProgress(q.id).status === 'solved').length;
  const seSolved = seQuestions.filter((q) => store.getQuestionProgress(q.id).status === 'solved').length;

  const trackLevels = getLevelsByTrack(activeTrack);

  const reviewHtml =
    reviewList.length > 0
      ? `
      <section class="review-strip" aria-label="שאלות שסימנת לחזרה">
        <div class="review-strip-head">
          ${icon('bookmark', 'icon icon-sm')}
          <span>שאלות שסימנת לחזרה בהמשך (${reviewList.length})</span>
        </div>
        <div class="review-chips">
          ${reviewList
            .map(
              (q) => `
            <button type="button" class="review-chip-btn" data-open-q="${q.id}">
              <span>${q.title}</span>
              ${icon('arrowLeft', 'icon icon-sm')}
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    `
      : '';

  const trackSwitcherHtml = TRACKS.map((tr) => {
    const isThinking = tr.id === 'thinking';
    const solved = isThinking ? thinkingSolved : seSolved;
    const count = isThinking ? thinkingQuestions.length : seQuestions.length;
    const isActive = activeTrack === tr.id;
    return `
      <button
        type="button"
        class="track-card-btn ${isActive ? 'active' : ''}"
        data-track="${tr.id}"
        aria-pressed="${isActive}"
      >
        <div class="track-card-head">
          <strong>${tr.title}</strong>
          <span class="badge-pill ${isActive ? 'is-accent' : ''} mono">${solved}/${count}</span>
        </div>
        <span class="track-card-desc">${tr.description}</span>
      </button>
    `;
  }).join('');

  const levelRailHtml = trackLevels
    .map((lvl) => {
      const lvlQs = getQuestionsByLevel(lvl.id);
      const solvedInLevel = store.getSolvedCountForLevel(lvl.id, QUESTIONS);
      const isUnlocked = store.isLevelUnlocked(lvl.id, QUESTIONS);
      const isSelected = activeLevel === lvl.id;
      return `
        <button
          type="button"
          class="level-tab-btn ${isSelected ? 'active' : ''} ${!isUnlocked ? 'is-locked' : ''}"
          data-level-tab="${lvl.id}"
          style="--tab-accent: ${lvl.colorVar}; --tab-soft: ${lvl.softVar};"
        >
          <span class="level-tab-top">
            <span class="level-tab-badge">${lvl.badge}</span>
            ${isUnlocked ? `<span class="level-tab-count mono">${solvedInLevel}/${lvlQs.length}</span>` : icon('lock', 'icon icon-sm')}
          </span>
          <span class="level-tab-name">${lvl.title}</span>
        </button>
      `;
    })
    .join('');

  const visibleCategories =
    activeTrack === 'thinking'
      ? CATEGORIES.filter((c) => THINKING_CAT_IDS.has(c.id))
      : [];

  const categoryHtml = visibleCategories
    .map(
      (cat) => `
      <button
        type="button"
        class="filter-chip ${activeCategory === cat.id ? 'active' : ''}"
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `
    )
    .join('');

  const statusHtml = STATUS_FILTERS.map(
    (st) => `
      <button
        type="button"
        class="status-chip ${activeStatus === st.id ? 'active' : ''}"
        data-status="${st.id}"
      >
        ${st.label}
      </button>
    `
  ).join('');

  function matchesFilters(q, isGlobalSearch) {
    if (!isGlobalSearch && activeTrack === 'thinking' && activeCategory !== 'all' && q.category !== activeCategory) {
      return false;
    }
    const qp = store.getQuestionProgress(q.id);
    if (activeStatus === 'unsolved' && qp.status === 'solved') return false;
    if (activeStatus === 'solved' && qp.status !== 'solved') return false;
    if (activeStatus === 'review' && qp.status !== 'review') return false;
    if (activeStatus === 'lab' && !q.visualizerId) return false;

    const term = (searchQuery || '').trim().toLowerCase();
    if (term) {
      const hay = `${q.title} ${q.subtitle} ${q.prompt} ${getCategoryLabel(q.category)}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  }

  function renderCard(q, isUnlocked, totalInLevel, isGlobalSearch) {
    const qp = store.getQuestionProgress(q.id);
    let statusClass = '';
    let statusIcon = '';
    let statusTitle = 'מוכנה לתרגול';

    if (!isUnlocked) {
      statusClass = 'is-locked';
      statusIcon = `<span class="q-status-icon">${icon('lock', 'icon icon-sm')}</span>`;
      statusTitle = 'נעול';
    } else if (qp.status === 'solved') {
      statusClass = 'is-solved';
      statusIcon = `<span class="q-status-icon is-solved" title="נפתרה">${icon('check', 'icon icon-sm')}</span>`;
      statusTitle = 'נפתרה';
    } else if (qp.status === 'review') {
      statusClass = 'is-review';
      statusIcon = `<span class="q-status-icon is-review" title="מסומנת לחזרה">${icon('bookmark', 'icon icon-sm')}</span>`;
      statusTitle = 'לחזרה';
    } else if (qp.status === 'in_progress') {
      statusIcon = `<span class="q-status-icon is-progress" title="בתהליך">${icon('pen', 'icon icon-sm')}</span>`;
      statusTitle = 'בתהליך';
    } else {
      statusIcon = `<span class="q-status-icon">${icon('arrowLeft', 'icon icon-sm')}</span>`;
    }

    const lvl = getLevelById(q.level);
    return `
      <button
        type="button"
        class="q-card ${statusClass}"
        data-open-q="${q.id}"
        ${!isUnlocked ? 'disabled aria-disabled="true"' : ''}
        aria-label="${q.title} — ${statusTitle}"
      >
        <div>
          <div class="q-card-top">
            <div>
              <span class="q-card-num">${activeLevel === 'all' || isGlobalSearch ? `${lvl.badge} · ` : ''}שאלה ${q.order} מתוך ${totalInLevel}</span>
              <h3 class="q-card-title">${q.title}</h3>
            </div>
            ${statusIcon}
          </div>
          <p class="q-card-sub">${q.subtitle}</p>
        </div>
        <div class="q-card-footer">
          <span class="badge-pill">${getCategoryLabel(q.category)}</span>
          <span class="badge-pill">${icon('clock', 'icon icon-sm')} ${q.estimatedMinutes} דק׳</span>
          ${
            q.visualizerId
              ? `<span class="badge-pill is-lab">${icon('lab', 'icon icon-sm')} מעבדה אינטראקטיבית</span>`
              : ''
          }
        </div>
      </button>
    `;
  }

  function buildResultsHtml() {
    const isGlobalSearch = Boolean((searchQuery || '').trim());
    const levelsToRender = isGlobalSearch
      ? LEVELS
      : activeLevel === 'all'
        ? trackLevels
        : [trackLevels.find((l) => l.id === activeLevel) || trackLevels[0]];

    const sections = levelsToRender
      .map((lvl) => {
        const allLevelQs = getQuestionsByLevel(lvl.id);
        const filtered = allLevelQs.filter((q) => matchesFilters(q, isGlobalSearch));
        if ((isGlobalSearch || activeLevel === 'all') && filtered.length === 0) return '';

        const solvedInLevel = store.getSolvedCountForLevel(lvl.id, QUESTIONS);
        const isUnlocked = store.isLevelUnlocked(lvl.id, QUESTIONS);
        const prevSolved = lvl.id > 1 && lvl.requiredPrevSolved ? store.getSolvedCountForLevel(lvl.id - 1, QUESTIONS) : 0;
        const remainingToUnlock = Math.max(0, (lvl.requiredPrevSolved || 0) - prevSolved);
        const lvlPct = Math.round((solvedInLevel / allLevelQs.length) * 100);

        return `
          <section class="level-section ${!isUnlocked ? 'is-locked' : ''}" aria-labelledby="lvl-heading-${lvl.id}">
            <div class="level-header">
              <div class="level-header-top">
                <div class="level-title-group">
                  <span class="level-badge" style="background: ${lvl.softVar}; color: ${lvl.colorVar};">
                    ${isUnlocked ? icon('unlock', 'icon icon-sm') : icon('lock', 'icon icon-sm')}
                    ${lvl.badge}
                  </span>
                  <h2 class="level-title" id="lvl-heading-${lvl.id}">${lvl.title}</h2>
                </div>
                <div class="level-progress-wrap">
                  <span class="level-progress-text mono">${solvedInLevel}/${allLevelQs.length}</span>
                  <div class="progress-track" style="width: 96px;">
                    <div class="progress-fill" style="width: ${lvlPct}%; background: ${lvl.colorVar};"></div>
                  </div>
                </div>
              </div>
              <p class="level-desc">${lvl.description}</p>
            </div>

            ${
              !isUnlocked
                ? `
              <div class="lock-banner">
                <div class="lock-banner-text">
                  ${icon('lock', 'icon icon-sm')}
                  <span>נפתח אוטומטית אחרי פתרון עוד <strong>${remainingToUnlock}</strong> שאלות מרמה ${lvl.id - 1} (נדרשות ${lvl.requiredPrevSolved} מתוך 20).</span>
                </div>
                <button type="button" class="btn btn-subtle btn-sm" data-enable-free-explore>
                  פתח את כל 5 הרמות עכשיו
                </button>
              </div>
            `
                : ''
            }

            ${
              filtered.length > 0
                ? `<div class="questions-grid">${filtered
                    .map((q) => renderCard(q, isUnlocked, allLevelQs.length, isGlobalSearch))
                    .join('')}</div>`
                : `<div class="empty-filter-box">
                    <p>אין שאלות תואמות לסינון הנוכחי בפרק זה.</p>
                    <button type="button" class="btn btn-subtle btn-sm" data-clear-filters>נקה סינון</button>
                  </div>`
            }
          </section>
        `;
      })
      .filter(Boolean)
      .join('');

    if (!sections) {
      return `
        <div class="level-section empty-filter-box">
          <p>לא נמצאו שאלות התואמות לחיפוש "${searchQuery}".</p>
          <button type="button" class="btn btn-subtle btn-sm" data-clear-filters>הצג את כל השאלות</button>
        </div>
      `;
    }
    return sections;
  }

  const trackTotalCount = activeTrack === 'thinking' ? thinkingQuestions.length : seQuestions.length;

  container.innerHTML = `
    <section class="hero-grid" aria-label="שאלת היום ומצב ההתקדמות">
      <div class="hero-card">
        <div class="hero-kicker">
          ${icon('sparkles', 'icon icon-sm')}
          <span>שאלת היום המומלצת</span>
        </div>
        <h1 class="hero-title">${dailyQ.title}</h1>
        <p class="hero-subtitle">${dailyQ.subtitle}</p>
        <div class="hero-meta">
          <span class="badge-pill" style="background: ${dailyLevel.softVar}; color: ${dailyLevel.colorVar};">${dailyLevel.badge} · ${dailyLevel.title}</span>
          <span class="badge-pill">${getCategoryLabel(dailyQ.category)}</span>
          <span class="badge-pill">${icon('clock', 'icon icon-sm')} ~${dailyQ.estimatedMinutes} דקות</span>
          ${
            dailyQ.visualizerId
              ? `<span class="badge-pill is-lab">${icon('lab', 'icon icon-sm')} כולל מעבדה</span>`
              : ''
          }
        </div>
        <div class="hero-actions">
          <button type="button" class="btn btn-primary" data-open-q="${dailyQ.id}">
            <span>התחל לפצח</span>
            ${icon('arrowLeft', 'icon icon-sm')}
          </button>
          ${
            recommended.question.id !== dailyQ.id
              ? `
            <button type="button" class="btn btn-subtle" data-open-q="${recommended.question.id}">
              <span>${recommended.reason}: ${recommended.question.title}</span>
            </button>
          `
              : ''
          }
        </div>
      </div>

      <aside class="summary-card" aria-label="סיכום ההתקדמות שלך">
        <div>
          <div class="summary-top">
            <span class="summary-label">התקדמות כוללת באתר</span>
            <span class="badge-pill is-accent mono">${pctTotal}%</span>
          </div>
          <div class="summary-big mono">${totalSolved} <span>/ ${totalQuestions} שאלות</span></div>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${pctTotal}%"></div>
        </div>
        <div class="summary-mini-grid">
          <div class="mini-stat">
            <span class="mini-stat-label">רצף אימון</span>
            <span class="mini-stat-val">${streak} ${streak === 1 ? 'יום' : 'ימים'} ${practicedToday ? '✓' : ''}</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-label">חשיבה · הנדסת תוכנה</span>
            <span class="mini-stat-val mono">${thinkingSolved}/100 · ${seSolved}/30</span>
          </div>
        </div>
      </aside>
    </section>

    ${reviewHtml}

    <div class="roadmap-controls">
      <div class="roadmap-head-row">
        <h2 class="section-heading">בחר מסלול אימון</h2>
        ${
          activeTrack === 'thinking'
            ? `
          <label class="toggle-label">
            <input
              type="checkbox"
              class="toggle-switch"
              id="free-explore-toggle"
              ${state.freeExplore ? 'checked' : ''}
            />
            <span>פתיחה חופשית של כל 5 הרמות</span>
          </label>
        `
            : `<span class="badge-pill is-accent">כל 3 פרקי הנדסת התוכנה פתוחים לתרגול חופשי</span>`
        }
      </div>

      <div class="track-switcher" role="tablist" aria-label="בחירת מסלול">
        ${trackSwitcherHtml}
      </div>

      <div class="level-rail ${activeTrack === 'se' ? 'is-se-rail' : ''}" role="tablist" aria-label="בחירת רמה או פרק">
        ${levelRailHtml}
        <button
          type="button"
          class="level-tab-btn is-all-tab ${activeLevel === 'all' ? 'active' : ''}"
          data-level-tab="all"
        >
          <span class="level-tab-top">
            <span class="level-tab-badge">הכל</span>
            <span class="level-tab-count mono">${trackTotalCount}</span>
          </span>
          <span class="level-tab-name">${activeTrack === 'thinking' ? 'כל 5 הרמות' : 'כל 30 השאלות'}</span>
        </button>
      </div>

      <div class="search-and-filters">
        <div class="search-input-wrap">
          ${icon('search', 'icon icon-sm search-icon')}
          <input
            type="search"
            id="roadmap-search-input"
            class="search-input"
            placeholder="חיפוש חופשי בכל 130 השאלות (למשל: Deadlock, TCP, ביצים, vtable, B-Tree...)"
            value="${(searchQuery || '').replace(/"/g, '&quot;')}"
            aria-label="חיפוש שאלות"
          />
        </div>

        ${
          categoryHtml
            ? `<div class="filter-bar" role="tablist" aria-label="סינון לפי תחום">${categoryHtml}</div>`
            : ''
        }

        <div class="status-filter-bar" role="tablist" aria-label="סינון לפי סטטוס">
          ${statusHtml}
        </div>
      </div>
    </div>

    <div class="levels-stack" id="roadmap-results">${buildResultsHtml()}</div>
  `;

  function bindDynamicResultListeners() {
    container.querySelectorAll('#roadmap-results [data-open-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        onOpenQuestion(btn.dataset.openQ);
      });
    });

    container.querySelectorAll('#roadmap-results [data-enable-free-explore]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setFreeExplore(true);
        onToast('כל 5 הרמות נפתחו לגישה חופשית');
      });
    });

    container.querySelectorAll('#roadmap-results [data-clear-filters]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onUpdateFilter({ category: 'all', status: 'all', search: '' });
      });
    });
  }

  container.querySelectorAll('.hero-grid [data-open-q], .review-strip [data-open-q]').forEach((btn) => {
    btn.addEventListener('click', () => onOpenQuestion(btn.dataset.openQ));
  });

  container.querySelectorAll('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTrack = btn.dataset.track;
      onUpdateFilter({
        track: nextTrack,
        level: nextTrack === 'se' ? 6 : 1,
        category: 'all',
      });
    });
  });

  container.querySelectorAll('[data-level-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.levelTab === 'all' ? 'all' : Number(btn.dataset.levelTab);
      onUpdateFilter({ level: val });
    });
  });

  container.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateFilter({ category: btn.dataset.category }));
  });

  container.querySelectorAll('[data-status]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateFilter({ status: btn.dataset.status }));
  });

  const searchEl = container.querySelector('#roadmap-search-input');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      onUpdateFilter({ search: searchQuery, silent: true });
      const resultsRoot = container.querySelector('#roadmap-results');
      if (resultsRoot) {
        resultsRoot.innerHTML = buildResultsHtml();
        bindDynamicResultListeners();
      }
    });
  }

  const freeToggle = container.querySelector('#free-explore-toggle');
  if (freeToggle) {
    freeToggle.addEventListener('change', (e) => {
      store.setFreeExplore(e.target.checked);
      onToast(
        e.target.checked
          ? 'כל 5 הרמות פתוחות כעת לגישה חופשית'
          : 'חזרה למצב התקדמות הדרגתי לפי רמות'
      );
    });
  }

  bindDynamicResultListeners();
}
