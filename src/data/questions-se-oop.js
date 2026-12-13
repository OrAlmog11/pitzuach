export const SE_OOP_QUESTIONS = [
  {
    id: 'stack-vs-heap',
    level: 7,
    order: 1,
    title: 'Stack מול Heap: זיכרון, מהירות וכשלים',
    subtitle: 'איך הזיכרון מוקצה מתחת למכסה המנוע, למה ה-Stack מהיר בהרבה, ומה ההבדל בין Stack Overflow ל-Memory Leak',
    category: 'oop',
    estimatedMinutes: 10,
    principles: ['memory-abstraction'],
    prompt:
      'בראיון טכני שואלים אותך: מה ההבדל האמיתי בין הקצאת זיכרון על ה-Stack (מחסנית) לבין הקצאה על ה-Heap (ערימה)? הסבר איך כל אחד מהם מנוהל בזמן ריצה, מדוע ה-Stack מהיר משמעותית, מתי חייבים דווקא את ה-Heap, ואיך בדיוק נוצרים Stack Overflow מול Memory Leak.',
    clarifications: [
      'חשוב להתייחס גם לרמת החומרה והמעבד (Stack Pointer, Cache Locality ו-Threads) ולא רק ל"קטן מול גדול".',
      'שים לב להבחין בין Memory Leak בשפות ללא GC (כמו C/C++) לבין Memory Leak בשפות עם GC (כמו Java/Python).',
    ],
    hints: [
      'התחל במנגנון ההקצאה: איך המעבד מקצה 64 בתים על ה-Stack לעומת מה שה-Allocator צריך לעשות כשקוראים ל-malloc או new על ה-Heap?',
      'חשוב על מקביליות ומטמון: לכל Thread יש Stack פרטי ורציף משלו — מה זה אומר על נעילות (Locks) ועל L1/L2 Cache Locality בהשוואה ל-Heap משותף?',
      'לבסוף קשר לשני הכשלים הקלאסיים: חריגה ממגבלת גודל המחסנית (Guard Page) מול איבוד היכולת לשחרר אובייקטים שהוקצו ב-Heap.',
    ],
    checkpoints: [
      {
        prompt: 'מדוע הקצאת משתנה מקומי על ה-Stack מהירה בסדרי גודל מהקצאה ב-Heap (כמו new או malloc)?',
        options: [
          {
            label: 'ה-Stack יושב פיזית בזיכרון חומרתי שונה ומהיר יותר מה-RAM שבו יושב ה-Heap',
            isCorrect: false,
            feedback:
              'מיתוס נפוץ מאוד בראיונות! גם ה-Stack וגם ה-Heap יושבים באותו זיכרון RAM וירטואלי. ההבדל במהירות נובע ממנגנון הניהול ומ-Cache Locality, לא מחומרה נפרדת.',
          },
          {
            label: 'הקצאה ב-Stack היא הזזת רגיסטר אחת (Stack Pointer) ללא נעילות ועם Cache Locality מעולה, בעוד ה-Heap דורש ניהול בלוקים פנויים, סנכרון ולעיתים קריאות מערכת',
            isCorrect: true,
            feedback:
              'מדויק! ב-Stack הקומפיילר פשוט מקטין את RSP בפקודת מעבד אחת (O(1)) על אזור פרטי ל-Thread שיושב חם ב-L1 Cache. ב-Heap ה-Allocator צריך למצוא בלוק פנוי מתאים, לעדכן מטא-דאטה, להתמודד עם Fragmentation ולעיתים לסנכרן בין Threads או לבקש דפים מה-OS.',
          },
          {
            label: 'כי ה-Heap מוקצה תמיד על הדיסק הקשיח (SSD) ולא בזיכרון הראשי',
            isCorrect: false,
            feedback:
              'לא נכון — ה-Heap יושב ב-RAM בדיוק כמו ה-Stack (ורק במקרי מחסור קיצוני מערכת ההפעלה עלולה לבצע Swapping לדפים משני האזורים).',
          },
        ],
      },
      {
        prompt: 'איזה מהתרחישים הבאים יגרום ל-Stack Overflow, ואיזה מהם יגרום ל-Memory Leak?',
        options: [
          {
            label: 'רקורסיה אינסופית (או מערך מקומי ענק) ← Stack Overflow; הקצאה ב-new בלי delete ואיבוד המצביע ← Memory Leak',
            isCorrect: true,
            feedback:
              'בול! כל קריאה רקורסיבית דוחפת Stack Frame חדש (כתובת חזרה, פרמטרים ומשתנים מקומיים) עד שפוגעים ב-Guard Page של ה-Stack (לרוב 1MB–8MB). לעומת זאת, הקצאה על ה-Heap שנותרת ללא שחרור מצטברת לאורך זמן עד מיצוי הזיכרון (OOM).',
          },
          {
            label: 'הקצאות new מרובות בתוך לולאה ← Stack Overflow; רקורסיה עמוקה ← Memory Leak',
            isCorrect: false,
            feedback:
              'הפוך! הקצאות new שאינן משוחררות יושבות ב-Heap וגורמות ל-Memory Leak (ואולי OOM), ואילו רקורסיה עמוקה ממלאת את ה-Stack וגורמת ל-Stack Overflow.',
          },
          {
            label: 'שניהם גורמים ל-Memory Leak כי המשתנים נשארים בזיכרון אחרי סיום הפונקציה',
            isCorrect: false,
            feedback:
              'ב-Stack המשתנים משוחררים אוטומטית ביציאה מהפונקציה (בסדר LIFO) — לכן הבעיה ב-Stack היא חריגה מהגבול הרגעי שלו, לא דליפה מתמשכת.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'ה-Stack הוא זיכרון LIFO פרטי לכל Thread המנוהל אוטומטית ע"י הזזת Stack Pointer (מהיר, צפוף ב-Cache ומוגבל בגודלו); ה-Heap הוא מאגר גלובלי משותף להקצאות דינמיות וארוכות-חיים (גמיש וגדול, אך יקר יותר ומחייב ניהול/GC).',
      naiveApproach:
        'להסתפק במשפט "Stack מהיר וקטן, Heap איטי וגדול" בלי להסביר איך הקצאה מתבצעת בפועל (Stack Pointer מול Allocator), מה הקשר ל-Threads ול-Cache, ומתי נוצרים Stack Overflow ו-Memory Leak.',
      visual: {
        type: 'table',
        title: 'השוואה הנדסית: Stack מול Heap בזמן ריצה',
        headers: ['מאפיין', 'Stack (מחסנית)', 'Heap (ערימה)'],
        rows: [
          ['ניהול ואורך חיים', 'אוטומטי (LIFO) לפי Scope הפונקציה', 'ידני (new/delete) או Garbage Collector'],
          ['מהירות הקצאה ושחרור', 'פקודת מעבד אחת על Stack Pointer (O(1))', 'חיפוש ב-Free List, מטא-דאטה ולעיתים syscall'],
          ['פריסת זיכרון ו-Cache', 'רציף וצפוף — Spatial Locality מעולה ב-L1', 'מפוזר דרך מצביעים — פיצול (Fragmentation) ויותר Cache Misses'],
          ['שיתוף בין Threads', 'פרטי לכל Thread — אפס נעילות', 'משותף לכל התהליך — דורש סנכרון / Thread Arenas'],
          ['גודל וגמישות', 'מוגבל מראש (כ-1MB–8MB), גודל ידוע בקומפילציה', 'גדול (מוגבל ע"י RAM וירטואלי), גודל דינמי בזמן ריצה'],
          {
            cells: ['כשל קלאסי', 'Stack Overflow (רקורסיה אינסופית / מערך מקומי ענק)', 'Memory Leak / Use-After-Free / Out of Memory'],
            highlight: true,
          },
        ],
        caption: 'שני האזורים יושבים באותו RAM — ההבדל בביצועים נובע מפשטות ההקצאה, היעדר נעילות וקרבה במטמון המעבד.',
      },
      steps: [
        {
          title: 'מבנה ה-Stack: מסגרות קריאה (Stack Frames) ו-LIFO',
          body: 'בכל קריאה לפונקציה נדחף Stack Frame הכולל כתובת חזרה (Return Address), פרמטרים, רגיסטרים שמורים ומשתנים מקומיים. ההקצאה והשחרור מתבצעים בהזזה אחת של ה-Stack Pointer (למשל sub rsp, N). כיוון שהאזור רציף ונמצא בשימוש חוזר מיידי, הוא כמעט תמיד חם ב-L1 Cache של המעבד.',
        },
        {
          title: 'מבנה ה-Heap: הקצאה דינמית ומחיר הגמישות',
          body: 'ה-Heap נחוץ כשהגודל אינו ידוע בזמן קומפילציה (קלט משתמש, מבנה נתונים גדל) או כשחיי האובייקט חייבים לשרוד אחרי שהפונקציה שיצרה אותו מסתיימת. האלוקטור (כמו ptmalloc או jemalloc) מתחזק רשימות בלוקים פנויים, מתמודד עם פיצול זיכרון (Fragmentation), ומבקש דפים נוספים ממערכת ההפעלה (mmap/brk) כשצריך.',
        },
        {
          title: 'איך קורה Stack Overflow?',
          body: 'לכל Thread מוקצה Stack בגודל קבוע (לרוב 1MB ב-Windows או 8MB ב-Linux) שמתחתיו דף הגנה לא-ממופה (Guard Page). רקורסיה ללא תנאי עצירה (או עומק עצום) או הגדרה של מערך מקומי ענק כמו int buf[5_000_000] דוחפות את ה-Stack Pointer מעבר לגבול אל ה-Guard Page וגורמות לקריסה מיידית (SIGSEGV / StackOverflowError).',
        },
        {
          title: 'איך קורה Memory Leak (גם בשפות עם GC)?',
          body: 'ב-C/C++ דליפה מתרחשת כשמקצים אובייקט ב-Heap ומאבדים את המצביע אליו לפני שחרורו (או שוכחים delete במסלול שגיאה/חריגה). בשפות עם GC (כמו Java/Python/JS), דליפה מתרחשת כשמשאירים הפניה חיה לאובייקט מיותר (למשל Cache או Listener שלא מנקים) כך שה-GC חושב שהאובייקט עדיין בשימוש.',
        },
      ],
      interviewerLooksFor: [
        'הפרכת המיתוס ש"Stack הוא חומרה מהירה יותר" והסבר מדויק על Stack Pointer, היעדר נעילות בין Threads ו-Cache Locality.',
        'הבחנה ברורה מתי חייבים Heap (אורך חיים שחורג מהפונקציה, גודל דינמי, אובייקטים גדולים) והבנת הסיכונים בשני האזורים.',
      ],
      commonMistakes: [
        'לטעון שבשפות עם Garbage Collector לא יכול לקרות Memory Leak.',
        'לבלבל בין גודל מצביע על ה-Stack (8 בתים) לבין האובייקט עצמו שיושב ב-Heap (למשל std::vector חי כ-24 בתים על ה-Stack, אבל המערך הפנימי שלו מוקצה ב-Heap).',
      ],
      followUp: {
        question: 'מה קורה ב-C/C++ אם פונקציה יוצרת משתנה מקומי int x = 42 ומחזירה את הכתובת שלו (return &x)?',
        answer:
          'נוצר Dangling Pointer (מצביע תלוי)! ברגע שהפונקציה חוזרת, ה-Stack Frame שלה משוחרר וה-Stack Pointer חוזר אחורה. הכתובת אולי תכיל לרגע את 42 במקרה, אבל הקריאה הבאה לפונקציה כלשהי תדרוס את התא הזה — וקריאה או כתיבה דרך המצביע היא התנהגות לא מוגדרת (UB). הפתרון: להחזיר בערך (RVO/NRVO מונע העתקה מיותרת), להחזיר std::unique_ptr מה-Heap, או לקבל פלט מהקורא.',
      },
    },
  },
  {
    id: 'cpp-virtual-vtable',
    level: 7,
    order: 2,
    title: 'פולימורפיזם ב-C++: virtual, vptr ו-vtable',
    subtitle: 'איך Dynamic Dispatch עובד בזמן ריצה מתחת למכסה המנוע — ולמה Destructor במחלקת בסיס חייב להיות virtual',
    category: 'oop',
    estimatedMinutes: 12,
    principles: ['memory-abstraction', 'invariant'],
    prompt:
      'נניח שיש לנו מחלקת בסיס Base ומחלקה יורשת Derived שדורסת מתודה וירטואלית speak(). כשאנחנו כותבים Base* p = new Derived(); p->speak(); — איך C++ יודעת בזמן ריצה להפעיל דווקא את Derived::speak()? הסבר את תפקיד ה-vtable וה-vptr בזיכרון, את עלות הביצועים, ולמה שכחת virtual ב-Destructor של Base היא באג קריטי.',
    clarifications: [
      'אנו מדברים על פולימורפיזם בזמן ריצה (Runtime Polymorphism) דרך מצביע או הפניה, לא העמסת פונקציות או Templates.',
      'חשוב להבחין היטב בין מה שנשמר "פעם אחת למחלקה" לבין מה שנשמר "בתוך כל אובייקט".',
    ],
    hints: [
      'התחל מההבדל בין קישור סטטי (Static Binding לפי הטיפוס Base*) לבין קישור דינמי (Dynamic Dispatch לפי הטיפוס האמיתי Derived).',
      'אם לקומפיילר יש רק Base* ביד, הוא חייב למצוא בזמן ריצה מידע שמתאר את הטיפוס האמיתי בתוך האובייקט עצמו — איזה שדה נסתר מתווסף לאובייקט, ולאן הוא מצביע?',
      'עכשיו החל את אותו מנגנון על delete p: אם ~Base() אינו virtual, איזה קישור יבחר הקומפיילר — ומה יקרה למשאבים של Derived?',
    ],
    checkpoints: [
      {
        prompt: 'יצרנו 1,000 אובייקטים מטיפוס Dog שיורש מ-Animal (עם פונקציה וירטואלית speak()). כמה עותקים של vtable וכמה vptr קיימים בזיכרון?',
        options: [
          {
            label: '1,000 טבלאות vtable — אחת בתוך כל אובייקט Dog',
            isCorrect: false,
            feedback:
              'זה היה מבזבז המון זיכרון! טבלת הפונקציות הווירטואליות משותפת לכל האובייקטים מאותה מחלקה ונוצרת פעם אחת בלבד למחלקה.',
          },
          {
            label: 'טבלת vtable אחת למחלקה Dog (ואחת ל-Animal), ו-1,000 מצביעי vptr — מצביע נסתר אחד בתוך כל אובייקט',
            isCorrect: true,
            feedback:
              'בדיוק! ה-vtable היא טבלה סטטית אחת לכל מחלקה פולימורפית (לרוב באזור זיכרון לקריאה בלבד), וכל מופע (Object) מחזיק רק מצביע נסתר אחד (vptr, 8 בתים ב-64-bit) שמכוון ל-vtable של המחלקה שלו.',
          },
          {
            label: 'אפס vptr — הקומפיילר מחזיק מפת Hash גלובלית מכתובת אובייקט למחלקה שלו',
            isCorrect: false,
            feedback:
              'לא — חיפוש ב-Hash Table בכל קריאת מתודה היה איטי מדי. ב-C++ ה-vptr מוטמע ישירות בתוך האובייקט (לרוב ב-offset 0) לגישה מיידית ב-O(1).',
          },
        ],
      },
      {
        prompt: 'נתון Animal* a = new Dog(); delete a; כאשר ל-Dog יש שדה std::string או חיבור קובץ, אך ~Animal() אינו מסומן כ-virtual. מה יקרה?',
        options: [
          {
            label: 'שגיאת קומפילציה — הקומפיילר מונע delete דרך מצביע בסיס ללא virtual destructor',
            isCorrect: false,
            feedback:
              'הקומפיילר אינו חוסם זאת כשגיאה (רק אזהרה אם מפעילים דגלים כמו -Wnon-virtual-dtor). הקוד יתקמפל ויכשל בשקט בזמן ריצה!',
          },
          {
            label: 'יופעל קישור סטטי ל-~Animal() בלבד בלי להריץ את ~Dog() — דליפת משאבים והתנהגות לא מוגדרת (UB) בתקן C++',
            isCorrect: true,
            feedback:
              'מדויק! בלי virtual, הקומפיילר רואה מצביע Animal* ומקשר סטטית ל-~Animal(). ה-Destructor של Dog לעולם לא רץ, המשאבים שלו דולפים, ובתקן C++ מחיקה של אובייקט יורש דרך מצביע בסיס ללא virtual destructor מוגדרת ישירות כהתנהגות לא מוגדרת (UB).',
          },
          {
            label: 'מערכת ההפעלה מזהה את גודל האובייקט האמיתי ומריצה אוטומטית גם את ~Dog()',
            isCorrect: false,
            feedback:
              'האלוקטור אולי ישחרר את בלוק הבתים הגולמי (וגם זה לא מובטח ב-UB), אבל הוא לא יודע דבר על ה-Destructor של Dog — ולכן שדות פנימיים של Dog שרכשו זיכרון/קבצים ידלפו!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'לכל מחלקה פולימורפית נוצרת טבלת vtable אחת של מצביעי פונקציות, ולכל אובייקט מתווסף שדה נסתר vptr שמאותחל בבנאי להצביע ל-vtable של המחלקה שלו. Destructor חייב להיות virtual כדי ש-delete דרך Base* יפעיל גם את ~Derived() ולא יגרום לדליפה ול-UB.',
      naiveApproach:
        'לומר רק ש"virtual מאפשר override" בלי להסביר את המכניקה של vptr באובייקט מול vtable למחלקה, את עלות ה-Indirection/Inlining, או למה ~Base() ללא virtual יוצר UB ודליפת משאבים.',
      visual: {
        type: 'flow',
        direction: 'col',
        title: 'מסלול קריאה דינמית בזמן ריצה: Base* p = new Derived(); p->speak();',
        nodes: [
          {
            title: '1. מצביע Base* p',
            sub: 'טיפוס סטטי Base*, אך כתובתו מצביעה לאובייקט Derived חי ב-Heap',
            tone: 'soft',
          },
          {
            title: '2. טעינת vptr מתוך האובייקט (offset 0)',
            sub: 'שדה נסתר (8 בתים ב-64-bit) שאותחל אוטומטית בבנאי של Derived',
            tone: 'accent',
          },
          {
            title: '3. גישה ל-Derived::vtable (טבלה אחת למחלקה)',
            sub: 'Slot 0: &Derived::~Derived  |  Slot 1: &Derived::speak',
            tone: 'warm',
          },
          {
            title: '4. קפיצה עקיפה (Indirect Call)',
            sub: 'המעבד קופץ לכתובת שב-Slot 1 ומריץ את Derived::speak() בזמן ריצה',
            tone: 'success',
          },
        ],
        note: 'עקרון Zero-Overhead של C++: מחלקה ללא אף פונקציה וירטואלית לא מקבלת vptr וגודלה לא גדל כלל.',
        caption: 'כל קריאה וירטואלית עולה דה-רפרנס כפול (vptr ← vtable) ומקשה על הקומפיילר לבצע Inlining.',
      },
      steps: [
        {
          title: 'Static Dispatch מול Dynamic Dispatch',
          body: 'עבור מתודה רגילה (לא virtual), הקומפיילר מקשר את הקריאה בזמן קומפילציה לפי הטיפוס הסטטי של המצביע (Base*). הוספת virtual מסמנת לקומפיילר לדחות את בחירת המימוש לזמן ריצה לפי הטיפוס הדינמי האמיתי של האובייקט.',
        },
        {
          title: 'הפרדת זיכרון: vtable אחת למחלקה, vptr אחד לאובייקט',
          body: 'הקומפיילר בונה עבור כל מחלקה עם פונקציה וירטואלית טבלה סטטית (vtable) שממפה אינדקס קבוע לכתובת הפונקציה המתאימה (Derived דורסת את התאים שהחליפה עם override). כל אובייקט שנוצר מקבל מצביע נסתר (vptr) שמאותחל ע"י הבנאי להצביע לטבלה של מחלקתו.',
        },
        {
          title: 'עלות הביצועים (למה לא הכל virtual ב-C++?)',
          body: 'קריאה וירטואלית דורשת טעינת vptr מהאובייקט, טעינת כתובת מה-vtable וקפיצה עקיפה (שעלולה לגרום ל-Branch Misprediction ול-Cache Miss), וגם מונעת לרוב Inlining בלולאות חמות. בנוסף, כל אובייקט גדל בגודל מצביע (8 בתים). לכן ב-C++ משלמים על פולימורפיזם רק כשמבקשים אותו.',
        },
        {
          title: 'חוק הזהב: virtual Destructor במחלקת בסיס פולימורפית',
          body: 'כשמוחקים אובייקט יורש דרך Base*, רק virtual ~Base() מבטיח שהקריאה תעבור דרך ה-vtable של Derived: תחילה ירוץ ~Derived() וישחרר את משאבי היורש, ומיד אחריו ירוץ אוטומטית ~Base(). אם לא מיועד למחיקה פולימורפית — מגדירים את ~Base() כ-protected ולא-virtual.',
        },
      ],
      interviewerLooksFor: [
        'הבחנה מדויקת בין vtable (אחת למחלקה, סטטית) ל-vptr (אחד לכל אובייקט, מגדיל את sizeof של האובייקט).',
        'הבנת המחיר האמיתי (מניעת Inlining, Indirection, גודל אובייקט) והסבר מנומק ל-virtual destructor.',
      ],
      commonMistakes: [
        'לחשוב שכל אובייקט שומר בתוכו עותק של כל ה-vtable.',
        'לשכוח את מילת המפתח override ביורש (טעות קטנה בחתימה או ב-const יוצרת פונקציה חדשה במקום דריסה!).',
      ],
      followUp: {
        question: 'מה קורה ב-C++ אם קוראים לפונקציה virtual מתוך ה-Constructor או ה-Destructor של מחלקת הבסיס Base?',
        answer:
          'היא תמיד תקרא לגרסה של Base — לעולם לא לגרסה של Derived! בזמן ש-Base::Base() רץ, תת-האובייקט של Derived עדיין לא נבנה (שדותיו לא מאותחלים), ולכן הקומפיילר מכוון את ה-vptr זמנית אל Base::vtable. באופן סימטרי, בזמן ~Base() חלק Derived כבר נהרס וה-vptr הוחזר ל-Base::vtable. קריאה לפונקציה pure virtual במצב כזה אף תקריס את התוכנית.',
      },
    },
  },
  {
    id: 'smart-pointers-raii',
    level: 7,
    order: 3,
    title: 'RAII ומצביעים חכמים: unique, shared ו-weak',
    subtitle: 'ניהול משאבים דטרמיניסטי ללא delete ידני — ואיך שוברים מעגל הפניות עם weak_ptr',
    category: 'oop',
    estimatedMinutes: 12,
    principles: ['memory-abstraction', 'invariant'],
    prompt:
      'מהו עקרון RAII ב-C++, ואיך שלושת המצביעים החכמים (unique_ptr, shared_ptr ו-weak_ptr) מממשים אותו? הסבר מתי בוחרים בכל אחד מהם, איך נוצר מעגל הפניות (Cyclic Reference) שגורם ל-Memory Leak גם כשמשתמשים ב-shared_ptr, ואיך weak_ptr פותר אותו.',
    clarifications: [
      'RAII לא מוגבל רק לזיכרון Heap — הוא מנהל כל משאב בעל סוף חיים (Mutex, קובץ, Socket).',
      'חשוב להתייחס למבנה ה-Control Block, לספירת הפניות (strong_count מול weak_count) ולעלות של כל מצביע.',
    ],
    hints: [
      'חשוב על מה שמובטח ב-C++ ביציאה מ-Scope (כולל בזמן חריגה — Stack Unwinding): ה-Destructor של אובייקטים מקומיים על ה-Stack תמיד רץ!',
      'השווה מודלי בעלות: בעלות בלעדית (העברה רק דרך move), בעלות משותפת (מונה הפניות אטומי), ותצפית ללא בעלות.',
      'צייר שני אובייקטים A ו-B שכל אחד מחזיק shared_ptr לשני. מה קורה למונה ההפניות כשהפונקציה שיצרה אותם מסתיימת?',
    ],
    checkpoints: [
      {
        prompt: 'אובייקט Parent מחזיק shared_ptr ל-Child, ו-Child מחזיק shared_ptr חזרה ל-Parent. הפונקציה שיצרה אותם מסתיימת. מה יקרה לזיכרון?',
        options: [
          {
            label: 'המצביעים המקומיים נהרסים, ולכן גם Parent וגם Child משוחררים אוטומטית',
            isCorrect: false,
            feedback:
              'ביציאה מהפונקציה המונה של כל אחד יורד מ-2 ל-1 — לא ל-0! ל-Parent יש עדיין הפניה חזקה מ-Child ולהפך, ולכן אף Destructor לא רץ.',
          },
          {
            label: 'נוצר Memory Leak: מונה ההפניות של שניהם נתקע על 1 לנצח והזיכרון לעולם לא משתחרר',
            isCorrect: true,
            feedback:
              'בדיוק! זהו הכשל הקלאסי של ספירת הפניות (Reference Counting). כדי לשבור את המעגל, הקשר הלא-בעלים (Child → Parent) הופך ל-weak_ptr שלא מגדיל את strong_count.',
          },
          {
            label: 'ה-Destructor של shared_ptr מריץ Mark-and-Sweep ומזהה את המעגל',
            isCorrect: false,
            feedback:
              'ל-C++ אין Tracing Garbage Collector! שחרור shared_ptr מבוסס אך ורק על מונה ההפניות ב-Control Block.',
          },
        ],
      },
      {
        prompt: 'למה ההמלצה הגורפת ב-C++ מודרני היא להתחיל תמיד מ-unique_ptr ורק בצורך אמיתי לעבור ל-shared_ptr?',
        options: [
          {
            label: 'כי unique_ptr עולה אפס תקורה (ללא Control Block וללא מונה אטומי) וכופה בעלות ברורה וחד-משמעית',
            isCorrect: true,
            feedback:
              'בול! unique_ptr שוקל בדיוק כמו מצביע גולמי, אינו מקצה Control Block ולא מבצע פעולות Atomic יקרות בהעתקה. בנוסף, בעלות יחידה מונעת מעגלי הפניות ומבהירה ארכיטקטונית מי אחראי על אורך החיים — ותמיד אפשר להמיר אותו בהמשך ל-shared_ptr דרך std::move.',
          },
          {
            label: 'כי shared_ptr אינו בטוח לשימוש עם std::vector',
            isCorrect: false,
            feedback:
              'שניהם עובדים מצוין בתוך קונטיינרים של STL (ב-unique_ptr פשוט מעבירים אליהם דרך std::move / emplace_back).',
          },
          {
            label: 'כי unique_ptr שומר את האובייקט על ה-Stack במקום על ה-Heap',
            isCorrect: false,
            feedback:
              'המצביע החכם עצמו (העטיפה בגודל 8 בתים) יושב על ה-Stack, אבל האובייקט שהוא מנהל הוקצה על ה-Heap.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'RAII קושר רכישת משאב לבנאי ושחרורו ל-Destructor של אובייקט ב-Stack. unique_ptr נותן בעלות בלעדית באפס תקורה; shared_ptr מנהל בעלות משותפת ב-Control Block; ו-weak_ptr מאפשר תצפית בטוחה (lock()) ששוברת מעגלי הפניות.',
      naiveApproach:
        'להגיד "פשוט נשתמש ב-shared_ptr בכל מקום במקום new/delete וכך לא יהיו דליפות" — ולהתעלם ממעגלי הפניות, מתקורת Control Block ופעולות Atomic, ומתכנון בעלות נקי.',
      visual: {
        type: 'cycle',
        title: 'מעגל הפניות עם shared_ptr לעומת שבירת המעגל עם weak_ptr',
        loops: [
          {
            label: 'בעלות מעגלית (באג!) — ביציאה מה-Scope, strong_count נשאר 1 אצל שניהם ← Memory Leak',
            tone: 'danger',
            closed: true,
            nodes: ['Parent (strong=1)', 'shared_ptr', 'Child (strong=1)', 'shared_ptr'],
          },
          {
            label: 'שבירת המעגל עם weak_ptr — Child צופה ב-Parent בלי בעלות ← שחרור דטרמיניסטי',
            tone: 'success',
            closed: false,
            nodes: ['Parent (strong=1)', 'shared_ptr', 'Child (strong=1)', 'weak_ptr (strong+0)'],
          },
        ],
        caption: 'כאשר Parent יוצא מה-Scope: strong_count שלו יורד ל-0 ← Parent נהרס ← ה-shared_ptr ל-Child נהרס ← Child נהרס!',
      },
      steps: [
        {
          title: 'RAII: הפיכת שחרור משאבים לאינווריאנט',
          body: 'במקום לזכור לקרוא ל-delete או unlock בכל נתיב יציאה (return מוקדם או Exception), עוטפים את המשאב באובייקט מקומי. ה-Destructor שלו מובטח לרוץ ביציאה מה-Scope (Stack Unwinding) — בדיוק כמו std::lock_guard עבור Mutex או std::fstream עבור קובץ.',
        },
        {
          title: 'std::unique_ptr — ברירת המחדל (בעלות בלעדית)',
          body: 'מונע העתקה בזמן קומפילציה (copy constructor מחוק) ומאפשר רק העברת בעלות מפורשת באמצעות std::move. זהה בגודל ובביצועים למצביע גולמי (Zero-Overhead). ניצור אותו עם std::make_unique<T>(...).',
        },
        {
          title: 'std::shared_ptr — בעלות משותפת ו-Control Block',
          body: 'מתחזק ב-Heap מבנה Control Block עם strong_count ו-weak_count. כל העתקה/השמדה מעדכנת את המונה בפעולה אטומית (בטוחה ל-Threads, עם עלות ביצועים קלה). כשה-strong_count מגיע ל-0 האובייקט נהרס. מומלץ ליצור עם std::make_shared<T>(...) שמבצע הקצאת Heap אחת משולבת לאובייקט ול-Control Block.',
        },
        {
          title: 'std::weak_ptr — שבירת מעגלים וגישה בטוחה דרך lock()',
          body: 'מצביע לא-בעלים שמגדיל רק weak_count. כדי להשתמש באובייקט קוראים ל-wp.lock() שמחזיר באופן אטומי shared_ptr זמני (המאריך זמנית את חיי האובייקט למשך השימוש) או nullptr אם האובייקט כבר נהרס — כך נמנעים גם מ-Memory Leak וגם מ-Dangling Pointer!',
        },
      ],
      interviewerLooksFor: [
        'הבנת RAII כעקרון כללי לכל משאב (לא רק זיכרון) והשימוש ב-Stack Unwinding לבטיחות בחריגות.',
        'יכולת להסביר מדויק איך weak_ptr.lock() מונע גם דליפה במעגל וגם Race Condition של בדיקת expired() ואז גישה.',
      ],
      commonMistakes: [
        'לבדוק if (!wp.expired()) ואז לגשת לאובייקט במקום להשתמש ישירות ב-if (auto sp = wp.lock()) (ב-Multithreading האובייקט יכול להיהרס בין הבדיקה לגישה!).',
        'ליצור שני shared_ptr נפרדים מאותו מצביע גולמי (int* raw = new int; shared_ptr a(raw); shared_ptr b(raw);) — יוצר שני Control Blocks וגורם ל-Double Free!',
      ],
      followUp: {
        question: 'מדוע std::make_shared<T>() עדיף לרוב על shared_ptr<T>(new T()), והאם יש מקרה קצה שבו דווקא עדיף להימנע ממנו?',
        answer:
          'make_shared מבצע הקצאת Heap אחת משותפת לאובייקט ול-Control Block (פחות פיצול זיכרון, Cache Locality טוב יותר, ובטיחות מחריגות בהערכת פרמטרים). מקרה הקצה הנדיר שבו עדיף להימנע ממנו: אם האובייקט עצום בגודלו (עשרות MB) וקיימים weak_ptr שנשארים חיים זמן רב אחרי מות כל ה-shared_ptr — במקרה כזה ה-Destructor של האובייקט ירוץ, אך הזיכרון המשותף של הבלוק לא יחזור ל-OS עד שגם כל ה-weak_ptr ישוחררו (כי ה-Control Block יושב באותו בלוק).',
      },
    },
  },
  {
    id: 'pass-by-value-ref-ptr',
    level: 7,
    order: 4,
    title: 'העברה בערך, בהפניה ובמצביע (ומתי const T&?)',
    subtitle: 'איך חתימת פונקציה אחת משפיעה על ביצועים, בטיחות, Temporaries ו-Object Slicing',
    category: 'oop',
    estimatedMinutes: 9,
    principles: ['memory-abstraction', 'defense-in-depth'],
    prompt:
      'ב-C++ יש ארבע דרכים נפוצות להעביר פרמטר לפונקציה: בערך (T), בהפניה (T&), בהפניה קבועה (const T&) ובמצביע (T* / const T*). הסבר את ההבדלים המעשיים והחומרתיים ביניהן, מתי משתמשים דווקא ב-const T&, ומתי בכל זאת עדיף להעביר בערך או במצביע.',
    clarifications: [
      'התמקד ב-C++ כבסיס, אך שים לב גם להבדל המפורסם מול Java/Python ("העברת ההפניה בערך").',
      'התייחס לטיפוסים קטנים (int/double) מול אובייקטים גדולים (std::vector/std::string) ולעבודה עם rvalues/Temporaries.',
    ],
    hints: [
      'מה קורה בזיכרון כשמעבירים std::vector בגודל מיליון איברים בערך לעומת בהפניה?',
      'ומה קורה להפך — כשמעבירים int בודד (4 בתים) כ-const int& במקום int? חשב על רגיסטרים ו-Dereference!',
      'מה היתרון של const T& מול T& כשקוראים לפונקציה עם ערך זמני כמו print("hello"), ומתי צריך T* במקום T&?',
    ],
    checkpoints: [
      {
        prompt: 'מדוע עדיף להעביר טיפוסים פרימיטיביים קטנים (כמו int, double או מצביע) בערך ולא כ-const int&?',
        options: [
          {
            label: 'בערך הנתון נכנס ישירות לרגיסטר של המעבד; ב-const int& עוברת כתובת (8 בתים) שנדרשת ל-Dereference ומקשה על אופטימיזציות בגלל Aliasing',
            isCorrect: true,
            feedback:
              'מדויק! העתקת 4–8 בתים לרגיסטר זולה יותר מהעברת כתובת של 8 בתים וקריאה עקיפה מהזיכרון. בנוסף, העברה בערך מבטיחה לקומפיילר שאין Aliasing (אף מצביע אחר לא ישנה את הערך המקומי), מה שמאפשר אופטימיזציות חזקות יותר.',
          },
          {
            label: 'כי אי אפשר ליצור הפניה (Reference) לטיפוס פרימיטיבי ב-C++',
            isCorrect: false,
            feedback:
              'אפשר בהחלט ליצור const int& או int& — זה פשוט מיותר ופחות יעיל לקריאה בלבד של טיפוס קטן.',
          },
          {
            label: 'כי העברה בערך מקצה את המשתנה ב-Heap',
            isCorrect: false,
            feedback:
              'להפך — פרמטר בערך עובר ברגיסטר או על ה-Stack, ללא כל מעורבות של ה-Heap.',
          },
        ],
      },
      {
        prompt: 'אתה כותב פונקציה countVowels(...) שקוראת std::string גדול בלי לשנותו, ורוצה שאפשר יהיה לקרוא גם countVowels("Shalom") (ערך זמני). איזו חתימה נכונה?',
        options: [
          {
            label: 'int countVowels(std::string& text)',
            isCorrect: false,
            feedback:
              'הקוד לא יתקמפל עבור countVowels("Shalom")! הפניה לא-קבועה (non-const lvalue reference) אינה יכולה להיקשר לאובייקט זמני (Temporary/rvalue), וגם מאפשרת שינוי בטעות.',
          },
          {
            label: 'int countVowels(const std::string& text) — או אפילו std::string_view ב-C++17',
            isCorrect: true,
            feedback:
              'מעולה! const std::string& מונע העתקה של מחרוזות קיימות, אוכף אי-שינוי בקומפילציה, ונקשר גם ל-Temporaries (תוך הארכת חייהם עד סוף הקריאה). וב-C++17, std::string_view (מועבר בערך — רק מצביע + אורך) אפילו טוב יותר כי הוא חוסך גם יצירת std::string זמני מליטרל "Shalom"!',
          },
          {
            label: 'int countVowels(std::string text)',
            isCorrect: false,
            feedback:
              'זה יתקמפל ויעבוד, אבל עבור מחרוזת קיימת של 10MB יתבצע שכפול עמוק ויקר ב-Heap לחינם!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'לטיפוסים קטנים וזולים להעתקה (int, double, string_view) — מעבירים בערך (T). לאובייקטים גדולים לקריאה בלבד — const T& (אפס העתקה, בטיחות const וקבלת Temporaries). לשינוי חובה — T&. כשהארגומנט אופציונלי (יכול להיות nullptr) — T* או const T*.',
      naiveApproach:
        'לחשוב ש-"Reference תמיד מהיר יותר מ-Value" (לא נכון לטיפוסים קטנים!) או להשתמש במצביעים גולמיים לכל דבר במקום להביע כוונה (Non-null / Read-only) דרך מערכת הטיפוסים.',
      visual: {
        type: 'cards',
        title: 'מדריך הבחירה לחתימת פרמטרים ב-C++',
        items: [
          {
            top: 'העברה בערך',
            main: 'T x',
            bottom: 'מעולה ל-int / double / מצביעים / string_view (רגיסטר). יקר מאוד ל-vector/string!',
            tone: 'accent',
          },
          {
            top: 'ברירת המחדל לקריאה',
            main: 'const T& x',
            bottom: 'אפס העתקה (O(1)) • מונע שינוי בטעות • מקבל גם ערכים זמניים (rvalues)',
            tone: 'success',
          },
          {
            top: 'שינוי אובייקט הקורא',
            main: 'T& x',
            bottom: 'עדכון ישיר In-place • מובטח לא-null • לא נקשר לערכים זמניים',
            tone: 'warm',
          },
          {
            top: 'אופציונלי / ניתן להזזה',
            main: 'T* / const T*',
            bottom: 'מביע שאפשר nullptr • ניתן ל-Re-seating • חובה לבדוק null לפני גישה',
            tone: 'warning',
          },
        ],
        caption: 'בחירת החתימה הנכונה מתעדת חוזה ברור לקורא, מונעת באגים בקומפילציה ומייתרת העתקות מיותרות.',
      },
      steps: [
        {
          title: 'מתי בוחרים בערך (T) ומתי ב-const T&?',
          body: 'כלל אצבע: טיפוס שגודלו עד כשתי מילות מעבד (כ-16 בתים) והעתקתו טריוויאלית (int, double, מצביע, std::string_view, std::span) — מעבירים בערך כדי שיעבור ברגיסטרים. אובייקטים גדולים או כאלה שמקצים זיכרון פנימי (vector, map, string, מחלקות מורכבות) — מעבירים ב-const T& כדי לחסוך Copy Constructor.',
        },
        {
          title: 'למה const T& חזק כפליים מ-T&?',
          body: 'ראשית, const-correctness: הקומפיילר אוסר על הפונקציה לשנות את הארגומנט בטעות וגם מאפשר לקרוא לה מתוך פונקציות const אחרות. שנית, const T& רשאי להיקשר ל-rvalue (תוצאת ביטוי או המרה זמנית), בעוד T& דורש lvalue קיים בעל כתובת.',
        },
        {
          title: 'הפניה (T&) מול מצביע (T*)',
          body: 'הפניה חייבת להיות מאותחלת מיד ולא יכולה להצביע לכתובת אחרת לאחר מכן — היא מעבירה לקורא חוזה ברור: "אובייקט זה חובה ואינו null". מצביע מביע אופציונליות (nullptr חוקי), מאפשר Re-seating ואריתמטיקת מצביעים, אך מחייב בדיקת null.',
        },
        {
          title: 'תזכורת חשובה לשפות מנוהלות (Java / Python / JS)',
          body: 'בראיונות רבים שואלים: "האם Java או Python הן Pass by Reference?" התשובה המדויקת: לא! הן Pass by Value of the Reference (Call by Sharing). מועבר עותק של ההפניה לאובייקט: שינוי שדה בתוך האובייקט ישתקף בחוץ, אבל השמה מחדש לפרמטר (obj = new Foo()) לא תשנה את המשתנה של הקורא.',
        },
      ],
      interviewerLooksFor: [
        'הבנת הטרייד-אוף האמיתי של רגיסטרים מול Indirection עבור טיפוסים קטנים, ולא שינון עיוור של "תמיד const&".',
        'הבחנה חדה בין Semantics של Reference (חובה, ללא null, ללא Re-seating) ל-Pointer (אופציונלי, nullable).',
      ],
      commonMistakes: [
        'להעביר אובייקט פולימורפי בערך (void render(Shape s)) וליפול ל-Object Slicing.',
        'לטעון ש-Java או Python מעבירות אובייקטים ב-Pass by Reference טהור (ולא להסביר למה swap(a, b) של שתי הפניות לא עובד בהן).',
      ],
      followUp: {
        question: 'מהו Object Slicing ב-C++, ואיך העברה בערך שוברת פולימורפיזם?',
        answer:
          'אם פונקציה מקבלת מחלקת בסיס בערך — void draw(Shape s) — ושולחים לה Circle c, מופעל Copy Constructor של Shape בלבד: כל השדות הנוספים של Circle נחתכים (Sliced), וה-vptr של העותק המקומי s מכוון ל-Shape::vtable במקום ל-Circle::vtable! לכן אובייקטים פולימורפיים מעבירים תמיד בהפניה (const Shape&) או במצביע (const Shape*).',
      },
    },
  },
  {
    id: 'endianness-bit-layout',
    level: 7,
    order: 5,
    title: 'Endianness וייצוג שליליים (משלים ל-2)',
    subtitle: 'איך 0x12345678 נפרס בבתים בזיכרון ב-Little מול Big Endian — ולמה מעבדים בחרו ב-Two\'s Complement',
    category: 'oop',
    estimatedMinutes: 11,
    principles: ['information-encoding', 'memory-abstraction'],
    prompt:
      'מחשב שומר מספר שלם בן 32 ביט: 0x12345678. איך ייראו ארבעת הבתים שלו בזיכרון בארכיטקטורת Little Endian לעומת Big Endian, ואיפה ההבדל הזה יכול לשבור מערכת אמיתית? בחלק השני: הסבר איך מיוצגים מספרים שליליים בשיטת משלים ל-2 (Two\'s Complement) ולמה כל מעבד מודרני בחר בה על פני "סיבית סימן + גודל".',
    clarifications: [
      'Endianness משפיע על סדר הבתים (Bytes) של ערך רב-ביתי בזיכרון — לא על סדר הסיביות בתוך בית ולא על אופרטורי הזזה (<< / >>).',
      'בשאלת משלים ל-2 חשוב להסביר גם את היתרון החומרתי (ALU) וגם את אסימטריית הטווח (למשל [-128, 127] ב-8 ביט).',
    ],
    hints: [
      'זכור את המפתח הפשוט: Little Endian = "הקצה הקטן (LSB, הבית 0x78) בכתובת הנמוכה ביותר"; Big Endian = "הקצה הגדול (MSB, הבית 0x12) בכתובת הנמוכה ביותר".',
      'חשוב על תקשורת רשת בין מחשבים שונים (או קריאת קובץ בינארי): מה יקרה אם שרת x86 ישלח struct גולמי מעל TCP למערכת Big Endian?',
      'במשלים ל-2, נסה לחבר בבינארי 8-ביטי את +5 (00000101) עם -3 (11111101) בעזרת חיבור רגיל בלבד — מה קורה לסיבית הנשא (Carry)?',
    ],
    checkpoints: [
      {
        prompt: 'על מעבד x86-64 (Little Endian), שמרנו uint32_t x = 0x12345678 בכתובת 0x1000. איזה בית יימצא בכתובת 0x1000 (כלומר ((uint8_t*)&x)[0])?',
        options: [
          {
            label: '0x12 (הבית המשמעותי ביותר)',
            isCorrect: false,
            feedback:
              'זהו סדר Big Endian (כמו Network Byte Order). ב-Little Endian הבית הפחות משמעותי (LSB) יושב ראשון בכתובת הנמוכה!',
          },
          {
            label: '0x78 (הבית הפחות משמעותי — LSB)',
            isCorrect: true,
            feedback:
              'בול! ב-Little Endian הבתים מסודרים מהכתובת הנמוכה לגבוהה: 0x78, 0x56, 0x34, 0x12. זו גם הדרך הקלאסית לזהות Endianness בזמן ריצה: לשמור uint32_t v = 1 ולבדוק אם הבית הראשון הוא 1.',
          },
          {
            label: '0x87 (היפוך סיביות של הבית האחרון)',
            isCorrect: false,
            feedback:
              'מלכודת נפוצה! Endianness הופך את סדר הבתים (Byte Order), אף פעם לא את סדר הסיביות בתוך בית בודד.',
          },
        ],
      },
      {
        prompt: 'מה היתרון ההנדסי הגדול ביותר של משלים ל-2 (Two\'s Complement) על פני ייצוג Sign-Magnitude (סיבית סימן + ערך מוחלט)?',
        options: [
          {
            label: 'אפס יחיד (אין +0 ו--0) ואותו מעגל חיבור בינארי ב-ALU עובד זהה למספרים מסומנים (signed) ולא-מסומנים (unsigned)',
            isCorrect: true,
            feedback:
              'מדויק! במשלים ל-2 חיבור 5 + (-3) הוא פשוט 00000101 + 11111101 = (1)00000010 = 2 (ה-Carry התשיעי נזרק), בלי שום חומרת חיסור נפרדת ובלי שני ייצוגים לאפס!',
          },
          {
            label: 'הוא מאפשר לייצג מספרים חיוביים גדולים פי 2 באותו מספר ביטים',
            isCorrect: false,
            feedback:
              'הטווח החיובי זהה (עד 2^(N-1) - 1), ורק בצד השלילי מרוויחים ערך אחד נוסף (-2^(N-1)) במקום לבזבז קוד על -0.',
          },
          {
            label: 'הוא מונע לחלוטין גלישת מספרים (Integer Overflow)',
            isCorrect: false,
            feedback:
              'גלישה עדיין אפשרית בכל ייצוג סופי (למשל 127 + 1 ב-int8 הופך ל--128). היתרון הוא פשטות החומרה וחד-ערכיות של 0.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'ב-Little Endian (x86/ARM) הבית הנמוך 0x78 נשמר בכתובת הנמוכה ביותר; ב-Big Endian (פרוטוקולי רשת) הבית הגבוה 0x12 נשמר ראשון. משלים ל-2 (-x = ~x + 1) מבטל את -0 ומאפשר ל-ALU להשתמש באותו מעגל חיבור בדיוק לחיוביים ולשליליים.',
      naiveApproach:
        'לבלבל בין היפוך בתים להיפוך ביטים, לשכוח המרת Network Byte Order ברשתות, או להגיד על משלים ל-2 רק "הופכים ביטים ומוסיפים 1" בלי להסביר למה זה המבנה האלגברי המושלם לחומרת המעבד.',
      visual: {
        type: 'array',
        title: 'פריסת 0x12345678 בזיכרון: Little Endian (משמאל) מול Big Endian (מימין)',
        cells: [
          { idx: 'LE +0', val: '0x78', tone: 'accent' },
          { idx: 'LE +1', val: '0x56', tone: 'soft' },
          { idx: 'LE +2', val: '0x34', tone: 'soft' },
          { idx: 'LE +3', val: '0x12', tone: 'warm' },
          { idx: 'BE +0', val: '0x12', tone: 'warm' },
          { idx: 'BE +1', val: '0x34', tone: 'soft' },
          { idx: 'BE +2', val: '0x56', tone: 'soft' },
          { idx: 'BE +3', val: '0x78', tone: 'accent' },
        ],
        pointers: [
          { idx: 0, label: 'LSB (x86/ARM)', tone: 'accent' },
          { idx: 4, label: 'MSB (Network)', tone: 'warm' },
        ],
        note: 'במשלים ל-2 (32 ביט): -1 = 0xFFFFFFFF (כל הביטים 1), ו-INT_MIN = 0x80000000 (-2³¹) — טווח אסימטרי ב-1.',
        caption: 'שליחה ישירה של בתים גולמיים בין מכונות בלי htonl/ntohl תהפוך 0x12345678 ל-0x78563412!',
      },
      steps: [
        {
          title: 'Little Endian מול Big Endian — סדר בתים בלבד',
          body: 'עבור 0x12345678: ב-Little Endian הכתובות העולות מכילות 78, 56, 34, 12; ב-Big Endian הן מכילות 12, 34, 56, 78. ב-Little Endian כתובת של int32 זהה לכתובת הבית הנמוך שלו (נוח להמרות רוחב ולחיבור רב-ביתי), ואילו Big Endian נבחר כתקן הרשת (Network Byte Order) כי קריאת המספר תואמת את סדר השידור.',
        },
        {
          title: 'איפה באגי Endianness קורים במציאות?',
          body: 'בכל סריאליזציה בינארית: שליחת חבילות רשת (TCP/IP headers, פורטים וכתובות — חובה להמיר עם htons/htonl ו-ntohs/ntohl), קריאת פורמטי קבצים בינאריים (PNG, ELF, WAV), והמרות מצביעים (Type Punning) בקוד Embedded/C. לעומת זאת, פעולות אריתמטיות והזזת סיביות (<<, >>) פועלות על הערך הלוגי ולכן תלויות-ערך ולא Endianness.',
        },
        {
          title: 'מתמטיקה של משלים ל-2 (Two\'s Complement)',
          body: 'ב-N ביטים, משקל הסיבית העליונה (MSB) הוא -2^(N-1) במקום +2^(N-1), ושאר הסיביות חיוביות רגילות. כך 11111111 ב-8 ביט הוא -128 + 127 = -1, והטווח הוא [-2^(N-1), 2^(N-1) - 1]. מאחר ש-(~x) + x = -1 (כל הסיביות 1), מתקבל מיידית -x = (~x) + 1.',
        },
        {
          title: 'הקסם החומרתי: חשבון מודולרי אחיד',
          body: 'כי משלים ל-2 הוא ייצוג עקבי מודולו 2^N, ה-ALU לא זקוק למעגל נפרד לחיבור שליליים: חיבור a + (-b) מתבצע באותה פקודת ADD בדיוק כמו חיבור unsigned, ויש רק אפס אחד (00000000).',
        },
      ],
      interviewerLooksFor: [
        'יכולת לכתוב בשורה אחת בדיקת Endianness ב-C (או לציין std::endian::native ב-C++20) והזכרת htonl/ntohl ברשתות.',
        'הבנת המשמעות המתמטית של משלים ל-2 (חשבון מודולו 2^N ואיחוד מעגל ה-ALU) מעבר ל"הופכים ביטים ומוסיפים 1".',
      ],
      commonMistakes: [
        'לטעון ש-Endianness משנה את התוצאה של אופרטור ההזזה x >> 1 (הזזה פועלת על הערך המספרי ברגיסטר, לא על פריסת הבתים ב-RAM).',
        'לשכוח שהטווח במשלים ל-2 אסימטרי ([-128, +127] ולא [-127, +127]).',
      ],
      followUp: {
        question: 'מה קורה כשמחשבים -INT_MIN (או abs(INT_MIN)) בטיפוס int32_t ב-C/C++?',
        answer:
          'ב-32 ביט INT_MIN הוא -2,147,483,648 (0x80000000), אבל המספר החיובי המקסימלי הוא +2,147,483,647 (0x7FFFFFFF). הפיכת ביטים של 0x80000000 נותנת 0x7FFFFFFF, ותוספת 1 מחזירה בדיוק 0x80000000 — כלומר INT_MIN עצמו (עדיין שלילי!). יתרה מכך, ב-C/C++ גלישה של signed integer היא התנהגות לא מוגדרת (UB), ולכן בקוד רגיש ממירים קודם לטיפוס רחב יותר (int64_t) או ל-unsigned לפני ההיפוך.',
      },
    },
  },
  {
    id: 'interface-vs-abstract',
    level: 7,
    order: 6,
    title: 'ממשק מול מחלקה אבסטרקטית — והרכבה מול ירושה',
    subtitle: 'מתי מגדירים חוזה טהור (Can-Do), מתי מחלקה אבסטרקטית (Is-A), ולמה Composition מנצח Inheritance',
    category: 'oop',
    estimatedMinutes: 10,
    principles: ['defense-in-depth', 'invariant'],
    prompt:
      'מה ההבדל המהותי (לא רק בתחביר!) בין ממשק (Interface) לבין מחלקה אבסטרקטית (Abstract Class)? ובהמשך ישיר לכך — מה פירוש הכלל המפורסם "Favor Composition over Inheritance", ואיזה באגים הנדסיים קשים הוא מונע במערכות גדולות?',
    clarifications: [
      'ב-C++ אין מילת מפתח interface — ממשק ממומש כמחלקה מופשטת טהורה (Pure Virtual Methods = 0, ללא שדות מצב ועם virtual destructor).',
      'חשוב להתייחס הן לעיצוב מערכת (Coupling ושינויים עתידיים) והן לבעיות קלאסיות כמו Fragile Base Class ו-Diamond Problem.',
    ],
    hints: [
      'חשוב על ההבדל הסמנטי: Interface מגדיר יכולת או חוזה ("יודע לבצע X" — Can-Do), ואילו Abstract Class מגדיר משפחה קרובה עם מצב משותף ("הוא סוג של Y" — Is-A).',
      'נסה לעצב היררכיה של ברווזים או משתמשים עם 4 תכונות בלתי תלויות (עף/לא עף, שוחה/לא שוחה, מרחוק/במשרד, חלקי/מלא) בעזרת ירושה בלבד — כמה תת-מחלקות תצטרך?',
      'חשוב מה קורה כשמשנים מימוש פנימי של מתודה במחלקת אב שירשו ממנה 15 מחלקות אחרות (בעיית בסיס שביר).',
    ],
    checkpoints: [
      {
        prompt: 'מתי דווקא *מוצדק* לבחור במחלקה אבסטרקטית במקום בממשק טהור?',
        options: [
          {
            label: 'כשרוצים שמחלקה אחת תממש כמה יכולות בלתי תלויות במקביל',
            isCorrect: false,
            feedback:
              'בדיוק להפך! ברוב שפות ה-OOP (Java/C#) אפשר לרשת רק ממחלקה אבסטרקטית אחת, אבל לממש מספר בלתי מוגבל של ממשקים.',
          },
          {
            label: 'כשיש משפחת מחלקות קרובות (Is-A אמיתי) שמשתפות מצב (State), אתחול בבנאי ושלד אלגוריתם משותף (Template Method)',
            isCorrect: true,
            feedback:
              'מדויק! לדוגמה, AbstractHttpParser שמחזיק Buffer משותף, לוגיקת פירוק כותרות בסיסית ואוכף סדר שלבים (Template Method), ומשאיר לתתי-המחלקות רק לממש את parseBody().',
          },
          {
            label: 'כשהמטרה היחידה היא ביצועים גבוהים יותר בזמן ריצה',
            isCorrect: false,
            feedback:
              'ההחלטה בין ממשק לאבסטרקטית היא קודם כל החלטת מודלינג וארכיטקטורה (חוזה מול שיתוף מצב), לא אופטימיזציית מיקרו.',
          },
        ],
      },
      {
        prompt: 'מערכת תמחור התחילה עם ירושה Order ← DiscountedOrder ← ExpressDiscountedOrder ← VipExpressDiscountedOrder. איזו בעיה נוצרה כאן ומה הפתרון?',
        options: [
          {
            label: 'התפוצצות קומבינטורית של מחלקות וצימוד קשיח (Inheritance Explosion) — הפתרון הוא Composition: Order שמחזיק רכיבי ShippingPolicy ו-DiscountPolicy',
            isCorrect: true,
            feedback:
              'בול! עם k צירים בלתי תלויים, ירושה יוצרת עד 2^k תת-מחלקות ומונעת שינוי התנהגות בזמן ריצה. הרכבה (Composition) מפרידה כל ציר לממשק קטן ומוזרק — O(k) מחלקות פשוטות, בלתי תלויות ובדיקות!',
          },
          {
            label: 'צריך פשוט להוסיף ירושה מרובה כדי לשלב את כל תתי-המחלקות יחד',
            isCorrect: false,
            feedback:
              'ירושה מרובה של מחלקות עם מצב מחריפה את הצימוד, מכניסה את בעיית היהלום (Diamond Problem) ועדיין לא מאפשרת החלפת התנהגות דינמית בזמן ריצה.',
          },
          {
            label: 'להפוך את כל המתודות ל-static כדי לחסוך היררכיה',
            isCorrect: false,
            feedback:
              'מתודות static מבטלות פולימורפיזם ויוצרות צימוד קשיח שלא ניתן להרחיב או לבדוק עם Mocks.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'ממשק מגדיר חוזה יכולת ללא מצב (Can-Do) ומאפשר מימוש מרובה וצימוד נמוך; מחלקה אבסטרקטית משתפת גם מצב ובנאי במשפחה קרובה (Is-A). מעדיפים Composition על Inheritance כי ירושה יוצרת צימוד עמוק, בסיס שביר והתפוצצות קומבינטורית של מחלקות.',
      naiveApproach:
        'לענות רק ברמת התחביר ("בממשק אין מימוש, באבסטרקטית יש" — מה שכבר לא מדויק מאז default methods ב-Java/C#) בלי לדבר על בעלות על מצב, צימוד, בסיס שביר והרכבת יכולות.',
      visual: {
        type: 'table',
        title: 'ממשק מול מחלקה אבסטרקטית מול הרכבה (Composition)',
        headers: ['קריטריון', 'Interface (ממשק)', 'Abstract Class (אבסטרקטית)', 'Composition (הרכבה)'],
        rows: [
          ['קשר סמנטי', 'Can-Do (יכולת / חוזה)', 'Is-A (משפחה קרובה)', 'Has-A (מורכב מרכיבים)'],
          ['שדות מצב ובנאי', 'ללא מצב (Stateless) וללא בנאי', 'כוללת שדות מצב, בנאי ואינווריאנטים', 'כל רכיב שומר על המצב והאינווריאנט שלו'],
          ['ריבוי יכולות', 'מימוש מרובה חופשי (ללא יהלום מצב)', 'לרוב ירושה יחידה בלבד', 'שילוב אינסופי של רכיבים בלתי תלויים'],
          ['רמת צימוד (Coupling)', 'נמוכה מאוד (Black-box contract)', 'גבוהה (White-box, חשיפת protected)', 'נמוכה (תלוי בממשקי הרכיבים בלבד)'],
          {
            cells: ['גמישות בזמן ריצה', 'גבוהה (החלפת מימוש דרך הפניה)', 'סטטית — נקבעת בזמן קומפילציה', 'מקסימלית — החלפת רכיב דינמית והזרקת Mock'],
            highlight: true,
          },
        ],
        caption: 'השילוב המנצח ב-OOP מודרני: הגדרת חוזים בעזרת Interfaces וחיבורם יחד בעזרת Composition.',
      },
      steps: [
        {
          title: 'ממשק (Interface) מול מחלקה אבסטרקטית (Abstract Class)',
          body: 'ממשק מתאר תפקיד חיצוני מנותק ממימוש וממצב (למשל Serializable, PaymentGateway, Lockable) — ולכן מחלקות מעולמות שונים לגמרי יכולות לממש אותו. מחלקה אבסטרקטית מתאימה רק כשיש שורש משותף אמיתי שצריך לאחוז מצב משותף ולאכוף שלד התנהגות (Template Method).',
        },
        {
          title: 'בעיית הבסיס השביר (Fragile Base Class)',
          body: 'בירושה, הבן חשוף לעיתים לפרטי מימוש פנימיים של האב (White-box reuse). דוגמה קלאסית: אם CountingSet יורש מ-HashSet וסופר הכנסות ב-add() וב-addAll(), שינוי פנימי ב-HashSet שבו addAll() מתחיל לקרוא ל-add() יכפיל פתאום את הספירה! בהרכבה (Wrapping/Forwarding) זה לעולם לא קורה.',
        },
        {
          title: 'מניעת התפוצצות קומבינטורית וגמישות בזמן ריצה',
          body: 'ירושה קובעת את ההתנהגות בזמן קומפילציה באופן קשיח. כשמשתמש יכול לשנות סטטוס (למשל מחשבון רגיל ל-Premium) או לשלב כמה תכונות, הרכבה של ממשקים מוזרקים (Has-a) מאפשרת להחליף אסטרטגיה בלחיצת שורה אחת ובלי לבנות עץ ירושה בן עשרות עלים.',
        },
        {
          title: 'כימוס ובדיקתיות (Testability)',
          body: 'מחלקה שמורכבת מממשקים (כמו OrderService שמחזיק IRepository ו-IPaymentClient) מאפשרת להחליף כל רכיב ב-Fake/Mock בבדיקות יחידה ולבודד באגים, בניגוד לעץ ירושה עמוק שבו קשה להבין מאיזו שכבה הגיע כל שדה.',
        },
      ],
      interviewerLooksFor: [
        'יכולת לתת דוגמה קונקרטית ל-Fragile Base Class או להתפוצצות תת-מחלקות, ולא להסתפק בסיסמה "Composition יותר גמיש".',
        'הבנה שממשקים והרכבה משלימים זה את זה (Program to an interface, not an implementation).',
      ],
      commonMistakes: [
        'להשתמש בירושה רק כדי "לחסוך כמה שורות קוד משותפות" בין שתי מחלקות שאין ביניהן קשר Is-A אמיתי (למשל Stack שיורש מ-Vector — וחושף בטעות insert באמצע!).',
        'לטעון שבירושה אסור להשתמש בכלל — ירושה רדודה (שכבה אחת) מממשק או מחלקת בסיס טהורה היא לב הפולימורפיזם.',
      ],
      followUp: {
        question: 'מהי בעיית היהלום (Diamond Problem) בירושה מרובה ב-C++, ואיך פותרים אותה?',
        answer:
          'אם B ו-C יורשים שניהם מ-A, ו-D יורש גם מ-B וגם מ-C, אובייקט D יכיל שני עותקים נפרדים של שדות A — מה שיוצר דו-משמעות בקומפילציה ובזבוז זיכרון. ב-C++ פותרים זאת עם ירושה וירטואלית (class B : virtual public A ו-class C : virtual public A), שדואגת ש-D יחזיק עותק משותף יחיד של A (והבנאי של D מאתחל אותו). בשפות כמו Java/C# מנעו את הבעיה מהשורש ע"י איסור ירושה מרובה של מחלקות עם מצב והתרת ריבוי ממשקים בלבד.',
      },
    },
  },
  {
    id: 'solid-principles-practical',
    level: 7,
    order: 7,
    title: 'עקרונות SOLID בלי סיסמאות',
    subtitle: 'איזה באג אמיתי בקוד צוותי מונע כל אחד מחמשת העקרונות — ומתי דווקא עוצרים לפני Over-engineering',
    category: 'oop',
    estimatedMinutes: 12,
    principles: ['defense-in-depth', 'invariant'],
    prompt:
      'מראיינים שונאים דקלום יבש של ראשי התיבות SOLID. עבור כל אחד מחמשת העקרונות (S, O, L, I, D) — הסבר במשפט חד את הרעיון, תן דוגמה מוחשית לבאג אמיתי או כאב פיתוח צוותי שהוא מונע, והראה איך מתקנים אותו.',
    clarifications: [
      'אין צורך להגדיר פילוסופיות מופשטות — המראיין רוצה לשמוע "אם נפר את העיקרון הזה בקוד שלנו, מה בדיוק יישבר מחר?".',
      'כדאי במיוחד לדייק ב-LSP (ליסקוב) וב-DIP (היפוך תלויות), שבהם רוב המרואיינים מתבלבלים.',
    ],
    hints: [
      'ל-SRP ו-OCP חשוב על שינויים בקוד צוותי: מה קורה כשמחלקה אחת עושה 3 תפקידים (Merge Conflicts ורגרסיות), ומה קורה כשיש switch(type) מפוזר ב-5 קבצים?',
      'ל-LSP ו-ISP חשוב על חוזים: מה משתבש כש-Square יורש מ-Rectangle (שבירת ציפייה של הקורא), ומה קורה כשממשק שמן מכריח מחלקה לזרוק UnsupportedOperationException?',
      'ל-DIP חשוב על בדיקות יחידה: מה קורה כשלוגיקה עסקית עושה new MySqlDatabase() בתוכה במקום לקבל ממשק IRepository מבחוץ?',
    ],
    checkpoints: [
      {
        prompt: 'מחלקת Square יורשת מ-Rectangle ודורסת את setWidth(w) כך שישנה גם את height. קוד קיים מבצע r.setWidth(5); r.setHeight(4); ומצפה לשטח 20 — אך מקבל 16 ונכשל. איזה עיקרון SOLID הופר?',
        options: [
          {
            label: 'SRP (Single Responsibility Principle)',
            isCorrect: false,
            feedback:
              'ל-Square אין ריבוי אחריויות עסקיות — הבעיה כאן היא ש-Square שובר את החוזה ההתנהגותי (Postcondition) של מחלקת האב Rectangle!',
          },
          {
            label: 'LSP (Liskov Substitution Principle)',
            isCorrect: true,
            feedback:
              'בול! עקרון ליסקוב קובע שכל תת-מחלקה חייבת לקיים את כל החוזים והאינווריאנטים של מחלקת האב, כך שניתן להחליף Base ב-Derived בלי שהקוד הקורא יישבר. "ריבוע הוא מלבן" נכון בגיאומטריה אימוטבילית, אבל שבור עבור אובייקטים ברי-שינוי!',
          },
          {
            label: 'DIP (Dependency Inversion Principle)',
            isCorrect: false,
            feedback:
              'DIP עוסק בכיוון התלות בין שכבות גבוהות לנמוכות דרך אבסטרקציה, לא בתקינות חוזה הירושה בין אב לבן.',
          },
        ],
      },
      {
        prompt: 'מחלקת InvoiceService יוצרת ישירות בתוך הבנאי שלה new SmtpEmailSender() ו-new PostgresRepo(), ולכן בלתי אפשרי להריץ עליה Unit Tests בלי שרת מייל ובסיס נתונים חיים. איזה עיקרון פותר זאת?',
        options: [
          {
            label: 'DIP (Dependency Inversion Principle) — תלות בממשקים (IEmailSender, IInvoiceRepo) והזרקתם דרך הבנאי (Dependency Injection)',
            isCorrect: true,
            feedback:
              'מדויק! מודול הליבה (InvoiceService) מפסיק להיות תלוי במימושי תשתית נמוכים ותלוי רק באבסטרקציות. בייצור מזריקים PostgresRepo, ובטסטים מזריקים InMemoryFakeRepo שרץ במילישנייה!',
          },
          {
            label: 'ISP — לפצל את InvoiceService ל-10 ממשקים',
            isCorrect: false,
            feedback:
              'ISP עוסק בהימנעות מממשקים שמנים שמכריחים מממשים לקחת מתודות מיותרות; הבעיה כאן היא צימוד קשיח ישירות למימוש קונקרטי (new).',
          },
          {
            label: 'OCP — להפוך את InvoiceService למחלקה אבסטרקטית',
            isCorrect: false,
            feedback:
              'ירושה לא פותרת יצירת תלויות קשיחות; הפתרון הנקי הוא היפוך תלות (DIP) דרך ממשק והזרקה (Composition).',
          },
        ],
      },
    ],
    solution: {
      answer:
        'SOLID הם חמישה מנגנוני הגנה מפני שבירת קוד בזמן שינויים: SRP מבודד סיבות לשינוי; OCP מאפשר הוספת יכולות בלי לשבור קוד קיים; LSP שומר על חוזה הירושה; ISP מונע ממשקים שמנים ומימושי סרק; ו-DIP מנתק לוגיקה עסקית מתשתיות ומאפשר בדיקתיות.',
      naiveApproach:
        'להקריא את התרגום המילולי של 5 האותיות מהזיכרון בלי לקשר אף אחת מהן לבאג קונקרטי, או להניח שצריך להמציא ממשק לכל מחלקה ביום הראשון.',
      visual: {
        type: 'cards',
        title: 'חמשת עקרונות SOLID — והבאג האמיתי שכל אחד מונע',
        items: [
          {
            top: 'S — אחריות יחידה',
            main: 'SRP',
            bottom: 'מונע: מחלקת-על שבה שינוי בפורמט אימייל שובר חישוב מס ויוצר Merge Conflicts',
            tone: 'accent',
          },
          {
            top: 'O — פתוח/סגור',
            main: 'OCP',
            bottom: 'מונע: שכחת ענף ב-switch(type) מפוזר כשמוסיפים אמצעי תשלום חדש',
            tone: 'success',
          },
          {
            top: 'L — החלפת ליסקוב',
            main: 'LSP',
            bottom: 'מונע: תת-מחלקה ששוברת הנחות האב (Square ← Rectangle או חריגה לא צפויה)',
            tone: 'warning',
          },
          {
            top: 'I — הפרדת ממשקים',
            main: 'ISP',
            bottom: 'מונע: ממשק שמן שכופה מימושי סרק ו-UnsupportedOperationException',
            tone: 'warm',
          },
          {
            top: 'D — היפוך תלויות',
            main: 'DIP',
            bottom: 'מונע: צימוד קשיח ל-DB/רשת שמונע Unit Tests והחלפת ספקי תשתית',
            tone: 'accent',
          },
        ],
        caption: 'המכנה המשותף של כל SOLID: צמצום רדיוס הפגיעה (Blast Radius) של כל שינוי עתידי בקוד.',
      },
      steps: [
        {
          title: 'S (SRP) ו-O (OCP) — שליטה בקצב השינויים',
          body: 'SRP אומר "סיבה אחת לשינוי" (ציר עסקי אחד): מפרידים חישוב עסקי, שמירה ל-DB ושליחת התראות כדי ששינוי אחד לא ישבור אחר. OCP ("פתוח להרחבה, סגור לשינוי") מחליף שרשראות switch/if-else חוזרות בפולימורפיזם, כך שהוספת סוג חדש (למשל תשלום ב-Bit) מתבצעת בקובץ חדש בלי לגעת בקוד שנבדק בייצור.',
        },
        {
          title: 'L (LSP) — שמירת אינווריאנטים בירושה',
          body: 'אם קוד עובד תקין מול Base, אסור שיתקלקל כשיקבל Derived. ההפרות הנפוצות: תת-מחלקה שמחזקת תנאי קדם (Preconditions), מחלישה הבטחות פלט (Postconditions), שוברת אינווריאנט (Square שמשנה גובה ב-setWidth), או זורקת חריגה לא מוסכמת כמו NotImplementedException.',
        },
        {
          title: 'I (ISP) — ממשקים רזים וממוקדים',
          body: 'עדיף לפצל ממשק ענק כמו IMultiFunctionDevice (שמכיל print, scan, fax) לשלושה ממשקים קטנים: IPrinter, IScanner, IFax. כך מדפסת פשוטה לא נאלצת לממש fax() ריק או זורק שגיאה, ושינוי בממשק ה-Fax לא שובר או מקמפל מחדש לקוחות שמדפיסים בלבד.',
        },
        {
          title: 'D (DIP) — ניתוק ליבה עסקית מתשתיות',
          body: 'במקום ש-OrderService ייצור ישירות new StripeGateway(), הוא תלוי בממשק IPaymentGateway שממומש ע"י StripeGateway בשכבה חיצונית. כיוון התלות מתהפך: התשתית תלויה בחוזה של הליבה, לא להפך. התוצאה: החלפת ספק בקלות ובדיקות יחידה מהירות ומבודדות.',
        },
      ],
      interviewerLooksFor: [
        'הסבר מעשי ממוקד-באגים (במיוחד הבנה מדויקת של LSP ו-DIP) ולא סיסמאות מילוניות.',
        'שיקול דעת הנדסי: מודעות לכך שיישום עיוור של SOLID יוצר Over-engineering.',
      ],
      commonMistakes: [
        'לפרש SRP כ"פונקציה שעושה רק שורה אחת" במקום "מחלקה/מודול עם ציר אחריות וסיבה אחת לשינוי".',
        'לבלבל בין DIP (עקרון ארכיטקטוני של תלות באבסטרקציה) לבין Dependency Injection (הטכניקה של העברת התלות בבנאי).',
      ],
      followUp: {
        question: 'איך מזהים שהגזמנו עם SOLID ונפלנו ל-Over-engineering?',
        answer:
          'כשנוצרים עשרות ממשקים עם מימוש יחיד שאין שום סיכוי שישתנה או יוחלף (למשל IUserNameFormatterFactoryImpl), וכל קריאת שורה דורשת לקפוץ דרך 5 קבצים כדי להבין מה הקוד עושה. הכלל הפרקטי (YAGNI + Rule of Three): מפרידים מראש גבולות I/O ותשתיות (DB, רשת, שעון — לטובת בדיקתיות ו-DIP), אבל אבסטרקציות עסקיות פנימיות מוסיפים כשבאמת צץ מקרה שני או ציר שינוי אמיתי.',
      },
    },
  },
  {
    id: 'design-patterns-core',
    level: 7,
    order: 8,
    title: 'תבניות עיצוב בראיונות: Strategy, Observer, Factory ו-Singleton',
    subtitle: 'מתי כל תבנית פותרת בעיה אמיתית בקוד — ולמה Singleton נחשב לעיתים קרובות ל-Anti-Pattern מסוכן',
    category: 'oop',
    estimatedMinutes: 11,
    principles: ['defense-in-depth', 'concurrency-safety'],
    prompt:
      'בראיונות עתודה והייטק ארבע תבניות עיצוב חוזרות שוב ושוב: Strategy, Observer, Factory ו-Singleton. הסבר את הבעיה שכל אחת מהן פותרת עם דוגמה מוחשית, ופרט מדוע Singleton מעורר חשד אצל מהנדסים בכירים — אילו סכנות יש בו במקביליות ובבדיקות, ומה החלופה העדיפה?',
    clarifications: [
      'אין צורך לדקלם 23 תבניות מספר — המראיין בודק שאתה מזהה את 4 תבניות הליבה ומכיר גם את המחיר והמלכודות שלהן.',
      'ב-Singleton חשוב להתייחס גם לבטיחות ב-Multithreading וגם להשפעה על Testability ועל צימוד נסתר.',
    ],
    hints: [
      'מפה כל תבנית לפועל ברור: Strategy = "החלף אלגוריתם", Observer = "הודע למאזינים", Factory = "רכז יצירת אובייקטים", Singleton = "אכוף מופע יחיד גלובלי".',
      'ב-Observer חשוב על זיכרון: מה קורה אם מסך נסגר אבל שכח לבטל רישום (unsubscribe) אצל ה-Subject?',
      'ב-Singleton שאל שתי שאלות: מה קורה אם שני Threads נכנסים יחד ל-getInstance() בפעם הראשונה? ואיך תריץ שני Unit Tests במקביל שמשנים את מצב ה-Singleton?',
    ],
    checkpoints: [
      {
        prompt: 'מערכת ניווט צריכה לאפשר למשתמש להחליף בזמן ריצה בין "מסלול מהיר ביותר", "מסלול קצר ביותר" ו"ללא כבישי אגרה". איזו תבנית עיצוב מתאימה כאן בדיוק?',
        options: [
          {
            label: 'Strategy — ממשק RouteStrategy עם מימושים חליפיים שמוזרקים ל-Navigator וניתנים להחלפה בזמן ריצה',
            isCorrect: true,
            feedback:
              'בול! Strategy עוטפת כל אלגוריתם במחלקה נפרדת מאחורי ממשק אחיד, מחסלת if/else מפלצתי ב-Navigator, ועומדת ב-OCP ו-Composition over Inheritance.',
          },
          {
            label: 'Singleton — כדי שיהיה רק אלגוריתם אחד בכל המערכת',
            isCorrect: false,
            feedback:
              'אנחנו דווקא רוצים כמה אלגוריתמים חליפיים שיכולים אפילו לרוץ במקביל למשתמשים שונים — Singleton היה חונק את הגמישות הזו.',
          },
          {
            label: 'Observer — כי המשתמש צופה במפה',
            isCorrect: false,
            feedback:
              'Observer מתאים להפצת אירועים (כמו עדכון GPS או פקק חדש למסך ולמנוע ההתראות), לא לבחירה והחלפה של אלגוריתם חישוב מסלול.',
          },
        ],
      },
      {
        prompt: 'מפתח כתב Singleton עם אתחול עצלן תמים: if (inst == nullptr) inst = new Cache();. מהי הסכנה המיידית, ואיזו בעיה ארכיטקטונית נשארת גם אחרי שמתקנים אותה?',
        options: [
          {
            label: 'הקוד לא יתקמפל ב-C++',
            isCorrect: false,
            feedback:
              'הקוד מתקמפל מצוין — וזו בדיוק הסיבה שהוא מסוכן כל כך במערכת מרובת-Threads!',
          },
          {
            label: 'Race Condition באתחול (שני Threads עלולים ליצור 2 מופעים ולדלוף אחד) — וגם כשזה Thread-safe, נשארים מצב גלובלי נסתר ופגיעה קשה בבדיקות יחידה (Test Pollution)',
            isCorrect: true,
            feedback:
              'מדויק! גם עם Meyers\' Singleton בטוח למקביליות, Singleton מחביא תלויות (לא רואים בחתימת הפונקציה שהיא תלויה ב-Cache), גורם לבדיקות לזלוג מצב זו לזו, ומקשה על מעבר לריבוי מופעים (למשל 2 לקוחות או 2 סביבות).',
          },
          {
            label: 'אין שום בעיה ארכיטקטונית אחרי שמוסיפים Mutex',
            isCorrect: false,
            feedback:
              'Mutex פותר רק את ה-Race Condition, אבל לא פותר Hidden Global State, צימוד קשיח וקושי בהזרקת Mock בטסטים.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Strategy מחליפה אלגוריתמים בזמן ריצה, Observer מנתקת הפצת אירועים למאזינים, Factory מרכזת יצירת אובייקטים מאחורי ממשק, ו-Singleton אוכפת מופע יחיד — אך מסוכנת בגלל Race Conditions, מצב גלובלי נסתר והרס בדיקתיות; לרוב עדיף Dependency Injection של מופע יחיד.',
      naiveApproach:
        'להציג Singleton כ"תבנית מעולה לכל שירות במערכת" או לזרוק שמות תבניות בלי להסביר איזה צימוד כל תבנית שוברת ואילו מלכודות היא מכניסה.',
      visual: {
        type: 'table',
        title: 'ארבע תבניות הליבה בראיונות — תפקיד, דוגמה ומלכודת',
        headers: ['תבנית', 'הבעיה שהיא פותרת', 'דוגמה אמיתית', 'מלכודת שכדאי להכיר'],
        rows: [
          ['Strategy', 'החלפת אלגוריתמים חליפיים בזמן ריצה ללא switch/if-else', 'תמחור, ניתוב, דחיסה, אימות', 'ריבוי מחלקות זעירות אם יש רק 2 אופציות קבועות'],
          ['Observer', 'עדכון 1-לרבים של מאזינים על שינוי מצב בצימוד נמוך', 'אירועי UI, שערי מניות, התראות', 'Lapsed Listener Leak — שכחת unsubscribe (פתרון: weak_ptr)'],
          ['Factory', 'הסתרת לוגיקת יצירה מורכבת ותלות בממשק בלבד', 'בחירת Parser (JSON/XML) או DB Driver', 'הוספת שכבת עקיפות מיותרת כשאין וריאציות יצירה'],
          {
            cells: ['Singleton', 'הבטחת מופע יחיד ונקודת גישה גלובלית', 'Logger / Hardware Registry נדיר', 'Race Condition, מצב גלובלי נסתר והרס Test Isolation!'],
            highlight: true,
          },
        ],
        caption: 'תבנית עיצוב היא תרופה לבעיית צימוד ספציפית — ב-Singleton לרוב עדיף להזריק מופע יחיד רגיל דרך DI.',
      },
      steps: [
        {
          title: 'Strategy — אלגוריתם כאובייקט מוזרק',
          body: 'מגדירים ממשק פעולה אחד (כמו CompressionStrategy) ומימושים נפרדים (Zip, Zstd, LZ4). המחלקה הצורכת מקבלת אסטרטגיה בהרכבה, כך שאפשר להחליף התנהגות בזמן ריצה, לבדוק כל אלגוריתם בבידוד ולהרחיב בלי לגעת בליבה (OCP).',
        },
        {
          title: 'Observer (Pub-Sub) — תגובה לאירועים בלי צימוד',
          body: 'ה-Subject מנהל רשימת מנויים (Observers) ומעדכן אותם ב-notify() כשהמצב משתנה, מבלי להכיר את הטיפוסים הקונקרטיים שלהם. קריטי להזכיר בראיון את בעיית ה-Lapsed Listener: אם ה-Subject מחזיק הפניה חזקה למאזין שנשכח ולא נמחק, נוצר Memory Leak (לכן משתמשים ב-unsubscribe דטרמיניסטי או ב-weak_ptr).',
        },
        {
          title: 'Factory — הפרדת "איך בונים" מ"איך משתמשים"',
          body: 'כשבחירת המחלקה הקונקרטית תלויה בקלט זמן ריצה (קונפיגורציה, מערכת הפעלה, סוג הודעה) או דורשת אתחול מורכב, מרכזים את היצירה ב-Factory שמחזיר ממשק (למשל unique_ptr<IParser>). שאר הקוד נקי מ-new ConcreteType ומצימוד למימושים.',
        },
        {
          title: 'Singleton — למה הוא נחשב חשוד ואיך מחליפים אותו?',
          body: 'Singleton הוא למעשה משתנה גלובלי בתחפושת: הוא מסתיר תלויות מחתימות פונקציות, שובר בידוד בין בדיקות יחידה (טסט א\' משאיר שאריות לטסט ב\'), מפר SRP (גם לוגיקה עסקית וגם ניהול אורך חיים), ומחייב זהירות במקביליות. ברוב המקרים החלופה הנכונה היא ליצור מופע אחד רגיל בשכבת ה-main (Composition Root) ולהזריק אותו דרך DI.',
        },
      ],
      interviewerLooksFor: [
        'יכולת להסביר מדויק למה Singleton פוגע ב-Testability וב-Thread Safety ולהציע Dependency Injection כחלופה.',
        'מודעות לבעיות אמיתיות גם בתבניות הטובות (כמו דליפת מאזינים ב-Observer).',
      ],
      commonMistakes: [
        'להציע Double-Checked Locking ישן ב-C++ בלי להזכיר שהוראות המעבד עלולות לשנות סדר (Reordering) ללא std::atomic ומחסומי זיכרון (Memory Barriers).',
        'לבלבל בין Factory (שמחליט איזה אובייקט ליצור) לבין Strategy (שמחליף התנהגות של אובייקט קיים).',
      ],
      followUp: {
        question: 'אם בכל זאת חייבים Singleton ב-C++ מודרני (C++11 ומעלה), איך מממשים אותו בצורה נקייה ובטוחה למקביליות?',
        answer:
          'באמצעות Meyers\' Singleton: בתוך פונקציה סטטית מגדירים static MyClass instance; return instance; ומוחקים את Copy/Move Constructor ו-Assignment (= delete). מאז C++11 התקן מבטיח שאתחול משתנה static מקומי הוא Thread-safe לחלוטין (הקומפיילר מוסיף סנכרון פנימי), והוא מאותחל בעצלנות רק בקריאה הראשונה.',
      },
    },
  },
  {
    id: 'garbage-collection-vs-manual',
    level: 7,
    order: 9,
    title: 'Garbage Collection מול ניהול זיכרון ידני',
    subtitle: 'איך עובדים Mark-and-Sweep ו-Generational GC — ומה הטרייד-אוף מול C++/RAII בזמני תגובה ובזיכרון',
    category: 'oop',
    estimatedMinutes: 12,
    principles: ['memory-abstraction', 'fermi-decomposition'],
    prompt:
      'איך פועל Garbage Collector מודרני (החל מ-Mark-and-Sweep הבסיסי ועד Generational GC)? השווה בין שפות עם GC (כמו Java, C#, Go) לבין ניהול זיכרון ידני/דטרמיניסטי (C/C++ עם RAII): מה מרוויחים, מה משלמים בזיכרון וב-Latency, ומתי תבחר בכל גישה?',
    clarifications: [
      'אנו עוסקים בעיקר ב-Tracing GC (המאתר אובייקטים נגישים מ-GC Roots), וחשוב להבדיל בינו לבין Reference Counting.',
      'התייחס ל-Stop-the-World Pauses, ל-Memory Footprint ולשאלה האם GC משחרר קבצים ו-Sockets.',
    ],
    hints: [
      'איך ה-GC יודע שאובייקט ב-Heap עדיין "חי" אם אין לו מונה הפניות? התחל מ-GC Roots (משתני Stack, רגיסטרים ו-Static) וסרוק את הגרף!',
      'למה לסרוק בכל פעם את כל ה-Heap בן 16GB זה בזבוז נוראי? חשוב על ההשערה הדורית: רוב האובייקטים שנוצרים בבקשת HTTP מתים תוך מילישניות!',
      'השווה טרייד-אוף מערכתי: במערכת Real-Time או Embedded עם 64MB RAM — מה יפריע יותר, הסיכון ל-Use-After-Free או עצירות GC ותקורת RAM כפולה?',
    ],
    checkpoints: [
      {
        prompt: 'מדוע Generational GC (הפרדת ה-Heap ל-Young Generation ול-Old Generation) משפר דרמטית ביצועים לעומת Mark-and-Sweep על כל ה-Heap?',
        options: [
          {
            label: 'בגלל ההשערה הדורית (רוב האובייקטים מתים צעירים): סריקה תכופה של Young Gen הקטן מעתיקה מעט מאוד חיים ומשחררת המון זיכרון במהירות',
            isCorrect: true,
            feedback:
              'בול! ב-Minor GC עלות העבודה פרופורציונלית רק למספר האובייקטים ה*חיים* ב-Young Gen (שהוא קטן מאוד!), ואילו Old Gen הגדול נסרק רק לעיתים רחוקות. בונוס: העתקת החיים מצופפת אותם ומונעת Fragmentation!',
          },
          {
            label: 'כי אובייקטים ב-Young Generation מוקצים אוטומטית על ה-Stack של ה-Thread',
            isCorrect: false,
            feedback:
              'Young Gen עדיין נמצא ב-Heap (אמנם עם הקצאת Bump-Pointer מהירה מאוד ו-TLAB לכל Thread, אבל עדיין ב-Heap). רק אופטימיזציית Escape Analysis של ה-JIT יכולה להעביר אובייקטים מסוימים ל-Stack.',
          },
          {
            label: 'כי Old Generation אף פעם לא עובר איסוף אשפה',
            isCorrect: false,
            feedback:
              'Old Gen כן נאסף (ב-Major/Full GC או באופן מקבילי באוספים מודרניים), פשוט בתדירות נמוכה בהרבה מ-Young Gen.',
          },
        ],
      },
      {
        prompt: 'נניח שכתבת שרת ב-Java או Python עם GC. איזו מהטענות הבאות נכונה לגבי דליפות זיכרון ומשאבים?',
        options: [
          {
            label: 'ה-GC מבטיח שלעולם לא יהיו Memory Leaks וגם סוגר מיד קבצים וחיבורי רשת ביציאה מהפונקציה',
            isCorrect: false,
            feedback:
              'שתי הטענות שגויות! ה-GC אינו משחרר אובייקטים שעדיין נגישים מ-GC Root, וגם אינו דטרמיניסטי לגבי סגירת קבצים/Sockets (חובה לסגור מפורשות ב-try-with-resources / with).',
          },
          {
            label: 'ה-GC מונע Use-After-Free ו-Double Free, אך Memory Leak עדיין יקרה אם משאירים הפניות במבנה חי (כמו Cache ללא פינוי), וקבצים/Sockets עדיין דורשים סגירה מפורשת',
            isCorrect: true,
            feedback:
              'מדויק להפליא! ה-GC בודק נגישות (Reachability), לא האם התוכנית "באמת צריכה" את המידע. לכן רשימה סטטית שגדלה ללא גבול תגרום ל-OutOfMemoryError גם עם ה-GC הכי מתקדם בעולם.',
          },
          {
            label: 'דליפת זיכרון עם GC אפשרית רק כשיש מעגל הפניות (A ↔ B)',
            isCorrect: false,
            feedback:
              'ב-Tracing GC (Mark-and-Sweep), מעגל הפניות שמנותק מ-GC Roots נאסף ונמחק בקלות! מעגלים הם בעיה של Reference Counting טהור, לא של Tracing GC.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Tracing GC סורק גרף נגישות מ-GC Roots (Mark), משחרר בלתי-נגישים (Sweep) ולרוב מצופף (Compact), ומאיץ זאת דרך Generational GC. הוא מונע באגי אבטחה כמו Use-After-Free אך עולה בזיכרון עודף, CPU ועצירות Latency (STW) לעומת הדטרמיניזם והחיסכון של C++/RAII.',
      naiveApproach:
        'לומר ש-"GC פשוט יותר איטי מ-C++" בלי להסביר איך Mark-and-Sweep ו-Generational עובדים, בלי לציין ש-Bump-Pointer Allocation ב-GC אף יכול להיות מהיר מ-malloc, ובלי להבחין בין Throughput ל-Tail Latency.',
      visual: {
        type: 'flow',
        direction: 'col',
        title: 'מחזור החיים ב-Generational Mark-Sweep-Compact GC',
        nodes: [
          {
            title: '1. GC Roots (נקודות מוצא)',
            sub: 'משתני Stack פעילים, רגיסטרים ושדות Static — מגדירים מה נגיש',
            tone: 'accent',
          },
          {
            title: '2. שלב Mark (סימון אובייקטים חיים)',
            sub: 'סריקת גרף הפניות (ב-Minor GC רק על Young Gen — רוב האובייקטים כבר מתים)',
            tone: 'warm',
          },
          {
            title: '3. שלב Sweep + Compact',
            sub: 'מחיקת בלתי-מסומנים, העתקה לצמצום Fragmentation והקצאת Bump-Pointer מהירה',
            tone: 'success',
          },
          {
            title: '4. Promotion ל-Old Generation',
            sub: 'אובייקטים ששורדים כמה מחזורים מקודמים ל-Old Gen ונסרקים רק לעיתים נדירות',
            tone: 'soft',
          },
        ],
        note: 'מבחן הבחירה: Latency דטרמיניסטי ו-RAM הדוק (Embedded, מנועי משחק, HFT) ← C++/RAII/Rust. פיתוח מהיר ובטיחות זיכרון בשרתי Back-end ← GC.',
        caption: 'אוספים מודרניים (כמו ZGC / G1 / Go GC) מבצעים חלק גדול מה-Mark במקביל לריצת התוכנית כדי לצמצם עצירות Stop-the-World.',
      },
      steps: [
        {
          title: 'Mark-and-Sweep (ו-Compact): נגישות במקום ספירה',
          body: 'ה-GC מתחיל מקבוצת GC Roots (מסגרות ה-Stack, רגיסטרים ומשתנים גלובליים/סטטיים) ומטייל על כל ההפניות (Mark). כל אובייקט ב-Heap שלא הגענו אליו — כולל מעגלי הפניות מנותקים! — נמחק (Sweep). הוספת Compaction מצופפת את האובייקטים החיים יחד, מבטלת Fragmentation ומאפשרת הקצאה חדשה בהזזת מצביע אחד (Bump Pointer).',
        },
        {
          title: 'Generational GC: ניצול ההשערה הדורית',
          body: 'אמפירית, מעל 90% מהאובייקטים (מחרוזות ביניים, אובייקטי בקשה, איטרטורים) מתים מהר מאוד. לכן מקצים אובייקטים חדשים ב-Young Gen (Eden) ואוספים אותו בתדירות גבוהה ב-Minor GC מהיר. רק אובייקטים "עמידים" עוברים ל-Old Gen, וכך נמנעים מסריקה חוזרת של מבנים קבועים (כמו טבלאות תצורה).',
        },
        {
          title: 'הטרייד-אוף האמיתי מול ניהול ידני / RAII',
          body: 'ב-C++/RAII משאבים משתחררים דטרמיניסטית ברגע היציאה מה-Scope, ללא עצירות STW, עם Memory Footprint מינימלי ושליטה מלאה ב-Cache Layout — אך טעות במצביע גולמי עלולה לגרום ל-Use-After-Free (פרצת אבטחה חמורה). ב-GC מרוויחים בטיחות זיכרון ופיתוח מהיר, אבל נדרש מרווח RAM משמעותי (לרוב ×2–×3 מה-Live Set) כדי למנוע Thrashing של ה-GC, ויש פגיעה אפשרית ב-Tail Latency (p99).',
        },
        {
          title: 'משאבים שאינם זיכרון',
          body: 'GC מנהל *רק זיכרון*, ולא בצורה מיידית. לכן סגירת קבצים, חיבורי DB ו-Locks אסור שתסמוך על Finalizers — חובה להשתמש במנגנונים דטרמיניסטיים (try-with-resources ב-Java, using ב-C#, with ב-Python, defer ב-Go, ו-RAII ב-C++).',
        },
      ],
      interviewerLooksFor: [
        'הבנה עמוקה של ההבדל בין Throughput ל-Tail Latency (p99) ובין עלות הקצאה לבין עלות איסוף ו-RAM Overhead.',
        'הכרת המושגים GC Roots, Generational Hypothesis, Compaction ו-Stop-the-World.',
      ],
      commonMistakes: [
        'לחשוב שהקצאת אובייקט ב-GC תמיד איטית יותר מ-malloc ב-C (למעשה Bump-Pointer ב-TLAB של JVM מהיר לעיתים קרובות מ-malloc, והמחיר משולם מאוחר יותר באיסוף וב-RAM!).',
        'לטעון ש-GC פותר סגירת קבצים וחיבורי רשת אוטומטית ובזמן אמת.',
      ],
      followUp: {
        question: 'מה ההבדל בין Reference Counting (כמו shared_ptr או המנגנון הבסיסי של CPython) לבין Tracing GC?',
        answer:
          'Reference Counting משחרר זיכרון מיד כשמונה מתאפס (דטרמיניסטי ללא סריקה גלובלית), אך משלם תקורה בכל העתקה/מחיקה של הפניה (במיוחד בסנכרון Atomic בין Threads, וגם עלול לגרום למפולת Destructors שרשרתית) ואינו מזהה מעגלי הפניות — ולכן CPython מריץ בנוסף גם Cycle-Detecting GC תקופתי. Tracing GC אוסף מעגלים בטבעיות ואינו משלם בכל העתקת מצביע, אך עובד באצוות ודורש מרווח RAM.',
      },
    },
  },
  {
    id: 'lld-parking-lot',
    level: 7,
    order: 10,
    title: 'תכנון מונחה עצמים (LLD): מערכת חניון חכם',
    subtitle: 'איך מפרקים שאלת תכנון פתוחה על הלוח למחלקות נקיות, תבניות מוצדקות, הקצאה מהירה ומקביליות בין שערים',
    category: 'oop',
    estimatedMinutes: 15,
    principles: ['fermi-decomposition', 'concurrency-safety'],
    prompt:
      'התבקשת לעצב על הלוח (Low-Level Design / OOP) מערכת לניהול חניון חכם רב-קומתי עם מספר שערי כניסה ויציאה, סוגי רכבים שונים (אופנוע, רכב רגיל, רכב חשמלי/גדול), הנפקת כרטיסים ומדיניות תמחור גמישה. איך תיגש לשאלה שלב-אחר-שלב, אילו מחלקות וממשקים תגדיר, ואיך תמנע התנגשות כששני רכבים נכנסים במקביל?',
    clarifications: [
      'בשאלת LLD אל תקפוץ מיד לקוד — הקדש 2 דקות לשאלות הבהרה (האם רכב קטן חונה בחניה גדולה? כמה שערים? אילו מודלי תמחור?).',
      'התמקד במודל מחלקות נקי (Composition), הפרדת אחריויות, יעילות חיפוש חניה פנויה ובטיחות במקביליות (Concurrency).',
    ],
    hints: [
      'פרק את התחום לישויות ברורות לפי אחריות: ParkingLot, ParkingFloor, ParkingSpot, Vehicle, ParkingTicket, EntryGate/ExitGate — בלי להפוך הכל לירושה מיותרת!',
      'זהה שני "צירי שינוי" עסקיים שצפויים להשתנות: שיטת הקצאת החניה (קרובה ביותר לשער / מאוזנת בין קומות) ומדיניות התמחור (שעתי / יומי / טעינה חשמלית). איזו תבנית עיצוב תפורה עליהם?',
      'חשוב על שני רכבים שנכנסים בדיוק באותה אלפית שנייה משני שערים שונים כשנותרה חניה אחת בלבד — איך מונעים Double-Booking בלי לחסום את כל החניון?',
    ],
    checkpoints: [
      {
        prompt: 'מנהל המוצר מודיע שבחודש הבא יתווספו תעריף סוף-שבוע, תעריף מנוי חודשי ותוספת טעינה חשמלית. איך תעצב את חישוב המחיר ב-ExitGate?',
        options: [
          {
            label: 'להזריק ל-ExitGate ממשק PricingStrategy (תבנית Strategy) שמקבל ParkingTicket ומחשב מחיר לפי המדיניות הפעילה',
            isCorrect: true,
            feedback:
              'בול! זה שומר על OCP ו-SRP: ParkingTicket מחזיק רק עובדות (זמן כניסה, סוג חניה, רכב), ExitGate מתאם את היציאה, וכל מודל תמחור חדש הוא מחלקה נפרדת וניתנת לבדיקה בלי לגעת בליבה!',
          },
          {
            label: 'להוסיף בתוך ParkingTicket מתודת calculatePrice() עם שרשרת if/else לכל סוג תעריף',
            isCorrect: false,
            feedback:
              'מפר SRP ו-OCP! כרטיס חניה הוא ישות נתונים (Entity/Value), לא מנוע תמחור — הכנסת כל חוקי העסק אליו תנפח אותו ותכריח לשנותו בכל מבצע חדש.',
          },
          {
            label: 'ליצור תתי-מחלקות WeekendExitGate, EvExitGate ו-SubscriberExitGate שיורשות מ-ExitGate',
            isCorrect: false,
            feedback:
              'קלאסיקה של Inheritance Explosion! מה אם מנוי עם רכב חשמלי יוצא בסוף-שבוע? הרכבת Strategy מונעת זאת לחלוטין.',
          },
        ],
      },
      {
        prompt: 'שני רכבים נכנסים בו-זמנית דרך שער צפוני ושער דרומי כשנשארה חניה פנויה אחת מסוג Regular. איך מונעים משניהם לקבל כרטיס לאותה חניה?',
        options: [
          {
            label: 'בדיקה רגילה if (!spot.isOccupied()) { spot.occupy(v); } מספיקה כי ההקצאה מהירה',
            isCorrect: false,
            feedback:
              'Race Condition קלאסי מסוג Check-Then-Act! שני ה-Threads יכולים לעבור את ה-if בו-זמנית ולשייך שני רכבים לאותה חניה.',
          },
          {
            label: 'שליפה והקצאה אטומית ממאגר החניות הפנויות המוגנת במנעול מדויק (למשל ברמת סוג חניה/קומה או CAS/טרנזקציה אטומית ב-DB)',
            isCorrect: true,
            feedback:
              'מדויק! ביצוע הפעולה tryAssignSpot() באופן אטומי (בתוך קטע קריטי ממוקד או SELECT ... FOR UPDATE בבסיס נתונים) מבטיח שלכל חניה משויך לכל היותר רכב אחד, ובמקביל מאפשר לחניות מסוגים או קומות אחרות לעבוד במקביל.',
          },
          {
            label: 'להגביל את המערכת כך שרק שער אחד יכול לעבוד בכל רגע במערכת',
            isCorrect: false,
            feedback:
              'צוואר בקבוק מיותר! חלוקת הנעילה לפי SpotType או ParkingFloor מאפשרת מקביליות גבוהה תוך שמירה מוחלטת על נכונות.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'עיצוב מבוסס Composition: ParkingLot מורכב מ-ParkingFloor (כל קומה מנהלת ParkingSpot ומונה פנויות ב-O(1)), מ-EntryGate/ExitGate המנפיקים ParkingTicket, ומשני ממשקי Strategy להקצאת חניה ולתמחור — עם הקצאה אטומית בטוחה למקביליות בין שערים.',
      naiveApproach:
        'לצייר היררכיית ירושה עמוקה של 12 סוגי חניות ורכבים, לסרוק בלולאה את כל הקומות בכל כניסת רכב (O(N)), ולשכוח לגמרי מקביליות בין שערים ומדיניות תמחור ניתנת להרחבה.',
      visual: {
        type: 'tree',
        title: 'ארכיטקטורת מחלקות והרכבה (LLD) לחניון חכם',
        root: {
          label: 'ParkingLot (מנהל המערכת)',
          sub: 'הרכבה נקייה (Composition) של קומות, שערים ואסטרטגיות',
          tone: 'accent',
          branches: [
            {
              edge: 'מכיל 1..K',
              label: 'ParkingFloor (קומה)',
              sub: 'מונה פנויות O(1) לפי סוג + DisplayBoard',
              tone: 'success',
              children: [
                {
                  edge: 'מנהל',
                  label: 'ParkingSpot',
                  sub: 'spotId, SpotType, occupied, Vehicle',
                  tone: 'soft',
                },
                {
                  edge: 'מאכלס',
                  label: 'Vehicle',
                  sub: 'licensePlate, VehicleType (Moto/Car/EV)',
                  tone: 'soft',
                },
              ],
            },
            {
              edge: 'מפעיל',
              label: 'EntryGate & ExitGate',
              sub: 'נקודות כניסה/יציאה מקביליות ובטוחות',
              tone: 'warm',
              children: [
                {
                  edge: 'מנפיק',
                  label: 'ParkingTicket',
                  sub: 'ticketId, spotId, entryTime, status',
                  tone: 'soft',
                },
                {
                  edge: 'גובה דרך',
                  label: 'PaymentProcessor',
                  sub: 'ממשק: Card / App / Cash',
                  tone: 'soft',
                },
              ],
            },
            {
              edge: 'מזריק',
              label: 'Strategy Interfaces (OCP)',
              sub: 'הרחבת כללים עסקיים בלי לשנות ליבה',
              tone: 'accent',
              children: [
                {
                  edge: 'הקצאה',
                  label: 'SpotAllocationStrategy',
                  sub: 'NearestToGate (Min-Heap) / BalancedFloor',
                  tone: 'success',
                },
                {
                  edge: 'תמחור',
                  label: 'PricingStrategy',
                  sub: 'Hourly / DailyCap / EvCharging',
                  tone: 'success',
                },
              ],
            },
          ],
        },
        caption: 'כל מחלקה מחזיקה אחריות אחת ברורה (SRP), ושני צירי השינוי המרכזיים (הקצאה ותמחור) מופרדים כ-Strategy.',
      },
      steps: [
        {
          title: 'שלב 1: בירור דרישות וגבולות (לפני שמציירים קו אחד)',
          body: 'שואלים את המראיין: אילו סוגי רכבים וחניות קיימים, והאם אופנוע רשאי לחנות בחניה רגילה כשהקומפקטיות מלאות? כמה שערים עובדים במקביל? האם התשלום ביציאה או בעמדת תשלום מרכזית? שאלות אלו מראות חשיבה הנדסית בוגרת.',
        },
        {
          title: 'שלב 2: ישויות ליבה והרכבה (Entities & Composition)',
          body: 'מגדירים Enums ל-VehicleType ו-SpotType (במקום ירושה מיותרת כשאין הבדל התנהגותי, אלא אם יש התנהגות מיוחדת כמו מטען EV). ParkingLot מכיל ParkingFloor-ים, כל קומה מנהלת אוסף ParkingSpot ומונה פנויות מיידי (O(1)) ללוח התצוגה (אפשר לעדכן DisplayBoard דרך Observer), ו-ParkingTicket מתעד עסקת חניה בודדת.',
        },
        {
          title: 'שלב 3: תבניות עיצוב רק היכן שיש ציר שינוי',
          body: 'SpotAllocationStrategy מחליטה איזו חניה פנויה לבחור (הקרובה לשער, או איזון עומסים בין קומות). PricingStrategy מחשבת את הסכום מהכרטיס ומשעת היציאה (שעתי, יומי, סופ"ש, EV). PaymentProcessor מפריד בין שיטות תשלום (אשראי/אפליקציה) ומאפשר בדיקות קלות דרך DIP.',
        },
        {
          title: 'שלב 4: מקביליות, יעילות ומקרי קצה',
          body: 'במקום לסרוק את כל החניות ב-O(N), מחזיקים מאגר חניות פנויות (Set/Queue/Min-Heap) לכל SpotType כדי להקצות ולשחרר ב-O(1) או O(log N). הקצאת החניה נעטפת בנעילה מדויקת (Fine-grained Lock) או בטרנזקציה אטומית למניעת Double-Booking בין שערים. מטפלים במקרי קצה: חניון מלא (דחייה מיידית בשער), כרטיס אבוד (תעריף קבוע + זיהוי לוחית), ויציאה חוזרת עם אותו כרטיס (בדיקת סטטוס PAID/CLOSED).',
        },
      ],
      interviewerLooksFor: [
        'תהליך עבודה מסודר: הבהרת דרישות ← ישויות ואחריות ← תבניות במקומות מוצדקים ← מקביליות ומקרי קצה.',
        'הימנעות מ-Over-engineering (למשל שימוש ב-Enum + Composition במקום עץ ירושה מנופח) וזיהוי מדויק של Race Condition בין שערים.',
      ],
      commonMistakes: [
        'להכניס את כל הלוגיקה (חיפוש חניה, תמחור, תשלום ותצוגה) לתוך מחלקת ParkingLot ענקית (God Class).',
        'לשכוח שמספר שערים פועלים בו-זמנית ולא להגן על הקצאת החניה האחרונה, או לסרוק מערך מלא של אלפי חניות בכל כניסה.',
      ],
      followUp: {
        question: 'בחניון ענק של 10,000 חניות ו-6 שערים, איך נקצה לכל רכב את החניה הפנויה *הקרובה ביותר לשער שבו נכנס* בלי לסרוק את כל החניון?',
        answer:
          'מחזיקים עבור כל צמד (Gate, SpotType) ערימת מינימום (Min-Heap או TreeSet) של החניות ממוינות לפי מרחק מהשער הזה. כשחניה נתפסת משער כלשהו, מסמנים אותה כ-occupied (ב-O(1)) ובעת שליפה משער אחר מדלגים על חניות שכבר תפוסות (Lazy Deletion), או מסירים ישירות מ-TreeSet של 6 השערים ב-O(K · log N) (כאשר K=6 קבוע קטן). כך הקצאה ושחרור רצים ב-O(log N) במקום O(N)!',
      },
    },
  },
];
