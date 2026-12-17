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
  document.getElementById('app').classList
