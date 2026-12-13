import { LEVELS } from '../data/levels.js';

const STORAGE_KEY = 'pitzuach_state_v1';
const THEME_KEY = 'pitzuach_theme';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createDefaultState() {
  return {
    version: 1,
    freeExplore: false,
    progress: {
      // [questionId]: {
      //   status: 'none' | 'in_progress' | 'review' | 'solved',
      //   scratchpad: string,
      //   revealedHints: number,
      //   checkpointAnswers: { [idx]: optionIdx },
      //   solutionRevealed: boolean,
      //   followUpRevealed: boolean,
      //   updatedAt: ISOString
      // }
    },
    activityDates: [], // array of 'YYYY-MM-DD'
    lastVisitedQuestionId: null,
  };
}

class Store {
  constructor() {
    this.state = this._load();
    this.listeners = new Set();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
        activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [],
      };
    } catch {
      return createDefaultState();
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota errors gracefully
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getState() {
    return this.state;
  }

  getQuestionProgress(questionId) {
    const existing = this.state.progress[questionId];
    return {
      status: 'none',
      scratchpad: '',
      revealedHints: 0,
      checkpointAnswers: {},
      solutionRevealed: false,
      followUpRevealed: false,
      updatedAt: null,
      ...(existing || {}),
    };
  }

  updateQuestionProgress(questionId, patch, { countActivity = false } = {}) {
    const prev = this.getQuestionProgress(questionId);
    const next = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.state.progress[questionId] = next;
    this.state.lastVisitedQuestionId = questionId;

    if (countActivity) {
      this._recordTodayActivity();
    }
    this._save();
  }

  _recordTodayActivity() {
    const today = getTodayKey();
    if (!this.state.activityDates.includes(today)) {
      this.state.activityDates = [...this.state.activityDates, today].slice(-365);
    }
  }

  setFreeExplore(enabled) {
    this.state.freeExplore = Boolean(enabled);
    this._save();
  }

  getStreak() {
    const dates = new Set(this.state.activityDates);
    if (dates.size === 0) return 0;

    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    let cursor = null;
    if (dates.has(today)) {
      cursor = new Date();
    } else if (dates.has(yesterday)) {
      cursor = new Date();
      cursor.setDate(cursor.getDate() - 1);
    } else {
      return 0;
    }

    let streak = 0;
    while (true) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      if (!dates.has(key)) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  isPracticedToday() {
    return this.state.activityDates.includes(getTodayKey());
  }

  getSolvedCountForLevel(levelId, questions) {
    return questions
      .filter((q) => q.level === levelId)
      .filter((q) => this.getQuestionProgress(q.id).status === 'solved').length;
  }

  getTotalSolved(questions) {
    return questions.filter((q) => this.getQuestionProgress(q.id).status === 'solved').length;
  }

  getReviewQuestions(questions) {
    return questions.filter((q) => this.getQuestionProgress(q.id).status === 'review');
  }

  isLevelUnlocked(levelId, questions) {
    if (this.state.freeExplore || levelId === 1) return true;
    const levelDef = LEVELS.find((l) => l.id === levelId);
    if (!levelDef) return false;
    if (!levelDef.requiredPrevSolved) return true;
    const prevSolved = this.getSolvedCountForLevel(levelId - 1, questions);
    return prevSolved >= levelDef.requiredPrevSolved;
  }

  getDailyQuestion(questions) {
    // Deterministic daily pick from unlocked unsolved questions (or all unlocked if all solved)
    const unlocked = questions.filter((q) => this.isLevelUnlocked(q.level, questions));
    const pool = unlocked.filter((q) => this.getQuestionProgress(q.id).status !== 'solved');
    const candidates = pool.length > 0 ? pool : unlocked;
    const today = getTodayKey();
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
      hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    }
    return candidates[hash % candidates.length] || questions[0];
  }

  getRecommendedNext(questions) {
    // Priority: review queue oldest -> in-progress -> first unsolved in earliest unlocked level
    const review = this.getReviewQuestions(questions);
    if (review.length > 0) {
      return { question: review[0], reason: 'סימנת לחזרה' };
    }
    const inProgress = questions.find(
      (q) =>
        this.isLevelUnlocked(q.level, questions) &&
        this.getQuestionProgress(q.id).status === 'in_progress'
    );
    if (inProgress) {
      return { question: inProgress, reason: 'להמשיך מאיפה שעצרת' };
    }
    const nextUnsolved = questions.find(
      (q) =>
        this.isLevelUnlocked(q.level, questions) &&
        this.getQuestionProgress(q.id).status !== 'solved'
    );
    if (nextUnsolved) {
      return { question: nextUnsolved, reason: 'הצעד הבא במסלול' };
    }
    return { question: questions[0], reason: 'סיימת הכל — שאלה לריענון' };
  }

  exportPayload() {
    return JSON.stringify(
      {
        app: 'pitzuach',
        exportedAt: new Date().toISOString(),
        data: this.state,
      },
      null,
      2
    );
  }

  exportTransferCode() {
    const compact = JSON.stringify(this.state);
    const bytes = new TextEncoder().encode(compact);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return 'PTZ1-' + btoa(binary);
  }

  /**
   * Ultra-compact binary bitmask token (`PTZ3-...`, ~35-55 chars) ideal for
   * Continue Links and low-density scannable QR codes between Windows & mobile.
   * Encodes: freeExplore, lastVisited index, solved bitmask (all N questions),
   * review bitmask (all N questions), and up to 14 recent activity date offsets.
   */
  exportCompactSyncToken(questions) {
    const n = questions.length;
    const maskBytes = Math.ceil(n / 8); // 13 bytes for 100 questions
    const solvedBits = new Uint8Array(maskBytes);
    const reviewBits = new Uint8Array(maskBytes);

    let lastIdx = 255;
    questions.forEach((q, idx) => {
      const p = this.getQuestionProgress(q.id);
      if (p.status === 'solved') solvedBits[idx >> 3] |= 1 << (idx & 7);
      if (p.status === 'review') reviewBits[idx >> 3] |= 1 << (idx & 7);
      if (q.id === this.state.lastVisitedQuestionId) lastIdx = idx;
    });

    // Encode last 14 days of activity as a 2-byte bitmask anchored to epoch day
    const todayEpochDay = Math.floor(Date.now() / 86400000);
    const dateSet = new Set(this.state.activityDates);
    let recentMask = 0;
    for (let offset = 0; offset < 16; offset++) {
      const d = new Date(Date.now() - offset * 86400000);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (dateSet.has(key)) recentMask |= 1 << offset;
    }

    // Binary layout: [version=3, flags, lastIdx, epochHi, epochLo, recentHi, recentLo, ...solvedBits, ...reviewBits]
    const buf = new Uint8Array(7 + maskBytes * 2);
    buf[0] = 3;
    buf[1] = this.state.freeExplore ? 1 : 0;
    buf[2] = lastIdx;
    buf[3] = (todayEpochDay >>> 8) & 0xff;
    buf[4] = todayEpochDay & 0xff;
    buf[5] = (recentMask >>> 8) & 0xff;
    buf[6] = recentMask & 0xff;
    buf.set(solvedBits, 7);
    buf.set(reviewBits, 7 + maskBytes);

    let bin = '';
    buf.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'PTZ3-' + b64url;
  }

  exportContinueUrl(questions) {
    const token = this.exportCompactSyncToken(questions);
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#sync=${token}`;
  }

  importCompactSyncToken(token, questions) {
    const clean = (token || '').trim();
    if (!clean.startsWith('PTZ3-')) throw new Error('קוד קישור לא תקין.');
    let b64 = clean.slice(5).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);

    const n = questions.length;
    if (buf[0] !== 3 || buf.length < 9 || (buf.length - 7) % 2 !== 0) {
      throw new Error('מבנה קוד ההמשך אינו תקין.');
    }
    const tokenMaskBytes = (buf.length - 7) / 2;

    this.state.freeExplore = Boolean(buf[1] & 1);
    const lastIdx = buf[2];
    if (lastIdx < n) {
      this.state.lastVisitedQuestionId = questions[lastIdx].id;
    }

    const anchorEpochDay = (buf[3] << 8) | buf[4];
    const recentMask = (buf[5] << 8) | buf[6];
    const dateSet = new Set(this.state.activityDates);
    for (let offset = 0; offset < 16; offset++) {
      if (recentMask & (1 << offset)) {
        const d = new Date((anchorEpochDay - offset) * 86400000);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        dateSet.add(key);
      }
    }
    this.state.activityDates = Array.from(dateSet).sort().slice(-365);

    const solvedBits = buf.slice(7, 7 + tokenMaskBytes);
    const reviewBits = buf.slice(7 + tokenMaskBytes, 7 + tokenMaskBytes * 2);
    let syncedCount = 0;
    questions.forEach((q, idx) => {
      const byteIdx = idx >> 3;
      if (byteIdx >= tokenMaskBytes) return;
      const isSolved = Boolean(solvedBits[byteIdx] & (1 << (idx & 7)));
      const isReview = Boolean(reviewBits[byteIdx] & (1 << (idx & 7)));
      if (isSolved || isReview) {
        const prev = this.getQuestionProgress(q.id);
        this.state.progress[q.id] = {
          ...prev,
          status: isSolved ? 'solved' : 'review',
          updatedAt: new Date().toISOString(),
        };
        syncedCount += 1;
      }
    });

    this._save();
    return { syncedCount, lastVisitedQuestionId: lastIdx < n ? questions[lastIdx].id : null };
  }

  importFromText(input, questions = []) {
    const trimmed = (input || '').trim();
    if (!trimmed) throw new Error('הקלט ריק.');

    // Support pasting full continue URL containing #sync=PTZ3-...
    const syncMatch = trimmed.match(/PTZ3-[A-Za-z0-9_-]+/);
    if (syncMatch) {
      return this.importCompactSyncToken(syncMatch[0], questions);
    }

    let parsedData = null;

    if (trimmed.startsWith('PTZ1-')) {
      const b64 = trimmed.slice(5);
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const jsonStr = new TextDecoder().decode(bytes);
      parsedData = JSON.parse(jsonStr);
    } else {
      const raw = JSON.parse(trimmed);
      parsedData = raw.data ? raw.data : raw;
    }

    if (!parsedData || typeof parsedData !== 'object' || typeof parsedData.progress !== 'object') {
      throw new Error('מבנה הגיבוי אינו תקין.');
    }

    this.state = {
      ...createDefaultState(),
      ...parsedData,
      progress: parsedData.progress || {},
      activityDates: Array.isArray(parsedData.activityDates) ? parsedData.activityDates : [],
    };
    this._save();
    return { syncedCount: Object.keys(this.state.progress).length, lastVisitedQuestionId: this.state.lastVisitedQuestionId };
  }

  resetAll() {
    this.state = createDefaultState();
    this._save();
  }

  getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch {
      return 'light';
    }
  }

  setTheme(theme) {
    const clean = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', clean);
    try {
      localStorage.setItem(THEME_KEY, clean);
    } catch {
      // ignore
    }
    const metaLight = document.querySelector('meta[name="theme-color"]');
    if (metaLight) {
      metaLight.setAttribute('content', clean === 'dark' ? '#141514' : '#2D6A5B');
    }
  }
}

export const store = new Store();
