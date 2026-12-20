// Librarian panel: one page, tabs switch the content

const view = document.getElementById('view');
let tab = 'overview';
let cats = [];
let editingBookId = null;

document.getElementById('tabs').onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  tab = btn.dataset.tab;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b === btn));
  render();
};

async function render() {
  view.innerHTML = '<div class="empty">' + t('loading') + '</div>';
  try {
    if (tab === 'overview') await renderOverview();
    if (tab === 'requests') await renderRequests();
    if (tab === 'loans') await renderLoans();
    if (tab === 'queue') await renderQueue();
    if (tab === 'books') await renderBooks();
    if (tab === 'categories') await renderCategories();
    if (tab === 'members') await renderMembers();
    if (tab === 'activity') await renderActivity();
    refreshPendingCount();
  } catch (err) {
    view.innerHTML = '<div class="empty">' + esc(err.message) + '</div>';
  }
}

async function refreshPendingCount() {
  try {
    const d = await api('/dashboard');
    document.getElementById('pendingCount').textContent = d.pending ? '(' + d.pending + ')' : '';
  } catch (e) { /* not important */ }
}

// run an action, show the server message, redraw
async function act(fn) {
  try {
    const res = await fn();
    toast((res && res.message) || 'Done');
  } catch (err) {
    toast(err.message, 'error');
  }
  render();
}

// ---------- overview ----------

