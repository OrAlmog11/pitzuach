export const TRACKS = [
  {
    id: 'thinking',
    title: 'חשיבה, הסתברות ואלגוריתמים',
    shortTitle: 'חשיבה ואלגוריתמים',
    description: '100 שאלות מדורגות ב-5 רמות: חידות היגיון, הסתברות, אסטרטגיה, אלגוריתמים ותכנון מערכות.',
  },
  {
    id: 'se',
    title: 'יסודות הנדסת תוכנה ושיבוץ',
    shortTitle: 'הנדסת תוכנה ושיבוץ',
    description: '30 שאלות ליבה לראיונות עתודה והייטק: מערכות הפעלה ומקביליות, זיכרון ו-OOP/C++, רשתות, DB ואבטחה.',
  },
];

export const LEVELS = [
  {
    id: 1,
    track: 'thinking',
    key: 'warmup',
    title: 'חימום ויסודות',
    badge: 'רמה 1',
    description: 'פתיחת הראש, זיהוי הנחות סמויות, היגיון נקי ומבוא לחשיבה מסודרת בראיון.',
    requiredPrevSolved: 0,
    colorVar: 'var(--level-1)',
    softVar: 'var(--level-1-soft)',
  },
  {
    id: 2,
    track: 'thinking',
    key: 'intermediate',
    title: 'אסטרטגיה, הסתברות ודפוסים',
    badge: 'רמה 2',
    description: 'איזון מקרה גרוע (כולל 2 ביצים ו-100 קומות), הסתברות מותנית, סימטריה וייצוג בינארי.',
    requiredPrevSolved: 8,
    colorVar: 'var(--level-2)',
    softVar: 'var(--level-2-soft)',
  },
  {
    id: 3,
    track: 'thinking',
    key: 'algorithmic',
    title: 'אלגוריתמים ועומק לוגי',
    badge: 'רמה 3',
    description: 'מבני נתונים וחשיבה אלגוריתמית ויזואלית, סדר חלקי, אינדוקציה לאחור ותבניות קלאסיות.',
    requiredPrevSolved: 8,
    colorVar: 'var(--level-3)',
    softVar: 'var(--level-3-soft)',
  },
  {
    id: 4,
    track: 'thinking',
    key: 'advanced',
    title: 'אתגרים מתקדמים ואומדן',
    badge: 'רמה 4',
    description: 'שאלות אומדן (Fermi), תכנות דינמי קונספטואלי, גרפים, הסתברות רב-שלבית ותכנון מערכות.',
    requiredPrevSolved: 8,
    colorVar: 'var(--level-4)',
    softVar: 'var(--level-4-soft)',
  },
  {
    id: 5,
    track: 'thinking',
    key: 'expert',
    title: 'ראיון בכיר ומומחה',
    badge: 'רמה 5',
    description: 'מחזורים בתמורות, אנטרופיה, ידע משותף, אינווריאנטים מתקדמים ואלגוריתמי שיא לראיונות קשים.',
    requiredPrevSolved: 8,
    colorVar: 'var(--level-5)',
    softVar: 'var(--level-5-soft)',
  },
  {
    id: 6,
    track: 'se',
    key: 'se-os',
    title: 'מערכות הפעלה ומקביליות',
    badge: 'פרק OS',
    description: 'Process מול Thread, מנעולים ו-Deadlock, זיכרון וירטואלי, מטמון מעבד ו-Event Loop.',
    requiredPrevSolved: 0,
    colorVar: 'var(--level-6)',
    softVar: 'var(--level-6-soft)',
  },
  {
    id: 7,
    track: 'se',
    key: 'se-oop',
    title: 'זיכרון, OOP ותכנון קוד',
    badge: 'פרק OOP',
    description: 'Stack מול Heap, פולימורפיזם ו-vtable ב-C++, מצביעים חכמים, Endianness, SOLID ו-LLD.',
    requiredPrevSolved: 0,
    colorVar: 'var(--level-7)',
    softVar: 'var(--level-7-soft)',
  },
  {
    id: 8,
    track: 'se',
    key: 'se-netsec',
    title: 'רשתות, DB ואבטחת מידע',
    badge: 'פרק Net/DB',
    description: 'DNS→TCP→TLS→HTTP, אינדקסי B-Tree, טרנזקציות ACID, הצפנה, Hashing ו-SQLi/XSS/CSRF.',
    requiredPrevSolved: 0,
    colorVar: 'var(--level-8)',
    softVar: 'var(--level-8-soft)',
  },
];

export const CATEGORIES = [
  { id: 'all', label: 'הכל' },
  { id: 'logic', label: 'היגיון' },
  { id: 'probability', label: 'הסתברות' },
  { id: 'strategy', label: 'אסטרטגיה' },
  { id: 'algorithmic', label: 'חשיבה אלגוריתמית' },
  { id: 'invariants', label: 'אינווריאנטים' },
  { id: 'estimation', label: 'אומדן ותכנון' },
  { id: 'os', label: 'מערכות הפעלה ומקביליות' },
  { id: 'oop', label: 'זיכרון ו-OOP' },
  { id: 'netsec', label: 'רשתות, DB ואבטחה' },
];

export function getCategoryLabel(categoryId) {
  const match = CATEGORIES.find((c) => c.id === categoryId);
  return match ? match.label : categoryId;
}

export function getLevelById(levelId) {
  return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
}

export function getLevelsByTrack(trackId) {
  return LEVELS.filter((l) => l.track === trackId);
}
