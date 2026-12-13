import { PRINCIPLES } from '../data/principles.js';
import { QUESTIONS } from '../data/questions.js';
import { icon } from '../components/icons.js';

export function renderPrinciplesView(container, { store, highlightId, onOpenQuestion, onToast }) {
  const cardsHtml = PRINCIPLES.map((p) => {
    const related = QUESTIONS.filter((q) => (q.principles || []).includes(p.id));
    const isHl = highlightId === p.id;

    const linksHtml = related
      .map((q) => {
        const unlocked = store.isLevelUnlocked(q.level, QUESTIONS);
        const solved = store.getQuestionProgress(q.id).status === 'solved';
        return `
          <button
            type="button"
            class="mini-q-link"
            data-principle-q="${q.id}"
            data-locked="${!unlocked}"
          >
            ${solved ? '✓ ' : ''}${!unlocked ? '🔒 ' : ''}${q.title}
          </button>
        `;
      })
      .join('');

    return `
      <article class="principle-card ${isHl ? 'is-highlighted' : ''}" id="principle-${p.id}">
        <div>
          <span class="principle-en" dir="ltr">${p.english}</span>
          <h2>${p.title}</h2>
        </div>
        <p class="principle-summary">${p.summary}</p>
        <div class="principle-detail">
          <strong>מתי לשלוף מהארגז:</strong> ${p.whenToUse}
        </div>
        <div class="principle-detail">
          <strong>דוגמה קצרה:</strong> ${p.example}
        </div>
        ${
          related.length > 0
            ? `
          <div>
            <span class="muted" style="font-size: 0.8rem; font-weight: 600;">שאלות שמתרגלות את העיקרון:</span>
            <div class="principle-questions">${linksHtml}</div>
          </div>
        `
            : ''
        }
      </article>
    `;
  }).join('');

  container.innerHTML = `
    <header class="page-intro">
      <h1>ארגז כלי החשיבה וההנדסה לראיונות</h1>
      <p>
        במקום לשנן פתרונות בעל-פה, רוב שאלות הראיונות נשענות על עקרונות חוזרים של חשיבה מתמטית, מקביליות, זיכרון ואבטחה.
        הצץ בהם לפני תרגול או כשאתה רוצה להבין איזה כלי עזר לפצח שאלה.
      </p>
    </header>

    <section class="principles-grid" aria-label="רשימת עקרונות חשיבה">
      ${cardsHtml}
    </section>
  `;

  container.querySelectorAll('[data-principle-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.principleQ;
      const isLocked = btn.dataset.locked === 'true';
      if (isLocked) {
        onToast('השאלה ברמה נעולה — הפעל "פתיחה חופשית" במסך הבית כדי לגשת אליה ישירות');
        return;
      }
      onOpenQuestion(qid);
    });
  });

  if (highlightId) {
    const target = container.querySelector(`#principle-${highlightId}`);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }
}