async function renderOverview() {
  const [d, loans, s] = await Promise.all([api('/dashboard'), api('/borrowings?status=Borrowed'), api('/stats')]);
  const overdue = loans.filter(l => l.is_overdue);
  view.innerHTML =
    '<div class="tiles">' +
    tile(d.books, t('books')) + tile(d.total_copies, t('total_copies')) + tile(d.available_copies, t('available_copies')) +
    tile(d.borrowed, t('borrowed_now')) + tile(d.pending, t('pending_requests'), d.pending > 0) +
    tile(d.overdue, t('overdue'), d.overdue > 0) + tile(d.waiting, t('waiting_in_queues')) + tile(d.members, t('members')) + '</div>' +
    '<div class="chart-grid">' +
    chartCard(t('books_per_section'), s.categories.map(c => ({ label: c.name, count: c.count }))) +
    chartCard(t('borrowings_6_months'), s.months.map(m => ({ label: m.label, count: m.count }))) +
    '</div>' +
    '<div class="card"><h3 style="margin-top:0;font-weight:400">' + t('download_records') + '</h3>' +
    '<div class="side-title">' + t('table') + '</div>' +
    '<div class="pill-tabs" id="exportKindTabs">' +
      ['borrowings', 'reservations', 'books', 'members'].map((k, i) =>
        '<button data-kind="' + k + '"' + (i === 0 ? ' class="on"' : '') + '>' + t(k) + '</button>').join('') +
    '</div>' +
    '<div class="side-title" style="margin-top:14px">' + t('format') + '</div>' +
    '<div class="pill-tabs format" id="exportFmtTabs">' +
      '<button data-fmt="csv" class="on">CSV</button><button data-fmt="xlsx">Excel (.xlsx)</button>' +
    '</div>' +
    '<button class="btn" id="exportGo" style="margin-top:16px">' + t('download') + '</button>' +
    '</div>' +
    '<div class="card"><h3 style="margin-top:0;font-weight:400">' + t('overdue_books') + '</h3>' +
    (overdue.length
      ? '<table><thead><tr><th>' + t('book') + '</th><th>' + t('member') + '</th><th>' + t('due') + '</th></tr></thead><tbody>' +
        overdue.map(l => '<tr><td>' + esc(l.title) + '</td><td>' + esc(l.member_name) + '</td><td>' + fmtDate(l.due_date) + '</td></tr>').join('') +
        '</tbody></table>'
      : '<div class="empty">' + t('nothing_overdue') + '</div>') + '</div>';
  let exportKind = 'borrowings';
  let exportFmt = 'csv';
  const kindTabs = document.getElementById('exportKindTabs');
  kindTabs.querySelectorAll('button').forEach(b => b.onclick = () => {
    exportKind = b.dataset.kind;
    kindTabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  const fmtTabs = document.getElementById('exportFmtTabs');
  fmtTabs.querySelectorAll('button').forEach(b => b.onclick = () => {
    exportFmt = b.dataset.fmt;
    fmtTabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  document.getElementById('exportGo').onclick = () => {
    window.location = '/api/export/' + exportKind + '.' + exportFmt;
  };
}

function chartCard(title, rows) {
  const max = Math.max(1, ...rows.map(r => r.count));
  return '<div class="chart-card"><h3>' + title + '</h3>' +
    rows.map(r => '<div class="chart-row"><span class="k">' + esc(r.label) + '</span>' +
      '<span class="bar"><i style="width:' + Math.round((r.count / max) * 100) + '%"></i></span>' +
      '<span class="v">' + r.count + '</span></div>').join('') + '</div>';
}

function tile(n, label, warn) {
  return '<div class="tile' + (warn ? ' warn' : '') + '"><div class="num">' + n + '</div><div class="lbl">' + label + '</div></div>';
}

// ---------- requests (pending) ----------

async function renderRequests() {
  const list = await api('/borrowings?status=Pending');
  view.innerHTML = '<div class="card">' + (list.length
    ? '<table><thead><tr><th>' + t('book') + '</th><th>' + t('member') + '</th><th>' + t('requested') + '</th><th></th></tr></thead><tbody>' +
      list.map(b => '<tr><td><b>' + esc(b.title) + '</b></td><td>' + esc(b.member_name) + '</td><td>' + fmtDate(b.borrow_date) + '</td>' +
        '<td><div class="row-actions">' +
        '<button class="btn small" data-approve="' + b.borrow_id + '">' + t('approve') + '</button>' +
        '<button class="btn danger small" data-reject="' + b.borrow_id + '">' + t('reject') + '</button></div></td></tr>').join('') +
      '</tbody></table>'
    : '<div class="empty">' + t('no_pending') + '</div>') + '</div>';
  view.querySelectorAll('[data-approve]').forEach(b => b.onclick = () => act(() => api('/borrowings/' + b.dataset.approve + '/approve', { method: 'POST' })));
  view.querySelectorAll('[data-reject]').forEach(b => b.onclick = () => act(() => api('/borrowings/' + b.dataset.reject + '/reject', { method: 'POST' })));
}

// ---------- on loan ----------

async function renderLoans() {
  const list = await api('/borrowings?status=Borrowed');
  view.innerHTML = '<div class="card">' + (list.length
    ? '<table><thead><tr><th>' + t('book') + '</th><th>' + t('member') + '</th><th>' + t('due') + '</th><th>' + t('status') + '</th><th></th></tr></thead><tbody>' +
      list.map(b => '<tr><td><b>' + esc(b.title) + '</b></td><td>' + esc(b.member_name) + '</td><td>' + fmtDate(b.due_date) + '</td>' +
        '<td>' + statusBadge(b) + '</td>' +
        '<td><div class="row-actions"><button class="btn small" data-return="' + b.borrow_id + '">' + t('record_return') + '</button></div></td></tr>').join('') +
      '</tbody></table>'
    : '<div class="empty">' + t('no_loans') + '</div>') + '</div>';
  view.querySelectorAll('[data-return]').forEach(b => b.onclick = () => act(() => api('/borrowings/' + b.dataset.return + '/return', { method: 'POST' })));
}

// ---------- reservation queues ----------

async function renderQueue() {
  const list = await api('/reservations');
  view.innerHTML = '<div class="card">' + (list.length
    ? '<table><thead><tr><th>' + t('book') + '</th><th>' + t('member') + '</th><th>' + t('reserved') + '</th><th>' + t('position') + '</th></tr></thead><tbody>' +
      list.map(r => '<tr><td><b>' + esc(r.title) + '</b></td><td>' + esc(r.member_name) + '</td><td>' + fmtDate(r.reserved_at) + '</td><td>#' + r.position + '</td></tr>').join('') +
      '</tbody></table><p class="who" style="margin:12px 4px 0">' + t('queue_note') + '</p>'
    : '<div class="empty">' + t('nobody_waiting') + '</div>') + '</div>';
}

// ---------- books ----------

let lastBooks = [];
let booksQuery = '';
let booksSort = { key: 'title', dir: 'asc' };

async function renderBooks() {
  const [books, c] = await Promise.all([api('/books'), api('/categories')]);
  cats = c;
  lastBooks = books;
  drawBooksTable();
}

function filteredBooks() {
  const q = booksQuery.toLowerCase();
  const list = lastBooks.filter(b => !q ||
    b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) ||
    b.isbn.includes(q) || b.category.toLowerCase().includes(q));
  return sortList(list, booksSort.key, booksSort.dir);
}

function bookRow(b) {
  return '<tr><td><b>' + esc(b.title) + '</b></td><td>' + esc(b.author) + '</td><td>' + esc(b.isbn) + '</td><td>' + esc(b.category) + '</td>' +
    '<td>' + b.available_copies + ' / ' + b.total_copies + '</td>' +
    '<td><div class="row-actions"><button class="btn ghost small" data-edit="' + b.book_id + '">' + t('edit_book') + '</button>' +
    '<button class="btn danger small" data-del="' + b.book_id + '">' + t('delete') + '</button></div></td></tr>';
}

function bindBookRows(rows) {
  view.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openBookDialog(rows.find(x => x.book_id == b.dataset.edit)));
  view.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const book = rows.find(x => x.book_id == b.dataset.del);
    if (confirm(t('confirm_book', { title: book.title }))) act(async () => { await api('/books/' + book.book_id, { method: 'DELETE' }); return { message: t('book_deleted') }; });
  });
}

