import { LEVELS, CATEGORIES, getCategoryLabel, getLevelById } from '../data/levels.js';
import { QUESTIONS, getQuestionsByLevel } from '../data/questions.js';
import { icon } from '../components/icons.js';

const STATUS_FILTERS = [
  { id: 'all', label: 'כל הסטטוסים' },
  { id: 'unsolved', label: 'טרם נפתרו' },
  { id: 'solved', label: 'נפתרו' },
  { id: 'review', label: 'לחזרה' },
  { id: 'lab', label: 'עם מעבדה אינטראקטיבית' },
];

export function renderHomeView(
  container,
  {
    store,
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
  const unlockedLevelsCount = LEVELS.filter((lvl) => store.isLevelUnlocked(lvl.id, QUESTIONS)).length;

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

  const levelRailHtml = LEVELS.map((lvl) => {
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
  }).join('');

  const categoryHtml = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        class="filter-chip ${activeCategory === cat.id ? 'active' : ''}"
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `
  ).join('');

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

  function matchesFilters(q) {
    if (activeCategory !== 'all' && q.category !== activeCategory) return false;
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

  function renderCard(q, isUnlocked, totalInLevel) {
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
              <span class="q-card-num">${activeLevel === 'all' || (searchQuery || '').trim() ? `${lvl.badge} · ` : ''}שאלה ${q.order} מתוך ${totalInLevel}</span>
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
    const isGlobalSearch = Boolean((searchQuery || '').trim()) || activeLevel === 'all';
    const levelsToRender = isGlobalSearch
      ? LEVELS
      : [LEVELS.find((l) => l.id === activeLevel) || LEVELS[0]];

    const sections = levelsToRender
      .map((lvl) => {
        const allLevelQs = getQuestionsByLevel(lvl.id);
        const filtered = allLevelQs.filter(matchesFilters);
        if (isGlobalSearch && filtered.length === 0) return '';

        const solvedInLevel = store.getSolvedCountForLevel(lvl.id, QUESTIONS);
        const isUnlocked = store.isLevelUnlocked(lvl.id, QUESTIONS);
        const prevSolved = lvl.id > 1 ? store.getSolvedCountForLevel(lvl.id - 1, QUESTIONS) : 0;
        const remainingToUnlock = Math.max(0, lvl.requiredPrevSolved - prevSolved);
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
                    .map((q) => renderCard(q, isUnlocked, allLevelQs.length))
                    .join('')}</div>`
                : `<div class="empty-filter-box">
                    <p>אין שאלות תואמות לסינון הנוכחי ברמה זו.</p>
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
            <span class="summary-label">התקדמות במסלול המלא</span>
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
            <span class="mini-stat-label">רמות פתוחות</span>
            <span class="mini-stat-val">${unlockedLevelsCount} מתוך ${LEVELS.length}</span>
          </div>
        </div>
      </aside>
    </section>

    ${reviewHtml}

    <div class="roadmap-controls">
      <div class="roadmap-head-row">
        <h2 class="section-heading">מסלול 100 השאלות ב-5 רמות</h2>
        <label class="toggle-label">
          <input
            type="checkbox"
            class="toggle-switch"
            id="free-explore-toggle"
            ${state.freeExplore ? 'checked' : ''}
          />
          <span>פתיחה חופשית של כל הרמות</span>
        </label>
      </div>

      <div class="level-rail" role="tablist" aria-label="בחירת רמת קושי">
        ${levelRailHtml}
        <button
          type="button"
          class="level-tab-btn is-all-tab ${activeLevel === 'all' ? 'active' : ''}"
          data-level-tab="all"
        >
          <span class="level-tab-top">
            <span class="level-tab-badge">הכל</span>
            <span class="level-tab-count mono">${totalQuestions}</span>
          </span>
          <span class="level-tab-name">כל 5 הרמות</span>
        </button>
      </div>

      <div class="search-and-filters">
        <div class="search-input-wrap">
          ${icon('search', 'icon icon-sm search-icon')}
          <input
            type="search"
            id="roadmap-search-input"
            class="search-input"
            placeholder="חיפוש חופשי בכל 100 השאלות (למשל: ביצים, הסתברות, מטבעות, גרף...)"
            value="${(searchQuery || '').replace(/"/g, '&quot;')}"
            aria-label="חיפוש שאלות"
          />
        </div>

        <div class="filter-bar" role="tablist" aria-label="סינון לפי תחום">
          ${categoryHtml}
        </div>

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

  // Hero & review links
  container.querySelectorAll('.hero-grid [data-open-q], .review-strip [data-open-q]').forEach((btn) => {
    btn.addEventListener('click', () => onOpenQuestion(btn.dataset.openQ));
  });

  // Level rail tabs
  container.querySelectorAll('[data-level-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.levelTab === 'all' ? 'all' : Number(btn.dataset.levelTab);
      onUpdateFilter({ level: val });
    });
  });

  // Category & status chips
  container.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateFilter({ category: btn.dataset.category }));
  });

  container.querySelectorAll('[data-status]').forEach((btn) => {
    btn.addEventListener('click', () => onUpdateFilter({ status: btn.dataset.status }));
  });

  // Live search without losing input focus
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

  // Free explore toggle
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
