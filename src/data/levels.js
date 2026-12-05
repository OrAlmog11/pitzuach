export const LEVELS = [
  {
    id: 1,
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
    key: 'expert',
    title: 'ראיון בכיר ומומחה',
    badge: 'רמה 5',
    description: 'מחזורים בתמורות, אנטרופיה, ידע משותף, אינווריאנטים מתקדמים ואלגוריתמי שיא לראיונות קשים.',
    requiredPrevSolved: 8,
    colorVar: 'var(--level-5)',
    softVar: 'var(--level-5-soft)',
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
];

export function getCategoryLabel(categoryId) {
  const match = CATEGORIES.find((c) => c.id === categoryId);
  return match ? match.label : categoryId;
}

export function getLevelById(levelId) {
  return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
}
