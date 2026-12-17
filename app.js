// ---------- KONFIGURASI SUPABASE ----------
const SUPABASE_URL = 'https://wtudhxmbmwviuqfzieua.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hn-vWqcdSvJZ9lD26sMlXg_vjv6bOoN';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const CACHE_KEY_PREFIX = 'dompetku_cloud_cache_';
const CAT_ICON_KEY_PREFIX = 'dompetku_cat_icons_';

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

// ---------- IKON SVG KATEGORI ----------
const ICON_PATHS = {
  auto: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/>',
  food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  fuel: '<line x1="3" x2="15" y1="22" y2="22"/><line x1="4" x2="14" y1="9" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  game: '<line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/>',
  health: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  edu: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  money: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  transfer: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'
};

const ICON_PICKER_OPTIONS = [
  ['auto', 'Auto'], ['food', 'Makan'], ['coffee', 'Kopi'], ['car', 'Transp'],
  ['fuel', 'Bensin'], ['bag', 'Belanja'], ['bolt', 'Tagihan'], ['game', 'Hiburan'],
  ['health', 'Sehat'], ['home', 'Rumah'], ['edu', 'Didik'], ['money', 'Gaji'],
  ['gift', 'Bonus'], ['tag', 'Lain']
];

function svgIcon(key, size = 18) {
  const path = ICON_PATHS[key] || ICON_PATHS.tag;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}

function getCatIconMap() {
  if (!currentUser) return {};
  try { return JSON.parse(localStorage.getItem(CAT_ICON_KEY_PREFIX + currentUser.id) || '{}'); }
  catch { return {}; }
}

function setCatIconOverride(catName, type, iconKey) {
  if (!currentUser) return;
  const map = getCatIconMap();
  const key = `${type}:${catName.toLowerCase()}`;
  if (!iconKey || iconKey === 'auto') delete map[key];
  else map[key] = iconKey;
  localStorage.setItem(CAT_ICON_KEY_PREFIX + currentUser.id, JSON.stringify(map));
}

function resolveCategoryIconKey(catName, type = 'expense') {
  const name = (catName || '').toLowerCase();
  const map = getCatIconMap();
  const override = map[`${type}:${name}`];
  if (override && ICON_PATHS[override]) return override;

  if (type === 'transfer' || name.includes('transfer') || name.includes('top up') || name.includes('tarik')) return 'transfer';
  if (/kopi|coffee|cafe|minum|teh|boba/.test(name)) return 'coffee';
  if (/makan|kuliner|resto|snack|sarapan|nasi|mie|bakso/.test(name)) return 'food';
  if (/bensin|pertamax|pertalite|bbm|spbu/.test(name)) return 'fuel';
  if (/transport|ojol|gojek|grab|parkir|tol|kereta|bus|taxi|motor|mobil/.test(name)) return 'car';
  if (/belanja|shop|baju|mall|grocer|pasar|mart|shopee|tokped/.test(name)) return 'bag';
  if (/tagihan|listrik|pln|air|pdam|wifi|internet|pulsa|kuota|cicil|admin/.test(name)) return 'bolt';
  if (/hiburan|game|nonton|bioskop|netflix|spotify|wisata|libur/.test(name)) return 'game';
  if (/sehat|obat|dokter|rs|apotik|gym|olahraga/.test(name)) return 'health';
  if (/rumah|kos|kontrak|sewa/.test(name)) return 'home';
  if (/kuliah|buku|kursus|sekolah|pendidikan/.test(name)) return 'edu';
  if (/bonus|hadiah|gift|thr|angpao/.test(name)) return 'gift';
  if (/gaji|salary|upah|pendapatan|jual|freelance|profit|dividen/.test(name)) return 'money';
  return 'tag';
}

