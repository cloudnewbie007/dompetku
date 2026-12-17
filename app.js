// ---------- KONFIGURASI SUPABASE ----------
const SUPABASE_URL = 'https://wtudhxmbmwviuqfzieua.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hn-vWqcdSvJZ9lD26sMlXg_vjv6bOoN';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const CACHE_KEY_PREFIX = 'dompetku_cloud_cache_';

const DEFAULT_ACCOUNTS = [
  { name: 'Cash', type: 'cash', initialBalance: 0 },
  { name: 'BCA', type: 'bank', initialBalance: 0 },
  { name: 'GoPay', type: 'ewallet', initialBalance: 0 }
];

const DEFAULT_CATEGORIES = [
  { name: 'Makan & Minum', type: 'expense' },
  { name: 'Transport', type: 'expense' },
  { name: 'Belanja', type: 'expense' },
  { name: 'Tagihan', type: 'expense' },
  { name: 'Hiburan', type: 'expense' },
  { name: 'Lainnya', type: 'expense' },
  { name: 'Gaji', type: 'income' },
  { name: 'Bonus', type: 'income' },
  { name: 'Lainnya', type: 'income' }
];

const TAB_HEADERS = {
  'tab-home': { title: 'DompetKu', subtitle: 'Ringkasan Keuangan Pribadi' },
  'tab-history': { title: 'Riwayat Transaksi', subtitle: 'Cari & Filter Catatan' },
  'tab-wallets': { title: 'Dompet & Kategori', subtitle: 'Kelola Rekening & Kategori' },
  'tab-settings': { title: 'Setelan', subtitle: 'Akun, Tema, PIN & Backup' }
};

let currentUser = null;
let authMode = 'login'; // 'login' | 'register'
let pinMode = 'unlock'; // 'unlock' | 'set'
let pinBuffer = '';
let pinFirstEntry = '';
let quickAddFromTx = false;
let realtimeChannel = null;

let state = {
  accounts: [],
  categories: [],
  transactions: [],
  settings: { pinHash: null, theme: 'auto' }
};

// ---------- HELPERS ----------
function genId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function saveCache() {
  if (!currentUser) return;
  localStorage.setItem(CACHE_KEY_PREFIX + currentUser.id, JSON.stringify(state));
}

