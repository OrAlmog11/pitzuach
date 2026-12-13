import { store } from './state/store.js';
import { QUESTIONS, getQuestionById } from './data/questions.js';
import { icon } from './components/icons.js';
import { renderHomeView } from './ui/homeView.js';
import { renderQuestionView } from './ui/questionView.js';
import { renderPrinciplesView } from './ui/principlesView.js';
import { openSettingsModal } from './ui/settingsModal.js';

const appRoot = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

let activeTrack = 'thinking';
let activeLevel = 1;
let activeCategory = 'all';
let activeStatus = 'all';
let searchQuery = '';
let currentCleanup = null;
let deferredInstallPrompt = null;

function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.22s ease';
    setTimeout(() => el.remove(), 240);
  }, 2800);
}

function parseRoute() {
  const raw = (window.location.hash || '#/').replace(/^#/, '');
  const parts = raw.split('/').filter(Boolean);

  if (parts[0] === 'q' && parts[1]) {
    const q = getQuestionById(parts[1]);
    if (q) return { view: 'question', questionId: q.id };
  }
  if (parts[0] === 'principles') {
    return { view: 'principles', highlightId: parts[1] || null };
  }
  return { view: 'home' };
}

function navigate(hash) {
  if (window.location.hash === hash) {
    renderCurrentView();
    return;
  }
  window.location.hash = hash;
}

function renderShell() {
  const theme = store.getTheme();
  const streak = store.getStreak();
  const route = parseRoute();

  appRoot.innerHTML = `
    <header class="top-header">
      <div class="header-inner">
        <button type="button" class="brand-btn" id="brand-home-btn" aria-label="חזרה לדף הבית — פיצוח">
          <img src="./assets/icon.svg" alt="" class="brand-mark" width="34" height="34" />
          <span class="brand-text">
            <span class="brand-name">פיצוח</span>
            <span class="brand-sub">אימון חשיבה לראיונות</span>
          </span>
        </button>

        <nav class="desktop-nav" aria-label="ניווט ראשי">
          <button type="button" class="nav-pill ${route.view === 'home' || route.view === 'question' ? 'active' : ''}" data-nav="home">
            ${icon('layers', 'icon icon-sm')}
            <span>מסלול האימון</span>
          </button>
          <button type="button" class="nav-pill ${route.view === 'principles' ? 'active' : ''}" data-nav="principles">
            ${icon('book', 'icon icon-sm')}
            <span>עקרונות חשיבה</span>
          </button>
        </nav>

        <div class="header-actions">
          <span class="streak-chip ${streak === 0 ? 'is-zero' : ''}" id="header-streak" title="רצף ימי אימון">
            ${icon('flame', 'icon icon-sm')}
            <span class="mono">${streak}</span>
          </span>
          <button type="button" class="icon-btn" id="theme-toggle-btn" title="${theme === 'dark' ? 'עבור למצב יום (נייר חם)' : 'עבור למצב לילה (כהה עדין)'}" aria-label="החלף מצב תצוגה">
            ${icon(theme === 'dark' ? 'sun' : 'moon', 'icon')}
          </button>
          <button type="button" class="icon-btn" id="open-settings-btn" title="גיבוי, העברה בין מכשירים והתקנה" aria-label="גיבוי והגדרות">
            ${icon('settings', 'icon')}
          </button>
        </div>
      </div>
    </header>

    <main id="view-root" class="main-content ${route.view === 'question' ? 'is-reading' : ''}"></main>

    <nav class="mobile-bottom-nav" aria-label="ניווט תחתון">
      <button type="button" class="bottom-nav-item ${route.view === 'home' ? 'active' : ''}" data-nav="home">
        ${icon('layers', 'icon icon-sm')}
        <span>מסלול</span>
      </button>
      <button type="button" class="bottom-nav-item ${route.view === 'question' ? 'active' : ''}" data-nav="daily">
        ${icon('sparkles', 'icon icon-sm')}
        <span>שאלת היום</span>
      </button>
      <button type="button" class="bottom-nav-item ${route.view === 'principles' ? 'active' : ''}" data-nav="principles">
        ${icon('book', 'icon icon-sm')}
        <span>עקרונות</span>
      </button>
    </nav>
  `;

  appRoot.querySelector('#brand-home-btn').addEventListener('click', () => navigate('#/'));

  appRoot.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      if (target === 'home') {
        navigate('#/');
      } else if (target === 'principles') {
        navigate('#/principles');
      } else if (target === 'daily') {
        const daily = store.getDailyQuestion(QUESTIONS);
        navigate(`#/q/${daily.id}`);
      }
    });
  });

  appRoot.querySelector('#theme-toggle-btn').addEventListener('click', () => {
    const nextTheme = store.getTheme() === 'dark' ? 'light' : 'dark';
    store.setTheme(nextTheme);
    const btn = appRoot.querySelector('#theme-toggle-btn');
    btn.innerHTML = icon(nextTheme === 'dark' ? 'sun' : 'moon', 'icon');
    btn.title = nextTheme === 'dark' ? 'עבור למצב יום (נייר חם)' : 'עבור למצב לילה (כהה עדין)';
  });

  appRoot.querySelector('#open-settings-btn').addEventListener('click', () => {
    openSettingsModal(modalRoot, {
      store,
      deferredInstallPrompt,
      onClearInstallPrompt: () => {
        deferredInstallPrompt = null;
      },
      onToast: showToast,
      onStateImported: () => renderCurrentView(),
    });
  });
}