// ---------- BADGE LOGO REKENING OTOMATIS ----------
const ACCOUNT_BRANDS = [
  { match: /bca/, label: 'BCA', bg: '#005baa' },
  { match: /bri/, label: 'BRI', bg: '#00529c' },
  { match: /bni/, label: 'BNI', bg: '#f15a24' },
  { match: /mandiri|livin/, label: 'MDR', bg: '#003d79' },
  { match: /jago/, label: 'JGO', bg: '#f97316' },
  { match: /seabank|sea bank/, label: 'SEA', bg: '#ee4d2d' },
  { match: /bsi/, label: 'BSI', bg: '#00a39d' },
  { match: /cimb/, label: 'CMB', bg: '#790008' },
  { match: /permata/, label: 'PMT', bg: '#15803d' },
  { match: /blu/, label: 'BLU', bg: '#0284c7' },
  { match: /gopay|go-pay/, label: 'GP', bg: '#00aed6' },
  { match: /ovo/, label: 'OVO', bg: '#4c3494' },
  { match: /dana/, label: 'DNA', bg: '#118eea' },
  { match: /shopeepay|spay|shopee/, label: 'SPY', bg: '#ee4d2d' },
  { match: /linkaja/, label: 'LKA', bg: '#dc2626' },
  { match: /cash|tunai|dompet/, label: 'CASH', bg: '#059669', isIcon: true }
];

function accountBadgeHtml(acc, sizeClass = '') {
  const name = (acc?.name || '').trim();
  const low = name.toLowerCase();
  const brand = ACCOUNT_BRANDS.find((b) => b.match.test(low));
  if (brand) {
    const content = brand.isIcon ? svgIcon('money', sizeClass ? 20 : 17) : brand.label;
    return `<span class="acc-badge ${sizeClass}" style="background:${brand.bg}">${content}</span>`;
  }
  const fallbackBg = acc?.type === 'bank' ? '#2563eb' : acc?.type === 'ewallet' ? '#7c3aed' : '#059669';
  const initials = name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || 'ACC';
  return `<span class="acc-badge ${sizeClass}" style="background:${fallbackBg}">${escapeHtml(initials)}</span>`;
}

