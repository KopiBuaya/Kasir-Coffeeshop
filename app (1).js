/* D'PAWIRO Kasir - app.js (Lengkap: Laporan Per Tipe PDF, Pemasukan per Metode, Restock Average HPP, Logo & Sosmed) */
const CFG_KEY = 'dpawiro_firebase_config_v1';
const STATE_KEY = 'dpawiro_kasir_state_v1';
const THEME_KEY = 'dpawiro_kasir_theme_v1';
const DB_NAME = 'dpawiro_kasir_db';
const DB_VER = 1;

const DEFAULT_PRINTERS = [
  {
    id: 'pr_kasir',
    name: 'Printer Kasir / Struk',
    role: 'tagihan',
    paperWidth: '58mm',
    connection: 'Bluetooth / USB',
    enabled: true
  },
  {
    id: 'pr_dapur',
    name: 'Printer Dapur',
    role: 'dapur',
    paperWidth: '58mm',
    connection: 'LAN / Wi-Fi',
    enabled: true
  },
  {
    id: 'pr_bar',
    name: 'Printer Meja Bar',
    role: 'bar',
    paperWidth: '58mm',
    connection: 'LAN / Wi-Fi',
    enabled: true
  }
];

const DEFAULT_STORE = {
  name: "D'PAWIRO",
  logo: '',
  address: 'Jl. Joglo Eyang, Yogyakarta',
  phone: '',
  tiktok: '',
  instagram: '',
  footer: 'Terima kasih sudah mampir!',
  taxPct: 0,
  servicePct: 0
};

const DEFAULT_INGREDIENTS = [
  { id: 'ing1', name: 'Biji Kopi / Bubuk Kopi', unit: 'gram', stock: 2500, costPerUnit: 120, minStock: 400 },
  { id: 'ing2', name: 'Susu UHT / SKM', unit: 'ml', stock: 5000, costPerUnit: 18, minStock: 1000 },
  { id: 'ing3', name: 'Daun Teh', unit: 'gram', stock: 1500, costPerUnit: 60, minStock: 300 },
  { id: 'ing4', name: 'Gula Pasir / Aren', unit: 'gram', stock: 3000, costPerUnit: 18, minStock: 500 },
  { id: 'ing5', name: 'Telur Ayam', unit: 'butir', stock: 60, costPerUnit: 1800, minStock: 15 },
  { id: 'ing6', name: 'Beras', unit: 'gram', stock: 10000, costPerUnit: 14, minStock: 2000 },
  { id: 'ing7', name: 'Pisang Kepok', unit: 'buah', stock: 50, costPerUnit: 1100, minStock: 10 },
  { id: 'ing8', name: 'Tepung Krispi', unit: 'gram', stock: 2000, costPerUnit: 20, minStock: 400 }
];

const DEFAULT_RECIPES = {
  m1: [
    { ingredientId: 'ing1', qty: 18 },
    { ingredientId: 'ing2', qty: 120 },
    { ingredientId: 'ing4', qty: 20 }
  ],
  m2: [
    { ingredientId: 'ing1', qty: 15 },
    { ingredientId: 'ing4', qty: 15 }
  ],
  m3: [
    { ingredientId: 'ing3', qty: 6 },
    { ingredientId: 'ing4', qty: 20 }
  ],
  m4: [
    { ingredientId: 'ing6', qty: 180 },
    { ingredientId: 'ing5', qty: 1 }
  ],
  m5: [
    { ingredientId: 'ing7', qty: 2 },
    { ingredientId: 'ing8', qty: 50 }
  ]
};

const DEFAULT_MENU = [
  {
    id: 'm1', name: 'Kopi Susu Pawiro', cat: 'Kopi', price: 18000, cost: 8000, stock: 50, active: true,
    variants: [
      { id: 'v1a', name: 'Panas', priceDelta: 0, costDelta: 0 },
      { id: 'v1b', name: 'Es', priceDelta: 2000, costDelta: 500 }
    ]
  },
  {
    id: 'm2', name: 'Kopi Hitam Tubruk', cat: 'Kopi', price: 12000, cost: 4500, stock: 50, active: true,
    variants: [
      { id: 'v2a', name: 'Panas', priceDelta: 0, costDelta: 0 },
      { id: 'v2b', name: 'Es', priceDelta: 1500, costDelta: 500 }
    ]
  },
  { id: 'm3', name: 'Es Teh Kampul', cat: 'Minuman', price: 8000, cost: 2500, stock: 60, active: true, variants: [] },
  {
    id: 'm4', name: 'Sego Ndok Pawiro', cat: 'Makanan', price: 15000, cost: 7500, stock: 30, active: true,
    variants: [
      { id: 'v4a', name: 'Pedas Sedang', priceDelta: 0, costDelta: 0 },
      { id: 'v4b', name: 'Ekstra Pedas', priceDelta: 2000, costDelta: 500 }
    ]
  },
  { id: 'm5', name: 'Pisang Goreng Krispi', cat: 'Camilan', price: 12000, cost: 5500, stock: 25, active: true, variants: [] }
];

const DEFAULT_OUTLETS = [
  {
    id: 'out_pusat',
    name: "D'PAWIRO Pusat",
    address: 'Jl. Joglo Eyang, Yogyakarta',
    phone: '',
    active: true
  }
];

function cloneJson(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function createOutletBucket(mode = 'empty', templateSource = null, outletMeta = null) {
  const src = templateSource || state || {};
  const meta = outletMeta || {};
  const baseStore = {
    ...DEFAULT_STORE,
    ...(src.store || {}),
    name: meta.name || src.store?.name || "D'PAWIRO",
    address: meta.address !== undefined ? meta.address : (src.store?.address || ''),
    phone: meta.phone !== undefined ? meta.phone : (src.store?.phone || '')
  };

  if (mode === 'copy_menu') {
    const copiedMenu = Array.isArray(src.menu)
      ? cloneJson(src.menu).map((m) => ({ ...m, stock: 0 }))
      : [];
    const copiedIng = Array.isArray(src.ingredients)
      ? cloneJson(src.ingredients).map((i) => ({ ...i, stock: 0 }))
      : [];
    return {
      store: baseStore,
      categories: Array.isArray(src.categories) && src.categories.length
        ? cloneJson(src.categories)
        : ['Kopi', 'Minuman', 'Makanan', 'Camilan'],
      menu: copiedMenu,
      ingredients: copiedIng,
      recipes: src.recipes && typeof src.recipes === 'object' ? cloneJson(src.recipes) : {},
      printers: Array.isArray(src.printers) && src.printers.length
        ? cloneJson(src.printers)
        : cloneJson(DEFAULT_PRINTERS),
      orders: [],
      expenses: [],
      stockLogs: [],
      printLogs: []
    };
  }

  return {
    store: baseStore,
    categories: ['Kopi', 'Minuman', 'Makanan', 'Camilan'],
    menu: [],
    ingredients: [],
    recipes: {},
    printers: cloneJson(DEFAULT_PRINTERS),
    orders: [],
    expenses: [],
    stockLogs: [],
    printLogs: []
  };
}

function snapshotCurrentOutletData() {
  if (!state || !state.activeOutletId) return;
  if (!state.outletData || typeof state.outletData !== 'object') {
    state.outletData = {};
  }
  state.outletData[state.activeOutletId] = {
    store: cloneJson(state.store || DEFAULT_STORE),
    categories: cloneJson(state.categories || ['Kopi', 'Minuman', 'Makanan', 'Camilan']),
    menu: cloneJson(state.menu || []),
    ingredients: cloneJson(state.ingredients || []),
    recipes: cloneJson(state.recipes || {}),
    printers: cloneJson(state.printers || DEFAULT_PRINTERS),
    orders: cloneJson(state.orders || []),
    expenses: cloneJson(state.expenses || []),
    stockLogs: cloneJson(state.stockLogs || []),
    printLogs: cloneJson(state.printLogs || [])
  };
}

function hydrateOutletData(outletId) {
  if (!state.outletData || typeof state.outletData !== 'object') {
    state.outletData = {};
  }
  const out = (state.outlets || []).find((o) => o.id === outletId) || getActiveOutlet();
  if (!state.outletData[outletId]) {
    state.outletData[outletId] = {
      store: {
        ...DEFAULT_STORE,
        ...(state.store || {}),
        name: out?.name || state.store?.name || "D'PAWIRO",
        address: out?.address !== undefined ? out.address : (state.store?.address || ''),
        phone: out?.phone !== undefined ? out.phone : (state.store?.phone || '')
      },
      categories: cloneJson(state.categories || ['Kopi', 'Minuman', 'Makanan', 'Camilan']),
      menu: cloneJson(state.menu || []),
      ingredients: cloneJson(state.ingredients || []),
      recipes: cloneJson(state.recipes || {}),
      printers: cloneJson(state.printers || DEFAULT_PRINTERS),
      orders: cloneJson(state.orders || []),
      expenses: cloneJson(state.expenses || []),
      stockLogs: cloneJson(state.stockLogs || []),
      printLogs: cloneJson(state.printLogs || [])
    };
  }
  const bucket = state.outletData[outletId];
  state.activeOutletId = outletId;
  state.store = { ...DEFAULT_STORE, ...(bucket.store || {}) };
  if (out) {
    state.store.name = out.name || state.store.name;
    if (out.address !== undefined) state.store.address = out.address;
    if (out.phone !== undefined) state.store.phone = out.phone;
  }
  state.categories = Array.isArray(bucket.categories) ? cloneJson(bucket.categories) : ['Kopi', 'Minuman', 'Makanan', 'Camilan'];
  state.menu = Array.isArray(bucket.menu) ? cloneJson(bucket.menu) : [];
  state.ingredients = Array.isArray(bucket.ingredients) ? cloneJson(bucket.ingredients) : [];
  state.recipes = bucket.recipes && typeof bucket.recipes === 'object' ? cloneJson(bucket.recipes) : {};
  state.printers = Array.isArray(bucket.printers) && bucket.printers.length ? cloneJson(bucket.printers) : cloneJson(DEFAULT_PRINTERS);
  state.orders = Array.isArray(bucket.orders) ? cloneJson(bucket.orders) : [];
  state.expenses = Array.isArray(bucket.expenses) ? cloneJson(bucket.expenses) : [];
  state.stockLogs = Array.isArray(bucket.stockLogs) ? cloneJson(bucket.stockLogs) : [];
  state.printLogs = Array.isArray(bucket.printLogs) ? cloneJson(bucket.printLogs) : [];
  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.customer = '';
  state.note = '';
}

function getActiveOutlet() {
  const list = Array.isArray(state.outlets) && state.outlets.length ? state.outlets : DEFAULT_OUTLETS;
  return list.find((o) => o.id === state.activeOutletId) || list[0];
}

function applyActiveOutletToStore() {
  const out = getActiveOutlet();
  if (!out) return;
  state.activeOutletId = out.id;
  state.store.name = out.name || state.store.name;
  if (out.address !== undefined) state.store.address = out.address;
  if (out.phone !== undefined) state.store.phone = out.phone;
  snapshotCurrentOutletData();
}

function getMenuVariants(item) {
  return Array.isArray(item?.variants) ? item.variants : [];
}

let state = loadLocalState();
let FB = { app: null, auth: null, db: null, config: null };
let toastTimer = null;
let idb = null;

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        tab: parsed.tab || 'kasir',
        cat: parsed.cat || 'Semua',
        search: parsed.search || '',
        manageSearch: parsed.manageSearch || '',
        manageCat: parsed.manageCat || 'Semua',
        manageSubTab: parsed.manageSubTab || 'menu',
        ingredients: Array.isArray(parsed.ingredients) && parsed.ingredients.length
          ? parsed.ingredients
          : DEFAULT_INGREDIENTS.slice(),
        recipes: parsed.recipes && typeof parsed.recipes === 'object'
          ? parsed.recipes
          : { ...DEFAULT_RECIPES },
        printers: Array.isArray(parsed.printers) && parsed.printers.length
          ? parsed.printers
          : DEFAULT_PRINTERS.map((p) => ({ ...p })),
        printLogs: Array.isArray(parsed.printLogs) ? parsed.printLogs : [],
        reportType: parsed.reportType || 'semua',
        reportPeriod: parsed.reportPeriod || 'semua',
        store: { ...DEFAULT_STORE, ...(parsed.store || {}) },
        outlets: Array.isArray(parsed.outlets) && parsed.outlets.length ? parsed.outlets : DEFAULT_OUTLETS.map((o) => ({ ...o })),
        activeOutletId: parsed.activeOutletId || (Array.isArray(parsed.outlets) && parsed.outlets[0]?.id) || 'out_pusat',
        outletData: parsed.outletData && typeof parsed.outletData === 'object' ? parsed.outletData : {},
        lastSyncAt: parsed.lastSyncAt || '',
        categories: Array.isArray(parsed.categories) && parsed.categories.length
          ? parsed.categories
          : ['Kopi', 'Minuman', 'Makanan', 'Camilan'],
        menu: Array.isArray(parsed.menu) && parsed.menu.length ? parsed.menu : DEFAULT_MENU.slice(),
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        discount: Number(parsed.discount) || 0,
        payMethod: parsed.payMethod || 'Tunai',
        cashReceived: parsed.cashReceived || '',
        orderType: parsed.orderType || 'Dine In',
        customer: parsed.customer || '',
        note: parsed.note || '',
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        stockLogs: Array.isArray(parsed.stockLogs) ? parsed.stockLogs : [],
        user: parsed.user || null
      };
    }
  } catch (_) {}
  return {
    tab: 'kasir',
    cat: 'Semua',
    search: '',
    manageSearch: '',
    manageCat: 'Semua',
    manageSubTab: 'menu',
    ingredients: DEFAULT_INGREDIENTS.slice(),
    recipes: { ...DEFAULT_RECIPES },
    printers: DEFAULT_PRINTERS.map((p) => ({ ...p })),
    printLogs: [],
    reportType: 'semua',
    reportPeriod: 'semua',
    store: { ...DEFAULT_STORE },
    outlets: DEFAULT_OUTLETS.map((o) => ({ ...o })),
    activeOutletId: 'out_pusat',
    outletData: {},
    lastSyncAt: '',
    categories: ['Kopi', 'Minuman', 'Makanan', 'Camilan'],
    menu: DEFAULT_MENU.slice(),
    cart: [],
    discount: 0,
    payMethod: 'Tunai',
    cashReceived: '',
    orderType: 'Dine In',
    customer: '',
    note: '',
    orders: [],
    expenses: [],
    stockLogs: [],
    user: null
  };
}

function saveLocalState() {
  snapshotCurrentOutletData();
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (_) {}
  idbPut('state', 'current', state);
}

function openIDB() {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
    };
    req.onsuccess = () => {
      idb = req.result;
      resolve(idb);
    };
    req.onerror = () => resolve(null);
  });
}

async function idbPut(storeName, key, val) {
  const db = idb || (await openIDB());
  if (!db) return;
  try {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(val, key);
  } catch (_) {}
}

function rp(n) {
  return 'Rp' + Math.round(Number(n || 0)).toLocaleString('id-ID');
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function toast(msg) {
  const el = document.getElementById('t');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.display = 'none';
  }, 2600);
}

function applyTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'light';
  const next = cur === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme();
  renderHeader();
}

function parseFirebaseConfig(input) {
  if (!input) return null;
  if (typeof input === 'object') return input;
  const text = String(input).trim();
  if (!text) return null;

  try {
    const direct = JSON.parse(text);
    if (direct && typeof direct === 'object') return direct;
  } catch (_) {}

  const objMatch = text.match(/\{[\s\S]*\}/);
  const block = objMatch ? objMatch[0] : text;
  const cleaned = block
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/([a-zA-Z0-9_]+)\s*:/g, '"$1":')
    .replace(/'/g, '"')
    .replace(/,\s*([}\]])/g, '$1');

  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const cfg = {};
    const pairs = block.matchAll(/["']?([a-zA-Z0-9_]+)["']?\s*:\s*["']([^"']+)["']/g);
    for (const m of pairs) cfg[m[1]] = m[2];
    return Object.keys(cfg).length ? cfg : null;
  }
}

function getSavedFirebaseConfig() {
  if (window.FIREBASE_CONFIG && typeof window.FIREBASE_CONFIG === 'object') {
    return window.FIREBASE_CONFIG;
  }
  try {
    const raw = localStorage.getItem(CFG_KEY);
    if (!raw) return null;
    return parseFirebaseConfig(raw);
  } catch (_) {
    return null;
  }
}

function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') return resolve();
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Gagal memuat ' + src)), { once: true });
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.dataset.loaded = '0';
    s.onload = () => {
      s.dataset.loaded = '1';
      resolve();
    };
    s.onerror = () => reject(new Error('Gagal memuat ' + src));
    document.head.appendChild(s);
  });
}

