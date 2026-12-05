import { QUESTIONS } from '../data/questions.js';
import { icon } from '../components/icons.js';
import { renderQrCodeSvg } from '../components/qrcode.js';

export function openSettingsModal(
  modalRoot,
  { store, deferredInstallPrompt, onClearInstallPrompt, onToast, onStateImported }
) {
  let confirmReset = false;

  function close() {
    modalRoot.innerHTML = '';
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') close();
  }

  function render() {
    const continueUrl = store.exportContinueUrl(QUESTIONS);
    const qrSvg = renderQrCodeSvg(continueUrl, { pixelSize: 184, quietZone: 3 });

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
        <div class="modal-sheet">
          <div class="modal-head">
            <h2 id="settings-modal-title">המשך במכשיר אחר, גיבוי והתקנה</h2>
            <button type="button" class="icon-btn" id="close-modal-btn" aria-label="סגור">
              ${icon('close', 'icon icon-sm')}
            </button>
          </div>

          <section class="modal-section">
            <h3>המשך מאיפה שהפסקת (Windows ↔ מאק ↔ נייד)</h3>
            <p>
              סרוק את קוד ה-QR במצלמת הנייד, או העתק את <strong>קישור ההמשך המהיר</strong> ושלח לעצמך (בוואטסאפ/מייל) לפתיחה ב-Windows — ההתקדמות ב-100 השאלות, רשימת החזרה והרצף ייטענו מיד בלי הרשמה!
            </p>

            <div class="qr-continue-box">
              <div class="qr-frame" aria-label="קוד QR לסריקה">${qrSvg}</div>
              <div class="qr-info">
                <input type="text" class="continue-url-input mono" id="continue-url-box" value="${continueUrl.replace(/"/g, '&quot;')}" readonly dir="ltr" />
                <div class="modal-btn-row">
                  <button type="button" class="btn btn-primary btn-sm" id="copy-continue-url-btn">
                    ${icon('copy', 'icon icon-sm')}
                    <span>העתק קישור המשך מהיר</span>
                  </button>
                  ${
                    navigator.share
                      ? `<button type="button" class="btn btn-subtle btn-sm" id="native-share-btn">שתף קישור</button>`
                      : ''
                  }
                </div>
                <span class="muted" style="font-size: 0.77rem;">קוד ה-QR נוצר מקומית בדפדפן שלך — 100% פרטי ועובד גם אופליין.</span>
              </div>
            </div>
          </section>

          <section class="modal-section">
            <h3>שחזור התקדמות מקישור, קוד או קובץ גיבוי</h3>
            <p>הדבק קישור המשך, קוד (<span class="mono">PTZ3-...</span> / <span class="mono">PTZ1-...</span>) או טען קובץ JSON מלא (כולל טיוטות):</p>
            <textarea class="transfer-textarea" id="import-code-box" placeholder="הדבק כאן קישור המשך או קוד גיבוי..." dir="ltr"></textarea>
            <div class="modal-btn-row">
              <button type="button" class="btn btn-outline btn-sm" id="import-text-btn">
                ${icon('upload', 'icon icon-sm')}
                <span>שחזר מהטקסט</span>
              </button>
              <button type="button" class="btn btn-subtle btn-sm" id="download-json-btn">
                ${icon('download', 'icon icon-sm')}
                <span>הורד גיבוי מלא (JSON)</span>
              </button>
              <label class="btn btn-subtle btn-sm" style="cursor: pointer;">
                ${icon('upload', 'icon icon-sm')}
                <span>טען קובץ JSON</span>
                <input type="file" id="import-file-input" accept=".json,application/json" style="display: none;" />
              </label>
            </div>
          </section>

          <section class="modal-section">
            <h3>התקנה כאפליקציה (PWA)</h3>
            <p>
              באייפון (Safari) ← כפתור <strong>שתף</strong> ← <strong>הוסף למסך הבית</strong>.
              באנדרואיד או Windows (Chrome/Edge) ← לחץ על סמל <strong>התקן אפליקציה</strong> בשורת הכתובת.
            </p>
            ${
              deferredInstallPrompt
                ? `
              <div class="modal-btn-row">
                <button type="button" class="btn btn-primary btn-sm" id="pwa-install-btn">
                  ${icon('download', 'icon icon-sm')}
                  <span>התקן את "פיצוח" עכשיו</span>
                </button>
              </div>
            `
                : ''
            }
          </section>

          <section class="modal-section">
            <h3>איפוס מלא</h3>
            <p>מחיקת כל ההתקדמות, הרצף והטיוטות מהמכשיר הנוכחי.</p>
            <div class="modal-btn-row">
              ${
                !confirmReset
                  ? `<button type="button" class="btn btn-ghost btn-sm" id="ask-reset-btn" style="color: var(--danger);">אפס את כל ההתקדמות</button>`
                  : `
                <button type="button" class="btn btn-sm" id="confirm-reset-btn" style="background: var(--danger); color: #fff;">כן, מחק הכל לצמיתות</button>
                <button type="button" class="btn btn-subtle btn-sm" id="cancel-reset-btn">ביטול</button>
              `
              }
            </div>
          </section>
        </div>
      </div>
    `;

    modalRoot.querySelector('#close-modal-btn').addEventListener('click', close);
    modalRoot.querySelector('#modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') close();
    });

    const installBtn = modalRoot.querySelector('#pwa-install-btn');
    if (installBtn && deferredInstallPrompt) {
      installBtn.addEventListener('click', async () => {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        onClearInstallPrompt();
        close();
      });
    }

    modalRoot.querySelector('#copy-continue-url-btn').addEventListener('click', async () => {
      const box = modalRoot.querySelector('#continue-url-box');
      try {
        await navigator.clipboard.writeText(box.value);
        onToast('קישור ההמשך הועתק ללוח!');
      } catch {
        box.select();
        document.execCommand('copy');
        onToast('קישור ההמשך הועתק!');
      }
    });

    const shareBtn = modalRoot.querySelector('#native-share-btn');
    if (shareBtn && navigator.share) {
      shareBtn.addEventListener('click', () => {
        navigator
          .share({
            title: 'פיצוח — קישור המשך אימון',
            text: 'המשך את התקדמות האימון בפיצוח מהמכשיר השני:',
            url: continueUrl,
          })
          .catch(() => {});
      });
    }

    modalRoot.querySelector('#download-json-btn').addEventListener('click', () => {
      const blob = new Blob([store.exportPayload()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pitzuach-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast('קובץ הגיבוי המלא הורד בהצלחה');
    });

    modalRoot.querySelector('#import-text-btn').addEventListener('click', () => {
      const raw = modalRoot.querySelector('#import-code-box').value;
      try {
        store.importFromText(raw, QUESTIONS);
        onToast('ההתקדמות שוחזרה בהצלחה!');
        close();
        onStateImported();
      } catch (err) {
        onToast(`שגיאה בשחזור: ${err.message}`);
      }
    });

    modalRoot.querySelector('#import-file-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          store.importFromText(String(reader.result || ''), QUESTIONS);
          onToast('ההתקדמות שוחזרה מקובץ הגיבוי!');
          close();
          onStateImported();
        } catch (err) {
          onToast(`קובץ הגיבוי אינו תקין: ${err.message}`);
        }
      };
      reader.readAsText(file);
    });

    const askReset = modalRoot.querySelector('#ask-reset-btn');
    if (askReset) {
      askReset.addEventListener('click', () => {
        confirmReset = true;
        render();
      });
    }

    const cancelReset = modalRoot.querySelector('#cancel-reset-btn');
    if (cancelReset) {
      cancelReset.addEventListener('click', () => {
        confirmReset = false;
        render();
      });
    }

    const doReset = modalRoot.querySelector('#confirm-reset-btn');
    if (doReset) {
      doReset.addEventListener('click', () => {
        store.resetAll();
        onToast('כל ההתקדמות אופסה');
        close();
        onStateImported();
      });
    }
  }

  document.addEventListener('keydown', onKeyDown);
  render();
}