// ---------- STATE ----------
let currentUser = null;
let authMode = 'login';
let pinMode = 'unlock';
let pinBuffer = '';
let pinFirstEntry = '';
let quickAddFromTx = false;
let transferMode = 'transfer'; // 'transfer' | 'topup' | 'cashout'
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
    return raw ? JSON.parse(raw) : null;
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
  return 'Rp ' + Math.round(Number(num) || 0).toLocaleString('id-ID');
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

    if (!accounts.length && !transactions.length) {
      const seedAcc = DEFAULT_ACCOUNTS.map((a) => ({
        id: genId('acc'), user_id: currentUser.id, name: a.name, type: a.type, initial_balance: a.initialBalance
      }));
      const { data: insertedAcc } = await sb.from('accounts').insert(seedAcc).select();
      if (insertedAcc) accounts = insertedAcc.map(dbToAcc);
    }

    if (!categories.length) {
      const seedCat = DEFAULT_CATEGORIES.map((c) => ({
        id: genId('cat'), user_id: currentUser.id, name: c.name, type: c.type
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

    if (checkPinOnInit && state.settings.pinHash) openPinScreen('unlock');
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
    if (tx.type === 'income' && map[tx.accountId] !== undefined) map[tx.accountId] += amt;
    else if (tx.type === 'expense' && map[tx.accountId] !== undefined) map[tx.accountId] -= amt;
    else if (tx.type === 'transfer') {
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
    ? (tx.note ? `${escapeHtml(tx.note)}` : `Transfer: ${escapeHtml(accName)} → ${escapeHtml(toName)}`)
    : escapeHtml(tx.note || tx.category || (tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran'));
  const dateStr = new Date(tx.date).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  const sign = tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '';
  const sub = tx.type === 'transfer'
    ? `${escapeHtml(accName)} → ${escapeHtml(toName)} · ${dateStr}`
    : `${escapeHtml(tx.category || 'Lainnya')} · ${escapeHtml(accName)} · ${dateStr}`;
  const iconKey = resolveCategoryIconKey(tx.category || tx.note, tx.type);

  return `
    <div class="tx-item" data-edit-tx="${tx.id}">
      <div class="tx-row-left">
        <span class="tx-ico-badge ${tx.type}">${svgIcon(iconKey, 18)}</span>
        <div class="tx-left">
          <div class="tx-title">${title}</div>
          <div class="tx-meta">${sub}</div>
        </div>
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

  // Strip akun di Beranda dengan badge logo otomatis
  document.getElementById('accountStrip').innerHTML = state.accounts.map((a) => `
    <div class="acc-chip">
      <div class="acc-chip-head">
        ${accountBadgeHtml(a)}
        <div>
          <div class="acc-name">${escapeHtml(a.name)}</div>
          <small>${typeLabel(a.type)}</small>
        </div>
      </div>
      <div class="acc-bal">${formatRp(balances[a.id] || 0)}</div>
    </div>
  `).join('');

  // List akun di tab Dompet
  document.getElementById('accountList').innerHTML = state.accounts.map((a) => `
    <div class="acc-row" data-edit-acc="${a.id}">
      <div class="acc-row-left">
        ${accountBadgeHtml(a, 'lg')}
        <div>
          <div class="tx-title">${escapeHtml(a.name)}</div>
          <div class="tx-meta">${typeLabel(a.type)} · Saldo awal: ${formatRp(a.initialBalance)}</div>
        </div>
      </div>
      <strong>${formatRp(balances[a.id] || 0)}</strong>
    </div>
  `).join('');

  // List kategori di tab Dompet dengan ikon SVG
  const renderCatPill = (c) => `
    <button type="button" class="cat-pill ${c.type}" data-edit-cat="${c.id}">
      <span class="cat-pill-ico">${svgIcon(resolveCategoryIconKey(c.name, c.type), 13)}</span>
      <span>${escapeHtml(c.name)}</span>
    </button>
  `;
  const expCats = state.categories.filter((c) => c.type === 'expense');
  const incCats = state.categories.filter((c) => c.type === 'income');
  document.getElementById('expenseCategoryList').innerHTML = expCats.length
    ? expCats.map(renderCatPill).join('')
    : `<span class="muted small">Belum ada kategori pengeluaran.</span>`;
  document.getElementById('incomeCategoryList').innerHTML = incCats.length
    ? incCats.map(renderCatPill).join('')
    : `<span class="muted small">Belum ada kategori pemasukan.</span>`;

  // Select rekening
  const accOptions = state.accounts.map((a) => `<option value="${a.id}">${escapeHtml(a.name)} (${typeLabel(a.type)})</option>`).join('');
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
    uniqueCatNames.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
  filterCat.value = uniqueCatNames.includes(prevFilterCat) ? prevFilterCat : 'all';

  document.getElementById('themeSelect').value = state.settings.theme || 'auto';
  document.getElementById('removePinBtn').classList.toggle('hidden', !state.settings.pinHash);

  renderTransactions();
}

function renderTransactions() {
  const accMap = Object.fromEntries(state.accounts.map((a) => [a.id, a.name]));
  const sortedAll = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  document.getElementById('recentTxList').innerHTML = sortedAll.length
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

// ---------- ICON PICKER RENDER ----------
function renderIconPicker(selectedKey = 'auto') {
  const container = document.getElementById('catIconPicker');
  container.innerHTML = ICON_PICKER_OPTIONS.map(([key, label]) => `
    <button type="button" class="icon-pick-btn ${key === selectedKey ? 'active' : ''}" data-pick-icon="${key}">
      ${svgIcon(key, 17)}
      <span>${label}</span>
    </button>
  `).join('');
  document.getElementById('catIcon').value = selectedKey;
}

// ---------- TRANSFER QUICK MODES ----------
function applyTransferMode(mode, isUserClick = false) {
  transferMode = mode;
  document.querySelectorAll('#transferQuickChips .quick-chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tmode === mode);
  });

  const fromSel = document.getElementById('txAccount');
  const toSel = document.getElementById('txToAccount');
  const noteInput = document.getElementById('txNote');

  if (mode === 'topup') {
    document.getElementById('txAccountLabel').textContent = 'Dari Rekening (Sumber)';
    document.getElementById('txToAccountLabel').textContent = 'Ke E-Wallet Tujuan';
    if (isUserClick) {
      const bank = state.accounts.find((a) => a.type === 'bank') || state.accounts[0];
      const ewallet = state.accounts.find((a) => a.type === 'ewallet') || state.accounts.find((a) => a.id !== bank?.id);
      if (bank) fromSel.value = bank.id;
      if (ewallet) toSel.value = ewallet.id;
      if (!noteInput.value || /^(Top Up|Tarik Tunai|Transfer)/i.test(noteInput.value)) {
        noteInput.value = `Top Up ${ewallet ? ewallet.name : 'E-Wallet'}`;
      }
    }
  } else if (mode === 'cashout') {
    document.getElementById('txAccountLabel').textContent = 'Dari Bank / E-Wallet';
    document.getElementById('txToAccountLabel').textContent = 'Masuk ke Rekening Tunai';
    if (isUserClick) {
      const cash = state.accounts.find((a) => a.type === 'cash');
      const source = state.accounts.find((a) => a.type === 'bank') || state.accounts.find((a) => a.id !== cash?.id) || state.accounts[0];
      if (source) fromSel.value = source.id;
      if (cash) toSel.value = cash.id;
      if (!noteInput.value || /^(Top Up|Tarik Tunai|Transfer)/i.test(noteInput.value)) {
        noteInput.value = `Tarik Tunai dari ${source ? source.name : 'Rekening'}`;
      }
    }
  } else {
    document.getElementById('txAccountLabel').textContent = 'Dari Rekening';
    document.getElementById('txToAccountLabel').textContent = 'Ke Rekening Tujuan';
    if (isUserClick && /^(Top Up|Tarik Tunai)/i.test(noteInput.value)) {
      noteInput.value = '';
    }
  }
}

// ---------- MODALS ----------
function syncTxTypeUI(selectedCat = '') {
  const type = document.querySelector('input[name="txType"]:checked').value;
  const isTransfer = type === 'transfer';
  const isEditing = !!document.getElementById('txId').value;

  document.getElementById('transferQuickWrap').classList.toggle('hidden', !isTransfer);
  document.getElementById('txToAccountWrap').classList.toggle('hidden', !isTransfer);
  document.getElementById('txAdminFeeWrap').classList.toggle('hidden', !isTransfer || isEditing);
  document.getElementById('txCategoryWrap').classList.toggle('hidden', isTransfer);

  if (isTransfer) {
    applyTransferMode(transferMode, false);
  } else {
    document.getElementById('txAccountLabel').textContent = 'Rekening / Dompet';
    populateTxCategoryOptions(type, selectedCat);
  }
}

function openTxModal(tx = null) {
  if (!state.accounts.length) {
    showToast('Tambahkan minimal 1 rekening dulu di tab Dompet.');
    return;
  }
  transferMode = 'transfer';
  document.getElementById('txModalTitle').textContent = tx ? 'Edit Transaksi' : 'Tambah Transaksi';
  document.getElementById('txId').value = tx ? tx.id : '';
  document.querySelector(`input[name="txType"][value="${tx ? tx.type : 'expense'}"]`).checked = true;
  document.getElementById('txAmount').value = tx ? tx.amount : '';
  document.getElementById('txAdminFee').value = '';
  document.getElementById('txAccount').value = tx ? tx.accountId : state.accounts[0].id;
  document.getElementById('txToAccount').value = tx && tx.toAccountId ? tx.toAccountId : (state.accounts[1]?.id || state.accounts[0].id);
  document.getElementById('txDate').value = tx ? toDatetimeLocal(tx.date) : toDatetimeLocal();
  document.getElementById('txNote').value = tx ? (tx.note || '') : '';
  document.getElementById('deleteTxBtn').classList.toggle('hidden', !tx);
  if (tx && tx.type === 'transfer') {
    const n = (tx.note || '').toLowerCase();
    transferMode = n.includes('top up') ? 'topup' : n.includes('tarik') ? 'cashout' : 'transfer';
  }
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
  const existingOverride = cat ? (getCatIconMap()[`${cat.type}:${cat.name.toLowerCase()}`] || 'auto') : 'auto';
  renderIconPicker(existingOverride);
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

document.querySelectorAll('.nav-btn').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
document.querySelectorAll('[data-jump-tab]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab)));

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

document.getElementById('transferQuickChips').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tmode]');
  if (!btn) return;
  applyTransferMode(btn.dataset.tmode, true);
});

document.getElementById('catIconPicker').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pick-icon]');
  if (!btn) return;
  renderIconPicker(btn.dataset.pickIcon);
});

document.getElementById('syncBtn').addEventListener('click', () => syncFromCloud({ showFeedback: true }));
document.getElementById('manualSyncBtn').addEventListener('click', () => syncFromCloud({ showFeedback: true }));
document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (!confirm('Keluar dari akun ini?')) return;
  await sb.auth.signOut();
  exitAppToAuth();
});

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

// Simpan Transaksi (termasuk Transfer / Top Up / Tarik Tunai + Biaya Admin)
document.getElementById('txForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const existingId = document.getElementById('txId').value;
  const id = existingId || genId('tx');
  const type = document.querySelector('input[name="txType"]:checked').value;
  const amount = Number(document.getElementById('txAmount').value);
  const accountId = document.getElementById('txAccount').value;
  const toAccountId = type === 'transfer' ? document.getElementById('txToAccount').value : null;
  const txDate = document.getElementById('txDate').value;
  const adminFee = type === 'transfer' && !existingId ? (Number(document.getElementById('txAdminFee').value) || 0) : 0;

  if (type === 'transfer' && accountId === toAccountId) {
    showToast('Rekening tujuan harus berbeda.');
    return;
  }

  let category = type === 'transfer'
    ? (transferMode === 'topup' ? 'Top Up' : transferMode === 'cashout' ? 'Tarik Tunai' : 'Transfer')
    : (document.getElementById('txCategory').value || 'Lainnya');
  let note = document.getElementById('txNote').value.trim();

  const dbRow = {
    id, user_id: currentUser.id, type, amount,
    account_id: accountId, to_account_id: toAccountId,
    category, tx_date: txDate, note
  };

  const rowsToSave = [dbRow];
  if (adminFee > 0) {
    rowsToSave.push({
      id: genId('tx'),
      user_id: currentUser.id,
      type: 'expense',
      amount: adminFee,
      account_id: accountId,
      to_account_id: null,
      category: 'Tagihan',
      tx_date: txDate,
      note: `Biaya Admin ${category}${note ? ` (${note})` : ''}`
    });
  }

  const { error } = await sb.from('transactions').upsert(rowsToSave);
  if (error) {
    showToast('Gagal menyimpan transaksi: ' + error.message);
    return;
  }

  rowsToSave.forEach((row) => {
    const localItem = dbToTx(row);
    const idx = state.transactions.findIndex((t) => t.id === row.id);
    if (idx !== -1) state.transactions[idx] = localItem;
    else state.transactions.push(localItem);
  });

  saveCache();
  renderAll();
  document.getElementById('txModal').classList.add('hidden');
  showToast(existingId ? 'Transaksi diperbarui.' : adminFee > 0 ? 'Transaksi & biaya admin dicatat.' : 'Transaksi ditambahkan.');
});

document.getElementById('deleteTxBtn').addEventListener('click', async () => {
  const id = document.getElementById('txId').value;
  if (!id || !confirm('Hapus transaksi ini?')) return;
  const { error } = await sb.from('transactions').delete().eq('id', id);
  if (error) { showToast('Gagal menghapus: ' + error.message); return; }
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveCache();
  renderAll();
  document.getElementById('txModal').classList.add('hidden');
  showToast('Transaksi dihapus.');
});

// Simpan & Hapus Rekening
document.getElementById('accountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('accId').value || genId('acc');
  const dbRow = {
    id, user_id: currentUser.id,
    name: document.getElementById('accName').value.trim(),
    type: document.getElementById('accType').value,
    initial_balance: Number(document.getElementById('accInitial').value) || 0
  };
  const { error } = await sb.from('accounts').upsert(dbRow);
  if (error) { showToast('Gagal menyimpan rekening: ' + error.message); return; }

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
  if (state.transactions.some((t) => t.accountId === id || t.toAccountId === id)) {
    showToast('Tidak bisa hapus rekening yang masih dipakai transaksi.');
    return;
  }
  if (!confirm('Hapus rekening ini?')) return;
  const { error } = await sb.from('accounts').delete().eq('id', id);
  if (error) { showToast('Gagal menghapus: ' + error.message); return; }
  state.accounts = state.accounts.filter((a) => a.id !== id);
  saveCache();
  renderAll();
  document.getElementById('accountModal').classList.add('hidden');
  showToast('Rekening dihapus.');
});

// Simpan & Hapus Kategori (+ Ikon Manual / Auto)
document.getElementById('categoryForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('catId').value;
  const name = document.getElementById('catName').value.trim();
  const type = document.getElementById('catType').value;
  const chosenIcon = document.getElementById('catIcon').value || 'auto';
  if (!name) return;

  if (state.categories.some((c) => c.id !== id && c.type === type && c.name.toLowerCase() === name.toLowerCase())) {
    showToast('Kategori dengan nama tersebut sudah ada.');
    return;
  }

  const finalId = id || genId('cat');
  const { error } = await sb.from('categories').upsert({ id: finalId, user_id: currentUser.id, name, type });
  if (error) { showToast('Gagal menyimpan kategori: ' + error.message); return; }

  if (id) {
    const idx = state.categories.findIndex((c) => c.id === id);
    if (idx !== -1) {
      const oldName = state.categories[idx].name;
      const oldType = state.categories[idx].type;
      state.categories[idx] = { id, name, type };
      if (oldName !== name || oldType !== type) {
        setCatIconOverride(oldName, oldType, 'auto');
        await sb.from('transactions').update({ category: name }).eq('type', oldType).eq('category', oldName);
        state.transactions.forEach((tx) => { if (tx.type === oldType && tx.category === oldName) tx.category = name; });
      }
    }
    showToast('Kategori diperbarui.');
  } else {
    state.categories.push({ id: finalId, name, type });
    showToast('Kategori ditambahkan.');
  }

  setCatIconOverride(name, type, chosenIcon);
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
  if (error) { showToast('Gagal menghapus: ' + error.message); return; }
  state.categories = state.categories.filter((c) => c.id !== id);
  saveCache();
  renderAll();
  document.getElementById('categoryModal').classList.add('hidden');
  showToast('Kategori dihapus.');
});

// PIN controls
document.getElementById('setPinBtn').addEventListener('click', () => openPinScreen('set'));
document.getElementById('lockNowBtn').addEventListener('click', () => {
  if (!state.settings.pinHash) { showToast('Aktifkan PIN dulu di tab Setelan.'); return; }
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

// Backup & Restore JSON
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
      if (!Array.isArray(data.accounts) || !Array.isArray(data.transactions)) throw new Error('Format tidak valid');
      if (data.accounts.length) {
        await sb.from('accounts').upsert(data.accounts.map((a) => ({
          id: a.id || genId('acc'), user_id: currentUser.id, name: a.name, type: a.type, initial_balance: Number(a.initialBalance) || 0
        })));
      }
      if (Array.isArray(data.categories) && data.categories.length) {
        await sb.from('categories').upsert(data.categories.map((c) => ({
          id: c.id || genId('cat'), user_id: currentUser.id, name: c.name, type: c.type
        })));
      }
      if (data.transactions.length) {
        await sb.from('transactions').upsert(data.transactions.map((t) => ({
          id: t.id || genId('tx'), user_id: currentUser.id, type: t.type, amount: Number(t.amount) || 0,
          account_id: t.accountId, to_account_id: t.toAccountId || null,
          category: t.category || 'Lainnya', tx_date: t.date, note: t.note || ''
        })));
      }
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
  if (session && session.user) await enterApp(session.user, true);
  else exitAppToAuth();
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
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

document.querySelectorAll('.nav-btn').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
document.querySelectorAll('[data-jump-tab]').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab)));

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

document.getElementById('transferQuickChips').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tmode]');
  if (!btn) return;
  applyTransferMode(btn.dataset.tmode, true);
});

document.getElementById('catIconPicker').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pick-icon]');
  if (!btn) return;
  renderIconPicker(btn.dataset.pickIcon);
});

document.getElementById('syncBtn').addEventListener('click', () => syncFromCloud({ showFeedback: true }));
document.getElementById('manualSyncBtn').addEventListener('click', () => syncFromCloud({ showFeedback: true }));
document.getElementById('logoutBtn').addEventListener('click', async () => {
  if (!confirm('Keluar dari akun ini?')) return;
  await sb.auth.signOut();
  exitAppToAuth();
});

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

// Simpan Transaksi (termasuk Transfer / Top Up / Tarik Tunai + Biaya Admin)
document.getElementById('txForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const existingId = document.getElementById('txId').value;
  const id = existingId || genId('tx');
  const type = document.querySelector('input[name="txType"]:checked').value;
  const amount = Number(document.getElementById('txAmount').value);
  const accountId = document.getElementById('txAccount').value;
  const toAccountId = type === 'transfer' ? document.getElementById('txToAccount').value : null;
  const txDate = document.getElementById('txDate').value;
  const adminFee = type === 'transfer' && !existingId ? (Number(document.getElementById('txAdminFee').value) || 0) : 0;

  if (type === 'transfer' && accountId === toAccountId) {
    showToast('Rekening tujuan harus berbeda.');
    return;
  }

  let category = type === 'transfer'
    ? (transferMode === 'topup' ? 'Top Up' : transferMode === 'cashout' ? 'Tarik Tunai' : 'Transfer')
    : (document.getElementById('txCategory').value || 'Lainnya');
  let note = document.getElementById('txNote').value.trim();

  const dbRow = {
    id, user_id: currentUser.id, type, amount,
    account_id: accountId, to_account_id: toAccountId,
    category, tx_date: txDate, note
  };

  const rowsToSave = [dbRow];
  if (adminFee > 0) {
    rowsToSave.push({
      id: genId('tx'),
      user_id: currentUser.id,
      type: 'expense',
      amount: adminFee,
      account_id: accountId,
      to_account_id: null,
      category: 'Tagihan',
      tx_date: txDate,
      note: `Biaya Admin ${category}${note ? ` (${note})` : ''}`
    });
  }

  const { error } = await sb.from('transactions').upsert(rowsToSave);
  if (error) {
    showToast('Gagal menyimpan transaksi: ' + error.message);
    return;
  }

  rowsToSave.forEach((row) => {
    const localItem = dbToTx(row);
    const idx = state.transactions.findIndex((t) => t.id === row.id);
    if (idx !== -1) state.transactions[idx] = localItem;
    else state.transactions.push(localItem);
  });

  saveCache();
  renderAll();
  document.getElementById('txModal').classList.add('hidden');
  showToast(existingId ? 'Transaksi diperbarui.' : adminFee > 0 ? 'Transaksi & biaya admin dicatat.' : 'Transaksi ditambahkan.');
});

document.getElementById('deleteTxBtn').addEventListener('click', async () => {
  const id = document.getElementById('txId').value;
  if (!id || !confirm('Hapus transaksi ini?')) return;
  const { error } = await sb.from('transactions').delete().eq('id', id);
  if (error) { showToast('Gagal menghapus: ' + error.message); return; }
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveCache();
  renderAll();
  document.getElementById('txModal').classList.add('hidden');
  showToast('Transaksi dihapus.');
});

// Simpan & Hapus Rekening
document.getElementById('accountForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('accId').value || genId('acc');
  const dbRow = {
    id, user_id: currentUser.id,
    name: document.getElementById('accName').value.trim(),
    type: document.getElementById('accType').value,
    initial_balance: Number(document.getElementById('accInitial').value) || 0
  };
  const { error } = await sb.from('accounts').upsert(dbRow);
  if (error) { showToast('Gagal menyimpan rekening: ' + error.message); return; }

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
  if (state.transactions.some((t) => t.accountId === id || t.toAccountId === id)) {
    showToast('Tidak bisa hapus rekening yang masih dipakai transaksi.');
    return;
  }
  if (!confirm('Hapus rekening ini?')) return;
  const { error } = await sb.from('accounts').delete().eq('id', id);
  if (error) { showToast('Gagal menghapus: ' + error.message); return; }
  state.accounts = state.accounts.filter((a) => a.id !== id);
  saveCache();
  renderAll();
  document.getElementById('accountModal').classList.add('hidden');
  showToast('Rekening dihapus.');
});

// Simpan & Hapus Kategori (+ Ikon Manual / Auto)
document.getElementById('categoryForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const id = document.getElementById('catId').value;
  const name = document.getElementById('catName').value.trim();
  const type = document.getElementById('catType').value;
  const chosenIcon = document.getElementById('catIcon').value || 'auto';
  if (!name) return;

  if (state.categories.some((c) => c.id !== id && c.type === type && c.name.toLowerCase() === name.toLowerCase())) {
    showToast('Kategori dengan nama tersebut sudah ada.');
    return;
  }

  const finalId = id || genId('cat');
  const { error } = await sb.from('categories').upsert({ id: finalId, user_id: currentUser.id, name, type });
  if (error) { showToast('Gagal menyimpan kategori: ' + error.message); return; }

  if (id) {
    const idx = state.categories.findIndex((c) => c.id === id);
    if (idx !== -1) {
      const oldName = state.categories[idx].name;
      const oldType = state.categories[idx].type;
      state.categories[idx] = { id, name, type };
      if (oldName !== name || oldType !== type) {
        setCatIconOverride(oldName, oldType, 'auto');
        await sb.from('transactions').update({ category: name }).eq('type', oldType).eq('category', oldName);
        state.transactions.forEach((tx) => { if (tx.type === oldType && tx.category === oldName) tx.category = name; });
      }
    }
    showToast('Kategori diperbarui.');
  } else {
    state.categories.push({ id: finalId, name, type });
    showToast('Kategori ditambahkan.');
  }

  setCatIconOverride(name, type, chosenIcon);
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
  if (error) { showToast('Gagal menghapus: ' + error.message); return; }
  state.categories = state.categories.filter((c) => c.id !== id);
  saveCache();
  renderAll();
  document.getElementById('categoryModal').classList.add('hidden');
  showToast('Kategori dihapus.');
});

// PIN controls
document.getElementById('setPinBtn').addEventListener('click', () => openPinScreen('set'));
document.getElementById('lockNowBtn').addEventListener('click', () => {
  if (!state.settings.pinHash) { showToast('Aktifkan PIN dulu di tab Setelan.'); return; }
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

// Backup & Restore JSON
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
      if (!Array.isArray(data.accounts) || !Array.isArray(data.transactions)) throw new Error('Format tidak valid');
      if (data.accounts.length) {
        await sb.from('accounts').upsert(data.accounts.map((a) => ({
          id: a.id || genId('acc'), user_id: currentUser.id, name: a.name, type: a.type, initial_balance: Number(a.initialBalance) || 0
        })));
      }
      if (Array.isArray(data.categories) && data.categories.length) {
        await sb.from('categories').upsert(data.categories.map((c) => ({
          id: c.id || genId('cat'), user_id: currentUser.id, name: c.name, type: c.type
        })));
      }
      if (data.transactions.length) {
        await sb.from('transactions').upsert(data.transactions.map((t) => ({
          id: t.id || genId('tx'), user_id: currentUser.id, type: t.type, amount: Number(t.amount) || 0,
          account_id: t.accountId, to_account_id: t.toAccountId || null,
          category: t.category || 'Lainnya', tx_date: t.date, note: t.note || ''
        })));
      }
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
  if (session && session.user) await enterApp(session.user, true);
  else exitAppToAuth();
})();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