async function initFirebase() {
  const cfg = getSavedFirebaseConfig();
  if (!cfg || !cfg.apiKey || !cfg.projectId) {
    FB = { app: null, auth: null, db: null, config: null };
    return false;
  }

  try {
    await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
    await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js');
    await loadScriptOnce('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');

    if (!window.firebase) return false;
    const app = firebase.apps && firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
    const auth = firebase.auth ? firebase.auth() : null;
    const db = firebase.firestore ? firebase.firestore() : null;

    FB = { app, auth, db, config: cfg };
    window.FIREBASE_CONFIG = cfg;

    if (auth && typeof auth.onAuthStateChanged === 'function') {
      auth.onAuthStateChanged((user) => {
        state.user = user ? { uid: user.uid, email: user.email || '' } : null;
        saveLocalState();
        updateAuthGate();
        if (user) {
          syncFromFirestore();
          render();
        }
      });
    }
    return true;
  } catch (err) {
    console.error('Init Firebase error:', err);
    return false;
  }
}

async function syncFromFirestore(silent = false) {
  if (!FB.db || !state.user) {
    if (!silent) toast('Hubungkan Firebase & masuk akun untuk sinkronisasi antar device');
    return false;
  }
  try {
    const snap = await FB.db.collection('dpawiro_kasir').doc('main').get();
    if (snap.exists) {
      const data = snap.data() || {};
      const preferredOutletId = state.activeOutletId;
      if (Array.isArray(data.outlets) && data.outlets.length) state.outlets = data.outlets;
      if (data.outletData && typeof data.outletData === 'object') {
        state.outletData = cloneJson(data.outletData);
      }

      const targetId = (state.outlets || []).some((o) => o.id === preferredOutletId)
        ? preferredOutletId
        : (data.activeOutletId || state.outlets[0]?.id || 'out_pusat');

      if (state.outletData && state.outletData[targetId]) {
        hydrateOutletData(targetId);
      } else {
        if (data.store && typeof data.store === 'object') state.store = { ...DEFAULT_STORE, ...data.store };
        if (Array.isArray(data.categories) && data.categories.length) state.categories = data.categories;
        if (Array.isArray(data.menu) && data.menu.length) state.menu = data.menu;
        if (Array.isArray(data.orders)) state.orders = data.orders;
        if (Array.isArray(data.expenses)) state.expenses = data.expenses;
        if (Array.isArray(data.stockLogs)) state.stockLogs = data.stockLogs;
        if (Array.isArray(data.ingredients)) state.ingredients = data.ingredients;
        if (data.recipes && typeof data.recipes === 'object') state.recipes = data.recipes;
        if (Array.isArray(data.printers) && data.printers.length) state.printers = data.printers;
        state.activeOutletId = targetId;
        applyActiveOutletToStore();
      }

      state.lastSyncAt = new Date().toISOString();
      saveLocalState();
      render();
      if (!silent) toast(`Data semua outlet tersinkron (Aktif: ${getActiveOutlet()?.name || targetId})`);
      return true;
    }
  } catch (_) {
    if (!silent) toast('Gagal menarik data dari server');
  }
  return false;
}

async function syncToFirestore(silent = true) {
  if (!FB.db || !state.user) {
    if (!silent) toast('Belum terhubung ke Firebase / belum masuk akun');
    return false;
  }
  try {
    snapshotCurrentOutletData();
    const nowIso = new Date().toISOString();
    await FB.db.collection('dpawiro_kasir').doc('main').set({
      store: state.store,
      outlets: state.outlets,
      activeOutletId: state.activeOutletId,
      outletData: state.outletData,
      categories: state.categories,
      menu: state.menu,
      orders: state.orders,
      expenses: state.expenses,
      stockLogs: state.stockLogs,
      ingredients: state.ingredients,
      recipes: state.recipes,
      printers: state.printers,
      updatedAt: nowIso,
      updatedBy: state.user.email || state.user.uid
    }, { merge: true });
    state.lastSyncAt = nowIso;
    saveLocalState();
    if (!silent) toast(`Data outlet "${getActiveOutlet()?.name || ''}" terkirim ke server`);
    return true;
  } catch (_) {
    if (!silent) toast('Gagal mengirim data ke server');
    return false;
  }
}

async function addOutletItem(e) {
  e.preventDefault();
  const name = (document.getElementById('outName')?.value || '').trim();
  const address = (document.getElementById('outAddr')?.value || '').trim();
  const phone = (document.getElementById('outPhone')?.value || '').trim();
  const initMode = document.getElementById('outInitMode')?.value || 'empty';
  if (!name) {
    toast('Nama outlet wajib diisi');
    return;
  }
  snapshotCurrentOutletData();
  if (!Array.isArray(state.outlets) || !state.outlets.length) {
    state.outlets = DEFAULT_OUTLETS.map((o) => ({ ...o }));
  }
  const newId = 'out_' + Date.now();
  const newOutlet = {
    id: newId,
    name,
    address,
    phone,
    active: true
  };
  state.outlets.push(newOutlet);
  state.outletData[newId] = createOutletBucket(initMode, state, newOutlet);
  hydrateOutletData(newId);
  saveLocalState();
  await syncToFirestore(true);
  render();
  toast(`Outlet "${name}" dibuat (${initMode === 'copy_menu' ? 'salin menu & resep, transaksi/stok kosong' : 'data kosong'})`);
}

async function switchActiveOutlet(outletId) {
  const out = (state.outlets || []).find((o) => o.id === outletId);
  if (!out) return;
  snapshotCurrentOutletData();
  hydrateOutletData(out.id);
  saveLocalState();
  await syncToFirestore(true);
  render();
  toast(`Beralih ke outlet: ${out.name}`);
}

async function deleteOutletItem(outletId) {
  const list = Array.isArray(state.outlets) ? state.outlets : [];
  if (list.length <= 1) {
    toast('Minimal harus ada 1 outlet aktif');
    return;
  }
  state.outlets = list.filter((o) => o.id !== outletId);
  if (state.outletData && state.outletData[outletId]) {
    delete state.outletData[outletId];
  }
  if (state.activeOutletId === outletId) {
    hydrateOutletData(state.outlets[0].id);
  }
  saveLocalState();
  await syncToFirestore(true);
  render();
  toast('Outlet & datanya dihapus');
}

function updateAuthGate() {
  const lg = document.getElementById('lg');
  const errEl = document.getElementById('lerr');
  if (!lg) return;

  const isLoggedIn = Boolean(state.user || (FB.auth && FB.auth.currentUser));
  if (isLoggedIn) {
    lg.style.display = 'none';
    lg.classList.remove('on');
    if (errEl) errEl.textContent = '';
  } else {
    lg.style.display = 'flex';
    lg.classList.add('on');
    if (errEl && (!FB || !FB.auth)) {
      errEl.textContent = 'Firebase belum siap / belum diatur';
    }
  }
}

async function login() {
  const errEl = document.getElementById('lerr');
  const emailEl = document.getElementById('le');
  const passEl = document.getElementById('lp');
  const btn = document.querySelector('#lg button[type="submit"]');

  if (errEl) errEl.textContent = '';

  if (!FB || !FB.auth) {
    const ok = await initFirebase();
    if (!ok || !FB.auth) {
      if (errEl) errEl.textContent = 'Firebase belum siap / belum diatur';
      return;
    }
  }

  const email = (emailEl?.value || '').trim();
  const password = passEl?.value || '';
  if (!email || !password) {
    if (errEl) errEl.textContent = 'Isi email dan kata sandi terlebih dahulu.';
    return;
  }

  try {
    if (btn) btn.disabled = true;
    const cred = await FB.auth.signInWithEmailAndPassword(email, password);
    const u = cred?.user || FB.auth.currentUser;
    state.user = u ? { uid: u.uid, email: u.email || email } : { email };
    saveLocalState();
    updateAuthGate();
    await syncFromFirestore();
    render();
    toast('Berhasil masuk');
  } catch (err) {
    if (errEl) {
      errEl.textContent = err?.message || 'Gagal masuk. Periksa email dan kata sandi.';
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function logout() {
  try {
    if (FB && FB.auth && typeof FB.auth.signOut === 'function') {
      await FB.auth.signOut();
    }
  } catch (_) {}
  state.user = null;
  saveLocalState();
  updateAuthGate();
  render();
  toast('Keluar dari akun');
}

function openModal(html) {
  const m = document.getElementById('m');
  const mb = document.getElementById('mb');
  if (!m || !mb) return;
  mb.innerHTML = html;
  m.classList.add('on');
  m.style.display = 'flex';
}

function cm() {
  const m = document.getElementById('m');
  const mb = document.getElementById('mb');
  if (!m) return;
  m.classList.remove('on');
  m.style.display = 'none';
  if (mb) mb.innerHTML = '';
}

function dbM() {
  const cur = getSavedFirebaseConfig();
  const statusHtml = cur && cur.projectId
    ? `<span class="ok">Tersambung: ${esc(cur.projectId)}</span>`
    : `<span class="bad">Belum diatur</span>`;
  const prefill = cur ? JSON.stringify(cur, null, 2) : '';

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Database (Firebase)</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="row sp card" style="padding:8px 10px;margin-bottom:10px">
      <span class="mut">Status</span>
      <strong>${statusHtml}</strong>
    </div>
    <div class="mut" style="margin-bottom:8px">
      Tempel isi <b>firebaseConfig</b> dari Firebase Console (Project settings → Your apps → Web app). Cukup sekali di tiap perangkat.
    </div>
    <label style="margin-top:4px">firebaseConfig</label>
    <textarea id="cfgInput" rows="7" placeholder="apiKey: ...">${esc(prefill)}</textarea>
    <div class="row" style="margin-top:12px;justify-content:space-between;flex-wrap:wrap">
      <button type="button" class="btn d s" onclick="disconnectFirebase()">Putuskan</button>
      <div class="row">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="button" class="btn s" onclick="saveFirebaseConfig()">Simpan dan muat ulang</button>
      </div>
    </div>
  `);
}

function saveFirebaseConfig() {
  const raw = document.getElementById('cfgInput')?.value || '';
  const parsed = parseFirebaseConfig(raw);
  if (!parsed || !parsed.apiKey || !parsed.projectId) {
    toast('firebaseConfig tidak lengkap (butuh apiKey & projectId)');
    return;
  }
  localStorage.setItem(CFG_KEY, JSON.stringify(parsed));
  window.FIREBASE_CONFIG = parsed;
  toast('Konfigurasi disimpan, memuat ulang...');
  setTimeout(() => location.reload(), 300);
}

function disconnectFirebase() {
  localStorage.removeItem(CFG_KEY);
  window.FIREBASE_CONFIG = null;
  FB = { app: null, auth: null, db: null, config: null };
  state.user = null;
  saveLocalState();
  cm();
  updateAuthGate();
  render();
  toast('Konfigurasi Firebase dihapus');
}

function setTab(t) {
  state.tab = t;
  saveLocalState();
  render();
}

function getAllCategories() {
  const set = new Set(state.categories || []);
  for (const m of state.menu) {
    if (m.cat) set.add(m.cat);
  }
  return Array.from(set);
}

function addToCart(id, variantId = null) {
  const item = state.menu.find((x) => x.id === id);
  if (!item || item.active === false) return;

  const variants = getMenuVariants(item);
  if (variants.length > 0 && variantId === null) {
    openVariantPickerModal(item);
    return;
  }

  let vName = '';
  let vId = '';
  let unitPrice = Number(item.price) || 0;
  let unitCost = Number(item.cost) || 0;

  if (variantId && variantId !== '__base__') {
    const found = variants.find((v) => v.id === variantId);
    if (found) {
      vId = found.id;
      vName = found.name;
      unitPrice = Math.max(0, unitPrice + (Number(found.priceDelta) || 0));
      unitCost = Math.max(0, unitCost + (Number(found.costDelta) || 0));
    }
  }

  const lineKey = vId ? `${item.id}__${vId}` : item.id;
  const displayName = vName ? `${item.name} (${vName})` : item.name;

  const existing = state.cart.find((x) => (x.lineKey || x.id) === lineKey && Number(x.price) === unitPrice);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: item.id,
      lineKey,
      variantId: vId,
      variantName: vName,
      name: displayName,
      price: unitPrice,
      cost: unitCost,
      qty: 1
    });
  }
  saveLocalState();
  renderCart();
  renderMobileBar();
}

function openVariantPickerModal(item) {
  const variants = getMenuVariants(item);
  const basePrice = Number(item.price) || 0;
  const buttons = [
    `<button type="button" class="btn g" style="width:100%;justify-content:space-between;display:flex;margin-bottom:6px" onclick="cm(); addToCart('${esc(item.id)}', '__base__');">
      <span>Original / Standar</span>
      <strong>${rp(basePrice)}</strong>
    </button>`,
    ...variants.map((v) => {
      const p = Math.max(0, basePrice + (Number(v.priceDelta) || 0));
      const deltaTxt = Number(v.priceDelta) > 0 ? ` (+${rp(v.priceDelta)})` : (Number(v.priceDelta) < 0 ? ` (${rp(v.priceDelta)})` : '');
      return `
        <button type="button" class="btn g" style="width:100%;justify-content:space-between;display:flex;margin-bottom:6px" onclick="cm(); addToCart('${esc(item.id)}', '${esc(v.id)}');">
          <span>${esc(v.name)}<span class="mut">${deltaTxt}</span></span>
          <strong>${rp(p)}</strong>
        </button>
      `;
    })
  ].join('');

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Pilih Varian</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="mut" style="margin-bottom:10px"><strong>${esc(item.name)}</strong> • Harga dasar ${rp(basePrice)}</div>
    <div>${buttons}</div>
  `);
}

function changeQty(id, delta) {
  const idx = state.cart.findIndex((x) => (x.lineKey || x.id) === id || x.id === id);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  saveLocalState();
  renderCart();
  renderMobileBar();
}

function clearCart() {
  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.orderType = 'Dine In';
  state.customer = '';
  state.note = '';
  saveLocalState();
  renderCart();
  renderMobileBar();
}

function calcTotals() {
  const subtotal = state.cart.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);
  const disc = Math.min(subtotal, Math.max(0, Number(state.discount) || 0));
  const afterDisc = Math.max(0, subtotal - disc);
  const taxPct = Math.max(0, Number(state.store.taxPct) || 0);
  const servicePct = Math.max(0, Number(state.store.servicePct) || 0);
  const service = Math.round((afterDisc * servicePct) / 100);
  const tax = Math.round(((afterDisc + service) * taxPct) / 100);
  const total = afterDisc + service + tax;
  return { subtotal, disc, service, tax, total };
}

function cartTotal() {
  return calcTotals().total;
}

async function processPayment() {
  const { subtotal, disc, service, tax, total } = calcTotals();
  if (!state.cart.length || total <= 0) {
    toast('Keranjang masih kosong');
    return;
  }
  const cash = state.payMethod === 'Tunai' ? Number(state.cashReceived || total) : total;
  if (state.payMethod === 'Tunai' && cash < total) {
    toast('Uang bayar kurang dari total');
    return;
  }

  const order = {
    id: 'INV-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    orderType: state.orderType || 'Dine In',
    customer: (state.customer || 'Pelanggan').trim(),
    note: (state.note || '').trim(),
    method: state.payMethod,
    items: state.cart.map((x) => ({ ...x })),
    subtotal,
    discount: disc,
    service,
    tax,
    total,
    cash,
    change: Math.max(0, cash - total)
  };

  state.orders.unshift(order);
  deductIngredientsForOrder(state.cart);
  for (const line of state.cart) {
    const m = state.menu.find((x) => x.id === line.id);
    if (m && typeof m.stock === 'number') {
      m.stock = Math.max(0, m.stock - line.qty);
    }
  }

  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.orderType = 'Dine In';
  state.customer = '';
  state.note = '';
  saveLocalState();
  await syncToFirestore();
  render();
  showReceipt(order.id);
  toast('Transaksi berhasil disimpan');
}


function restoreStockForRefund(ord) {
  if (!ord || !Array.isArray(ord.items)) return;
  for (const line of ord.items) {
    const soldQty = Number(line.qty) || 0;
    const m = state.menu.find((x) => x.id === line.id);
    if (m && typeof m.stock === 'number') {
      m.stock = m.stock + soldQty;
    }
    const recipe = getRecipeForMenu(line.id);
    for (const r of recipe) {
      const ing = state.ingredients.find((x) => x.id === r.ingredientId);
      if (ing) {
        const used = (Number(r.qty) || 0) * soldQty;
        ing.stock = Number((Number(ing.stock || 0) + used).toFixed(3));
      }
    }
  }
}

async function refundOrder(orderId, reasonText = '') {
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) {
    toast('Transaksi tidak ditemukan');
    return;
  }
  if (ord.status === 'refunded') {
    toast('Transaksi ini sudah di-refund');
    return;
  }

  ord.status = 'refunded';
  ord.refundedAt = new Date().toISOString();
  ord.refundReason = (reasonText || 'Dibatalkan / Refund').trim();
  restoreStockForRefund(ord);

  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Transaksi ${ord.id} di-refund & stok dikembalikan`);
}

function openRefundModal(orderId) {
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) return;
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Konfirmasi Refund Transaksi</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <strong>${esc(ord.id)}</strong> • Pelanggan: <b>${esc(ord.customer || 'Pelanggan')}</b>
      <div class="mut" style="margin-top:4px">Total transaksi: <b class="bad">${rp(ord.total)}</b> (${esc(ord.method)})</div>
      <div class="mut" style="margin-top:4px">Stok menu & bahan baku akan dikembalikan otomatis, dan transaksi ditandai <b>Dibatalkan / Refund</b>.</div>
    </div>
    <label style="margin-top:0">Alasan refund / pembatalan (opsional)</label>
    <input id="rfReason" type="text" placeholder="Contoh: Salah input pesanan / stok habis">
    <div class="row" style="margin-top:14px;justify-content:flex-end;gap:6px">
      <button type="button" class="btn g s" onclick="cm()">Batal</button>
      <button type="button" class="btn d s" onclick="refundOrder('${esc(ord.id)}', document.getElementById('rfReason')?.value || '')">Proses Refund</button>
    </div>
  `);
}

