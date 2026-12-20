// Language (English / Arabic) and theme (dark / light) preferences.
// Every string lives in I18N below; templates mark their text with
// data-i18n="key" and scripts call t('key').

const I18N = {
  en: {
    // top bar and shared
    hall: 'Hall',
    my_books_nav: 'My books',
    librarian_panel: 'Librarian panel',
    install_app: 'Install app',
    logout: 'Log out',
    theme_light: 'Light',
    theme_dark: 'Dark',
    switch_theme: 'Switch theme',
    switch_language: 'Switch language',
    show_password: 'Show password',
    page_hall: 'Reading Hall',
    page_my_books: 'My books',
    page_librarian: 'Librarian panel',
    page_profile: 'Profile',
    profile: 'Profile',
    change_password: 'Change password',
    current_password: 'Current password',
    new_password: 'New password',

    // login
    subtitle: 'Library Management System · Team 2',
    login: 'Log in',
    register: 'Register',
    email: 'Email',
    password: 'Password',
    full_name: 'Full name',
    phone_optional: 'Phone (optional)',
    login_btn: 'Log in',
    register_btn: 'Create member account',
    ios_hint: 'On iPhone: tap Share, then "Add to Home Screen" to install the app.',

    // hall
    sections: 'Sections',
    all_books: 'All books',
    reading_hall: 'Reading hall',
    search_placeholder: 'Search the catalogue',
    no_books: 'No books match your search.',
    books_word: 'books',
    sections_word: 'sections',
    copies_free: 'copies free',
    loading: 'Loading...',
    book_word: 'Book',
    isbn: 'ISBN',
    section: 'Section',
    copies: 'Copies',
    available_of: '{a} of {t} available',
    you_have_book: 'You already have this book',
    queue_number: 'Number {n} in the queue',
    leave_queue: 'Leave the queue',
    reserve_book: 'Reserve this book',
    no_copies_note: 'No copies left. You get the next returned copy, in queue order.',
    request_borrow: 'Request to borrow',
    collect_note: 'Collect it from the library after the librarian approves.',
    record_borrow: 'Record borrow',
    member: 'Member',
    more: '+{n} more',
    scan_isbn: 'Scan the ISBN',
    free_count: '{n} free',
    zero_free: '0 free',

    // my books
    my_books_title: 'My books',
    my_reservations: 'My reservations',
    book: 'Book',
    requested: 'Requested',
    due: 'Due',
    returned: 'Returned',
    status: 'Status',
    renew: 'Renew +7 days',
    renewed: 'Renewed',
    cancel_request: 'Cancel request',
    reserved: 'Reserved',
    queue_position: 'Queue position',
    my_books_note: 'Pending means the librarian has not approved it yet. Collect the book from the library after approval. A book can be renewed once for 7 days, unless another member is waiting for it.',
    no_borrowings: 'You have not requested any book yet. Go to the hall and pick one.',
    no_reservations: 'No reservations. You can reserve a book when it has no copies left.',

    // librarian panel
    overview: 'Overview',
    requests: 'Requests',
    on_loan: 'On loan',
    reservations: 'Reservations',
    borrowings: 'Borrowings',
    books: 'Books',
    categories: 'Categories',
    members: 'Members',
    activity: 'Activity',
    when: 'When',
    action: 'Action',
    details: 'Details',
    role: 'Role',
    no_activity: 'Nothing has happened yet.',
    total_copies: 'Total copies',
    available_copies: 'Available copies',
    borrowed_now: 'Borrowed now',
    pending_requests: 'Pending requests',
    overdue: 'Overdue',
    waiting_in_queues: 'Waiting in queues',
    pending_requests_title: 'Pending requests',
    overdue_books: 'Overdue books',
    books_per_section: 'Books per section',
    borrowings_6_months: 'Borrowings, last 6 months',
    download_csv: 'Download the records (CSV)',
    download_records: 'Download the records',
    table: 'Table',
    format: 'Format',
    download: 'Download',
    download_as: 'Download as',
    choose_format: 'Choose the format of the file',
    approve: 'Approve',
    reject: 'Reject',
    record_return: 'Record return',
    add_book: 'Add book',
    edit_book: 'Edit book',
    title: 'Title',
    author: 'Author',
    total_copies_label: 'Total copies',
    category: 'Category',
    cancel: 'Cancel',
    back: 'Back',
    save: 'Save',
    new_category: 'New category name',
    add_category: 'Add category',
    rename: 'Rename',
    delete: 'Delete',
    open: 'Open',
    record_borrow_title: 'Record a borrow for a member at the desk',
    book_label: 'Book',
    member_label: 'Member',
    name: 'Name',
    phone: 'Phone',
    joined: 'Joined',
    position: 'Position',
    no_pending: 'No pending requests.',
    nothing_overdue: 'Nothing is overdue.',
    no_loans: 'No books are on loan.',
    nobody_waiting: 'Nobody is waiting for a book.',
    no_members: 'No members match.',
    filter: 'Filter...',
    queue_note: 'When a copy comes back, the first member in the queue gets a Pending request for it.',
    book_deleted: 'Book deleted',
    category_added: 'Category added',
    category_renamed: 'Category renamed',
    category_deleted: 'Category deleted',
    confirm_book: 'Delete "{title}"?',
    confirm_category: 'Delete category "{name}"?',
    prompt_category: 'New name for "{name}"',
    left_copies: '{n} left',
    librarian: 'Librarian',
  },
  ar: {
    // top bar and shared
    hall: 'القاعة',
    my_books_nav: 'كتبي',
    librarian_panel: 'لوحة أمين المكتبة',
    install_app: 'تثبيت التطبيق',
    logout: 'تسجيل الخروج',
    theme_light: 'فاتح',
    theme_dark: 'غامق',
    switch_theme: 'تبديل الثيم',
    switch_language: 'تبديل اللغة',
    show_password: 'إظهار كلمة المرور',
    page_hall: 'قاعة القراءة',
    page_my_books: 'كتبي',
    page_librarian: 'لوحة أمين المكتبة',
    page_profile: 'الحساب',
    profile: 'الحساب',
    change_password: 'تغيير كلمة المرور',
    current_password: 'كلمة المرور الحالية',
    new_password: 'كلمة المرور الجديدة',

    // login
    subtitle: 'نظام إدارة المكتبة · فريق ٢',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    full_name: 'الاسم الكامل',
    phone_optional: 'الهاتف (اختياري)',
    login_btn: 'دخول',
    register_btn: 'إنشاء حساب عضو',
    ios_hint: 'على الآيفون: اضغط مشاركة ثم «إضافة إلى الشاشة الرئيسية» لتثبيت التطبيق.',

    // hall
    sections: 'الأقسام',
    all_books: 'كل الكتب',
    reading_hall: 'قاعة القراءة',
    search_placeholder: 'ابحث في الفهرس',
    no_books: 'لا توجد كتب مطابقة للبحث.',
    books_word: 'كتاب',
    sections_word: 'قسم',
    copies_free: 'نسخة متاحة',
    loading: 'جاري التحميل...',
    book_word: 'كتاب',
    isbn: 'ISBN',
    section: 'القسم',
    copies: 'النسخ',
    available_of: '{a} من {t} متاحة',
    you_have_book: 'عندك هذا الكتاب بالفعل',
    queue_number: 'رقم {n} في الطابور',
    leave_queue: 'مغادرة الطابور',
    reserve_book: 'احجز هذا الكتاب',
    no_copies_note: 'لا توجد نسخ متاحة. هتاخد أول نسخة ترجع، حسب ترتيب الطابور.',
    request_borrow: 'اطلب استعارة',
    collect_note: 'استلمه من المكتبة بعد موافقة أمين المكتبة.',
    record_borrow: 'تسجيل استعارة',
    member: 'العضو',
    more: '+{n}',
    scan_isbn: 'امسح الـ ISBN',
    free_count: '{n} متاح',
    zero_free: 'مفيش نسخ',

    // my books
    my_books_title: 'كتبي',
    my_reservations: 'حجوزاتي',
    book: 'الكتاب',
    requested: 'تاريخ الطلب',
    due: 'الاستحقاق',
    returned: 'تاريخ الإرجاع',
    status: 'الحالة',
    renew: 'تجديد +٧ أيام',
    renewed: 'تم التجديد',
    cancel_request: 'إلغاء الطلب',
    reserved: 'تاريخ الحجز',
    queue_position: 'ترتيب الطابور',
    my_books_note: 'كلمة Pending معناها إن أمين المكتبة لسه ما وافقش على الطلب. استلم الكتاب من المكتبة بعد الموافقة. الكتاب بيتجدد مرة واحدة لمدة ٧ أيام، إلا لو عضو تاني مستني الكتاب.',
    no_borrowings: 'لسه ما طلبتش أي كتاب. روح القاعة واختار واحد.',
    no_reservations: 'لا توجد حجوزات. تقدر تحجز كتاب لما ما يبقاش فيه نسخ متاحة.',

    // librarian panel
    overview: 'نظرة عامة',
    requests: 'الطلبات',
    on_loan: 'المستعارة',
    reservations: 'الحجوزات',
    borrowings: 'الاستعارات',
    books: 'الكتب',
    categories: 'الأقسام',
    members: 'الأعضاء',
    activity: 'النشاط',
    when: 'الوقت',
    action: 'العملية',
    details: 'التفاصيل',
    no_activity: 'مفيش نشاط لسه.',
    total_copies: 'إجمالي النسخ',
    available_copies: 'النسخ المتاحة',
    borrowed_now: 'مستعارة الآن',
    pending_requests: 'طلبات معلقة',
    overdue: 'متأخرة',
    waiting_in_queues: 'في الطوابير',
    pending_requests_title: 'الطلبات المعلقة',
    overdue_books: 'الكتب المتأخرة',
    books_per_section: 'الكتب لكل قسم',
    borrowings_6_months: 'الاستعارات آخر ٦ شهور',
    download_csv: 'تحميل السجلات (CSV)',
    download_records: 'تحميل السجلات',
    table: 'الجدول',
    format: 'الصيغة',
    download: 'تحميل',
    download_as: 'تحميل بصيغة',
    choose_format: 'اختار صيغة الملف',
    approve: 'موافقة',
    reject: 'رفض',
    record_return: 'تسجيل إرجاع',
    add_book: 'إضافة كتاب',
    edit_book: 'تعديل الكتاب',
    title: 'العنوان',
    author: 'المؤلف',
    total_copies_label: 'عدد النسخ',
    category: 'القسم',
    cancel: 'إلغاء',
    back: 'رجوع',
    save: 'حفظ',
    new_category: 'اسم القسم الجديد',
    add_category: 'إضافة قسم',
    rename: 'إعادة تسمية',
    delete: 'حذف',
    open: 'فتح',
    record_borrow_title: 'تسجيل استعارة لعضو من المكتب',
    book_label: 'الكتاب',
    member_label: 'العضو',
    name: 'الاسم',
    phone: 'الهاتف',
    joined: 'تاريخ الانضمام',
    position: 'الترتيب',
    no_pending: 'لا توجد طلبات معلقة.',
    nothing_overdue: 'لا يوجد شيء متأخر.',
    no_loans: 'لا توجد كتب مستعارة.',
    nobody_waiting: 'لا أحد في الطابور.',
    no_members: 'لا يوجد أعضاء مطابقون.',
    filter: 'فلترة...',
    queue_note: 'لما ترجع نسخة، أول عضو في الطابور بياخد طلب معلق عليها.',
    book_deleted: 'تم حذف الكتاب',
    category_added: 'تمت إضافة القسم',
    category_renamed: 'تمت إعادة تسمية القسم',
    category_deleted: 'تم حذف القسم',
    confirm_book: 'حذف "{title}"؟',
    confirm_category: 'حذف قسم "{name}"؟',
    prompt_category: 'الاسم الجديد لـ "{name}"',
    left_copies: 'متبقي {n}',
    librarian: 'أمين مكتبة',
  },
};