function loadCache(userId) {
  try {
    const raw = localStorage.getItem(CACHE_KEY_PREFIX + userId);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  const valid = ['auto', 'light', 'dark'].includes(theme) ? theme : 'auto';
  document.documentElement.setAttribute('data-theme', valid);
  const isLight =
    valid === 'light' ||
    (valid === 'auto' && window.matchMedia('(prefers-color-scheme: light)').matches);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', isLight ? '#ffffff' : '#0f172a');
}

function formatRp(num) {
  const n = Number(num) || 0;
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

function currentMonthValue() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function toDatetimeLocal(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

function typeLabel(t) {
  return t === 'bank' ? 'Bank' : t === 'ewallet' ? 'E-Wallet' : 'Cash';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 2400);
}

async function hashPin(pin) {
  if (window.crypto && crypto.subtle) {
    const buf = new TextEncoder().encode('dompetku_' + pin);
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return btoa('dk_' + pin);
}

// ---------- MAPPING DB <-> APP ----------
const dbToAcc = (r) => ({ id: r.id, name: r.name, type: r.type, initialBalance: Number(r.initial_balance) || 0 });
const dbToCat = (r) => ({ id: r.id, name: r.name, type: r.type });
const dbToTx = (r) => ({
  id: r.id,
  type: r.type,
  amount: Number(r.amount) || 0,
  accountId: r.account_id,
  toAccountId: r.to_account_id || null,
  category: r.category || 'Lainnya',
  date: r.tx_date,
  note: r.note || ''
});

// ---------- SUPABASE SYNC ----------
async function syncFromCloud({ showFeedback = false, checkPinOnInit = false } = {}) {
  if (!currentUser) return;
  try {
    const [accRes, catRes, txRes, setRes] = await Promise.all([
      sb.from('accounts').select('*').order('created_at', { ascending: true }),
      sb.from('categories').select('*').order('created_at', { ascending: true }),
      sb.from('transactions').select('*').order('tx_date', { ascending: false }),
      sb.from('user_settings').select('*').eq('user_id', currentUser.id).maybeSingle()
    ]);

    if (accRes.error) throw accRes.error;
    if (catRes.error) throw catRes.error;
    if (txRes.error) throw txRes.error;

    let accounts = (accRes.data || []).map(dbToAcc);
    let categories = (catRes.data || []).map(dbToCat);
    const transactions = (txRes.data || []).map(dbToTx);

    // Akun baru: buat rekening & kategori default sekali di cloud
    if (!accounts.length && !transactions.length) {
      const seedAcc = DEFAULT_ACCOUNTS.map((a) => ({
        id: genId('acc'),
        user_id: currentUser.id,
        name: a.name,
        type: a.type,
        initial_balance: a.initialBalance
      }));
      const { data: insertedAcc } = await sb.from('accounts').insert(seedAcc).select();
      if (insertedAcc) accounts = insertedAcc.map(dbToAcc);
    }

    if (!categories.length) {
      const seedCat = DEFAULT_CATEGORIES.map((c) => ({
        id: genId('cat'),
        user_id: currentUser.id,
        name: c.name,
        type: c.type
      }));
      const { data: insertedCat } = await sb.from('categories').insert(seedCat).select();
      if (insertedCat) categories = insertedCat.map(dbToCat);
    }

    state = {
      accounts,
      categories,
      transactions,
      settings: {
        pinHash: setRes.data?.pin_hash || null,
        theme: setRes.data?.theme || 'auto'
      }
    };

    saveCache();
    applyTheme(state.settings.theme);
    renderAll();

    if (checkPinOnInit && state.settings.pinHash) {
      openPinScreen('unlock');
    }
    if (showFeedback) showToast('Data tersinkron dengan cloud.');
  } catch (err) {
    console.error('Sync error:', err);
    if (showFeedback) showToast('Gagal sinkron: cek koneksi internet.');
  }
}

async function saveSettingsToCloud() {
  if (!currentUser) return;
  const { error } = await sb.from('user_settings').upsert({
    user_id: currentUser.id,
    pin_hash: state.settings.pinHash,
    theme: state.settings.theme || 'auto',
    updated_at: new Date().toISOString()
  });
  if (error) console.error('Save settings error:', error);
}

function setupRealtime() {
  if (realtimeChannel) {
    sb.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  if (!currentUser) return;
  realtimeChannel = sb
    .channel('dompetku-sync-' + currentUser.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'accounts' }, () => syncFromCloud())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => syncFromCloud())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => syncFromCloud())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'user_settings' }, () => syncFromCloud())
    .subscribe();
}

// ---------- AUTH FLOW ----------
function setAuthMode(mode) {
  authMode = mode;
  document.getElementById('authTabLogin').classList.toggle('active', mode === 'login');
  document.getElementById('authTabRegister').classList.toggle('active', mode === 'register');
  document.getElementById('authSubmitBtn').textContent = mode === 'login' ? 'Masuk' : 'Buat Akun';
  document.getElementById('authMessage').textContent = '';
  document.getElementById('authMessage').classList.remove('ok');
}

async function enterApp(user, checkPinOnInit = true) {
  currentUser = user;
  document.getElementById('authScreen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('userEmailLabel').textContent = user.email || '-';

  // Tampilkan cache lokal dulu agar terasa instan
  const cached = loadCache(user.id);
  if (cached) {
    state = cached;
    applyTheme(state.settings?.theme || 'auto');
    renderAll();
  }

  await syncFromCloud({ checkPinOnInit });
  setupRealtime();
}

function exitAppToAuth() {
  currentUser = null;
  if (realtimeChannel) {
    sb.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  document.getElementById('pinScreen').classList.add('hidden');
  document.getElementById('app').classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
  state = { accounts: [], categories: [], transactions: [], settings: { pinHash: null, theme: 'auto' } };
}

document.getElementById('authTabLogin').addEventListener('click', () => setAuthMode('login'));
document.getElementById('authTabRegister').addEventListener('click', () => setAuthMode('register'));

document.getElementById('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const msgEl = document.getElementById('authMessage');
  const submitBtn = document.getElementById('authSubmitBtn');

  msgEl.textContent = '';
  msgEl.classList.remove('ok');
  submitBtn.disabled = true;

  try {
    if (authMode === 'login') {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.user) await enterApp(data.user, true);
    } else {
      const { data, error } = await sb.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session && data.user) {
        await enterApp(data.user, false);
        showToast('Akun berhasil dibuat!');
      } else {
        msgEl.classList.add('ok');
        msgEl.textContent = 'Pendaftaran berhasil! Cek inbox email kamu untuk verifikasi, lalu silakan Masuk.';
        setAuthMode('login');
      }
    }
  } catch (err) {
    msgEl.textContent = err.message || 'Gagal autentikasi.';
  } finally {
    submitBtn.disabled = false;
  }
});

