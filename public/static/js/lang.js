// Arabic / English switch for the Folio interface.
// The pages are written in English, so this file translates the text it finds
// in the DOM (and any new text the scripts render) with the dictionary below,
// and flips the page to right-to-left. Switching back restores the originals.

const AR = {
  // top bar
  'Install app': 'تثبيت التطبيق',
  'Switch light or dark mode': 'تبديل الوضع الفاتح أو الغامق',
  'Switch language': 'تبديل اللغة',
  'Search the library': 'ابحث في المكتبة',
  'Search books': 'البحث عن كتب',
  'Main': 'الرئيسية',
  'Folio home': 'الصفحة الرئيسية',
  'Log out': 'تسجيل الخروج',
  'Discover': 'اكتشف',
  'My shelf': 'رفّي',
  'Desk': 'المكتب',
  'Member': 'عضو',
  'Librarian': 'أمين مكتبة',
  'librarian': 'أمين مكتبة',
  'member': 'عضو',

  // login
  'Welcome': 'مرحبًا',
  'back.': 'بعودتك.',
  'Sign in to borrow, reserve and renew books.': 'سجّل الدخول للاستعارة والحجز والتجديد.',
  'Create a member account in a few seconds.': 'أنشئ حساب عضو في ثوانٍ.',
  'Start your': 'ابدأ',
  'shelf.': 'رفّك.',
  'Sign in': 'تسجيل الدخول',
  'Email': 'البريد الإلكتروني',
  'Password': 'كلمة المرور',
  'Full name': 'الاسم الكامل',
  'Phone (optional)': 'الهاتف (اختياري)',
  'New here?': 'جديد هنا؟',
  'Already a member?': 'عندك حساب بالفعل؟',
  'Create account': 'إنشاء حساب',
  'Create a member account': 'إنشاء حساب عضو',
  'Try a demo account': 'جرّب حساب تجريبي',

  // hall
  'Everything': 'كل شيء',
  'Featured': 'مميز',
  'Most available': 'الأكثر إتاحة',
  'Available now': 'متاح الآن',
  'Ready to borrow': 'جاهز للاستعارة',
  'On the shelf right now': 'على الرف الآن',
  'On your shelf': 'على رفّك',
  'Title, author or ISBN': 'العنوان أو المؤلف أو ISBN',
  'Surprise me': 'فاجئني',
  'Sort books': 'ترتيب الكتب',
  'Pick of the day': 'اختيار اليوم',
  'today': 'اليوم',
  'Read the book that': 'اقرأ الكتاب الذي',
  'changes': 'يغيّر',
  'how you work.': 'طريقة عملك.',
  'A small library with a big productivity shelf. Find a book, request it in one click and collect it at the desk.':
    'مكتبة صغيرة برف كبير للإنتاجية. اختار كتاب، اطلبه بضغطة، واستلمه من المكتب.',

  // my shelf
  'Your reading life': 'حياتك القرائية',
  'Reading': 'قراءة',
  'now': 'الآن',
  'Waiting for': 'في انتظار',
  'approval': 'الموافقة',
  'In the': 'في',
  'queue': 'الطابور',
  'Not waiting for anything': 'لست في انتظار أي شيء',
  'Waiting for the librarian': 'في انتظار أمين المكتبة',
  'days late': 'يوم تأخير',
  'Your finished books will show up here.': 'كتبك المنتهية هتظهر هنا.',
  'Reservations': 'الحجوزات',

  // desk (librarian)
  'Overview': 'نظرة عامة',
  'Requests': 'الطلبات',
  'On loan': 'المستعارة',
  'Waitlists': 'قوائم الانتظار',
  'Catalogue': 'الفهرس',
  'Sections': 'الأقسام',
  'Members': 'الأعضاء',
  'Titles in the catalogue': 'عنوانًا في الفهرس',
  'Copies on the shelves': 'نسخة على الرفوف',
  'Borrowed right now': 'مستعارة الآن',
  'Requests to approve': 'طلبات للموافقة',
  'Overdue books': 'كتب متأخرة',
  'People on waitlists': 'في قوائم الانتظار',
  'Copies owned in total': 'إجمالي النسخ المملوكة',
  'Shelves by section': 'الرفوف حسب القسم',
  'Needs': 'يحتاج',
  'attention': 'انتباه',
  'On shelf': 'على الرف',
  'Out': 'خارج',
  'Download the records': 'تحميل السجلات',
  'CSV or Excel, per table': 'CSV أو Excel لكل جدول',
  'Borrowings': 'الاستعارات',
  'Approve': 'موافقة',
  'Reject': 'رفض',
  'Record return': 'تسجيل إرجاع',
  'Due': 'الاستحقاق',
  'Requested': 'تاريخ الطلب',
  'Book': 'الكتاب',
  'Books': 'الكتب',
  'Title': 'العنوان',
  'Author': 'المؤلف',
  'Section': 'القسم',
  'Copies': 'النسخ',
  'Total copies': 'إجمالي النسخ',
  'Description': 'الوصف',
  'Cover image link': 'رابط صورة الغلاف',
  'Use cover from ISBN': 'استخدم الغلاف من ISBN',
  'A short blurb shown on the book page': 'وصف قصير يظهر في صفحة الكتاب',
  'Add a book': 'إضافة كتاب',
  'Save book': 'حفظ الكتاب',
  'Cancel': 'إلغاء',
  'Close': 'إغلاق',
  'Delete': 'حذف',
  'Edit': 'تعديل',
  'View': 'عرض',
  'Rename': 'إعادة تسمية',
  'All sections': 'كل الأقسام',
  'Add section': 'إضافة قسم',
  'New section name': 'اسم القسم الجديد',
  'at the desk': 'على المكتب',
  'Lend a book': 'إعارة كتاب',
  'Record borrow': 'تسجيل استعارة',
  'Joined': 'تاريخ الانضمام',
  'Phone': 'الهاتف',
  'Active': 'نشط',
  'Nobody is waiting for a book.': 'لا أحد في انتظار كتاب.',
  'No waitlists': 'لا توجد قوائم انتظار',
  'Download': 'تحميل',
  'Choose the format of the file': 'اختر صيغة الملف',
  'Request to borrow': 'طلب استعارة',
  'Book details': 'تفاصيل الكتاب',
  'Scroll left': 'تمرير لليسار',
  'Scroll right': 'تمرير لليمين',

  // statuses
  'Pending': 'معلق',
  'Borrowed': 'مستعار',
  'Returned': 'مُرجع',
  'Rejected': 'مرفوض',
  'Waiting': 'في الانتظار',
  'Fulfilled': 'تم',
  'Cancelled': 'ملغي',
  'Overdue': 'متأخر',
  'Waiting': 'في الانتظار',
  'Available': 'متاح',

  // sections (the seed category names)
  'Computer Science': 'علوم الحاسب',
  'Engineering': 'الهندسة',
  'Science': 'العلوم',
  'Fiction': 'الروايات',
  'History': 'التاريخ',
  'Self Development': 'تطوير الذات',
};