function currentLang() {
  try { return localStorage.getItem('lang') || 'en'; } catch (e) { return 'en'; }
}

function t(key, params) {
  const dict = I18N[currentLang()] || I18N.en;
  let text = dict[key] || I18N.en[key] || key;
  if (params) {
    Object.keys(params).forEach(k => { text = text.replace('{' + k + '}', params[k]); });
  }
  return text;
}

function applyLang(lang) {
  try { localStorage.setItem('lang', lang); } catch (e) { /* private mode */ }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  const sw = document.getElementById('langSwitch');
  if (sw) sw.checked = lang === 'ar';
  if (typeof onLanguageChanged === 'function') onLanguageChanged();
}

function toggleLang() {
  applyLang(currentLang() === 'en' ? 'ar' : 'en');
}

// ---------- theme ----------

function currentTheme() {
  try { return localStorage.getItem('theme') || 'dark'; } catch (e) { return 'dark'; }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch (e) { /* private mode */ }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f3f1ea' : '#0a0f0d');
  const sw = document.getElementById('themeSwitch');
  if (sw) sw.checked = theme === 'light';
}

function toggleTheme() {
  applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
}

document.addEventListener('DOMContentLoaded', function () {
  applyLang(currentLang());
  applyTheme(currentTheme());
});