function updateHeaderStats() {
  const streak = store.getStreak();
  const streakEl = document.getElementById('header-streak');
  if (streakEl) {
    streakEl.className = `streak-chip ${streak === 0 ? 'is-zero' : ''}`;
    streakEl.innerHTML = `${icon('flame', 'icon icon-sm')}<span class="mono">${streak}</span>`;
  }
}

function renderCurrentView() {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }

  renderShell();
  const viewRoot = document.getElementById('view-root');
  const route = parseRoute();

  if (route.view === 'question') {
    const q = getQuestionById(route.questionId);
    if (!q || !store.isLevelUnlocked(q.level, QUESTIONS)) {
      showToast('רמה זו עדיין נעולה — פתור עוד שאלות או הפעל פתיחה חופשית');
      navigate('#/');
      return;
    }
    currentCleanup = renderQuestionView(viewRoot, q, {
      store,
      onBack: () => navigate('#/'),
      onOpenQuestion: (qid) => navigate(`#/q/${qid}`),
      onOpenPrinciple: (pid) => navigate(`#/principles/${pid}`),
      onToast: showToast,
    });
  } else if (route.view === 'principles') {
    renderPrinciplesView(viewRoot, {
      store,
      highlightId: route.highlightId,
      onOpenQuestion: (qid) => navigate(`#/q/${qid}`),
      onToast: showToast,
    });
  } else {
    renderHomeView(viewRoot, {
      store,
      activeTrack,
      activeLevel,
      activeCategory,
      activeStatus,
      searchQuery,
      onUpdateFilter: (patch) => {
        if (patch.track !== undefined) activeTrack = patch.track;
        if (patch.level !== undefined) activeLevel = patch.level;
        if (patch.category !== undefined) activeCategory = patch.category;
        if (patch.status !== undefined) activeStatus = patch.status;
        if (patch.search !== undefined) searchQuery = patch.search;
        if (!patch.silent) renderCurrentView();
      },
      onOpenQuestion: (qid) => navigate(`#/q/${qid}`),
      onToast: showToast,
    });
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

// Keep home view & streak in sync on store changes
store.subscribe(() => {
  updateHeaderStats();
  const route = parseRoute();
  if (route.view === 'home') {
    const viewRoot = document.getElementById('view-root');
    if (viewRoot) {
      renderHomeView(viewRoot, {
        store,
        activeTrack,
        activeLevel,
        activeCategory,
        activeStatus,
        searchQuery,
        onUpdateFilter: (patch) => {
          if (patch.track !== undefined) activeTrack = patch.track;
          if (patch.level !== undefined) activeLevel = patch.level;
          if (patch.category !== undefined) activeCategory = patch.category;
          if (patch.status !== undefined) activeStatus = patch.status;
          if (patch.search !== undefined) searchQuery = patch.search;
          if (!patch.silent) renderCurrentView();
        },
        onOpenQuestion: (qid) => navigate(`#/q/${qid}`),
        onToast: showToast,
      });
    }
  }
});

// Handle incoming #sync=PTZ3-... continue links cleanly on startup or hash change
function consumeSyncLinkIfPresent() {
  const hash = window.location.hash || '';
  const match = hash.match(/sync=(PTZ3-[A-Za-z0-9_-]+)/);
  if (!match) return false;
  try {
    const res = store.importCompactSyncToken(match[1], QUESTIONS);
    const targetHash =
      res.lastVisitedQuestionId &&
      getQuestionById(res.lastVisitedQuestionId) &&
      store.isLevelUnlocked(getQuestionById(res.lastVisitedQuestionId).level, QUESTIONS)
        ? `#/q/${res.lastVisitedQuestionId}`
        : '#/';
    history.replaceState(null, '', targetHash);
    showToast('ההתקדמות שלך מהמכשיר השני נטענה בהצלחה!');
    return true;
  } catch {
    history.replaceState(null, '', '#/');
    showToast('קישור ההמשך לא היה תקין — נפתח מסך הבית.');
    return false;
  }
}

window.addEventListener('hashchange', () => {
  consumeSyncLinkIfPresent();
  renderCurrentView();
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

// Register Service Worker for offline PWA support
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failures in restricted contexts
    });
  });
}

// Boot
consumeSyncLinkIfPresent();
renderCurrentView();