let FOLIO_LANG = 'en';
const ORIGINALS = new WeakMap();
const AR_VALUES = new Set(Object.values(AR));

function normalize(s) {
  return s.replace(/\u2013|\u2014/g, '-').replace(/\u2026/g, '...').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

// sentences the scripts build with numbers in them
const PATTERNS = [
  { re: /^books (\d+)$/, ar: (m) => m[1] + ' ???' },
  { re: /^members (\d+)$/, ar: (m) => m[1] + ' ?????' },
  {
    re: /^(Good morning|Good afternoon|Good evening), (.+) - (\d+) books · (\d+) copies on the shelves$/,
    ar: (m) => {
      const hi = m[1] === 'Good morning' ? 'صباح الخير' : 'مساء الخير';
      return hi + '، ' + m[2] + ' - ' + m[3] + ' كتاب · ' + m[4] + ' نسخة على الرفوف';
    },
  },
];

function arabicFor(text) {
  const key = normalize(text);
  if (AR[key]) return AR[key];
  for (const p of PATTERNS) {
    const m = key.match(p.re);
    if (m) return p.ar(m);
  }
  return null;
}

function isArabic(s) {
  return /[\u0600-\u06FF]/.test(s);
}

function translateTextNode(node) {
  const raw = node.nodeValue;
  if (!raw || !raw.trim()) return;
  if (FOLIO_LANG === 'ar') {
    if (isArabic(raw)) return;                 // already translated
    const ar = arabicFor(raw);
    if (!ar) return;
    ORIGINALS.set(node, raw);
    node.nodeValue = ar;
  } else {
    const original = ORIGINALS.get(node);
    if (original !== undefined) {
      node.nodeValue = original;
      ORIGINALS.delete(node);
    }
  }
}

function translateAttributes(root) {
  root.querySelectorAll('[placeholder], [title], [aria-label]').forEach(el => {
    ['placeholder', 'title', 'aria-label'].forEach(attr => {
      const value = el.getAttribute(attr);
      if (!value) return;
      if (FOLIO_LANG === 'ar' && !isArabic(value)) {
        const ar = arabicFor(value);
        if (ar) el.setAttribute(attr, ar);
      }
    });
  });
  root.querySelectorAll('option').forEach(o => translateTextNode(o.firstChild));
}

function translateTree(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) { translateTextNode(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) translateTextNode(walker.currentNode);
  translateAttributes(root);
}

function applyLang(lang) {
  FOLIO_LANG = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  try { localStorage.setItem('folio-lang', lang); } catch (e) { /* storage blocked */ }
  translateTree(document.body);
  const label = document.getElementById('langLabel');
  if (label) label.textContent = lang === 'ar' ? 'EN' : 'ع';
}

function toggleLang() {
  applyLang(FOLIO_LANG === 'en' ? 'ar' : 'en');
}

(function () {
  try { FOLIO_LANG = localStorage.getItem('folio-lang') || 'en'; } catch (e) { FOLIO_LANG = 'en'; }
  document.documentElement.lang = FOLIO_LANG;
  document.documentElement.dir = FOLIO_LANG === 'ar' ? 'rtl' : 'ltr';
  document.addEventListener('DOMContentLoaded', () => {
    if (FOLIO_LANG === 'ar') applyLang('ar');
  });
  // translate what the scripts render after the first load
  const observer = new MutationObserver(muts => {
    if (FOLIO_LANG !== 'ar') return;
    muts.forEach(m => {
      m.addedNodes.forEach(n => translateTree(n));
      if (m.type === 'characterData') translateTextNode(m.target);
    });
  });
  document.addEventListener('DOMContentLoaded', () => {
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
})();