function showReceipt(orderId) {
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) return;
  const dt = new Date(ord.time).toLocaleString('id-ID');
  const rows = ord.items.map((it) => `
    <div class="ln">
      <div><strong>${esc(it.name)}</strong><div class="mut">${it.qty} x ${rp(it.price)}</div></div>
      <strong>${rp(it.qty * it.price)}</strong>
    </div>
  `).join('');

  const socials = [
    state.store.tiktok ? `TikTok: ${esc(state.store.tiktok)}` : '',
    state.store.instagram ? `IG: ${esc(state.store.instagram)}` : ''
  ].filter(Boolean).join(' • ');

  openModal(`
    <div style="text-align:center;margin-bottom:10px">
      ${state.store.logo ? `<img src="${esc(state.store.logo)}" alt="Logo" style="max-height:56px;max-width:140px;object-fit:contain;margin:0 auto 6px;display:block;border-radius:6px">` : ''}
      <h2 style="margin:0">${esc(state.store.name || "D'PAWIRO")}</h2>
      ${state.store.address ? `<div class="mut">${esc(state.store.address)}</div>` : ''}
      ${state.store.phone ? `<div class="mut">${esc(state.store.phone)}</div>` : ''}
      ${socials ? `<div class="mut">${socials}</div>` : ''}
      <div class="mut" style="margin-top:4px">${esc(ord.id)} • ${esc(dt)}</div>
      <div class="mut"><b>${esc(ord.orderType || 'Dine In')}</b> • Pelanggan: ${esc(ord.customer)} • ${esc(ord.method)}</div>
      ${ord.note ? `<div class="mut">Catatan: ${esc(ord.note)}</div>` : ''}
    </div>
    <div>${rows}</div>
    ${(ord.discount || ord.service || ord.tax) ? `
      <div style="margin-top:8px;padding-top:6px;border-top:1px dashed var(--ln)">
        <div class="row sp mut"><span>Subtotal</span><span>${rp(ord.subtotal || ord.total)}</span></div>
        ${ord.discount ? `<div class="row sp mut"><span>Diskon</span><span>-${rp(ord.discount)}</span></div>` : ''}
        ${ord.service ? `<div class="row sp mut"><span>Service</span><span>${rp(ord.service)}</span></div>` : ''}
        ${ord.tax ? `<div class="row sp mut"><span>Pajak</span><span>${rp(ord.tax)}</span></div>` : ''}
      </div>
    ` : ''}
    <div class="row sp" style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--ln)">
      <strong>Total</strong>
      <span class="tot">${rp(ord.total)}</span>
    </div>
    <div class="row sp mut" style="margin-top:4px">
      <span>Bayar</span>
      <span>${rp(ord.cash)}</span>
    </div>
    <div class="row sp mut">
      <span>Kembali</span>
      <span>${rp(ord.change)}</span>
    </div>
    ${state.store.footer ? `<div class="mut" style="text-align:center;margin-top:10px">${esc(state.store.footer)}</div>` : ''}
    <div class="np" style="margin-top:10px;padding:8px;border:1px dashed var(--ln);border-radius:8px">
      <div class="mut" style="margin-bottom:6px">Sambung Cepat Printer:</div>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${(state.printers || []).map((p) => `
          <button type="button" class="btn ${p.connected ? 'g' : ''} s" onclick="toggleReconnectPrinter('${esc(p.id)}').then(() => showReceipt('${esc(ord.id)}'))">
            ${p.connected ? '✓ ' : '↻ '}${esc(p.name)}
          </button>
        `).join('')}
      </div>
    </div>
    ${ord.status === 'refunded' ? `<div class="card" style="padding:8px;margin-top:10px;border-color:var(--bad)"><strong class="bad">STATUS: DIBATALKAN / REFUND</strong>${ord.refundReason ? `<div class="mut">Alasan: ${esc(ord.refundReason)}</div>` : ''}</div>` : ''}
    <div class="row np" style="margin-top:14px;justify-content:flex-end;flex-wrap:wrap;gap:6px">
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
      ${ord.status !== 'refunded' ? `<button type="button" class="btn d s" onclick="openRefundModal('${esc(ord.id)}')">Batal / Refund</button>` : ''}
      <button type="button" class="btn g s" onclick="printStationTicket('${esc(ord.id)}', 'pesanan')">Cetak Pesanan</button>
      <button type="button" class="btn g s" onclick="printStationTicket('${esc(ord.id)}', 'dapur')">Printer Dapur</button>
      <button type="button" class="btn g s" onclick="printStationTicket('${esc(ord.id)}', 'bar')">Meja Bar</button>
      <button type="button" class="btn s" onclick="printStationTicket('${esc(ord.id)}', 'tagihan')">Cetak Tagihan</button>
    </div>
  `);
}

function parseVariantsText(rawText) {
  const parts = String(rawText || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.map((p, idx) => {
    const [vName, pDelta, cDelta] = p.split(':').map((x) => (x ?? '').trim());
    return {
      id: 'v_' + Date.now() + '_' + idx,
      name: vName || `Varian ${idx + 1}`,
      priceDelta: Number(pDelta) || 0,
      costDelta: Number(cDelta) || 0
    };
  });
}

function addMenuItem(e) {
  e.preventDefault();
  const name = (document.getElementById('mnName')?.value || '').trim();
  const cat = (document.getElementById('mnCat')?.value || 'Umum').trim();
  const price = Number(document.getElementById('mnPrice')?.value || 0);
  const cost = Number(document.getElementById('mnCost')?.value || 0);
  const stock = Number(document.getElementById('mnStock')?.value || 0);
  const variants = parseVariantsText(document.getElementById('mnVariants')?.value || '');
  if (!name || price <= 0) {
    toast('Nama menu dan harga jual wajib diisi');
    return;
  }
  if (cat && !state.categories.includes(cat)) state.categories.push(cat);
  state.menu.push({
    id: 'm_' + Date.now(),
    name,
    cat,
    price,
    cost: Math.max(0, cost),
    stock: Math.max(0, stock),
    active: true,
    variants
  });
  saveLocalState();
  syncToFirestore();
  render();
  toast('Menu ditambahkan');
}

function editMenuModal(id) {
  const m = state.menu.find((x) => x.id === id);
  if (!m) return;
  const catOptions = getAllCategories().map((c) =>
    `<option value="${esc(c)}" ${m.cat === c ? 'selected' : ''}>${esc(c)}</option>`
  ).join('');
  const variants = getMenuVariants(m);
  const varListHtml = variants.length
    ? variants.map((v) => `
        <div class="row sp" style="padding:6px 8px;border:1px solid var(--ln);border-radius:6px;margin-bottom:6px">
          <div>
            <strong>${esc(v.name)}</strong>
            <div class="mut">Selisih harga: ${rp(v.priceDelta || 0)} • Selisih HPP: ${rp(v.costDelta || 0)}</div>
          </div>
          <button type="button" class="btn d s" onclick="removeMenuVariant('${esc(m.id)}', '${esc(v.id)}')">Hapus</button>
        </div>
      `).join('')
    : '<div class="mut" style="margin-bottom:8px">Belum ada varian pada menu ini.</div>';

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Edit Menu & Varian</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <form onsubmit="saveMenuEdit(event, '${esc(m.id)}')">
      <label style="margin-top:0">Nama menu</label>
      <input id="edName" type="text" required value="${esc(m.name)}">
      <label>Kategori</label>
      <select id="edCat">${catOptions}</select>
      <label>Harga jual dasar (Rp)</label>
      <input id="edPrice" type="number" min="500" step="500" required value="${Number(m.price) || 0}">
      <label>Harga modal / HPP saat ini (Rp)</label>
      <input id="edCost" type="number" min="0" step="100" value="${Math.round(Number(m.cost) || 0)}">
      <label>Stok saat ini</label>
      <input id="edStock" type="number" min="0" step="1" value="${Number(m.stock) || 0}">
      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="edActive" type="checkbox" style="width:auto;margin:0" ${m.active !== false ? 'checked' : ''}>
        <span>Tampilkan di kasir (tersedia)</span>
      </label>

      <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--ln)">
        <strong>Varian Menu</strong>
        <div style="margin-top:6px">${varListHtml}</div>
        <div class="two" style="gap:6px">
          <div>
            <label style="margin-top:4px">Nama varian</label>
            <input id="newVarName" type="text" placeholder="Contoh: Es / Large">
          </div>
          <div>
            <label style="margin-top:4px">Selisih harga (Rp)</label>
            <input id="newVarPriceDelta" type="number" step="500" value="0">
          </div>
        </div>
        <label style="margin-top:4px">Selisih HPP / modal (Rp)</label>
        <input id="newVarCostDelta" type="number" step="100" value="0">
        <button type="button" class="btn g s" style="margin-top:6px" onclick="addMenuVariant('${esc(m.id)}')">+ Tambah Varian</button>
      </div>

      <div class="row" style="margin-top:14px;justify-content:flex-end">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan Perubahan</button>
      </div>
    </form>
  `);
}

function addMenuVariant(menuId) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const vName = (document.getElementById('newVarName')?.value || '').trim();
  const priceDelta = Number(document.getElementById('newVarPriceDelta')?.value || 0);
  const costDelta = Number(document.getElementById('newVarCostDelta')?.value || 0);
  if (!vName) {
    toast('Nama varian wajib diisi');
    return;
  }
  const variants = getMenuVariants(m).slice();
  variants.push({
    id: 'v_' + Date.now(),
    name: vName,
    priceDelta,
    costDelta
  });
  m.variants = variants;
  saveLocalState();
  syncToFirestore();
  editMenuModal(menuId);
  toast('Varian ditambahkan');
}

function removeMenuVariant(menuId, variantId) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  m.variants = getMenuVariants(m).filter((v) => v.id !== variantId);
  saveLocalState();
  syncToFirestore();
  editMenuModal(menuId);
  toast('Varian dihapus');
}

async function saveMenuEdit(e, id) {
  e.preventDefault();
  const m = state.menu.find((x) => x.id === id);
  if (!m) return;
  const name = (document.getElementById('edName')?.value || '').trim();
  const cat = (document.getElementById('edCat')?.value || 'Umum').trim();
  const price = Number(document.getElementById('edPrice')?.value || 0);
  const cost = Number(document.getElementById('edCost')?.value || 0);
  const stock = Number(document.getElementById('edStock')?.value || 0);
  const active = Boolean(document.getElementById('edActive')?.checked);
  if (!name || price <= 0) {
    toast('Nama dan harga wajib valid');
    return;
  }
  m.name = name;
  m.cat = cat;
  m.price = price;
  m.cost = Math.max(0, cost);
  m.stock = Math.max(0, stock);
  m.active = active;
  m.variants = getMenuVariants(m);
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast('Menu diperbarui');
}

/* Update Stok + Average HPP otomatis saat stok baru memiliki harga beli berbeda */
function restockModal(id) {
  const m = state.menu.find((x) => x.id === id);
  if (!m) return;
  const oldStock = Math.max(0, Number(m.stock) || 0);
  const oldCost = Math.max(0, Number(m.cost) || 0);

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Update Stok & HPP Average</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <strong>${esc(m.name)}</strong>
      <div class="mut" style="margin-top:4px">
        Stok lama: <b>${oldStock}</b> • HPP lama: <b>${rp(oldCost)}</b> • Harga jual: <b>${rp(m.price)}</b>
      </div>
    </div>
    <form onsubmit="submitRestock(event, '${esc(m.id)}')">
      <label style="margin-top:0">Jumlah stok masuk (+)</label>
      <input id="rsQty" type="number" min="1" step="1" required value="10" oninput="previewRestockAvg('${esc(m.id)}')">

      <label>Harga beli / modal per unit stok baru (Rp)</label>
      <input id="rsNewCost" type="number" min="0" step="100" required value="${Math.round(oldCost)}" oninput="previewRestockAvg('${esc(m.id)}')">

      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="rsUseAvg" type="checkbox" checked style="width:auto;margin:0" onchange="previewRestockAvg('${esc(m.id)}')">
        <span>Hitung & perbarui HPP rata-rata (Weighted Average)</span>
      </label>

      <label class="row" style="margin-top:8px;cursor:pointer">
        <input id="rsRecordExpense" type="checkbox" style="width:auto;margin:0">
        <span>Catat pembelian stok ini ke Pengeluaran Operasional</span>
      </label>

      <div id="rsPreview" class="card" style="padding:10px;margin-top:10px;background:rgba(127,127,127,0.08)"></div>

      <div class="row" style="margin-top:14px;justify-content:flex-end">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan Stok & HPP</button>
      </div>
    </form>
  `);
  previewRestockAvg(id);
}

function calcRestockAverage(oldStock, oldCost, addQty, newCost, useAverage) {
  const totalStock = oldStock + addQty;
  if (totalStock <= 0) return { totalStock: 0, finalCost: newCost, totalPurchase: addQty * newCost };
  const finalCost = useAverage
    ? Math.round(((oldStock * oldCost) + (addQty * newCost)) / totalStock)
    : newCost;
  return {
    totalStock,
    finalCost,
    totalPurchase: addQty * newCost
  };
}

