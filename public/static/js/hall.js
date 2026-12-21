// Reading hall: sections in the sidebar, the books as covers, details in a modal

const grid = document.getElementById('grid');
const catList = document.getElementById('catList');
const overlay = document.getElementById('overlay');

let categories = [];
let allBooks = [];
let myActive = new Set();      // book ids the member already holds (member only)
let myWaiting = new Map();     // book id -> reservation the member is waiting in
let members = [];             // librarian only
let selected = null;          // selected book
let activeCategory = null;     // category id or null for all
let searchText = '';
let searchTimer = null;

const COVER_COLORS = [
  '#14503C', '#1E6B52', '#123A50', '#7A5A12', '#3E1E45',
  '#34495E', '#5C3B12', '#4A3A10',
];

// ---------- loading ----------

async function loadAll() {
  const calls = [api('/categories'), api('/books')];
  if (ROLE === 'member') calls.push(api('/borrowings'), api('/reservations'));
  else calls.push(api('/members'));
  const [cats, books, extra, queue] = await Promise.all(calls);
  categories = cats;
  allBooks = books;
  if (ROLE === 'member') {
    myActive = new Set(extra.filter(b => b.status === 'Pending' || b.status === 'Borrowed').map(b => b.book_id));
    myWaiting = new Map(queue.filter(r => r.status === 'Waiting').map(r => [r.book_id, r]));
  } else {
    members = extra;
  }
  const totalCopies = books.reduce((s, b) => s + b.available_copies, 0);
  document.getElementById('chips').textContent =
    books.length + ' ' + t('books_word') + ' · ' + categories.length + ' ' + t('sections_word') + ' · ' + totalCopies + ' ' + t('copies_free');
}

// ---------- sidebar and grid ----------

function drawSidebar() {
  let html = '<div class="cat' + (activeCategory === null ? ' on' : '') + '" data-id="all" tabindex="0" role="button">' + t('all_books') + ' <span>' + allBooks.length + '</span></div>';
  categories.forEach(c => {
    const count = allBooks.filter(b => b.category_id === c.category_id).length;
    html += '<div class="cat' + (activeCategory === c.category_id ? ' on' : '') + '" data-id="' + c.category_id + '" tabindex="0" role="button">' +
            esc(c.name) + ' <span>' + count + '</span></div>';
  });
  catList.innerHTML = html;
  catList.querySelectorAll('.cat').forEach(el => {
    const pick = () => {
      activeCategory = el.dataset.id === 'all' ? null : Number(el.dataset.id);
      drawSidebar();
      drawGrid();
    };
    el.onclick = pick;
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
  });
}

function visibleBooks() {
  const q = searchText.toLowerCase();
  return allBooks.filter(b =>
    (activeCategory === null || b.category_id === activeCategory) &&
    (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) ||
      b.isbn.includes(q) || b.category.toLowerCase().includes(q))
  );
}

function drawGrid() {
  const books = visibleBooks();
  document.getElementById('noBooks').hidden = books.length > 0;
  grid.innerHTML = books.map(b => {
    const color = COVER_COLORS[b.book_id % COVER_COLORS.length];
    const free = b.available_copies > 0;
    return '<button class="book" data-id="' + b.book_id + '" aria-label="' + esc(b.title) + '">' +
      '<div class="cover" style="background:' + color + '">' +
        '<div class="t">' + esc(b.title) + '</div>' +
        '<div><div class="a">' + esc(b.author) + '</div><div class="mark">Library</div></div>' +
      '</div>' +
      '<div class="book-meta"><span>' + esc(b.category) + '</span><span class="' + (free ? 'free' : 'none') + '">' +
        (free ? t('free_count', { n: b.available_copies }) : t('zero_free')) + '</span></div></button>';
  }).join('');
  grid.querySelectorAll('.book').forEach(btn => {
    btn.onclick = () => openBook(Number(btn.dataset.id));
  });
}

// ---------- book modal ----------