function drawBooksTable() {
  const rows = filteredBooks();
  const arrow = (key) => booksSort.key === key ? (booksSort.dir === 'asc' ? ' ▲' : ' ▼') : '';
  const th = (key, label) => '<th class="sortable" data-sort="' + key + '">' + label + arrow(key) + '</th>';
  view.innerHTML =
    '<div class="toolbar"><input id="bookFilter" placeholder="' + t('filter') + '" aria-label="' + t('filter') + '" style="max-width:280px"><div class="grow"></div>' +
    '<button class="btn" id="addBook">' + t('add_book') + '</button></div>' +
    '<div class="card"><table><thead><tr>' + th('title', t('title')) + th('author', t('author')) + th('isbn', 'ISBN') +
    th('category', t('category')) + th('total_copies', t('copies')) + '<th></th></tr></thead><tbody>' +
    rows.map(bookRow).join('') + '</tbody></table></div>';
  document.getElementById('addBook').onclick = () => openBookDialog(null);
  document.getElementById('bookFilter').oninput = (e) => {
    booksQuery = e.target.value.trim();
    const rows2 = filteredBooks();
    view.querySelector('tbody').innerHTML = rows2.map(bookRow).join('');
    bindBookRows(rows2);
  };
  view.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => {
    const key = el.dataset.sort;
    booksSort = { key, dir: booksSort.key === key && booksSort.dir === 'asc' ? 'desc' : 'asc' };
    drawBooksTable();
  });
  bindBookRows(rows);
}

const bookDlg = document.getElementById('bookDlg');

function openBookDialog(book) {
  editingBookId = book ? book.book_id : null;
  document.getElementById('bookDlgTitle').textContent = book ? t('edit_book') : t('add_book');
  document.getElementById('f-title').value = book ? book.title : '';
  document.getElementById('f-author').value = book ? book.author : '';
  document.getElementById('f-isbn').value = book ? book.isbn : '';
  document.getElementById('f-total').value = book ? book.total_copies : 1;
  document.getElementById('f-cat').innerHTML = cats.map(c =>
    '<option value="' + c.category_id + '"' + (book && book.category_id === c.category_id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
  document.getElementById('bookMsg').textContent = '';
  bookDlg.showModal();
}

document.getElementById('bookCancel').onclick = () => bookDlg.close();
document.getElementById('bookForm').onsubmit = async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('f-title').value,
    author: document.getElementById('f-author').value,
    isbn: document.getElementById('f-isbn').value,
    total_copies: document.getElementById('f-total').value,
    category_id: document.getElementById('f-cat').value,
  };
  try {
    if (editingBookId) await api('/books/' + editingBookId, { method: 'PUT', body: payload });
    else await api('/books', { method: 'POST', body: payload });
    bookDlg.close();
    toast(editingBookId ? 'Book updated' : 'Book added');
    render();
  } catch (err) {
    document.getElementById('bookMsg').textContent = err.message;
  }
};

// ---------- categories ----------