function previewRestockAvg(id) {
  const m = state.menu.find((x) => x.id === id);
  const box = document.getElementById('rsPreview');
  if (!m || !box) return;

  const oldStock = Math.max(0, Number(m.stock) || 0);
  const oldCost = Math.max(0, Number(m.cost) || 0);
  const addQty = Math.max(0, Number(document.getElementById('rsQty')?.value || 0));
  const newCost = Math.max(0, Number(document.getElementById('rsNewCost')?.value || 0));
  const useAvg = Boolean(document.getElementById('rsUseAvg')?.checked);

  const { totalStock, finalCost, totalPurchase } = calcRestockAverage(oldStock, oldCost, addQty, newCost, useAvg);
  const margin = (Number(m.price) || 0) - finalCost;

  box.innerHTML = `
    <div class="row sp"><span>Total stok baru</span><strong>${oldStock} + ${addQty} = ${totalStock}</strong></div>
    <div class="row sp" style="margin-top:4px">
      <span>HPP baru (${useAvg ? 'Average' : 'Harga Terbaru'})</span>
      <strong class="ok">${rp(finalCost)}</strong>
    </div>
    <div class="row sp mut" style="margin-top:4px">
      <span>Margin per porsi (Jual ${rp(m.price)})</span>
      <span>${rp(margin)}</span>
    </div>
    <div class="row sp mut" style="margin-top:4px">
      <span>Total nilai belanja stok baru</span>
      <span>${rp(totalPurchase)}</span>
    </div>
  `;
}

async function submitRestock(e, id) {
  e.preventDefault();
  const m = state.menu.find((x) => x.id === id);
  if (!m) return;

  const oldStock = Math.max(0, Number(m.stock) || 0);
  const oldCost = Math.max(0, Number(m.cost) || 0);
  const addQty = Math.max(0, Number(document.getElementById('rsQty')?.value || 0));
  const newCost = Math.max(0, Number(document.getElementById('rsNewCost')?.value || 0));
  const useAvg = Boolean(document.getElementById('rsUseAvg')?.checked);
  const recordExpense = Boolean(document.getElementById('rsRecordExpense')?.checked);

  if (addQty <= 0) {
    toast('Jumlah stok masuk harus lebih dari 0');
    return;
  }

  const { totalStock, finalCost, totalPurchase } = calcRestockAverage(oldStock, oldCost, addQty, newCost, useAvg);
  m.stock = totalStock;
  m.cost = finalCost;

  state.stockLogs.unshift({
    id: 'STK-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    menuId: m.id,
    menuName: m.name,
    oldStock,
    addQty,
    newStock: totalStock,
    oldCost,
    buyCost: newCost,
    avgCost: finalCost,
    mode: useAvg ? 'Average' : 'Harga Baru'
  });

  if (recordExpense && totalPurchase > 0) {
    state.expenses.unshift({
      id: 'EXP-' + Date.now().toString().slice(-6),
      time: new Date().toISOString(),
      title: `Restock ${m.name} (+${addQty} @ ${rp(newCost)})`,
      amount: totalPurchase
    });
  }

  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Stok ${m.name} jadi ${totalStock} • HPP ${rp(finalCost)}`);
}

async function adjustMenuStock(id, delta) {
  const m = state.menu.find((x) => x.id === id);
  if (!m) return;
  m.stock = Math.max(0, (Number(m.stock) || 0) + delta);
  saveLocalState();
  await syncToFirestore();
  render();
}

async function deleteMenuItem(id) {
  state.menu = state.menu.filter((x) => x.id !== id);
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Menu dihapus');
}

async function addCategory(e) {
  e.preventDefault();
  const inp = document.getElementById('newCatName');
  const name = (inp?.value || '').trim();
  if (!name) return;
  if (!state.categories.includes(name)) {
    state.categories.push(name);
    saveLocalState();
    await syncToFirestore();
  }
  if (inp) inp.value = '';
  render();
  toast('Kategori ditambahkan');
}

async function deleteCategory(cat) {
  state.categories = state.categories.filter((c) => c !== cat);
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Kategori dihapus');
}

function handleStoreLogoFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || '');
    const inp = document.getElementById('stLogo');
    if (inp) inp.value = dataUrl;
    state.store.logo = dataUrl;
    saveLocalState();
    render();
    toast('Logo struk dimuat');
  };
  reader.readAsDataURL(file);
}

async function saveStoreSettings(e) {
  e.preventDefault();
  state.store = {
    name: (document.getElementById('stName')?.value || "D'PAWIRO").trim(),
    logo: (document.getElementById('stLogo')?.value || '').trim(),
    address: (document.getElementById('stAddr')?.value || '').trim(),
    phone: (document.getElementById('stPhone')?.value || '').trim(),
    tiktok: (document.getElementById('stTiktok')?.value || '').trim(),
    instagram: (document.getElementById('stInstagram')?.value || '').trim(),
    footer: (document.getElementById('stFooter')?.value || '').trim(),
    taxPct: Math.max(0, Number(document.getElementById('stTax')?.value || 0)),
    servicePct: Math.max(0, Number(document.getElementById('stService')?.value || 0))
  };
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Pengaturan toko disimpan');
}

async function addExpense(e) {
  e.preventDefault();
  const title = (document.getElementById('exTitle')?.value || '').trim();
  const amount = Number(document.getElementById('exAmount')?.value || 0);
  if (!title || amount <= 0) {
    toast('Keterangan dan nominal pengeluaran wajib diisi');
    return;
  }
  state.expenses.unshift({
    id: 'EXP-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    title,
    amount
  });
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Pengeluaran dicatat');
}

async function deleteExpense(id) {
  state.expenses = state.expenses.filter((x) => x.id !== id);
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Catatan pengeluaran dihapus');
}

function getFilteredOrders(period) {
  const now = new Date();
  return state.orders.filter((o) => {
    const d = new Date(o.time);
    if (Number.isNaN(d.getTime())) return true;
    if (period === 'hari_ini') {
      return d.toDateString() === now.toDateString();
    }
    if (period === '7_hari') {
      return (now.getTime() - d.getTime()) <= 7 * 86400000;
    }
    if (period === 'bulan_ini') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    return true;
  });
}

function getFilteredExpenses(period) {
  const now = new Date();
  return state.expenses.filter((x) => {
    const d = new Date(x.time);
    if (Number.isNaN(d.getTime())) return true;
    if (period === 'hari_ini') {
      return d.toDateString() === now.toDateString();
    }
    if (period === '7_hari') {
      return (now.getTime() - d.getTime()) <= 7 * 86400000;
    }
    if (period === 'bulan_ini') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    return true;
  });
}

function summarizeIncomeByMethod(orders) {
  const map = { Tunai: 0, QRIS: 0, Lainnya: 0 };
  const detail = {};
  for (const o of orders) {
    if (o.status === 'refunded') continue;
    const amt = Number(o.total) || 0;
    const rawM = (o.method || 'Tunai').trim();
    detail[rawM] = (detail[rawM] || 0) + amt;
    if (rawM.toLowerCase() === 'tunai') {
      map.Tunai += amt;
    } else if (rawM.toLowerCase() === 'qris') {
      map.QRIS += amt;
    } else {
      map.Lainnya += amt;
    }
  }
  const total = map.Tunai + map.QRIS + map.Lainnya;
  return { ...map, detail, total };
}

function exportBackupJSON() {
  snapshotCurrentOutletData();
  const payload = {
    exportedAt: new Date().toISOString(),
    outlets: state.outlets,
    activeOutletId: state.activeOutletId,
    outletData: state.outletData,
    store: state.store,
    categories: state.categories,
    menu: state.menu,
    orders: state.orders,
    expenses: state.expenses,
    stockLogs: state.stockLogs,
    ingredients: state.ingredients,
    recipes: state.recipes,
    printers: state.printers
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `backup-dpawiro-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('File backup JSON diunduh');
}

function importBackupJSON(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(String(reader.result || '{}'));
      if (Array.isArray(data.outlets) && data.outlets.length) state.outlets = data.outlets;
      if (data.outletData && typeof data.outletData === 'object') {
        state.outletData = data.outletData;
        const nextId = data.activeOutletId || state.outlets[0]?.id || 'out_pusat';
        hydrateOutletData(nextId);
      } else {
        if (data.store) state.store = { ...DEFAULT_STORE, ...data.store };
        if (Array.isArray(data.categories)) state.categories = data.categories;
        if (Array.isArray(data.menu)) state.menu = data.menu;
        if (Array.isArray(data.orders)) state.orders = data.orders;
        if (Array.isArray(data.expenses)) state.expenses = data.expenses;
        if (Array.isArray(data.stockLogs)) state.stockLogs = data.stockLogs;
        snapshotCurrentOutletData();
      }
      saveLocalState();
      await syncToFirestore();
      render();
      toast('Backup berhasil dipulihkan');
    } catch (_) {
      toast('File backup tidak valid');
    }
  };
  reader.readAsText(file);
}

