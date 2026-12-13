export const SE_OS_QUESTIONS = [
  /* ==========================================================================
     1. Process vs Thread
     ========================================================================== */
  {
    id: 'process-vs-thread',
    level: 6,
    order: 1,
    title: 'Process מול Thread: מה משותף ומה פרטי בזיכרון?',
    subtitle: 'בידוד מרחבי כתובות, שיתוף Heap וקריסות — שאלת החובה בכל ראיון מערכות הפעלה',
    category: 'os',
    estimatedMinutes: 10,
    principles: ['memory-abstraction', 'concurrency-safety'],
    prompt:
      'מראיין שואל אותך: "מה ההבדל המהותי בין Process (תהליך) לבין Thread (תהליכון) ברמת מערכת ההפעלה והזיכרון? אילו משאבים משותפים לכל ה-Threads באותו Process ואילו משאבים פרטיים לכל Thread? לבסוף — למה דפדפן מודרני מפריד טאבים ל-Processes נפרדים ולא רק ל-Threads?"',
    clarifications: [
      'מערכת ההפעלה מתייחסת ל-Process כיחידת ההקצאה והבידוד (מרחב כתובות ומשאבים), ול-Thread כיחידת התזמון והביצוע על ליבת המעבד.',
      'האם הדיון הוא על Kernel-Level Threads (כמו pthreads ב-Linux / Windows Threads) ולא על סיבים ב-User Space? כן — אלו ה-Threads הסטנדרטיים שמערכת ההפעלה מתזמנת.',
    ],
    hints: [
      'חשוב על מפת הזיכרון של תוכנית רצה (Text/Code, Data/Globals, Heap, Stack) ועל מצב המעבד (Registers, Program Counter). אילו מהם חייבים להיות עצמאיים כדי ששני מסלולי ביצוע יוכלו לרוץ בו-זמנית בקוד שונה?',
      'שני Threads יכולים לקרוא לפונקציות שונות באותו רגע ולכן לכל אחד חייבים להיות Call Stack פרטי, אוגרים (Registers) ו-Program Counter פרטי — אך הם רואים בדיוק את אותו Heap, אותם משתנים גלובליים ואותם File Descriptors.',
      'חשוב על בידוד תקלות (Fault Isolation) ואבטחה: מה קורה כש-Thread אחד מבצע גישה למצביע לא חוקי (Segfault) או נפרץ בידי קוד זדוני, לעומת Process נפרד עם טבלת דפים (Page Table) משלו?',
    ],
    checkpoints: [
      {
        prompt: 'שני Threads רצים בתוך אותו Process. Thread 1 מקצה אובייקט ב-Heap באמצעות malloc/new ומעביר את הכתובת ל-Thread 2, ובמקביל מגדיר משתנה מקומי int local = 5 בפונקציה שלו. מה נכון?',
        options: [
          {
            label: 'לשני ה-Threads יש גישה ישירה לאובייקט ב-Heap (מרחב כתובות וירטואלי משותף), אך לכל Thread יש Stack פרטי משלו למשתנים מקומיים ושרשרת קריאות.',
            isCorrect: true,
            feedback:
              'מדויק! ה-Heap, מקטע הקוד (Text), המשתנים הגלובליים (Data/BSS) וטבלת הקבצים הפתוחים (File Descriptors) משותפים לכל ה-Threads בתהליך. לעומת זאת, ה-Stack, האוגרים ומונה הפקודות (PC/RIP) פרטיים לכל Thread.',
          },
          {
            label: 'לכל Thread יש Heap נפרד משלו, ולכן חייבים להעתיק את האובייקט דרך Pipe או Socket.',
            isCorrect: false,
            feedback:
              'הפוך! Pipe ו-Socket (IPC) דרושים לתקשורת בין Processes נפרדים כי לכל Process יש מרחב כתובות וירטואלי מבודד. בתוך אותו Process ה-Heap משותף ישירות (ולכן גם דורש סנכרון!).',
          },
          {
            label: 'ה-Stack משותף לכל ה-Threads ורק האוגרים פרטיים.',
            isCorrect: false,
            feedback:
              'אילו ה-Stack היה משותף, קריאה לפונקציה ב-Thread 1 הייתה דורסת את כתובות החזרה והמשתנים המקומיים של Thread 2! לכל Thread מוקצה Stack פרטי משלו בתוך מרחב הכתובות של התהליך.',
          },
        ],
      },
      {
        prompt: 'מה קורה ב-Linux/Windows אם Thread אחד בתוך Process קורס עם Segmentation Fault (גישה לכתובת NULL) ולא תופס אות חריג?',
        options: [
          {
            label: 'רק ה-Thread הבעייתי נסגר, ושאר ה-Threads ב-Process ממשיכים לרוץ כרגיל.',
            isCorrect: false,
            feedback:
              'טעות קלאסית בראיונות! מכיוון שכל ה-Threads חולקים את אותו מרחב זיכרון (וייתכן שה-Heap כבר הושחת), מערכת ההפעלה שולחת SIGSEGV והורגת את כל ה-Process על כל ה-Threads שבו.',
          },
          {
            label: 'כל ה-Process כולו מתרסק ונסגר, כי אין גבול בידוד זיכרון בין Threads באותו Process.',
            isCorrect: true,
            feedback:
              'בדיוק! זו הסיבה שדפדפנים (כמו Chrome/Firefox) מבודדים אתרים ב-Processes נפרדים: קריסה או פרצת זיכרון בטאב אחד לא מפילה את שאר הטאבים ולא חושפת את הזיכרון שלהם.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Process הוא יחידת בידוד עם מרחב כתובות וירטואלי ו-Page Table משלה; Thread הוא יחידת ביצוע קלה בתוך Process החולקת Heap, קוד, משתנים גלובליים ו-File Descriptors, אך מחזיקה Stack, Registers ו-Program Counter פרטיים.',
      naiveApproach:
        'לומר רק ש"Thread הוא Process קטן ומהיר יותר" בלי לפרט את מפת הזיכרון (מה משותף ומה פרטי), את ההבדל בטבלאות הדפים ואת המחיר של בידוד תקלות ואבטחה.',
      visual: {
        type: 'cards',
        title: 'מפת משאבים בתוך Process רב-תהליכוני: משותף מול פרטי',
        items: [
          {
            top: 'משותף לכל ה-Threads',
            main: 'Heap + Code + Globals',
            bottom: 'אותו מרחב כתובות וירטואלי (Page Table אחד) — תקשורת מיידית דרך הזיכרון, אך חובה לסנכרן!',
            tone: 'accent',
          },
          {
            top: 'משותף לכל ה-Threads',
            main: 'File Descriptors ו-Sockets',
            bottom: 'קבצים פתוחים, חיבורי רשת, PID והרשאות מערכת משותפים לתהליך כולו.',
            tone: 'warm',
          },
          {
            top: 'פרטי לכל Thread',
            main: 'Stack + TLS',
            bottom: 'משתנים מקומיים, פרמטרים וכתובות חזרה מפונקציות + Thread-Local Storage נפרד.',
            tone: 'success',
          },
          {
            top: 'פרטי לכל Thread',
            main: 'Registers + PC (RIP) + State',
            bottom: 'מצב אוגרי המעבד, הפקודה הבאה לביצוע ומצב התזמון (Running / Ready / Blocked).',
            tone: 'success',
          },
        ],
        caption:
          'יצירת Thread והחלפה בין Threads באותו Process זולות יותר כי אין צורך לבנות Page Table חדש או להחליף מרחב כתובות (CR3).',
      },
      steps: [
        {
          title: 'הגדרת הליבה: בידוד (Process) מול ביצוע (Thread)',
          body: 'Process הוא קונטיינר של משאבים שמערכת ההפעלה מבודדת באמצעות זיכרון וירטואלי (Page Table נפרד). Thread הוא זרם ביצוע בתוך הקונטיינר הזה — יחידת העבודה שה-Scheduler משבץ על ליבות המעבד.',
        },
        {
          title: 'מה משותף ומה פרטי בזיכרון?',
          body: 'משותף בין Threads באותו Process: מקטע הקוד (Text), משתנים גלובליים וסטטיים (Data/BSS), ה-Heap, טבלת הקבצים והסוקטים הפתוחים (File Descriptors) וה-PID.\nפרטי לכל Thread: מחסנית קריאות (Stack), אוגרי המעבד (Registers), מונה הפקודות (Program Counter / RIP), מזהה Thread (TID) ו-Thread-Local Storage.',
        },
        {
          title: 'תקשורת, עלות יצירה ו-Context Switch',
          body: 'בין Threads התקשורת היא גישה ישירה לאותם משתנים ב-Heap (מהיר מאוד, אך חושף ל-Race Conditions). בין Processes חייבים מנגנון IPC (Pipes, Sockets, Shared Memory, Message Queues). בנוסף, החלפת הקשר בין Threads באותו Process אינה מחליפה Page Table ולכן פוגעת פחות ב-TLB.',
        },
        {
          title: 'למה דפדפנים ושרתים בוחרים לעיתים Multi-Process?',
          body: 'בידוד תקלות ואבטחה (Fault & Security Isolation): קריסת זיכרון ב-Thread אחד הורגת את כל התהליך, ובנוסף קוד זדוני ב-Thread אחד יכול לקרוא את כל ה-Heap של התהליך. הפרדה ל-Processes נפרדים (כמו Site Isolation בדפדפן) מבטיחה שטאב שקרס או נפרץ אינו משפיע על טאבים אחרים.',
        },
      ],
      interviewerLooksFor: [
        'דיוק במפת הזיכרון: הבחנה ברורה בין Shared (Heap, Code, Globals, FDs) ל-Private (Stack, Registers, PC/SP).',
        'הבנת הטרייד-אוף הארכיטקטוני: ביצועים ושיתוף זיכרון מהיר (Threads) מול בידוד תקלות, אבטחה ויציבות (Processes).',
      ],
      commonMistakes: [
        'לטעון ש-Threads אינם יכולים לגשת זה ל-Stack של זה ברמת החומרה — למעשה ה-Stacks יושבים באותו מרחב כתובות וירטואלי, ולכן מצביע שגוי מ-Thread אחד יכול אפילו להשחית Stack של Thread אחר (ה"פרטיות" היא לוגית, לא בידוד חומרתי כמו בין Processes).',
        'לשכוח ש-File Descriptors וחיבורי רשת משותפים לכל ה-Threads — סגירת קובץ או Socket ב-Thread אחד סוגרת אותו לכל שאר ה-Threads.',
      ],
      followUp: {
        question: 'ב-Linux, אם Process של 4GB קורא ל-fork(), האם מערכת ההפעלה מעתיקה מיד 4GB של זיכרון פיזי?',
        answer:
          'לא! מערכת ההפעלה משתמשת ב-Copy-on-Write (CoW): היא משכפלת רק את טבלת הדפים (Page Table) ומסמנת את כל הדפים המשותפים כ-Read-Only. רק ברגע שהאב או הבן מנסים לכתוב לדף מסוים, נוצר Page Fault והקרנל מעתיק אך ורק את אותו דף בודד של 4KB — מה שהופך fork()+exec() למהיר מאוד.',
      },
    },
  },

  /* ==========================================================================
     2. Deadlock & Coffman's 4 Conditions (with deadlock-sim visualizer)
     ========================================================================== */
  {
    id: 'deadlock-four-conditions',
    level: 6,
    order: 2,
    title: 'Deadlock: ארבעת התנאים של קופמן ואיך מונעים קיפאון',
    subtitle: 'מעגל המתנה אינסופי בין מנעולים, 4 תנאים הכרחיים ופתרון Lock Ordering',
    category: 'os',
    estimatedMinutes: 12,
    principles: ['concurrency-safety', 'invariant'],
    visualizerId: 'deadlock-sim',
    prompt:
      'במערכת בנקאית כתבת פונקציה transfer(from, to, amount) שנועלת את המנעול של חשבון from ואז את המנעול של חשבון to. ברגע ששני Threads מריצים במקביל transfer(A, B, 100) ו-transfer(B, A, 50) — המערכת קופאת לנצח! מהם ארבעת התנאים ההכרחיים (תנאי קופמן) להיווצרות Deadlock, ומה הפתרון המעשי והנקי ביותר למנוע את הקיפאון?',
    clarifications: [
      'כדי לשמור על עקביות היתרות, חייבים לנעול את שני החשבונות בזמן ההעברה כך שאף Thread אחר לא יקרא מצב ביניים (שבו הכסף ירד מ-A אך טרם נכנס ל-B).',
      'אין דרישה לשינוי המנעולים עצמם לסוג אחר — אפשר להישאר עם Mutex רגיל לכל חשבון ולפתור זאת בפרוטוקול הנעילה.',
    ],
    hints: [
      'עקוב אחרי התזמון המסוכן (אפשר גם לנסות בסימולטור למעלה!): T1 נועל את A, ואז מתבצע Context Switch. T2 נועל את B. מה קורה בצעד הבא של כל אחד מהם?',
      'כדי שייווצר Deadlock, חייבים להתקיים יחד 4 תנאים (Coffman Conditions): בלעדיות (Mutual Exclusion), החזק והמתן (Hold & Wait), ללא הפקעה (No Preemption), והמתנה מעגלית (Circular Wait). שבירת *אחד* מהם מספיקה כדי למנוע Deadlock לחלוטין!',
      'איך שוברים את תנאי "המתנה מעגלית" (Circular Wait) ב-transfer(from, to)? הגדר סדר גלובלי חד-משמעי על כל המנעולים (למשל לפי account.id העולה) וחייב כל Thread לנעול תמיד קודם את המזהה הקטן ואז את הגדול!',
    ],
    checkpoints: [
      {
        prompt: 'איזה מארבעת תנאי קופמן נשבר כאשר כל ה-Threads במערכת מחויבים לנעול תמיד את המנעול בעל המזהה הנמוך יותר קודם (Lock Ordering: תמיד A לפני B)?',
        options: [
          {
            label: 'Mutual Exclusion (בלעדיות על המשאב)',
            isCorrect: false,
            feedback: 'המנעולים עדיין בלעדיים — רק Thread אחד יכול להחזיק ב-A או ב-B בכל רגע.',
          },
          {
            label: 'Circular Wait (המתנה מעגלית)',
            isCorrect: true,
            feedback:
              'בדיוק! אם כל קשת בגרף ההמתנה עוברת ממנעול עם מספר נמוך למנעול עם מספר גבוה יותר, הגרף הוא בהכרח DAG (א-ציקלי) — ולכן לא יכול להיווצר בו מעגל לעולם!',
          },
          {
            label: 'No Preemption (אי-הפקעה של מנעול)',
            isCorrect: false,
            feedback: 'אנחנו לא לוקחים מנעול בכוח מ-Thread שמחזיק בו — אלא מבטיחים שאף מעגל לא ייווצר מלכתחילה.',
          },
        ],
      },
      {
        prompt: 'מפתח הציע: "כדי להימנע מ-Deadlock ב-transfer(A, B), נשתמש ב-try_lock() עם Timeout, ואם נכשלים נשחרר את המנעול הראשון וננסה מיד שוב בלולאה". איזה סיכון חדש עלול להופיע אם לא מוסיפים השהיה אקראית (Jitter)?',
        options: [
          {
            label: 'Livelock — שני ה-Threads עלולים לנעול, להיכשל, לשחרר ולנסות שוב בסנכרון מושלם בלי להתקדם לעולם!',
            isCorrect: true,
            feedback:
              'חד ומדויק! ב-Deadlock ה-Threads ישנים וחסומים (0% CPU); ב-Livelock הם פעילים ושורפים CPU במעגלי ניסיונות חוזרים בלי התקדמות. הפתרון: Randomized Exponential Backoff — או פשוט Lock Ordering שמונע את הבעיה דטרמיניסטית.',
          },
          {
            label: 'Deadlock חמור יותר, כי try_lock() נועל שני מנעולים יחד',
            isCorrect: false,
            feedback: 'להפך — שחרור המנעול בכישלון שובר את Hold & Wait / No Preemption ולכן מונע Deadlock קלאסי, אבל חושף ל-Livelock.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Deadlock דורש 4 תנאים במקביל (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait). הפתרון הנקי ביותר הוא Lock Ordering — אכיפת סדר נעילה גלובלי קבוע (למשל לפי מזהה החשבון העולה) ששובר את Circular Wait מתמטית.',
      naiveApproach:
        'לנעול לפי סדר הפרמטרים בפונקציה (from ואז to) או להסתפק במנעול גלובלי יחיד לכל הבנק (שמונע Deadlock אך מחסל את כל המקביליות בין זוגות חשבונות זרים!).',
      visual: {
        type: 'cycle',
        title: 'גרף המתנה: מעגל Deadlock מול שבירת המעגל ב-Lock Ordering',
        loops: [
          {
            label: 'מצב Deadlock (T1: A→B, T2: B→A) — מעגל המתנה סגור!',
            tone: 'danger',
            closed: true,
            nodes: ['T1 (מחזיק A)', 'ממתין ל-Lock B', 'T2 (מחזיק B)', 'ממתין ל-Lock A'],
          },
          {
            label: 'Lock Ordering (כולם נועלים A לפני B) — אין מעגל, T1 מסיים ואז T2',
            tone: 'success',
            closed: false,
            nodes: ['T1 נועל A', 'T1 נועל B', 'T1 משחרר A,B', 'T2 נועל A → B ✓'],
          },
        ],
        caption:
          'אינווריאנט של Lock Ordering: בכל מעבר ממנעול מוחזק למנעול מבוקש מתקיים id(held) < id(requested) — יחס סדר חזק שאינו מאפשר מעגל!',
      },
      steps: [
        {
          title: 'ארבעת התנאים של קופמן (Coffman Conditions)',
          body: 'Deadlock יכול לקרות אם ורק אם מתקיימים ארבעתם בו-זמנית:\n1. Mutual Exclusion — לפחות משאב אחד בלעדי (רק Thread אחד מחזיק בו).\n2. Hold and Wait — Thread מחזיק במשאב אחד וממתין למשאב נוסף.\n3. No Preemption — לא ניתן להפקיע משאב בכוח מ-Thread שמחזיק בו.\n4. Circular Wait — קיימת שרשרת מעגלית של Threads שכל אחד ממתין למשאב שמחזיק הבא אחריו.',
        },
        {
          title: 'איך שוברים כל תנאי (ומה עובד בפועל בהנדסת תוכנה)',
          body: 'אי אפשר לבטל Mutual Exclusion על נתון שדורש עדכון אטומי. ביטול Hold & Wait (נעילת כל המשאבים מראש יחד, למשל עם std::scoped_lock) יעיל כשיודעים מראש את כל המנעולים. ביטול No Preemption נעשה דרך try_lock() + שחרור + Random Backoff. אבל הכלי האוניברסלי והנקי ביותר הוא שבירת Circular Wait.',
        },
        {
          title: 'Lock Ordering ב-transfer(from, to)',
          body: 'מגדירים סדר גלובלי קבוע על כל החשבונות (למשל לפי account.id, או לפי כתובת הזיכרון). לפני הנעילה: first = min(from, to), second = max(from, to). נועלים תמיד first ואז second (ובודקים גם את מקרה הקצה from == to כדי לא לנעול אותו Mutex פעמיים — Self-Deadlock!).',
        },
        {
          title: 'הוכחת נכונות באמצעות אינווריאנט',
          body: 'נניח בשלילה שנוצר מעגל המתנה T1 → T2 → ... → Tk → T1. אם כל Thread המבקש מנעול חדש בעודו מחזיק במנעול ישן מקיים תמיד id(מוחזק) < id(מבוקש), נקבל שרשרת אי-שוויונים חזקים id1 < id2 < ... < idk < id1 — סתירה! לכן מעגל המתנה בלתי אפשרי מתמטית.',
        },
      ],
      interviewerLooksFor: [
        'שליטה מדויקת ב-4 התנאים של קופמן והבנה שמספיק לשבור תנאי *אחד* כדי להוכיח חופש מ-Deadlock.',
        'זיהוי מקרה הקצה של Self-Deadlock (כאשר from == to באותו Thread עם Mutex לא-רקורסיבי) וההבדל בין Deadlock, Livelock ו-Starvation.',
      ],
      commonMistakes: [
        'להציע מנעול גלובלי אחד לכל ההעברות בבנק כפתרון אופטימלי — זה פותר Deadlock במחיר הפיכת כל המערכת לסידרתית (טעות ביצועים קשה).',
        'לשכוח מה קורה ב-transfer(A, A, 50): נעילה כפולה של אותו Mutex שאינו Recursive תגרום ל-Thread להיתקע מול עצמו!',
      ],
      followUp: {
        question: 'מה ההבדל בין Deadlock, Livelock ו-Starvation — ותן דוגמה אמיתית ל-Starvation?',
        answer:
          'ב-Deadlock ה-Threads חסומים וממתינים זה לזה לנצח (אין שינוי מצב). ב-Livelock ה-Threads משנים מצב ללא הפסקה (למשל נועלים ומשחררים בסנכרון) אך לא מתקדמים. ב-Starvation המערכת כולה מתקדמת, אבל Thread מסוים (למשל Writer במנעול Readers-Writer עם עדיפות לקוראים, או Thread בעדיפות נמוכה ב-Scheduler) נדחק שוב ושוב ולא מקבל תור לעולם.',
      },
    },
  },

  /* ==========================================================================
     3. Mutex vs Semaphore
     ========================================================================== */
  {
    id: 'mutex-vs-semaphore',
    level: 6,
    order: 3,
    title: 'Mutex מול Semaphore: בעלות על מנעול, הגבלת מקביליות ומתי בוחרים כל אחד',
    subtitle: 'למה Binary Semaphore הוא לא Mutex — ואיך Priority Inversion מפילה מערכות אמיתיות',
    category: 'os',
    estimatedMinutes: 10,
    principles: ['concurrency-safety', 'defense-in-depth'],
    prompt:
      'מראיין מבקש: "הסבר את ההבדל העמוק בין Mutex לבין Semaphore. הרבה מועמדים אומרים ש-Mutex הוא פשוט Binary Semaphore (סמפור עם ערך 0 או 1) — למה האמירה הזו לא מדויקת, ומתי נבחר בכל אחד מהם במערכת אמיתית?"',
    clarifications: [
      'אנו מתייחסים ל-Mutex ול-Counting/Binary Semaphore סטנדרטיים ברמת מערכת ההפעלה (POSIX pthread_mutex / sem_t או המקבילים בשפות שונות).',
      'שימו לב לשתי בעיות שונות לגמרי במקביליות: (1) הגנה בלעדית על נתון משותף, ו-(2) תיאום/איתות או הגבלת מכסה של משאבים זהים.',
    ],
    hints: [
      'שאל את עצמך: מי רשאי לשחרר (unlock) Mutex לעומת מי רשאי להעלות (signal / post) Semaphore?',
      'ל-Mutex יש מושג של בעלות (Ownership): רק ה-Thread שנעל אותו רשאי לשחרר אותו. ל-Semaphore אין בעלים — זהו מונה אטומי שמשמש לאיתות (Thread א׳ יכול לעשות wait ו-Thread ב׳ יעשה signal!).',
      'מה קורה במערכת זמן אמת כש-Thread בעדיפות נמוכה מחזיק מנעול ו-Thread בעדיפות גבוהה מחכה לו (Priority Inversion)? איך ידיעת ה"בעלים" מאפשרת למערכת ההפעלה לפתור זאת?',
    ],
    checkpoints: [
      {
        prompt: 'מהו ההבדל הקריטי ביותר בין Mutex לבין Binary Semaphore (שערכו 0 או 1)?',
        options: [
          {
            label: 'בעלות (Ownership): רק ה-Thread שנעל את ה-Mutex רשאי לשחרר אותו, בעוד כל Thread (ואפילו Interrupt Handler) יכול לעשות signal/post ל-Semaphore.',
            isCorrect: true,
            feedback:
              'בול! זהו הלב של ההבדל: Mutex הוא מנגנון נעילה עם בעלים (Locking mechanism) להגנה על קטע קריטי, ואילו Semaphore הוא מנגנון איתות וספירת משאבים (Signaling mechanism) ללא בעלות.',
          },
          {
            label: 'Mutex תמיד משתמש ב-Busy Waiting (Spinning), ואילו Semaphore מרדים את ה-Thread.',
            isCorrect: false,
            feedback:
              'לא נכון — Mutex סטנדרטי במערכת ההפעלה (כמו pthread_mutex) מרדים את ה-Thread הממתין (או מבצע Spin קצרצר ואז ישן ב-futex). מה שמתואר כאן הוא Spinlock, לא Mutex.',
          },
          {
            label: 'אין שום הבדל פונקציונלי — זה רק שם שונה לאותו אובייקט.',
            isCorrect: false,
            feedback:
              'זו בדיוק המלכודת בראיון! הבדל הבעלות מאפשר ב-Mutex גם זיהוי שגיאות וגם Priority Inheritance למניעת Priority Inversion — מה שלא אפשרי ב-Semaphore.',
          },
        ],
      },
      {
        prompt: 'יש לך שרת עם Connection Pool של 10 חיבורים פתוחים לבסיס נתונים, ו-200 Threads שרוצים להריץ שאילתות. איזה פרימיטיב סנכרון מתאים להגבלת הגישה ל-10 Threads במקביל?',
        options: [
          {
            label: 'Mutex יחיד — כדי שכל אחד יחכה בתור.',
            isCorrect: false,
            feedback: 'Mutex מאפשר רק ל-Thread אחד להיכנס בכל רגע — כך תנצל רק חיבור אחד מתוך ה-10 ותאבד 90% מהתפוקה!',
          },
          {
            label: 'Counting Semaphore מאותחל ל-10 (בשילוב Mutex קצר להגנה על מבנה רשימת החיבורים עצמו).',
            isCorrect: true,
            feedback:
              'תשובה של מהנדס מנוסה! ה-Counting Semaphore (ערך התחלתי 10) אוכף את המכסה של 10 משאבים במקביל (wait מוריד ב-1, post מעלה ב-1), וה-Mutex מגן לרגע קצר על שליפת/החזרת האובייקט מה-Pool.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Mutex הוא מנגנון נעילה בעל בעלות (Ownership) להגנה בלעדית על קטע קריטי (ותומך ב-Priority Inheritance); Semaphore הוא מונה סנכרון ללא בעלות המשמש להגבלת מכסת משאבים (K במקביל) ולאיתות בין Threads שונים.',
      naiveApproach:
        'להגדיר Mutex כ"Semaphore עם 1" — הגדרה שמתעלמת ממושג הבעלות, מהיכולת של Thread אחר לשחרר Semaphore, ומבעיית Priority Inversion.',
      visual: {
        type: 'table',
        title: 'השוואה הנדסית: Mutex מול Binary Semaphore מול Counting Semaphore',
        headers: ['מאפיין', 'Mutex', 'Binary Semaphore (0/1)', 'Counting Semaphore (0..K)'],
        rows: [
          {
            cells: ['בעלות (Ownership)', 'כן — רק הנועל משחרר', 'לא — כל Thread מאותת', 'לא — כל Thread מאותת'],
            highlight: true,
          },
          ['מספר Threads במקביל', '1 בלבד', '1 (לתיאום/איתות)', 'עד K משאבים במקביל'],
          ['Priority Inheritance', 'נתמך (הקרנל יודע מי הבעלים)', 'לא ניתן (אין בעלים)', 'לא ניתן (אין בעלים)'],
          ['ייעוד מרכזי', 'הגנה על נתון / קטע קריטי', 'איתות (Thread A מסיים → B ממשיך)', 'הגבלת מכסה (Connection Pool / תור)'],
          ['שימוש מ-Interrupt / Thread אחר', 'אסור לשחרר מ-Thread אחר', 'מותר (דפוס Producer→Consumer)', 'מותר (העלאת מונה פריטים)'],
        ],
        caption:
          'כלל אצבע לראיון: מגן על נתונים משותפים? בחר Mutex. מתאם אירועים בין Threads או מגביל גישה ל-K משאבים? בחר Semaphore (או Condition Variable).',
      },
      steps: [
        {
          title: 'מנגנון נעילה (Mutex) מול מנגנון איתות ומכסה (Semaphore)',
          body: 'Mutex (Mutual Exclusion) מתפקד כמפתח לחדר שירותים: מי שנכנס ונועל מבפנים הוא היחיד שיכול לפתוח ולצאת. Semaphore הוא מונה אטומי עם שתי פעולות: wait/P (אם המונה > 0 הפחת ב-1 והמשך; אם 0 — הירדם) ו-signal/post/V (הגדל ב-1 והער ממתין אם יש).',
        },
        {
          title: 'למה בעלות (Ownership) כל כך חשובה?',
          body: 'מכיוון שה-Mutex יודע איזה Thread מחזיק בו:\n1. בטיחות קוד: ניסיון לשחרר Mutex מ-Thread אחר מוגדר כשגיאה (וניתן לתפוס אותו ב-Error-Checking Mutex).\n2. Priority Inheritance: אם Thread בעדיפות נמוכה (L) מחזיק ב-Mutex ו-Thread בעדיפות גבוהה (H) ממתין לו, מערכת ההפעלה מעלה זמנית את העדיפות של L לרמת H כדי ש-Thread בינוני (M) לא יעכב את שניהם (Priority Inversion — הבאג המפורסם בחללית Mars Pathfinder!). ב-Semaphore אין בעלים ולכן אי אפשר ליישם זאת.',
        },
        {
          title: 'מתי דווקא Semaphore עדיף (ואפילו הכרחי)?',
          body: '1. הגבלת מקביליות למשאב מרובה-עותקים (Counting Semaphore): למשל Pool של K חיבורי DB, הגבלת K הורדות מקבילות, או ספירת מקומות פנויים/מלאים ב-Bounded Buffer.\n2. איתות א-סימטרי (Signaling): Thread א׳ מחכה לאירוע (wait על סמפור שמתחיל ב-0), ו-Thread ב׳ או Interrupt Handler מעיר אותו כשהעבודה מוכנה (post). עם Mutex אי אפשר לעשות זאת.',
        },
        {
          title: 'שילוב נכון במערכות אמת',
          body: 'במערכת אמיתית מרבים לשלב ביניהם: למשל ב-Connection Pool, ה-Counting Semaphore (ערך K) מגביל את כמות המשתמשים הפעילים, ובתוך הגישה לרשימת החיבורים הפנויים נועלים Mutex קצרצר כדי להבטיח ששני Threads לא ישלפו את אותו מצביע חיבור.',
        },
      ],
      interviewerLooksFor: [
        'הדגשת מושג הבעלות (Ownership) כהבדל המהותי ביותר בין Mutex ל-Binary Semaphore.',
        'חיבור להשלכות מערכתיות: Priority Inversion ו-Priority Inheritance, והתאמה מדויקת למקרי שימוש אמיתיים.',
      ],
      commonMistakes: [
        'לומר ש"Binary Semaphore ו-Mutex זה אותו דבר בדיוק" — משפט שמסגיר הבנה שטחית.',
        'לחשוב ש-Counting Semaphore מאותחל ל-K מספיק לבדו להגנה על מבנה הנתונים הפנימי של ה-Pool — כש-K > 1, עדיין חובה להגן על המערך/תור הפנימי עם Mutex!',
      ],
      followUp: {
        question: 'מתי נעדיף Spinlock (לולאת המתנה פעילה עם אטומיות) על פני Mutex שמרדים את ה-Thread?',
        answer:
          'רק כאשר הקטע הקריטי קצרצר במיוחד (עשרות ננו-שניות — קצר יותר מעלות של שני Context Switches, שהם מיקרו-שניות!) ובמערכת מרובת-ליבות (בליבה בודדת Spinlock פשוט ישרוף את כל ה-Time Quantum עד הפסיקה). למשל בתוך הקרנל או ב-Interrupt Context שבו אסור לישון.',
      },
    },
  },

  /* ==========================================================================
     4. Race Condition in x++ & Atomics
     ========================================================================== */
  {
    id: 'race-condition-atomics',
    level: 6,
    order: 4,
    title: 'Race Condition ב-x++: למה הגדלה ב-1 מתפרקת ל-Load/Add/Store ומאבדת עדכונים?',
    subtitle: 'פקודה אחת בשפה עילית מול 3 פקודות מכונה, אטומיות חומרתית ומלכודת ה-volatile',
    category: 'os',
    estimatedMinutes: 10,
    principles: ['concurrency-safety', 'memory-abstraction'],
    prompt:
      'משתנה משותף int x = 0 מאותחל בזיכרון. שני Threads מריצים כל אחד לולאה שמבצעת x++ בדיוק 1,000,000 פעמים ללא נעילה. בסיום הריצה מצפים ל-2,000,000 — אבל בפועל מתקבלים ערכים כמו 1,342,819 שמשתנים בכל הרצה! למה זה קורה אפילו על מעבד בעל ליבה אחת, מהו הערך המינימלי התאורטי שיכול להתקבל, ואיך מתקנים זאת נכון (Mutex מול Atomic)?',
    clarifications: [
      'התנהגות זו נקראת Data Race / Lost Update, וב-C/C++ היא אף נחשבת Undefined Behavior (קומפיילר רשאי לבצע אופטימיזציות ששוברות לחלוטין את הקריאה/כתיבה).',
      'אנו מניחים שהקומפיילר לא מחק את הלולאה (כלומר כל איטרציה אכן קוראת ומעדכנת את x בזיכרון).',
    ],
    hints: [
      'פעולת x++ נראית כמו פעולה אחת בשפת C/Java/Python, אבל המעבד אינו מעלה ערך ישירות בזיכרון בצעד אטומי אחד — לאילו 3 פקודות אסמבלי בסיסיות היא מתפרקת?',
      'היא מתפרקת ל-Read-Modify-Write: (1) LOAD מ-RAM לאוגר, (2) ADD 1 באוגר, (3) STORE מהאוגר חזרה ל-RAM. מה קורה אם בין LOAD ל-STORE מתבצע Context Switch (או ליבה שנייה קוראת במקביל)?',
      'לתיקון יש שתי משפחות: (א) Mutex ברמת מערכת ההפעלה, ו-(ב) פעולות אטומיות ברמת החומרה (std::atomic / AtomicInteger) שממפות להוראת מעבד אטומית כמו LOCK XADD או Compare-And-Swap (CAS). למה volatile ב-C/C++/Java אינו פותר את הבעיה?',
    ],
    checkpoints: [
      {
        prompt: 'נניח ש-x = 0 ושני Threads מבצעים כל אחד x++ פעם אחת. מה רצף הפעולות שגורם לכך שערכו הסופי של x יהיה 1 במקום 2?',
        options: [
          {
            label: 'T1 קורא x=0 לאוגר, T2 קורא x=0 לאוגר (לפני ש-T1 כתב!), שניהם מחשבים 0+1=1, וכותבים 1 זה על גבי זה.',
            isCorrect: true,
            feedback:
              'בדיוק! זהו Lost Update קלאסי: התוצאה של אחד העדכונים נדרסת לחלוטין כי הקריאה, החישוב והכתיבה לא התבצעו כיחידה אחת בלתי ניתנת לחלוקה (Atomic).',
          },
          {
            label: 'המעבד מחשב 0+1 שגוי כששני Threads פועלים.',
            isCorrect: false,
            feedback: 'ה-ALU של כל ליבה מחשב 0+1=1 בצורה מושלמת; הבעיה היא ששני התהליכונים קראו עותק מיושן (stale) של x=0 לפני שהשני עדכן את הזיכרון.',
          },
        ],
      },
      {
        prompt: 'מפתח ב-C++ או ב-Java אומר: "נוסיף volatile int x = 0 וזה יתקן את ה-x++ בלי עלות של Mutex!". האם זה נכון?',
        options: [
          {
            label: 'כן — volatile מבטיח שהפעולה x++ תתבצע בצורה אטומית בין כל הליבות.',
            isCorrect: false,
            feedback:
              'מלכודת ראיונות מפורסמת! volatile (ב-Java) מבטיח רק נראות (Visibility) ומניעת סידור מחדש, וב-C/C++ הוא בכלל מיועד ל-Memory-Mapped I/O ואינו קשור ל-Threads! הוא *לעולם* לא הופך Read-Modify-Write (Load→Add→Store) לאטומי!',
          },
          {
            label: 'לא! volatile לא מספק אטומיות לרצף Load-Add-Store — עדיין יאבדו עדכונים. חייבים std::atomic / AtomicInteger או Mutex.',
            isCorrect: true,
            feedback:
              'מצוין! גם אם כל קריאה וכתיבה מגיעות מיד לזיכרון/מטמון, שתי ליבות עדיין יכולות לקרוא x=5 בו-זמנית ולכתוב 6 זו על גבי זו. חייבים פעולת Read-Modify-Write אטומית (כמו LOCK XADD / CAS) או נעילה.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'x++ היא פעולת Read-Modify-Write בת 3 שלבים (Load → Add → Store). שזירה (Interleaving) בין Threads גורמת לשניהם לקרוא את אותו ערך ישן ולדרוס זה את זה (Lost Update). מתקנים באמצעות std::atomic / AtomicInteger (אטומיות חומרתית) או Mutex.',
      naiveApproach:
        'להניח ששורת קוד בודדת היא אטומית, או להוסיף מילת מפתח volatile מתוך מחשבה שהיא הופכת פעולות לאטומיות.',
      visual: {
        type: 'timeline',
        title: 'שזירת פקודות (Interleaving) ב-x++ שגורמת לאיבוד עדכון (x=0 → x=1 במקום 2)',
        max: 8,
        unit: 't',
        tracks: [
          {
            label: 'Thread 1 (x++)',
            segments: [
              { start: 0, end: 2, text: 'LOAD x=0 → R1', tone: 'accent' },
              { start: 2, end: 4, text: 'ADD R1 = 1', tone: 'warm' },
              { start: 5, end: 7, text: 'STORE x ← 1', tone: 'danger' },
            ],
          },
          {
            label: 'Thread 2 (x++)',
            segments: [
              { start: 1, end: 3, text: 'LOAD x=0 → R2', tone: 'accent' },
              { start: 3, end: 5, text: 'ADD R2 = 1', tone: 'warm' },
              { start: 6, end: 8, text: 'STORE x ← 1 (דריסה!)', tone: 'danger' },
            ],
          },
          {
            label: 'הערך x ב-RAM',
            segments: [
              { start: 0, end: 5, text: 'x = 0', tone: 'muted' },
              { start: 5, end: 8, text: 'x = 1 (אבד +1!)', tone: 'danger' },
            ],
          },
        ],
        caption:
          'מכיוון ש-T2 ביצע LOAD לפני ש-T1 סיים STORE, שני התהליכונים מחשבים 0+1=1 וכותבים 1 לזיכרון — עדכון אחד נעלם לנצח.',
      },
      steps: [
        {
          title: 'פירוק x++ מתחת למכסה המנוע',
          body: 'בשפת מכונה (x86/ARM), הפקודה x++ מתורגמת לשלושה צעדים נפרדים:\n1. LOAD: טעינת ערך x מהזיכרון/מטמון לאוגר פרטי של ה-Thread (למשל R1).\n2. ADD: הגדלת האוגר ב-1 (R1 = R1 + 1).\n3. STORE: כתיבת הערך מהאוגר חזרה לכתובת x בזיכרון.',
        },
        {
          title: 'איך זה קורה גם בליבה אחת וגם בריבוי ליבות?',
          body: 'בליבה אחת: מערכת ההפעלה עלולה לבצע Preemptive Context Switch בדיוק אחרי ש-T1 עשה LOAD (ושומרת את האוגר שלו ב-TCB); T2 רץ, מקדם את x, וכש-T1 חוזר הוא כותב את הערך הישן מהאוגר שלו ודורס את העבודה של T2!\nבריבוי ליבות: שתי ליבות קוראות את x במקביל ל-L1 Cache שלהן ומבצעות את שלושת השלבים בו-זמנית.',
        },
        {
          title: 'שתי דרכי הפתרון: Mutex מול Atomic (Lock-Free)',
          body: '1. Mutex: עוטף את הקטע הקריטי כך שרק Thread אחד יבצע את כל 3 השלבים יחד. מתאים לקטעים קריטיים מורכבים (מספר משתנים או מבנה נתונים שלם), אך עלול לגרום ל-Context Switch.\n2. הוראות אטומיות (std::atomic<int>::fetch_add / AtomicInteger): מתורגמות להוראת חומרה יחידה כמו LOCK XADD ב-x86 או LDXR/STXR ב-ARM. החומרה נועלת את שורת המטמון (Cache Line Locking דרך פרוטוקול קוהרנטיות MESI) ומבצעת Read-Modify-Write בצעד אטומי מהיר בהרבה מ-Mutex!',
        },
        {
          title: 'חידת השיא: מהו הערך המינימלי התאורטי אחרי 2 מיליון הגדלות?',
          body: 'לא 1,000,000 — אלא 2! הנה תזמון "שטני": T1 קורא 0 וממתין; T2 רץ 999,999 פעמים (x=999,999); T1 כותב 1 (מוחק הכל!); T2 קורא 1 וממתין; T1 רץ את כל שאר 999,999 הפעמים (x=1,000,000); ולבסוף T2 כותב 2 (1+1)! זה מוכיח עד כמה שזירה לא מוגנת יכולה להיות הרסנית.',
        },
      ],
      interviewerLooksFor: [
        'פירוק מדויק ל-Load / Add / Store והבנה שהבעיה קיימת גם במעבד חד-ליבתי בגלל Preemption.',
        'הפרדה חדה בין volatile לבין atomic/Mutex והסבר איך אטומיות חומרתית עובדת (LOCK prefix / CAS / Cache Coherence).',
      ],
      commonMistakes: [
        'להגיד שהערך המינימלי הוא 1,000,000 ("במקרה הכי גרוע שניהם תמיד מתנגשים") — ולפספס את התזמון שמאפשר אפילו x = 2.',
        'להציע volatile כפתרון ל-Race Condition של x++.',
      ],
      followUp: {
        question: 'מהי פקודת Compare-And-Swap (CAS) ומהי בעיית ה-ABA באלגוריתמים Lock-Free?',
        answer:
          'CAS(addr, expected, newVal) בודקת אטומית: אם הערך ב-addr עדיין שווה ל-expected, החלף אותו ב-newVal והחזר הצלחה; אחרת היכשל ונסה שוב בלולאה. בעיית ה-ABA מתרחשת כש-Thread 1 קורא ערך A, נרדם, ובינתיים Thread 2 משנה A → B → A (למשל שחרור והקצאה מחדש של אותו מצביע בראש רשימה מקושרת): ה-CAS של T1 רואה שוב A ומצליח בטעות למרות שהמבנה השתנה! פותרים זאת עם מונה גרסה צמוד (Tagged Pointer / Version Counter).',
      },
    },
  },

  /* ==========================================================================
     5. Virtual Memory, Paging, Page Fault & TLB
     ========================================================================== */
  {
    id: 'virtual-memory-paging',
    level: 6,
    order: 5,
    title: 'זיכרון וירטואלי, Paging, Page Fault ו-TLB: איך תהליך "רואה" זיכרון רציף ומוגן?',
    subtitle: 'מסע של כתובת וירטואלית מהמעבד ל-RAM, למה טבלת הדפים היא רב-שכבתית וממה נוצר Thrashing',
    category: 'os',
    estimatedMinutes: 14,
    principles: ['memory-abstraction', 'defense-in-depth'],
    prompt:
      'כשאתה מריץ שתי תוכניות במקביל, ייתכן ששתיהן מדפיסות בדיוק את אותה כתובת מצביע 0x7fff1234 — ובכל זאת אינן דורסות זו את זו! תאר שלב אחר שלב מה קורה מרגע שהמעבד ניגש לכתובת וירטואלית ועד שהוא מקבל את הבית מ-RAM (כולל Paging, TLB ו-Page Fault), והסבר מדוע מערכות מודרניות משתמשות ב-Multi-Level Page Table במקום מערך שטוח אחד.',
    clarifications: [
      'מניחים ארכיטקטורה מודרנית של 64-bit (למשל x86-64 עם 48 סיביות כתובת וירטואלית) וגודל דף (Page) סטנדרטי של 4KB = 2¹² בתים.',
      'תרגום הכתובות מתבצע בחומרה על ידי יחידת ה-MMU (Memory Management Unit) במעבד, בעזרת טבלאות הדפים שמערכת ההפעלה מנהלת.',
    ],
    hints: [
      'פרק את הכתובת הווירטואלית לשני חלקים: מספר הדף הווירטואלי (VPN — Virtual Page Number) וההיסט בתוך הדף (Offset, בן 12 סיביות עבור דף של 4KB). איזה חלק מתורגם ואיזה חלק נשאר זהה?',
      'אם על כל גישה לזיכרון היינו צריכים לגשת קודם ל-Page Table ב-RAM (שהיא בעצמה בזיכרון!), כל גישה הייתה עולה פי 2–5! איזה מטמון חומרתי מהיר בתוך ה-MMU פותר את זה?',
      'חשב כמה זיכרון היה תופס מערך שטוח (Single-Level Page Table) עבור מרחב כתובות וירטואלי בן 48 סיביות עם דפי 4KB: כמה רשומות יש ב-2⁴⁸ / 2¹² = 2³⁶, וכמה זה שוקל ב-8 בתים לרשומה?!',
    ],
    checkpoints: [
      {
        prompt: 'מה קורה כאשר המעבד מתרגם כתובת וירטואלית ומקבל TLB Miss, אך הדף כן נמצא ב-RAM ומופיע כחוקי ב-Page Table?',
        options: [
          {
            label: 'ה-MMU מבצע Page Table Walk ב-RAM (או במטמון L1/L2/L3), טוען את התרגום ל-TLB וממשיך — ללא Page Fault וללא גישה לדיסק!',
            isCorrect: true,
            feedback:
              'דיוק מצוין! רבים מתבלבלים בין TLB Miss ל-Page Fault. TLB Miss הוא רק החמצת מטמון תרגום (עולה עשרות מחזורים); Page Fault קורה רק כשהדף עצמו אינו ממופה כרגע ב-RAM (או חסרת הרשאה).',
          },
          {
            label: 'נגרם Hard Page Fault ומערכת ההפעלה טוענת את הדף מחדש מהדיסק.',
            isCorrect: false,
            feedback:
              'לא! כל עוד ה-Valid/Present Bit ברשומת ה-Page Table הוא 1, הדף כבר יושב ב-RAM ואין שום Page Fault — פשוט מעדכנים את ה-TLB.',
          },
        ],
      },
      {
        prompt: 'למה x86-64 משתמשת ב-Page Table בן 4 רמות (Multi-Level) במקום טבלה שטוחה אחת לכל Process?',
        options: [
          {
            label: 'כי טבלה שטוחה ל-48 סיביות (2³⁶ דפים × 8B) הייתה דורשת 512GB זיכרון *לכל Process*! עץ רב-שכבתי מקצה תתי-טבלאות רק עבור אזורים שבשימוש בפועל.',
            isCorrect: true,
            feedback:
              'בול! תהליך טיפוסי משתמש רק בחלק זעיר ממרחב הכתובות (קוד, Stack, Heap). בטבלה רב-שכבתית (כמו עץ דליל), ענפים ריקים פשוט אינם מוקצים — ולכן הטבלה שוקלת רק עשרות KB במקום מאות GB!',
          },
          {
            label: 'כדי להאיץ את זמן התרגום ב-TLB Miss (4 גישות לזיכרון מהירות יותר מגישה אחת).',
            isCorrect: false,
            feedback:
              'הפוך! מבחינת זמן גישה ב-TLB Miss, 4 רמות הן דווקא *איטיות* יותר מגישה אחת — אנחנו משלמים את המחיר הזה (ומפצים עליו ב-TLB עם ~99% Hit Rate) כדי לחסוך מאות גיגה-בייט של זיכרון RAM!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'כל Process מקבל מרחב כתובות וירטואלי מבודד; ה-MMU מתרגם VPN→PFN דרך ה-TLB (מטמון מהיר) וב-Miss דרך Page Table רב-שכבתית (לחסכון בזיכרון). אם הדף לא ב-RAM נוצר Page Fault והקרנל טוען אותו או הורג תהליך חריג.',
      naiveApproach:
        'להגיד רק ש"זיכרון וירטואלי זה להשתמש בדיסק כשנגמר ה-RAM" — ולפספס את שתי הסיבות החשובות יותר: בידוד והגנה בין תהליכים, ורציפות לוגית ללא External Fragmentation.',
      visual: {
        type: 'flow',
        title: 'מסלול תרגום כתובת וירטואלית לכתובת פיזית (MMU)',
        nodes: [
          { title: 'כתובת וירטואלית', sub: 'VPN (מספר דף) | Offset (12b)', tone: 'accent' },
          { title: 'בדיקת TLB', sub: 'Hit (~1ns) → מסגרת פיזית מיד!', tone: 'success' },
          { title: 'Multi-Level Page Table', sub: 'ב-TLB Miss: הליכה ב-CR3 ב-RAM', tone: 'warm' },
          { title: 'מסגרת ב-RAM / Page Fault', sub: 'Present=1 → RAM | Present=0 → קרנל/דיסק', tone: 'danger' },
        ],
        note: 'ה-Offset (12 הסיביות התחתונות עבור דף 4KB) עובר ללא שינוי; רק ה-VPN מתורגם למספר המסגרת הפיזית (PFN).',
        caption:
          'אותה כתובת וירטואלית 0x7fff1234 בשני Processes מתרגמת דרך שני CR3 / Page Tables שונים לשתי מסגרות פיזיות נפרדות לחלוטין ב-RAM.',
      },
      steps: [
        {
          title: 'למה בכלל צריך זיכרון וירטואלי? (3 יתרונות ליבה)',
          body: '1. בידוד ואבטחה: לכל Process יש Page Table משלו, וכל רשומה (PTE) כוללת סיביות הרשאה (Read/Write/Execute/User-Kernel) — תהליך לא יכול לקרוא או לדרוס זיכרון של תהליך אחר או של הקרנל.\n2. אשליית רציפות: קוד ו-Heap נראים רציפים לוגית, בעוד פיזית ב-RAM הדפים מפוזרים בכל מסגרת פנויה (מחסל External Fragmentation).\n3. ניצול יעיל של RAM: Demand Paging (טעינת דפים רק בגישה ראשונה), Swap לדיסק, ושיתוף ספריות (Shared Libraries כמו libc ממופות פיזית פעם אחת בלבד למספר תהליכים!).',
        },
        {
          title: 'פירוק הכתובת והתפקיד של ה-TLB',
          body: 'דף של 4KB = 2¹² בתים ⇒ 12 הסיביות התחתונות הן ההיסט בתוך הדף (Offset), והסיביות העליונות הן ה-VPN. ה-MMU בודק תחילה ב-TLB (Translation Lookaside Buffer — מטמון אסוציאטיבי קטן ומהיר במעבד). ב-TLB Hit (מעל 99% מהמקרים) מקבלים מיד את ה-PFN במחזור שעון אחד ומשרשרים את ה-Offset.',
        },
        {
          title: 'Page Table Walk וסוגי Page Faults',
          body: 'ב-TLB Miss, החומרה הולכת בעץ ה-Page Table (החל מאוגר CR3) ב-RAM. אם הרשומה תקפה (Present=1) ובכפוף להרשאות R/W/X — מעדכנים את ה-TLB וניגשים ל-RAM.\nאם Present=0 נוצר Page Fault (חריגה לקרנל):\n• Soft (Minor) Fault: הדף כבר ב-RAM (למשל Copy-on-Write או Demand Zeroing) — מעדכנים מיפוי תוך מיקרו-שניות.\n• Hard (Major) Fault: הדף בדיסק (Swap/קובץ) — הקרנל משהה את ה-Thread, קורא מהדיסק (אלפי מיקרו-שניות!) ומעיר אותו.\n• Invalid Access: הכתובת לא מוקצית או הפרת הרשאה (כתיבה ל-Read-Only) → SIGSEGV!',
        },
        {
          title: 'Multi-Level Page Table (למה לא מערך שטוח)',
          body: 'במרחב כתובות של 48 סיביות ודפי 4KB יש 2³⁶ ≈ 68 מיליארד דפים. מערך שטוח של רשומות בנות 8 בתים היה תופס 512GB לכל Process! לכן x86-64 מחלקת את ה-VPN ל-4 רמות של 9 סיביות כל אחת (512 רשומות בטבלה של 4KB). ענפים שלא הוקצו כלל נשארים NULL ולא צורכים זיכרון.',
        },
      ],
      interviewerLooksFor: [
        'הפרדה נקייה בין TLB Miss (החמצת מטמון תרגום) לבין Soft/Hard Page Fault ו-Segfault.',
        'הבנה כמותית של הצורך ב-Multi-Level Page Table (החישוב 2³⁶ × 8B = 512GB) ושל סיביות ההרשאה ב-PTE.',
      ],
      commonMistakes: [
        'לבלבל בין TLB (מטמון *תרגומי כתובות*) לבין L1/L2 Data Cache (מטמון *תוכן הנתונים*).',
        'לטעון ש-Page Fault הוא תמיד שגיאה או תמיד קריאה איטית מהדיסק (שוכחים Demand Paging ו-Copy-on-Write).',
      ],
      followUp: {
        question: 'מהי תופעת Thrashing בזיכרון וירטואלי, ואיך Huge Pages (2MB/1GB) משפרים ביצועים?',
        answer:
          'Thrashing קורה כשסך ה-Working Set של התהליכים הפעילים גדול מה-RAM הפיזי: המערכת מוציאה דף לדיסק (Swap Out) ומיד נאלצת לטעון אותו חזרה (Hard Page Fault) — המעבד מבלה 99% מהזמן בהחלפת דפים וניצולת החישוב צונחת לאפס. Huge Pages (2MB במקום 4KB) מקטינים פי 512 את מספר הרשומות הנדרשות ב-TLB לכיסוי אותו זיכרון (כמו DB גדול) ומצמצמים דרמטית TLB Misses.',
      },
    },
  },

  /* ==========================================================================
     6. Context Switch Cost & Oversubscription
     ========================================================================== */
  {
    id: 'context-switch-cost',
    level: 6,
    order: 6,
    title: 'מה קורה ב-Context Switch ולמה 1,000 Threads על 8 ליבות מאטים את התוכנית?',
    subtitle: 'עלות ישירה מול עלות עקיפה (Cold Cache ו-TLB), CPU-bound מול I/O-bound וגודל Thread Pool אופטימלי',
    category: 'os',
    estimatedMinutes: 12,
    principles: ['memory-abstraction', 'fermi-decomposition'],
    prompt:
      'מפתח ג׳וניור כתב משימת עיבוד תמונות כבדה (CPU-bound) על שרת עם 8 ליבות. כדי "להאיץ את התוכנית", הוא פתח 1,000 Threads במקביל — וגילה שהתוכנית דווקא רצה *לאט יותר* מאשר עם 8 Threads! מה בדיוק קורה מתחת למכסה המנוע בזמן Context Switch, מה העלות הנסתרת שהכי כואבת לביצועים, וכמה Threads באמת כדאי להריץ?',
    clarifications: [
      'העבודה היא CPU-bound טהורה (חישוב אינטנסיבי בזיכרון בלי המתנה לדיסק או לרשת).',
      'על 8 ליבות פיזיות יכולים לרוץ במקביל לכל היותר 8 Threads באותו רגע נתון — כל שאר ה-992 ממתינים בתור ה-Scheduler.',
    ],
    hints: [
      'חלק את העלות של Context Switch לשתי קטגוריות: (1) העלות הישירה — מה הקרנל שומר ומשחזר בזמן המעבר? (2) העלות העקיפה — מה קורה ל-L1/L2 Cache של הליבה ברגע ש-Thread חדש מתחיל לרוץ עליה?',
      'העלות הישירה (שמירת אוגרים, PC, SP, החלפת TCB/Kernel Stack) היא רק כמה מיקרו-שניות (~1–5 μs). אבל העלות העקיפה — Cold Cache (הנתונים של ה-Thread החדש נדחקו מה-L1/L2 Cache וצריך לטעון אותם מחדש מ-RAM!) — יכולה לעלות פי 5–20 יותר!',
      'בנוסף להחלפות ההקשר, חשב את עלות הזיכרון של 1,000 Stacks, את עומס ה-Scheduler, ואת ההבדל בין משימה שהיא CPU-bound למשימה שהיא I/O-bound.',
    ],
    checkpoints: [
      {
        prompt: 'מהי לרוב העלות *הגדולה ביותר* שמאטה ביצועים כשמבצעים עשרות אלפי Context Switches בשנייה?',
        options: [
          {
            label: 'שמירת 16 האוגרים הכלליים של המעבד בזיכרון.',
            isCorrect: false,
            feedback: 'שמירה ושחזור של אוגרים לוקחים רק עשרות ננו-שניות עד מיקרו-שנייה בודדת — זו העלות הקטנה יחסית.',
          },
          {
            label: 'העלות העקיפה של Cold Cache (זיהום L1/L2 Cache, Branch Predictor ו-TLB) שגורמת לגל Cache Misses אחרי כל החלפה.',
            isCorrect: true,
            feedback:
              'תשובה של מומחה ביצועים! ה-Thread הנכנס מוצא L1/L2 Cache מלא בנתונים של ה-Thread הקודם, ולכן מבלה עשרות מיקרו-שניות בהמתנה ל-RAM עד שהמטמון "מתחמם" מחדש — רק כדי שיוחלף שוב!',
          },
          {
            label: 'פתיחה וסגירה מחדש של ה-Heap של התהליך.',
            isCorrect: false,
            feedback: 'ה-Heap משותף ולא נפתח או נסגר בהחלפת Threads.',
          },
        ],
      },
      {
        prompt: 'מהו גודל ה-Thread Pool המומלץ למשימת חישוב טהורה (CPU-bound) על מכונה עם 8 ליבות?',
        options: [
          {
            label: 'בסביבות מספר הליבות (8, או 8–9) — כדי למקסם מקביליות ולמזער Context Switches.',
            isCorrect: true,
            feedback:
              'בדיוק! ברגע שיש 8 Threads פעילים על 8 ליבות, המעבד כבר ב-100% ניצולת. כל Thread נוסף לא מוסיף כוח חישוב — אלא רק מוסיף Context Switches, Cache Evictions וצריכת Stack.',
          },
          {
            label: 'לפחות פי 10 ממספר הליבות (80 Threads), כי תמיד עדיף יותר Threads.',
            isCorrect: false,
            feedback:
              'כלל כזה רלוונטי רק כשה-Threads מבלים רוב הזמן בשינה בהמתנה ל-I/O (רשת/DB). בחישוב CPU-bound טהור זה רק פוגע בביצועים!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Context Switch כולל עלות ישירה (מלכודת לקרנל, שמירת אוגרים/PC/SP ו-Scheduler) ועלות עקיפה כבדה בהרבה (Cold L1/L2 Cache, TLB ו-Branch Predictor). ב-CPU-bound, 1,000 Threads על 8 ליבות רק מגדילים תקורה בלי להוסיף כוח חישוב — לכן בוחרים ~N_cores Threads.',
      naiveApproach:
        'להניח ש"יותר Threads = יותר מהירות" ולהתעלם מכך שליבות המעבד הן צוואר בקבוק קשיח, ושהחלפות הקשר מרובות מזהמות את מטמון המעבד.',
      visual: {
        type: 'timeline',
        title: 'ניצולת ליבה אחת: 8 Threads (אחד לליבה) מול 1,000 Threads (Oversubscription)',
        max: 100,
        unit: 'μs',
        tracks: [
          {
            label: '8 Threads (1 לליבה)',
            segments: [
              { start: 0, end: 100, text: 'חישוב רצוף במטמון L1/L2 חם (~99% עבודה שימושית)', tone: 'success' },
            ],
          },
          {
            label: '1,000 Threads (על ליבה)',
            segments: [
              { start: 0, end: 20, text: 'T1: עבודה', tone: 'accent' },
              { start: 20, end: 30, text: 'Switch', tone: 'danger' },
              { start: 30, end: 48, text: 'חימום Cache', tone: 'warning' },
              { start: 48, end: 66, text: 'T2: עבודה', tone: 'accent' },
              { start: 66, end: 76, text: 'Switch', tone: 'danger' },
              { start: 76, end: 94, text: 'חימום Cache', tone: 'warning' },
            ],
          },
        ],
        caption:
          'מעבר לעלות הישירה של Switch (~1–5μs), העלות העקיפה של Cache Misses לאחר כל החלפה שוחקת חלק ניכר מזמן המעבד (והזמן הנדרש לחזור לכל Thread גדל דרמטית).',
      },
      steps: [
        {
          title: 'מה קורה בפועל בכל Context Switch? (עלות ישירה)',
          body: 'כאשר מגיעה פסיקת שעון (Timer Interrupt) או שה-Thread נחסם: המעבד עובר ל-Kernel Mode, שומר את מצב ה-Thread היוצא (אוגרים כלליים, אוגרי FPU/SIMD, מונה הפקודות PC/RIP ומצביע המחסנית SP) לתוך ה-TCB שלו, ה-Scheduler בוחר את ה-Thread הבא, הקרנל משחזר את האוגרים וה-SP של הנכנס וחוזר ל-User Mode (~1–5 מיקרו-שניות).',
        },
        {
          title: 'הרוצח השקט: העלות העקיפה (Cache & TLB Pollution)',
          body: 'כל ליבה מחזיקה L1/L2 Cache קטן ומהיר (עשרות עד מאות KB) שמותאם לנתונים של ה-Thread הרץ. כשה-Thread מוחלף ב-Thread אחר (מתוך 1,000!) העובד על תמונה אחרת, הוא דוחק החוצה את שורות המטמון הישנות. כעבור עשרות אלפי מיקרו-שניות כשהראשון חוזר לרוץ — כל ה-L1/L2 שלו "קר" (Cold Cache), והוא משלם אלפי גישות איטיות ל-RAM (~100ns במקום ~1ns).',
        },
        {
          title: 'נזקים נוספים של 1,000 Threads (אומדן פרמי מהיר)',
          body: '• זיכרון Stack: גם אם רק ~64KB–1MB מנוצלים בפועל מכל Stack + ~16KB Kernel Stack, אלף Threads תופסים עשרות עד מאות MB מיותרים ומגדילים לחץ על ה-L3 Cache.\n• תחרות על מנעולים (Lock Contention): אם Thread שמחזיק Mutex מוחלף באמצע הקטע הקריטי (Lock-Holder Preemption), עשרות Threads אחרים נחסמים מיד!\n• Tail Latency: זמן ההמתנה (Scheduling Latency) של כל משימה גדל פי ~125.',
        },
        {
          title: 'כלל אצבע לגודל Thread Pool: CPU-bound מול I/O-bound',
          body: '• CPU-bound (עיבוד תמונה, הצפנה, קומפרסיה): מספר Threads ≈ מספר הליבות (N_cores, או N_cores + 1 לגיבוי Page Fault מזדמן).\n• I/O-bound חוסם (המתנה ל-DB/רשת): ניתן להגדיל לפי נוסחת Little/Goetz: N_threads ≈ N_cores × (1 + WaitTime / ComputeTime), או טוב מכך — להשתמש ב-Async I/O + Event Loop.',
        },
      ],
      interviewerLooksFor: [
        'הבחנה ברורה בין העלות הישירה (שמירת אוגרים + Kernel/Scheduler) לעלות העקיפה הגדולה יותר (Cold L1/L2 Cache, TLB, Branch Predictor).',
        'הבחנה נכונה בין תכנון Thread Pool למשימות CPU-bound לעומת I/O-bound.',
      ],
      commonMistakes: [
        'להזכיר רק שמירת אוגרים ולשכוח את זיהום ה-Cache וה-TLB — שהיא לרוב הסיבה הדומיננטית לירידת הביצועים.',
        'לשכוח את ההבדל בין Context Switch בין Threads באותו Process לבין Context Switch בין Processes שונים.',
      ],
      followUp: {
        question: 'למה Context Switch בין שני Processes שונים יקר יותר מ-Context Switch בין שני Threads באותו Process?',
        answer:
          'מכיוון שלשני Processes יש מרחבי כתובות וירטואליים שונים, הקרנל חייב להחליף את מצביע ה-Page Table (אוגר CR3 ב-x86). החלפת CR3 גורמת לפסילת/בידוד רשומות ה-TLB (TLB Flush, או לפחות TLB Misses רבים גם כשקיים PCID/ASID חומרתי) וגוררת גל של Page Table Walks מרובי-רמות, מעבר לזיהום ה-L1/L2 Cache.',
      },
    },
  },

  /* ==========================================================================
     7. Producer-Consumer Bounded Buffer
     ========================================================================== */
  {
    id: 'producer-consumer-buffer',
    level: 6,
    order: 7,
    title: 'בעיית Producer-Consumer: תור חסום עם Condition Variables / Semaphores בלי Busy Waiting',
    subtitle: 'למה חובה לבדוק תנאי ב-while ולא ב-if, איך מונעים Lost Wakeup ומלכודת סדר הנעילה',
    category: 'os',
    estimatedMinutes: 14,
    principles: ['concurrency-safety', 'invariant'],
    prompt:
      'מבקשים ממך לתכנן Thread-Safe Bounded Queue (תור חסום בקיבולת קבועה N) עם שתי פעולות: push(item) ליצרנים (Producers) ו-pop() לצרכנים (Consumers). אם התור מלא, push חוסם (נרדם ב-0% CPU) עד שיתפנה מקום; אם התור ריק, pop חוסם עד שיוכנס פריט. איך מממשים זאת עם Mutex + Condition Variables (או עם Semaphores), ולמה בדיקת התנאי חייבת להיות בתוך לולאת while ולא if?',
    clarifications: [
      'יכולים להיות מספר יצרנים (Multi-Producer) ומספר צרכנים (Multi-Consumer) הפועלים במקביל.',
      'אסור לבצע Busy Waiting (כמו while (q.full()) {} שורף 100% CPU) — ה-Thread הממתין חייב לישון ולהתעורר מאות (Signal/Notify).',
    ],
    hints: [
      'כמה Condition Variables צריך כדי למנוע התעוררויות מיותרות? שניים: not_full (שעליו ישנים יצרנים כשהתור מלא) ו-not_empty (שעליו ישנים צרכנים כשהתור ריק) — שניהם משויכים לאותו Mutex המגן על התור.',
      'חשוב מה קורה בין הרגע שיצרן קורא ל-not_empty.notify_one() לבין הרגע שהצרכן שהתעורר מצליח לרכוש מחדש את ה-Mutex: האם צרכן *אחר* יכול להקדים אותו ולגנוב את הפריט היחיד בתור?',
      'אם בוחרים במימוש עם שני Counting Semaphores (empty = N, full = 0) + Mutex — חשוב היטב: האם קוראים קודם ל-sem_wait(empty) ואז lock(mutex), או הפוך? בדוק מה קורה אם הופכים את הסדר כשהתור מלא!',
    ],
    checkpoints: [
      {
        prompt: 'מדוע במימוש עם Condition Variable חייבים לכתוב while (queue.size() == N) not_full.wait(lock); ולא if (queue.size() == N) ...?',
        options: [
          {
            label: 'בגלל שתי סיבות: (1) Spurious Wakeups של מערכת ההפעלה, ו-(2) סמנטיקת Mesa — Thread אחר עלול למלא/לרוקן את התור לפני שהמתעורר מספיק לרכוש מחדש את ה-Mutex.',
            isCorrect: true,
            feedback:
              'תשובה מושלמת לראיון! ב-POSIX/C++/Java (סמנטיקת Mesa), notify() רק מעביר Thread ממצב שינה לתור ה-Ready — אין הבטחה שהתנאי עדיין מתקיים כשהוא סוף סוף משיג את ה-Mutex! בנוסף מערכת ההפעלה רשאית להעיר Thread ללא סיבה (Spurious Wakeup). לולאת while אוכפת את האינווריאנט מחדש.',
          },
          {
            label: 'כי if אינו חוקי סינטקטית יחד עם Mutex.',
            isCorrect: false,
            feedback: 'הקוד יתקמפל מצוין עם if — אבל ייצור באג מקביליות נדיר ומסוכן (קריאה מתור ריק או חריגה מקיבולת N) תחת עומס!',
          },
        ],
      },
      {
        prompt: 'מדוע הפעולה cond.wait(mutex) חייבת לשחרר את ה-Mutex ולהרדים את ה-Thread *באופן אטומי* (בצעד אחד בתוך הקרנל)?',
        options: [
          {
            label: 'אחרת עלול לקרות Lost Wakeup: אחרי שחרור ה-Mutex ולפני ההירדמות, ה-Thread השני עלול לשלוח notify() שהולך לאיבוד — והממתין יישן לנצח!',
            isCorrect: true,
            feedback:
              'בול! זהו בדיוק Lost Wakeup: צרכן בודק size==0, משחרר mutex; לפני שנכנס לשינה, יצרן נועל, דוחף פריט וקורא notify() שאף אחד לא שומע; ואז הצרכן נרדם לנצח למרות שיש פריט בתור!',
          },
          {
            label: 'כדי ש-wait() יחזיק את ה-Mutex נעול בזמן שה-Thread ישן.',
            isCorrect: false,
            feedback: 'להפך! אם ה-Thread היה ישן תוך כדי החזקת ה-Mutex, אף יצרן לא היה יכול להיכנס לתור ולשנות את התנאי — Deadlock מיידי!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'משתמשים ב-Mutex להגנה על התור ובשני Condition Variables (not_full, not_empty) — תמיד עם בדיקת while (לא if!) בגלל Mesa semantics ו-Spurious Wakeups, ושינה אטומית המונעת Lost Wakeup. לחלופין: שני Counting Semaphores (empty=N, full=0) הנרכשים *לפני* ה-Mutex.',
      naiveApproach:
        'שימוש בלולאת Busy Waiting (שורפת 100% CPU), שימוש ב-if במקום while סביב wait(), או מימוש עם Condition Variable יחיד ו-notify_one() (שעלול להעיר יצרן במקום צרכן ולגרום ל-Deadlock!).',
      visual: {
        type: 'flow',
        title: 'מחזור סנכרון בתור חסום (Mutex + 2 Condition Variables)',
        nodes: [
          { title: 'Producer נועל Mutex', sub: 'בודק while (size == N)', tone: 'accent' },
          { title: 'wait(not_full, mtx)', sub: 'משחרר Mutex ונרדם אטומית', tone: 'muted' },
          { title: 'הכנסה לתור [0..N-1]', sub: 'push(item) + notify(not_empty)', tone: 'success' },
          { title: 'Consumer מתעורר', sub: 'while (size == 0) → שולף פריט', tone: 'warm' },
          { title: 'notify(not_full)', sub: 'מעיר יצרן ממתין + משחרר Mutex', tone: 'accent' },
        ],
        note: 'אינווריאנט המימוש: רק אחרי שיוצאים מלולאת ה-while עם ה-Mutex ביד, מובטח מתמטית ש-size < N (ליצרן) או size > 0 (לצרכן).',
        caption:
          'הפרדה לשני Condition Variables נפרדים (not_full ו-not_empty) מבטיחה ש-notify_one() תמיד מעיר את הצד הנכון (יצרן מעיר צרכן וצרכן מעיר יצרן).',
      },
      steps: [
        {
          title: 'מבנה push(item) עם Condition Variables',
          body: '1. lock(mutex)\n2. while (queue.size() == N) { not_full.wait(mutex); }\n3. queue.enqueue(item)\n4. not_empty.notify_one()\n5. unlock(mutex)\n(כאשר wait(mutex) משחרר את ה-Mutex ונרדם אטומית, וכשה-Thread מתעורר wait() רוכש את ה-Mutex מחדש לפני החזרה!).',
        },
        {
          title: 'מבנה pop() הסימטרי',
          body: '1. lock(mutex)\n2. while (queue.isEmpty()) { not_empty.wait(mutex); }\n3. item = queue.dequeue()\n4. not_full.notify_one()\n5. unlock(mutex)\n6. return item',
        },
        {
          title: 'למה while (ולא if) ושני CVs (ולא אחד)?',
          body: '• לולאת while מגנה הן מפני Spurious Wakeups (התעוררות ספונטנית בקרנל) והן מפני גניבת פריט (צרכן חדש שהקדים את הצרכן שהתעורר לפני שהאחרון השיג את ה-Mutex).\n• שני CVs נפרדים מונעים תסריט שבו יצרן משחרר מקום, קורא notify_one() על CV יחיד ומעיר בטעות יצרן אחר (שחוזר לישון) בעוד הצרכנים נשארים תקועים לנצח! (עם CV יחיד חובה להשתמש ב-notify_all שיוצר Thundering Herd).',
        },
        {
          title: 'החלופה הקלאסית עם Semaphores (והסדר הקריטי!)',
          body: 'מאתחלים: empty = Semaphore(N), full = Semaphore(0), mutex = Mutex().\nב-push: קודם sem_wait(empty), ורק אחר כך lock(mutex) → enqueue → unlock(mutex) → sem_post(full).\nב-pop: קודם sem_wait(full), ורק אחר כך lock(mutex) → dequeue → unlock(mutex) → sem_post(empty).\nסדר הנעילה קריטי: קודם הסמפור, ורק אז ה-Mutex!',
        },
      ],
      interviewerLooksFor: [
        'הסבר מדויק של while מול if (Spurious Wakeups + Mesa semantics) ושל הצורך בשחרור+שינה אטומיים למניעת Lost Wakeup.',
        'שליטה הן בגרסת Condition Variables (שני CVs נפרדים) והן בגרסת Semaphores (סדר הנעילה הנכון).',
      ],
      commonMistakes: [
        'שימוש ב-if במקום while — אחד הבאגים הנפוצים ביותר בקוד מקבילי בראיונות.',
        'שימוש ב-Condition Variable יחיד עם notify_one() — עלול לגרום לקיפאון כשמעירים Thread מאותו סוג.',
      ],
      followUp: {
        question: 'במימוש עם Semaphores, מה יקרה אם היצרן יהפוך את הסדר ויקרא ל-lock(mutex) לפני sem_wait(empty)?',
        answer:
          'Deadlock ודאי כשהתור מתמלא! היצרן ינעל את ה-Mutex, יראה ש-empty == 0 וייכנס לשינה ב-sem_wait(empty) *תוך שהוא עדיין מחזיק ב-Mutex*. כעת אף צרכן לא יוכל לרכוש את ה-Mutex כדי לשלוף פריט ולעשות sem_post(empty) — המערכת כולה קופאת לנצח.',
      },
    },
  },

  /* ==========================================================================
     8. User Mode vs Kernel Mode & System Calls
     ========================================================================== */
  {
    id: 'user-vs-kernel-mode',
    level: 6,
    order: 8,
    title: 'User Mode מול Kernel Mode: למה קריאת מערכת (System Call) יקרה פי עשרות מקריאת פונקציה רגילה?',
    subtitle: 'טבעות הרשאה בחומרה (Ring 3 / Ring 0), מלכודת SYSCALL, בידוד זיכרון ואופטימיזציות כמו Buffering ו-vDSO',
    category: 'os',
    estimatedMinutes: 11,
    principles: ['defense-in-depth', 'memory-abstraction'],
    prompt:
      'קריאת פונקציה רגילה ב-C/C++ לוקחת ~1–2 ננו-שניות, ואילו קריאת מערכת כמו read() או write() לוקחת עשרות עד מאות ננו-שניות — גם אם הקובץ כבר בזיכרון המטמון של הקרנל! מדוע בכלל קיימת הפרדה בין User Mode ל-Kernel Mode, מה קורה בחומרה בזמן System Call שהופך אותה ליקרה, ואיך תוכניות מצמצמות את מספר ה-System Calls בפועל?',
    clarifications: [
      'ההפרדה בין User Mode (Ring 3 ב-x86 / EL0 ב-ARM) ל-Kernel Mode (Ring 0 / EL1) נאכפת בחומרת המעבד עצמו, לא רק בקומפיילר.',
      'פונקציות כמו printf() או fread() בספרייה הסטנדרטית אינן מבצעות System Call בכל קריאה — נדון מדוע.',
    ],
    hints: [
      'מה היה קורה אילו כל תוכנית משתמש (אפילו עם באג או נוזקה) הייתה יכולה לגשת ישירות לדיסק, לשנות את טבלאות הדפים (CR3) או לכבות פסיקות (CLI)?',
      'כשתוכנית קוראת ל-read() ב-libc, איך עוברים מ-Ring 3 ל-Ring 0 בצורה בטוחה? לא בקפיצה לכתובת שרירותית, אלא דרך פקודת מלכודת חומרתית (SYSCALL / SVC) לנקודת כניסה קבועה בקרנל.',
      'חשוב על כל מה שמתרחש במעבר הזה: החלפת מחסנית (User Stack → Kernel Stack), שמירת אוגרים, אימות מצביעים והרשאות בקרנל, זיהום מטמון/TLB (ובמערכות עם הגנת Meltdown / KPTI — אפילו החלפת Page Table!). איך Buffering חוסך את זה?',
    ],
    checkpoints: [
      {
        prompt: 'מדוע תוכנית ב-User Mode לא יכולה פשוט לעשות CALL ישיר לפונקציית read בקרנל כדי לחסוך את העלות של ה-System Call?',
        options: [
          {
            label: 'החומרה (MMU וטבעות ההרשאה) חוסמת קפיצה או גישה ישירה לזיכרון הקרנל מ-Ring 3 ותזרוק חריגת הגנה (Fault). הכניסה מותרת רק דרך הוראת SYSCALL/Trap לנקודת כניסה מבוקרת.',
            isCorrect: true,
            feedback:
              'בדיוק! אילו קוד משתמש היה יכול לקפוץ לכל כתובת בקרנל, הוא היה עוקף את כל בדיקות ההרשאות ומשתלט על המחשב. פקודת SYSCALL קופצת אך ורק ל-Handler יחיד וקבוע (MSR LSTAR) שקבע הקרנל באתחול.',
          },
          {
            label: 'כי הקרנל כתוב בשפת תכנות שונה ולכן אין לו כתובות בזיכרון.',
            isCorrect: false,
            feedback: 'הקרנל יושב בזיכרון כקוד מכונה רגיל, אך דפיו מסומנים כ-Supervisor-Only בטבלת הדפים ומוגנים חומרתית מפני Ring 3.',
          },
        ],
      },
      {
        prompt: 'תוכנית כותבת 1,000,000 בתים לקובץ: גרסה א׳ קוראת ל-write(fd, &byte, 1) מיליון פעמים, וגרסה ב׳ משתמשת ב-Buffered I/O (חוצץ של 4KB כמו fwrite / BufferedOutputStream). מה ההבדל?',
        options: [
          {
            label: 'אין הבדל משמעותי כי שתי הגרסאות כותבות בדיוק את אותו 1MB לדיסק.',
            isCorrect: false,
            feedback: 'הבדל עצום! גרסה א׳ משלמת מיליון מעברי User↔Kernel, מה שיכול להאט את התוכנית פי 50–200 לעומת גרסה ב׳!',
          },
          {
            label: 'גרסה ב׳ מבצעת רק ~250 System Calls במקום 1,000,000 — צמצום דרמטי של מעברי מצב (User↔Kernel) ולכן מהירה פי עשרות עד מאות!',
            isCorrect: true,
            feedback:
              'חד וברור! זו בדיוק הסיבה שספריות כמו stdio ב-C ו-BufferedWriter ב-Java צוברות כתיבות קטנות בחוצץ ב-User Space ודוחפות אותן בבת אחת ל-Kernel ב-System Call יחיד.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'הפרדת User/Kernel Mode נאכפת בחומרה (Ring 3 מול Ring 0) כדי למנוע מתוכניות לעקוף הגנות זיכרון וחומרה. System Call יקרה פי עשרות מקריאת פונקציה כי היא דורשת Trap חומרתי, החלפת Stack, שמירת אוגרים, אימותי אבטחה, העתקת נתונים והשפעות Cache/TLB/KPTI.',
      naiveApproach:
        'לחשוב ש-System Call איטית רק בגלל שהדיסק איטי — ולשכוח שגם getpid() או read() מקובץ שנמצא ב-Page Cache ב-RAM יקרים פי עשרות מקריאת פונקציה רגילה בגלל עלות מעבר המצב עצמו.',
      visual: {
        type: 'flow',
        title: 'מחזור החיים של System Call: מעבר מ-User Mode ל-Kernel Mode וחזרה',
        nodes: [
          { title: 'User Mode (Ring 3)', sub: 'קריאה לעטיפת read() ב-libc', tone: 'accent' },
          { title: 'פקודת SYSCALL (Trap)', sub: 'מעבר ל-Ring 0 + החלפה ל-Kernel Stack', tone: 'warm' },
          { title: 'Kernel Handler (Ring 0)', sub: 'שמירת אוגרים + אימות הרשאות ומצביעים', tone: 'danger' },
          { title: 'ביצוע ו-SYSRET', sub: 'העתקה ל-User + חזרה ל-Ring 3', tone: 'success' },
        ],
        note: 'קריאת פונקציה רגילה: ~1–2ns (CALL/RET על אותו Stack, בלי שינוי הרשאות). System Call: ~100–500ns (עלות מעבר מצב, אבטחה ו-KPTI).',
        caption:
          'אופטימיזציית המפתח: צמצום מספר מעברי הגבול באמצעות Buffering (Batching), קריאות וקטוריות (readv/writev), vDSO ו-io_uring.',
      },
      steps: [
        {
          title: 'למה ההפרדה נאכפת בחומרה (Privilege Rings)?',
          body: 'המעבד מחזיק מצב הרשאה חומרתי (CPL: Ring 3 ל-User, Ring 0 ל-Kernel). הוראות רגישות — כמו שינוי טבלאות הדפים (CR3), גישה ישירה לבקרי חומרה/דיסק, או כיבוי פסיקות — מותרות רק ב-Ring 0. כל ניסיון להריצן מ-Ring 3 גורר חריגת חומרה (General Protection Fault) והרג התהליך.',
        },
        {
          title: 'מה קורה בדיוק ב-System Call (שלב אחר שלב)?',
          body: '1. הקוד קורא לפונקציית עטיפה ב-libc (כמו read), שמציבה את מספר קריאת המערכת באוגר (RAX) ואת הפרמטרים באוגרים מוסכמים.\n2. מבוצעת פקודת החומרה SYSCALL (ב-x86-64) או SVC (ב-ARM): המעבד מעלה הרשאה ל-Ring 0, מחליף מ-User Stack ל-Kernel Stack של אותו Thread, וקופץ לנקודת כניסה קבועה בקרנל.\n3. הקרנל שומר אוגרים, בודק שכל המצביעים מהמשתמש חוקיים (לא מצביעים לזיכרון הקרנל!) ומאמת הרשאות קובץ/תהליך.\n4. לאחר הביצוע, הקרנל מעתיק תוצאה חזרה ומבצע SYSRET חזרה ל-Ring 3.',
        },
        {
          title: 'למה זה עולה פי 50–200 מקריאת פונקציה רגילה?',
          body: '• שבירת ה-Pipeline ואי-יכולת לבצע Inlining או Branch Prediction חלק מעבר לגבול ההרשאה.\n• שמירה/שחזור הקשר רחב, החלפת מחסנית ובדיקות אבטחה (copy_from_user / copy_to_user).\n• KPTI (Kernel Page Table Isolation — הגנה מפני התקפת Meltdown): במעבדים מושפעים מחליפים CR3 בכניסה וביציאה מהקרנל, מה שפוגע ב-TLB.\n• זיהום L1 Instruction/Data Cache בקוד ובנתוני הקרנל.',
        },
        {
          title: 'איך מהנדסים מצמצמים עלויות System Calls בפועל?',
          body: '1. User-Space Buffering: צבירת פעולות קטנות בחוצץ (כמו 4KB/64KB) ושליחתן ב-write() יחיד.\n2. Batching / io_uring (ב-Linux מודרני): הגשת עשרות בקשות I/O דרך תור טבעתי בזיכרון משותף עם הקרנל, עם System Call בודד (או אפילו 0 במצב Polling!).\n3. Memory-Mapped Files (mmap): מיפוי קובץ לזיכרון הווירטואלי לגישה ישירה ללא read/write בכל קריאה.',
        },
      ],
      interviewerLooksFor: [
        'הבנה ברורה שההפרדה היא מנגנון הגנה חומרתי (Ring 3 מול Ring 0) ושמעבר המצב מתבצע דרך Trap לנקודת כניסה קבועה.',
        'פירוט הסיבות לעלות (לא רק "I/O איטי"): החלפת Stack, אימותי אבטחה, שבירת Pipeline, זיהום מטמון/KPTI — ודרכי אופטימיזציה כמו Buffering.',
      ],
      commonMistakes: [
        'לערבב בין System Call לבין Context Switch מלא — ב-System Call סינכרוני שאינו חוסם (כמו getpid) אין החלפת Thread, רק מעבר Mode (User→Kernel→User) של אותו Thread!',
        'לחשוב ש-printf() או malloc() הן בעצמן System Calls — הן פונקציות ספרייה ב-User Space שמשתמשות ב-Buffering / Allocator פנימי ופנות לקרנל (write / brk / mmap) רק כשצריך.',
      ],
      followUp: {
        question: 'איך Linux מאפשרת לפונקציות שנקראות מיליוני פעמים בשנייה כמו clock_gettime() או gettimeofday() לרוץ ב-~20ns בלי System Call אמיתי?',
        answer:
          'באמצעות מנגנון vDSO (Virtual Dynamic Shared Object): הקרנל ממפה עמוד זיכרון קטן לקריאה בלבד (Read-Only) ישירות למרחב הכתובות של כל Process, הכולל את השעון המעודכן וקוד קריאה קצר. כך התוכנית קוראת את השעה בקריאת פונקציה רגילה ב-User Mode בלי לעבור ל-Ring 0 כלל!',
      },
    },
  },

  /* ==========================================================================
     9. CPU Cache Locality & Row vs Column Matrix Traversal
     ========================================================================== */
  {
    id: 'cpu-cache-locality',
    level: 6,
    order: 9,
    title: 'Cache Locality: למה סריקת מטריצה לפי שורות מהירה פי 5–10 מסריקה לפי עמודות?',
    subtitle: 'שורות מטמון (64B Cache Lines), פריסת Row-Major, ה-Prefetcher של המעבד ו-False Sharing',
    category: 'os',
    estimatedMinutes: 11,
    principles: ['memory-abstraction', 'worst-case-balance'],
    prompt:
      'לפניך מטריצה דו-ממדית גדולה int mat[4096][4096] (64MB) ב-C/C++. שתי פונקציות סוכמות את כל איבריה ב-O(N²) בדיוק עם אותו מספר איטרציות וחיבורים: פונקציה א׳ סורקת שורה-שורה (mat[i][j] בלולאה פנימית על j), ופונקציה ב׳ סורקת עמודה-עמודה (mat[j][i] בלולאה פנימית על j). במדידה על מחשב אמיתי, פונקציה א׳ מהירה פי 8! למה — אם לשתיהן בדיוק אותה סיבוכיות אסימפטוטית?',
    clarifications: [
      'ב-C, C++, Java, Go ו-Rust מטריצות נשמרות בזיכרון בסדר Row-Major: כל איברי שורה i יושבים ברצף, ורק אחריהם מתחילה שורה i+1.',
      'המעבד אינו טוען מ-RAM בית בודד או int בודד — יחידת הטעינה הבסיסית למטמון היא Cache Line (בדרך כלל 64 בתים = 16 איברים של int בן 4 בתים).',
    ],
    hints: [
      'השווה את פערי הזמן בהיררכיית הזיכרון: גישה ל-L1 Cache עולה ~1 ננו-שנייה, לעומת גישה ל-RAM שעולה ~70–100 ננו-שניות (פי 100 איטי יותר!).',
      'כאשר ניגשים ל-mat[0][0], המעבד טוען מ-RAM שורת מטמון שלמה של 64 בתים: mat[0][0] עד mat[0][15]. בסריקה לפי שורות — מה קורה ב-15 הגישות הבאות?',
      'בסריקה לפי עמודות (mat[0][0], mat[1][0], mat[2][0]...), כמה בתים קופץ המצביע בכל צעד במטריצה של 4096 עמודות? 4096 × 4B = 16KB! כל גישה נוחתת ב-Cache Line אחר (ואפילו ב-Page אחר → TLB Miss!) והמטמון נמחק לפני שמגיעים לעמודה 1!',
    ],
    checkpoints: [
      {
        prompt: 'בסריקה לפי שורות של int mat[4096][4096] (כשכל int הוא 4 בתים וגודל Cache Line הוא 64 בתים), מה בערך אחוז ה-Cache Hits?',
        options: [
          {
            label: 'כ-93.75% (15 מתוך 16 גישות הן L1 Hit! ובעזרת Hardware Prefetcher אפילו ה-Miss הראשון מוסתר מראש).',
            isCorrect: true,
            feedback:
              'חישוב מושלם! שורת מטמון של 64B מכילה 64 / 4 = 16 משתני int רציפים. הגישה הראשונה טוענת את כל ה-16, ו-15 הבאות פוגעות ישירות ב-L1 (~1ns). בנוסף ה-Prefetcher מזהה רצף עוקב ומביא את ה-64B הבאים מראש!',
          },
          {
            label: '50% — חצי מהאיברים ב-Cache וחצי ב-RAM.',
            isCorrect: false,
            feedback: 'לא — שורת מטמון מביאה 16 איברים בבת אחת! לכן על כל 16 גישות רצופות יש רק טעינה אחת ו-15 פגיעות (15/16 = 93.75%).',
          },
        ],
      },
      {
        prompt: 'מדוע בסריקה לפי עמודות גם כשחוזרים בסוף לשורה 0 כדי לקרוא את mat[0][1], הוא כנראה *כבר לא יהיה* ב-L1/L2 Cache?',
        options: [
          {
            label: 'כי בדרך עברנו דרך 4,096 שורות אחרות (שצריכות 4,096 Cache Lines = 256KB > גודל L1 Cache של 32–48KB), ולכן שורת המטמון של mat[0][0..15] נדחקה החוצה (Capacity Eviction)!',
            isCorrect: true,
            feedback:
              'בול! זהו בדיוק ההרס הכפול של סריקה לפי עמודות: לא מנצלים Spatial Locality ברגע הטעינה, ועד שחוזרים ל-mat[0][1] השורה כבר נמחקה מה-L1/L2 Cache! בנוסף קפיצה של 16KB בכל צעד גורמת גם ל-TLB Miss בכל גישה!',
          },
          {
            label: 'כי המעבד מוחק את ה-Cache אוטומטית בסוף כל איטרציה של לולאה.',
            isCorrect: false,
            feedback: 'המעבד לא מוחק Cache בסוף לולאה — אלא מדיניות ההחלפה (כמו LRU) דוחקת שורות ישנות כשהקיבולת המוגבלת של L1/L2 מתמלאת.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'המטריצה פרוסה בזיכרון לפי שורות (Row-Major) והמעבד טוען 64B Cache Lines (16 איברים) בכל גישה ל-RAM. סריקה לפי שורות משיגה ~94% L1 Cache Hits + Hardware Prefetching; סריקה לפי עמודות קופצת ב-Stride ענק וגורמת ל-Cache Miss ו-TLB Miss כמעט בכל איטרציה.',
      naiveApproach:
        'להסתמך רק על ניתוח Big-O ("שתיהן O(N²), אז הן צריכות לרוץ באותה מהירות") — ולהתעלם מהפער של פי ~100 בין L1 Cache (~1ns) ל-RAM (~100ns).',
      visual: {
        type: 'grid',
        title: 'פריסת Row-Major בזיכרון (שורה של 1024 ints = 4KB): סריקת שורה מול סריקת עמודה',
        cols: 5,
        dir: 'ltr',
        cellStyle: 'wide',
        cells: [
          { text: 'שורה \\ עמודה', tone: 'muted' },
          { text: 'col 0', tone: 'muted' },
          { text: 'col 1', tone: 'muted' },
          { text: 'col 2', tone: 'muted' },
          { text: 'col 3', tone: 'muted' },

          { text: 'Line A (+0B)', tone: 'muted' },
          { text: 'a[0][0]', sub: 'Miss ← 64B', tone: 'warning' },
          { text: 'a[0][1]', sub: 'L1 Hit ~1ns', tone: 'success' },
          { text: 'a[0][2]', sub: 'L1 Hit ~1ns', tone: 'success' },
          { text: 'a[0][3]', sub: 'L1 Hit ~1ns', tone: 'success' },

          { text: 'Line B (+4KB)', tone: 'muted' },
          { text: 'a[1][0]', sub: 'עמודה: Miss!', tone: 'danger' },
          { text: 'a[1][1]', sub: '+4B', tone: 'soft' },
          { text: 'a[1][2]', sub: '+8B', tone: 'soft' },
          { text: 'a[1][3]', sub: '+12B', tone: 'soft' },

          { text: 'Line C (+8KB)', tone: 'muted' },
          { text: 'a[2][0]', sub: 'עמודה: Miss!', tone: 'danger' },
          { text: 'a[2][1]', sub: '+4B', tone: 'soft' },
          { text: 'a[2][2]', sub: '+8B', tone: 'soft' },
          { text: 'a[2][3]', sub: '+12B', tone: 'soft' },

          { text: 'Line D (+12KB)', tone: 'muted' },
          { text: 'a[3][0]', sub: 'עמודה: Miss!', tone: 'danger' },
          { text: 'a[3][1]', sub: '+4B', tone: 'soft' },
          { text: 'a[3][2]', sub: '+8B', tone: 'soft' },
          { text: 'a[3][3]', sub: '+12B', tone: 'soft' },
        ],
        caption:
          'מעבר לאורך שורה 0 מנצל 100% מ-64 הבתים שנטענו ל-Line A (ירוק). מעבר לאורך עמודה 0 קופץ 4KB בכל צעד — Cache Miss ו-TLB Miss בכל גישה (אדום)!',
      },
      steps: [
        {
          title: 'היררכיית הזיכרון והפער של פי 100',
          body: 'זמני גישה טיפוסיים במעבד מודרני:\n• אוגר (Register): ~0.3ns\n• L1 Cache (~32–48KB לליבה): ~1ns\n• L2 Cache (~256KB–1MB לליבה): ~4ns\n• L3 Cache (משותף, עשרות MB): ~15ns\n• זיכרון RAM ראשי: ~70–100ns!\nמכאן שהגורם הקובע בלולאות על מערכים גדולים הוא לרוב Memory Bandwidth ו-Cache Hit Rate, לא מהירות החיבור ב-ALU.',
        },
        {
          title: 'Spatial Locality ו-Cache Lines של 64 בתים',
          body: 'כאשר ניגשים ל-mat[0][0], המעבד מביא מ-RAM שורת מטמון שלמה של 64 בתים — הכוללת את mat[0][0..15] ברצף (Row-Major). בסריקת שורות, 15 האיטרציות הבאות מקבלות L1 Hit מיידי. בנוסף, ה-Hardware Prefetcher של המעבד מזהה תבנית סריקה רצופה וטוען את שורות המטמון הבאות למטמון עוד לפני שהתוכנית ביקשה אותן!',
        },
        {
          title: 'מה משתבש בסריקה לפי עמודות (Stride גדול)?',
          body: 'במטריצה של 4096×4096 איברים של 4 בתים, המרחק בין mat[j][i] ל-mat[j+1][i] הוא 16KB — בדיוק כפולה של חזקת 2! זה גורם ל-3 מכות ביצועים במקביל:\n1. Cache Miss בכל גישה (מנצלים רק 4 בתים מתוך 64B שנטענו — 94% בזבוז!).\n2. Cache Set Conflict Misses (קפיצה בחזקת 2 ממפה כתובות רבות לאותו Set ב-L1 Cache!).\n3. TLB Miss בכל גישה (כי כל שורה נמצאת ב-4KB Page אחר!).',
        },
        {
          title: 'יישום בהנדסת מערכות (Array vs Linked List ו-Tiling)',
          body: 'אותו עיקרון מסביר מדוע std::vector / מערך רציף מהיר דרמטית מרשימה מקושרת (Linked List שפזורה ב-Heap עם קפיצות מצביעים אקראיות), ומדוע בכפל מטריצות משתמשים ב-Cache Blocking (Tiling) — פירוק לבלוקים קטנים שנכנסים בשלמותם ל-L1 Cache.',
        },
      ],
      interviewerLooksFor: [
        'הסבר מדויק של Row-Major + 64B Cache Lines + Spatial Locality + Hardware Prefetching (ובונוס: TLB misses ו-Conflict misses בקפיצת חזקת 2).',
        'הבנה מדוע ניתוח Big-O לבדו אינו מספיק בהנדסת ביצועים — קבוע ה-Cache יכול להכריע פי 10.',
      ],
      commonMistakes: [
        'לחשוב שמטריצה ב-C יושבת בזיכרון כמערך של עמודות (Column-Major קיים ב-Fortran/MATLAB, לא ב-C/C++/Java).',
        'להגיד ש"יש יותר פעולות חישוב אינדקס בעמודות" — חישוב הכתובת לוקח פחות מ-1ns וזניח לחלוטין לעומת גישות ה-RAM.',
      ],
      followUp: {
        question: 'מהי תופעת False Sharing בקוד רב-תהליכוני, ואיך מתקנים אותה?',
        answer:
          'כאשר שני Threads על שתי ליבות שונות מעדכנים שני משתנים *בלתי תלויים* (למשל counters[0] ו-counters[1] במערך), אך שני המשתנים יושבים באותה שורת מטמון של 64 בתים! פרוטוקול הקוהרנטיות (MESI) נאלץ לבטל (Invalidate) ולשלוח את כל ה-Cache Line הלוך ושוב בין הליבות בכל כתיבה ("פינג-פונג") — ומאט את הקוד פי 10 בלי אף Mutex! הפתרון: ריפוד/יישור כל מונה לגבול 64 בתים (כמו alignas(64) ב-C++).',
      },
    },
  },

  /* ==========================================================================
     10. Thread-per-Request vs Event Loop (epoll / Async I/O)
     ========================================================================== */
  {
    id: 'async-io-event-loop',
    level: 6,
    order: 10,
    title: 'Thread-per-Request מול Event Loop (epoll / Async I/O): איך שרת מטפל ב-100,000 חיבורים במקביל?',
    subtitle: 'בעיית ה-C10K/C100K, חישוב זיכרון פרמי, select מול epoll ומלכודת חסימת ה-Event Loop',
    category: 'os',
    estimatedMinutes: 14,
    principles: ['concurrency-safety', 'fermi-decomposition'],
    prompt:
      'עליך לתכנן שרת צ׳אט / WebSockets (כמו Nginx או Node.js) שחייב להחזיק 100,000 חיבורי TCP פתוחים במקביל על מכונה עם 16GB RAM ו-8 ליבות. מדוע ארכיטקטורת Thread-per-Request (תהליכון חוסם לכל חיבור) קורסת לגמרי בקנה מידה כזה? איך Event Loop עם I/O Multiplexing (כמו epoll/kqueue) פותר את הבעיה — ומהי נקודת התורפה המסוכנת ביותר של Event Loop?',
    clarifications: [
      'רוב 100,000 החיבורים ממתינים רוב הזמן לרשת (I/O-bound / Keep-Alive), ורק אלפים בודדים שולחים הודעה באותה שנייה.',
      'העבודה לכל הודעה קצרה מאוד (ניתוב/שליחה ל-Socket אחר) ולא חישוב מתמטי כבד.',
    ],
    hints: [
      'בצע אומדן פרמי מהיר על Thread-per-Request ל-100,000 חיבורים: אם לכל Thread מוקצה Stack (נגיד 1MB, או אפילו 256KB) + Kernel Stack + TCB — כמה RAM נשרף עוד לפני ששלחנו הודעה אחת?',
      'במקום לחסום Thread שלם על כל Socket, ה-Event Loop מגדיר את כל 100,000 ה-Sockets כ-Non-Blocking ונרשם עליהם בקרנל דרך epoll. מה ההבדל בסיבוכיות בין select/poll הישנים לבין epoll_wait() כשמתעוררים רק 50 חיבורים מתוך 100,000?',
      'אם יש רק Event Loop יחיד (או אחד לכל ליבה) שמטפל בעשרות אלפי משתמשים — מה יקרה לכל 100,000 הלקוחות אם בקשה אחת תריץ חישוב CPU של 500ms (או קריאת DB סינכרונית חוסמת) ישירות על ה-Event Loop?',
    ],
    checkpoints: [
      {
        prompt: 'מדוע epoll (ב-Linux) ו-kqueue (ב-macOS/BSD) מאפשרים לטפל ב-100,000 חיבורים ביעילות, בעוד select() ו-poll() נחנקים?',
        options: [
          {
            label: 'select/poll מעבירים לקרנל וסורקים את כל 100,000 ה-File Descriptors ב-O(N) בכל קריאה; epoll שומר את הרישום בקרנל ומחזיר רק את ה-Sockets המוכנים ב-O(ready) (O(1) לחיבורים שקטים)!',
            isCorrect: true,
            feedback:
              'חד ומדויק! ב-select (שגם מוגבל לרוב ל-FD_SETSIZE=1024!) וב-poll הקרנל עובר בכל פעם על כל N החיבורים כדי לבדוק מי מוכן. ב-epoll, פסיקת כרטיס הרשת דוחפת את ה-Socket המוכן לרשימת Ready בקרנל — ו-epoll_wait() שולף רק את הפעילים!',
          },
          {
            label: 'כי epoll פותח מאחורי הקלעים 100,000 Threads בתוך הקרנל.',
            isCorrect: false,
            feedback: 'להפך! כל הרעיון של epoll הוא Event-Driven I/O ללא Threads חסומים — Thread אחד בלבד של Event Loop יכול לנהל עשרות אלפי חיבורים!',
          },
        ],
      },
      {
        prompt: 'בשרת Event Loop חד-תהליכוני (או 8 תהליכי Worker עם Event Loop — אחד לליבה), לקוח שולח בקשה שמבצעת bcrypt כבד (200ms CPU) או פירוק JSON ענק ישירות בתוך ה-Callback של ה-Event Loop. מה יקרה?',
        options: [
          {
            label: 'רק הלקוח הזה ימתין 200ms ושאר 99,999 החיבורים ימשיכו לקבל תשובה מיידית.',
            isCorrect: false,
            feedback:
              'מלכודת קלאסית! ה-Event Loop הוא שיתופי (Single-Threaded per worker): כל עוד פונקציית CPU רצה, הלולאה לא יכולה לחזור ל-epoll_wait() לטפל באף חיבור אחר!',
          },
          {
            label: 'ה-Event Loop קופא למשך 200ms עבור כל אלפי החיבורים המשויכים אליו (Head-of-Line Blocking)! חייבים להעביר משימות CPU ל-Worker Thread Pool נפרד.',
            isCorrect: true,
            feedback:
              'בדיוק! כלל הזהב של Event Loop: "לעולם אל תחסום את ה-Event Loop" (Don\'t block the Event Loop). פעולות I/O נעשות Non-Blocking, ומשימות CPU כבדות מועברות (Offloading) ל-Thread Pool ייעודי!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Thread-per-Request נכשל ב-100K חיבורים בגלל זיכרון Stack אדיר (עשרות-מאות GB) ותקורת Context Switch. Event Loop (בדרך כלל Worker אחד לליבה) עם Non-Blocking Sockets ו-epoll מקצה רק ~4KB מצב לחיבור ומקבל התראות מוכנות ב-O(ready) — כל עוד מעבירים עבודת CPU כבדה ל-Worker Pool.',
      naiveApproach:
        'לפתוח Thread לכל חיבור נכנס (קריסת OOM ו-Thrashing), או להגביל ל-Thread Pool קטן של 200 Threads חוסמים (ואז 99,800 חיבורי WebSocket פשוט תקועים בתור ולא מתחברים!).',
      visual: {
        type: 'bars',
        title: 'אומדן צריכת זיכרון RAM עבור 100,000 חיבורים מקבילים לפי ארכיטקטורה',
        max: 100,
        items: [
          {
            label: 'Thread-per-Request (Stack 1MB × 100K)',
            value: 100,
            display: '~100 GB RAM (קריסת OOM + עומס Switch)',
            tone: 'danger',
          },
          {
            label: 'Threads עם Stack מוקטן (256KB × 100K)',
            value: 25.6,
            display: '~25.6 GB RAM (חריגה מ-16GB + Scheduler)',
            tone: 'warning',
          },
          {
            label: 'Coroutines / Virtual Threads (~16KB × 100K)',
            value: 1.6,
            display: '~1.6 GB RAM (תזמון קל ב-User Space)',
            tone: 'accent',
          },
          {
            label: 'Event Loop + epoll (~4KB State × 100K)',
            value: 0.4,
            display: '~0.4 GB RAM (התראות O(ready), אפס החלפות)',
            tone: 'success',
          },
        ],
        caption:
          'מעבר לחיסכון של פי ~100–250 בזיכרון, ב-Event Loop רץ Worker אחד לכל ליבה (8 Threads סה״כ על 8 ליבות) — כמעט 0 Context Switches ו-L1/L2 Cache חם!',
      },
      steps: [
        {
          title: 'פירוק פרמי: למה Thread-per-Request קורס ב-100K חיבורים?',
          body: '• זיכרון: 100,000 Threads × Stack של 1MB = 100GB RAM (וגם עם Stack מכווץ ל-256KB + Kernel Stack + TCB זה >27GB — מעבר ל-16GB של השרת!).\n• מעבד: אלפי Threads מתעוררים ונרדמים יוצרים מבול Context Switches, זיהום L1/L2 Cache ועומס על ה-Scheduler.\n• אם מגבילים ל-Thread Pool של 200 Threads חוסמים — מקבלים רק 200 חיבורי WebSocket פתוחים במקביל (כישלון בדרישה!).',
        },
        {
          title: 'איך עובד Event Loop עם Non-Blocking I/O ו-epoll?',
          body: 'מריצים מספר קטן של Event Loops (לרוב אחד לכל ליבה — 8 Threads על 8 ליבות, ללא Lock contention ביניהם). כל Socket מוגדר כ-O_NONBLOCK ונרשם במבנה epoll בקרנל.\nהלולאה בכל Worker פשוטה להפליא:\n1. epoll_wait() ישן ב-0% CPU עד שלפחות Socket אחד מוכן לקריאה/כתיבה.\n2. הקרנל מחזיר רק את רשימת ה-Sockets המוכנים (ב-O(ready), לא O(100,000)!).\n3. ה-Worker מעבד בקצרה כל אירוע מוכן בלי לחסום וחוזר לשלב 1.',
        },
        {
          title: 'למה select/poll נכשלים ואיך epoll מנצח?',
          body: 'ב-select() (שמוגבל ל-1024 FDs) וב-poll() האפליקציה מעתיקה לקרנל מערך של 100,000 FDs בכל קריאה והקרנל סורק את כולם ב-O(N). ב-epoll (וב-kqueue), טבלת המעקב נשמרת בקרנל (עץ אדום-שחור); כשמגיעה חבילת TCP מכרטיס הרשת, הקרנל דוחף מיד את ה-FD לתור Ready ב-O(1) ומעיר את epoll_wait().',
        },
        {
          title: 'נקודת התורפה של Event Loop ואיך פותרים אותה (הגשר לעולם המודרני)',
          body: 'הסיכון הגדול ב-Event Loop הוא חסימה (CPU כבד או קריאת I/O סינכרונית), שתוקעת את כל אלפי החיבורים על אותו Worker! הפתרון: Offloading של משימות CPU ל-Thread Pool ייעודי.\nובשפות מודרניות (כמו Goroutines ב-Go, Virtual Threads ב-Java, ו-async/await ב-Rust/JS/Python) משלבים את הטוב משני העולמות: כותבים קוד שנראה סדרתי וקריא, בעוד ה-Runtime מריץ אותו מתחת למכסה המנוע על Event Loop + epoll עם מחסניות זעירות (כמה KB)!',
        },
      ],
      interviewerLooksFor: [
        'חישוב כמותי מהיר (Fermi) שמראה למה 100,000 Threads שוברים את תקציב הזיכרון וה-Context Switches.',
        'הבנה מדויקת של O(N) ב-select/poll מול O(ready) ב-epoll, וזיהוי סכנת חסימת ה-Event Loop במשימות CPU-bound.',
      ],
      commonMistakes: [
        'לחשוב ש-Event Loop חד-תהליכוני מנצל אוטומטית את כל 8 הליבות — בפועל מריצים 8 תהליכי/תהליכוני Event Loop (אחד לכל ליבה, למשל Nginx workers עם SO_REUSEPORT) כדי לנצל את כל המעבד.',
        'לטעון ש-Async I/O מאיץ פעולת דיסק או חישוב CPU בודד — הוא לא מקצר זמן חישוב, אלא מאפשר *מקביליות I/O ענקית* (Concurrency) במינימום זיכרון ותקורת תזמון.',
      ],
      followUp: {
        question: 'מה ההבדל בין Reactor Pattern (כמו epoll — מוכנות ל-I/O) לבין Proactor Pattern (כמו io_uring ב-Linux / IOCP ב-Windows)?',
        answer:
          'ב-Reactor (epoll), הקרנל מודיע לאפליקציה ש"ה-Socket מוכן לקריאה", והאפליקציה עדיין צריכה לבצע את ה-read() System Call כדי להעתיק את הנתונים ל-User Space. ב-Proactor (io_uring / IOCP), האפליקציה מגישה בקשת קריאה א-סינכרונית מראש עם Buffer, הקרנל מבצע את ה-I/O וההעתקה ברקע, ומודיע לאפליקציה רק כשהנתונים *כבר יושבים מוכנים* בתוך ה-Buffer — מה שמקטין עוד יותר את מספר ה-System Calls!',
      },
    },
  },
];