// ---------- CALCULATIONS ----------
function computeAccountBalances() {
  const map = {};
  state.accounts.forEach((a) => { map[a.id] = Number(a.initialBalance) || 0; });
  state.transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income' && map[tx.accountId] !== undefined) {
      map[tx.accountId] += amt;
    } else if (tx.type === 'expense' && map[tx.accountId] !== undefined) {
      map[tx.accountId] -= amt;
    } else if (tx.type === 'transfer') {
      if (map[tx.accountId] !== undefined) map[tx.accountId] -= amt;
      if (map[tx.toAccountId] !== undefined) map[tx.toAccountId] += amt;
    }
  });
  return map;
}

// ---------- RENDER ----------
function txItemHtml(tx, accMap) {
  const accName = accMap[tx.accountId] || 'Akun';
  const toName = accMap[tx.toAccountId] || 'Akun';
  const title = tx.type === 'transfer'
    ? `Transfer: ${escapeHtml(accName)} → ${escapeHtml(toName)}`
    : escapeHtml(tx.note || tx.category || (tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'));
  const dateStr = new Date(tx.date).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  const sign = tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '';
  const sub = tx.type === 'transfer'
    ? dateStr
    : `${escapeHtml(tx.category || 'Lainnya')} · ${escapeHtml(accName)} · ${dateStr}`;

  return `
    <div class="tx-item" data-edit-tx="${tx.id}">
      <div class="tx-left">
        <div class="tx-title">${title}</div>
        <div class="tx-meta">${sub}</div>
      </div>
      <div class="tx-amount ${tx.type}">${sign}${formatRp(tx.amount)}</div>
    </div>
  `;
}

function renderAll() {
  const balances = computeAccountBalances();
  const total = Object.values(balances).reduce((s, v) => s + v, 0);
  document.getElementById('totalBalance').textContent = formatRp(total);

  const curMonth = currentMonthValue();
  let mInc = 0, mExp = 0;
  state.transactions.forEach((tx) => {
    if ((tx.date || '').slice(0, 7) === curMonth) {
      if (tx.type === 'income') mInc += Number(tx.amount) || 0;
      if (tx.type === 'expense') mExp += Number(tx.amount) || 0;
    }
  });
  document.getElementById('monthlyIncome').textContent = formatRp(mInc);
  document.getElementById('monthlyExpense').textContent = formatRp(mExp);

  // Strip akun di Beranda
  document.getElementById('accountStrip').innerHTML = state.accounts.map((a) => `
    <div class="acc-chip">
      <small>${typeLabel(a.type)}</small>
      <div class="acc-name">${escapeHtml(a.name)}</div>
      <div class="acc-bal">${formatRp(balances[a.id] || 0)}</div>
    </div>
  `).join('');

  // List akun di tab Dompet
  document.getElementById('accountList').innerHTML = state.accounts.map((a) => `
    <div class="acc-row" data-edit-acc="${a.id}">
      <div>
        <div class="tx-title">${escapeHtml(a.name)}</div>
        <div class="tx-meta">${typeLabel(a.type)} · Saldo awal: ${formatRp(a.initialBalance)}</div>
      </div>
      <strong>${formatRp(balances[a.id] || 0)}</strong>
    </div>
  `).join('');

  // List kategori di tab Dompet
  const expCats = state.categories.filter((c) => c.type === 'expense');
  const incCats = state.categories.filter((c) => c.type === 'income');
  document.getElementById('expenseCategoryList').innerHTML = expCats.length
    ? expCats.map((c) => `<button type="button" class="cat-pill expense" data-edit-cat="${c.id}">${escapeHtml(c.name)}</button>`).join('')
    : `<span class="muted small">Belum ada kategori pengeluaran.</span>`;
  document.getElementById('incomeCategoryList').innerHTML = incCats.length
    ? incCats.map((c) => `<button type="button" class="cat-pill income" data-edit-cat="${c.id}">${escapeHtml(c.name)}</button>`).join('')
    : `<span class="muted small">Belum ada kategori pemasukan.</span>`;

  // Select rekening
  const accOptions = state.accounts.map((a) => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join('');
  const filterAcc = document.getElementById('filterAccount');
  const prevFilterAcc = filterAcc.value || 'all';
  filterAcc.innerHTML = `<option value="all">Semua Akun</option>` + accOptions;
  filterAcc.value = state.accounts.some((a) => a.id === prevFilterAcc) ? prevFilterAcc : 'all';

  document.getElementById('txAccount').innerHTML = accOptions;
  document.getElementById('txToAccount').innerHTML = accOptions;

  // Select filter kategori
  const filterCat = document.getElementById('filterCategory');
  const prevFilterCat = filterCat.value || 'all';
  const uniqueCatNames = [...new Set([
    ...state.categories.map((c) => c.name),
    ...state.transactions.map((t) => t.category).filter(Boolean)
  ])];
  filterCat.innerHTML = `<option value="all">Semua Kategori</option>` +
    uniqueCatNames.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
  filterCat.value = uniqueCatNames.includes(prevFilterCat) ? prevFilterCat : 'all';

  // Sinkronkan tema & tombol hapus PIN
  document.getElementById('themeSelect').value = state.settings.theme || 'auto';
  document.getElementById('removePinBtn').classList.toggle('hidden', !state.settings.pinHash);

  renderTransactions();
}

function renderTransactions() {
  const accMap = Object.fromEntries(state.accounts.map((a) => [a.id, a.name]));
  const sortedAll = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  const recentList = document.getElementById('recentTxList');
  recentList.innerHTML = sortedAll.length
    ? sortedAll.slice(0, 5).map((tx) => txItemHtml(tx, accMap)).join('')
    : `<div class="empty-state">Belum ada transaksi. Ketuk tombol <strong>+</strong> di bawah untuk mencatat.</div>`;

  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const fType = document.getElementById('filterType').value;
  const fAcc = document.getElementById('filterAccount').value;
  const fCat = document.getElementById('filterCategory').value;
  const fMonth = document.getElementById('filterMonth').value;

  const filtered = sortedAll.filter((tx) => {
    if (fType !== 'all' && tx.type !== fType) return false;
    if (fAcc !== 'all' && tx.accountId !== fAcc && tx.toAccountId !== fAcc) return false;
    if (fCat !== 'all' && (tx.category || '') !== fCat) return false;
    if (fMonth && !(tx.date || '').startsWith(fMonth)) return false;
    if (q) {
      const hay = `${tx.note || ''} ${tx.category || ''} ${tx.amount || ''} ${accMap[tx.accountId] || ''} ${accMap[tx.toAccountId] || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  document.getElementById('txCount').textContent = `${filtered.length} item`;
  document.getElementById('txList').innerHTML = filtered.length
    ? filtered.map((tx) => txItemHtml(tx, accMap)).join('')
    : `<div class="empty-state">Tidak ada transaksi yang cocok dengan filter.</div>`;
}

function populateTxCategoryOptions(type, selectedName = '') {
  const select = document.getElementById('txCategory');
  const cats = state.categories.filter((c) => c.type === type);
  const names = cats.map((c) => c.name);
  if (selectedName && !names.includes(selectedName)) names.push(selectedName);

  select.innerHTML = names.length
    ? names.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('')
    : `<option value="Lainnya">Lainnya</option>`;

  if (selectedName) select.value = selectedName;
}

// ---------- MODALS ----------
function syncTxTypeUI(selectedCat = '') {
  const type = document.querySelector('input[name="txType"]:checked').value;
  document.getElementById('txToAccountWrap').classList.toggle('hidden', type !== 'transfer');
  document.getElementById('txCategoryWrap').classList.toggle('hidden', type === 'transfer');
  document.getElementById('txAccountLabel').textContent = type === 'transfer' ? 'Dari Rekening' : 'Rekening / Dompet';
  if (type !== 'transfer') populateTxCategoryOptions(type, selectedCat);
}

function openTxModal(tx = null) {
  if (!state.accounts.length) {
    showToast('Tambahkan minimal 1 rekening dulu di tab Dompet.');
    return;
  }
  document.getElementById('txModalTitle').textContent = tx ? 'Edit Transaksi' : 'Tambah Transaksi';
  document.getElementById('txId').value = tx ? tx.id : '';
  document.querySelector(`input[name="txType"][value="${tx ? tx.type : 'expense'}"]`).checked = true;
  document.getElementById('txAmount').value = tx ? tx.amount : '';
  document.getElementById('txAccount').value = tx ? tx.accountId : state.accounts[0].id;
  document.getElementById('txToAccount').value = tx && tx.toAccountId ? tx.toAccountId : (state.accounts[1]?.id || state.accounts[0].id);
  document.getElementById('txDate').value = tx ? toDatetimeLocal(tx.date) : toDatetimeLocal();
  document.getElementById('txNote').value = tx ? (tx.note || '') : '';
  document.getElementById('deleteTxBtn').classList.toggle('hidden', !tx);
  syncTxTypeUI(tx ? (tx.category || '') : '');
  document.getElementById('txModal').classList.remove('hidden');
}

function openAccountModal(acc = null) {
  document.getElementById('accountModalTitle').textContent = acc ? 'Edit Rekening' : 'Tambah Rekening';
  document.getElementById('accId').value = acc ? acc.id : '';
  document.getElementById('accName').value = acc ? acc.name : '';
  document.getElementById('accType').value = acc ? acc.type : 'bank';
  document.getElementById('accInitial').value = acc ? acc.initialBalance : 0;
  document.getElementById('deleteAccountBtn').classList.toggle('hidden', !acc);
  document.getElementById('accountModal').classList.remove('hidden');
}

function openCategoryModal(cat = null, defaultType = 'expense') {
  document.getElementById('categoryModalTitle').textContent = cat ? 'Edit Kategori' : 'Tambah Kategori';
  document.getElementById('catId').value = cat ? cat.id : '';
  document.getElementById('catName').value = cat ? cat.name : '';
  document.getElementById('catType').value = cat ? cat.type : defaultType;
  document.getElementById('deleteCategoryBtn').classList.toggle('hidden', !cat);
  document.getElementById('categoryModal').classList.remove('hidden');
}

// ---------- PIN ----------
function openPinScreen(mode) {
  pinMode = mode;
  pinBuffer = '';
  pinFirstEntry = '';
  document.getElementById('pinError').textContent = '';
  document.getElementById('pinTitle').textContent = mode === 'set' ? 'Buat PIN Baru' : 'Masukkan PIN';
  document.getElementById('pinSubtitle').textContent = mode === 'set' ? 'Masukkan 4 digit angka' : 'Masukkan PIN pribadi untuk membuka DompetKu';
  updatePinDots();
  document.getElementById('pinScreen').classList.remove('hidden');
}

function updatePinDots() {
  document.querySelectorAll('#pinDots span').forEach((dot, i) => {
    dot.classList.toggle('filled', i < pinBuffer.length);
  });
}

async function handlePinComplete() {
  if (pinMode === 'unlock') {
    const h = await hashPin(pinBuffer);
    if (h === state.settings.pinHash) {
      document.getElementById('pinScreen').classList.add('hidden');
      pinBuffer = '';
    } else {
      document.getElementById('pinError').textContent = 'PIN salah, coba lagi.';
      pinBuffer = '';
      updatePinDots();
    }
  } else if (pinMode === 'set') {
    if (!pinFirstEntry) {
      pinFirstEntry = pinBuffer;
      pinBuffer = '';
      updatePinDots();
      document.getElementById('pinTitle').textContent = 'Konfirmasi PIN';
      document.getElementById('pinSubtitle').textContent = 'Ulangi 4 digit PIN yang sama';
    } else if (pinFirstEntry === pinBuffer) {
      state.settings.pinHash = await hashPin(pinBuffer);
      saveCache();
      await saveSettingsToCloud();
      renderAll();
      document.getElementById('pinScreen').classList.add('hidden');
      showToast('PIN berhasil diaktifkan.');
    } else {
      pinFirstEntry = '';
      pinBuffer = '';
      updatePinDots();
      document.getElementById('pinTitle').textContent = 'Buat PIN Baru';
      document.getElementById('pinError').textContent = 'PIN tidak cocok, ulangi.';
    }
  }
}

// ---------- EVENTS ----------
function switchTab(tabId) {
  document.querySelectorAll('.tab-view').forEach((t) => t.classList.toggle('active', t.id === tabId));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
  const meta = TAB_HEADERS[tabId];
  if (meta) {
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSubtitle').textContent = meta.subtitle;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});
document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab));
});

document.getElementById('fabAddTx').addEventListener('click', () => openTxModal());
document.getElementById('openAddAccountBtn').addEventListener('click', () => openAccountModal());
document.getElementById('openAddCategoryBtn').addEventListener('click', () => {
  quickAddFromTx = false;
  openCategoryModal(null, 'expense');
});
document.getElementById('quickAddCatBtn').addEventListener('click', () => {
  const activeType = document.querySelector('input[name="txType"]:checked').value;
  quickAddFromTx = true;
  openCategoryModal(null, activeType === 'income' ? 'income' : 'expense');
});

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).classList.add('hidden');
    if (btn.dataset.close === 'categoryModal') quickAddFromTx = false;
  });
});

document.querySelectorAll('input[name="txType"]').forEach((r) => r.addEventListener('change', () => syncTxTypeUI()));

// Sinkronisasi & Logout
document.getElementById('syncBtn').addEventListener('click', () => syncFromCloud({ showFeedback: true }));
document.getElementById('manualSyncBtn').addEventListener('click', () => syncFromCloud({ showFeedback: true }));
document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (!confirm('Keluar dari akun ini?')) return;
  await sb.auth.signOut();
  exitAppToAuth();
});

// Tema
document.getElementById('themeSelect').addEventListener('change', async (e) => {
  state.settings.theme = e.target.value;
  saveCache();
  applyTheme(state.settings.theme);
  await saveSettingsToCloud();
  showToast('Tema diperbarui.');
});
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
  if ((state.settings.theme || 'auto') === 'auto') applyTheme('auto');
});

// Filter & search
['searchInput', 'filterType', 'filterAccount', 'filterCategory', 'filterMonth'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderTransactions);
  document.getElementById(id).addEventListener('change', renderTransactions);
});
document.getElementById('resetFilterBtn').addEventListener('click', () => {
  document.getElementById('searchInput').value = '';
  document.getElementById('filterType').value = 'all';
  document.getElementById('filterAccount').value = 'all';
  document.getElementById('filterCategory').value = 'all';
  document.getElementById('filterMonth').value = '';
  renderTransactions();
});

// Edit transaksi, rekening, kategori
['recentTxList', 'txList'].forEach((listId) => {
  document.getElementById(listId).addEventListener('click', (e) => {
    const item = e.target.closest('[data-edit-tx]');
    if (!item) return;
    const tx = state.transactions.find((t) => t.id === item.dataset.editTx);
    if (tx) openTxModal(tx);
  });
});

document.getElementById('accountList').addEventListener('click', (e) => {
  const item = e.target.closest('[data-edit-acc]');
  if (!item) return;
  const acc = state.accounts.find((a) => a.id === item.dataset.editAcc);
  if (acc) openAccountModal(acc);
});

['expenseCategoryList', 'incomeCategoryList'].forEach((listId) => {
  document.getElementById(listId).addEventListener('click', (e) => {
    const pill = e.target.closest('[data-edit-cat]');
    if (!pill) return;
    const cat = state.categories.find((c) => c.id === pill.dataset.editCat);
    if (cat) {
      quickAddFromTx = false;
      openCategoryModal(cat);
    }
  });
});

// Simpan transaksi ke Supabase
document.getElementById('txForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('txId').value || genId('tx');
  const type = document.querySelector('input[name="txType"]:checked').value;
  const amount = Number(document.getElementById('txAmount').value);
  const accountId = document.getElementById('txAccount').value;
  const toAccountId = type === 'transfer' ? document.getElementById('txToAccount').value : null;

  if (type === 'transfer' && accountId === toAccountId) {
    showToast('Rekening tujuan harus berbeda.');
    return;
  }

  const dbRow = {
    id,
    user_id: currentUser.id,
    type,
    amount,
    account_id: accountId,
    to_account_id: toAccountId,
    category: type === 'transfer' ? 'Transfer' : (document.getElementById('txCategory').value || 'Lainnya'),
    tx_date: document.getElementById('txDate').value,
    note: document.getElementById('txNote').value.trim()
  };

  const { error } = await sb.from('transactions').upsert(dbRow);
  if (error) {
    showToast('Gagal menyimpan transaksi: ' + error.message);
    return;
  }

  const localItem = dbToTx(dbRow);
  const idx = state.transactions.findIndex((t) => t.id === id);
  if (idx !== -1) state.transactions[idx] = localItem;
  else state.transactions.push(localItem);

  saveCache();
  renderAll();
  document.getElementById('txModal').classList.add('hidden');
  showToast(idx !== -1 ? 'Transaksi diperbarui.' : 'Transaksi ditambahkan.');
});

document.getElementById('deleteTxBtn').addEventListener('click', async () => {
  const id = document.getElementById('txId').value;
  if (!id || !confirm('Hapus transaksi ini?')) return;
  const { error } = await sb.from('transactions').delete().eq('id', id);
  if (error) {
    showToast('Gagal menghapus: ' + error.message);
    return;
  }
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveCache();
  renderAll();
  document.getElementById('txModal').classList.add('hidden');
  showToast('Transaksi dihapus.');
});

// Simpan rekening ke Supabase
document.getElementById('accountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('accId').value || genId('acc');
  const dbRow = {
    id,
    user_id: currentUser.id,
    name: document.getElementById('accName').value.trim(),
    type: document.getElementById('accType').value,
    initial_balance: Number(document.getElementById('accInitial').value) || 0
  };

  const { error } = await sb.from('accounts').upsert(dbRow);
  if (error) {
    showToast('Gagal menyimpan rekening: ' + error.message);
    return;
  }

  const localItem = dbToAcc(dbRow);
  const idx = state.accounts.findIndex((a) => a.id === id);
  if (idx !== -1) state.accounts[idx] = localItem;
  else state.accounts.push(localItem);

  saveCache();
  renderAll();
  document.getElementById('accountModal').classList.add('hidden');
  showToast(idx !== -1 ? 'Rekening diperbarui.' : 'Rekening ditambahkan.');
});

document.getElementById('deleteAccountBtn').addEventListener('click', async () => {
  const id = document.getElementById('accId').value;
  const used = state.transactions.some((t) => t.accountId === id || t.toAccountId === id);
  if (used) {
    showToast('Tidak bisa hapus rekening yang masih dipakai transaksi.');
    return;
  }
  if (!confirm('Hapus rekening ini?')) return;
  const { error } = await sb.from('accounts').delete().eq('id', id);
  if (error) {
    showToast('Gagal menghapus: ' + error.message);
    return;
  }
  state.accounts = state.accounts.filter((a) => a.id !== id);
  saveCache();
  renderAll();
  document.getElementById('accountModal').classList.add('hidden');
  showToast('Rekening dihapus.');
});

// Simpan & hapus kategori ke Supabase
document.getElementById('categoryForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('catId').value;
  const name = document.getElementById('catName').value.trim();
  const type = document.getElementById('catType').value;
  if (!name) return;

  const duplicate = state.categories.some(
    (c) => c.id !== id && c.type === type && c.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    showToast('Kategori dengan nama tersebut sudah ada.');
    return;
  }

  const finalId = id || genId('cat');
  const dbRow = { id: finalId, user_id: currentUser.id, name, type };
  const { error } = await sb.from('categories').upsert(dbRow);
  if (error) {
    showToast('Gagal menyimpan kategori: ' + error.message);
    return;
  }

  if (id) {
    const idx = state.categories.findIndex((c) => c.id === id);
    if (idx !== -1) {
      const oldName = state.categories[idx].name;
      const oldType = state.categories[idx].type;
      state.categories[idx] = { id, name, type };
      if (oldName !== name) {
        await sb.from('transactions').update({ category: name }).eq('type', oldType).eq('category', oldName);
        state.transactions.forEach((tx) => {
          if (tx.type === oldType && tx.category === oldName) tx.category = name;
        });
      }
    }
    showToast('Kategori diperbarui.');
  } else {
    state.categories.push({ id: finalId, name, type });
    showToast('Kategori ditambahkan.');
  }

  saveCache();
  renderAll();
  if (quickAddFromTx) {
    quickAddFromTx = false;
    document.querySelector(`input[name="txType"][value="${type}"]`).checked = true;
    syncTxTypeUI(name);
  }
  document.getElementById('categoryModal').classList.add('hidden');
});

document.getElementById('deleteCategoryBtn').addEventListener('click', async () => {
  const id = document.getElementById('catId').value;
  if (!id || !confirm('Hapus kategori ini? (Transaksi lama tetap tersimpan)')) return;
  const { error } = await sb.from('categories').delete().eq('id', id);
  if (error) {
    showToast('Gagal menghapus: ' + error.message);
    return;
  }
  state.categories = state.categories.filter((c) => c.id !== id);
  saveCache();
  renderAll();
  document.getElementById('categoryModal').classList.add('hidden');
  showToast('Kategori dihapus.');
});

// PIN controls
document.getElementById('setPinBtn').addEventListener('click', () => openPinScreen('set'));
document.getElementById('lockNowBtn').addEventListener('click', () => {
  if (!state.settings.pinHash) {
    showToast('Aktifkan PIN dulu di tab Setelan.');
    return;
  }
  openPinScreen('unlock');
});
document.getElementById('removePinBtn').addEventListener('click', async () => {
  if (!confirm('Nonaktifkan kunci PIN?')) return;
  state.settings.pinHash = null;
  saveCache();
  await saveSettingsToCloud();
  renderAll();
  showToast('PIN dihapus.');
});

document.querySelector('.numpad').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.num !== undefined && pinBuffer.length < 4) {
    pinBuffer += btn.dataset.num;
    document.getElementById('pinError').textContent = '';
    updatePinDots();
    if (pinBuffer.length === 4) handlePinComplete();
  } else if (btn.dataset.action === 'clear') {
    pinBuffer = '';
    updatePinDots();
  } else if (btn.dataset.action === 'back') {
    pinBuffer = pinBuffer.slice(0, -1);
    updatePinDots();
  }
});

// Backup & Restore JSON ke Cloud
document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dompetku-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('File backup diunduh.');
});

document.getElementById('importInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file || !currentUser) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.accounts) || !Array.isArray(data.transactions)) {
        throw new Error('Format tidak valid');
      }

      const accRows = data.accounts.map((a) => ({
        id: a.id || genId('acc'),
        user_id: currentUser.id,
        name: a.name,
        type: a.type,
        initial_balance: Number(a.initialBalance) || 0
      }));
      if (accRows.length) await sb.from('accounts').upsert(accRows);

      if (Array.isArray(data.categories) && data.categories.length) {
        const catRows = data.categories.map((c) => ({
          id: c.id || genId('cat'),
          user_id: currentUser.id,
          name: c.name,
          type: c.type
        }));
        await sb.from('categories').upsert(catRows);
      }

      const txRows = data.transactions.map((t) => ({
        id: t.id || genId('tx'),
        user_id: currentUser.id,
        type: t.type,
        amount: Number(t.amount) || 0,
        account_id: t.accountId,
        to_account_id: t.toAccountId || null,
        category: t.category || 'Lainnya',
        tx_date: t.date,
        note: t.note || ''
      }));
      if (txRows.length) await sb.from('transactions').upsert(txRows);

      await syncFromCloud();
      showToast('Data backup berhasil diimpor ke cloud.');
    } catch {
      showToast('File backup tidak valid atau gagal impor.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// ---------- INIT ----------
(async function init() {
  applyTheme('auto');
  const { data: { session } } = await sb.auth.getSession();
  if (session && session.user) {
    await enterApp(session.user, true);
  } else {
    exitAppToAuth();
  }
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