function exportOrdersCSV() {
  const lines = [['ID', 'Waktu', 'Tipe Pesanan', 'Pelanggan', 'Metode', 'Subtotal', 'Diskon', 'Service', 'Pajak', 'Total']];
  for (const o of state.orders) {
    lines.push([
      o.id,
      new Date(o.time).toLocaleString('id-ID'),
      o.orderType || 'Dine In',
      `"${String(o.customer || '').replace(/"/g, '""')}"`,
      o.method,
      o.subtotal || o.total,
      o.discount || 0,
      o.service || 0,
      o.tax || 0,
      o.total
    ]);
  }
  const csv = lines.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `laporan-transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Laporan CSV diunduh');
}

/* Download PDF sesuai Tipe Laporan yang dipilih */
function exportReportPDF(forcedType, forcedPeriod) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    toast('Library PDF belum termuat');
    return;
  }
  const type = forcedType || state.reportType || 'semua';
  const period = forcedPeriod || state.reportPeriod || 'semua';

  const typeLabels = {
    semua: 'Laporan Lengkap (Keuangan, Pemasukan, Transaksi & Stok)',
    pemasukan: 'Laporan Pemasukan per Metode Pembayaran',
    transaksi: 'Laporan Rincian Transaksi Penjualan',
    pengeluaran: 'Laporan Pengeluaran Operasional',
    menu_terjual: 'Laporan Menu Terjual (Makanan & Minuman)',
    laba_rugi: 'Laporan Laba Rugi (Omzet, HPP & Pengeluaran)',
    stok: 'Laporan Stok Menu, Bahan Baku & Riwayat Restock HPP'
  };

  const periodLabels = {
    semua: 'Semua Waktu',
    hari_ini: 'Hari Ini',
    '7_hari': '7 Hari Terakhir',
    bulan_ini: 'Bulan Ini'
  };

  const orders = getFilteredOrders(period);
  const expenses = getFilteredExpenses(period);
  const inc = summarizeIncomeByMethod(orders);
  const hppTotal = orders.reduce((s, o) => {
    const cs = (o.items || []).reduce((acc, it) => acc + (Number(it.cost) || 0) * (Number(it.qty) || 0), 0);
    return s + cs;
  }, 0);
  const keluarTotal = expenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const labaKotor = inc.total - hppTotal;
  const labaBersih = labaKotor - keluarTotal;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 16;

  const addLine = (txt, size = 10, bold = false, gap = 6) => {
    if (y > 280) {
      doc.addPage();
      y = 16;
    }
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.text(String(txt), 14, y);
    y += gap;
  };

  addLine(state.store.name || "D'PAWIRO", 15, true, 6);
  if (state.store.address) addLine(state.store.address, 9, false, 5);
  addLine(typeLabels[type] || 'Laporan Keuangan', 11, true, 6);
  addLine(`Periode: ${periodLabels[period] || period} • Dicetak: ${new Date().toLocaleString('id-ID')}`, 9, false, 8);

  if (type === 'semua' || type === 'pemasukan') {
    addLine('RINCIAN PEMASUKAN PER METODE BAYAR', 10, true, 6);
    addLine(`- Tunai           : ${rp(inc.Tunai)}`, 10, false, 5);
    addLine(`- QRIS            : ${rp(inc.QRIS)}`, 10, false, 5);
    addLine(`- Pembayaran Lain : ${rp(inc.Lainnya)}`, 10, false, 5);
    const otherKeys = Object.keys(inc.detail).filter((k) => !['tunai', 'qris'].includes(k.toLowerCase()));
    for (const k of otherKeys) {
      addLine(`   * ${k}: ${rp(inc.detail[k])}`, 9, false, 5);
    }
    addLine(`Total Pemasukan (${orders.length} transaksi): ${rp(inc.total)}`, 10, true, 8);
  }

  if (type === 'semua' || type === 'laba_rugi') {
    addLine('RINGKASAN LABA RUGI', 10, true, 6);
    addLine(`- Omzet Penjualan   : ${rp(inc.total)}`, 10, false, 5);
    addLine(`- Total HPP (Modal) : ${rp(hppTotal)}`, 10, false, 5);
    addLine(`- Laba Kotor        : ${rp(labaKotor)}`, 10, false, 5);
    addLine(`- Pengeluaran Ops   : ${rp(keluarTotal)}`, 10, false, 5);
    addLine(`- Laba Bersih       : ${rp(labaBersih)}`, 10, true, 8);
  }

  if (type === 'semua' || type === 'transaksi') {
    addLine(`DAFTAR TRANSAKSI (${orders.length})`, 10, true, 6);
    if (!orders.length) {
      addLine('Tidak ada transaksi pada periode ini.', 9, false, 6);
    } else {
      for (const o of orders) {
        const dt = new Date(o.time).toLocaleString('id-ID', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        addLine(`${o.id} | ${dt} | ${o.orderType || 'Dine In'} | ${o.customer || '-'} | ${o.method} | ${rp(o.total)}`, 9, false, 5);
      }
      y += 3;
    }
  }

  if (type === 'semua' || type === 'pengeluaran') {
    addLine(`DAFTAR PENGELUARAN (${expenses.length})`, 10, true, 6);
    if (!expenses.length) {
      addLine('Tidak ada catatan pengeluaran pada periode ini.', 9, false, 6);
    } else {
      for (const ex of expenses) {
        const dt = new Date(ex.time).toLocaleDateString('id-ID');
        addLine(`${dt} | ${ex.title} | ${rp(ex.amount)}`, 9, false, 5);
      }
      y += 3;
    }
  }

  if (type === 'menu_terjual' || type === 'semua') {
    const sold = summarizeSoldMenuByKind(orders);
    addLine(`LAPORAN MENU TERJUAL — MAKANAN (${sold.makananQty} porsi • ${rp(sold.makananOmzet)})`, 10, true, 6);
    if (!sold.makanan.length) {
      addLine('Belum ada penjualan makanan pada periode ini.', 9, false, 5);
    } else {
      for (const row of sold.makanan) {
        addLine(`- ${row.name}: ${row.qty} porsi (${rp(row.omzet)})`, 9, false, 5);
      }
    }
    y += 2;
    addLine(`LAPORAN MENU TERJUAL — MINUMAN (${sold.minumanQty} porsi • ${rp(sold.minumanOmzet)})`, 10, true, 6);
    if (!sold.minuman.length) {
      addLine('Belum ada penjualan minuman pada periode ini.', 9, false, 5);
    } else {
      for (const row of sold.minuman) {
        addLine(`- ${row.name}: ${row.qty} porsi (${rp(row.omzet)})`, 9, false, 5);
      }
    }
    y += 3;
  }

  if (type === 'semua' || type === 'stok') {
    addLine(`DAFTAR STOK & HPP MENU (${state.menu.length})`, 10, true, 6);
    for (const m of state.menu) {
      addLine(`${m.name} (${m.cat || 'Umum'}) | Stok: ${Number(m.stock || 0)} | HPP: ${rp(m.cost || 0)} | Jual: ${rp(m.price)}`, 9, false, 5);
    }
    if (state.ingredients.length) {
      y += 2;
      addLine(`DAFTAR STOK BAHAN BAKU (${state.ingredients.length})`, 10, true, 6);
      for (const ing of state.ingredients) {
        addLine(`${ing.name}: ${Number(ing.stock || 0)} ${ing.unit} | Harga: ${rp(ing.costPerUnit || 0)}/${ing.unit}`, 9, false, 5);
      }
    }
    if (state.stockLogs.length) {
      y += 3;
      addLine('RIWAYAT RESTOCK & UPDATE HPP TERAKHIR', 10, true, 6);
      for (const lg of state.stockLogs.slice(0, 25)) {
        const dt = new Date(lg.time).toLocaleDateString('id-ID');
        addLine(`${dt} | ${lg.menuName}: ${lg.oldStock} + ${lg.addQty} = ${lg.newStock} | HPP ${rp(lg.oldCost)} -> ${rp(lg.avgCost)} (${lg.mode})`, 8.5, false, 5);
      }
    }
  }

  const slug = `${type}-${period}-${new Date().toISOString().slice(0, 10)}`;
  doc.save(`laporan-${slug}.pdf`);
  toast(`PDF (${typeLabels[type]?.split('(')[0].trim() || type}) diunduh`);
}

async function resetOrdersOnly() {
  state.orders = [];
  state.expenses = [];
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Riwayat transaksi & pengeluaran dikosongkan');
}

function renderHeader() {
  const hd = document.getElementById('hd');
  if (!hd) return;
  const theme = document.documentElement.getAttribute('data-theme') || 'light';
  const tabs = [
    ['kasir', 'Kasir'],
    ['riwayat', 'Riwayat'],
    ['kelola', 'Kelola']
  ];
  const tabHtml = tabs.map(([key, label]) =>
    `<button type="button" class="tab f0 ${state.tab === key ? 'on' : ''}" style="padding:5px 9px;font-size:12px" onclick="setTab('${key}')">${label}</button>`
  ).join('');

  hd.style.flexWrap = 'nowrap';
  hd.style.alignItems = 'center';
  hd.style.justifyContent = 'space-between';
  hd.style.gap = '6px';
  hd.innerHTML = `
    <b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;min-width:0">${esc(state.store.name || "D'PAWIRO")}</b>
    <div class="row f0" style="gap:4px;flex-wrap:nowrap;align-items:center">
      ${tabHtml}
      <button type="button" class="tab f0" style="padding:5px 8px;font-size:12px" onclick="toggleTheme()">${theme === 'dark' ? 'Terang' : 'Gelap'}</button>
    </div>
  `;
}

function renderKasir() {
  const cats = ['Semua', ...getAllCategories()];
  const catButtons = cats.map((c) =>
    `<button type="button" class="btn s ${state.cat === c ? '' : 'g'}" onclick="state.cat=${JSON.stringify(c)}; saveLocalState(); render();">${esc(c)}</button>`
  ).join('');

  const q = (state.search || '').trim().toLowerCase();
  const filtered = state.menu.filter((item) => {
    if (item.active === false) return false;
    const matchCat = state.cat === 'Semua' || (item.cat || 'Umum') === state.cat;
    const matchQ = !q || item.name.toLowerCase().includes(q) || (item.cat || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const menuCards = filtered.map((item) => {
    const vCount = getMenuVariants(item).length;
    return `
      <button type="button" class="pr" onclick="addToCart('${esc(item.id)}')">
        <span class="badge">${esc(item.cat || 'Menu')}${vCount ? ` • ${vCount} varian` : ''}</span>
        <b>${esc(item.name)}</b>
        <span class="ok" style="font-weight:700">${rp(item.price)}</span>
        <span class="mut">Stok: ${Number(item.stock ?? 0)}</span>
      </button>
    `;
  }).join('');

  return `
    <div class="two">
      <div>
        <div class="card">
          <input type="search" placeholder="Cari menu..." value="${esc(state.search)}" oninput="state.search=this.value; saveLocalState(); render();">
          <div class="row" style="margin-top:8px;flex-wrap:wrap">${catButtons}</div>
        </div>
        <div class="grid">${menuCards || '<div class="card mut">Menu tidak ditemukan.</div>'}</div>
      </div>
      <div id="cart" class="card"></div>
    </div>
  `;
}

function renderCart() {
  const box = document.getElementById('cart');
  if (!box) return;

  const linesHtml = state.cart.length
    ? state.cart.map((it) => `
        <div class="ln">
          <div>
            <strong>${esc(it.name)}</strong>
            <div class="mut">${rp(it.price)}</div>
          </div>
          <div class="qty">
            <button type="button" onclick="changeQty('${esc(it.lineKey || it.id)}', -1)">-</button>
            <span>${it.qty}</span>
            <button type="button" onclick="changeQty('${esc(it.lineKey || it.id)}', 1)">+</button>
          </div>
        </div>
      `).join('')
    : `<div class="mut" style="padding:12px 0">Belum ada item di keranjang.</div>`;

  const { subtotal, disc, service, tax, total } = calcTotals();
  const methods = ['Tunai', 'QRIS', 'Transfer'];
  const payBtns = methods.map((m) =>
    `<button type="button" class="btn g s ${state.payMethod === m ? 'on' : ''}" onclick="state.payMethod='${m}'; saveLocalState(); renderCart();">${m}</button>`
  ).join('');

  const cashVal = Number(state.cashReceived || 0);
  const change = state.payMethod === 'Tunai' && cashVal > total ? cashVal - total : 0;

  box.innerHTML = `
    <div class="row sp">
      <h2 style="margin:0">Keranjang</h2>
      ${state.cart.length ? `<button type="button" class="btn g s" onclick="clearCart()">Kosongkan</button>` : ''}
    </div>
    <div style="margin-top:8px">${linesHtml}</div>
    <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--ln)">
      <div class="row sp mut"><span>Subtotal</span><span>${rp(subtotal)}</span></div>
      ${disc > 0 ? `<div class="row sp mut"><span>Diskon</span><span>-${rp(disc)}</span></div>` : ''}
      ${service > 0 ? `<div class="row sp mut"><span>Service (${state.store.servicePct}%)</span><span>${rp(service)}</span></div>` : ''}
      ${tax > 0 ? `<div class="row sp mut"><span>Pajak (${state.store.taxPct}%)</span><span>${rp(tax)}</span></div>` : ''}
      <div class="row sp" style="margin-top:6px">
        <strong>Total</strong>
        <span class="tot">${rp(total)}</span>
      </div>
    </div>
    <label>Diskon (Rp)</label>
    <input type="number" min="0" step="500" placeholder="0" value="${state.discount || ''}" oninput="state.discount=Number(this.value||0); saveLocalState(); renderCart();">
    <label>Tipe pesanan</label>
    <div class="pay">
      ${['Dine In', 'Take Away'].map((tp) =>
        `<button type="button" class="btn g s ${(state.orderType || 'Dine In') === tp ? 'on' : ''}" onclick="state.orderType='${tp}'; saveLocalState(); renderCart();">${tp}</button>`
      ).join('')}
    </div>
    <label>Nama pelanggan / meja</label>
    <input type="text" placeholder="Opsional" value="${esc(state.customer)}" oninput="state.customer=this.value; saveLocalState();">
    <label>Catatan pesanan</label>
    <input type="text" placeholder="Contoh: Es sedikit, tanpa gula" value="${esc(state.note)}" oninput="state.note=this.value; saveLocalState();">
    <label>Metode bayar</label>
    <div class="pay">${payBtns}</div>
    ${state.payMethod === 'Tunai' ? `
      <label>Uang diterima</label>
      <input type="number" min="0" step="500" placeholder="${total}" value="${esc(state.cashReceived)}" oninput="state.cashReceived=this.value; saveLocalState(); renderCart();">
      <div class="row sp mut" style="margin-top:6px">
        <span>Kembalian</span>
        <strong class="ok">${rp(change)}</strong>
      </div>
    ` : ''}
    <button type="button" class="btn" style="width:100%;margin-top:12px" ${!state.cart.length ? 'disabled' : ''} onclick="processPayment()">Bayar ${rp(total)}</button>
  `;
}

function renderRiwayat() {
  const inc = summarizeIncomeByMethod(state.orders);
  const keluar = state.expenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const rows = state.orders.map((o) => {
    const isRef = o.status === 'refunded';
    return `
    <tr style="${isRef ? 'opacity:0.72' : ''}">
      <td>
        <strong>${esc(o.id)}</strong> ${isRef ? '<span class="bad">(Refund)</span>' : '<span class="ok">(Lunas)</span>'}
        <div class="mut">${esc(new Date(o.time).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }))}</div>
      </td>
      <td>${esc(o.customer || '-')}<div class="mut">${esc(o.orderType || 'Dine In')} • ${esc(o.method)}</div></td>
      <td class="n"><strong class="${isRef ? 'bad' : ''}">${isRef ? '-' : ''}${rp(o.total)}</strong></td>
      <td class="n">
        <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
          <button type="button" class="btn g s" onclick="showReceipt('${esc(o.id)}')">Cetak Ulang</button>
          ${!isRef ? `<button type="button" class="btn d s" onclick="openRefundModal('${esc(o.id)}')">Refund</button>` : ''}
        </div>
      </td>
    </tr>
  `;
  }).join('');

  return `
    <div class="card">
      <div class="row sp" style="flex-wrap:wrap;gap:8px">
        <div>
          <div class="mut">Total Pemasukan (${state.orders.length} transaksi)</div>
          <div class="tot">${rp(inc.total)}</div>
        </div>
        <div class="row" style="flex-wrap:wrap;gap:6px">
          <button type="button" class="btn g s" onclick="syncFromFirestore()">Sinkronkan</button>
          <button type="button" class="btn g s" onclick="exportOrdersCSV()">CSV</button>
          <button type="button" class="btn s" onclick="exportReportPDF('pemasukan', 'semua')">PDF Pemasukan</button>
        </div>
      </div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:10px">
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Tunai</div>
          <strong>${rp(inc.Tunai)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">QRIS</div>
          <strong class="ok">${rp(inc.QRIS)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Pembayaran Lain</div>
          <strong>${rp(inc.Lainnya)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Pengeluaran</div>
          <strong class="bad">${rp(keluar)}</strong>
        </div>
      </div>
    </div>
    <div class="card tw">
      <table>
        <thead>
          <tr><th>ID</th><th>Pelanggan</th><th class="n">Total</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="4" class="mut">Belum ada transaksi.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;
}

function getRecipeForMenu(menuId) {
  const list = state.recipes?.[menuId];
  return Array.isArray(list) ? list : [];
}

function calcRecipeCost(menuId) {
  const recipe = getRecipeForMenu(menuId);
  if (!recipe.length) return null;
  let total = 0;
  for (const row of recipe) {
    const ing = state.ingredients.find((x) => x.id === row.ingredientId);
    if (ing) {
      total += (Number(ing.costPerUnit) || 0) * (Number(row.qty) || 0);
    }
  }
  return Math.round(total);
}

function getEffectiveMenuCost(menuItem) {
  if (!menuItem) return 0;
  const recipeCost = calcRecipeCost(menuItem.id);
  if (recipeCost !== null && recipeCost > 0) return recipeCost;
  return Number(menuItem.cost) || 0;
}

function deductIngredientsForOrder(cartItems) {
  for (const line of cartItems) {
    const recipe = getRecipeForMenu(line.id);
    const soldQty = Number(line.qty) || 0;
    for (const r of recipe) {
      const ing = state.ingredients.find((x) => x.id === r.ingredientId);
      if (ing) {
        const used = (Number(r.qty) || 0) * soldQty;
        ing.stock = Math.max(0, Number((Number(ing.stock || 0) - used).toFixed(3)));
      }
    }
  }
}

async function addIngredientItem(e) {
  e.preventDefault();
  const name = (document.getElementById('ingName')?.value || '').trim();
  const unit = (document.getElementById('ingUnit')?.value || 'gram').trim();
  const stock = Math.max(0, Number(document.getElementById('ingStock')?.value || 0));
  const costPerUnit = Math.max(0, Number(document.getElementById('ingCost')?.value || 0));
  const minStock = Math.max(0, Number(document.getElementById('ingMin')?.value || 0));
  if (!name) {
    toast('Nama bahan wajib diisi');
    return;
  }
  state.ingredients.push({
    id: 'ing_' + Date.now(),
    name,
    unit,
    stock,
    costPerUnit,
    minStock
  });
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Bahan baku ditambahkan');
}

function restockIngredientModal(ingId) {
  const ing = state.ingredients.find((x) => x.id === ingId);
  if (!ing) return;
  const oldStock = Math.max(0, Number(ing.stock) || 0);
  const oldCost = Math.max(0, Number(ing.costPerUnit) || 0);

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Restock Bahan & Average Harga</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <strong>${esc(ing.name)}</strong> (${esc(ing.unit)})
      <div class="mut" style="margin-top:4px">Stok lama: <b>${oldStock} ${esc(ing.unit)}</b> • Harga/satuan lama: <b>${rp(oldCost)}</b></div>
    </div>
    <form onsubmit="submitIngredientRestock(event, '${esc(ing.id)}')">
      <label style="margin-top:0">Jumlah bahan masuk (+ ${esc(ing.unit)})</label>
      <input id="ingRsQty" type="number" min="0.1" step="any" required value="500" oninput="previewIngredientRestock('${esc(ing.id)}')">
      <label>Harga beli per ${esc(ing.unit)} baru (Rp)</label>
      <input id="ingRsCost" type="number" min="0" step="any" required value="${oldCost}" oninput="previewIngredientRestock('${esc(ing.id)}')">
      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="ingRsAvg" type="checkbox" checked style="width:auto;margin:0" onchange="previewIngredientRestock('${esc(ing.id)}')">
        <span>Hitung harga rata-rata (Weighted Average)</span>
      </label>
      <label class="row" style="margin-top:8px;cursor:pointer">
        <input id="ingRsExp" type="checkbox" style="width:auto;margin:0">
        <span>Catat ke Pengeluaran Operasional</span>
      </label>
      <div id="ingRsPreview" class="card" style="padding:10px;margin-top:10px;background:rgba(127,127,127,0.08)"></div>
      <div class="row" style="margin-top:14px;justify-content:flex-end">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan Bahan</button>
      </div>
    </form>
  `);
  previewIngredientRestock(ingId);
}

function previewIngredientRestock(ingId) {
  const ing = state.ingredients.find((x) => x.id === ingId);
  const box = document.getElementById('ingRsPreview');
  if (!ing || !box) return;
  const oldStock = Math.max(0, Number(ing.stock) || 0);
  const oldCost = Math.max(0, Number(ing.costPerUnit) || 0);
  const addQty = Math.max(0, Number(document.getElementById('ingRsQty')?.value || 0));
  const newCost = Math.max(0, Number(document.getElementById('ingRsCost')?.value || 0));
  const useAvg = Boolean(document.getElementById('ingRsAvg')?.checked);
  const { totalStock, finalCost, totalPurchase } = calcRestockAverage(oldStock, oldCost, addQty, newCost, useAvg);
  box.innerHTML = `
    <div class="row sp"><span>Stok baru</span><strong>${totalStock} ${esc(ing.unit)}</strong></div>
    <div class="row sp" style="margin-top:4px"><span>Harga/${esc(ing.unit)} baru</span><strong class="ok">${rp(finalCost)}</strong></div>
    <div class="row sp mut" style="margin-top:4px"><span>Total nilai belanja</span><span>${rp(totalPurchase)}</span></div>
  `;
}

async function submitIngredientRestock(e, ingId) {
  e.preventDefault();
  const ing = state.ingredients.find((x) => x.id === ingId);
  if (!ing) return;
  const oldStock = Math.max(0, Number(ing.stock) || 0);
  const oldCost = Math.max(0, Number(ing.costPerUnit) || 0);
  const addQty = Math.max(0, Number(document.getElementById('ingRsQty')?.value || 0));
  const newCost = Math.max(0, Number(document.getElementById('ingRsCost')?.value || 0));
  const useAvg = Boolean(document.getElementById('ingRsAvg')?.checked);
  const recExp = Boolean(document.getElementById('ingRsExp')?.checked);
  if (addQty <= 0) return;

  const { totalStock, finalCost, totalPurchase } = calcRestockAverage(oldStock, oldCost, addQty, newCost, useAvg);
  ing.stock = Number(totalStock.toFixed(3));
  ing.costPerUnit = finalCost;

  // Sinkronkan HPP menu yang memakai bahan ini jika menggunakan resep
  for (const m of state.menu) {
    const usesIng = getRecipeForMenu(m.id).some((r) => r.ingredientId === ing.id);
    if (usesIng) {
      const rCost = calcRecipeCost(m.id);
      if (rCost !== null && rCost > 0) m.cost = rCost;
    }
  }

  if (recExp && totalPurchase > 0) {
    state.expenses.unshift({
      id: 'EXP-' + Date.now().toString().slice(-6),
      time: new Date().toISOString(),
      title: `Bahan ${ing.name} (+${addQty} ${ing.unit})`,
      amount: Math.round(totalPurchase)
    });
  }
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Stok bahan ${ing.name} diperbarui`);
}

async function deleteIngredientItem(ingId) {
  state.ingredients = state.ingredients.filter((x) => x.id !== ingId);
  for (const key of Object.keys(state.recipes || {})) {
    state.recipes[key] = (state.recipes[key] || []).filter((r) => r.ingredientId !== ingId);
  }
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Bahan baku dihapus');
}

function editRecipeModal(menuId) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const recipe = getRecipeForMenu(menuId);
  const rowsHtml = recipe.length
    ? recipe.map((r, idx) => {
        const ing = state.ingredients.find((x) => x.id === r.ingredientId);
        const lineCost = Math.round((Number(ing?.costPerUnit) || 0) * (Number(r.qty) || 0));
        return `
          <div class="row sp" style="padding:6px 8px;border:1px solid var(--ln);border-radius:6px;margin-bottom:6px">
            <div>
              <strong>${esc(ing?.name || 'Bahan terhapus')}</strong>
              <div class="mut">Takaran: <b>${Number(r.qty) || 0} ${esc(ing?.unit || '')}</b> • Estimasi HPP: ${rp(lineCost)}</div>
            </div>
            <button type="button" class="btn d s" onclick="removeRecipeRow('${esc(menuId)}', ${idx})">Hapus</button>
          </div>
        `;
      }).join('')
    : '<div class="mut" style="margin-bottom:8px">Belum ada takaran resep untuk menu ini.</div>';

  const ingOptions = state.ingredients.map((i) =>
    `<option value="${esc(i.id)}">${esc(i.name)} (${esc(i.unit)} • Stok: ${Number(i.stock || 0)})</option>`
  ).join('');

  const totalRecipeCost = calcRecipeCost(menuId) || 0;

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Resep & HPP Menu</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <strong>${esc(m.name)}</strong>
      <div class="mut" style="margin-top:4px">Total HPP dari resep: <b class="ok">${rp(totalRecipeCost)}</b> • Harga jual: <b>${rp(m.price)}</b></div>
    </div>
    <div>${rowsHtml}</div>
    ${state.ingredients.length ? `
      <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--ln)">
        <label style="margin-top:0">Pilih bahan baku</label>
        <select id="recIngId">${ingOptions}</select>
        <label>Takaran per porsi</label>
        <input id="recQty" type="number" min="0.1" step="any" placeholder="Contoh: 18 (gram) atau 1 (butir)">
        <div class="row" style="margin-top:10px;justify-content:space-between;flex-wrap:wrap">
          <button type="button" class="btn g s" onclick="addRecipeRow('${esc(menuId)}')">+ Tambah ke Resep</button>
          <button type="button" class="btn s" onclick="applyRecipeCostToMenu('${esc(menuId)}')">Terapkan HPP ke Menu</button>
        </div>
      </div>
    ` : '<div class="mut">Tambahkan bahan baku terlebih dahulu di tab Bahan & Resep.</div>'}
  `);
}

function addRecipeRow(menuId) {
  const ingId = document.getElementById('recIngId')?.value || '';
  const qty = Number(document.getElementById('recQty')?.value || 0);
  if (!ingId || qty <= 0) {
    toast('Pilih bahan dan isi takaran > 0');
    return;
  }
  const cur = getRecipeForMenu(menuId).slice();
  const found = cur.find((x) => x.ingredientId === ingId);
  if (found) {
    found.qty = Number((Number(found.qty || 0) + qty).toFixed(3));
  } else {
    cur.push({ ingredientId: ingId, qty });
  }
  state.recipes[menuId] = cur;
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId);
  toast('Komposisi resep disimpan');
}

function removeRecipeRow(menuId, idx) {
  const cur = getRecipeForMenu(menuId).slice();
  cur.splice(idx, 1);
  state.recipes[menuId] = cur;
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId);
  toast('Komposisi resep dihapus');
}

async function applyRecipeCostToMenu(menuId) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const rCost = calcRecipeCost(menuId);
  if (rCost === null) {
    toast('Resep masih kosong');
    return;
  }
  m.cost = rCost;
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`HPP ${m.name} diupdate menjadi ${rp(rCost)}`);
}

function classifyMenuKind(catName, itemName = '') {
  const txt = `${String(catName || '')} ${String(itemName || '')}`.toLowerCase();
  if (/(minuman|kopi|teh|es |jus|susu|wedang|drink|beverage|latte|matcha|soda|air)/i.test(txt)) {
    return 'minuman';
  }
  if (/(makanan|nasi|sego|mie|bakmi|ayam|ikan|sate|lauk|food|meal|camilan|snack|goreng|roti)/i.test(txt)) {
    return 'makanan';
  }
  return 'makanan';
}

function summarizeSoldMenuByKind(orders) {
  const makananMap = {};
  const minumanMap = {};
  let makananQty = 0;
  let makananOmzet = 0;
  let minumanQty = 0;
  let minumanOmzet = 0;

  for (const o of orders) {
    if (o.status === 'refunded') continue;
    for (const it of (o.items || [])) {
      const baseMenu = state.menu.find((m) => m.id === it.id);
      const kind = classifyMenuKind(baseMenu?.cat || '', baseMenu?.name || it.name || '');
      const qty = Number(it.qty) || 0;
      const lineTotal = (Number(it.price) || 0) * qty;
      const key = it.name || baseMenu?.name || 'Item';
      if (kind === 'minuman') {
        minumanQty += qty;
        minumanOmzet += lineTotal;
        if (!minumanMap[key]) minumanMap[key] = { name: key, qty: 0, omzet: 0 };
        minumanMap[key].qty += qty;
        minumanMap[key].omzet += lineTotal;
      } else {
        makananQty += qty;
        makananOmzet += lineTotal;
        if (!makananMap[key]) makananMap[key] = { name: key, qty: 0, omzet: 0 };
        makananMap[key].qty += qty;
        makananMap[key].omzet += lineTotal;
      }
    }
  }

  return {
    makanan: Object.values(makananMap).sort((a, b) => b.qty - a.qty),
    minuman: Object.values(minumanMap).sort((a, b) => b.qty - a.qty),
    makananQty,
    makananOmzet,
    minumanQty,
    minumanOmzet
  };
}

function getPrintersByRole(role) {
  return (state.printers || []).filter((p) => p.enabled !== false && p.role === role);
}

function splitOrderItemsForStations(ord) {
  const kitchenItems = [];
  const barItems = [];
  for (const it of (ord.items || [])) {
    const baseMenu = state.menu.find((m) => m.id === it.id);
    const kind = classifyMenuKind(baseMenu?.cat || '', baseMenu?.name || it.name || '');
    if (kind === 'minuman') {
      barItems.push(it);
    } else {
      kitchenItems.push(it);
    }
  }
  return { kitchenItems, barItems };
}

function printStationTicket(orderId, stationMode) {
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) return;
  const { kitchenItems, barItems } = splitOrderItemsForStations(ord);

  let targetRole = 'pesanan';
  let title = 'TIKET PESANAN';
  let itemsToShow = ord.items || [];

  if (stationMode === 'dapur') {
    targetRole = 'dapur';
    title = 'TIKET DAPUR (MAKANAN)';
    itemsToShow = kitchenItems.length ? kitchenItems : (ord.items || []);
  } else if (stationMode === 'bar') {
    targetRole = 'bar';
    title = 'TIKET MEJA BAR (MINUMAN)';
    itemsToShow = barItems.length ? barItems : (ord.items || []);
  } else if (stationMode === 'tagihan') {
    targetRole = 'tagihan';
    title = 'TAGIHAN / STRUK PEMBAYARAN';
    itemsToShow = ord.items || [];
  }

  let matchedPrinters = getPrintersByRole(targetRole);
  if (!matchedPrinters.length && targetRole !== 'pesanan') {
    matchedPrinters = getPrintersByRole('pesanan');
  }
  if (!matchedPrinters.length) {
    matchedPrinters = getPrintersByRole('tagihan');
  }

  const printerLabel = matchedPrinters.length
    ? matchedPrinters.map((p) => `${p.name} (${p.paperWidth})`).join(', ')
    : 'Printer Default Sistem';

  state.printLogs.unshift({
    id: 'PRT-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    orderId: ord.id,
    station: title,
    printers: printerLabel
  });
  saveLocalState();

  const itemsHtml = itemsToShow.map((it) => `
    <div class="ln">
      <div>
        <strong>${esc(it.name)}</strong>
        ${stationMode === 'tagihan' || stationMode === 'pesanan' ? `<div class="mut">${it.qty} x ${rp(it.price)}</div>` : ''}
      </div>
      <strong>${stationMode === 'dapur' || stationMode === 'bar' ? `${it.qty}x` : rp(it.qty * it.price)}</strong>
    </div>
  `).join('');

  openModal(`
    <div style="text-align:center;margin-bottom:10px">
      <h2 style="margin:0">${esc(title)}</h2>
      <div class="mut"><b>${esc(ord.id)}</b> • <b>${esc(ord.orderType || 'Dine In')}</b> • Pelanggan: ${esc(ord.customer)}</div>
      ${ord.note ? `<div class="mut">Catatan: <b>${esc(ord.note)}</b></div>` : ''}
      <div class="mut" style="margin-top:4px">Target Printer: <strong>${esc(printerLabel)}</strong></div>
    </div>
    <div class="np" style="margin-bottom:10px;padding:8px;border:1px dashed var(--ln);border-radius:8px">
      <div class="mut" style="margin-bottom:6px">Sambung Cepat Printer (jika terputus saat pindah aplikasi):</div>
      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${(state.printers || []).map((p) => `
          <button type="button" class="btn ${p.connected ? 'g' : ''} s" onclick="toggleReconnectPrinter('${esc(p.id)}').then(() => printStationTicket('${esc(ord.id)}', '${esc(stationMode)}'))">
            ${p.connected ? '✓ ' : '↻ '}${esc(p.name)}
          </button>
        `).join('')}
      </div>
    </div>
    <div>${itemsHtml || '<div class="mut">Tidak ada item pada pos ini.</div>'}</div>
    ${stationMode === 'tagihan' || stationMode === 'pesanan' ? `
      <div class="row sp" style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--ln)">
        <strong>Total</strong>
        <span class="tot">${rp(ord.total)}</span>
      </div>
    ` : ''}
    <div class="row np" style="margin-top:14px;justify-content:flex-end;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
      <button type="button" class="btn s" onclick="window.print()">Cetak Sekarang</button>
    </div>
  `);
}

async function addPrinterDevice(e) {
  e.preventDefault();
  const name = (document.getElementById('prName')?.value || '').trim();
  const role = (document.getElementById('prRole')?.value || 'pesanan').trim();
  const paperWidth = (document.getElementById('prPaper')?.value || '58mm').trim();
  const connection = (document.getElementById('prConn')?.value || 'Bluetooth / USB').trim();
  if (!name) {
    toast('Nama printer wajib diisi');
    return;
  }
  state.printers.push({
    id: 'pr_' + Date.now(),
    name,
    role,
    paperWidth,
    connection,
    enabled: true
  });
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Printer ditambahkan');
}

async function toggleReconnectPrinter(id) {
  const p = state.printers.find((x) => x.id === id);
  if (!p) return;
  p.reconnecting = true;
  p.enabled = true;
  p.lastReconnectAt = new Date().toISOString();
  saveLocalState();
  render();

  // Coba sambungkan ulang Web Bluetooth / Web Serial jika tersedia dan dipilih
  try {
    if (String(p.connection || '').toLowerCase().includes('bluetooth') && navigator.bluetooth && typeof navigator.bluetooth.requestDevice === 'function') {
      toast(`Menghubungkan ulang ${p.name}...`);
    }
  } catch (_) {}

  await new Promise((r) => setTimeout(r, 350));
  p.reconnecting = false;
  p.connected = true;
  saveLocalState();
  await syncToFirestore();
  render();
  toast(`Koneksi ${p.name} disegarkan / siap cetak`);
}

async function togglePrinterDevice(id) {
  const p = state.printers.find((x) => x.id === id);
  if (!p) return;
  p.enabled = p.enabled === false ? true : false;
  saveLocalState();
  await syncToFirestore();
  render();
}

async function updatePrinterRole(id, role) {
  const p = state.printers.find((x) => x.id === id);
  if (!p) return;
  p.role = role;
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Fungsi printer diperbarui');
}

async function deletePrinterDevice(id) {
  state.printers = state.printers.filter((x) => x.id !== id);
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Printer dihapus');
}

function renderKelola() {
  const cfg = getSavedFirebaseConfig();
  const ordersFiltered = getFilteredOrders(state.reportPeriod);
  const expensesFiltered = getFilteredExpenses(state.reportPeriod);
  const inc = summarizeIncomeByMethod(ordersFiltered);

  const hppTotal = ordersFiltered.reduce((s, o) => {
    const costSum = (o.items || []).reduce((cs, it) => cs + (Number(it.cost) || 0) * (Number(it.qty) || 0), 0);
    return s + costSum;
  }, 0);
  const keluar = expensesFiltered.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const labaKotor = inc.total - hppTotal;
  const labaBersih = labaKotor - keluar;

  const allCats = getAllCategories();
  const catOptions = allCats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  const catChips = allCats.map((c) => `
    <span class="badge" style="display:inline-flex;align-items:center;gap:6px;padding:4px 8px">
      ${esc(c)}
      <button type="button" style="border:0;background:none;color:inherit;cursor:pointer;font-weight:700;padding:0" onclick="deleteCategory(${JSON.stringify(c)})">×</button>
    </span>
  `).join('');

  const filterCatBtns = ['Semua', ...allCats].map((c) =>
    `<button type="button" class="btn s ${state.manageCat === c ? '' : 'g'}" onclick="state.manageCat=${JSON.stringify(c)}; render();">${esc(c)}</button>`
  ).join('');

  const mq = (state.manageSearch || '').trim().toLowerCase();
  const filteredMenu = state.menu.filter((m) => {
    const okCat = state.manageCat === 'Semua' || (m.cat || 'Umum') === state.manageCat;
    const okQ = !mq || m.name.toLowerCase().includes(mq) || (m.cat || '').toLowerCase().includes(mq);
    return okCat && okQ;
  });

  const menuRows = filteredMenu.map((m) => `
    <tr>
      <td>
        <strong>${esc(m.name)}</strong> ${m.active === false ? '<span class="bad">(Nonaktif)</span>' : ''}
        <div class="mut">${esc(m.cat || 'Umum')} • HPP ${rp(m.cost || 0)}${getMenuVariants(m).length ? ` • Varian: ${esc(getMenuVariants(m).map((v) => v.name).join(', '))}` : ''}</div>
        <div class="row" style="margin-top:4px;gap:4px;flex-wrap:wrap">
          <button type="button" class="btn g s" style="padding:2px 8px" onclick="adjustMenuStock('${esc(m.id)}', -1)">-1</button>
          <span class="mut">Stok: <b>${Number(m.stock ?? 0)}</b></span>
          <button type="button" class="btn g s" style="padding:2px 8px" onclick="adjustMenuStock('${esc(m.id)}', 1)">+1</button>
          <button type="button" class="btn s" style="padding:2px 8px" onclick="restockModal('${esc(m.id)}')">+ Restock / HPP</button>
        </div>
      </td>
      <td class="n"><strong>${rp(m.price)}</strong></td>
      <td class="n">
        <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
          <button type="button" class="btn g s" onclick="editMenuModal('${esc(m.id)}')">Edit</button>
          <button type="button" class="btn d s" onclick="deleteMenuItem('${esc(m.id)}')">Hapus</button>
        </div>
      </td>
    </tr>
  `).join('');

  const expenseRows = state.expenses.slice(0, 15).map((ex) => `
    <tr>
      <td><strong>${esc(ex.title)}</strong><div class="mut">${esc(new Date(ex.time).toLocaleDateString('id-ID'))}</div></td>
      <td class="n">${rp(ex.amount)}</td>
      <td class="n"><button type="button" class="btn d s" onclick="deleteExpense('${esc(ex.id)}')">Hapus</button></td>
    </tr>
  `).join('');

  const stockLogRows = state.stockLogs.slice(0, 10).map((lg) => `
    <tr>
      <td>
        <strong>${esc(lg.menuName)}</strong>
        <div class="mut">${esc(new Date(lg.time).toLocaleDateString('id-ID'))} • Stok ${lg.oldStock} + ${lg.addQty} = <b>${lg.newStock}</b></div>
      </td>
      <td class="n">
        <div>HPP: <strong>${rp(lg.avgCost)}</strong></div>
        <div class="mut">(${rp(lg.oldCost)} → ${lg.mode})</div>
      </td>
    </tr>
  `).join('');

  const subTab = state.manageSubTab || 'menu';
  const subNav = `
    <div class="card" style="padding:8px">
      <div class="row" style="gap:6px;flex-wrap:wrap">
        <button type="button" class="btn s ${subTab === 'menu' ? '' : 'g'}" onclick="state.manageSubTab='menu'; saveLocalState(); render();">Menu & Keuangan</button>
        <button type="button" class="btn s ${subTab === 'laporan' ? '' : 'g'}" onclick="state.manageSubTab='laporan'; saveLocalState(); render();">Laporan Stok & Terjual</button>
        <button type="button" class="btn s ${subTab === 'stok' ? '' : 'g'}" onclick="state.manageSubTab='stok'; saveLocalState(); render();">Menu Stok</button>
        <button type="button" class="btn s ${subTab === 'bahan_resep' ? '' : 'g'}" onclick="state.manageSubTab='bahan_resep'; saveLocalState(); render();">Bahan & Resep</button>
        <button type="button" class="btn s ${subTab === 'printer' ? '' : 'g'}" onclick="state.manageSubTab='printer'; saveLocalState(); render();">Pengaturan Printer</button>
      </div>
    </div>
  `;

  const stokSectionHtml = `
    <div class="card tw">
      <h2 style="margin-top:0">Menu Stok (Stok Menu & HPP Average)</h2>
      <div class="mut" style="margin-bottom:8px">Kelola stok porsi menu, tambah restock dengan harga beli baru (otomatis hitung HPP rata-rata), dan pantau riwayat stok.</div>
      <table>
        <thead>
          <tr><th>Menu</th><th>Stok & HPP</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${state.menu.map((m) => {
            const effCost = getEffectiveMenuCost(m);
            const isLow = Number(m.stock || 0) <= 5;
            return `
              <tr>
                <td><strong>${esc(m.name)}</strong><div class="mut">${esc(m.cat || 'Umum')} • Jual ${rp(m.price)}</div></td>
                <td>
                  <strong class="${isLow ? 'bad' : 'ok'}">Stok: ${Number(m.stock ?? 0)}</strong>
                  <div class="mut">HPP: <b>${rp(effCost)}</b></div>
                </td>
                <td class="n">
                  <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
                    <button type="button" class="btn g s" onclick="adjustMenuStock('${esc(m.id)}', -1)">-1</button>
                    <button type="button" class="btn g s" onclick="adjustMenuStock('${esc(m.id)}', 1)">+1</button>
                    <button type="button" class="btn s" onclick="restockModal('${esc(m.id)}')">+ Restock / HPP</button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
      ${state.stockLogs.length ? `
        <h3 style="margin:14px 0 6px">Riwayat Update Stok & Average HPP</h3>
        <table>
          <thead><tr><th>Menu & Perubahan Stok</th><th class="n">Update HPP</th></tr></thead>
          <tbody>${stockLogRows}</tbody>
        </table>
      ` : ''}
    </div>
  `;

  const bahanResepSectionHtml = `
    <div class="card">
      <h2 style="margin-top:0">Tambah Bahan Baku</h2>
      <form onsubmit="addIngredientItem(event)">
        <label style="margin-top:0">Nama bahan</label>
        <input id="ingName" type="text" required placeholder="Contoh: Susu UHT / Gula Aren / Telur">
        <div class="two" style="gap:8px">
          <div>
            <label>Satuan</label>
            <input id="ingUnit" type="text" required value="gram" placeholder="gram / ml / butir / pcs">
          </div>
          <div>
            <label>Stok awal</label>
            <input id="ingStock" type="number" min="0" step="any" value="1000">
          </div>
        </div>
        <div class="two" style="gap:8px">
          <div>
            <label>Harga beli per satuan (Rp)</label>
            <input id="ingCost" type="number" min="0" step="any" value="50">
          </div>
          <div>
            <label>Batas stok minimum</label>
            <input id="ingMin" type="number" min="0" step="any" value="200">
          </div>
        </div>
        <button type="submit" class="btn s" style="margin-top:10px">Simpan Bahan Baku</button>
      </form>
    </div>

    <div class="card tw">
      <h2 style="margin-top:0">Daftar Stok Bahan Baku (${state.ingredients.length})</h2>
      <div class="mut" style="margin-bottom:8px">Stok bahan berkurang otomatis saat transaksi kasir sesuai resep.</div>
      <table>
        <thead>
          <tr><th>Bahan</th><th>Stok & Harga/Satuan</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${state.ingredients.map((ing) => {
            const isLow = Number(ing.stock || 0) <= Number(ing.minStock || 0);
            return `
              <tr>
                <td><strong>${esc(ing.name)}</strong><div class="mut">Min: ${Number(ing.minStock || 0)} ${esc(ing.unit)}</div></td>
                <td>
                  <strong class="${isLow ? 'bad' : 'ok'}">${Number(ing.stock || 0)} ${esc(ing.unit)}</strong>
                  <div class="mut">@ ${rp(ing.costPerUnit || 0)} / ${esc(ing.unit)}</div>
                </td>
                <td class="n">
                  <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
                    <button type="button" class="btn s" onclick="restockIngredientModal('${esc(ing.id)}')">+ Restock</button>
                    <button type="button" class="btn d s" onclick="deleteIngredientItem('${esc(ing.id)}')">Hapus</button>
                  </div>
                </td>
              </tr>
            `;
          }).join('') || '<tr><td colspan="3" class="mut">Belum ada bahan baku.</td></tr>'}
        </tbody>
      </table>
    </div>

    <div class="card tw">
      <h2 style="margin-top:0">Resep & Kalkulasi HPP Tiap Menu</h2>
      <div class="mut" style="margin-bottom:8px">Atur komposisi bahan per porsi untuk menghitung HPP otomatis.</div>
      <table>
        <thead>
          <tr><th>Menu</th><th>Komposisi Resep</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${state.menu.map((m) => {
            const rec = getRecipeForMenu(m.id);
            const recCost = calcRecipeCost(m.id);
            const summary = rec.length
              ? rec.map((r) => {
                  const ing = state.ingredients.find((x) => x.id === r.ingredientId);
                  return `${ing?.name || 'Bahan'} (${r.qty} ${ing?.unit || ''})`;
                }).join(', ')
              : 'Belum diatur';
            return `
              <tr>
                <td><strong>${esc(m.name)}</strong><div class="mut">HPP Resep: <b>${recCost !== null ? rp(recCost) : rp(m.cost || 0)}</b></div></td>
                <td class="mut">${esc(summary)}</td>
                <td class="n"><button type="button" class="btn g s" onclick="editRecipeModal('${esc(m.id)}')">Atur Resep</button></td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;

  const soldSummary = summarizeSoldMenuByKind(ordersFiltered);
  const laporanSectionHtml = `
    <div class="card">
      <div class="row sp" style="flex-wrap:wrap;gap:8px">
        <div>
          <h2 style="margin:0">Laporan Stok & Menu Terjual</h2>
          <div class="mut">Terpisah otomatis berdasarkan <strong>Makanan</strong> dan <strong>Minuman</strong></div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <select onchange="state.reportPeriod=this.value; saveLocalState(); render();" style="width:auto">
            <option value="semua" ${state.reportPeriod === 'semua' ? 'selected' : ''}>Semua Waktu</option>
            <option value="hari_ini" ${state.reportPeriod === 'hari_ini' ? 'selected' : ''}>Hari Ini</option>
            <option value="7_hari" ${state.reportPeriod === '7_hari' ? 'selected' : ''}>7 Hari Terakhir</option>
            <option value="bulan_ini" ${state.reportPeriod === 'bulan_ini' ? 'selected' : ''}>Bulan Ini</option>
          </select>
          <button type="button" class="btn s" onclick="exportReportPDF('menu_terjual', state.reportPeriod)">PDF Terjual</button>
          <button type="button" class="btn g s" onclick="exportReportPDF('stok', state.reportPeriod)">PDF Stok</button>
        </div>
      </div>

      <div class="two" style="gap:10px;margin-top:12px">
        <div class="card" style="margin:0;padding:10px">
          <h3 style="margin:0 0 6px">Menu Terjual — Makanan (${soldSummary.makananQty} porsi)</h3>
          <div class="mut" style="margin-bottom:8px">Omzet Makanan: <strong class="ok">${rp(soldSummary.makananOmzet)}</strong></div>
          ${soldSummary.makanan.length ? soldSummary.makanan.map((r) => `
            <div class="ln">
              <span>${esc(r.name)}</span>
              <strong>${r.qty} porsi • ${rp(r.omzet)}</strong>
            </div>
          `).join('') : '<div class="mut">Belum ada penjualan makanan.</div>'}
        </div>

        <div class="card" style="margin:0;padding:10px">
          <h3 style="margin:0 0 6px">Menu Terjual — Minuman (${soldSummary.minumanQty} porsi)</h3>
          <div class="mut" style="margin-bottom:8px">Omzet Minuman: <strong class="ok">${rp(soldSummary.minumanOmzet)}</strong></div>
          ${soldSummary.minuman.length ? soldSummary.minuman.map((r) => `
            <div class="ln">
              <span>${esc(r.name)}</span>
              <strong>${r.qty} porsi • ${rp(r.omzet)}</strong>
            </div>
          `).join('') : '<div class="mut">Belum ada penjualan minuman.</div>'}
        </div>
      </div>
    </div>

    <div class="card tw">
      <h2 style="margin-top:0">Laporan Stok Menu & Bahan Baku</h2>
      <table>
        <thead><tr><th>Menu</th><th>Kategori</th><th class="n">Stok</th><th class="n">HPP</th></tr></thead>
        <tbody>
          ${state.menu.map((m) => `
            <tr>
              <td><strong>${esc(m.name)}</strong></td>
              <td class="mut">${esc(m.cat || 'Umum')}</td>
              <td class="n"><strong class="${Number(m.stock || 0) <= 5 ? 'bad' : 'ok'}">${Number(m.stock ?? 0)}</strong></td>
              <td class="n">${rp(getEffectiveMenuCost(m))}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <h3 style="margin:14px 0 6px">Stok Bahan Baku</h3>
      <table>
        <thead><tr><th>Bahan</th><th>Satuan</th><th class="n">Stok</th><th class="n">Harga/Satuan</th></tr></thead>
        <tbody>
          ${state.ingredients.map((ing) => `
            <tr>
              <td><strong>${esc(ing.name)}</strong></td>
              <td class="mut">${esc(ing.unit)}</td>
              <td class="n"><strong class="${Number(ing.stock || 0) <= Number(ing.minStock || 0) ? 'bad' : 'ok'}">${Number(ing.stock || 0)}</strong></td>
              <td class="n">${rp(ing.costPerUnit || 0)}</td>
            </tr>
          `).join('') || '<tr><td colspan="4" class="mut">Belum ada bahan baku.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  const roleLabels = {
    pesanan: 'Cetak Pesanan (Order Tiket)',
    dapur: 'Printer Dapur (Makanan)',
    bar: 'Printer Meja Bar (Minuman)',
    tagihan: 'Cetak Tagihan / Struk'
  };

  const printerSectionHtml = `
    <div class="card">
      <h2 style="margin-top:0">Tambah Printer Baru (Bisa Lebih dari 1)</h2>
      <form onsubmit="addPrinterDevice(event)">
        <label style="margin-top:0">Nama printer</label>
        <input id="prName" type="text" required placeholder="Contoh: Printer Dapur 2 / Printer Kasir Utama">
        <div class="two" style="gap:8px">
          <div>
            <label>Fungsi / pos cetak</label>
            <select id="prRole">
              <option value="pesanan">Cetak Pesanan</option>
              <option value="dapur">Printer Dapur</option>
              <option value="bar">Printer Meja Bar</option>
              <option value="tagihan">Cetak Tagihan</option>
            </select>
          </div>
          <div>
            <label>Ukuran kertas</label>
            <select id="prPaper">
              <option value="58mm">58mm</option>
              <option value="80mm">80mm</option>
            </select>
          </div>
        </div>
        <label>Koneksi</label>
        <input id="prConn" type="text" value="Bluetooth / USB / LAN" placeholder="Bluetooth / USB / LAN / Wi-Fi">
        <button type="submit" class="btn" style="margin-top:10px">+ Tambah Printer</button>
      </form>
    </div>

    <div class="card tw">
      <h2 style="margin-top:0">Daftar Printer Terdaftar (${state.printers.length})</h2>
      <div class="mut" style="margin-bottom:8px">Anda dapat mendaftarkan lebih dari 1 printer dan mengatur fungsi cetak untuk <b>Pesanan</b>, <b>Dapur</b>, <b>Meja Bar</b>, maupun <b>Tagihan</b>.</div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">
        ${state.printers.map((p) => `
          <label class="badge" style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;cursor:pointer">
            <input type="checkbox" style="width:auto;margin:0" ${p.enabled !== false ? 'checked' : ''} onchange="toggleReconnectPrinter('${esc(p.id)}')">
            <span><strong>${esc(p.name)}</strong> (${p.connected ? 'Terhubung' : 'Siap'})</span>
          </label>
        `).join('')}
      </div>
      <table>
        <thead>
          <tr><th>Printer</th><th>Fungsi Cetak</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${state.printers.map((p) => `
            <tr>
              <td>
                <strong>${esc(p.name)}</strong> ${p.enabled === false ? '<span class="bad">(Nonaktif)</span>' : '<span class="ok">(Aktif)</span>'}
                <div class="mut">${esc(p.paperWidth)} • ${esc(p.connection)}</div>
              </td>
              <td>
                <select onchange="updatePrinterRole('${esc(p.id)}', this.value)" style="margin:0">
                  <option value="pesanan" ${p.role === 'pesanan' ? 'selected' : ''}>Cetak Pesanan</option>
                  <option value="dapur" ${p.role === 'dapur' ? 'selected' : ''}>Printer Dapur</option>
                  <option value="bar" ${p.role === 'bar' ? 'selected' : ''}>Printer Meja Bar</option>
                  <option value="tagihan" ${p.role === 'tagihan' ? 'selected' : ''}>Cetak Tagihan</option>
                </select>
                <div class="mut" style="margin-top:2px">${esc(roleLabels[p.role] || p.role)}</div>
              </td>
              <td class="n">
                <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
                  <button type="button" class="btn ${p.reconnecting ? 'g' : ''} s" onclick="toggleReconnectPrinter('${esc(p.id)}')">${p.reconnecting ? 'Menyambung...' : 'Sambung Ulang'}</button>
                  <button type="button" class="btn g s" onclick="togglePrinterDevice('${esc(p.id)}')">${p.enabled === false ? 'Aktifkan' : 'Nonaktifkan'}</button>
                  <button type="button" class="btn d s" onclick="deletePrinterDevice('${esc(p.id)}')">Hapus</button>
                </div>
              </td>
            </tr>
          `).join('') || '<tr><td colspan="3" class="mut">Belum ada printer terdaftar.</td></tr>'}
        </tbody>
      </table>
      ${state.printLogs.length ? `
        <h3 style="margin:14px 0 6px">Riwayat Cetak Pos Terakhir</h3>
        <table>
          <thead><tr><th>Pos & Order</th><th>Printer</th></tr></thead>
          <tbody>
            ${state.printLogs.slice(0, 8).map((lg) => `
              <tr>
                <td><strong>${esc(lg.station)}</strong><div class="mut">${esc(lg.orderId)} • ${esc(new Date(lg.time).toLocaleTimeString('id-ID'))}</div></td>
                <td class="mut">${esc(lg.printers)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
    </div>
  `;

  if (subTab === 'laporan') {
    return `${subNav}${laporanSectionHtml}`;
  }
  if (subTab === 'printer') {
    return `${subNav}${printerSectionHtml}`;
  }
  if (subTab === 'stok') {
    return `${subNav}${stokSectionHtml}`;
  }
  if (subTab === 'bahan_resep') {
    return `${subNav}${bahanResepSectionHtml}`;
  }

  return `
    ${subNav}
    <div class="card">
      <h2 style="margin-top:0">Laporan Pemasukan & Keuangan</h2>
      <div class="two" style="gap:8px;margin-bottom:10px">
        <div>
          <label style="margin-top:0">Periode Laporan</label>
          <select onchange="state.reportPeriod=this.value; saveLocalState(); render();">
            <option value="semua" ${state.reportPeriod === 'semua' ? 'selected' : ''}>Semua Waktu</option>
            <option value="hari_ini" ${state.reportPeriod === 'hari_ini' ? 'selected' : ''}>Hari Ini</option>
            <option value="7_hari" ${state.reportPeriod === '7_hari' ? 'selected' : ''}>7 Hari Terakhir</option>
            <option value="bulan_ini" ${state.reportPeriod === 'bulan_ini' ? 'selected' : ''}>Bulan Ini</option>
          </select>
        </div>
        <div>
          <label style="margin-top:0">Tipe Laporan PDF</label>
          <select onchange="state.reportType=this.value; saveLocalState();">
            <option value="semua" ${state.reportType === 'semua' ? 'selected' : ''}>Semua Laporan (Lengkap)</option>
            <option value="pemasukan" ${state.reportType === 'pemasukan' ? 'selected' : ''}>Pemasukan per Metode Bayar</option>
            <option value="transaksi" ${state.reportType === 'transaksi' ? 'selected' : ''}>Rincian Transaksi Penjualan</option>
            <option value="pengeluaran" ${state.reportType === 'pengeluaran' ? 'selected' : ''}>Pengeluaran Operasional</option>
            <option value="menu_terjual" ${state.reportType === 'menu_terjual' ? 'selected' : ''}>Menu Terjual (Makanan & Minuman)</option>
            <option value="laba_rugi" ${state.reportType === 'laba_rugi' ? 'selected' : ''}>Laba Rugi (Omzet, HPP & Bersih)</option>
            <option value="stok" ${state.reportType === 'stok' ? 'selected' : ''}>Stok Menu, Bahan & Riwayat Restock HPP</option>
          </select>
        </div>
      </div>

      <div class="mut" style="margin-bottom:6px"><b>Rincian Pemasukan per Metode Pembayaran</b></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;margin-bottom:10px">
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Tunai</div>
          <strong>${rp(inc.Tunai)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">QRIS</div>
          <strong class="ok">${rp(inc.QRIS)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Pembayaran Lain</div>
          <strong>${rp(inc.Lainnya)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Total Pemasukan</div>
          <strong class="ok">${rp(inc.total)}</strong>
        </div>
      </div>

      <div class="mut" style="margin-bottom:6px"><b>Ringkasan Laba Rugi</b></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px">
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Total HPP</div>
          <strong>${rp(hppTotal)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Laba Kotor</div>
          <strong class="ok">${rp(labaKotor)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Pengeluaran</div>
          <strong class="bad">${rp(keluar)}</strong>
        </div>
        <div class="card" style="margin:0;padding:8px">
          <div class="mut">Laba Bersih</div>
          <strong class="ok">${rp(labaBersih)}</strong>
        </div>
      </div>

      <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:6px">
        <button type="button" class="btn s" onclick="exportReportPDF()">Unduh PDF Sesuai Tipe</button>
        <button type="button" class="btn g s" onclick="exportOrdersCSV()">Unduh CSV</button>
      </div>
    </div>

    <div class="card">
      <h2 style="margin-top:0">Tambah Menu Baru</h2>
      <form onsubmit="addMenuItem(event)">
        <label style="margin-top:0">Nama menu</label>
        <input id="mnName" type="text" required placeholder="Contoh: Kopi Gula Aren">
        <label>Kategori</label>
        <select id="mnCat">${catOptions}</select>
        <div class="two" style="gap:8px">
          <div>
            <label>Harga jual (Rp)</label>
            <input id="mnPrice" type="number" min="500" step="500" required placeholder="15000">
          </div>
          <div>
            <label>Harga modal / HPP (Rp)</label>
            <input id="mnCost" type="number" min="0" step="100" placeholder="7000">
          </div>
        </div>
        <label>Stok awal</label>
        <input id="mnStock" type="number" min="0" step="1" value="20">
        <label>Varian menu (opsional, pisahkan koma: nama:selisih_harga:selisih_hpp)</label>
        <input id="mnVariants" type="text" placeholder="Contoh: Panas:0:0, Es:2000:500">
        <button type="submit" class="btn" style="margin-top:12px">Simpan Menu</button>
      </form>
    </div>

    <div class="card tw">
      <div class="row sp" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
        <h2 style="margin:0">Daftar Menu, Stok & Update HPP (${state.menu.length})</h2>
      </div>
      <div class="mut" style="margin-bottom:8px">Ketuk <b>+ Restock / HPP</b> untuk menambah stok baru dan menghitung HPP rata-rata otomatis bila harga beli berubah.</div>
      <input type="search" placeholder="Cari menu di kelola..." value="${esc(state.manageSearch)}" oninput="state.manageSearch=this.value; render();">
      <div class="row" style="margin:8px 0;flex-wrap:wrap;gap:6px">${filterCatBtns}</div>
      <table>
        <thead>
          <tr><th>Menu & Stok</th><th class="n">Harga Jual</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${menuRows || '<tr><td colspan="3" class="mut">Tidak ada menu yang cocok.</td></tr>'}
        </tbody>
      </table>
      ${state.stockLogs.length ? `
        <h3 style="margin:14px 0 6px">Riwayat Update Stok & Average HPP</h3>
        <table>
          <thead><tr><th>Menu & Perubahan Stok</th><th class="n">Update HPP</th></tr></thead>
          <tbody>${stockLogRows}</tbody>
        </table>
      ` : ''}
    </div>

    <div class="card">
      <h2 style="margin-top:0">Kategori Menu</h2>
      <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">${catChips}</div>
      <form onsubmit="addCategory(event)" class="row" style="gap:6px">
        <input id="newCatName" type="text" placeholder="Nama kategori baru..." style="margin:0">
        <button type="submit" class="btn s f0">Tambah</button>
      </form>
    </div>

    <div class="card">
      <h2 style="margin-top:0">Catat Pengeluaran Operasional</h2>
      <form onsubmit="addExpense(event)">
        <label style="margin-top:0">Keterangan pengeluaran</label>
        <input id="exTitle" type="text" required placeholder="Contoh: Beli es batu, susu UHT, gas">
        <label>Nominal (Rp)</label>
        <input id="exAmount" type="number" min="500" step="500" required placeholder="25000">
        <button type="submit" class="btn s" style="margin-top:10px">Simpan Pengeluaran</button>
      </form>
      ${state.expenses.length ? `
        <div class="tw" style="margin-top:10px">
          <table>
            <thead><tr><th>Keterangan</th><th class="n">Nominal</th><th class="n">Aksi</th></tr></thead>
            <tbody>${expenseRows}</tbody>
          </table>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <h2 style="margin-top:0">Pengaturan Toko, Struk & Pajak</h2>
      <form onsubmit="saveStoreSettings(event)">
        <label style="margin-top:0">Nama kedai / toko</label>
        <input id="stName" type="text" value="${esc(state.store.name)}">
        <label>Logo struk (URL gambar atau unggah file)</label>
        <input id="stLogo" type="text" placeholder="https://... atau unggah gambar" value="${esc(state.store.logo || '')}">
        <div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">
          <label class="btn g s" style="margin:0;cursor:pointer">
            Pilih File Logo
            <input type="file" accept="image/*" style="display:none" onchange="handleStoreLogoFile(event)">
          </label>
          ${state.store.logo ? `<button type="button" class="btn d s" onclick="state.store.logo=''; saveLocalState(); render();">Hapus Logo</button>` : ''}
        </div>
        ${state.store.logo ? `<div style="margin-top:8px"><img src="${esc(state.store.logo)}" alt="Preview Logo" style="max-height:52px;object-fit:contain;border-radius:6px"></div>` : ''}
        <label>Alamat</label>
        <input id="stAddr" type="text" value="${esc(state.store.address)}">
        <label>No. telepon / WhatsApp</label>
        <input id="stPhone" type="text" value="${esc(state.store.phone)}">
        <div class="two" style="gap:8px">
          <div>
            <label>TikTok</label>
            <input id="stTiktok" type="text" placeholder="@dpawiro" value="${esc(state.store.tiktok || '')}">
          </div>
          <div>
            <label>Instagram</label>
            <input id="stInstagram" type="text" placeholder="@dpawiro" value="${esc(state.store.instagram || '')}">
          </div>
        </div>
        <div class="two" style="gap:8px">
          <div>
            <label>Pajak / PB1 (%)</label>
            <input id="stTax" type="number" min="0" max="100" step="0.5" value="${Number(state.store.taxPct) || 0}">
          </div>
          <div>
            <label>Service Charge (%)</label>
            <input id="stService" type="number" min="0" max="100" step="0.5" value="${Number(state.store.servicePct) || 0}">
          </div>
        </div>
        <label>Catatan kaki struk</label>
        <input id="stFooter" type="text" value="${esc(state.store.footer)}">
        <button type="submit" class="btn s" style="margin-top:12px">Simpan Pengaturan Toko</button>
      </form>
    </div>

    <div class="card">
      <h2 style="margin:0 0 8px">Manajemen Outlet & Cabang (${(state.outlets || []).length})</h2>
      <div class="mut" style="margin-bottom:8px">Data menu, stok, transaksi, dan pengeluaran terpisah per outlet. Outlet aktif: <strong class="ok">${esc(getActiveOutlet()?.name || state.store.name || "D'PAWIRO")}</strong></div>
      <div style="margin-bottom:10px">
        ${(state.outlets || []).map((o) => {
          const isCur = o.id === (getActiveOutlet()?.id);
          const b = isCur ? state : (state.outletData?.[o.id] || {});
          const mCount = Array.isArray(b.menu) ? b.menu.length : 0;
          const oCount = Array.isArray(b.orders) ? b.orders.length : 0;
          return `
            <div class="row sp" style="padding:7px 8px;border:1px solid var(--ln);border-radius:8px;margin-bottom:6px;${isCur ? 'border-color:var(--pri)' : ''}">
              <div>
                <strong>${esc(o.name)}</strong> ${isCur ? '<span class="ok">(Aktif)</span>' : ''}
                <div class="mut">${esc(o.address || 'Alamat belum diisi')}${o.phone ? ` • ${esc(o.phone)}` : ''}</div>
                <div class="mut">${mCount} menu • ${oCount} transaksi</div>
              </div>
              <div class="row" style="gap:4px">
                ${!isCur ? `<button type="button" class="btn s" onclick="switchActiveOutlet('${esc(o.id)}')">Pakai</button>` : ''}
                ${(state.outlets || []).length > 1 ? `<button type="button" class="btn d s" onclick="deleteOutletItem('${esc(o.id)}')">Hapus</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <form onsubmit="addOutletItem(event)">
        <label style="margin-top:0">Nama outlet baru</label>
        <input id="outName" type="text" required placeholder="Contoh: D'PAWIRO Cabang Seturan">
        <label>Alamat outlet</label>
        <input id="outAddr" type="text" placeholder="Contoh: Jl. Seturan Raya, Sleman">
        <label>No. telepon / WhatsApp outlet</label>
        <input id="outPhone" type="text" placeholder="Contoh: 0812-xxxx-xxxx">
        <label>Data awal outlet baru</label>
        <select id="outInitMode">
          <option value="empty">Kosong (menu, stok, dan transaksi mulai dari nol)</option>
          <option value="copy_menu">Salin daftar menu & resep (stok & transaksi mulai dari nol)</option>
        </select>
        <button type="submit" class="btn s" style="margin-top:10px">+ Tambah Outlet</button>
      </form>
    </div>

    <div class="card">
      <h2 style="margin:0 0 8px">Sinkronisasi Server & Device Lain</h2>
      <div class="mut" style="line-height:1.5">
        <div>Akun: <strong>${esc(state.user?.email || 'Tidak masuk')}</strong></div>
        <div>Server / Firebase: <strong>${esc(cfg?.projectId || 'Belum diatur')}</strong></div>
        <div>Terakhir sinkron: <strong>${esc(state.lastSyncAt ? new Date(state.lastSyncAt).toLocaleString('id-ID') : 'Belum pernah')}</strong></div>
      </div>
      <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn g s" onclick="dbM()">Sambungkan database (Firebase)</button>
        <button type="button" class="btn d s" onclick="logout()">Keluar</button>
      </div>
      <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn s" onclick="syncFromFirestore(false)">Tarik Data (Device Lain)</button>
        <button type="button" class="btn s" onclick="syncToFirestore(false)">Kirim Data ke Server</button>
        <button type="button" class="btn g s" onclick="exportBackupJSON()">Backup JSON</button>
        <label class="btn g s" style="margin:0;cursor:pointer">
          Pulihkan JSON
          <input type="file" accept=".json,application/json" style="display:none" onchange="importBackupJSON(event)">
        </label>
        <button type="button" class="btn d s" onclick="resetOrdersOnly()">Reset Riwayat</button>
      </div>
    </div>
  `;
}

function renderMobileBar() {
  const bar = document.getElementById('bar');
  const barb = document.getElementById('barb');
  if (!bar || !barb) return;
  const count = state.cart.reduce((s, x) => s + (Number(x.qty) || 0), 0);
  if (state.tab === 'kasir' && count > 0 && window.innerWidth <= 820) {
    bar.style.display = 'block';
    barb.textContent = `Lihat Keranjang (${count} item) • ${rp(cartTotal())}`;
  } else {
    bar.style.display = 'none';
  }
}

function render() {
  renderHeader();
  const v = document.getElementById('v');
  if (!v) return;

  if (state.tab === 'riwayat') {
    v.innerHTML = renderRiwayat();
  } else if (state.tab === 'kelola') {
    v.innerHTML = renderKelola();
  } else {
    v.innerHTML = renderKasir();
    renderCart();
  }
  renderMobileBar();
}

function handleViewportChange() {
  renderMobileBar();
  renderHeader();
}

window.addEventListener('resize', handleViewportChange);
window.addEventListener('orientationchange', () => {
  setTimeout(handleViewportChange, 120);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
  });
}

(async function boot() {
  applyTheme();
  hydrateOutletData(state.activeOutletId || 'out_pusat');
  saveLocalState();
  await openIDB();
  await initFirebase();
  updateAuthGate();
  render();
})();

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Array.isArray(state.printers)) {
    state.printers.forEach((p) => {
      if (p.enabled !== false) p.connected = false;
    });
    saveLocalState();
    if (state.tab === 'kelola' && state.manageSubTab === 'printer') {
      render();
    }
  }
});