function openBook(id) {
  selected = allBooks.find(b => b.book_id === id);
  if (!selected) return;
  const b = selected;
  document.getElementById('mCover').style.background = COVER_COLORS[b.book_id % COVER_COLORS.length];
  document.getElementById('mCover').innerHTML =
    '<div class="t" style="font-size:15px">' + esc(b.title) + '</div>' +
    '<div><div class="a">' + esc(b.author) + '</div><div class="mark">Library</div></div>';
  document.getElementById('mCrumb').textContent = b.category + ' · ' + t('book_word') + ' ' + b.book_id;
  document.getElementById('mTitle').textContent = b.title;
  document.getElementById('mAuthor').textContent = b.author;
  document.getElementById('mIsbn').textContent = b.isbn;
  document.getElementById('mCat').textContent = b.category;
  document.getElementById('mCopies').textContent = t('available_of', { a: b.available_copies, t: b.total_copies });
  document.getElementById('mQr').src = '/api/books/' + b.book_id + '/qr.svg';

  const shown = Math.min(b.total_copies, 100);
  let dots = '';
  for (let i = 0; i < shown; i++) dots += '<span class="dot' + (i < b.available_copies ? ' free' : '') + '"></span>';
  if (b.total_copies > shown) dots += '<span class="note">' + t('more', { n: b.total_copies - shown }) + '</span>';
  document.getElementById('mDots').innerHTML = dots;

  let actions = '';
  if (ROLE === 'member') {
    if (myActive.has(b.book_id)) {
      actions = '<button class="btn" disabled>' + t('you_have_book') + '</button>';
    } else if (myWaiting.has(b.book_id)) {
      const r = myWaiting.get(b.book_id);
      actions = '<button class="btn" disabled>' + t('queue_number', { n: r.position }) + '</button>' +
                '<button class="btn ghost" id="leaveBtn">' + t('leave_queue') + '</button>';
    } else if (b.available_copies === 0) {
      actions = '<button class="btn amber" id="reserveBtn">' + t('reserve_book') + '</button>' +
                '<div class="note">' + t('no_copies_note') + '</div>';
    } else {
      actions = '<button class="btn" id="borrowBtn">' + t('request_borrow') + '</button>' +
                '<div class="note">' + t('collect_note') + '</div>';
    }
  } else {
    const opts = members.map(m => '<option value="' + m.member_id + '">' + esc(m.full_name) + '</option>').join('');
    actions = '<select id="memberSel" aria-label="' + t('member') + '">' + opts + '</select>' +
              '<button class="btn amber" id="directBtn"' + (b.available_copies === 0 ? ' disabled' : '') + '>' + t('record_borrow') + '</button>';
  }
  document.getElementById('mActions').innerHTML = actions;

  const borrowBtn = document.getElementById('borrowBtn');
  if (borrowBtn) borrowBtn.onclick = () => doBorrow(borrowBtn);
  const directBtn = document.getElementById('directBtn');
  if (directBtn) directBtn.onclick = () => doDirect(directBtn);
  const reserveBtn = document.getElementById('reserveBtn');
  if (reserveBtn) reserveBtn.onclick = () => doReserve(reserveBtn);
  const leaveBtn = document.getElementById('leaveBtn');
  if (leaveBtn) leaveBtn.onclick = () => doLeaveQueue(leaveBtn);

  overlay.hidden = false;
  document.getElementById('closeDetail').focus();
}

function closeBook() {
  overlay.hidden = true;
  selected = null;
}

document.getElementById('closeDetail').onclick = closeBook;
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBook(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) closeBook(); });

// ---------- actions ----------

async function afterChange(id) {
  await loadAll();
  drawSidebar();
  drawGrid();
  if (id && allBooks.some(b => b.book_id === id)) openBook(id);
  else closeBook();
}

async function doBorrow(btn) {
  btn.disabled = true;                      // stops double clicks
  try {
    const res = await api('/borrow', { method: 'POST', body: { book_id: selected.book_id } });
    toast(res.message);
  } catch (err) {
    toast(err.message, 'error');
  }
  await afterChange(selected.book_id);
}

async function doReserve(btn) {
  btn.disabled = true;
  try {
    const res = await api('/reserve', { method: 'POST', body: { book_id: selected.book_id } });
    toast(res.message);
  } catch (err) {
    toast(err.message, 'error');
  }
  await afterChange(selected.book_id);
}

async function doLeaveQueue(btn) {
  btn.disabled = true;
  try {
    const res = await api('/reservations/' + myWaiting.get(selected.book_id).reservation_id + '/cancel', { method: 'POST' });
    toast(res.message);
  } catch (err) {
    toast(err.message, 'error');
  }
  await afterChange(selected.book_id);
}

async function doDirect(btn) {
  btn.disabled = true;
  try {
    const res = await api('/borrow/direct', { method: 'POST', body: {
      book_id: selected.book_id,
      member_id: document.getElementById('memberSel').value,
    }});
    toast(res.message);
  } catch (err) {
    toast(err.message, 'error');
  }
  await afterChange(selected.book_id);
}

// ---------- search ----------

document.getElementById('search').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  const value = e.target.value.trim();
  searchTimer = setTimeout(() => {
    searchText = value;
    drawGrid();
  }, 200);
});

loadAll().then(() => { drawSidebar(); drawGrid(); }).catch(err => toast(err.message, 'error'));

// re-render the parts written by this script when the language changes
function onLanguageChanged() {
  drawSidebar();
  drawGrid();
  if (selected) openBook(selected.book_id);
}
