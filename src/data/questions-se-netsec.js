export const SE_NETSEC_QUESTIONS = [
  {
    id: 'url-to-page-lifecycle',
    level: 8,
    order: 1,
    title: 'מה קורה כשמקלידים URL ולוחצים Enter?',
    subtitle: 'מסע מלא משורת הכתובת בדפדפן דרך DNS, TCP, TLS ו-HTTP ועד ציור הפיקסלים על המסך',
    category: 'netsec',
    estimatedMinutes: 9,
    principles: ['defense-in-depth', 'fermi-decomposition'],
    visualizerId: 'tcp-handshake',
    prompt:
      'זו כנראה השאלה הקלאסית ביותר בראיונות הנדסת תוכנה, סייבר ושיבוץ: הקלדת בדפדפן https://example.com/dashboard ולחצת Enter. תאר באופן מסודר, שכבה אחר שכבה, מה קורה מהרגע הזה ועד שהעמוד מוצג במלואו על המסך.',
    clarifications: [
      'מניחים שהדפדפן נקי ממטמון קודם עבור הדומיין, והחיבור הוא HTTPS מודרני (פורט 443, HTTP/2 מעל TLS 1.3).',
      'המראיין לא מצפה שתקריא שמות שדות בינאריים בעל פה, אלא שתפגין שליטה ברצף השכבות ובסיבה לכל שלב.',
    ],
    hints: [
      'חלק את המסע ל-5 תחנות ברורות כדי לא להתפזר: (1) תרגום שם לכתובת IP, (2) הקמת חיבור תעבורה אמין, (3) אבטחה והצפנה, (4) בקשת אפליקציה ותגובה, (5) רינדור בדפדפן.',
      'ב-DNS, הדפדפן לא פונה מיד לשרתי העל — הוא בודק מטמון מקומי (דפדפן, מערכת הפעלה, נתב) ורק אחר כך מבצע שאילתה רקורסיבית מול ה-Resolver. לאחר שמתקבלת כתובת IP, מתבצע TCP 3-Way Handshake (SYN ← SYN-ACK ← ACK).',
      'מעל ה-TCP מגיע TLS Handshake (אימות תעודה מול רשויות אישורים CA + החלפת מפתחות ECDHE), ורק בתוך המנהרה המוצפנת נשלחת בקשת HTTP GET והדפדפן בונה DOM, CSSOM ו-Render Tree.',
    ],
    checkpoints: [
      {
        prompt: 'מהו הסדר הטכני הנכון של שלבי התקשורת לפני שבקשת ה-HTTP GET בכלל נשלחת לשרת ב-HTTPS?',
        options: [
          {
            label: 'TLS Handshake ← DNS Lookup ← TCP 3-Way Handshake ← HTTP GET',
            isCorrect: false,
            feedback:
              'אי אפשר לפתוח TLS לפני שיודעים לאיזו כתובת IP לפנות (DNS) ולפני שקיים חיבור TCP פתוח מול פורט 443 של השרת.',
          },
          {
            label: 'DNS Lookup ← TCP 3-Way Handshake ← TLS Handshake ← HTTP GET',
            isCorrect: true,
            feedback:
              'מדויק! קודם מתרגמים דומיין ל-IP (לרוב דרך UDP/53), אחר כך פותחים חיבור TCP אמין לפורט 443 (SYN, SYN-ACK, ACK), מעליו מקימים ערוץ מוצפן ומאומת (TLS), ורק אז שולחים את בקשת ה-HTTP המוצפנת.',
          },
          {
            label: 'DNS Lookup ← HTTP GET ← TCP 3-Way Handshake ← TLS Handshake',
            isCorrect: false,
            feedback:
              'אם בקשת ה-HTTP הייתה נשלחת לפני TLS, כל הכותרות, העוגיות והנתיב היו עוברים גלויים ברשת (Plaintext) — וממילא ב-HTTP/1.1 ו-HTTP/2 אי אפשר לשלוח HTTP בלי חיבור TCP קיים.',
          },
        ],
      },
      {
        prompt: 'קיבלנו מה-DNS את כתובת ה-IP של השרת, והדפדפן מסיים את ה-TLS Handshake. אילו שתי מטרות קריטיות שלב ה-TLS משיג לפני שליחת הדף?',
        options: [
          {
            label: 'אימות זהות השרת (מניעת התחזות) והסכמה על מפתח הצפנה סימטרי משותף וזמני',
            isCorrect: true,
            feedback:
              'בול! תעודת ה-X.509 החתומה בידי CA מוכיחה שאנחנו מדברים עם example.com האמיתי ולא עם תוקף באמצע (MitM), והחלפת המפתחות (ECDHE) מייצרת מפתח סימטרי מהיר (AES-GCM / ChaCha20) להצפנת כל התעבורה.',
          },
          {
            label: 'דחיסת ה-HTML וה-CSS וניהול חלוקת עומסים בין שרתים',
            isCorrect: false,
            feedback:
              'דחיסה (Gzip/Brotli) שייכת לשכבת ה-HTTP, וחלוקת עומסים מבוצעת ב-Load Balancer או ב-DNS — לא בתוך פרוטוקול TLS.',
          },
          {
            label: 'שמירה על סדר החבילות ושידור חוזר של חבילות שאבדו ברשת',
            isCorrect: false,
            feedback:
              'אמינות, מספור רצף (SEQ/ACK) ושידור חוזר הם תפקיד שכבת ה-TCP שמתחת ל-TLS.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'פירוק URL ← תרגום דומיין ל-IP ב-DNS ← פתיחת חיבור TCP ב-3 לחיצות יד (SYN / SYN-ACK / ACK) ← אימות והצפנה ב-TLS 1.3 ← בקשת HTTP GET ותגובת 200 OK ← בניית DOM + CSSOM, Layout ו-Paint בדפדפן.',
      naiveApproach:
        'לומר "הדפדפן שולח בקשה לשרת ומקבל HTML ומציג אותו" — תשובה כזו מדלגת על DNS, TCP, TLS, ניתוב ורינדור, ומשאירה למראיין רושם של היכרות שטחית בלבד.',
      visual: {
        type: 'flow',
        title: 'מחזור החיים המלא של בקשת HTTPS מהקלדת URL ועד רינדור',
        direction: 'col',
        nodes: [
          {
            title: '1. פירוק URL ו-DNS Resolution (שכבה 7 / UDP 53)',
            sub: 'בדיקת HSTS ומטמון (דפדפן ← OS ← נתב) ← Resolver רקורסיבי ← Root ← TLD ← Authoritative ← כתובת IP',
            tone: 'accent',
          },
          {
            title: '2. ניתוב ו-TCP 3-Way Handshake (שכבות 3–4, פורט 443)',
            sub: 'ARP ל-Default Gateway וניתוב IP ← SYN (SEQ=x) ← SYN-ACK (ACK=x+1, SEQ=y) ← ACK (ACK=y+1)',
            tone: 'warm',
          },
          {
            title: '3. TLS 1.3 Handshake (אבטחה והצפנה, 1 RTT)',
            sub: 'אימות שרשרת תעודות X.509 מול Root CA + החלפת מפתחות ECDHE ← גזירת מפתח AES-GCM זמני',
            tone: 'accent',
          },
          {
            title: '4. HTTP/2 GET ותגובת השרת (שכבה 7)',
            sub: 'הבקשה עוברת דרך Reverse Proxy / Load Balancer לשרת האפליקציה ← חזרת 200 OK + זרם HTML/CSS/JS',
            tone: 'warm',
          },
          {
            title: '5. Critical Rendering Path בדפדפן',
            sub: 'פענוח HTML ל-DOM ו-CSS ל-CSSOM ← הרצת JS ← Render Tree ← Layout (מיקום) ← Paint ← Composite על ה-GPU',
            tone: 'success',
          },
        ],
        note: 'ב-HTTPS מודרני (TLS 1.3 מעל TCP), פתיחת חיבור קר דורשת כ-2 RTT אחרי DNS (1 ל-TCP + 1 ל-TLS) עוד לפני שבית אחד של HTML מגיע.',
        caption:
          'מענה מובנה לפי סדר השכבות מלמטה למעלה (מרשת ותעבורה אל אבטחה, אפליקציה ודפדפן) מאפשר למראיין לצלול איתך לכל תחנה.',
      },
      steps: [
        {
          title: 'פירוק הכתובת ותרגום DNS',
          body: 'הדפדפן מזהה את הפרוטוקול (https), הדומיין (example.com), הפורט המרומז (443) והנתיב (/dashboard), ובודק רשימת HSTS כדי לא להידרדר ל-HTTP גלוי. כדי להשיג כתובת IP, הוא בודק מטמון דפדפן, מטמון OS (וקובץ hosts), ולבסוף שולח שאילתת DNS (לרוב UDP/53 או DoH) ל-Recursive Resolver שמתחקר שרתי Root, TLD (.com) ושרת Authoritative.',
        },
        {
          title: 'שכבת הרשת ופתיחת חיבור TCP',
          body: 'מערכת ההפעלה מזהה שה-IP חיצוני לתת-הרשת, משיגה ב-ARP את כתובת ה-MAC של ה-Default Gateway ומנתבת חבילות IP אל השרת. מול פורט 443 מתבצע 3-Way Handshake: לקוח שולח SYN עם מספר רצף אקראי x, השרת מחזיר SYN-ACK (אישור x+1 ומספר רצף y), והלקוח מחזיר ACK (אישור y+1). כעת שני הצדדים סנכרנו מצב והקצו באפרים.',
        },
        {
          title: 'לחיצת יד TLS 1.3 ובקשת HTTP מוצפנת',
          body: 'מעל החיבור האמין מתבצע TLS Handshake: הדפדפן שולח ClientHello (כולל SNI עם שם הדומיין ופרמטרי ECDHE), השרת מחזיר תעודה דיגיטלית חתומה בידי CA ואת חלק המפתח שלו. הדפדפן מאמת חתימה, תוקף ושם דומיין, וגוזר מפתח סימטרי זמני. בתוך הערוץ המוצפן נשלחת בקשת GET /dashboard עם כותרות (Cookies, User-Agent, Accept-Encoding), שמגיעה ל-Reverse Proxy / Load Balancer ומועברת לשרת האפליקציה.',
        },
        {
          title: 'קבלת התגובה ורינדור העמוד (Critical Rendering Path)',
          body: 'השרת מחזיר 200 OK עם גוף HTML (לרוב דחוס ב-Brotli/Gzip). הדפדפן מפענח את ה-HTML תוך כדי זרימה (Streaming) לעץ DOM, מוריד ומפענח קובצי CSS לעץ CSSOM, מריץ JavaScript (שיכול לשנות DOM/CSSOM), משלב אותם ל-Render Tree, מחשב מיקומים ומידות (Layout/Reflow), מצייר שכבות (Paint) ומאחד אותן למסך (Composite).',
        },
      ],
      interviewerLooksFor: [
        'סדר כרונולוגי נכון בלי לערבב שכבות (למשל לדעת ש-DNS קודם ל-TCP, ו-TCP קודם ל-TLS, ו-TLS קודם ל-HTTP).',
        'הבנת התפקיד של כל שכבה — כולל Cache ב-DNS, מטרת לחיצת היד של TCP/TLS והפרדה בין שלב הרשת לשלב הרינדור בדפדפן.',
      ],
      commonMistakes: [
        'לשכוח את שלב ה-TLS ב-HTTPS, או לטעון שהדפדפן מצפין את כל התעבורה באמצעות המפתח הציבורי (RSA) של השרת במקום במפתח סימטרי זמני.',
        'לעצור ב"השרת מחזיר HTML" ולדלג על Reverse Proxy/CDN בצד השרת או על DOM/CSSOM/Layout/Paint בצד הדפדפן.',
      ],
      followUp: {
        question: 'איך HTTP/3 (מעל QUIC) משפר את זמן הטעינה של התהליך הזה לעומת HTTP/2 מעל TCP?',
        answer:
          'QUIC רץ מעל UDP וממזג את פתיחת החיבור ואת TLS 1.3 ללחיצת יד משותפת אחת (1 RTT בחיבור ראשון, ואף 0-RTT בחיבור חוזר). בנוסף, ב-HTTP/2 מעל TCP איבוד חבילה אחת עוצר את כל הזרמים באותו חיבור (Head-of-Line Blocking), בעוד שב-QUIC כל זרם (Stream) משוחזר בנפרד ושינוי רשת (Wi-Fi ל-5G) לא מנתק את החיבור בזכות Connection ID.',
      },
    },
  },

  {
    id: 'tcp-vs-udp',
    level: 8,
    order: 2,
    title: 'TCP מול UDP: מתי אמינות דווקא מזיקה?',
    subtitle: 'למה שיחת וידאו, משחק אונליין ושאילתת DNS מעדיפים פרוטוקול "לא אמין" בלי שידור חוזר',
    category: 'netsec',
    estimatedMinutes: 8,
    principles: ['worst-case-balance', 'information-encoding'],
    prompt:
      'כולם יודעים ש-TCP הוא פרוטוקול אמין ושומר סדר, בעוד ש-UDP הוא "שלח ושכח". הסבר מהם המנגנונים המדויקים ש-TCP מוסיף מתחת למכסה המנוע (ומה המחיר שלהם), ומדוע באפליקציות כמו שיחות וידאו בזמן אמת, משחקי רשת מהירים ו-DNS — דווקא UDP מנצח.',
    clarifications: [
      'אנו משווים את שכבת התעבורה (Layer 4) כברירת מחדל, לפני תוספות אפליקטיביות שנבנות מעל UDP.',
      'חשוב להבחין בין Flow Control (הגנה על המקלט) לבין Congestion Control (הגנה על הרשת).',
    ],
    hints: [
      'חשוב מה קורה ב-TCP כשחבילה מספר 42 אובדת בדרך, אבל חבילות 43, 44 ו-45 כבר הגיעו בשלום למחשב המקבל.',
      'מערכת ההפעלה לא תמסור לאפליקציה את חבילות 43–45 עד ש-42 תגיע בשידור חוזר — זו תופעת Head-of-Line Blocking. עכשיו דמיין שזה קורה באמצע שיחת זום חיה או קרב יריות במשחק רשת.',
      'בזמן אמת, פריים קול/וידאו מלפני 350 מילישניות הוא מידע "מת" — לחכות לו תוקע את ההווה. ב-DNS מדובר בחבילה אחת הלוך וחבילה אחת חזור, כך ש-3-Way Handshake של TCP היה מכפיל פי כמה את זמן ההמתנה.',
    ],
    checkpoints: [
      {
        prompt: 'בשיחת וידאו חיה אבדה חבילת רשת אחת. מה הבעיה העיקרית אם השיחה הייתה עוברת מעל TCP?',
        options: [
          {
            label: 'TCP יעצור את מסירת כל הפריימים החדשים שכבר הגיעו (Head-of-Line Blocking) עד לשידור חוזר של הפריים הישן',
            isCorrect: true,
            feedback:
              'בדיוק! ב-TCP האפליקציה מקבלת זרם בתים רציף וללא חורים. ההמתנה ל-Retransmission של פריים שכבר איבד רלוונטיות יוצרת קיפאון (Freeze) והשהיה מצטברת; ב-UDP מדלגים על הבאג הרגעי וממשיכים להציג את ההווה.',
          },
          {
            label: 'TCP אינו מסוגל להעביר קבצים בינאריים גדולים כמו וידאו',
            isCorrect: false,
            feedback:
              'TCP מעביר נהדר קבצים בינאריים ענקיים (וגם סטרימינג מוקלט כמו צפייה בסרט עם Buffer של כמה שניות עובד מצוין מעל TCP). הבעיה היא זמן אמת (Real-Time) והשהיה נמוכה.',
          },
          {
            label: 'ל-TCP אין שדה Checksum ולכן הוא לא מזהה שגיאות בווידאו',
            isCorrect: false,
            feedback:
              'להפך — לשני הפרוטוקולים יש Checksum (ב-TCP הוא חובה, וב-UDP חובה ב-IPv6). ההבדל הוא ש-UDP פשוט משליך חבילה פגומה, בעוד TCP דורש שידור חוזר ועוצר את התור.',
          },
        ],
      },
      {
        prompt: 'מה ההבדל המדויק בין Flow Control לבין Congestion Control ב-TCP?',
        options: [
          {
            label: 'שניהם שמות שונים לאותו מנגנון — בקרת גודש בנתבים',
            isCorrect: false,
            feedback:
              'מראיינים אוהבים מאוד את ההבחנה הזו: אלו שני חלונות שונים לגמרי (rwnd מול cwnd), והשולח מוגבל על ידי המינימום ביניהם.',
          },
          {
            label: 'Flow Control מגן על המקלט מהצפת ה-Buffer שלו (rwnd), ו-Congestion Control מגן על הרשת עצמה מעומס בנתבים (cwnd)',
            isCorrect: true,
            feedback:
              'תשובה של מהנדס רשתות! המקלט מפרסם כמה מקום פנוי יש לו ב-Receive Window (rwnd), ואילו השולח מעריך את קיבולת הרשת באמצעות Congestion Window (cwnd — Slow Start / AIMD / CUBIC / BBR) ושולח לפי min(rwnd, cwnd).',
          },
          {
            label: 'Flow Control פועל ב-UDP בלבד, ו-Congestion Control פועל ב-TCP בלבד',
            isCorrect: false,
            feedback:
              'ל-UDP אין מנגנון מובנה לא לזה ולא לזה; שניהם מנגנוני ליבה של TCP (ובפרוטוקולים מעל UDP כמו QUIC או WebRTC מממשים אותם בשכבת האפליקציה).',
          },
        ],
      },
    ],
    solution: {
      answer:
        'TCP מספק זרם אמין ומסודר עם 3-Way Handshake, שידור חוזר, Flow Control ו-Congestion Control — במחיר תקורה, השהיה ו-Head-of-Line Blocking. UDP מוותר על אמינות וסדר לטובת Latency מינימלי וחבילות עצמאיות, ולכן מנצח בזמן אמת (וידאו/משחקים), שאילתות קצרות (DNS) ופרוטוקולים מודרניים (QUIC).',
      naiveApproach:
        'לומר ש"UDP פשוט מהיר יותר מ-TCP". בפועל קצב השידור המקסימלי של TCP יכול למלא את כל רוחב הפס — היתרון של UDP אינו קצב העברת קבצים, אלא השהיה נמוכה (Latency), אפס לחיצות יד וחוסר חסימה כשחבילה בודדת אובדת.',
      visual: {
        type: 'table',
        title: 'השוואה הנדסית: TCP מול UDP בשכבת התעבורה (Layer 4)',
        headers: ['מאפיין', 'TCP (Transmission Control)', 'UDP (User Datagram)'],
        rows: [
          ['סוג חיבור', 'מבוסס חיבור (3-Way Handshake + מצב)', 'ללא חיבור (Stateless — שליחה מיידית)'],
          ['יחידת נתונים', 'זרם בתים רציף (Byte Stream)', 'הודעות עצמאיות (Datagrams עם גבולות)'],
          ['אמינות וסדר', 'מובטחים (SEQ/ACK + Retransmission)', 'Best-Effort: חבילה אבודה לא משודרת שוב'],
          ['בקרת זרימה וגודש', 'מובנות (rwnd + cwnd: Slow Start / BBR)', 'אין מובנה (באחריות שכבת האפליקציה)'],
          ['גודל כותרת (Header)', '20–60 בתים (תקורה גבוהה יותר)', '8 בתים בלבד (Src/Dst Port, Len, Checksum)'],
          {
            cells: ['שימושים קלאסיים', 'HTTPS, SSH, DB, קבצים, אימייל, צפייה מוקלטת', 'WebRTC/VoIP, משחקי FPS, DNS, DHCP, QUIC'],
            highlight: true,
          },
        ],
        caption:
          'הבחירה היא תמיד פשרה בין שלמות מוחלטת של כל בית (TCP) לבין עדכניות והשהיה מינימלית (UDP).',
      },
      steps: [
        {
          title: 'מה TCP מבטיח ומה המחיר?',
          body: 'TCP יוצר אשליה של צינור בתים אמין מעל רשת IP לא אמינה. הוא מנהל חיבור (SYN/SYN-ACK/ACK בסגירה FIN/ACK), ממספר כל בית (Sequence Number), מאשר קבלה (ACK), משדר מחדש חבילות אבודות (Timeout או 3 Duplicate ACKs), ומאזן קצב מול המקלט (Flow Control via rwnd) ומול הרשת (Congestion Control via cwnd). המחיר: RTT פתיחה, זיכרון מצב לכל חיבור, ו-Head-of-Line Blocking.',
        },
        {
          title: 'למה זמן אמת (וידאו, VoIP ומשחקים) בוחר UDP',
          body: 'בשיחת וידאו (WebRTC מעל RTP/UDP) או במשחק מרובה משתתפים, מיקום שחקן או דגימת קול מלפני חצי שנייה חסרי ערך. אם חבילה אבדה, המתנה לשידור חוזר ב-TCP תקפיא את השיחה כולה. ב-UDP עדיף לקבל עיוות זעיר של 20ms או לדלג ישר לעדכון המיקום החדש ביותר, ולהשתמש בקודק סלחני לאובדן (FEC) במידת הצורך.',
        },
        {
          title: 'למה DNS, Broadcast ו-QUIC בוחרים UDP',
          body: 'שאילתת DNS טיפוסית נכנסת בחבילה אחת קטנה ותשובה אחת — ב-UDP זה 1 RTT בלי לשמור מצב בשרת DNS שמטפל במיליוני לקוחות (ב-TCP רק ההקמה והסגירה היו עולות יותר מהשאילתה). בנוסף, UDP תומך ב-Broadcast/Multicast (למשל DHCP לגילוי כתובת IP), ומשמש בסיס ל-QUIC (HTTP/3) שמממש אמינות סלקטיבית לכל זרם בנפרד במרחב המשתמש.',
        },
        {
          title: 'ניואנס חשוב לראיון: סטרימינג חי מול סטרימינג מוקלט',
          body: 'וידאו מוקלט (כמו צפייה בסרט או סדרה ב-HLS/DASH) כן רץ לרוב מעל TCP/HTTPS או HTTP/3! למה? כי יש Buffer של 10–30 שניות מראש, ולכן שידור חוזר של 100ms אינו מורגש ואיכות התמונה נשארת מושלמת. רק אינטראקציה דו-כיוונית בזמן אמת (<150ms) חייבת UDP.',
        },
      ],
      interviewerLooksFor: [
        'הסבר מדויק של Head-of-Line Blocking כסיבה האמיתית ש-TCP פוגע בזמן אמת, מעבר לסיסמה "UDP מהיר יותר".',
        'היכרות עם ההבדל בין Flow Control ל-Congestion Control והבנה שוידאו מוקלט (עם Buffer) שונה משיחת וידאו חיה.',
      ],
      commonMistakes: [
        'לטעון ש"UDP לא בודק שגיאות בכלל" — ב-UDP יש Checksum שמזהה חבילות פגומות, אך הוא פשוט זורק אותן במקום לבקש שידור חוזר.',
        'לומר ש"ב-UDP אי אפשר להשיג אמינות" — אפשר בהחלט לממש אמינות מותאמת בשכבת האפליקציה מעל UDP, וזה בדיוק מה ש-QUIC עושה.',
      ],
      followUp: {
        question: 'איך מונעים מ-UDP להציף את הרשת (Congestion Collapse) אם אין לו בקרת גודש מובנית?',
        answer:
          'פרוטוקולים רציניים שרצים מעל UDP מממשים בקרת גודש בשכבת האפליקציה! לדוגמה, WebRTC מודד אובדן חבילות ו-Jitter (דרך RTCP) ומוריד דינמית את הביטרייט והרזולוציה של הווידאו, ו-QUIC מממש אלגוריתמי בקרת גודש מתקדמים (כמו CUBIC או BBR) ממש כמו TCP.',
      },
    },
  },

  {
    id: 'ip-subnet-nat-proxy',
    level: 8,
    order: 3,
    title: 'Subnet, NAT, Reverse Proxy ו-Firewall',
    subtitle: 'איך רשת פרטית עם עשרות מכשירים מתקשרת בבטחה עם האינטרנט — ומה תפקיד כל רכיב בדרך?',
    category: 'netsec',
    estimatedMinutes: 9,
    principles: ['defense-in-depth', 'information-encoding'],
    prompt:
      'בחברה או בבית יש 50 מכשירים עם כתובות פרטיות (כמו 192.168.1.23), אבל רק כתובת IPv4 ציבורית אחת מהספק. בנוסף, לשרתי הייצור של החברה יש Firewall ו-Reverse Proxy בחזית. הסבר איך Subnet Mask, NAT/PAT, Firewall ו-Reverse Proxy עובדים יחד — ומה ההבדל בין Forward Proxy ל-Reverse Proxy.',
    clarifications: [
      'כתובות פרטיות (RFC 1918: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) אינן ניתנות לניתוב באינטרנט הציבורי.',
      'התמקד במסלול חבילה יוצאת מהלקוח ובמסלול בקשה נכנסת אל שרתי הארגון.',
    ],
    hints: [
      'כשהמחשב שלך (192.168.1.23/24) רוצה לשלוח חבילה ליעד כלשהו, הפעולה הראשונה היא Bitwise AND עם מסכת הרשת (255.255.255.0) כדי לבדוק: האם היעד באותה רשת מקומית (LAN) או שחייבים לשלוח ל-Default Gateway?',
      'כשהחבילה יוצאת לאינטרנט, הנתב מבצע NAT/PAT: הוא מחליף את (Private IP, Src Port) ב-(Public IP, Mapped Port) ורושם זאת בטבלה כדי לדעת לאיזה מכשיר פנימי להחזיר את התשובה.',
      'הפרד כיוונים בפרוקסי: Forward Proxy מייצג את הלקוחות (יוצא לאינטרנט בשמם), בעוד Reverse Proxy מייצג את השרתים (מקבל בקשות מהאינטרנט, מסיים TLS, מאזן עומסים ומסתיר את הטופולוגיה הפנימית).',
    ],
    checkpoints: [
      {
        prompt: 'שני מכשירים באותו משרד (192.168.1.10 ו-192.168.1.20) מתחברים במקביל לאותו אתר (פורט 443). איך הנתב יודע להחזיר כל תגובה מהאתר למכשיר הנכון?',
        options: [
          {
            label: 'האתר החיצוני שולח את החבילה ישירות לכתובת 192.168.1.10 או 192.168.1.20',
            isCorrect: false,
            feedback:
              'כתובות 192.168.x.x הן פרטיות ואינן ניתנות לניתוב באינטרנט הציבורי — האתר החיצוני רואה רק את ה-IP הציבורי של הנתב.',
          },
          {
            label: 'הנתב מבצע PAT (NAPT): ממפה כל חיבור לפורט מקור ציבורי ייחודי ושומר טבלת מיפוי (IP פנימי + פורט ⇄ פורט ציבורי)',
            isCorrect: true,
            feedback:
              'מדויק! למשל, 192.168.1.10:51234 ממופה ל-PublicIP:40001, ו-192.168.1.20:51234 ממופה ל-PublicIP:40002. כשהתשובה חוזרת לפורט 40001 או 40002, הנתב מתרגם חזרה את יעד ה-IP והפורט לפי הטבלה.',
          },
          {
            label: 'הנתב משדר את התשובה ב-Broadcast לכל המחשבים במשרד וכל מחשב מסנן מה ששייך לו',
            isCorrect: false,
            feedback:
              'זה היה יוצר גם בעיית ביצועים חמורה וגם פרצת אבטחה קשה. מיפוי הפורטים ב-NAT Table מבצע ניתוב מדויק לחיבור הספציפי.',
          },
        ],
      },
      {
        prompt: 'מה ההבדל המהותי בין Forward Proxy לבין Reverse Proxy?',
        options: [
          {
            label: 'Forward Proxy פועל רק ב-HTTP ו-Reverse Proxy פועל רק ב-HTTPS',
            isCorrect: false,
            feedback:
              'שניהם תומכים ב-HTTP וב-HTTPS (Forward Proxy משתמש לרוב במתודת CONNECT למנהור TLS, ו-Reverse Proxy מבצע TLS Termination או Passthrough).',
          },
          {
            label: 'Forward Proxy מגן ומייצג את צד הלקוחות (סינון יציאה, אנונימיות, Cache), ו-Reverse Proxy מגן ומייצג את צד השרתים (Load Balancing, TLS Termination, הסתרת שרתים פנימיים)',
            isCorrect: true,
            feedback:
              'בול! ב-Forward Proxy השרת החיצוני לא יודע מי הלקוח האמיתי מאחורי הפרוקסי (למשל פרוקסי ארגוני או VPN); ב-Reverse Proxy (כמו Nginx/Envoy) הלקוח לא יודע איזה שרת פנימי מטפל בבקשה.',
          },
          {
            label: 'Reverse Proxy מחליף לחלוטין את הצורך ב-Firewall ברשת',
            isCorrect: false,
            feedback:
              'ממש לא! לפי עקרון ההגנה בשכבות, Firewall מסנן תעבורת רשת ופורטים (L3/L4) בכניסה לרשת, ו-Reverse Proxy/WAF מטפל בשכבת האפליקציה (L7) עבור התעבורה המורשית.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Subnet (CIDR) מפריד בין תעבורה מקומית לחיצונית; NAT/PAT מתרגם IP ופורט פרטיים לכתובת ציבורית משותפת; Stateful Firewall מאשר רק חיבורים וחוקים מורשים בשכבות L3/L4; ו-Reverse Proxy מקבל תעבורה נכנסת לשרתים לצורך TLS Termination, Load Balancing והסתרת הרשת הפנימית.',
      naiveApproach:
        'לבלבל בין NAT ל-Firewall (לחשוב ש-NAT הוא "חומת אש"), או לבלבל בין Forward Proxy ל-Reverse Proxy בלי להסביר איזה צד מוסתר ובאיזו שכבת רשת כל רכיב פועל.',
      visual: {
        type: 'flow',
        title: 'ארכיטקטורת קצה: מהמכשיר ברשת פרטית אל האינטרנט ואל שרתי הייצור',
        direction: 'col',
        nodes: [
          {
            title: '1. תחנת לקוח ב-Subnet פרטי (192.168.1.23/24)',
            sub: 'Bitwise AND עם 255.255.255.0 ← היעד מחוץ ל-LAN ← שליחה ל-MAC של ה-Default Gateway',
            tone: 'soft',
          },
          {
            title: '2. נתב NAT / PAT (תרגום כתובות ופורטים)',
            sub: 'ממפה 192.168.1.23:54321 ← 84.108.12.5:41002 ושומר שורה בטבלת NAT להחזרת תגובות',
            tone: 'accent',
          },
          {
            title: '3. Stateful Firewall (שכבות 3–4, גבול הארגון)',
            sub: 'בודק חוקי IP/פורט/פרוטוקול ועוקב אחרי מצב חיבורים (ESTABLISHED); חוסם פורטים לא מורשים (כמו DB/SSH)',
            tone: 'warning',
          },
          {
            title: '4. Reverse Proxy / Load Balancer (שכבה 7, DMZ)',
            sub: 'TLS Termination, Rate Limiting, WAF ו-Cache ← ניתוב לשרתי אפליקציה פנימיים (10.0.2.x)',
            tone: 'warm',
          },
          {
            title: '5. שרתי אפליקציה ו-DB ב-Private Subnet מבודד',
            sub: 'ללא כתובת IP ציבורית כלל — נגישים רק מתוך ה-Reverse Proxy או רשת פנימית מאומתת',
            tone: 'success',
          },
        ],
        note: 'בחישוב מהיר של CIDR: רשת /24 משאירה 32−24 = 8 סיביות למארחים ← 2⁸ = 256 כתובות, מתוכן 254 שמישות (פחות Network .0 ו-Broadcast .255).',
        caption:
          'כל רכיב אחראי לשכבה נפרדת: Subnet ו-NAT ב-L3/L4, Firewall בסינון גישה ו-Reverse Proxy בניתוב ואבטחת L7.',
      },
      steps: [
        {
          title: 'חלוקה לתתי-רשתות (Subnetting & CIDR)',
          body: 'סימון כמו 10.0.1.0/24 אומר ש-24 הסיביות הראשונות מזהות את הרשת ו-8 הסיביות האחרונות מזהות מארחים (254 כתובות שמישות). לפני שליחת כל חבילה, מערכת ההפעלה מבצעת AND בינארי בין כתובת היעד למסכה: אם התוצאה תואמת לרשת המקומית — שולחים ישירות ב-LAN (דרך ARP); אחרת שולחים ל-Default Gateway.',
        },
        {
          title: 'שיתוף כתובת ציבורית עם NAT / PAT',
          body: 'כדי להתגבר על מחסור בכתובות IPv4, הנתב מחליף בכותרת החבילה היוצאת את ה-IP הפרטי ואת פורט המקור ב-IP הציבורי של הנתב ובפורט זמני פנוי (Port Address Translation), ורושם מיפוי בטבלה. כשתגובה מגיעה לפורט זה, הנתב מתרגם אותה חזרה למארח הנכון. לכן חיבור יזום מבחוץ נכשל כברירת מחדל — אין עבורו שורה בטבלה (אלא אם הוגדר Port Forwarding).',
        },
        {
          title: 'Stateful Firewall מול Stateless Packet Filter',
          body: 'Firewall חסר מצב (Stateless) בודק כל חבילה בנפרד לפי רשימת חוקים (IP מקור/יעד, פורט, פרוטוקול). Stateful Firewall חכם יותר: הוא עוקב אחר טבלת חיבורים פעילים, מאפשר אוטומטית חבילות תגובה לחיבור יוצא חוקי, וחוסם חבילות מזויפות (כמו ACK ללא SYN קודם). מעליו בשכבה 7 פועל לעיתים WAF שמזהה תבניות תקיפה בתוך HTTP.',
        },
        {
          title: 'Reverse Proxy בחזית שרתי הייצור',
          body: 'בניגוד ל-Forward Proxy (שמייצג לקוחות בארגון כדי לסנן גלישה או להסתיר זהות), Reverse Proxy (כמו Nginx, HAProxy או Envoy) עומד לפני שרתי האפליקציה ב-DMZ: הוא מפענח TLS במרוכז, מחלק עומסים (Load Balancing), מבצע Caching ודחיסה, אוכף Rate Limiting, ומאפשר לשרתי הקוד וה-DB לשבת ב-Private Subnet בלי חשיפה ישירה לאינטרנט.',
        },
      ],
      interviewerLooksFor: [
        'הסבר ברור איך PAT פותר התנגשויות בין כמה מכשירים מאחורי IP ציבורי יחיד בעזרת מספרי פורטים.',
        'הפרדה חדה בין Firewall (אכיפת מדיניות גישה), NAT (תרגום כתובות) ו-Reverse Proxy (ניתוב וניהול L7).',
      ],
      commonMistakes: [
        'להניח ש-NAT הוא מנגנון אבטחה מלא (בפועל הוא לא מסנן תעבורה יוצאת, לא בודק פיילואד, וב-IPv6 אינו קיים ולכן חייבים Stateful Firewall).',
        'לשכוח שבחישוב כתובות שמישות ב-Subnet מורידים 2 כתובות (כתובת הרשת וכתובת ה-Broadcast — ובסביבות ענן לעיתים אף יותר).',
      ],
      followUp: {
        question: 'אם גם אני וגם חבר נמצאים מאחורי נתב NAT ביתי (ללא IP ציבורי ייעודי), איך שיחת וידאו P2P (כמו WebRTC) בכל זאת מחברת בינינו ישירות?',
        answer:
          'באמצעות מנגנון ICE שמשלב STUN ו-TURN: תחילה כל צד שואל שרת STUN חיצוני מה ה-IP והפורט הציבוריים שה-NAT הקצה לו, ושני הצדדים מנסים UDP Hole Punching (שולחים חבילות בו-זמנית כדי לפתוח שורה בטבלת ה-NAT). אם אחד הצדדים מאחורי Symmetric NAT קשוח שחוסם זאת, התעבורה נופלת חזרה (Fallback) דרך שרת ממסר TURN.',
      },
    },
  },

  {
    id: 'http-rest-cookies-jwt',
    level: 8,
    order: 4,
    title: 'HTTP/HTTPS, Cookies מול JWT: איפה שומרים אימות?',
    subtitle: 'Stateful Session מול Stateless Token, דגלי HttpOnly ו-SameSite, ומתי כל גישה מנצחת',
    category: 'netsec',
    estimatedMinutes: 9,
    principles: ['defense-in-depth', 'information-encoding'],
    prompt:
      'פרוטוקול HTTP הוא חסר מצב (Stateless) — כל בקשה מגיעה לשרת "כאילו היא הראשונה". כיצד שומרים על אימות משתמש מחובר? השווה בין Session Cookie (Stateful) לבין JWT (Stateless): איך כל מנגנון עובד, היכן שומרים את הטוקן בדפדפן, מה תפקיד דגלי HttpOnly / Secure / SameSite, ומה היתרונות והסיכונים של כל שיטה.',
    clarifications: [
      'מניחים שהאפליקציה רצה מעל HTTPS — ללא הצפנת תובלה כל עוגייה או טוקן חשופים לגניבה בהאזנה ברשת.',
      'חשוב להפריד בין פורמט האימות (Opaque Session ID מול JWT חתום) לבין מנגנון האחסון והשליחה בדפדפן (Cookie מול localStorage + כותרת Authorization).',
    ],
    hints: [
      'התחל מהשאלה: איפה נשמר מצב ההתחברות? ב-Session Cookie הנתונים נשמרים בשרת (למשל Redis) והדפדפן מחזיק רק מזהה אקראי; ב-JWT המידע (Claims) ארוז בתוך הטוקן עצמו וחתום קריפטוגרפית.',
      'שים לב למלכודת הנפוצה ביותר ב-JWT: המטען (Payload) מקודד ב-Base64URL — הוא לא מוצפן! כל מי שרואה את הטוקן יכול לקרוא את ה-userId והתפקידים, ורק החתימה מונעת ממנו לזייף אותם.',
      'חשוב על "ביטול מיידי" (Logout / גניבת חשבון) ועל אחסון בדפדפן: למה JWT ארוך-טווח ב-localStorage פגיע ל-XSS, ואיך שילוב של Access Token קצר + Refresh Token ב-HttpOnly Cookie פותר את הדילמה?',
    ],
    checkpoints: [
      {
        prompt: 'מפתח הציע לשמור את מספר תעודת הזהות והרשאות המשתמש בתוך Payload של JWT רגיל (JWS) כדי "להצפין אותם מהדפדפן". מה הטעות הקריטית כאן?',
        options: [
          {
            label: 'Payload ב-JWT מקודד ב-Base64URL בלבד (קריא לכל אחד!) — החתימה מבטיחה שלמות ואותנטיות, לא סודיות',
            isCorrect: true,
            feedback:
              'בדיוק! כל אחד יכול להריץ atob על החלק האמצעי של ה-JWT ולקרוא את כל ה-JSON שבתוכו. החתימה (HMAC או RSA/ECDSA) רק מוכיחה שהשרת יצר את הטוקן ואף אחד לא שינה אותו. לעולם לא שמים סודות או מידע רגיש ב-JWT לא מוצפן.',
          },
          {
            label: 'אי אפשר להכניס יותר משדה אחד לתוך Payload של JWT',
            isCorrect: false,
            feedback:
              'ה-Payload הוא אובייקט JSON רגיל שיכול להכיל שלל Claims (כמו sub, role, exp, iss) — הבעיה אינה מספר השדות, אלא שהוא גלוי לקריאה.',
          },
          {
            label: 'ה-JWT אינו מוגן מפני שינוי ולכן המשתמש יכול לשנות את role ל-admin בלי שהשרת יבחין',
            isCorrect: false,
            feedback:
              'אם המשתמש ישנה תו אחד ב-Payload, החתימה הקריפטוגרפית בחלק השלישי לא תתאים והשרת ידחה את הטוקן מיד (בתנאי שמאמתים חתימה ואלגוריתם כראוי).',
          },
        ],
      },
      {
        prompt: 'משתמש דיווח שחשבונו נפרץ, וצריך לנתק אותו מיידית מכל המכשירים. מה ההבדל בין Session Cookie ב-Redis לבין JWT טהור (Stateless) שתוקפו 24 שעות?',
        options: [
          {
            label: 'אין הבדל — בשניהם השרת שולח פקודה לדפדפן למחוק את הטוקן והתוקף מתנתק מיד',
            isCorrect: false,
            feedback:
              'אי אפשר לסמוך על מחיקה בצד התוקף — התוקף כבר העתיק את מחרוזת ה-JWT וימשיך לשלוח אותה ב-curl או בסקריפט!',
          },
          {
            label: 'ב-Session מוחקים שורה אחת ב-Redis והניתוק מיידי; ב-JWT טהור הטוקן יישאר תקף 24 שעות עד exp אלא אם מוסיפים רשימת ביטול (Blacklist) בשרת — מה שמבטל את היותו Stateless',
            isCorrect: true,
            feedback:
              'נקודת מפתח שכל מראיין בכיר מחפש! לכן בייצור נותנים ל-Access JWT תוקף קצר מאוד (5–15 דקות) ומשתמשים ב-Refresh Token שנשמר ב-HttpOnly Cookie וניתן לביטול מיידי בצד השרת.',
          },
          {
            label: 'ב-JWT הניתוק מהיר יותר כי השרת לא צריך לגשת למסד הנתונים',
            isCorrect: false,
            feedback:
              'היתרון של JWT הוא אימות מהיר בלי DB, אבל דווקא ביטול מוקדם (Revocation) הוא החיסרון הגדול ביותר של Stateless JWT.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'Session Cookies (עם HttpOnly, Secure, SameSite) עדיפים ברוב אפליקציות ה-Web בזכות ביטול מיידי ופשטות אבטחתית; JWT עדיף לאימות חוצה-מיקרוסרוויסים, APIs ו-Mobile/OAuth2 — ובשילוב מומלץ Access Token קצר + Refresh Token מוגן ב-HttpOnly Cookie.',
      naiveApproach:
        'לשמור JWT ארוך-טווח ב-localStorage בכל אפליקציית Web "כי זה מודרני ו-Stateless", בלי להבין שחולשת XSS אחת גונבת את כל הטוקנים ושאי אפשר לבטל אותם מיידית בעת פריצה או שינוי הרשאות.',
      visual: {
        type: 'table',
        title: 'השוואת ארכיטקטורות אימות: Session Cookie מול Stateless JWT',
        headers: ['קריטריון', 'Session Cookie (Stateful)', 'JWT (Stateless Token)'],
        rows: [
          ['היכן מצב המשתמש?', 'בשרת (Redis / DB); הלקוח מחזיק מזהה אקראי', 'בתוך הטוקן עצמו (Header.Payload.Signature)'],
          ['קריאת DB בכל בקשה', 'כן (שליפה מהירה ~1ms מ-Redis)', 'לא — אימות חתימה מתמטי מקומי ב-CPU'],
          ['ביטול מיידי (Logout / חסימה)', 'מיידי ופשוט — מחיקת המפתח מהשרת', 'קשה! דורש exp קצר + Refresh Token או Denylist'],
          ['גודל בכל בקשה', 'זעיר (~32 בתים למזהה אקראי)', 'גדול יותר (200–1,000+ בתים עם Claims וחתימה)'],
          ['חשיפה ל-XSS ו-CSRF', 'HttpOnly חוסם גניבה ב-XSS; SameSite מגן מ-CSRF', 'ב-localStorage: פגיע ל-XSS, חסין ל-CSRF אוטומטי'],
          {
            cells: ['מתי עדיף?', 'אפליקציות Web קלאסיות, פאנלי ניהול, אבטחה גבוהה', 'מיקרוסרוויסים, SSO / OAuth2, אפליקציות מובייל'],
            highlight: true,
          },
        ],
        caption:
          'זכור להפריד בין שני צירים: מה יש בטוקן (Opaque ID מול JWT) ואיך הדפדפן שומר ושולח אותו (HttpOnly Cookie מול Authorization Header).',
      },
      steps: [
        {
          title: 'HTTP חסר מצב ואיך Session Cookie עובד',
          body: 'ב-REST/HTTP כל בקשה עצמאית. בהתחברות מבוססת Session, השרת מאמת סיסמה, מייצר מזהה אקראי בעל אנטרופיה גבוהה (128+ ביט), שומר אותו ב-Redis מול פרטי המשתמש, ומחזיר כותרת Set-Cookie. מכאן הדפדפן מצרף את העוגייה אוטומטית לכל בקשה לאותו דומיין.',
        },
        {
          title: 'שלושת הדגלים שחובה להזכיר על Cookies',
          body: 'HttpOnly מונע מ-JavaScript לקרוא את העוגייה (document.cookie) וכך חוסם גניבת סשן גם במקרה של XSS. Secure מבטיח שהעוגייה נשלחת אך ורק מעל HTTPS. SameSite=Lax (או Strict) מונע מהדפדפן לצרף את העוגייה בבקשות חוצות-אתרים וכך בולם את רוב מתקפות ה-CSRF.',
        },
        {
          title: 'מבנה JWT והגבול בין חתימה להצפנה',
          body: 'JWT מורכב משלושה חלקים מופרדים בנקודות: Header (סוג האלגוריתם, למשל RS256 או HS256), Payload (נתונים כמו sub, role, exp — מקודד Base64URL בלבד וגלוי לקריאה!), ו-Signature שנוצרה עם המפתח הסודי/הפרטי של השרת. כל מיקרוסרוויס יכול לאמת את החתימה (עם מפתח ציבורי ב-RS256/EdDSA) בלי לפנות לשרת האימות.',
        },
        {
          title: 'התבנית המנצחת בייצור: Access קצר + Refresh ב-HttpOnly',
          body: 'אם בוחרים ב-JWT עבור SPA או ארכיטקטורת מיקרוסרוויסים, נמנעים מ-localStorage עבור טוקנים ארוכי-טווח: שומרים Access Token קצר (5–15 דק׳) בזיכרון בלבד או ב-HttpOnly Cookie, ו-Refresh Token ב-HttpOnly; Secure; SameSite Cookie עם רוטציה (Rotation) וטבלת ביטול בשרת. כך נהנים מביצועים וגם משליטה בניתוקים.',
        },
      ],
      interviewerLooksFor: [
        'הפרדה נקייה בין פורמט הטוקן (Session ID מול JWT) לבין מנגנון האחסון (Cookie מול localStorage).',
        'שליטה בדגלי האבטחה (HttpOnly, Secure, SameSite) וזיהוי ברור ש-JWT חתום אינו מוצפן ושקשה לבטל אותו מוקדם.',
      ],
      commonMistakes: [
        'לטעון ש"JWT מוצפן ולכן בטוח לשים בו נתונים רגישים" — זו טעות שמפילה מועמדים מיידית.',
        'לומר ש"חייבים לשמור JWT ב-localStorage" — אפשר בהחלט להעביר JWT בתוך HttpOnly Cookie כדי להגן מפני גניבה ב-XSS.',
      ],
      followUp: {
        question: 'מהי מתקפת "Algorithm Confusion" ב-JWT (למשל alg: "none" או החלפת RS256 ל-HS256), ואיך מונעים אותה?',
        answer:
          'בספריות ישנות או מוגדרות לא נכון, השרת סמך על שדה ה-alg שהגיע ב-Header של הטוקן עצמו: תוקף שלח alg: "none" בלי חתימה, או שינה RS256 (א-סימטרי) ל-HS256 (סימטרי) וחתם בעזרת המפתח הציבורי הגלוי של השרת כאילו היה סוד HMAC! המניעה: השרת חייב לקבע בקוד את רשימת האלגוריתמים המותרת (Allowlist) ולהתעלם מהצעת האלגוריתם של הלקוח, וכן לאמת תמיד exp, iss ו-aud.',
      },
    },
  },

  {
    id: 'db-btree-index',
    level: 8,
    order: 5,
    title: 'אינדקס B-Tree בבסיס נתונים: קסם ה-O(log N) והמחיר שלו',
    subtitle: 'למה דיסקים אוהבים עצים "רחבים ושטוחים" (B+Tree) ומדוע ריבוי אינדקסים מאט כתיבות',
    category: 'netsec',
    estimatedMinutes: 9,
    principles: ['memory-abstraction', 'worst-case-balance'],
    prompt:
      'בטבלת users יש 50 מיליון שורות, ושאילתת WHERE email = "dana@site.com" לוקחת 8 שניות. הוספנו אינדקס על העמודה email — והשאילתה צנחה ל-2 מילישניות! הסבר איך עובד אינדקס B-Tree / B+Tree מתחת למכסה המנוע, למה בוחרים בו על פני עץ בינארי או Hash, ומדוע אסור פשוט לשים אינדקס על כל עמודה בטבלה.',
    clarifications: [
      'ברוב בסיסי הנתונים הרלציוניים (PostgreSQL, MySQL InnoDB), מימוש "B-Tree Index" הוא בפועל B+Tree שמתאים במיוחד לעמודי דיסק (Pages) בגודל 8KB–16KB.',
      'חשוב להתייחס הן לעלות I/O (קריאת עמודים מהדיסק) והן לשאילתות טווח (Range Queries) ולאינדקס מורכב (Composite Index).',
    ],
    hints: [
      'בלי אינדקס, בסיס הנתונים חייב לבצע Full Table Scan — לקרוא מיליוני עמודי דיסק אחד אחרי השני בזמן O(N).',
      'למה לא עץ חיפוש בינארי (Red-Black Tree)? בעץ בינארי עבור 50 מיליון שורות הגובה הוא ~26 קפיצות אקראיות בדיסק. בעץ B+Tree כל צומת הוא עמוד דיסק שלם שמכיל מאות מפתחות (Fanout B ≈ 500), אז הגובה צונח ל-3–4 רמות בלבד!',
      'ב-B+Tree העלים גם מקושרים ברשימה מקושרת ממוינת (מה שמאיץ BETWEEN ו-ORDER BY) — אבל כל INSERT/UPDATE/DELETE חייב לעדכן כל אינדקס בנפרד, ולעיתים לבצע פיצול עמודים (Page Split).',
    ],
    checkpoints: [
      {
        prompt: 'מדוע בסיסי נתונים מעדיפים B+Tree על פני Hash Index כאינדקס ברירת המחדל, למרות ש-Hash נותן O(1) לחיפוש מדויק?',
        options: [
          {
            label: 'Hash Index לא תומך בשאילתות טווח (>, <, BETWEEN), מיון (ORDER BY) או חיפוש קידומת (LIKE "dan%"), בעוד B+Tree שומר מפתחות ממוינים ועלים מקושרים',
            isCorrect: true,
            feedback:
              'מדויק! פונקציית Hash מפזרת מפתחות סמוכים לתאים אקראיים לגמרי. ב-B+Tree מפתחות סמוכים יושבים זה ליד זה באותו עמוד עלה, והעלים מקושרים — כך שסריקת טווח היא ירידה אחת בעץ ואז מעבר רציף מהיר על העלים.',
          },
          {
            label: 'B+Tree תמיד תופס פחות זיכרון מ-Hash Index ואין בו שום עלות תחזוקה בכתיבה',
            isCorrect: false,
            feedback:
              'לשניהם יש עלות זיכרון ועלות תחזוקה בכתיבה (וב-B+Tree יש גם Page Splits). היתרון המכריע של B+Tree הוא תמיכה בטווחים, מיון, קידומות והתאמה מושלמת לעמודי דיסק.',
          },
          {
            label: 'אי אפשר לבנות Hash Index על מחרוזות אלא רק על מספרים שלמים',
            isCorrect: false,
            feedback:
              'פונקציית Hash עובדת על כל סוג נתונים (כולל מחרוזות) — המגבלה האמיתית היא חוסר שמירה על סדר.',
          },
        ],
      },
      {
        prompt: 'יצרנו אינדקס מורכב (Composite B-Tree Index) על (city, age). איזו מהשאילתות הבאות לא תוכל לנצל את האינדקס בצורה יעילה לחיפוש ישיר?',
        options: [
          {
            label: 'WHERE city = "Tel Aviv" AND age > 25',
            isCorrect: false,
            feedback:
              'השאילתה מסננת קודם לפי המפתח השמאלי city (שוויון) ואז סורקת טווח על age בתוך אותה עיר — ניצול אופטימלי של האינדקס!',
          },
          {
            label: 'WHERE city = "Haifa"',
            isCorrect: false,
            feedback:
              'זו קידומת שמאלית (Leftmost Prefix) של האינדקס — כל הרשומות של Haifa מרוכזות יחד בעלים.',
          },
          {
            label: 'WHERE age = 30 (ללא סינון על city)',
            isCorrect: true,
            feedback:
              'בול! האינדקס ממוין קודם כל לפי city, ורק בתוך כל עיר לפי age (כמו ספר טלפונים שממוין לפי שם משפחה ואז שם פרטי). לחפש רק לפי age זה כמו לחפש בספר טלפונים את כל מי ששמו הפרטי "דנה" — הערכים מפוזרים בכל העץ.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'B+Tree הוא עץ מאוזן ורחב מאוד (מאות מפתחות בכל עמוד דיסק של 8KB–16KB) עם עלים מקושרים וממוינים: כך גם 100 מיליון שורות דורשות רק 3–4 קריאות עמוד (O(log_B N)) ותומכות בטווחים ובמיון. ריבוי אינדקסים פוגע בכתיבה כי כל INSERT/UPDATE/DELETE מעדכן כל אינדקס (Write Amplification), גורם ל-Page Splits וגוזל RAM ודיסק.',
      naiveApproach:
        'להסביר אינדקס כ"עץ חיפוש בינארי מהיר" בלי להזכיר עמודי דיסק (Pages) ו-Fanout גבוה, או לחשוב שכדאי לאנדקס כל עמודה כי "אחסון הוא זול" תוך התעלמות מהפגיעה הקשה בקצב הכתיבה וב-Buffer Pool.',
      visual: {
        type: 'tree',
        title: 'מבנה B+Tree תלת-שכבתי: מאות מפתחות בעמוד ← 3 קפיצות למיליוני שורות',
        root: {
          label: 'עמוד שורש (Root Page, חם ב-RAM)',
          sub: 'מפתחות מפרידים: [ ... | 500,000 | 1,000,000 | ... ]',
          tone: 'accent',
          branches: [
            {
              edge: 'מפתח < 500K',
              label: 'עמוד פנימי (Internal Page)',
              sub: 'מפנה לעלים: [100K | 250K | 400K]',
              tone: 'warm',
              children: [
                { edge: 'עלה 1', label: '1..100K ⇄', sub: 'שורות / מצביעי PK', tone: 'soft' },
                { edge: 'עלה 2', label: '100K..250K ⇄', sub: 'מקושר דו-כיוונית', tone: 'soft' },
              ],
            },
            {
              edge: '500K..1M',
              label: 'עמוד פנימי (Internal Page)',
              sub: 'מפנה לעלים: [650K | 800K | 950K]',
              tone: 'warm',
              children: [
                { edge: 'עלה 5', label: '500K..650K ⇄', sub: 'איתור יעד ב-3 I/O ✓', tone: 'success' },
                { edge: 'עלה 6', label: '650K..800K ⇄', sub: 'סריקת טווח רציפה', tone: 'soft' },
              ],
            },
            {
              edge: 'מפתח ≥ 1M',
              label: 'עמוד פנימי (Internal Page)',
              sub: 'מפנה לעלים: [1.2M | 1.5M | ...]',
              tone: 'warm',
              children: [
                { edge: 'עלה 9', label: '1M..1.2M ⇄', sub: 'שורות / מצביעי PK', tone: 'soft' },
                { edge: 'עלה 10', label: '1.2M..1.5M', sub: 'סוף הטווח הממוין', tone: 'soft' },
              ],
            },
          ],
        },
        caption:
          'מכיוון שכל עמוד פנימי מכיל ~500 מצביעים, עץ בגובה 3 מכסה כ-500³ = 125 מיליון רשומות, והרמות העליונות נשארות בזיכרון (Buffer Pool).',
      },
      steps: [
        {
          title: 'התאמה לחומרה: למה עמודי דיסק דורשים B+Tree?',
          body: 'דיסק (SSD/HDD) לא קורא בית בודד אלא עמוד (Page) שלם של 8KB או 16KB בכל גישה. בעץ בינארי יש רק 2 בנים לצומת — בזבוז עמודים וגובה של ~26 קפיצות. ב-B+Tree כל צומת ממלא עמוד שלם עם מאות מפתחות ומצביעים (Fanout גבוה), ולכן הגובה הוא log_B(N) ≈ 3–4 רמות גם בטבלאות של עשרות מיליוני שורות.',
        },
        {
          title: 'עלים מקושרים, Clustered מול Secondary Index',
          body: 'ב-B+Tree כל הנתונים או מצביעי השורות יושבים בעלים בלבד (מה שמגדיל עוד יותר את ה-Fanout בצמתים הפנימיים), והעלים מקושרים ברשימה מקושרת ממוינת — אידיאלי ל-RANGE ו-ORDER BY. ב-Clustered Index (כמו Primary Key ב-InnoDB) שורת הטבלה עצמה יושבת בעלה; ב-Secondary Index העלה מחזיק את המפתח + ה-PK, ולכן נדרשת עוד שליפה לטבלה הראשית (אלא אם מדובר ב-Covering Index).',
        },
        {
          title: 'כלל הקידומת השמאלית (Leftmost Prefix)',
          body: 'באינדקס מורכב על (A, B, C), העץ ממוין לפי A, ובמקרה שוויון לפי B, ואז C. לכן הוא מאיץ שאילתות על A, על (A, B) ועל (A, B, C), אך לא שאילתה על B לבדה. בנוסף, שדה טווח (כמו created_at > X) צריך בדרך כלל להגיע אחרי שדות השוויון כדי לא לעצור את השימוש בעמודות שאחריו.',
        },
        {
          title: 'המחיר: למה אינדוקס-יתר פוגע במערכת',
          body: 'אם לטבלה יש 10 אינדקסים, כל INSERT בודד דורש לעדכן את הטבלה ועוד 10 עצים נפרדים — פי 11 פעולות כתיבה (Write Amplification), עוד כתיבה ל-WAL, ועומס פיצול עמודים (Page Splits) כשעלה מתמלא. בנוסף, אינדקסים מיותרים תופסים מקום יקר ב-RAM (Buffer Pool) ודוחקים ממנו עמודים חמים באמת.',
        },
      ],
      interviewerLooksFor: [
        'הקשר הישיר בין גודל Page בדיסק, Fanout גבוה והגובה הנמוך של העץ (O(log_B N) בפועל 3–4 קריאות).',
        'הבנה מעשית של טרייד-אוף קריאה מול כתיבה, שאילתות טווח וכלל Leftmost Prefix באינדקס מורכב.',
      ],
      commonMistakes: [
        'לומר ש"B-Tree הוא עץ בינארי" (ה-B מייצג Balanced / Bayer, לא Binary — לצומת יש מאות בנים!).',
        'לשכוח ששאילתה כמו WHERE LOWER(email) = ... או LIKE "%abc" עוקפת אינדקס B-Tree רגיל וגוררת Full Scan.',
      ],
      followUp: {
        question: 'מהו Covering Index (Index-Only Scan), ומתי ה-Query Planner יתעלם בכוונה מאינדקס קיים על עמודה בוליאנית (כמו is_active)?',
        answer:
          'Covering Index מכיל בתוכו את כל העמודות שהשאילתה צריכה (במפתח או דרך INCLUDE), כך שה-DB מחזיר תשובה ישירות מהעלה בלי לגשת בכלל לעמודי הטבלה! מנגד, על עמודה בעלת Cardinality נמוך (כמו is_active = true שמתאים ל-80% מהטבלה), קפיצות אקראיות מהאינדקס לטבלה יקרות יותר מקריאה רציפה אחת (Sequential Full Table Scan), ולכן ה-Optimizer יבחר להתעלם מהאינדקס.',
      },
    },
  },

  {
    id: 'db-acid-isolation',
    level: 8,
    order: 6,
    title: 'טרנזקציות ACID ורמות בידוד: Dirty, Non-Repeatable ו-Phantom',
    subtitle: 'איך מונעים מעסקאות מקביליות להשחית נתונים — ואיזו רמת בידוד עוצרת כל אנומליה?',
    category: 'netsec',
    estimatedMinutes: 10,
    principles: ['concurrency-safety', 'worst-case-balance'],
    prompt:
      'מערכת בנקאית מריצה אלפי טרנזקציות במקביל. המראיין מבקש: (1) הסבר בקצרה כל אות ב-ACID ואיך בסיס הנתונים מממש אותה בפועל; (2) הגדר בעזרת דוגמה קונקרטית את ההבדל בין Dirty Read, Non-Repeatable Read ו-Phantom Read; (3) מפה אותן ל-4 רמות הבידוד של SQL והסבר למה לא מריצים תמיד SERIALIZABLE.',
    clarifications: [
      'אנו מתייחסים להגדרת תקן ANSI SQL ולמימושים מודרניים המבוססים על נעילות (2PL) ועל MVCC (כמו PostgreSQL ו-MySQL InnoDB).',
      'שים לב להבדל הדק אך הקריטי בין שינוי שורה קיימת (Non-Repeatable) לבין הופעת שורה חדשה בטווח (Phantom).',
    ],
    hints: [
      'זכור את תפקיד ה-WAL (Write-Ahead Log): הוא הבסיס ל-Durability (שרידות לאחר הפסקת חשמל) ול-Atomicity (שחזור או Rollback באמצעות Undo/Redo).',
      'סדר שלוש האנומליות הוא לפי חומרה: (1) Dirty Read — קריאת שינוי שטרם בוצע לו COMMIT ואולי יתבטל; (2) Non-Repeatable Read — אותה שורה השתנתה בין שתי קריאות אחרי COMMIT אחר; (3) Phantom Read — קבוצת השורות שמתאימה ל-WHERE השתנתה כי התווספה/נמחקה שורה חדשה.',
      'ככל שרמת הבידוד גבוהה יותר (עד SERIALIZABLE), מקבלים פחות אנומליות אך יותר חסימות, נעילות טווח או ביטולי טרנזקציות (Retries) — כלומר ירידה ב-Throughput תחת עומס מקבילי.',
    ],
    checkpoints: [
      {
        prompt: 'טרנזקציה T1 קוראת שורה: SELECT balance FROM accounts WHERE id = 7 ומקבלת 1,000 ₪. לפני ש-T1 מסיימת, טרנזקציה T2 מעדכנת את id = 7 ל-500 ₪ ומבצעת COMMIT. כעת T1 קוראת שוב את id = 7 ומקבלת 500 ₪. איזו אנומליה התרחשה?',
        options: [
          {
            label: 'Dirty Read',
            isCorrect: false,
            feedback:
              'לא — כאן T2 כבר ביצעה COMMIT! ב-Dirty Read, טרנזקציה T1 קוראת נתון של T2 לפני ה-COMMIT (נתון שאולי בכלל יבוטל ב-ROLLBACK).',
          },
          {
            label: 'Non-Repeatable Read (Fuzzy Read)',
            isCorrect: true,
            feedback:
              'מדויק! T1 קראה את אותה שורה ספציפית (id = 7) פעמיים וקיבלה ערכים שונים בגלל UPDATE מחויב של T2. רמת READ COMMITTED מאפשרת זאת; רמת REPEATABLE READ מונעת זאת.',
          },
          {
            label: 'Phantom Read',
            isCorrect: false,
            feedback:
              'ב-Phantom Read לא שונה ערך של שורה קיימת, אלא נוספה או נמחקה שורה חדשה שמתאימה לתנאי טווח (כמו WHERE dept = "Cyber") בין שתי הרצות של אותה שאילתה.',
          },
        ],
      },
      {
        prompt: 'מדוע נעילת שורה (Row-Level Lock) על כל השורות ש-SELECT החזיר אינה מספיקה כדי למנוע Phantom Read?',
        options: [
          {
            label: 'כי שורה חדשה שטרם הייתה קיימת בזמן הקריאה הראשונה לא הייתה שם כדי לנעול אותה — ולכן INSERT חדש יכול להיכנס לתוך הטווח',
            isCorrect: true,
            feedback:
              'תשובה חדה! אם T1 נעלה את 5 השורות הקיימות ב-WHERE salary > 20000, טרנזקציה T2 עדיין יכולה לבצע INSERT של עובד שישי עם משכורת 25,000. כדי למנוע זאת צריך Range/Gap Locks באינדקס או Snapshot/SSI.',
          },
          {
            label: 'כי Row-Level Locks עובדים רק ב-READ UNCOMMITTED',
            isCorrect: false,
            feedback:
              'נעילות שורה אינן נלקחות לקריאה ב-READ UNCOMMITTED; הן משמשות דווקא ברמות בידוד גבוהות יותר.',
          },
          {
            label: 'כי Phantom Read קורה רק בגלל קריסת שרת והפסקת חשמל',
            isCorrect: false,
            feedback:
              'קריסת שרת קשורה ל-Atomicity ו-Durability, בעוד Phantom Read הוא תופעת מקביליות (Isolation) בין שתי טרנזקציות תקינות.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'ACID מבטיח אטומיות (Undo/Rollback), עקביות אילוצים, בידוד מקבילי ועמידות (WAL). Dirty Read הוא קריאת נתון לא-מחויב (נחסם ב-READ COMMITTED); Non-Repeatable Read הוא שינוי שורה קיימת בין שתי קריאות (נחסם ב-REPEATABLE READ); ו-Phantom Read הוא הופעת שורה חדשה בשאילתת טווח (נחסם ב-SERIALIZABLE / Gap Locks).',
      naiveApproach:
        'לדקלם את ראשי התיבות של ACID בלי לדעת איך WAL ו-MVCC מממשים אותם, או להגיד "פשוט תמיד תגדירו SERIALIZABLE" בלי להבין את הפגיעה הקשה במקביליות ובביצועים.',
      visual: {
        type: 'cards',
        title: '4 רמות הבידוד של SQL והאנומליות שהן חוסמות',
        items: [
          {
            top: 'רמה 1 · הנמוכה ביותר',
            main: 'Read Uncommitted',
            bottom: 'מאפשר Dirty + Non-Repeatable + Phantom. מהיר אך מסוכן — כמעט לא בשימוש.',
            tone: 'danger',
          },
          {
            top: 'רמה 2 · ברירת מחדל ב-PostgreSQL',
            main: 'Read Committed',
            bottom: 'חוסם Dirty Read ✓ | מאפשר Non-Repeatable ו-Phantom. איזון מצוין לרוב האפליקציות.',
            tone: 'warning',
          },
          {
            top: 'רמה 3 · ברירת מחדל ב-InnoDB',
            main: 'Repeatable Read',
            bottom: 'חוסם Dirty + Non-Repeatable ✓ | ב-MVCC/Gap Locks חוסם לרוב גם Phantom (עדיין חשוף ל-Write Skew).',
            tone: 'accent',
          },
          {
            top: 'רמה 4 · החמורה ביותר',
            main: 'Serializable',
            bottom: 'חוסם הכל (כולל Phantom ו-Write Skew) ✓ | עלות גבוהה של נעילות או ביטול ו-Retry.',
            tone: 'success',
          },
        ],
        caption:
          'בבסיסי נתונים מודרניים (MVCC), קוראים לא חוסמים כותבים ולהפך בזכות צילומי מצב (Snapshots) — אך רמת בידוד גבוהה יותר עדיין עולה בזיכרון גרסאות או ב-Serialization Failures.',
      },
      steps: [
        {
          title: 'ACID מתחת למכסה המנוע',
          body: 'Atomicity (הכל או כלום): אם צעד נכשל או השרת קורס באמצע, Undo Log מגלגל לאחור שינויים חלקיים. Consistency: מעבר ממצב חוקי למצב חוקי (אילוצי UNIQUE, FK, CHECK וחוקי עסק). Isolation: בקרת מקביליות (נעילות / MVCC). Durability: לפני ש-COMMIT מחזיר OK, השינוי נכתב רציף ומובטח ל-WAL (Write-Ahead Log) בדיסק, כך שניתן לשחזר אותו אחרי קריסה.',
        },
        {
          title: 'שלוש אנומליות הקריאה — מהקשה לעדינה',
          body: '(1) Dirty Read: T1 קוראת שורה ש-T2 ערכה לפני COMMIT; אם T2 עושה ROLLBACK, T1 קיבלה החלטה על כסף שמעולם לא היה קיים. (2) Non-Repeatable Read: T1 קוראת שורה X, T2 מעדכנת את X ומבצעת COMMIT, ואז T1 קוראת שוב את X ומגלה ערך שונה בתוך אותה טרנזקציה. (3) Phantom Read: T1 מבצעת שאילתת טווח (כמו COUNT(*) WHERE status="OPEN"), T2 מכניסה שורה חדשה שמתאימה לתנאי ומבצעת COMMIT, ובקריאה השנייה של T1 מופיעה "שורת רפאים".',
        },
        {
          title: 'איך MVCC משנה את המשחק',
          body: 'במקום לנעול טבלאות שלמות לקריאה ולתקוע כותבים, מנועים כמו PostgreSQL ו-InnoDB משתמשים ב-MVCC (Multi-Version Concurrency Control): כל עדכון יוצר גרסה חדשה של השורה עם מזהה טרנזקציה. כל טרנזקציה קוראת רק גרסאות שהיו מחויבות בזמן צילום המצב (Snapshot) שלה — כך שקוראים לא חוסמים כותבים וכותבים לא חוסמים קוראים.',
        },
        {
          title: 'איך בוחרים רמת בידוד בראיון ובייצור',
          body: 'ברירת המחדל לרוב השירותים היא READ COMMITTED או REPEATABLE READ, ומשדרגים באופן ממוקד: משתמשים בנעילה מפורשת (SELECT ... FOR UPDATE) על שורת חשבון ספציפית בהעברת כספים, או ב-SERIALIZABLE רק בטרנזקציות קצרות ורגישות שמוכנות לבצע Retry אוטומטי בעת התנגשות.',
        },
      ],
      interviewerLooksFor: [
        'הבחנה חדה בין Non-Repeatable (עדכון שורה קיימת) ל-Phantom (הוספה/מחיקה של שורה חדשה בטווח).',
        'הזכרת מנגנוני מימוש אמיתיים — WAL עבור Durability ו-MVCC/נעילות עבור Isolation — והבנת הטרייד-אוף מול ביצועים.',
      ],
      commonMistakes: [
        'לבלבל בין Consistency ב-ACID (שמירה על אילוצים וחוקי עסק) לבין Consistency במשפט CAP (כל הצמתים המבוזרים רואים את אותו ערך).',
        'לחשוב ש-REPEATABLE READ מבוסס Snapshot מונע אוטומטית כל באג מקביליות — בפועל הוא עדיין פגיע ל-Write Skew.',
      ],
      followUp: {
        question: 'מהי תופעת Write Skew, ולמה אפילו REPEATABLE READ (Snapshot Isolation) לא מונע אותה?',
        answer:
          'דמיין כלל בבית חולים: "לפחות רופא אחד חייב להישאר תורן". כרגע יש 2 רופאים תורנים (דנה ויוסי). שניהם לוחצים באותה שנייה "צא מהמשמרת": שתי הטרנזקציות רואות Snapshot עם 2 תורנים, T1 מעדכנת את השורה של דנה ו-T2 מעדכנת את השורה של יוסי! אין התנגשות על אותה שורה, אז שתיהן מצליחות ב-COMMIT — ונשארים 0 רופאים! הפתרון: SERIALIZABLE (SSI) או נעילת טווח / נעילה מפורשת על כל השורות התורניות עם SELECT ... FOR UPDATE.',
      },
    },
  },

  {
    id: 'sql-vs-nosql-tradeoffs',
    level: 8,
    order: 7,
    title: 'SQL מול NoSQL: איך בוחרים בסיס נתונים בראיון?',
    subtitle: 'סכמה קשיחה, JOINs ו-ACID מול ביזור אופקי, גמישות ומשפט CAP',
    category: 'netsec',
    estimatedMinutes: 8,
    principles: ['fermi-decomposition', 'worst-case-balance'],
    prompt:
      'מראיין תכנון מערכות שואל: "אתה בונה מערכת חדשה — מתי תבחר בסיס נתונים רלציוני (SQL כמו PostgreSQL) ומתי תעדיף NoSQL (Key-Value, Document, Wide-Column או Graph)?" הצג מסגרת החלטה הנדסית ברורה, הסבר מה הקשר ל-Sharding ולמשפט CAP, ותן דוגמאות קונקרטיות למקרים שבהם כל צד מנצח.',
    clarifications: [
      'אין בסיס נתונים "טוב יותר תמיד" — במערכות אמיתיות נפוץ מאוד לשלב כמה מנועים יחד (Polyglot Persistence, למשל PostgreSQL + Redis).',
      'NoSQL אינו מוצר אחד אלא 4 משפחות עיקריות: Key-Value (Redis/DynamoDB), Document (MongoDB), Wide-Column (Cassandra) ו-Graph (Neo4j).',
    ],
    hints: [
      'שאל את עצמך 4 שאלות מפתח: (1) כמה מורכבים הקשרים בין הישויות וכמה JOINs נדרשים? (2) האם דרושות טרנזקציות ACID חוצות-טבלאות? (3) מה יחס קריאה/כתיבה והאם נדרש Sharding אופקי מאסיבי? (4) עד כמה הסכמה דינמית?',
      'ב-SQL קל להגדיל שרת אחד (Vertical Scaling) ולהוסיף Read Replicas, אבל פיצול אופקי (Sharding) שובר JOINs וטרנזקציות בין שארדים. ב-NoSQL מבנה הנתונים מותאם מראש לפי Partition Key כך שניתן להתרחב אופקית לרוחב עשרות צמתים.',
      'זכור את משפט CAP: במערכת מבוזרת נתק רשת (Partition) הוא בלתי נמנע, ולכן בעת נתק חייבים לבחור בין עקביות חזקה (CP — סרב לכתיבה/קריאה מיושנת) לבין זמינות מלאה (AP — החזר תשובה גם אם היא עלולה להיות מעט לא מעודכנת).',
    ],
    checkpoints: [
      {
        prompt: 'אתה מתכנן מערכת כרטוס להופעות ומערכת העברות כספיות שבה אסור באיסור חמור למכור את אותו מושב פעמיים, ויש דוחות מורכבים בין משתמשים, הזמנות ותשלומים. מה הבחירה המועדפת ולמה?',
        options: [
          {
            label: 'בסיס נתונים רלציוני (SQL) — בזכות טרנזקציות ACID חזקות, אילוצי ייחודיות (UNIQUE/FK) ו-JOINs טבעיים',
            isCorrect: true,
            feedback:
              'מדויק! כשיש אילוצים עסקיים קשיחים ("מושב אחד = לקוח אחד"), טרנזקציות רב-טבלאיות (חיוב + שריון מושב + קבלה) ושאילתות אנליטיות מגוונות — SQL הוא הסטנדרט הבטוח והנקי ביותר.',
          },
          {
            label: 'Wide-Column NoSQL עם Eventual Consistency כדי שהקנייה תהיה מהירה יותר',
            isCorrect: false,
            feedback:
              'Eventual Consistency במערכת כרטוס או תשלומים יגרום למכירת אותו כיסא לשני לקוחות במקביל (Double Booking) בזמן שהרפליקות מסתנכרנות!',
          },
          {
            label: 'NoSQL מסוג Document כי אי אפשר לשמור פרטי הזמנה ב-SQL',
            isCorrect: false,
            feedback:
              'טבלאות הזמנות ופריטי הזמנה הן בדיוק הדוגמה הקלאסית למידול רלציוני נקי ומנורמל ב-SQL.',
          },
        ],
      },
      {
        prompt: 'מה קובע משפט CAP עבור מערכת בסיס נתונים מבוזרת כאשר מתרחש נתק תקשורת (Network Partition) בין שני מרכזי נתונים?',
        options: [
          {
            label: 'ניתן תמיד לשמור בו-זמנית על עקביות חזקה (C), זמינות מלאה (A) ועמידות לנתק (P) אם קונים חומרה מהירה מספיק',
            isCorrect: false,
            feedback:
              'זה בדיוק מה שמשפט CAP מוכיח שהוא בלתי אפשרי! אם שני צמתים לא יכולים לדבר ביניהם בגלל נתק, צומת חייב להחליט: להמשיך לענות ולהסתכן בנתון לא עדכני (AP), או לסרב לבקשה עד שהנתק יחלוף (CP).',
          },
          {
            label: 'מכיוון שנתק רשת (P) הוא עובדת חיים במערכות מבוזרות, בזמן נתק חייבים לבחור בין עקביות חזקה (CP) לבין זמינות (AP)',
            isCorrect: true,
            feedback:
              'ניסוח מדויק של מהנדס מערכות! לכן בחירה אמיתית היא CP מול AP בעת נתק (וגם בשגרה לפי PACELC: פשרה בין Latency ל-Consistency).',
          },
          {
            label: 'משפט CAP אומר ש-SQL תמיד איטי יותר מ-NoSQL',
            isCorrect: false,
            feedback:
              'CAP עוסק במערכות מבוזרות ובפשרה בין עקביות לזמינות בעת נתק רשת — לא במהירות של שאילתה בודדת.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'בוחרים ב-SQL כשנדרשים ACID חוצה-טבלאות, קשרים מורכבים (JOINs), סכמה מובנית ושאילתות אד-הוק; בוחרים ב-NoSQL כשנדרשים קצבי כתיבה אדירים ו-Sharding אופקי פשוט לפי מפתח ידוע, זמינות גבוהה (AP), סכמה משתנה או מודל נתונים ייעודי (Cache/Graph). בפועל מרבים לשלב את שניהם.',
      naiveApproach:
        'לומר "NoSQL זה למערכות גדולות ומודרניות ו-SQL זה למערכות קטנות וישנות". בפועל PostgreSQL מנוהל היטב משרת מאות מיליוני שורות ועשרות אלפי QPS, ורוב המערכות הגדולות משלבות SQL לליבה העסקית עם NoSQL למשימות ייעודיות.',
      visual: {
        type: 'table',
        title: 'מסגרת החלטה בראיון: SQL (רלציוני) מול משפחות NoSQL',
        headers: ['ציר החלטה', 'SQL (PostgreSQL / MySQL)', 'NoSQL (Redis / Mongo / Cassandra)'],
        rows: [
          ['מודל נתונים', 'טבלאות מנורמלות, Foreign Keys ו-JOINs', 'מסמכים מוטמעים, Key-Value, עמודות או גרף'],
          ['סכמה (Schema)', 'Schema-on-Write קשיחה (מניעת זבל בנתונים)', 'Schema-on-Read גמישה (התאמה מהירה לשינויים)'],
          ['טרנזקציות ועקביות', 'ACID מלא חוצה-טבלאות כברירת מחדל', 'לרוב אטומיות ברמת מסמך/מפתח; BASE / Eventual'],
          ['קנה מידה (Scaling)', 'אנכי + Read Replicas; Sharding מורכב', 'אופקי מובנה (Sharding אוטומטי לפי Partition Key)'],
          ['גמישות שאילתות', 'גבוהה מאוד (שאילתות אד-הוק, Group By)', 'ממוטבת לדפוסי גישה שנקבעו מראש (Access Patterns)'],
          {
            cells: ['דוגמאות אידיאליות', 'בנקאות, כרטוס, ERP, הזמנות וחשבוניות', 'Sessions/Cache (Redis), לוגים/IoT (Cassandra), קטלוג דינמי'],
            highlight: true,
          },
        ],
        caption:
          'מראיינים מעריכים במיוחד כשאתה מסביר מדוע ברירת המחדל הנבונה היא לרוב SQL — ורק צוואר בקבוק מוכח או מודל גישה ייעודי מצדיק NoSQL (או שילוב Polyglot).',
      },
      steps: [
        {
          title: 'מבנה הנתונים והקשרים (Normalization מול Denormalization)',
          body: 'ב-SQL מנרמלים נתונים לטבלאות כדי למנוע כפילות ולשמור אמת אחת (Single Source of Truth), ומחברים ביניהן בזמן קריאה עם JOIN. ב-NoSQL (למשל Document DB) נוטים לדה-נורמליזציה: להטמיע נתונים שנקראים יחד באותו מסמך כדי לשלוף הכל בקריאה אחת — במחיר שכפול מידע ועדכון מורכב כשהמידע משתנה.',
        },
        {
          title: 'עקביות, ACID ו-CAP/PACELC',
          body: 'כשטעות בנתון עולה כסף או מפרה אינווריאנט (יתרת בנק, מלאי מוגבל), נדרש ACID רב-שורתי ועקביות חזקה. כשמדובר במונה צפיות, פיד חברתי או מדידות חיישנים, אפשר לוותר זמנית על עקביות מיידית (Eventual Consistency) בתמורה להשהיה מינימלית וזמינות גבוהה גם בזמן נתק רשת.',
        },
        {
          title: 'צמיחה (Scaling) וצווארי בקבוק',
          body: 'SQL מודרני מתרחב מצוין אנכית (חומרה חזקה) ועם Read Replicas כשרוב העומס הוא קריאות. הקושי מתחיל כשקצב הכתיבות עובר את יכולתו של שרת ראשי אחד ונדרש Horizontal Sharding — שם JOINs וטרנזקציות חוצות-שארדים נהיים יקרים (Two-Phase Commit). מנועי NoSQL כמו Cassandra ו-DynamoDB בנויים מראש ל-Sharding אופקי שקוף לפי Partition Key.',
        },
        {
          title: 'הגישה המנצחת: Polyglot Persistence',
          body: 'בראיון, הראה פרגמטיות: לרוב המערכות כדאי להתחיל ב-PostgreSQL (שתומך היום אפילו ב-JSONB גמיש!) ולהוסיף לצידו Redis כ-Cache/Sessions/Rate-Limiter, או מנוע חיפוש/לוגים ייעודי לפי הצורך. אל תכניס מערכת מבוזרת מורכבת לפני שיש דרישת Scale או מודל נתונים שמצדיק זאת.',
        },
      ],
      interviewerLooksFor: [
        'בחירה מנומקת לפי דפוסי גישה (Access Patterns), צורכי ACID ויחס קריאה/כתיבה — ולא לפי טרנדים.',
        'היכרות עם משפחות NoSQL השונות (לא להתייחס לכולן כמקשה אחת) ועם משפט CAP ו-Sharding.',
      ],
      commonMistakes: [
        'לטעון ש"ב-NoSQL אין סכמה בכלל" — בפועל הסכמה פשוט עוברת מקוד ה-DB אל קוד האפליקציה (Schema-on-Read), ואי-עקביות בה גורמת לבאגים שקטים.',
        'לשכוח שגם ב-SQL יש Read Replicas ואינדקסים, ושהוא מחזיק בקלות עומסים גדולים מאוד לפני שבכלל נדרש Sharding.',
      ],
      followUp: {
        question: 'בחרת ב-NoSQL מבוזר (או ביצעת Sharding ל-SQL) — מהי בעיית "Hot Partition" (או בעיית הסלבריטי) ואיך פותרים אותה?',
        answer:
          'אם בחרת Partition Key לא מאוזן (למשל user_id ברשת חברתית שבה לסלבריטי אחד יש 50 מיליון עוקבים, או date כשהיום כולו נופל על שארד אחד), שרת אחד מקבל 90% מהתעבורה וקורס בזמן ששאר השארדים ריקים! פותרים זאת בבחירת מפתח בעל Cardinality גבוה ופיזור אחיד (או הוספת Write Sharding / Salt אקראי של 0..9 למפתחות "חמים" ואיגום בקריאה, ובשילוב Cache).',
      },
    },
  },

  {
    id: 'crypto-symmetric-asymmetric-tls',
    level: 8,
    order: 8,
    title: 'הצפנה סימטרית (AES) מול א-סימטרית (RSA/ECDHE) ב-HTTPS',
    subtitle: 'למה אי אפשר להסתפק רק באחת מהן — ואיך הצפנה היברידית ו-Forward Secrecy סוגרות את המעגל?',
    category: 'netsec',
    estimatedMinutes: 9,
    principles: ['defense-in-depth', 'symmetry'],
    prompt:
      'הצפנה סימטרית (כמו AES-GCM) מהירה להדהים, והצפנה א-סימטרית (כמו RSA או ECC/ECDHE) פותרת את בעיית שיתוף המפתחות. מדוע פרוטוקול HTTPS (TLS) משלב את שתיהן יחד? הסבר את התפקיד המדויק של כל אחת בלחיצת היד, מה תפקיד תעודת ה-CA, ומהי "סודיות קדימה" (Perfect Forward Secrecy).',
    clarifications: [
      'אנו מתמקדים ב-TLS 1.3 המודרני (אשר מחייב ECDHE עבור Forward Secrecy והצפנה מאומתת AEAD כמו AES-GCM או ChaCha20-Poly1305).',
      'זכור להבחין בין סודיות (הצפנה), שלמות (Authentication Tag / MAC) ואימות זהות (חתימה דיגיטלית ותעודת CA).',
    ],
    hints: [
      'שאל שתי שאלות קיצון: (1) למה לא להשתמש רק ב-AES? כי איך הדפדפן והשרת יחליפו ביניהם את המפתח הסודי בפעם הראשונה על גבי Wi-Fi ציבורי בלי שמאזין יראה אותו?',
      '(2) למה לא להשתמש רק ב-RSA? כי פעולות מתמטיות א-סימטריות (העלאה בחזקה מודולרית על מספרים בני 2048+ ביט) איטיות פי מאות עד אלפים מ-AES, ולא מתאימות להצפנת גיגה-בייטים של וידאו ונתונים.',
      'ב-TLS: קריפטוגרפיה א-סימטרית משמשת אך ורק בתחילת החיבור — לאימות תעודת השרת (מול CA) ולהחלפת מפתח זמני (ECDHE) — ואז שני הצדדים עוברים להצפנה סימטרית מהירה לכל שאר השיחה!',
    ],
    checkpoints: [
      {
        prompt: 'מדוע אי אפשר להסתפק בהחלפת מפתחות Diffie-Hellman (ECDHE) בלבד ללא תעודה דיגיטלית חתומה בידי CA?',
        options: [
          {
            label: 'בלי אימות זהות (תעודה חתומה), תוקף באמצע (Man-in-the-Middle) יכול לבצע ECDHE נפרד מול הדפדפן ומול השרת ולקרוא הכל',
            isCorrect: true,
            feedback:
              'בדיוק! Diffie-Hellman מגן נהדר מפני מאזין פסיבי, אבל הוא לא מוכיח *עם מי* יצרת את המפתח המשותף. החתימה של ה-CA על התעודה + חתימת השרת במפתח הפרטי שלו הן שמונעות התחזות אקטיבית.',
          },
          {
            label: 'כי Diffie-Hellman אינו מסוגל ליצור מפתח באורך 256 ביט',
            isCorrect: false,
            feedback:
              'ECDHE מייצר בקלות סוד משותף שממנו גוזרים מפתחות סימטריים של 128 או 256 ביט (דרך HKDF). הבעיה בלעדי CA היא אימות הזהות, לא אורך המפתח.',
          },
          {
            label: 'כי תעודת ה-CA היא זו שמצפינה בפועל את גוף הודעות ה-HTTP',
            isCorrect: false,
            feedback:
              'התעודה מכילה את המפתח הציבורי של השרת ואת חתימת ה-CA לצורך אימות בלחיצת היד; את גוף ה-HTTP מצפינים במפתח הסימטרי הזמני (AES-GCM / ChaCha20).',
          },
        ],
      },
      {
        prompt: 'תוקף הקליט במשך שנה שלמה את כל התעבורה המוצפנת (HTTPS) לשרת, והיום הצליח לפרוץ לשרת ולגנוב את המפתח הפרטי הקבוע של התעודה. האם הוא יכול לפענח את ההקלטות מהעבר ב-TLS 1.3?',
        options: [
          {
            label: 'כן — המפתח הפרטי של השרת מפענח כל תעבורת HTTPS שעברה אליו בעבר',
            isCorrect: false,
            feedback:
              'זה היה נכון ב-TLS ישן עם RSA Key Exchange סטטי (שבו הלקוח שלח את המפתח הסודי מוצפן במפתח הציבורי של השרת), ולכן בדיוק השיטה הזו בוטלה ב-TLS 1.3!',
          },
          {
            label: 'לא — בזכות Perfect Forward Secrecy (ECDHE), לכל שיחה נוצר מפתח אקראי זמני שנמחק בסיומה ולא ניתן לשחזור מהמפתח הפרטי של התעודה',
            isCorrect: true,
            feedback:
              'מצוין! ב-TLS 1.3 המפתח הפרטי של התעודה משמש רק לחתימה על לחיצת היד (אימות), ואילו המפתח הסימטרי של השיחה נגזר מזוג מפתחות ECDHE חד-פעמיים (Ephemeral) שנמחקים מהזיכרון. לכן גם גניבת המפתח הקבוע לא חושפת הקלטות עבר!',
          },
          {
            label: 'רק אם השרת השתמש ב-AES-128 ולא ב-AES-256',
            isCorrect: false,
            feedback:
              'אורך מפתח AES לא קשור ל-Forward Secrecy — ההגנה על הקלטות עבר נובעת מכך שמפתחות ה-Session הם זמניים (Ephemeral) ואינם תלויים בסוד הקבוע של התעודה.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'HTTPS משתמש בהצפנה היברידית: קריפטוגרפיה א-סימטרית (תעודת CA + חתימה + ECDHE) משמשת רק בהתחלה לאימות זהות השרת ולהסכמה בטוחה על מפתח סימטרי זמני; משם והלאה כל המידע מוצפן ומאומת באמצעות הצפנה סימטרית מהירה (AES-GCM / ChaCha20-Poly1305) עם Forward Secrecy.',
      naiveApproach:
        'לחשוב שהדפדפן מצפין את כל דף האינטרנט במפתח הציבורי של השרת והשרת מפענח במפתח הפרטי — זה גם איטי בסדרי גודל, גם לא פותר את הכיוון ההפוך (השרת ללקוח), וגם מפר Forward Secrecy.',
      visual: {
        type: 'flow',
        title: 'הצפנה היברידית ב-TLS 1.3: השילוב של א-סימטרית וסימטרית',
        direction: 'col',
        nodes: [
          {
            title: '1. אימות זהות (PKI & חתימה א-סימטרית)',
            sub: 'השרת מציג תעודת X.509 חתומה בידי CA + חותם על הלחיצה במפתחו הפרטי ← הדפדפן מאמת שאין MitM',
            tone: 'accent',
          },
          {
            title: '2. החלפת מפתח זמני (ECDHE — א-סימטרית חד-פעמית)',
            sub: 'שני הצדדים מחליפים מפתחות ציבוריים זמניים ומחשבים עצמאית אותו סוד משותף בלי לשדר אותו ברשת',
            tone: 'warm',
          },
          {
            title: '3. גזירת מפתחות שיחה (HKDF)',
            sub: 'מהסוד המשותף נגזרים מפתחות סימטריים זמניים (Session Keys); מפתחות ה-ECDHE מושמדים ← Forward Secrecy ✓',
            tone: 'accent',
          },
          {
            title: '4. העברת מידע מהירה ומאומתת (AES-GCM / ChaCha20-Poly1305)',
            sub: 'הצפנה סימטרית עם האצת חומרה (AES-NI) + תג שלמות (AEAD) לכל הודעת HTTP',
            tone: 'success',
          },
        ],
        note: 'כלל אצבע לראיון: א-סימטרי = אימות והחלפת מפתחות (כבד, פעם אחת בחיבור); סימטרי = הצפנת כל התעבורה (מהיר פי ~1,000, בקצבי GB/s).',
        caption:
          'ההפרדה מאפשרת גם ביטחון מפני מאזינים ותוקפי MitM וגם מהירות של תקשורת לא מוצפנת כמעט בזכות האצת חומרה.',
      },
      steps: [
        {
          title: 'הצפנה סימטרית: מהירה אבל תקועה בבעיית הפצת המפתח',
          body: 'באלגוריתם סימטרי (כמו AES-256) אותו מפתח סודי משמש להצפנה ולפענוח. מעבדים מודרניים כוללים הוראות חומרה ייעודיות (AES-NI) שמצפינות גיגה-בייטים בשנייה. הבעיה: איך דפדפן שלא פגש מעולם את שרת הבנק יסכים איתו על מפתח סודי על גבי אינטרנט חשוף?',
        },
        {
          title: 'הצפנה א-סימטרית: פותרת שיתוף ואימות, אך כבדה חישובית',
          body: 'בקריפטוגרפיה של מפתח ציבורי (RSA או עקומים אליפטיים ECC) יש זוג מפתחות מתמטי: ציבורי (גלוי לכל) ופרטי (סודי). אפשר לחתום במפתח פרטי ולאמת בציבורי, ובעזרת ECDHE שני זרים יוצרים סוד משותף בערוץ פתוח. החיסרון: האריתמטיקה המודולרית כבדה פי מאות עד אלפים מהצפנה סימטרית.',
        },
        {
          title: 'איך TLS משלב את שתי העולמות ומונע MitM',
          body: 'בתחילת החיבור השרת מציג תעודה חתומה על ידי Certificate Authority (CA) שמפתחות השורש שלה מובנים במערכת ההפעלה/דפדפן, וחותם על לחיצת היד במפתחו הפרטי. במקביל מתבצע ECDHE שמייצר סוד משותף זמני. מרגע שהמפתח הסימטרי נגזר (תוך 1 RTT ב-TLS 1.3), כל בקשות ה-HTTP ותגובות השרת עוברות ב-AES-GCM או ChaCha20-Poly1305.',
        },
        {
          title: 'Perfect Forward Secrecy (PFS)',
          body: 'בעבר שיטת RSA Key Exchange שלחה מפתח סודי מוצפן במפתח הציבורי של התעודה — כך שפריצה עתידית לשרת חשפה את כל השיחות שהוקלטו שנים אחורה. ב-TLS 1.3 משתמשים רק ב-ECDHE (מפתחות זמניים לכל חיבור שנמחקים מיד), ולכן גם דליפת המפתח הפרטי הקבוע לא מאפשרת לפענח תעבורת עבר.',
        },
      ],
      interviewerLooksFor: [
        'זיהוי מדויק של חולשת כל צד (הפצת מפתח בסימטרי, ביצועים בא-סימטרי) והסבר צלול של המנגנון ההיברידי.',
        'הבנת תפקיד ה-CA במניעת MitM והסבר חד של Perfect Forward Secrecy (ECDHE מול RSA סטטי).',
      ],
      commonMistakes: [
        'לומר ש"ב-HTTPS השרת מצפין במפתח הפרטי והדפדפן מפענח בציבורי" — פעולה כזו היא חתימה דיגיטלית (אימות), לא הצפנה סודית, כי המפתח הציבורי גלוי לכל העולם!',
        'לשכוח את הצורך באימות (CA) ולחשוב ש-Diffie-Hellman לבדו חסין למתקפת אדם בתווך.',
      ],
      followUp: {
        question: 'מדוע היום בוחרים במצב הצפנה מאומת (AEAD כמו AES-GCM) ולא ב-AES-CBC רגיל ללא תג שלמות (MAC)?',
        answer:
          'הצפנה לבדה מבטיחה סודיות אך לא שלמות — תוקף יכול לשנות ביטים בציפרטקסט (Malleability) ולנצל הודעות שגיאת ריפוד כדי לפענח את המידע בית-אחר-בית (מתקפת Padding Oracle!). אלגוריתמי AEAD (Authenticated Encryption with Associated Data) כמו AES-GCM ו-ChaCha20-Poly1305 מצרפים תג אימות קריפטוגרפי שגורם לדחייה מיידית של כל חבילה ששונתה אפילו בביט אחד.',
      },
    },
  },

  {
    id: 'password-hash-salt',
    level: 8,
    order: 9,
    title: 'אחסון סיסמאות נכון: Hash איטי + Salt ייחודי',
    subtitle: 'למה לעולם לא מצפינים סיסמה, למה SHA-256 הוא טעות קשה, ואיך Argon2/bcrypt בולמים פריצת DB',
    category: 'netsec',
    estimatedMinutes: 8,
    principles: ['defense-in-depth', 'information-encoding'],
    prompt:
      'חברה מאחסנת סיסמאות משתמשים ב-DB. מפתח א׳ מציע: "נצפין אותן ב-AES-256!" מפתח ב׳ מציע: "נשמור SHA-256(password)!" — שתי ההצעות יגרמו למראיין אבטחת מידע להרים גבה. הסבר מה הבעיה בכל אחת מהן, ותאר את התהליך הנכון מקצה לקצה לרישום ולאימות סיסמה.',
    clarifications: [
      'הנחת העבודה באבטחת מידע (Assume Breach): יום אחד עותק של טבלת המשתמשים עלול לדלוף — הארכיטקטורה חייבת להגן על הסיסמאות גם אחרי הדליפה.',
      'השרת לעולם אינו צריך "להיזכר" בסיסמה המקורית של המשתמש (גם בשחזור סיסמה מאפסים אותה, לא שולחים את הישנה).',
    ],
    hints: [
      'הצפנה (AES) היא פעולה דו-כיוונית (הפיכה) — אם השרת יכול לפענח סיסמה, אז מפתח הפענוח קיים במערכת, ופריצה לשרת חושפת את הסיסמה המקורית של כל משתמש (שממוחזרת לעיתים בבנק ובמייל!).',
      'SHA-256 הוא Hash חד-כיווני, אבל הוא תוכנן להיות מהיר במיוחד! כרטיס GPU בודד מחשב מיליארדי SHA-256 בשנייה — ובלי Salt ייחודי, טבלאות קשת (Rainbow Tables) ושני משתמשים עם אותה סיסמה נחשפים מיידית.',
      'הפתרון המלא: פונקציית גזירת מפתח איטית ועמידה ל-GPU (כמו Argon2id או bcrypt) + Salt אקראי ייחודי לכל משתמש (שנשמר לצד ה-Hash) + השוואה בזמן קבוע (Constant-Time).',
    ],
    checkpoints: [
      {
        prompt: 'מדוע חשוב ליצור Salt אקראי וייחודי לכל משתמש (ולשמור אותו גלוי לצד ה-Hash), ולא להשתמש ב-Salt קבוע אחד לכל הטבלה?',
        options: [
          {
            label: 'Salt ייחודי מונע שימוש בטבלאות קשת (Rainbow Tables) ומבטיח ששני משתמשים שבחרו אותה סיסמה יקבלו Hashes שונים לגמרי — כך שתוקף חייב לתקוף כל משתמש בנפרד',
            isCorrect: true,
            feedback:
              'בדיוק! עם Salt קבוע, תוקף בודק כל ניחוש (למשל "123456") פעם אחת ומפצח בבת אחת את כל המשתמשים שבחרו בו. עם Salt ייחודי של 16+ בתים, כל משתמש דורש חישוב מלא ונפרד של כל המילון.',
          },
          {
            label: 'כי אי אפשר לשחזר את הסיסמה המקורית בלי Salt ייחודי',
            isCorrect: false,
            feedback:
              'אנחנו בכלל לא רוצים לשחזר את הסיסמה המקורית! Hashing הוא חד-כיווני; בהתחברות פשוט מחשבים מחדש Hash(קלט + Salt שמור) ומשווים לתוצאה השמורה.',
          },
          {
            label: 'כי Salt ייחודי הופך את SHA-256 לבלתי אפשרי לחישוב על כרטיסי GPU',
            isCorrect: false,
            feedback:
              'Salt לא מאט את הפונקציה עצמה — הוא רק מונע חישוב מוקדם ושיתוף עבודה בין משתמשים. כדי להאט GPU חייבים פונקציה איטית/תובענית זיכרון כמו Argon2id או bcrypt!',
          },
        ],
      },
      {
        prompt: 'למה Argon2id (ובעבר bcrypt / scrypt) עדיפים בהרבה על SHA-256 או MD5 עבור סיסמאות?',
        options: [
          {
            label: 'כי ל-SHA-256 יש המון התנגשויות ולכן קל למצוא שתי סיסמאות עם אותו Hash',
            isCorrect: false,
            feedback:
              'SHA-256 חסין לחלוטין להתנגשויות מעשיות ומשמש בהצלחה בחתימות דיגיטליות וב-TLS. הבעיה שלו בסיסמאות היא בדיוק ההפך: הוא מהיר מדי!',
          },
          {
            label: 'כי הם איטיים בכוונה (בעלי פרמטר קושי מתכוונן) ו-Argon2id אף דורש זיכרון רב (Memory-Hard), מה שמסכל הרצה מקבילית המונית על GPUs ו-ASICs',
            isCorrect: true,
            feedback:
              'מדויק! השהיה מכוונת של ~150ms בלתי מורגשת למשתמש שמתחבר פעם ביום, אבל הופכת ניחוש של מיליארד סיסמאות על מסד נתונים שדלף משעות לשנים.',
          },
          {
            label: 'כי Argon2id מצפין את הסיסמה ב-AES ומסתיר אותה מה-DBA',
            isCorrect: false,
            feedback:
              'Argon2id אינו הצפנה הפיכה — הוא Password Hashing / Key Derivation Function חד-כיווני.',
          },
        ],
      },
    ],
    solution: {
      answer:
        'לעולם לא מצפינים סיסמאות (כי הצפנה הפיכה וחושפת סיסמאות בפריצה) ולא משתמשים ב-Hash מהיר כמו SHA-256 (פגיע ל-GPU Brute Force). במקום זאת מייצרים Salt קריפטוגרפי ייחודי לכל משתמש, מריצים Hash איטי ותובעני-זיכרון (Argon2id או bcrypt), שומרים את הפרמטרים+Salt+Hash, ומאמתים בהשוואת זמן-קבוע.',
      naiveApproach:
        'להשתמש ב-AES ("כדי שיהיה מאובטח") או ב-MD5/SHA-256 ("כי זה Hash"), או לשכוח להוסיף Rate Limiting על נקודת ההתחברות ולחשוף את השרת למתקפת Brute Force מקוונת.',
      visual: {
        type: 'flow',
        title: 'זרימת רישום ואימות סיסמה מאובטחת (Argon2id / bcrypt)',
        direction: 'col',
        nodes: [
          {
            title: '1. יצירת Salt אקראי ייחודי (CSPRNG, 16+ בתים)',
            sub: 'מיוצר מחדש לכל משתמש ולכל שינוי סיסמה — מביס Rainbow Tables ומפריד סיסמאות זהות',
            tone: 'accent',
          },
          {
            title: '2. הרצת Password KDF איטי ו-Memory-Hard (Argon2id)',
            sub: 'קלט: password + salt + פרמטרי קושי (זמן + RAM) ← חישוב מכוון של ~100–250ms',
            tone: 'warm',
          },
          {
            title: '3. שמירה מובנית ב-DB (ללא הסיסמה המקורית!)',
            sub: 'מחרוזת יחידה: $argon2id$v=19$m=65536,t=3,p=1$<salt>$<hash> (ה-Salt אינו סודי)',
            tone: 'soft',
          },
          {
            title: '4. אימות בהתחברות (Login) בזמן קבוע',
            sub: 'שולפים Salt ופרמטרים ← מחשבים מחדש על הקלט ← משווים עם timingSafeEqual + אוכפים Rate Limiting',
            tone: 'success',
          },
        ],
        note: 'אם שרת ההתחברות מאפשר אינסוף ניסיונות בשנייה או משווה מחרוזות רגיל (==), תוקף יכול לבצע Online Brute Force או Timing Attack — הגנה בשכבות דורשת גם Rate Limit ו-Constant-Time Compare.',
        caption:
          'גם אם מסד הנתונים כולו דולף לידי תוקף עם חוות GPU, הפיצוח הופך יקר ואיטי בסדרי גודל.',
      },
      steps: [
        {
          title: 'למה לא הצפנה (Encryption) ולא Plaintext?',
          body: 'סיסמה ב-Plaintext היא אסון מיידי בדליפה או מול עובד פנימי. גם הצפנה סימטרית (AES) שגויה מהיסוד: היא הפיכה, ולכן מפתח הפענוח חייב להיות נגיש לשרת. תוקף שמשיג גישה לשרת ול-DB משחזר את הסיסמאות הגלויות של כל המשתמשים — ופורץ איתן לחשבונות אחרים שלהם (Credential Stuffing). השרת רק צריך לבדוק התאמה, לא לדעת את הסיסמה.',
        },
        {
          title: 'למה Hash מהיר (MD5 / SHA-256) נופל מול GPU',
          body: 'פונקציות כמו SHA-256 נועדו לוודא שלמות קבצים ענקיים במהירות שיא — כרטיסי מסך מודרניים מחשבים עשרות מיליארדי גיבובים בשנייה. מכיוון שבני אדם בוחרים סיסמאות חלשות וצפויות, תוקף שמחזיק ב-DB יפצח חלק עצום מהחשבונות תוך דקות עם רשימות סיסמאות נפוצות וחוקי מוטציה.',
        },
        {
          title: 'Salt ייחודי + פונקציה איטית ותובענית-זיכרון',
          body: 'לכל משתמש מגרילים Salt ייחודי (מ-CSPRNG) ומצרפים אותו לפני הגיבוב; כך אין טבלאות קשת מוכנות מראש ושני משתמשים עם אותה סיסמה מקבלים פלטים שונים. בנוסף, בוחרים Argon2id (ההמלצה המובילה של OWASP) או bcrypt/scrypt: הפרמטרים מכוונים כך שחישוב בודד ייקח ~150ms וידרוש עשרות MB של RAM (ב-Argon2id), מה שמסרס האצה מקבילית ב-GPU/ASIC. פורמט השמירה כולל בתוכו את האלגוריתם, הפרמטרים וה-Salt כדי לאפשר שדרוג עתידי חלק.',
        },
        {
          title: 'סגירת קצוות: השוואה בזמן קבוע ו-Rate Limiting',
          body: 'בהתחברות מחשבים את ה-Hash על הסיסמה שהוזנה עם ה-Salt השמור, ומשווים ל-Hash שב-DB בפונקציית Constant-Time (כמו crypto.timingSafeEqual) שלא נעצרת בבית הראשון השונה (מניעת Timing Side-Channel). מעל זה מוסיפים Rate Limiting / Lockout, בדיקה מול רשימות סיסמאות שדלפו, ו-MFA.',
        },
      ],
      interviewerLooksFor: [
        'הבחנה חדה בין Encoding, Encryption (הפיך) ו-Hashing (חד-כיווני), והבנה *מדוע* מהירות של SHA-256 היא חיסרון כאן.',
        'הסבר מדויק של תפקיד ה-Salt הייחודי (לא להסתרתו — הוא שמור ב-DB — אלא לביטול Rainbow Tables ופיצוח מקבילי של משתמשים זהים).',
      ],
      commonMistakes: [
        'לחשוב שצריך "להחביא את ה-Salt" כדי שיעבוד — Salt הוא ערך ייחודי שאינו סודי; סוד חיצוני קבוע נקרא Pepper.',
        'להציע להריץ "SHA-256 פעמיים" או MD5+Salt — זה עדיין מהיר בסדרי גודל על GPU לעומת Argon2id/bcrypt.',
      ],
      followUp: {
        question: 'מהו Pepper, במה הוא שונה מ-Salt, ואיזה תרחיש תקיפה נוסף הוא מכסה?',
        answer:
          'Pepper הוא סוד קריפטוגרפי נוסף ברמת האפליקציה (למשל מפתח HMAC) שלא נשמר בטבלת המשתמשים ב-DB, אלא בסביבת ריצה נפרדת (KMS / HSM / Secret Manager). אם דלף *רק* קובץ גיבוי או Dump של ה-DB (למשל דרך SQL Injection) בלי גישה לשרת האפליקציה, התוקף לא יוכל אפילו להתחיל Brute Force אופליין כי חסר לו ה-Pepper!',
      },
    },
  },

  {
    id: 'web-sec-sqli-xss-csrf',
    level: 8,
    order: 10,
    title: 'שלוש חולשות ה-Web הקלאסיות: SQLi, XSS ו-CSRF',
    subtitle: 'איך כל מתקפה עובדת בפועל, מה ההבדל המהותי ביניהן, ואיך סוגרים כל אחת מהשורש',
    category: 'netsec',
    estimatedMinutes: 10,
    principles: ['defense-in-depth', 'information-encoding'],
    prompt:
      'מראיין בראיון תוכנה או סייבר מבקש ממך לעבור על "השילוש הקדוש" של אבטחת Web: SQL Injection, Cross-Site Scripting (XSS) ו-Cross-Site Request Forgery (CSRF). לכל אחת מהשלוש: (1) הדגם בקצרה איך התוקף מנצל אותה; (2) הסבר מי בעצם "מרומה" (השרת, הדפדפן או האמון ביניהם); (3) מהו הפתרון השורשי — לא טלאי — שסוגר אותה לחלוטין.',
    clarifications: [
      'הפרדה חדה בין XSS ל-CSRF היא אחת הנקודות שמראיינים בודקים הכי הרבה: מי מריץ קוד ובאיזה Origin?',
      'התמקד בהגנות שורשיות (Structural Defenses) כמו Prepared Statements, Output Encoding ו-Anti-CSRF/SameSite — לצד שכבות משלימות (Defense in Depth).',
    ],
    hints: [
      'ל-SQLi ול-XSS יש שורש זהה: ערבוב בין קוד לבין קלט משתמש לא מהימן! ב-SQLi הקלט מתערבב עם פקודת SQL בשרת; ב-XSS הקלט מתערבב עם HTML/JavaScript ורץ בדפדפן של הקורבן.',
      'ב-CSRF התוקף *לא* מזריק JavaScript לאתר המותקף ולא קורא את התגובה — הוא מנצל את העובדה שהדפדפן מצרף אוטומטית עוגיות (Cookies) לבקשה מזויפת שנשלחת מדף זדוני (evil.com ← bank.com).',
      'לכל חולשה יש תרופת-שורש אחת שאסור לפספס: ל-SQLi ← Prepared Statements (Parameterized Queries); ל-XSS ← Context-Aware Output Encoding + CSP + HttpOnly; ל-CSRF ← Anti-CSRF Token + SameSite Cookie + בדיקת Origin.',
    ],
    checkpoints: [
      {
        prompt: 'מפתח כתב פונקציה שמסננת את המילים SELECT, DROP וגרש בודד (\') מקלט המשתמש לפני שרשור מחרוזת ל-SQL. מדוע הגישה הזו פסולה לעומת Prepared Statements?',
        options: [
          {
            label: 'רשימות שחורות (Blacklists) כמעט תמיד ניתנות לעקיפה (קידודים, הערות, אותיות קטנות/גדולות, שאילתות מספריות ללא גרש), בעוד Prepared Statements מפרידים בפרוטוקול בין מבנה הפקודה לבין הנתונים',
            isCorrect: true,
            feedback:
              'בדיוק! ב-Prepared Statement בסיס הנתונים מקמפל את עץ השאילתה (AST) לפני שערכי הקלט נקשרים כפרמטרים — כך שגם אם הקלט מכיל "\' OR 1=1 --", ה-DB מתייחס אליו אך ורק כמחרוזת נתונים טהורה ולא כקוד SQL לעולם.',
          },
          {
            label: 'כי Prepared Statements מצפינים את הקלט ב-AES לפני שהוא מגיע לבסיס הנתונים',
            isCorrect: false,
            feedback:
              'Prepared Statements לא מצפינים את הקלט — הם מפרידים בין ערוץ הקוד (SQL template) לבין ערוץ הנתונים (bound parameters).',
          },
          {
            label: 'כי סינון מילים מאט מדי את שרת ה-Web',
            isCorrect: false,
            feedback:
              'הבעיה אינה ביצועים (ואגב Prepared Statements אפילו מאפשרים ל-DB למחזר Execution Plan!), אלא שסינון מחרוזות הוא הגנה שברירית שמפספסת מקרי קצה וגם שוברת קלט לגיטימי (כמו שם המשפחה O\'Connor).',
          },
        ],
      },
      {
        prompt: 'איזה משפט מתאר בצורה המדויקת ביותר את ההבדל בין XSS ל-CSRF?',
        options: [
          {
            label: 'XSS תוקף רק את מסד הנתונים בשרת, ו-CSRF תוקף רק את הדפדפן',
            isCorrect: false,
            feedback:
              'ההפך בחלק הראשון: גם XSS וגם CSRF מתרחשים סביב הדפדפן והמשתמש, בעוד SQLi תוקף את ה-DB בשרת.',
          },
          {
            label: 'ב-XSS התוקף מריץ JavaScript זדוני בתוך ה-Origin של האתר המהימן (גונב מידע ופועל בשם המשתמש); ב-CSRF התוקף גורם לדפדפן לשלוח בקשה מאומתת מאתר זר בלי להריץ קוד באתר המהימן',
            isCorrect: true,
            feedback:
              'הגדרה מושלמת! ב-XSS נשבר האמון של *המשתמש באתר* (האתר שולח לקורבן קוד זדוני); ב-CSRF נשבר האמון של *האתר בדפדפן המשתמש* (השרת חושב שבקשה עם עוגייה תקפה היא בהכרח רצון המשתמש).',
          },
          {
            label: 'הגדרת HttpOnly על העוגייה פותרת לחלוטין גם XSS וגם CSRF',
            isCorrect: false,
            feedback:
              'זהירות ממלכודת נפוצה! HttpOnly מונע גניבת העוגייה עצמה ב-XSS (אך קוד XSS עדיין יכול לבצע פעולות בשם המשתמש דרך fetch!), והוא בכלל לא מונע CSRF כי ב-CSRF הדפדפן שולח את ה-HttpOnly Cookie אוטומטית!',
          },
        ],
      },
    ],
    solution: {
      answer:
        'SQLi = הזרקת קוד ל-DB (נסגר ב-Prepared Statements); XSS = הזרקת JS לדפדפן הקורבן (נסגר ב-Context-Aware Output Encoding, סניטציה ו-CSP); CSRF = זיוף בקשה מאתר זר שמנצלת שליחת Cookies אוטומטית (נסגר ב-Anti-CSRF Token + SameSite=Lax/Strict).',
      naiveApproach:
        'לנסות לחסום SQLi ו-XSS על ידי Regex/החלפת תווים ידנית בקלט, או לחשוב ש-HTTPS ו-HttpOnly מגנים מפני שלוש החולשות (למעשה שלושתן עובדות נהדר גם מעל HTTPS!).',
      visual: {
        type: 'cards',
        title: 'שלוש חולשות ה-Web: מנגנון התקיפה מול ההגנה השורשית',
        items: [
          {
            top: 'SQL Injection · שרת / DB',
            main: 'ערבוב קלט בפקודת SQL',
            bottom: 'דוגמה: \' OR 1=1 -- | סגירה: Parameterized Queries (Prepared Statements) + הרשאות DB מינימליות.',
            tone: 'danger',
          },
          {
            top: 'XSS · דפדפן הקורבן (Stored / Reflected / DOM)',
            main: 'הזרקת JavaScript ל-Origin מהימן',
            bottom: 'דוגמה: <img src=x onerror=...> | סגירה: Context-Aware Encoding / textContent + CSP + HttpOnly.',
            tone: 'warning',
          },
          {
            top: 'CSRF · ניצול עוגיות אוטומטיות',
            main: 'זיוף פעולה מאתר זר (evil.com)',
            bottom: 'דוגמה: טופס POST נסתר ל-bank.com | סגירה: Anti-CSRF Token + SameSite=Lax/Strict + בדיקת Origin.',
            tone: 'accent',
          },
        ],
        caption:
          'שים לב לקשר המפתיע: HTTPS מצפין את הדרך ברשת, אך אינו עוצר אף אחת משלוש החולשות האלו — הן פועלות בשכבת האפליקציה.',
      },
      steps: [
        {
          title: '1. SQL Injection (SQLi) — הפרדת קוד מנתונים בשרת',
          body: 'מתרחשת כשמשרשרים קלט משתמש ישירות למחרוזת SQL (כמו "... WHERE user = \'" + input + "\'"). קלט כמו admin\'-- או UNION SELECT שובר את התחביר ומאפשר עקיפת אימות, שאיבת טבלאות או מחיקת מידע. ההגנה השורשית: Prepared Statements / Parameterized Queries (או ORM בטוח), שבהם תבנית ה-SQL מקומפלת בנפרד מהפרמטרים — ולצידה עקרון Least Privilege למשתמש ה-DB.',
        },
        {
          title: '2. Cross-Site Scripting (XSS) — קידוד פלט והגנה בשכבות',
          body: 'מתרחשת כשהאתר משלב קלט לא מקודד לתוך HTML/JS שמוצג לקורבן (Stored ב-DB כמו תגובה בפורום, Reflected בפרמטר URL, או DOM-based ב-innerHTML). הקוד רץ בהרשאות מלאות של ה-Origin: קורא localStorage, שואב מידע מהדף ומבצע פעולות בשם המשתמש. ההגנה: קידוד פלט תלוי-הקשר (HTML/Attribute/JS/URL Encoding — או Auto-Escaping בפריימוורקים מודרניים + textContent במקום innerHTML), ספריית סניטציה מוכחת (DOMPurify) אם חייבים HTML עשיר, ו-Content-Security-Policy (CSP) + HttpOnly כשכבת הגנה שנייה.',
        },
        {
          title: '3. Cross-Site Request Forgery (CSRF) — שבירת הסמכות האוטומטית',
          body: 'הקורבן מחובר ל-bank.com (עוגיית סשן בדפדפן) וגולש במקביל ל-evil.com. האתר הזדוני שולח טופס נסתר POST ל-bank.com/transfer; הדפדפן מצרף את העוגייה אוטומטית והבנק מבצע את ההעברה! התוקף אינו רואה את התשובה (בזכות Same-Origin Policy), אבל הפעולה כבר בוצעה. ההגנה: Anti-CSRF Synchronizer Token אקראי שהשרת מצפה לו בגוף/כותרת מותאמת (אתר זר לא יכול לקרוא אותו), דגל SameSite=Lax או Strict על עוגיית הסשן, בדיקת כותרת Origin/Referer, ואיסור לבצע שינויי מצב בבקשות GET.',
        },
      ],
      interviewerLooksFor: [
        'זיהוי העיקרון המשותף ל-SQLi ו-XSS (ערבוב קוד ונתונים) מול אופיו השונה של CSRF (שימוש לרעה באמון אוטומטי של Cookies).',
        'שליפה מיידית של ההגנה השורשית הנכונה לכל חולשה — בלי ליפול למיתוסים כמו "HTTPS מונע SQLi" או "HttpOnly מונע CSRF".',
      ],
      commonMistakes: [
        'להציע "ננקה גרשים או תגיות <script> עם Regex" — תוקפים עוקפים זאת בקלות דרך אירועי HTML (<img onerror=...>), קידודי Unicode או הקשרי JS/URL.',
        'לבלבל בין CSRF ל-XSS או לשכוח לציין את 3 סוגי ה-XSS (Stored, Reflected, DOM-based).',
      ],
      followUp: {
        question: 'מדוע חולשת XSS באתר מביסה לחלוטין גם את כל ההגנות נגד CSRF (כולל Anti-CSRF Token ו-SameSite=Strict)?',
        answer:
          'כי כל ההגנות נגד CSRF מסתמכות על כך שהתוקף פועל מ-Origin זר (evil.com) ולכן ה-Same-Origin Policy חוסם אותו מלקרוא את ה-Anti-CSRF Token ושולח בקשה חוצת-אתר. כשיש XSS, הקוד של התוקף רץ *בתוך* bank.com עצמו! הוא קורא בקלות את ה-CSRF Token מה-DOM ושולח בקשות Same-Site חוקיות לחלוטין — ולכן חסימת XSS היא תנאי הכרחי לאבטחת כלל האפליקציה.',
      },
    },
  },
];