async function renderCategories() {
  const list = await api('/categories');
  view.innerHTML =
    '<div class="toolbar"><input id="newCat" placeholder="' + t('new_category') + '" style="max-width:280px"><button class="btn" id="addCat">' + t('add_category') + '</button></div>' +
    '<div class="card"><table><thead><tr><th>' + t('name') + '</th><th>' + t('books') + '</th><th></th></tr></thead><tbody>' +
    list.map(c => '<tr><td><b>' + esc(c.name) + '</b></td><td>' + c.book_count + '</td>' +
      '<td><div class="row-actions"><button class="btn ghost small" data-rename="' + c.category_id + '">' + t('rename') + '</button>' +
      '<button class="btn danger small" data-delcat="' + c.category_id + '">' + t('delete') + '</button></div></td></tr>').join('') +
    '</tbody></table></div>';
  document.getElementById('addCat').onclick = () => {
    const name = document.getElementById('newCat').value;
    act(async () => { await api('/categories', { method: 'POST', body: { name } }); return { message: t('category_added') }; });
  };
  view.querySelectorAll('[data-rename]').forEach(b => b.onclick = () => {
    const c = list.find(x => x.category_id == b.dataset.rename);
    const name = prompt(t('prompt_category', { name: c.name }), c.name);
    if (name !== null) act(async () => { await api('/categories/' + c.category_id, { method: 'PUT', body: { name } }); return { message: t('category_renamed') }; });
  });
  view.querySelectorAll('[data-delcat]').forEach(b => b.onclick = () => {
    const c = list.find(x => x.category_id == b.dataset.delcat);
    if (confirm(t('confirm_category', { name: c.name }))) act(async () => { await api('/categories/' + c.category_id, { method: 'DELETE' }); return { message: t('category_deleted') }; });
  });
}

// ---------- activity log ----------

function fmtDateTime(d) {
  if (!d) return '-';
  const text = new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  return '<bdi>' + text + '</bdi>';
}

async function renderActivity() {
  const list = await api('/activity');
  view.innerHTML = '<div class="card">' + (list.length
    ? '<table><thead><tr><th>' + t('when') + '</th><th>' + t('name') + '</th><th>' + t('role') + '</th><th>' + t('action') + '</th><th>' + t('details') + '</th></tr></thead><tbody>' +
      list.map(a => '<tr><td>' + fmtDateTime(a.created_at) + '</td><td><b>' + esc(a.actor_name) + '</b></td>' +
        '<td><span class="badge ' + (a.actor_role === 'librarian' ? 'Borrowed' : 'Returned') + '">' + t(a.actor_role) + '</span></td>' +
        '<td>' + esc(a.action) + '</td><td>' + esc(a.details) + '</td></tr>').join('') +
      '</tbody></table>'
    : '<div class="empty">' + t('no_activity') + '</div>') + '</div>';
}

// ---------- members + direct borrow ----------

let lastMembers = [];
let membersQuery = '';

function memberRow(m) {
  return '<tr><td><b>' + esc(m.full_name) + '</b></td><td>' + esc(m.email) + '</td><td>' + esc(m.phone || '-') + '</td><td>' + fmtDate(m.join_date) + '</td></tr>';
}

function drawMemberRows() {
  const q = membersQuery.toLowerCase();
  const rows = lastMembers.filter(m => !q ||
    m.full_name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || (m.phone || '').includes(q));
  document.getElementById('membersBody').innerHTML = rows.length ? rows.map(memberRow).join('') :
    '<tr><td colspan="4" class="empty">' + t('no_members') + '</td></tr>';
}

async function renderMembers() {
  const [members, books] = await Promise.all([api('/members'), api('/books')]);
  lastMembers = members;
  view.innerHTML =
    '<div class="card" style="margin-bottom:18px"><h3 style="margin-top:14px;font-weight:400">' + t('record_borrow_title') + '</h3>' +
    '<div class="form-row"><div><label>' + t('member_label') + '</label><select id="dMember">' +
    members.map(m => '<option value="' + m.member_id + '">' + esc(m.full_name) + '</option>').join('') + '</select></div>' +
    '<div><label>' + t('book_label') + '</label><select id="dBook">' +
    books.map(b => '<option value="' + b.book_id + '"' + (b.available_copies === 0 ? ' disabled' : '') + '>' + esc(b.title) + ' (' + t('left_copies', { n: b.available_copies }) + ')</option>').join('') +
    '</select></div><div></div><button class="btn amber" id="dGo">' + t('record_borrow') + '</button></div></div>' +
    '<div class="toolbar"><input id="memberFilter" placeholder="' + t('filter') + '" aria-label="' + t('filter') + '" style="max-width:280px"></div>' +
    '<div class="card"><table><thead><tr><th>' + t('name') + '</th><th>' + t('email') + '</th><th>' + t('phone') + '</th><th>' + t('joined') + '</th></tr></thead><tbody id="membersBody"></tbody></table></div>';
  drawMemberRows();
  document.getElementById('memberFilter').oninput = (e) => { membersQuery = e.target.value.trim(); drawMemberRows(); };
  document.getElementById('dGo').onclick = () => act(() => api('/borrow/direct', { method: 'POST', body: {
    member_id: document.getElementById('dMember').value,
    book_id: document.getElementById('dBook').value,
  }}));
}

render();

// redraw when the language changes
function onLanguageChanged() {
  render();
}
