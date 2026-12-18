/* D'PAWIRO Kasir - app_update-v2_8.js - tema Kopi + tata letak baru (Simpan Bill / Langsung Bayar, Pelanggan & 4 Jenis Diskon, Kelola Menu vs Laporan Terpisah) */
const CFG_KEY = 'dpawiro_firebase_config_v1';
const STATE_KEY = 'dpawiro_kasir_state_v1';
const THEME_KEY = 'dpawiro_kasir_theme_v1';
const DB_NAME = 'dpawiro_kasir_db';
const DB_VER = 2;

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
    connection: 'Bluetooth',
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

const DEFAULT_CUSTOMERS = [
  {
    id: 'cust_reg',
    name: 'Pelanggan Reguler',
    phone: '',
    defaultTable: '',
    discountType: 'none',
    discountValue: 0,
    note: 'Standar'
  }
];

const DEFAULT_GLOBAL_DISCOUNT = {
  type: 'none', // 'none' | 'nominal' | 'percent'
  value: 0,
  label: 'Diskon Keseluruhan'
};

const DEFAULT_SETTINGS = {
  autoKitchen: true,   // kirim tiket dapur/bar saat Simpan & Kirim dan saat Bayar
  autoReceipt: true,   // cetak struk otomatis setelah bayar
  pinHash: '',
  pinSalt: ''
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
      variantExtraRecipes: src.variantExtraRecipes && typeof src.variantExtraRecipes === 'object' ? cloneJson(src.variantExtraRecipes) : {},
      variantRecipes: src.variantRecipes && typeof src.variantRecipes === 'object' ? cloneJson(src.variantRecipes) : {},
      variantCostOverrides: src.variantCostOverrides && typeof src.variantCostOverrides === 'object' ? cloneJson(src.variantCostOverrides) : {},
      printers: Array.isArray(src.printers) && src.printers.length
        ? cloneJson(src.printers)
        : cloneJson(DEFAULT_PRINTERS),
      customers: Array.isArray(src.customers) && src.customers.length
        ? cloneJson(src.customers)
        : cloneJson(DEFAULT_CUSTOMERS),
      menuDiscounts: src.menuDiscounts && typeof src.menuDiscounts === 'object' ? cloneJson(src.menuDiscounts) : {},
      categoryDiscounts: src.categoryDiscounts && typeof src.categoryDiscounts === 'object' ? cloneJson(src.categoryDiscounts) : {},
      globalDiscount: src.globalDiscount && typeof src.globalDiscount === 'object' ? cloneJson(src.globalDiscount) : cloneJson(DEFAULT_GLOBAL_DISCOUNT),
      savedBills: [],
      orders: [],
      expenses: [],
      stockLogs: [],
      ingredientStockLogs: [],
      printLogs: []
    };
  }

  return {
    store: baseStore,
    categories: ['Kopi', 'Minuman', 'Makanan', 'Camilan'],
    menu: [],
    ingredients: [],
    recipes: {},
    variantExtraRecipes: {},
    variantRecipes: {},
    variantCostOverrides: {},
    printers: cloneJson(DEFAULT_PRINTERS),
    customers: cloneJson(DEFAULT_CUSTOMERS),
    menuDiscounts: {},
    categoryDiscounts: {},
    globalDiscount: cloneJson(DEFAULT_GLOBAL_DISCOUNT),
    savedBills: [],
    orders: [],
    expenses: [],
    stockLogs: [],
    ingredientStockLogs: [],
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
    variantExtraRecipes: cloneJson(state.variantExtraRecipes || {}),
    variantRecipes: cloneJson(state.variantRecipes || {}),
    variantCostOverrides: cloneJson(state.variantCostOverrides || {}),
    printers: cloneJson(state.printers || DEFAULT_PRINTERS),
    customers: cloneJson(state.customers || DEFAULT_CUSTOMERS),
    menuDiscounts: cloneJson(state.menuDiscounts || {}),
    categoryDiscounts: cloneJson(state.categoryDiscounts || {}),
    globalDiscount: cloneJson(state.globalDiscount || DEFAULT_GLOBAL_DISCOUNT),
    savedBills: cloneJson(state.savedBills || []),
    orders: state.orders || [],
    expenses: cloneJson(state.expenses || []),
    stockLogs: cloneJson(state.stockLogs || []),
    ingredientStockLogs: cloneJson(state.ingredientStockLogs || []),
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
      variantExtraRecipes: cloneJson(state.variantExtraRecipes || {}),
      variantRecipes: cloneJson(state.variantRecipes || {}),
      variantCostOverrides: cloneJson(state.variantCostOverrides || {}),
      printers: cloneJson(state.printers || DEFAULT_PRINTERS),
      customers: cloneJson(state.customers || DEFAULT_CUSTOMERS),
      menuDiscounts: cloneJson(state.menuDiscounts || {}),
      categoryDiscounts: cloneJson(state.categoryDiscounts || {}),
      globalDiscount: cloneJson(state.globalDiscount || DEFAULT_GLOBAL_DISCOUNT),
      savedBills: cloneJson(state.savedBills || []),
      orders: cloneJson(state.orders || []),
      expenses: cloneJson(state.expenses || []),
      stockLogs: cloneJson(state.stockLogs || []),
      ingredientStockLogs: cloneJson(state.ingredientStockLogs || []),
      printLogs: cloneJson(state.printLogs || [])
    };
  }
  const bucket = state.outletData[outletId];
  state.activeOutletId = outletId;
  const keepLogoHydrate = state.store?.logo || bucket.store?.logo || readLogoBackupV273();
  const backupStore = readStoreBackupV275();
  const prevStore = state.store && typeof state.store === 'object' ? state.store : {};
  const bucketStore = bucket.store && typeof bucket.store === 'object' ? bucket.store : {};
  const preferPrev = (prevStore._updatedAt ? Date.parse(prevStore._updatedAt) : 0) >= (bucketStore._updatedAt ? Date.parse(bucketStore._updatedAt) : 0);
  state.store = preferPrev
    ? mergeStorePreservingLocal(prevStore, { ...(backupStore || {}), ...bucketStore })
    : mergeStorePreservingLocal(bucketStore, { ...(backupStore || {}), ...prevStore });
  if (!state.store.logo && keepLogoHydrate) {
    state.store.logo = keepLogoHydrate;
  }
  if (state.store.logo) {
    writeLogoBackupV273(state.store.logo);
  }
  if (out) {
    state.store.name = state.store.name || out.name || "D'PAWIRO";
    if (out.address !== undefined && !String(state.store.address || '').trim()) state.store.address = out.address;
    if (out.phone !== undefined && !String(state.store.phone || '').trim()) state.store.phone = out.phone;
  }
  state.categories = Array.isArray(bucket.categories) ? cloneJson(bucket.categories) : ['Kopi', 'Minuman', 'Makanan', 'Camilan'];
  state.menu = Array.isArray(bucket.menu) ? cloneJson(bucket.menu) : [];
  state.ingredients = Array.isArray(bucket.ingredients) ? cloneJson(bucket.ingredients) : [];
  state.recipes = bucket.recipes && typeof bucket.recipes === 'object' ? cloneJson(bucket.recipes) : {};
  state.variantExtraRecipes = bucket.variantExtraRecipes && typeof bucket.variantExtraRecipes === 'object' ? cloneJson(bucket.variantExtraRecipes) : {};
  state.variantRecipes = bucket.variantRecipes && typeof bucket.variantRecipes === 'object' ? cloneJson(bucket.variantRecipes) : {};
  state.variantCostOverrides = bucket.variantCostOverrides && typeof bucket.variantCostOverrides === 'object' ? cloneJson(bucket.variantCostOverrides) : {};
  state.printers = Array.isArray(bucket.printers) && bucket.printers.length ? cloneJson(bucket.printers) : cloneJson(DEFAULT_PRINTERS);
  state.customers = Array.isArray(bucket.customers) && bucket.customers.length ? cloneJson(bucket.customers) : cloneJson(DEFAULT_CUSTOMERS);
  state.menuDiscounts = bucket.menuDiscounts && typeof bucket.menuDiscounts === 'object' ? cloneJson(bucket.menuDiscounts) : {};
  state.categoryDiscounts = bucket.categoryDiscounts && typeof bucket.categoryDiscounts === 'object' ? cloneJson(bucket.categoryDiscounts) : {};
  state.globalDiscount = bucket.globalDiscount && typeof bucket.globalDiscount === 'object' ? { ...DEFAULT_GLOBAL_DISCOUNT, ...bucket.globalDiscount } : cloneJson(DEFAULT_GLOBAL_DISCOUNT);
  state.savedBills = Array.isArray(bucket.savedBills) ? cloneJson(bucket.savedBills) : [];
  state.orders = Array.isArray(bucket.orders) ? cloneJson(bucket.orders) : [];
  state.expenses = Array.isArray(bucket.expenses) ? cloneJson(bucket.expenses) : [];
  state.stockLogs = Array.isArray(bucket.stockLogs) ? cloneJson(bucket.stockLogs) : [];
  state.ingredientStockLogs = Array.isArray(bucket.ingredientStockLogs) ? cloneJson(bucket.ingredientStockLogs) : [];
  state.printLogs = Array.isArray(bucket.printLogs) ? cloneJson(bucket.printLogs) : [];
  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.customer = '';
  state.tableNo = '';
  state.selectedCustomerId = '';
  state.activeBillId = '';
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
  if (state.store && typeof state.store === 'object') {
    state.store.name = state.store.name || out.name || "D'PAWIRO";
    if (out.address !== undefined && !String(state.store.address || '').trim()) state.store.address = out.address;
    if (out.phone !== undefined && !String(state.store.phone || '').trim()) state.store.phone = out.phone;
  }
  snapshotCurrentOutletData();
}

const VARIANT_PRESETS = {
  none: { label: 'Tanpa Varian', items: [] },
  suhu: {
    label: 'Minuman: Panas - Dingin',
    items: [
      { name: 'Panas', priceDelta: 0, costDelta: 0 },
      { name: 'Dingin', priceDelta: 2000, costDelta: 500 }
    ]
  },
  manis: {
    label: 'Minuman: Manis - Sedang - Tanpa Gula',
    items: [
      { name: 'Manis', priceDelta: 0, costDelta: 0 },
      { name: 'Sedang', priceDelta: 0, costDelta: 0 },
      { name: 'Tanpa Gula', priceDelta: 0, costDelta: 0 }
    ]
  },
  suhu_manis: {
    label: 'Minuman: Panas/Dingin + Manis/Sedang/Tanpa Gula',
    items: [
      { name: 'Panas - Manis', priceDelta: 0, costDelta: 0 },
      { name: 'Panas - Sedang', priceDelta: 0, costDelta: 0 },
      { name: 'Panas - Tanpa Gula', priceDelta: 0, costDelta: 0 },
      { name: 'Dingin - Manis', priceDelta: 2000, costDelta: 500 },
      { name: 'Dingin - Sedang', priceDelta: 2000, costDelta: 500 },
      { name: 'Dingin - Tanpa Gula', priceDelta: 2000, costDelta: 500 }
    ]
  },
  pedas: {
    label: 'Makanan: Pedas - Sedang - Tidak Pedas',
    items: [
      { name: 'Pedas', priceDelta: 0, costDelta: 0 },
      { name: 'Sedang', priceDelta: 0, costDelta: 0 },
      { name: 'Tidak Pedas', priceDelta: 0, costDelta: 0 }
    ]
  },
  masak: {
    label: 'Makanan: Goreng - Rebus',
    items: [
      { name: 'Goreng', priceDelta: 0, costDelta: 0 },
      { name: 'Rebus', priceDelta: 0, costDelta: 0 }
    ]
  },
  pedas_masak: {
    label: 'Makanan & Camilan: Goreng/Rebus + Pedas/Sedang/Tidak Pedas',
    items: [
      { name: 'Goreng - Pedas', priceDelta: 0, costDelta: 0 },
      { name: 'Goreng - Sedang', priceDelta: 0, costDelta: 0 },
      { name: 'Goreng - Tidak Pedas', priceDelta: 0, costDelta: 0 },
      { name: 'Rebus - Pedas', priceDelta: 0, costDelta: 0 },
      { name: 'Rebus - Sedang', priceDelta: 0, costDelta: 0 },
      { name: 'Rebus - Tidak Pedas', priceDelta: 0, costDelta: 0 }
    ]
  }
};

const EXPENSE_CATEGORIES = [
  'Gaji Karyawan',
  'Listrik, Air & Internet',
  'Peralatan & Perlengkapan',
  'ATK & Kemasan',
  'Sewa & Kebersihan',
  'Belanja Bahan Baku',
  'Operasional Lainnya'
];

function buildVariantsFromPreset(presetKey, coldPriceDelta = 2000, coldCostDelta = 500) {
  const preset = VARIANT_PRESETS[presetKey];
  if (!preset || !Array.isArray(preset.items) || !preset.items.length) return [];
  return preset.items.map((v, idx) => {
    const isCold = /dingin/i.test(v.name);
    return {
      id: 'v_' + Date.now() + '_' + idx,
      name: v.name,
      priceDelta: isCold ? Number(coldPriceDelta || 0) : Number(v.priceDelta || 0),
      costDelta: isCold ? Number(coldCostDelta || 0) : Number(v.costDelta || 0)
    };
  });
}

function getMenuVariants(item) {
  return Array.isArray(item?.variants) ? item.variants : [];
}

function calcTotalMenuHpp(baseCost, overcost) {
  return Math.max(0, Math.round((Number(baseCost) || 0) + (Number(overcost) || 0)));
}

const STORE_BACKUP_KEY_V275 = 'dpawiro_store_settings_backup_v275';
function readStoreBackupV275() {
  try {
    const raw = localStorage.getItem(STORE_BACKUP_KEY_V275);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (_) {
    return null;
  }
}

function writeStoreBackupV275(stObj) {
  try {
    if (!stObj || typeof stObj !== 'object') return;
    const clean = { ...DEFAULT_STORE, ...stObj };
    if (clean.logo && String(clean.logo).indexOf('blob:') === 0) {
      clean.logo = readLogoBackupV273() || '';
    }
    localStorage.setItem(STORE_BACKUP_KEY_V275, JSON.stringify(clean));
    if (clean.logo) writeLogoBackupV273(clean.logo);
    if (typeof idbPut === 'function') {
      idbPut('state', 'store_settings', clean);
    }
  } catch (_) {}
}

function mergeStorePreservingLocal(incomingStore, localStore) {
  const inc = incomingStore && typeof incomingStore === 'object' ? incomingStore : {};
  const loc = localStore && typeof localStore === 'object' ? localStore : {};
  const incUpdated = inc._updatedAt ? Date.parse(inc._updatedAt) : 0;
  const locUpdated = loc._updatedAt ? Date.parse(loc._updatedAt) : 0;
  const preferLocal = locUpdated > incUpdated;
  const merged = preferLocal
    ? { ...DEFAULT_STORE, ...inc, ...loc }
    : { ...DEFAULT_STORE, ...loc, ...inc };

  const fields = ['name', 'address', 'phone', 'tiktok', 'instagram', 'footer', 'logo'];
  for (const f of fields) {
    const incHasKey = Object.prototype.hasOwnProperty.call(inc, f);
    const locHasKey = Object.prototype.hasOwnProperty.call(loc, f);
    const incVal = String(inc[f] ?? '').trim();
    const locVal = String(loc[f] ?? '').trim();
    if (preferLocal) {
      merged[f] = locHasKey ? locVal : (incHasKey ? incVal : (merged[f] || ''));
    } else {
      merged[f] = incHasKey ? incVal : (locHasKey ? locVal : (merged[f] || ''));
    }
  }
  if (!merged.logo) {
    const hasExplicitClear = (preferLocal && Object.prototype.hasOwnProperty.call(loc, 'logo') && !String(loc.logo || '').trim())
      || (!preferLocal && Object.prototype.hasOwnProperty.call(inc, 'logo') && !String(inc.logo || '').trim());
    if (!hasExplicitClear) {
      merged.logo = readLogoBackupV273() || '';
    }
  }
  merged.taxPct = preferLocal
    ? (loc.taxPct !== undefined ? Number(loc.taxPct) || 0 : Number(inc.taxPct) || 0)
    : (inc.taxPct !== undefined ? Number(inc.taxPct) || 0 : Number(loc.taxPct) || 0);
  merged.servicePct = preferLocal
    ? (loc.servicePct !== undefined ? Number(loc.servicePct) || 0 : Number(inc.servicePct) || 0)
    : (inc.servicePct !== undefined ? Number(inc.servicePct) || 0 : Number(loc.servicePct) || 0);
  merged._updatedAt = locUpdated > incUpdated ? loc._updatedAt : (inc._updatedAt || loc._updatedAt || new Date().toISOString());
  return merged;
}

const LOGO_BACKUP_KEY_V273 = 'dpawiro_store_logo_backup_v273';
function readLogoBackupV273() {
  try {
    const v = localStorage.getItem(LOGO_BACKUP_KEY_V273) || '';
    return v && v.indexOf('blob:') !== 0 ? v : '';
  } catch (_) {
    return '';
  }
}
function writeLogoBackupV273(val) {
  try {
    const clean = String(val || '').trim();
    if (clean && clean.indexOf('blob:') !== 0) {
      localStorage.setItem(LOGO_BACKUP_KEY_V273, clean);
    } else if (!clean) {
      localStorage.removeItem(LOGO_BACKUP_KEY_V273);
    }
  } catch (_) {}
}

function getEffectiveStoreSettings() {
  const backup = readStoreBackupV275();
  const activeOut = typeof getActiveOutlet === 'function' ? getActiveOutlet() : null;
  const bucketStore = (activeOut && state.outletData && state.outletData[activeOut.id] && state.outletData[activeOut.id].store)
    ? state.outletData[activeOut.id].store
    : null;

  const merged = {
    ...DEFAULT_STORE,
    ...(backup || {}),
    ...(bucketStore || {}),
    ...(state.store || {})
  };

  if (!merged.logo) {
    const explicitEmpty = (state.store && Object.prototype.hasOwnProperty.call(state.store, 'logo') && !String(state.store.logo || '').trim())
      || (bucketStore && Object.prototype.hasOwnProperty.call(bucketStore, 'logo') && !String(bucketStore.logo || '').trim());
    if (!explicitEmpty) {
      merged.logo = readLogoBackupV273() || '';
    }
  }
  return merged;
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
        variantExtraRecipes: parsed.variantExtraRecipes && typeof parsed.variantExtraRecipes === 'object'
          ? parsed.variantExtraRecipes
          : {},
        printers: Array.isArray(parsed.printers) && parsed.printers.length
          ? parsed.printers
          : DEFAULT_PRINTERS.map((p) => ({ ...p })),
        customers: Array.isArray(parsed.customers) && parsed.customers.length
          ? parsed.customers
          : DEFAULT_CUSTOMERS.map((c) => ({ ...c })),
        menuDiscounts: parsed.menuDiscounts && typeof parsed.menuDiscounts === 'object' ? parsed.menuDiscounts : {},
        categoryDiscounts: parsed.categoryDiscounts && typeof parsed.categoryDiscounts === 'object' ? parsed.categoryDiscounts : {},
        globalDiscount: parsed.globalDiscount && typeof parsed.globalDiscount === 'object'
          ? { ...DEFAULT_GLOBAL_DISCOUNT, ...parsed.globalDiscount }
          : { ...DEFAULT_GLOBAL_DISCOUNT },
        savedBills: Array.isArray(parsed.savedBills) ? parsed.savedBills : [],
        printLogs: Array.isArray(parsed.printLogs) ? parsed.printLogs : [],
        reportType: parsed.reportType || 'semua',
        reportPeriod: parsed.reportPeriod || 'semua',
        store: (function() {
          const bkStore = readStoreBackupV275() || {};
          const m = { ...DEFAULT_STORE, ...bkStore, ...(parsed.store || {}) };
          if (!m.logo) {
            const bkLogo = readLogoBackupV273();
            if (bkLogo) m.logo = bkLogo;
          }
          return m;
        })(),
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
        tableNo: parsed.tableNo || '',
        selectedCustomerId: parsed.selectedCustomerId || '',
        activeBillId: parsed.activeBillId || '',
        queueNo: parsed.queueNo || '',
        queueSeq: Number(parsed.queueSeq) || 0,
        queueDate: parsed.queueDate || '',
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}) },
        mobileCartView: Boolean(parsed.mobileCartView),
        note: parsed.note || '',
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        stockLogs: Array.isArray(parsed.stockLogs) ? parsed.stockLogs : [],
        ingredientStockLogs: Array.isArray(parsed.ingredientStockLogs) ? parsed.ingredientStockLogs : [],
        user: parsed.user || null
      };
    }
  } catch (_) {}
  const bkStore = readStoreBackupV275() || {};
  const initStore = { ...DEFAULT_STORE, ...bkStore };
  if (!initStore.logo) {
    const bkLogo = readLogoBackupV273();
    if (bkLogo) initStore.logo = bkLogo;
  }
  return {
    tab: 'kasir',
    cat: 'Semua',
    search: '',
    manageSearch: '',
    manageCat: 'Semua',
    manageSubTab: 'menu',
    ingredients: DEFAULT_INGREDIENTS.slice(),
    recipes: { ...DEFAULT_RECIPES },
    variantExtraRecipes: {},
    variantRecipes: {},
    variantCostOverrides: {},
    printers: DEFAULT_PRINTERS.map((p) => ({ ...p })),
    customers: DEFAULT_CUSTOMERS.map((c) => ({ ...c })),
    menuDiscounts: {},
    categoryDiscounts: {},
    globalDiscount: { ...DEFAULT_GLOBAL_DISCOUNT },
    savedBills: [],
    printLogs: [],
    reportType: 'semua',
    reportPeriod: 'semua',
    store: initStore,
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
    tableNo: '',
    selectedCustomerId: '',
    activeBillId: '',
    queueNo: '',
    queueSeq: 0,
    queueDate: '',
    settings: { ...DEFAULT_SETTINGS },
    mobileCartView: false,
    note: '',
    orders: [],
    expenses: [],
    stockLogs: [],
    user: null
  };
}

function saveLocalState() {
  snapshotCurrentOutletData();
  persistOrders();
  // transaksi disimpan satu per satu di IndexedDB, tidak lagi ikut di localStorage
  const lean = ordersSafe ? (k, v) => (k === 'orders' ? [] : v) : undefined;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state, lean));
  } catch (_) {
    toast('PERINGATAN: penyimpanan penuh, segera cadangkan data');
  }
}

/* ---------- Penyimpanan transaksi per baris ---------- */
var ordersReady = false; // riwayat sudah dimuat
var ordersSafe = false;  // IndexedDB terbukti bisa menulis
var savedOrderSig = new WeakMap();

function orderLists() {
  const all = { ...(state.outletData || {}) };
  all[state.activeOutletId] = { orders: state.orders };
  return Object.entries(all).map(([outlet, b]) => [outlet, b?.orders || []]);
}

function orderKey(outlet, o) {
  return `${outlet}|${o.id}|${o.time}`;
}

function persistOrders() {
  if (!idb || !ordersReady) return;
  const changed = [];
  for (const [outlet, list] of orderLists()) {
    for (const o of list) {
      const sig = `${o.status}|${o.refundedAt}|${o.kitchenRound}`;
      if (savedOrderSig.get(o) !== sig) changed.push([outlet, o, sig]);
    }
  }
  if (!changed.length) return;
  try {
    const tx = idb.transaction('orders', 'readwrite');
    for (const [outlet, o] of changed) tx.objectStore('orders').put({ outlet, o }, orderKey(outlet, o));
    tx.oncomplete = () => {
      for (const [, o, sig] of changed) savedOrderSig.set(o, sig);
      ordersSafe = true;
    };
    tx.onabort = tx.onerror = () => { ordersSafe = false; };
  } catch (_) {
    ordersSafe = false;
  }
}

async function restoreOrders() {
  const db = idb || (await openIDB());
  if (db) {
    const rows = await new Promise((resolve) => {
      const req = db.transaction('orders').objectStore('orders').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve(null);
    });
    if (!rows) return toast('Riwayat gagal dimuat, tutup lalu buka lagi aplikasinya');
    const byOutlet = {};
    for (const r of rows) (byOutlet[r.outlet] = byOutlet[r.outlet] || []).push(r.o);
    for (const [outlet, list] of orderLists()) {
      const map = new Map(list.map((o) => [orderKey(outlet, o), o]));
      for (const o of byOutlet[outlet] || []) {
        savedOrderSig.set(o, `${o.status}|${o.refundedAt}|${o.kitchenRound}`);
        map.set(orderKey(outlet, o), o); // data per baris yang paling baru
      }
      const merged = Array.from(map.values()).sort((a, b) => String(b.time).localeCompare(String(a.time)));
      if (outlet === state.activeOutletId) state.orders = merged;
      else state.outletData[outlet].orders = merged;
    }
  }
  ordersReady = true;
  saveLocalState();
  render();
}

/* ---------- Transaksi di cloud: satu dokumen per transaksi ---------- */
var uploadJob = null;

function cloudOrders() {
  return FB.db.collection('shops').doc('dpawiro').collection('orders');
}

function uploadOrders() {
  if (!uploadJob) uploadJob = runUpload().finally(() => { uploadJob = null; });
  return uploadJob;
}

async function runUpload() {
  const db = idb || (await openIDB());
  const sent = (db && await new Promise((resolve) => {
    const req = db.transaction('state').objectStore('state').get('cloudSig');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  })) || {};
  for (;;) {
    const todo = [];
    for (const [outlet, list] of orderLists()) {
      for (const o of list) {
        const key = orderKey(outlet, o);
        const sig = `${o.status}|${o.refundedAt}|${o.kitchenRound}`;
        if (sent[key] !== sig) todo.push({ outlet, o, key, sig });
      }
    }
    if (!todo.length) return;
    const part = todo.slice(0, 200);
    const batch = FB.db.batch();
    for (const t of part) batch.set(cloudOrders().doc(t.key), { outlet: t.outlet, o: JSON.parse(JSON.stringify(t.o)) });
    await batch.commit();
    for (const t of part) sent[t.key] = t.sig;
    await idbPut('state', 'cloudSig', sent);
  }
}

// untuk perangkat baru / pasang ulang: unduh hanya jika perangkat belum punya transaksi
async function downloadOrdersIfEmpty() {
  if (!FB.db || !state.user || !idb || orderLists().some(([, list]) => list.length)) return;
  try {
    const main = await FB.db.collection('dpawiro_kasir').doc('main').get();
    const resetAt = String(main.data()?.ordersResetAt || '');
    const snap = await cloudOrders().get();
    const tx = idb.transaction('orders', 'readwrite');
    snap.forEach((d) => {
      const { outlet, o } = d.data();
      if (String(o.time) > resetAt) tx.objectStore('orders').put({ outlet, o }, d.id);
    });
    await new Promise((resolve) => { tx.oncomplete = tx.onerror = tx.onabort = resolve; });
    await restoreOrders();
  } catch (_) {
    toast('Riwayat dari cloud gagal diunduh');
  }
}

function cloudOutletData() {
  return Object.fromEntries(Object.entries(state.outletData || {}).map(([id, b]) => [id, { ...b, orders: [], printLogs: [] }]));
}

var lastSyncError = '';

async function checkCloudSync() {
  const show = (msg) => openModal(`<h2 style="margin-top:0">Cek Sinkron Cloud</h2><p>${msg}</p>
    <button type="button" class="btn g" onclick="cm()">Tutup</button>`);
  if (!navigator.onLine) return show('❌ Tidak ada internet. Data aman di perangkat.');
  if (!FB.db || !state.user) return show('❌ Belum masuk akun / belum terhubung ke Firebase.');
  if (!ordersReady) return show('Riwayat masih dimuat, coba lagi sebentar.');
  const newest = state.orders[0];
  if (!newest) return show('Belum ada transaksi. Buat satu transaksi dulu.');
  show('Memeriksa…');
  try {
    lastSyncError = '';
    if (!(await syncToFirestore())) return show(`❌ Gagal mengirim: ${esc(lastSyncError || 'tidak diketahui')}`);
    const doc = await cloudOrders().doc(orderKey(state.activeOutletId, newest)).get({ source: 'server' });
    show(doc.exists
      ? `✅ Aman. Transaksi terakhir <b>${esc(newest.id)}</b> sudah ada di cloud.`
      : `❌ Transaksi <b>${esc(newest.id)}</b> belum ada di cloud.`);
  } catch (err) {
    show(`❌ Gagal memeriksa: ${esc(err?.message || err)}`);
  }
}

function clearOrderStore() {
  savedOrderSig = new WeakMap();
  if (idb) idb.transaction('state', 'readwrite').objectStore('state').delete('cloudSig');
  if (idb) idb.transaction('orders', 'readwrite').objectStore('orders').clear();
}

function openIDB() {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
      if (!db.objectStoreNames.contains('orders')) db.createObjectStore('orders');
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

function ensureKasirStyles() {
  if (document.getElementById('dpawiro-ui-style')) return;
  const st = document.createElement('style');
  st.id = 'dpawiro-ui-style';
  st.textContent = `
    :root {
      --bg: #ffffff;
      --sf: #ffffff;
      --tx: #222222;
      --mut: #777777;
      --ln: #e8e8e8;
      --pri: #d84a3a;
      --pri-2: #bf3d2f;
      --pri-soft: #fdece9;
      --pri-tx: #222222;
      --on-pri: #ffffff;
      --ok: #0e7490;
      --bad: #b91c1c;
      --warn: #b45309;
    }
    html[data-theme="dark"] {
      --bg: #1a1514;
      --sf: #261e1d;
      --tx: #f3eae8;
      --mut: #c2b0ac;
      --ln: #3d2f2d;
      --pri: #f08a7a;
      --pri-2: #e47464;
      --pri-soft: #3a2623;
      --pri-tx: #f7a698;
      --on-pri: #2b0f0b;
      --ok: #67e8f9;
      --bad: #fca5a5;
      --warn: #fcd34d;
    }
    body {
      background: var(--bg);
      color: var(--tx);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 15px;
      line-height: 1.45;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    .btn {
      font-weight: 700;
      border-width: 1.5px;
    }
    .btn.g {
      background: var(--sf);
      color: var(--tx);
      border-color: var(--ln);
    }
    .btn.g:hover:not(:disabled), .btn.g.on {
      background: var(--pri);
      color: var(--on-pri);
      border-color: var(--pri);
    }
    .badge {
      background: var(--sf);
      color: var(--tx);
      border: 1px solid var(--ln);
      font-weight: 700;
    }
    .mut {
      color: var(--mut);
      font-size: 13px;
    }
    .card {
      background: var(--sf);
      border: 1px solid var(--ln);
      border-radius: 12px;
      padding: 12px;
      box-shadow: 0 2px 10px rgba(30, 23, 26, 0.04);
    }
    .mut { color: var(--mut); font-size: 12.5px; }
    .ok { color: var(--ok); }
    .bad { color: var(--bad); }
    .warn { color: var(--warn); }
    .btn {
      background: var(--pri);
      color: var(--on-pri);
      border: 1px solid var(--pri);
      border-radius: 8px;
      padding: 7px 12px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.06s ease, opacity 0.15s ease, background 0.15s ease;
    }
    .btn:hover:not(:disabled) { background: var(--pri-2); border-color: var(--pri-2); }
    .btn:active:not(:disabled) { transform: scale(0.98); }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn.g {
      background: var(--pri-soft);
      color: var(--pri-tx);
      border-color: transparent;
    }
    .btn.g:hover:not(:disabled), .btn.g.on {
      background: var(--pri);
      color: var(--on-pri);
      border-color: var(--pri);
    }
    .btn.d {
      background: rgba(220, 38, 38, 0.1);
      color: var(--bad);
      border-color: rgba(220, 38, 38, 0.25);
    }
    .btn.d:hover:not(:disabled) {
      background: var(--pri);
      color: var(--on-pri);
      border-color: var(--pri);
    }
    .btn.s { padding: 7px 12px; font-size: 13px; border-radius: 9px; }
    .tab {
      background: transparent;
      color: var(--mut);
      border: 1px solid transparent;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }
    .tab.on {
      background: var(--pri-soft);
      color: var(--pri-tx);
      border-color: var(--ln);
    }
    .badge {
      display: inline-block;
      background: var(--pri-soft);
      color: var(--pri-tx);
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 600;
    }
    .pr {
      background: var(--sf);
      border: 1px solid var(--ln);
      border-radius: 12px;
      padding: 10px;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 4px;
      cursor: pointer;
      color: var(--tx);
    }
    .pr { border-color: transparent; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07); }
    html[data-theme="dark"] .pr { border-color: var(--ln); box-shadow: none; }
    .pr { background: #fff3f0; }
    html[data-theme="dark"] .pr { background: var(--sf); }
    .tools-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .tools-row .btn.s, .ing-act .btn.s { min-height: 34px; padding: 6px 12px; font-size: 12.5px; border-radius: 9px; }
    .ing-act { display: flex; flex-wrap: nowrap; gap: 6px; margin-top: 6px; }
    .ing-act .btn.s { flex: 0 0 auto; }
    .pr:hover { border-color: var(--pri); box-shadow: 0 4px 12px rgba(216, 74, 58, 0.20); }
    .var-box {
      margin-top: 12px;
      padding: 12px;
      border: 1px solid var(--ln);
      background: var(--bg);
      border-radius: 10px;
    }
    .var-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--ln);
      background: var(--sf);
      color: var(--tx);
      font-size: 12px;
      cursor: pointer;
      font-weight: 600;
    }
    .var-pill.on {
      background: var(--pri);
      color: var(--on-pri);
      border-color: var(--pri);
    }
    #v {
      padding-bottom: 84px;
    }
    #bar {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 60;
      padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px));
      background: var(--bg);
      border-top: 1px solid var(--ln);
    }
    #barb {
      width: 100%;
      min-height: 44px;
      cursor: pointer;
    }

    /* ===== Tata letak v2.9 ===== */
    :root { --hd-h: 52px; --nav-h: 62px; --sab: env(safe-area-inset-bottom, 0px); }
    html { -webkit-tap-highlight-color: transparent; }
    #hd { height: var(--hd-h); padding: 0 14px; border-bottom: 1px solid var(--ln); }
    #hd .brand { display: flex; flex-direction: column; min-width: 0; line-height: 1.15; }
    #hd .brand b { font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #hd .brand span { font-size: 11px; color: var(--mut); }
    #hd .hbtn { border: 1px solid var(--ln); background: var(--sf); color: var(--tx); border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; }
    #v { max-width: 1400px; padding: 12px 12px calc(var(--nav-h) + var(--sab) + 90px); }

    #nav { position: fixed; z-index: 50; display: flex; background: var(--sf); border-top: 1px solid var(--ln); }
    #nav button { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border: 0; background: transparent; color: var(--mut); font-size: 11px; font-weight: 700; cursor: pointer; padding: 6px 4px; }
    #nav button .ic { font-size: 20px; line-height: 1; }
    #nav button.on { color: var(--pri-tx); background: var(--pri-soft); }

    .kasir-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; align-items: start; }
    .menu-tools { position: sticky; top: var(--hd-h); z-index: 20; background: var(--bg); padding: 8px 0 8px; margin: -4px 0 4px; }
    .menu-tools input[type=search] { height: 44px; border-radius: 12px; font-size: 16px; padding-left: 14px; }
    .chips { display: flex; gap: 6px; overflow-x: auto; padding: 8px 0 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
    .chips::-webkit-scrollbar { display: none; }
    .chips .btn { flex: 0 0 auto; border-radius: 999px; padding: 7px 14px; font-size: 13px; white-space: nowrap; }

    .grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; margin-top: 8px; }
    .pr { min-height: 104px; padding: 12px; gap: 3px; justify-content: space-between; border-radius: 14px; }
    .pr:active { transform: scale(0.98); }
    .pr .nm { font-weight: 700; font-size: 14.5px; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .pr .pc { font-weight: 800; font-size: 15px; color: var(--pri-tx); }
    .pr .mt { font-size: 11.5px; color: var(--mut); }
    .pr .badge { align-self: flex-start; }

    details.fold { background: var(--sf); border: 1px solid var(--ln); border-radius: 12px; margin-top: 8px; }
    details.fold > summary { list-style: none; cursor: pointer; padding: 11px 12px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    details.fold > summary::-webkit-details-marker { display: none; }
    details.fold > summary::after { content: "▾"; color: var(--mut); transition: transform .15s; }
    details.fold[open] > summary::after { transform: rotate(180deg); }
    details.fold .fold-in { padding: 0 12px 12px; }

    #cart { padding: 0; border-radius: 14px; }
    #cart .cart-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px; border-bottom: 1px solid var(--ln); }
    #cart .cart-head h2 { margin: 0; font-size: 17px; }
    #cart .cart-body { padding: 4px 12px 12px; }
    #cart .cart-foot { padding: 10px 12px calc(10px + 0px); background: var(--sf); border-top: 1px solid var(--ln); border-radius: 0 0 14px 14px; }
    #cart .cart-foot .btns { display: grid; grid-template-columns: 1fr 1.7fr; gap: 8px; margin-top: 8px; }
    #cart .cart-foot .btn { min-height: 46px; font-size: 15px; }
    #cart .sec-t { font-size: 12px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: var(--mut); margin: 14px 0 6px; }
    #cart .ln { padding: 10px 0; }
    #cart .ln .nm { font-weight: 700; }
    #cart .ln .lt { font-weight: 700; white-space: nowrap; }
    #cart .qty { gap: 8px; }
    #cart .qty button { width: 36px; height: 36px; font-size: 18px; border-radius: 10px; }
    #cart .qty span { min-width: 20px; text-align: center; font-weight: 800; }
    #cart .seg { display: flex; gap: 6px; }
    #cart .seg .btn { flex: 1; min-height: 40px; border-radius: 10px; }
    #cart .tot { font-size: 22px; }
    #cart .sum { background: var(--pri-soft); border-radius: 10px; padding: 8px 10px; margin-top: 10px; }
    #cart input, #cart select { height: 42px; font-size: 16px; border-radius: 10px; }
    #cart .chipsw { display: flex; gap: 6px; flex-wrap: wrap; margin: 8px 0; }
    #cart .chipsw .btn { border-radius: 999px; }
    #cart .twocol { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .btn { min-height: 38px; }
    .btn.s { min-height: 38px; }

    #bar { left: 0; right: 0; bottom: calc(var(--nav-h) + var(--sab)); background: transparent; border: 0; padding: 0 12px 8px; z-index: 55; pointer-events: none; }
    #barb { pointer-events: auto; min-height: 50px; border-radius: 14px; box-shadow: 0 6px 18px rgba(0,0,0,.22); font-size: 15px; }

    .subnav { position: sticky; top: var(--hd-h); z-index: 20; padding: 6px 8px; }
    .subnav .chips { padding: 0; }

    @media (max-width: 700px) {
      #nav { left: 0; right: 0; bottom: 0; height: calc(var(--nav-h) + var(--sab)); padding-bottom: var(--sab); }
      #cart .cart-foot { position: sticky; bottom: calc(var(--nav-h) + var(--sab)); z-index: 30; box-shadow: 0 -6px 14px rgba(0,0,0,.08); }
      #m { align-items: flex-end; padding: 0; }
      #mb { max-width: none; border-radius: 18px 18px 0 0; max-height: 92vh; padding-bottom: calc(16px + var(--sab)); }
    }
    @media (min-width: 701px) {
      :root { --nav-w: 84px; }
      #nav { top: 0; bottom: 0; left: 0; width: var(--nav-w); flex-direction: column; justify-content: flex-start; gap: 4px; padding: 10px 6px; border-top: 0; border-right: 1px solid var(--ln); }
      #nav button { flex: 0 0 auto; height: 68px; border-radius: 12px; }
      #hd, #v { margin-left: var(--nav-w); }
      #hd { padding: 0 20px; }
      #v { padding: 14px 20px 30px; }
      #bar { display: none !important; }
      .kasir-wrap { grid-template-columns: minmax(0, 1fr) 400px; gap: 16px; }
      #cart { position: sticky; top: calc(var(--hd-h) + 12px); max-height: calc(100vh - var(--hd-h) - 24px); display: flex; flex-direction: column; overflow: hidden; }
      #cart .cart-body { overflow-y: auto; flex: 1 1 auto; }
      #cart .cart-foot { flex: 0 0 auto; }
      .grid { grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
      .menu-tools { top: var(--hd-h); }
    }
    @media (min-width: 701px) and (max-width: 1000px) {
      .kasir-wrap { grid-template-columns: minmax(0, 1fr) 330px; gap: 12px; }
      .grid { grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 8px; }
      #v { padding: 12px 14px 24px; }
    }
    @media (min-width: 701px) and (max-height: 520px) {
      :root { --hd-h: 44px; --nav-w: 64px; }
      #nav button { height: 56px; font-size: 10px; }
      #nav button .ic { font-size: 18px; }
      #cart .cart-head { padding: 8px 12px; }
      #cart .cart-foot { padding: 8px 12px; }
      #cart .cart-foot .btn { min-height: 40px; }
      #cart .tot { font-size: 19px; }
    }

    /* Tombol cetak besar */
    .print-actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
    .print-actions .pbtn.main { grid-column: 1 / -1; }
    .print-actions .pbtn.wide { grid-column: span 3; }
    .pbtn { min-height: 52px; font-size: 15px; font-weight: 800; padding: 10px 8px; border-radius: 12px; line-height: 1.2; text-align: center; display: flex; align-items: center; justify-content: center; }
    .pbtn.main { min-height: 58px; font-size: 17px; }
    .print-actions.two { grid-template-columns: 1fr 1fr; }
    .print-actions.two .pbtn.main { grid-column: 1 / -1; }

    /* Keranjang: tombol & font lebih besar */
    #cart .cart-head h2 { font-size: 20px; }
    #cart .cart-head .btn { min-height: 46px; font-size: 16px; padding: 8px 16px; }
    #cart .seg .btn { min-height: 52px; font-size: 18px; }
    #cart .chipsw .btn { min-height: 44px; font-size: 16px; padding: 8px 14px; }
    #cart .cart-foot .btn { min-height: 56px; font-size: 18px; }
    #cart .cart-foot .btns .btn:last-child { font-size: 19px; }
    #cart .qty button { width: 44px; height: 44px; font-size: 22px; }
    #cart .qty span { font-size: 18px; min-width: 24px; }
    #cart .ln .nm, #cart .ln .lt { font-size: 17px; }
    #cart .mut { font-size: 14.5px; }
    #cart .sec-t { font-size: 14px; }
    #cart .sum { font-size: 16.5px; }
    #cart details.fold > summary { font-size: 17px; }
    #cart input, #cart select { font-size: 17px; height: 46px; }
    #cart .tot { font-size: 24px; }
    @media print { #nav, #hd, #bar { display: none !important; } }
  `;
  document.head.appendChild(st);
}

function applyTheme() {
  ensureKasirStyles();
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
  const ok = await pullFromFirestore(silent);
  await restoreOrders();
  if (ok) await downloadOrdersIfEmpty();
  return ok;
}

async function pullFromFirestore(silent = false) {
  if (!FB.db || !state.user) {
    if (!silent) toast('Hubungkan Firebase & masuk akun untuk sinkronisasi antar device');
    return false;
  }
  try {
    const snap = await FB.db.collection('dpawiro_kasir').doc('main').get();
    if (snap.exists) {
      const data = snap.data() || {};
      const preferredOutletId = state.activeOutletId;
      if (data.settings && typeof data.settings === 'object') {
        state.settings = { ...DEFAULT_SETTINGS, ...data.settings };
      }
      if (Array.isArray(data.outlets) && data.outlets.length) state.outlets = data.outlets;
      if (data.outletData && typeof data.outletData === 'object') {
        state.outletData = cloneJson(data.outletData);
      }

      const targetId = (state.outlets || []).some((o) => o.id === preferredOutletId)
        ? preferredOutletId
        : (data.activeOutletId || state.outlets[0]?.id || 'out_pusat');

      const localStoreBackup = readStoreBackupV275();
      const prevStoreBeforeSync = {
        ...DEFAULT_STORE,
        ...(localStoreBackup || {}),
        ...(state.store || {})
      };
      if (!prevStoreBeforeSync.logo) {
        prevStoreBeforeSync.logo = readLogoBackupV273() || '';
      }

      if (state.outletData && state.outletData[targetId]) {
        hydrateOutletData(targetId);
        state.store = mergeStorePreservingLocal(state.store, prevStoreBeforeSync);
        if (state.store.logo) writeLogoBackupV273(state.store.logo);
        writeStoreBackupV275(state.store);
        snapshotCurrentOutletData();
      } else {
        if (data.store && typeof data.store === 'object') {
          state.store = mergeStorePreservingLocal(data.store, prevStoreBeforeSync);
        } else {
          state.store = mergeStorePreservingLocal(state.store, prevStoreBeforeSync);
        }
        if (state.store.logo) writeLogoBackupV273(state.store.logo);
        writeStoreBackupV275(state.store);
        if (Array.isArray(data.categories) && data.categories.length) state.categories = data.categories;
        if (Array.isArray(data.menu) && data.menu.length) state.menu = data.menu;
        if (Array.isArray(data.orders)) state.orders = data.orders;
        if (Array.isArray(data.expenses)) state.expenses = data.expenses;
        if (Array.isArray(data.stockLogs)) state.stockLogs = data.stockLogs;
        if (Array.isArray(data.ingredients)) state.ingredients = data.ingredients;
        if (data.recipes && typeof data.recipes === 'object') state.recipes = data.recipes;
        if (data.variantExtraRecipes && typeof data.variantExtraRecipes === 'object') state.variantExtraRecipes = data.variantExtraRecipes;
        if (Array.isArray(data.printers) && data.printers.length) state.printers = data.printers;
        if (Array.isArray(data.customers) && data.customers.length) state.customers = data.customers;
        if (data.menuDiscounts && typeof data.menuDiscounts === 'object') state.menuDiscounts = data.menuDiscounts;
        if (data.categoryDiscounts && typeof data.categoryDiscounts === 'object') state.categoryDiscounts = data.categoryDiscounts;
        if (data.globalDiscount && typeof data.globalDiscount === 'object') state.globalDiscount = { ...DEFAULT_GLOBAL_DISCOUNT, ...data.globalDiscount };
        if (Array.isArray(data.savedBills)) state.savedBills = data.savedBills;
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

/* ---- Menu publik untuk halaman pesan.html (menu, diskon, stok; tanpa modal/laporan/pelanggan) ---- */
async function publishPublicMenu() {
  if (!FB.db) return;
  const payload = {
    store: { name: state.store.name, address: state.store.address, phone: state.store.phone,
             taxPct: state.store.taxPct, servicePct: state.store.servicePct },
    menu: (state.menu || []).map((m) => ({
      id: m.id, name: m.name, cat: m.cat, price: m.price, stock: m.stock, active: m.active,
      variants: (m.variants || []).map((v) => ({ id: v.id, name: v.name, priceDelta: v.priceDelta }))
    })),
    menuDiscounts: state.menuDiscounts || {},
    categoryDiscounts: state.categoryDiscounts || {},
    globalDiscount: state.globalDiscount || {}
  };
  await FB.db.collection('dpawiro_public').doc('menu').set({
    json: JSON.stringify(payload), updatedAt: new Date().toISOString()
  });
}

async function syncToFirestore(silent = true) {
  if (!FB.db || !state.user) {
    if (!silent) toast('Belum terhubung ke Firebase / belum masuk akun');
    return false;
  }
  try {
    if (!ordersReady) return false;
    await uploadOrders(); // gagal di sini = dokumen utama tidak diubah
    snapshotCurrentOutletData();
    const nowIso = new Date().toISOString();
    await FB.db.collection('dpawiro_kasir').doc('main').set({
      store: state.store,
      outlets: state.outlets,
      activeOutletId: state.activeOutletId,
      outletData: cloudOutletData(),
      categories: state.categories,
      menu: state.menu,
      orders: [],
      ...(localStorage.getItem('dpawiro_reset_at') ? { ordersResetAt: localStorage.getItem('dpawiro_reset_at') } : {}),
      expenses: state.expenses,
      stockLogs: state.stockLogs,
      ingredients: state.ingredients,
      recipes: state.recipes,
      variantExtraRecipes: state.variantExtraRecipes || {},
      printers: state.printers,
      customers: state.customers,
      menuDiscounts: state.menuDiscounts,
      categoryDiscounts: state.categoryDiscounts,
      globalDiscount: state.globalDiscount,
      savedBills: state.savedBills,
      settings: state.settings || DEFAULT_SETTINGS,
      updatedAt: nowIso,
      updatedBy: state.user.email || state.user.uid
    }, { merge: true });
    state.lastSyncAt = nowIso;
    saveLocalState();
    publishPublicMenu().catch((e) => console.warn('Menu publik gagal:', e));
    if (!silent) toast(`Data outlet "${getActiveOutlet()?.name || ''}" terkirim ke server`);
    return true;
  } catch (err) {
    console.error('Sync error:', err);
    lastSyncError = err?.message || String(err);
    toast('Sinkron cloud gagal, data tetap aman di perangkat');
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
  const ol = list.find((o) => o.id === outletId);
  const okDel = await askConfirm({
    title: 'Hapus outlet?',
    message: `Outlet "${ol ? ol.name : outletId}" beserta SEMUA datanya (menu, transaksi, stok) akan dihapus.`,
    needPin: true, danger: true, confirmText: 'Hapus Outlet', typeWord: 'HAPUS'
  });
  if (!okDel) return;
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
    lg.style.pointerEvents = 'none';
    if (errEl) errEl.textContent = '';
  } else {
    lg.style.display = 'flex';
    lg.classList.add('on');
    lg.style.pointerEvents = 'auto';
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
  m.style.zIndex = '75';
  m.style.pointerEvents = 'auto';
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

const CAT_ORDER_RULES = [
  /black/, /white/, /matcha/, /\bte[ah]\b/, /choco|coklat|cokelat/, /smoothie/,
  /kenyang/, /camilan/, /^extra$/, /roast/, /paket/, /handcra/
];

function renameMenuCategory(from, to) {
  let changed = false;
  const lc = (x) => String(x || '').trim().toLowerCase();
  if (Array.isArray(state.categories)) {
    const next = [];
    for (const c of state.categories) {
      const v = lc(c) === lc(from) ? to : c;
      if (v !== c) changed = true;
      if (!next.some((x) => lc(x) === lc(v))) next.push(v);
    }
    state.categories = next;
  }
  for (const m of (state.menu || [])) {
    if (lc(m.cat) === lc(from)) { m.cat = to; changed = true; }
  }
  const cd = state.categoryDiscounts;
  if (cd && typeof cd === 'object') {
    for (const k of Object.keys(cd)) {
      if (lc(k) === lc(from) && !(to in cd)) { cd[to] = cd[k]; delete cd[k]; changed = true; }
    }
  }
  return changed;
}

function getAllCategories() {
  if (renameMenuCategory('Lainnya', 'Extra')) {
    try { saveLocalState(); } catch (e) { /* abaikan */ }
  }
  const set = new Set(state.categories || []);
  for (const m of state.menu) {
    if (m.cat) set.add(m.cat);
  }
  return sortCategories(Array.from(set));
}

function sortCategories(list) {
  const rank = (c) => {
    const n = String(c || '').trim().toLowerCase();
    const i = CAT_ORDER_RULES.findIndex((r) => r.test(n));
    return i === -1 ? 50 : i;
  };
  return list.slice().sort((x, y) => rank(x) - rank(y) || String(x).localeCompare(String(y), 'id'));
}

/* --- PELANGGAN & 4 JENIS DISKON --- */
function getSelectedCustomerObj() {
  if (!state.selectedCustomerId) return null;
  return (state.customers || []).find((c) => c.id === state.selectedCustomerId) || null;
}

function computeDiscountAmount(baseAmount, discType, discValue) {
  const base = Math.max(0, Number(baseAmount) || 0);
  const val = Math.max(0, Number(discValue) || 0);
  if (base <= 0 || val <= 0 || !discType || discType === 'none') return 0;
  if (discType === 'percent') {
    const pct = Math.min(100, val);
    return Math.round((base * pct) / 100);
  }
  return Math.min(base, Math.round(val));
}

function selectCustomerInKasir(custId) {
  state.selectedCustomerId = custId || '';
  const cust = getSelectedCustomerObj();
  if (cust) {
    state.customer = cust.name;
    if (cust.defaultTable && !state.tableNo) {
      state.tableNo = cust.defaultTable;
    }
  }
  saveLocalState();
  renderCart();
}

async function addCustomerItem(e) {
  e.preventDefault();
  const name = (document.getElementById('cstName')?.value || '').trim();
  const phone = (document.getElementById('cstPhone')?.value || '').trim();
  const defaultTable = (document.getElementById('cstTable')?.value || '').trim();
  const discountType = document.getElementById('cstDiscType')?.value || 'none';
  const discountValue = Math.max(0, Number(document.getElementById('cstDiscVal')?.value || 0));
  const note = (document.getElementById('cstNote')?.value || '').trim();

  if (!name) {
    toast('Nama pelanggan wajib diisi');
    return;
  }
  if (!Array.isArray(state.customers)) state.customers = [];
  state.customers.push({
    id: 'cust_' + Date.now(),
    name,
    phone,
    defaultTable,
    discountType,
    discountValue,
    note
  });
  saveLocalState();
  await syncToFirestore();
  render();
  toast(`Pelanggan "${name}" ditambahkan`);
}

/* ---------- Grup pelanggan: atur anggota & promo sekaligus ---------- */
function getCustomerGroups() {
  return Array.from(new Set((state.customers || []).map((c) => c.group).filter(Boolean))).sort();
}

function openCustomerGroupModal(idx = -1) {
  const groups = getCustomerGroups();
  window.__groups = groups;
  const name = groups[idx] || '';
  const first = (state.customers || []).find((c) => name && c.group === name);
  const type = first?.discountType || 'none';
  openModal(`<h2 style="margin-top:0">Grup Pelanggan</h2>
    <select onchange="openCustomerGroupModal(Number(this.value))">
      <option value="-1">+ Grup baru</option>
      ${groups.map((g, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>${esc(g)}</option>`).join('')}
    </select>
    <label>Nama grup</label>
    <input id="grpName" type="text" value="${esc(name)}" placeholder="Contoh: Member, Komunitas, Karyawan">
    <label>Promo grup</label>
    <div style="display:flex;gap:8px">
      <select id="grpType">
        ${[['none', 'Tanpa diskon'], ['percent', 'Persen (%)'], ['nominal', 'Nominal (Rp)']].map(([v, t]) => `<option value="${v}" ${v === type ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
      <input id="grpVal" type="number" min="0" step="any" value="${Number(first?.discountValue) || 0}">
    </div>
    <label>Anggota</label>
    <div style="max-height:220px;overflow:auto;margin-bottom:10px">
      ${(state.customers || []).map((c) => `<label style="display:flex;gap:8px;align-items:center">
        <input class="grpMember" type="checkbox" value="${esc(c.id)}" style="width:auto;margin:0" ${name && c.group === name ? 'checked' : ''}>
        <span>${esc(c.name)}${c.group && c.group !== name ? ` <span class="mut">(${esc(c.group)})</span>` : ''}</span></label>`).join('') || '<p class="mut">Belum ada pelanggan.</p>'}
    </div>
    <div style="display:flex;gap:8px">
      <button type="button" class="btn" onclick="saveCustomerGroup(${idx})">Simpan</button>
      <button type="button" class="btn g" onclick="cm()">Tutup</button>
    </div>`);
}

async function saveCustomerGroup(idx) {
  const old = window.__groups?.[idx] || '';
  const name = (document.getElementById('grpName')?.value || '').trim();
  const ids = new Set(Array.from(document.querySelectorAll('.grpMember:checked')).map((el) => el.value));
  if (!name || !ids.size) return toast('Isi nama grup dan pilih minimal 1 anggota');
  const type = document.getElementById('grpType').value;
  const value = type === 'none' ? 0 : Math.max(0, Number(document.getElementById('grpVal').value) || 0);
  for (const c of state.customers || []) {
    if (ids.has(c.id)) {
      c.group = name;
      c.discountType = type;
      c.discountValue = value;
    } else if (old && c.group === old) {
      // dikeluarkan dari grup: promo grupnya ikut dicabut
      c.group = '';
      c.discountType = 'none';
      c.discountValue = 0;
    }
  }
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Grup "${name}" disimpan (${ids.size} pelanggan)`);
}

function editCustomerModal(custId) {
  const c = (state.customers || []).find((x) => x.id === custId);
  if (!c) return;
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Edit Pelanggan & Diskon Khusus</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <form onsubmit="saveCustomerEdit(event, '${esc(c.id)}')">
      <label style="margin-top:0">Nama pelanggan</label>
      <input id="edCstName" type="text" required value="${esc(c.name)}">
      <div class="two" style="gap:8px">
        <div>
          <label>No. HP / WA</label>
          <input id="edCstPhone" type="text" value="${esc(c.phone || '')}">
        </div>
        <div>
          <label>Meja favorit</label>
          <input id="edCstTable" type="text" value="${esc(c.defaultTable || '')}">
        </div>
      </div>
      <div class="two" style="gap:8px">
        <div>
          <label>Tipe diskon khusus pelanggan</label>
          <select id="edCstDiscType">
            <option value="none" ${(c.discountType || 'none') === 'none' ? 'selected' : ''}>Tanpa Diskon Khusus</option>
            <option value="percent" ${c.discountType === 'percent' ? 'selected' : ''}>Persen (%)</option>
            <option value="nominal" ${c.discountType === 'nominal' ? 'selected' : ''}>Nominal (Rp)</option>
          </select>
        </div>
        <div>
          <label>Nilai diskon khusus</label>
          <input id="edCstDiscVal" type="number" min="0" step="any" value="${Number(c.discountValue) || 0}">
        </div>
      </div>
      <label>Catatan</label>
      <input id="edCstNote" type="text" value="${esc(c.note || '')}">
      <div class="row" style="margin-top:14px;justify-content:flex-end">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan</button>
      </div>
    </form>
  `);
}

async function saveCustomerEdit(e, custId) {
  e.preventDefault();
  const c = (state.customers || []).find((x) => x.id === custId);
  if (!c) return;
  c.name = (document.getElementById('edCstName')?.value || '').trim() || c.name;
  c.phone = (document.getElementById('edCstPhone')?.value || '').trim();
  c.defaultTable = (document.getElementById('edCstTable')?.value || '').trim();
  c.discountType = document.getElementById('edCstDiscType')?.value || 'none';
  c.discountValue = Math.max(0, Number(document.getElementById('edCstDiscVal')?.value || 0));
  c.note = (document.getElementById('edCstNote')?.value || '').trim();
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast('Data pelanggan diperbarui');
}

async function deleteCustomerItem(custId) {
  const cu = (state.customers || []).find((x) => x.id === custId);
  const okDel = await askConfirm({
    title: 'Hapus pelanggan?',
    message: `"${cu ? cu.name : custId}" akan dihapus dari daftar pelanggan.`,
    danger: true, confirmText: 'Hapus'
  });
  if (!okDel) return;
  state.customers = (state.customers || []).filter((x) => x.id !== custId);
  if (state.selectedCustomerId === custId) state.selectedCustomerId = '';
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Pelanggan dihapus');
}

async function saveMenuDiscount(e) {
  e.preventDefault();
  const menuId = document.getElementById('mdMenuId')?.value || '';
  const type = document.getElementById('mdType')?.value || 'none';
  const value = Math.max(0, Number(document.getElementById('mdVal')?.value || 0));
  if (!menuId) return;
  if (!state.menuDiscounts || typeof state.menuDiscounts !== 'object') state.menuDiscounts = {};
  if (type === 'none' || value <= 0) {
    delete state.menuDiscounts[menuId];
    toast('Diskon per menu dihapus');
  } else {
    state.menuDiscounts[menuId] = { type, value };
    toast('Diskon per menu disimpan');
  }
  saveLocalState();
  await syncToFirestore();
  render();
}

async function removeMenuDiscount(menuId) {
  if (state.menuDiscounts && state.menuDiscounts[menuId]) {
    delete state.menuDiscounts[menuId];
    saveLocalState();
    await syncToFirestore();
    render();
    toast('Diskon per menu dihapus');
  }
}

async function saveCategoryDiscount(e) {
  e.preventDefault();
  const cat = document.getElementById('cdCat')?.value || '';
  const type = document.getElementById('cdType')?.value || 'none';
  const value = Math.max(0, Number(document.getElementById('cdVal')?.value || 0));
  if (!cat) return;
  if (!state.categoryDiscounts || typeof state.categoryDiscounts !== 'object') state.categoryDiscounts = {};
  if (type === 'none' || value <= 0) {
    delete state.categoryDiscounts[cat];
    toast('Diskon per kategori dihapus');
  } else {
    state.categoryDiscounts[cat] = { type, value };
    toast(`Diskon kategori "${cat}" disimpan`);
  }
  saveLocalState();
  await syncToFirestore();
  render();
}

async function removeCategoryDiscount(cat) {
  if (state.categoryDiscounts && state.categoryDiscounts[cat]) {
    delete state.categoryDiscounts[cat];
    saveLocalState();
    await syncToFirestore();
    render();
    toast('Diskon per kategori dihapus');
  }
}

async function saveGlobalDiscountSetting(e) {
  e.preventDefault();
  const type = document.getElementById('gdType')?.value || 'none';
  const value = Math.max(0, Number(document.getElementById('gdVal')?.value || 0));
  const label = (document.getElementById('gdLabel')?.value || 'Diskon Keseluruhan').trim();
  state.globalDiscount = { type, value, label: label || 'Diskon Keseluruhan' };
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Diskon keseluruhan disimpan');
}

/* --- KERANJANG, SIMPAN BILL & BAYAR --- */
function isMobileKasirScreen() {
  return typeof window !== 'undefined' && window.innerWidth <= 700;
}

function setMobileCartView(showCart) {
  state.mobileCartView = Boolean(showCart);
  saveLocalState();
  render();
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function updateCashChangePreview(total) {
  const el = document.getElementById('kasirChangeVal');
  if (!el) return;
  const t = Math.max(0, Number(total || 0));
  const cashVal = state.cashReceived === '' ? t : Number(state.cashReceived || 0);
  const chg = state.payMethod === 'Tunai' && cashVal > t ? cashVal - t : 0;
  el.textContent = rp(chg);
}

function setQuickCash(val) {
  const num = Math.max(0, Math.round(Number(val) || 0));
  state.cashReceived = num > 0 ? String(num) : '';
  saveLocalState();
  renderCart();
}

function getQuickCashSuggestions(total) {
  const base = Math.max(0, Math.round(Number(total) || 0));
  if (base <= 0) return [];
  const candidates = new Set([base]);
  const steps = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
  for (const st of steps) {
    const roundedUp = Math.ceil(base / st) * st;
    if (roundedUp >= base) candidates.add(roundedUp);
  }
  for (const denom of [5000, 10000, 20000, 50000, 100000]) {
    if (denom >= base) candidates.add(denom);
  }
  return Array.from(candidates)
    .filter((v) => v >= base)
    .sort((a, b) => a - b)
    .slice(0, 8);
}

function getAvailableMenuStock(item) {
  return Math.max(0, Number(item?.stock ?? 0));
}

function getCartQtyForMenu(menuId, excludeLineKey = '') {
  return (state.cart || []).reduce((sum, x) => {
    if (x.id !== menuId) return sum;
    if (excludeLineKey && (x.lineKey || x.id) === excludeLineKey) return sum;
    return sum + (Number(x.qty) || 0);
  }, 0);
}

// Bahan pertama yang tidak cukup untuk seluruh isi keranjang (+ tambahan), atau null
function findIngredientShortage(lines) {
  const need = new Map();
  for (const line of lines) {
    for (const r of getEffectiveRecipeForLine(line.id, line.variantId || '')) {
      need.set(r.ingredientId, (need.get(r.ingredientId) || 0) + (Number(r.qty) || 0) * (Number(line.qty) || 0));
    }
  }
  for (const [ingId, qty] of need) {
    const ing = state.ingredients.find((x) => x.id === ingId);
    if (ing && qty > 0 && qty > (Number(ing.stock) || 0) + 1e-6) return ing;
  }
  return null;
}

function blockedByIngredient(extra) {
  // hanya bahan yang dipakai item yang sedang ditambah yang boleh memblokirnya
  const used = new Set(getEffectiveRecipeForLine(extra.id, extra.variantId || '').map((r) => r.ingredientId));
  const ing = findIngredientShortage([...state.cart, extra].map((l) => ({
    id: l.id, variantId: l.variantId, qty: l.qty
  })));
  if (!ing || !used.has(ing.id)) return false;
  toast(`Bahan "${ing.name}" tidak cukup (stok ${Number(ing.stock) || 0} ${ing.unit || ''})`);
  return true;
}

function addToCart(id, variantId = null) {
  const item = state.menu.find((x) => x.id === id);
  if (!item || item.active === false) return;
  const availStock = getAvailableMenuStock(item);
  if (availStock <= 0) {
    toast(`Stok "${item.name}" habis (0) dan tidak bisa dijual`);
    return;
  }

  const variants = getMenuVariants(item);
  if (variants.length > 0 && variantId === null) {
    openVariantPickerModal(item);
    return;
  }

  let vName = '';
  let vId = '';
  let unitPrice = Number(item.price) || 0;
  let unitCost = getEffectiveVariantCost(item.id, '');

  if (variantId && variantId !== '__base__') {
    const found = variants.find((v) => v.id === variantId);
    if (found) {
      vId = found.id;
      vName = found.name;
      unitPrice = Math.max(0, unitPrice + (Number(found.priceDelta) || 0));
      unitCost = getEffectiveVariantCost(item.id, found.id);
    }
  }

  if (blockedByIngredient({ id: item.id, variantId: vId, qty: 1 })) return;

  const lineKey = vId ? `${item.id}__${vId}` : item.id;
  const displayName = vName ? `${item.name} (${vName})` : item.name;
  const catName = item.cat || 'Umum';

  const curMenuCartQty = getCartQtyForMenu(item.id);
  if (curMenuCartQty + 1 > availStock) {
    toast(`Stok "${item.name}" tersisa ${availStock}`);
    return;
  }

  const existing = state.cart.find((x) => (x.lineKey || x.id) === lineKey && Number(x.price) === unitPrice);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: item.id,
      cat: catName,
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

/* ---------- Pilih varian bertahap (Suhu, Tingkat manis, dst.) ----------
   Data varian tetap "Panas - Manis", "Dingin - Sedang", dst. (harga, HPP, resep tidak berubah).
   Saat transaksi, nama dipecah per " - " menjadi beberapa kelompok pilihan terpisah. */
function guessVariantGroupLabel(list) {
  const has = (...xs) => xs.every((x) => list.includes(x));
  const only = (set) => list.every((x) => set.includes(x));
  if (only(['Panas', 'Dingin', 'Hangat', 'Es'])) return 'Suhu';
  if (only(['Manis', 'Sedang', 'Tidak Manis', 'Tanpa Gula', 'Less Sugar', 'Normal'])) return 'Tingkat manis';
  if (only(['Pedas', 'Sedang', 'Tidak Pedas', 'Ekstra Pedas', 'Pedas Sedang'])) return 'Tingkat pedas';
  if (only(['Goreng', 'Rebus', 'Bakar'])) return 'Cara masak';
  return null;
}

function splitVariantGroups(item) {
  const vs = getMenuVariants(item);
  if (vs.length < 2) return null;
  const parts = vs.map((v) => String(v.name || '').split(' - ').map((x) => x.trim()));
  if (!parts.every((p) => p.length === 2 && p[0] && p[1])) return null;
  const g1 = Array.from(new Set(parts.map((p) => p[0])));
  const g2 = Array.from(new Set(parts.map((p) => p[1])));
  return {
    variants: vs,
    parts,
    groups: [g1, g2],
    labels: [guessVariantGroupLabel(g1) || 'Pilihan 1', guessVariantGroupLabel(g2) || 'Pilihan 2']
  };
}

function vpFindVariant() {
  const vp = window.__vp;
  if (!vp || !vp.sel[0] || !vp.sel[1]) return null;
  const i = vp.grp.parts.findIndex((p) => p[0] === vp.sel[0] && p[1] === vp.sel[1]);
  return i === -1 ? null : vp.grp.variants[i];
}

function vpOptionAvailable(g, val) {
  const vp = window.__vp;
  const other = g === 0 ? 1 : 0;
  return vp.grp.parts.some((p) => p[g] === val && (!vp.sel[other] || p[other] === vp.sel[other]));
}

function vpPick(g, idx) {
  const vp = window.__vp;
  if (!vp) return;
  const other = g === 0 ? 1 : 0;
  const val = vp.grp.groups[g][idx];
  vp.sel[g] = val;
  if (vp.sel[other] && !vp.grp.parts.some((p) => p[g] === val && p[other] === vp.sel[other])) vp.sel[other] = '';
  renderVariantGroupPicker();
}

function vpAdd() {
  const vp = window.__vp;
  const v = vpFindVariant();
  if (!vp || !v) return;
  const itemId = vp.itemId;
  window.__vp = null;
  cm();
  addToCart(itemId, v.id);
}

function renderVariantGroupPicker() {
  const vp = window.__vp;
  if (!vp) return;
  const item = state.menu.find((x) => x.id === vp.itemId);
  if (!item) return;
  const basePrice = Number(item.price) || 0;
  const chosen = vpFindVariant();
  const price = chosen ? Math.max(0, basePrice + (Number(chosen.priceDelta) || 0)) : null;
  const sections = [0, 1].map((g) => `
    <div class="sec-t" style="font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin:12px 0 6px">${esc(vp.grp.labels[g])}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      ${vp.grp.groups[g].map((val, idx) => {
        const on = vp.sel[g] === val;
        const avail = vpOptionAvailable(g, val);
        return `<button type="button" class="btn s ${on ? '' : 'g'}" style="min-height:48px;font-size:16px;padding:8px 16px;border-radius:12px;${avail ? '' : 'opacity:.35'}" ${avail ? `onclick="vpPick(${g}, ${idx})"` : 'disabled'}>${esc(val)}</button>`;
      }).join('')}
    </div>`).join('');
  openModal(`
    <div class="row sp" style="margin-bottom:6px">
      <h2 style="margin:0">Pilih Varian</h2>
      <button type="button" class="btn g s" onclick="window.__vp=null; cm()">Tutup</button>
    </div>
    <div class="mut"><strong>${esc(item.name)}</strong> • Harga dasar ${rp(basePrice)}</div>
    ${sections}
    <button type="button" class="btn" style="width:100%;min-height:54px;font-size:17px;margin-top:16px" ${chosen ? '' : 'disabled'} onclick="vpAdd()">${chosen ? `Tambah ke Keranjang • ${rp(price)}` : 'Pilih semua opsi dulu'}</button>
  `);
}

function openVariantPickerModal(item) {
  const grp = splitVariantGroups(item);
  if (grp) {
    window.__vp = { itemId: item.id, grp, sel: ['', ''] };
    renderVariantGroupPicker();
    return;
  }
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
  const line = state.cart[idx];
  if (delta > 0) {
    const item = state.menu.find((x) => x.id === line.id);
    if (item) {
      const availStock = getAvailableMenuStock(item);
      if (availStock <= 0) {
        toast(`Stok "${item.name}" habis (0)`);
        return;
      }
      const otherQty = getCartQtyForMenu(line.id, line.lineKey || line.id);
      if (otherQty + (Number(line.qty) || 0) + delta > availStock) {
        toast(`Stok "${item.name}" maksimal ${availStock}`);
        return;
      }
    }
  }
  if (delta > 0 && blockedByIngredient({ id: line.id, variantId: line.variantId, qty: delta })) return;
  const wasSent = Number(state.cart[idx].sentQty) || 0;
  state.cart[idx].qty += delta;
  if (delta < 0 && wasSent > 0 && state.cart[idx].qty < wasSent) {
    toast('Item ini sudah dikirim ke dapur/bar. Kabari dapur jika dibatalkan.');
  }
  if (state.cart[idx].sentQty > state.cart[idx].qty) state.cart[idx].sentQty = Math.max(0, state.cart[idx].qty);
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  saveLocalState();
  renderCart();
  renderMobileBar();
}

/* ===================== v3.0.0 — alur pesanan, cetak semua, PIN, ringkasan ===================== */

function todayKey(d) {
  const x = d || new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
}

function isToday(iso) {
  const d = new Date(iso);
  return !Number.isNaN(d.getTime()) && todayKey(d) === todayKey();
}

/* ---------- Nomor antrean (dua urutan terpisah) ----------
   Take Away: A-001, A-002, ...   Dine In: D-001, D-002, ...
   Dihitung dari transaksi + bill hari ini per jenis pesanan, jadi otomatis mulai lagi dari 001
   tiap hari dan tetap urut walau dipakai di beberapa HP. */
function queuePrefix(type) {
  return (type || 'Dine In') === 'Take Away' ? 'A' : 'D';
}

function nextQueueSeq(type) {
  const key = todayKey();
  const tp = type || 'Dine In';
  let max = 0;
  for (const o of (state.orders || [])) if (o.queueDate === key && (o.orderType || 'Dine In') === tp) max = Math.max(max, Number(o.queueSeq) || 0);
  for (const b of (state.savedBills || [])) if (b.queueDate === key && (b.orderType || 'Dine In') === tp) max = Math.max(max, Number(b.queueSeq) || 0);
  return max + 1;
}

function fmtQueueNo(seq, type) {
  return queuePrefix(type) + '-' + String(seq).padStart(3, '0');
}

function ensureQueueNo() {
  const tp = state.orderType || 'Dine In';
  if (state.queueNo && state.queueDate === todayKey() && String(state.queueNo).startsWith(queuePrefix(tp) + '-')) return;
  const seq = nextQueueSeq(tp);
  state.queueSeq = seq;
  state.queueDate = todayKey();
  state.queueNo = fmtQueueNo(seq, tp);
}

function clearQueueNo() {
  state.queueNo = '';
  state.queueSeq = 0;
  state.queueDate = '';
}

function setOrderType(tp) {
  state.orderType = tp;
  clearQueueNo();
  ensureQueueNo();
  saveLocalState();
  renderCart();
}

/* ---------- Item yang belum dikirim ke dapur/bar ---------- */
function getUnsentItems(items) {
  return (items || [])
    .map((it) => ({ ...it, qty: (Number(it.qty) || 0) - (Number(it.sentQty) || 0) }))
    .filter((it) => it.qty > 0);
}

function countUnsent(items) {
  return getUnsentItems(items).reduce((s, it) => s + it.qty, 0);
}

// Hitung total bill dari daftar item tanpa mengubah keranjang yang sedang aktif
function calcBillTotal(items, custId, manualDisc) {
  const bak = { cart: state.cart, discount: state.discount, cust: state.selectedCustomerId };
  try {
    state.cart = items;
    state.discount = Number(manualDisc) || 0;
    state.selectedCustomerId = custId || '';
    return calcTotals().total;
  } finally {
    state.cart = bak.cart;
    state.discount = bak.discount;
    state.selectedCustomerId = bak.cust;
  }
}

/* ---------- PIN & dialog konfirmasi ---------- */
function hasPin() {
  return Boolean(state.settings && state.settings.pinHash);
}

async function hashPin(pin, salt) {
  const text = `${salt}:${pin}`;
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (_) {}
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return 'f' + h.toString(16);
}

async function verifyPin(pin) {
  const s = state.settings || {};
  if (!s.pinHash) return true;
  return (await hashPin(String(pin || ''), s.pinSalt || '')) === s.pinHash;
}

function newSalt() {
  try {
    const a = new Uint8Array(8);
    window.crypto.getRandomValues(a);
    return Array.from(a).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (_) {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

// Dialog konfirmasi. Mengembalikan Promise<boolean>.
// opts: title, message, confirmText, cancelText, danger, needPin, typeWord
function askConfirm(opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    const old = document.getElementById('cfm');
    if (old) old.remove();
    const needPin = Boolean(opts.needPin) && hasPin();
    const noPinWarn = Boolean(opts.needPin) && !hasPin();
    const typeWord = opts.typeWord || '';
    const wrap = document.createElement('div');
    wrap.id = 'cfm';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px';
    wrap.innerHTML = `
      <div style="width:100%;max-width:400px;max-height:92vh;overflow-y:auto;background:var(--sf);color:var(--tx);border:2px solid var(--ln);border-radius:14px;padding:16px">
        <h2 style="margin:0 0 8px;font-size:18px">${esc(opts.title || 'Yakin?')}</h2>
        <div style="font-size:15px;line-height:1.45;white-space:pre-line">${esc(opts.message || '')}</div>
        ${typeWord ? `<label>Ketik <b>${esc(typeWord)}</b> untuk melanjutkan</label><input id="cfmWord" type="text" autocomplete="off" autocapitalize="characters">` : ''}
        ${needPin ? `<label>Masukkan PIN</label><input id="cfmPin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="PIN">` : ''}
        ${noPinWarn ? `<div class="mut" style="margin-top:8px;font-size:13px">PIN belum diatur, jadi aksi ini belum terkunci. Atur PIN di Kelola › Toko &amp; Outlet › Keamanan.</div>` : ''}
        <div id="cfmErr" class="bad" style="min-height:18px;margin-top:6px;font-size:13px"></div>
        <div class="row" style="gap:8px;margin-top:6px">
          <button type="button" id="cfmNo" class="btn g" style="flex:1;min-height:46px">${esc(opts.cancelText || 'Batal')}</button>
          <button type="button" id="cfmYes" class="btn ${opts.danger ? 'd' : ''}" style="flex:1;min-height:46px">${esc(opts.confirmText || 'Ya, Lanjutkan')}</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    const done = (v) => { wrap.remove(); resolve(v); };
    const err = (m) => { const e = wrap.querySelector('#cfmErr'); if (e) e.textContent = m; };

    const submit = async () => {
      if (typeWord) {
        const v = (wrap.querySelector('#cfmWord').value || '').trim().toUpperCase();
        if (v !== String(typeWord).toUpperCase()) { err(`Ketik ${typeWord} dengan benar`); return; }
      }
      if (needPin) {
        const now = Date.now();
        if (window.__pinLockUntil && now < window.__pinLockUntil) {
          err(`Terlalu banyak salah. Coba lagi ${Math.ceil((window.__pinLockUntil - now) / 1000)} detik lagi.`);
          return;
        }
        const ok = await verifyPin(wrap.querySelector('#cfmPin').value || '');
        if (!ok) {
          window.__pinFails = (window.__pinFails || 0) + 1;
          if (window.__pinFails >= 5) {
            window.__pinLockUntil = Date.now() + 30000;
            window.__pinFails = 0;
            err('PIN salah 5 kali. Terkunci 30 detik.');
          } else {
            err('PIN salah');
          }
          return;
        }
        window.__pinFails = 0;
      }
      done(true);
    };

    wrap.querySelector('#cfmNo').onclick = () => done(false);
    wrap.querySelector('#cfmYes').onclick = submit;
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) done(false); });
    wrap.querySelectorAll('input').forEach((inp) => inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') submit(); }));
    setTimeout(() => {
      const f = wrap.querySelector('#cfmWord') || wrap.querySelector('#cfmPin');
      if (f) f.focus();
    }, 60);
  });
}

function openPinSetupModal() {
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">${hasPin() ? 'Ubah PIN' : 'Atur PIN'}</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="mut" style="margin-bottom:6px">PIN 4–6 angka. Dipakai untuk hapus data, refund, reset riwayat, dan restore backup. Catat PIN ini dan jangan dibagikan ke semua kasir.</div>
    ${hasPin() ? `<label>PIN lama</label><input id="pinOld" type="password" inputmode="numeric" maxlength="6" autocomplete="off">` : ''}
    <label>PIN baru</label>
    <input id="pinNew" type="password" inputmode="numeric" maxlength="6" autocomplete="off">
    <label>Ulangi PIN baru</label>
    <input id="pinNew2" type="password" inputmode="numeric" maxlength="6" autocomplete="off">
    <div id="pinErr" class="bad" style="min-height:18px;margin-top:6px;font-size:13px"></div>
    <div class="row" style="justify-content:flex-end;gap:6px;margin-top:8px">
      <button type="button" class="btn g s" onclick="cm()">Batal</button>
      <button type="button" class="btn s" onclick="savePinSetup()">Simpan PIN</button>
    </div>
  `);
}

async function savePinSetup() {
  const errEl = document.getElementById('pinErr');
  const setErr = (m) => { if (errEl) errEl.textContent = m; };
  const nw = (document.getElementById('pinNew')?.value || '').trim();
  const nw2 = (document.getElementById('pinNew2')?.value || '').trim();
  if (hasPin()) {
    const old = document.getElementById('pinOld')?.value || '';
    if (!(await verifyPin(old))) { setErr('PIN lama salah'); return; }
  }
  if (!/^\d{4,6}$/.test(nw)) { setErr('PIN harus 4–6 angka'); return; }
  if (nw !== nw2) { setErr('Ulangi PIN tidak sama'); return; }
  const salt = newSalt();
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}), pinSalt: salt, pinHash: await hashPin(nw, salt) };
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast('PIN tersimpan');
}

async function removePin() {
  const ok = await askConfirm({
    title: 'Hapus PIN?',
    message: 'Setelah PIN dihapus, hapus data, refund, dan reset riwayat tidak terkunci lagi.',
    needPin: true,
    danger: true,
    confirmText: 'Hapus PIN'
  });
  if (!ok) return;
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}), pinHash: '', pinSalt: '' };
  saveLocalState();
  await syncToFirestore();
  render();
  toast('PIN dihapus');
}

async function toggleSetting(key) {
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}) };
  state.settings[key] = !state.settings[key];
  saveLocalState();
  await syncToFirestore();
  render();
}

function renderSecuritySettingsCard() {
  const s = { ...DEFAULT_SETTINGS, ...(state.settings || {}) };
  const row = (key, title, desc) => `
    <div class="row sp" style="padding:10px 0;border-bottom:1px dashed var(--ln);gap:10px">
      <div style="min-width:0"><b>${title}</b><div class="mut" style="font-size:13px">${desc}</div></div>
      <button type="button" class="btn s ${s[key] ? '' : 'g'}" style="min-width:78px;min-height:44px;font-weight:800" onclick="toggleSetting('${key}')">${s[key] ? 'AKTIF' : 'MATI'}</button>
    </div>`;
  return `
    <div class="card">
      <h2 style="margin-top:0">Keamanan &amp; Alur Pesanan</h2>
      <div class="row sp" style="padding:6px 0 10px;gap:10px;flex-wrap:wrap">
        <div style="min-width:0">
          <b>PIN pengaman:</b> ${hasPin() ? '<span class="ok">Aktif</span>' : '<span class="bad">Belum diatur</span>'}
          <div class="mut" style="font-size:13px">Mengunci hapus menu/bahan/kategori/pengeluaran/outlet, refund, reset riwayat, restore backup, dan hapus bill yang sudah dikirim ke dapur.</div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="btn s" onclick="openPinSetupModal()">${hasPin() ? 'Ubah PIN' : 'Atur PIN'}</button>
          ${hasPin() ? `<button type="button" class="btn d s" onclick="removePin()">Hapus PIN</button>` : ''}
        </div>
      </div>
      ${row('autoKitchen', 'Kirim ke Dapur/Bar otomatis', 'Tiket dapur &amp; bar langsung tercetak saat <b>Simpan &amp; Kirim</b> dan saat <b>Bayar</b>. Item yang sudah terkirim tidak dicetak dua kali.')}
      ${row('autoReceipt', 'Cetak struk otomatis setelah bayar', 'Struk langsung tercetak begitu pembayaran berhasil.')}
    </div>`;
}

/* ---------- Cetak: inti pengiriman tiket lewat Bluetooth ---------- */
// Mengembalikan { ok, fallback, error, printed[], skipped[], printedItems[] }
async function printTicketBt(ord, stationMode, opts) {
  opts = opts || {};
  const st = getEffectiveStoreSettings();
  const isStation = stationMode === 'dapur' || stationMode === 'bar';
  let title = 'TIKET PESANAN';
  let targetRole = 'pesanan';
  if (stationMode === 'dapur') { targetRole = 'dapur'; title = 'TIKET DAPUR (MAKANAN)'; }
  else if (stationMode === 'bar') { targetRole = 'bar'; title = 'TIKET MEJA BAR (MINUMAN)'; }
  else if (stationMode === 'tagihan') { targetRole = 'tagihan'; title = 'TAGIHAN / STRUK PEMBAYARAN'; }

  let printers = getPrintersByRole(targetRole);
  if (opts.strict && isStation) {
    // Tiket otomatis: hanya printer dapur/bar (atau Tiket Pesanan Umum), jangan ke printer struk kasir
    if (!printers.length) printers = getPrintersByRole('pesanan');
  } else {
    if (!printers.length && targetRole !== 'pesanan') printers = getPrintersByRole('pesanan');
    if (!printers.length) printers = getPrintersByRole('tagihan');
  }

  if (!printers.length) {
    if (opts.strict && isStation) {
      const split = splitOrderItemsForStations(ord);
      const need = stationMode === 'dapur' ? split.kitchenItems : split.barItems;
      if (!need.length) return { ok: true, printed: [], skipped: [], printedItems: [] };
      return { ok: false, error: `Belum ada printer ${stationMode === 'dapur' ? 'Dapur' : 'Meja Bar'} yang aktif` };
    }
    return { ok: false, fallback: true, error: '' };
  }
  if (!navigator.bluetooth || typeof sendRawBytesToBluetoothPrinter !== 'function' || typeof buildEscPosReceiptBytes !== 'function') {
    return { ok: false, fallback: true, error: 'Bluetooth tidak tersedia di browser ini' };
  }

  const printed = [];
  const skipped = [];
  const printedItems = new Set();
  try {
    for (const p of printers) {
      const pItems = getItemsForPrinter(ord, p, stationMode);
      if (isStation && !pItems.length) { skipped.push(p.name); continue; }
      const pTitle = (getPrinterCategories(p).length && isStation)
        ? (stationMode === 'dapur' ? 'TIKET DAPUR' : 'TIKET MEJA BAR')
        : title;
      const receiptLines = buildReceiptEscPosLines(ord, stationMode, pTitle, pItems);
      const is80mm = String(p.paperWidth || '').includes('80');
      const widthChars = is80mm ? 48 : 32;
      const maxLogoPx = is80mm ? 320 : 224;
      const textBytes = buildEscPosReceiptBytes(receiptLines, widthChars);

      let logoBytes = null;
      if (st.logo && stationMode === 'tagihan' && typeof imageSrcToEscPosRaster === 'function') {
        logoBytes = await imageSrcToEscPosRaster(st.logo, maxLogoPx);
      }
      let finalBytes = textBytes;
      if (logoBytes && logoBytes.length) {
        finalBytes = new Uint8Array(logoBytes.length + textBytes.length);
        finalBytes.set(logoBytes, 0);
        finalBytes.set(textBytes, logoBytes.length);
      }
      await sendRawBytesToBluetoothPrinter(p.id, finalBytes);
      printed.push(p.name);
      pItems.forEach((it) => printedItems.add(it));
    }
  } catch (err) {
    return {
      ok: false,
      error: (err && err.message) ? err.message : 'Cetak Bluetooth gagal',
      printed,
      skipped,
      printedItems: Array.from(printedItems)
    };
  }
  return { ok: true, printed, skipped, printedItems: Array.from(printedItems) };
}

function logPrintBatch(orderId, label) {
  if (!Array.isArray(state.printLogs)) state.printLogs = [];
  state.printLogs.unshift({
    id: 'PRT-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    orderId,
    station: label,
    printers: 'Otomatis'
  });
  if (state.printLogs.length > 150) state.printLogs.length = 150;
}

// Kirim item yang BELUM terkirim ke printer Dapur & Bar, lalu tandai sentQty pada `items`.
async function sendKitchenForItems(baseOrd, items) {
  const delta = [];
  (items || []).forEach((it, i) => {
    const q = (Number(it.qty) || 0) - (Number(it.sentQty) || 0);
    if (q > 0) delta.push({ ...it, qty: q, _idx: i });
  });
  if (!delta.length) return { ok: true, nothing: true, sentAny: false, errors: [] };

  const tmp = { ...baseOrd, items: delta };
  const errors = [];
  const sentIdx = new Set();
  let allOk = true;
  for (const mode of ['dapur', 'bar']) {
    const r = await printTicketBt(tmp, mode, { strict: true });
    if (!r.ok) {
      allOk = false;
      if (r.error) errors.push(r.error);
    }
    (r.printedItems || []).forEach((it) => sentIdx.add(it._idx));
  }
  // Semua stasiun berhasil: item yang tidak masuk printer mana pun juga dianggap beres
  if (allOk) delta.forEach((it) => sentIdx.add(it._idx));
  sentIdx.forEach((i) => { items[i].sentQty = Number(items[i].qty) || 0; });
  return { ok: allOk, nothing: false, sentAny: sentIdx.size > 0, errors };
}

async function sendBillToKitchen(billId, opts) {
  opts = opts || {};
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b) return { ok: false };
  if (!countUnsent(b.items)) {
    if (!opts.quiet) toast('Semua item sudah terkirim ke dapur/bar');
    return { ok: true, nothing: true };
  }
  if (window.__printBusy) { toast('Printer sedang dipakai, coba lagi sebentar'); return { ok: false }; }
  window.__printBusy = true;
  try {
    toast('Mengirim ke dapur/bar…');
    const round = (Number(b.kitchenRound) || 0) + 1;
    const base = {
      id: b.id,
      time: new Date().toISOString(),
      orderType: b.orderType || 'Dine In',
      customer: (b.customer || '').trim() || 'Pelanggan',
      tableNo: b.tableNo || '',
      note: b.note || '',
      queueNo: b.queueNo || '',
      ticketNote: round > 1 ? `TAMBAHAN #${round}` : ''
    };
    const r = await sendKitchenForItems(base, b.items);
    if (r.sentAny) {
      b.kitchenRound = round;
      b.kitchenSentAt = new Date().toISOString();
      logPrintBatch(b.id, 'Kirim Dapur/Bar');
    }
    saveLocalState();
    if (r.sentAny) await syncToFirestore();
    render();
    if (r.ok) toast(`Terkirim ke dapur/bar: ${formatBillLabel(b.customer, b.tableNo, b.queueNo)}`);
    else toast(`Belum terkirim ke dapur/bar: ${r.errors[0] || 'cek printer'}. Coba lagi dari Bill Tersimpan.`);
    return r;
  } finally {
    window.__printBusy = false;
  }
}

// Struk + tiket dapur/bar (hanya item yang belum terkirim) dalam satu perintah
async function printAllForOrder(orderId, opts) {
  opts = opts || {};
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) return;
  if (window.__printBusy) { toast('Printer sedang dipakai, coba lagi sebentar'); return; }
  const doStruk = opts.struk !== false;
  const doKitchen = opts.kitchen !== false && ord.status !== 'refunded';
  window.__printBusy = true;
  const parts = [];
  try {
    toast('Mencetak…');
    if (doKitchen && countUnsent(ord.items)) {
      const round = (Number(ord.kitchenRound) || 0) + 1;
      const r = await sendKitchenForItems({ ...ord, ticketNote: round > 1 ? `TAMBAHAN #${round}` : '' }, ord.items);
      if (r.sentAny) { ord.kitchenRound = round; logPrintBatch(ord.id, 'Dapur/Bar'); }
      parts.push(r.ok ? 'Dapur/Bar ✓' : `Dapur/Bar ✗ (${r.errors[0] || 'gagal'})`);
    }
    if (doStruk) {
      const rs = await printTicketBt(ord, 'tagihan', {});
      if (rs.ok) { parts.push('Struk ✓'); logPrintBatch(ord.id, 'Struk'); }
      else parts.push(`Struk ✗ (${rs.error || 'printer struk belum diatur'})`);
    }
    saveLocalState();
    await syncToFirestore();
  } finally {
    window.__printBusy = false;
  }
  toast(parts.join(' • ') || 'Semua item sudah terkirim, tidak ada yang perlu dicetak');
}

async function confirmClearCart() {
  if (!state.cart.length) return;
  const ok = await askConfirm({
    title: 'Kosongkan keranjang?',
    message: state.activeBillId
      ? 'Perubahan pada bill yang sedang dibuka tidak disimpan. Bill aslinya tetap ada di Bill Tersimpan.'
      : 'Semua item di keranjang akan dihapus.',
    confirmText: 'Kosongkan',
    danger: true
  });
  if (ok) clearCart(false);
}

/* ---------- Ringkasan hari ini (layar Kasir) ---------- */
function renderTodaySummary() {
  const todays = (state.orders || []).filter((o) => o.status !== 'refunded' && isToday(o.time));
  const omzet = todays.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const bills = Array.isArray(state.savedBills) ? state.savedBills : [];
  const openTotal = bills.reduce((s, b) => s + (Number(b.total) || 0), 0);
  const map = {};
  for (const o of todays) {
    for (const it of (o.items || [])) {
      const m = (state.menu || []).find((x) => x.id === it.id);
      const key = (m && m.name) || it.name || 'Item';
      map[key] = (map[key] || 0) + (Number(it.qty) || 0);
    }
  }
  const top = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const box = (label, val, cls) => `
    <div style="min-width:0">
      <div class="mut" style="font-size:12px">${label}</div>
      <div class="${cls || ''}" style="font-weight:800;font-size:16px;white-space:nowrap">${val}</div>
    </div>`;
  return `
    <div class="card" style="padding:10px;margin-bottom:10px">
      <div style="display:grid;grid-template-columns:1.4fr 1fr 1.2fr;gap:8px">
        ${box('Omzet hari ini', rp(omzet), 'ok')}
        ${box('Transaksi', String(todays.length))}
        ${box('Bill terbuka', `${bills.length}${bills.length ? ` • ${rp(openTotal)}` : ''}`, bills.length ? 'warn' : '')}
      </div>
      <div class="mut" style="font-size:13px;margin-top:8px">
        ${top.length
          ? `<b>Terlaris:</b> ${top.map(([n, q], i) => `${i + 1}. ${esc(n)} (${q})`).join(' &nbsp; ')}`
          : 'Belum ada penjualan hari ini.'}
      </div>
    </div>`;
}

/* ---------- Pindah meja & pisah bill ---------- */
function billBlockedIfOpen(billId) {
  if (state.activeBillId === billId) {
    toast('Bill sedang dibuka di keranjang. Simpan atau kosongkan dulu.');
    return true;
  }
  return false;
}

function openMoveTableModal(billId) {
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b || billBlockedIfOpen(billId)) return;
  const used = (state.savedBills || [])
    .filter((x) => x.id !== billId && (x.tableNo || '').trim())
    .map((x) => esc(x.tableNo.trim()));
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Pindah Meja</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="mut" style="margin-bottom:6px">${esc(formatBillLabel(b.customer, b.tableNo, b.queueNo))} • ${rp(b.total)}</div>
    <label style="margin-top:0">Pindah ke meja nomor</label>
    <input id="mvTable" type="text" placeholder="Contoh: 7" autocomplete="off">
    ${used.length ? `<div class="mut" style="margin-top:6px;font-size:13px">Meja yang sedang punya bill: <b>${used.join(', ')}</b>. Jika dipilih, bill akan digabung.</div>` : ''}
    <div class="row" style="justify-content:flex-end;gap:6px;margin-top:12px">
      <button type="button" class="btn g s" onclick="cm()">Batal</button>
      <button type="button" class="btn s" onclick="confirmMoveTable('${esc(billId)}')">Pindahkan</button>
    </div>
  `);
  setTimeout(() => document.getElementById('mvTable')?.focus(), 60);
}

async function confirmMoveTable(billId) {
  const nt = (document.getElementById('mvTable')?.value || '').trim();
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b) return;
  if (!nt) { toast('Isi nomor meja tujuan'); return; }
  if (nt.toLowerCase() === (b.tableNo || '').trim().toLowerCase()) { cm(); return; }
  const other = (state.savedBills || []).find((x) => x.id !== billId && (x.tableNo || '').trim().toLowerCase() === nt.toLowerCase());
  const hadSent = (b.items || []).some((it) => Number(it.sentQty) > 0);

  if (other) {
    const ok = await askConfirm({
      title: 'Meja sudah terisi',
      message: `Meja ${nt} sudah punya bill (${formatBillLabel(other.customer, other.tableNo, other.queueNo)}).\nGabungkan kedua bill menjadi satu?`,
      confirmText: 'Gabungkan'
    });
    if (!ok) return;
    other.items = Array.isArray(other.items) ? other.items : [];
    for (const it of (b.items || [])) {
      const key = it.lineKey || it.id;
      const same = other.items.find((x) => (x.lineKey || x.id) === key && Number(x.price) === Number(it.price));
      if (same) {
        same.qty = (Number(same.qty) || 0) + (Number(it.qty) || 0);
        same.sentQty = (Number(same.sentQty) || 0) + (Number(it.sentQty) || 0);
      } else {
        other.items.push({ ...it });
      }
    }
    other.manualDiscount = (Number(other.manualDiscount) || 0) + (Number(b.manualDiscount) || 0);
    other.kitchenRound = Math.max(Number(other.kitchenRound) || 0, Number(b.kitchenRound) || 0);
    other.total = calcBillTotal(other.items, other.selectedCustomerId, other.manualDiscount);
    other.updatedAt = new Date().toISOString();
    state.savedBills = state.savedBills.filter((x) => x.id !== billId);
  } else {
    b.tableNo = nt;
    b.updatedAt = new Date().toISOString();
  }
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(other ? `Bill digabung ke Meja ${nt}` : `Dipindah ke Meja ${nt}${hadSent ? '. Kabari dapur/bar.' : ''}`);
}

/* ---------- Gabung Bill ---------- */
function openMergeBillModal(billId) {
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b || billBlockedIfOpen(billId)) return;
  const others = (state.savedBills || []).filter((x) => x.id !== billId && x.id !== state.activeBillId);
  if (!others.length) {
    toast('Tidak ada bill lain untuk digabung');
    return;
  }
  const rows = others.map((o) => {
    const cnt = (o.items || []).reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
    return `
      <button type="button" class="btn g" style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;text-align:left;min-height:52px" onclick="confirmMergeBill('${esc(billId)}', '${esc(o.id)}')">
        <span style="min-width:0">${esc(formatBillLabel(o.customer, o.tableNo, o.queueNo))}<span class="mut" style="display:block">${cnt} item</span></span>
        <strong>${rp(o.total)}</strong>
      </button>`;
  }).join('');
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Gabung Bill</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="mut" style="margin-bottom:8px">Bill ini: <b>${esc(formatBillLabel(b.customer, b.tableNo, b.queueNo))}</b> • ${rp(b.total)}<br>Ketuk bill tujuan. Semua item bill ini dipindah ke sana.</div>
    <div>${rows}</div>
  `);
}

async function confirmMergeBill(fromId, toId) {
  const from = (state.savedBills || []).find((x) => x.id === fromId);
  const to = (state.savedBills || []).find((x) => x.id === toId);
  if (!from || !to || fromId === toId) return;
  if (billBlockedIfOpen(fromId) || billBlockedIfOpen(toId)) return;
  const ok = await askConfirm({
    title: 'Gabungkan bill?',
    message: `${formatBillLabel(from.customer, from.tableNo, from.queueNo)} (${rp(from.total)})\nakan digabung ke\n${formatBillLabel(to.customer, to.tableNo, to.queueNo)} (${rp(to.total)}).\nBill pertama dihapus setelah digabung.`,
    confirmText: 'Gabungkan'
  });
  if (!ok) return;

  to.items = Array.isArray(to.items) ? to.items : [];
  for (const it of (from.items || [])) {
    const key = it.lineKey || it.id;
    const same = to.items.find((x) => (x.lineKey || x.id) === key && Number(x.price) === Number(it.price));
    if (same) {
      same.qty = (Number(same.qty) || 0) + (Number(it.qty) || 0);
      same.sentQty = (Number(same.sentQty) || 0) + (Number(it.sentQty) || 0);
    } else {
      to.items.push({ ...it });
    }
  }
  to.manualDiscount = (Number(to.manualDiscount) || 0) + (Number(from.manualDiscount) || 0);
  to.kitchenRound = Math.max(Number(to.kitchenRound) || 0, Number(from.kitchenRound) || 0);
  const fn = (from.note || '').trim();
  const tn = (to.note || '').trim();
  if (fn && fn !== tn) to.note = tn ? `${tn}; ${fn}` : fn;
  to.total = calcBillTotal(to.items, to.selectedCustomerId, to.manualDiscount);
  to.updatedAt = new Date().toISOString();
  state.savedBills = state.savedBills.filter((x) => x.id !== fromId);

  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Bill digabung ke ${formatBillLabel(to.customer, to.tableNo, to.queueNo)}`);
}

function openSplitBillModal(billId) {
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b || billBlockedIfOpen(billId)) return;
  const rows = (b.items || []).map((it, i) => `
    <div class="ln">
      <div style="min-width:0;flex:1">
        <div class="nm">${esc(it.name)}</div>
        <div class="mut">${rp(it.price)} • ada ${it.qty}</div>
      </div>
      <div class="qty">
        <button type="button" onclick="splitStep(${i}, -1, ${Number(it.qty) || 0})">−</button>
        <input id="splQty_${i}" type="number" min="0" max="${Number(it.qty) || 0}" value="0" inputmode="numeric" style="width:56px;text-align:center;padding:4px" oninput="splitStep(${i}, 0, ${Number(it.qty) || 0})">
        <button type="button" onclick="splitStep(${i}, 1, ${Number(it.qty) || 0})">+</button>
      </div>
    </div>`).join('');
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Pisah Bill</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="mut" style="margin-bottom:6px">${esc(formatBillLabel(b.customer, b.tableNo, b.queueNo))}. Isi jumlah item yang dipindah ke <b>bill baru</b>. Sisanya tetap di bill ini.</div>
    <div>${rows}</div>
    <div class="row" style="justify-content:flex-end;gap:6px;margin-top:12px">
      <button type="button" class="btn g s" onclick="cm()">Batal</button>
      <button type="button" class="btn s" onclick="confirmSplitBill('${esc(billId)}')">Pisahkan</button>
    </div>
  `);
}

function splitStep(i, d, max) {
  const el = document.getElementById('splQty_' + i);
  if (!el) return;
  el.value = Math.min(max, Math.max(0, (Number(el.value) || 0) + d));
}

async function confirmSplitBill(billId) {
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b) return;
  const moved = [];
  const remain = [];
  let movedQty = 0;
  let remainQty = 0;
  (b.items || []).forEach((it, i) => {
    const q = Number(it.qty) || 0;
    const m = Math.min(q, Math.max(0, Math.floor(Number(document.getElementById('splQty_' + i)?.value) || 0)));
    const sent = Number(it.sentQty) || 0;
    const movedSent = Math.min(sent, m);
    if (m > 0) { moved.push({ ...it, qty: m, sentQty: movedSent }); movedQty += m; }
    if (q - m > 0) { remain.push({ ...it, qty: q - m, sentQty: sent - movedSent }); remainQty += q - m; }
  });
  if (!movedQty) { toast('Isi jumlah item yang dipisah'); return; }
  if (!remainQty) { toast('Sisakan minimal 1 item di bill awal'); return; }

  const n = (state.savedBills || []).filter((x) => x.splitFrom === b.id).length + 1;
  const base = (b.customer || '').trim() || 'Tamu';
  const nb = {
    id: 'BILL-' + (Date.now() + 1).toString().slice(-6),
    time: new Date().toISOString(),
    orderType: b.orderType || 'Dine In',
    customer: `${base} - Pisah ${n}`,
    tableNo: b.tableNo || '',
    selectedCustomerId: b.selectedCustomerId || '',
    note: b.note || '',
    items: moved,
    manualDiscount: 0,
    kitchenRound: Number(b.kitchenRound) || 0,
    splitFrom: b.id
  };
  {
    const seq = nextQueueSeq(nb.orderType);
    nb.queueSeq = seq;
    nb.queueDate = todayKey();
    nb.queueNo = fmtQueueNo(seq, nb.orderType);
  }
  nb.total = calcBillTotal(nb.items, nb.selectedCustomerId, 0);

  b.items = remain;
  b.total = calcBillTotal(b.items, b.selectedCustomerId, b.manualDiscount);
  b.updatedAt = new Date().toISOString();

  const idx = state.savedBills.findIndex((x) => x.id === b.id);
  state.savedBills.splice(idx + 1, 0, nb);
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Bill dipisah. Bayar masing-masing lewat "Lanjut / Bayar".`);
}

function clearCart(keepBillRef = false) {
  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.orderType = 'Dine In';
  state.customer = '';
  state.tableNo = '';
  state.selectedCustomerId = '';
  state.mobileCartView = false;
  if (!keepBillRef) state.activeBillId = '';
  state.note = '';
  clearQueueNo();
  saveLocalState();
  render();
  toast('Keranjang dikosongkan');
}

function calcTotals() {
  const st = getEffectiveStoreSettings();
  const subtotal = state.cart.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);

  let menuDisc = 0;
  const catSubtotals = {};
  const catAfterMenu = {};

  for (const it of state.cart) {
    const lineSub = (Number(it.price) || 0) * (Number(it.qty) || 0);
    const md = state.menuDiscounts?.[it.id];
    const mCut = md ? computeDiscountAmount(lineSub, md.type, md.value) : 0;
    menuDisc += mCut;
    const afterM = Math.max(0, lineSub - mCut);
    const mObj = state.menu.find((m) => m.id === it.id);
    const catName = it.cat || mObj?.cat || 'Umum';
    catSubtotals[catName] = (catSubtotals[catName] || 0) + lineSub;
    catAfterMenu[catName] = (catAfterMenu[catName] || 0) + afterM;
  }

  let catDisc = 0;
  for (const [, remAmt] of Object.entries(catAfterMenu)) {
    const cd = state.categoryDiscounts?.[Object.keys(catAfterMenu).find((k) => catAfterMenu[k] === remAmt)];
    if (cd) {
      catDisc += computeDiscountAmount(remAmt, cd.type, cd.value);
    }
  }
  // Hitung diskon per kategori secara akurat per key agar dua kategori dengan nominal sama tidak tertukar
  catDisc = 0;
  for (const [catName, remAmt] of Object.entries(catAfterMenu)) {
    const cd = state.categoryDiscounts?.[catName];
    if (cd) {
      catDisc += computeDiscountAmount(remAmt, cd.type, cd.value);
    }
  }

  const afterItemCatDisc = Math.max(0, subtotal - menuDisc - catDisc);

  const custObj = getSelectedCustomerObj();
  const custDisc = custObj ? computeDiscountAmount(afterItemCatDisc, custObj.discountType, custObj.discountValue) : 0;

  const gd = state.globalDiscount || DEFAULT_GLOBAL_DISCOUNT;
  const globalDisc = computeDiscountAmount(Math.max(0, afterItemCatDisc - custDisc), gd.type, gd.value);
  const manualDisc = Math.min(Math.max(0, afterItemCatDisc - custDisc - globalDisc), Math.max(0, Number(state.discount) || 0));

  const disc = menuDisc + catDisc + custDisc + globalDisc + manualDisc;
  const afterDisc = Math.max(0, subtotal - disc);
  const taxPct = Math.max(0, Number(st.taxPct) || 0);
  const servicePct = Math.max(0, Number(st.servicePct) || 0);
  const service = Math.round((afterDisc * servicePct) / 100);
  const tax = Math.round(((afterDisc + service) * taxPct) / 100);
  const total = afterDisc + service + tax;

  return {
    subtotal,
    menuDisc,
    catDisc,
    custDisc,
    globalDisc,
    manualDisc,
    custName: custObj?.name || '',
    globalLabel: gd.label || 'Diskon Keseluruhan',
    disc,
    service,
    tax,
    total
  };
}

function cartTotal() {
  return calcTotals().total;
}

function formatBillLabel(custName, tableNo, queueNo) {
  const c = (custName || '').trim();
  const t = (tableNo || '').trim();
  let base;
  if (t && c) base = `Meja ${t} • ${c}`;
  else if (t) base = `Meja ${t}`;
  else if (c) base = c;
  else base = '';
  if (queueNo) return base ? `${base} • ${queueNo}` : `Antrean ${queueNo}`;
  return base || 'Tanpa Nama / Meja';
}

async function saveOpenBill() {
  if (!state.cart.length) {
    toast('Keranjang masih kosong untuk disimpan sebagai bill');
    return;
  }
  const custName = (state.customer || '').trim();
  const tableNo = (state.tableNo || '').trim();
  const isTakeAway = (state.orderType || 'Dine In') === 'Take Away';
  if (!custName && !tableNo && !isTakeAway) {
    toast('Isi Nomor Meja atau Nama Pelanggan sebelum Simpan Bill');
    document.getElementById('kasirTableNo')?.focus();
    return;
  }

  ensureQueueNo();
  const totals = calcTotals();
  if (!Array.isArray(state.savedBills)) state.savedBills = [];
  const nowIso = new Date().toISOString();
  let billId = '';
  let label = '';

  const idx = state.activeBillId ? state.savedBills.findIndex((b) => b.id === state.activeBillId) : -1;
  if (idx !== -1) {
    const prev = state.savedBills[idx];
    // sentQty tidak boleh melebihi jumlah item yang sekarang
    const items = state.cart.map((x) => ({ ...x, sentQty: Math.min(Number(x.sentQty) || 0, Number(x.qty) || 0) }));
    state.savedBills[idx] = {
      ...prev,
      updatedAt: nowIso,
      orderType: state.orderType || 'Dine In',
      customer: custName,
      tableNo,
      selectedCustomerId: state.selectedCustomerId || '',
      note: (state.note || '').trim(),
      items,
      manualDiscount: Number(state.discount) || 0,
      queueNo: state.queueNo || '',
      queueSeq: state.queueSeq || 0,
      queueDate: state.queueDate || '',
      total: totals.total
    };
    billId = prev.id;
    label = formatBillLabel(custName, tableNo, state.queueNo);
  } else {
    const newBill = {
      id: 'BILL-' + Date.now().toString().slice(-6),
      time: nowIso,
      orderType: state.orderType || 'Dine In',
      customer: custName,
      tableNo,
      selectedCustomerId: state.selectedCustomerId || '',
      note: (state.note || '').trim(),
      items: state.cart.map((x) => ({ ...x })),
      manualDiscount: Number(state.discount) || 0,
      queueNo: state.queueNo || '',
      queueSeq: state.queueSeq || 0,
      queueDate: state.queueDate || '',
      kitchenRound: 0,
      total: totals.total
    };
    state.savedBills.unshift(newBill);
    billId = newBill.id;
    label = formatBillLabel(custName, tableNo, state.queueNo);
  }

  clearCart(false);
  saveLocalState();
  await syncToFirestore();
  render();
  toast(`Bill disimpan (${label})`);

  if (state.settings && state.settings.autoKitchen) {
    await sendBillToKitchen(billId, { quiet: true });
  }
}

function loadSavedBill(billId) {
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b) return;
  state.cart = Array.isArray(b.items) ? cloneJson(b.items) : [];
  state.customer = b.customer || '';
  state.tableNo = b.tableNo || '';
  state.selectedCustomerId = b.selectedCustomerId || '';
  state.orderType = b.orderType || 'Dine In';
  state.note = b.note || '';
  state.discount = Number(b.manualDiscount) || 0;
  state.queueNo = b.queueNo || '';
  state.queueSeq = Number(b.queueSeq) || 0;
  state.queueDate = b.queueDate || '';
  state.activeBillId = b.id;
  state.tab = 'kasir';
  saveLocalState();
  render();
  toast(`Bill dimuat: ${formatBillLabel(b.customer, b.tableNo, b.queueNo)}`);
}

async function deleteSavedBill(billId) {
  const b = (state.savedBills || []).find((x) => x.id === billId);
  if (!b) return;
  const sent = (b.items || []).some((it) => Number(it.sentQty) > 0);
  const ok = await askConfirm({
    title: 'Hapus bill ini?',
    message: `${formatBillLabel(b.customer, b.tableNo, b.queueNo)} • ${rp(b.total)}` +
      (sent ? '\nPesanan ini SUDAH dikirim ke dapur/bar. Pastikan dapur diberi tahu.' : ''),
    needPin: sent,
    danger: true,
    confirmText: 'Hapus Bill'
  });
  if (!ok) return;
  state.savedBills = (state.savedBills || []).filter((x) => x.id !== billId);
  if (state.activeBillId === billId) state.activeBillId = '';
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Bill tersimpan dihapus');
}

async function processPayment() {
  if (!ordersReady) return toast('Riwayat masih dimuat, coba sebentar lagi');
  for (const line of state.cart) {
    const item = state.menu.find((x) => x.id === line.id);
    if (!item || item.active === false) {
      toast(`Menu "${line.name}" tidak tersedia`);
      return;
    }
    const availStock = getAvailableMenuStock(item);
    if (availStock <= 0) {
      toast(`Stok "${item.name}" habis (0), transaksi dibatalkan`);
      return;
    }
    const totalNeeded = getCartQtyForMenu(line.id);
    if (totalNeeded > availStock) {
      toast(`Jumlah "${item.name}" (${totalNeeded}) melebihi stok tersisa (${availStock})`);
      return;
    }
  }

  const totals = calcTotals();
  const { subtotal, disc, service, tax, total } = totals;
  if (!state.cart.length || total <= 0) {
    toast('Keranjang masih kosong');
    return;
  }
  const cash = state.payMethod === 'Tunai' ? Number(state.cashReceived || total) : total;
  if (state.payMethod === 'Tunai' && cash < total) {
    toast('Uang bayar kurang dari total');
    return;
  }

  const short = findIngredientShortage(state.cart);
  if (short) {
    toast(`Bahan "${short.name}" tidak cukup, transaksi dibatalkan`);
    return;
  }

  ensureQueueNo();
  const custLabel = (state.customer || '').trim() || 'Pelanggan';
  const tblLabel = (state.tableNo || '').trim();
  const displayCust = tblLabel ? `${custLabel} (Meja ${tblLabel})` : custLabel;

  const order = {
    id: 'INV-' + Date.now().toString(36).toUpperCase(),
    time: new Date().toISOString(),
    orderType: state.orderType || 'Dine In',
    customer: displayCust,
    queueNo: state.queueNo || '',
    queueSeq: state.queueSeq || 0,
    queueDate: state.queueDate || '',
    kitchenRound: Number(((state.savedBills || []).find((b) => b.id === state.activeBillId) || {}).kitchenRound) || 0,
    customerNameOnly: custLabel,
    tableNo: tblLabel,
    note: (state.note || '').trim(),
    method: state.payMethod,
    items: state.cart.map((x) => ({ ...x })),
    subtotal,
    discount: disc,
    discountBreakdown: {
      menuDisc: totals.menuDisc,
      catDisc: totals.catDisc,
      custDisc: totals.custDisc,
      globalDisc: totals.globalDisc,
      manualDisc: totals.manualDisc,
      custName: totals.custName,
      globalLabel: totals.globalLabel
    },
    service,
    tax,
    total,
    cash,
    change: Math.max(0, cash - total)
  };

  state.orders.unshift(order);
  deductIngredientsForOrder(order.items);
  for (const line of state.cart) {
    const m = state.menu.find((x) => x.id === line.id);
    if (m && typeof m.stock === 'number') {
      m.stock = Math.max(0, m.stock - line.qty);
    }
  }

  if (state.activeBillId) {
    state.savedBills = (state.savedBills || []).filter((b) => b.id !== state.activeBillId);
    state.activeBillId = '';
  }

  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.orderType = 'Dine In';
  state.customer = '';
  state.tableNo = '';
  state.selectedCustomerId = '';
  state.note = '';
  clearQueueNo();
  saveLocalState();
  syncToFirestore().catch(() => {}); // di latar belakang, struk tidak menunggu internet
  render();
  showReceipt(order.id);
  toast('Pembayaran berhasil disimpan');
  const st3 = state.settings || DEFAULT_SETTINGS;
  if (st3.autoKitchen || st3.autoReceipt) {
    printAllForOrder(order.id, { kitchen: Boolean(st3.autoKitchen), struk: Boolean(st3.autoReceipt) }).catch(() => {});
  }
}

function restoreStockForRefund(ord) {
  if (!ord || !Array.isArray(ord.items)) return;
  for (const line of ord.items) {
    const soldQty = Number(line.qty) || 0;
    const m = state.menu.find((x) => x.id === line.id);
    if (m && typeof m.stock === 'number') {
      m.stock = m.stock + soldQty;
    }
    const recipe = line.usedRecipe || getEffectiveRecipeForLine(line.id, line.variantId || '');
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
  const okRefund = await askConfirm({
    title: 'Refund transaksi?',
    message: `${ord.id} • ${rp(ord.total)} (${ord.method})\nStok dikembalikan dan transaksi ditandai batal. Tidak bisa dibatalkan.`,
    needPin: true,
    danger: true,
    confirmText: 'Proses Refund'
  });
  if (!okRefund) return;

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
  const st = getEffectiveStoreSettings();
  const dt = new Date(ord.time).toLocaleString('id-ID');
  const rows = ord.items.map((it) => `
    <div class="ln" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:6px 0;border-bottom:1px dashed var(--ln)">
      <div style="text-align:left;flex:1;min-width:0">
        <strong style="font-size:14px">${esc(it.name)}</strong>
        <div class="mut" style="font-size:12.5px">${it.qty} x ${rp(it.price)}</div>
      </div>
      <strong style="font-size:14px;text-align:right;white-space:nowrap">${rp(it.qty * it.price)}</strong>
    </div>
  `).join('');

  const socials = [
    st.tiktok ? `TikTok: ${esc(st.tiktok)}` : '',
    st.instagram ? `IG: ${esc(st.instagram)}` : ''
  ].filter(Boolean).join(' • ');

  const dbk = ord.discountBreakdown || {};

  openModal(`
    <div style="text-align:center;margin-bottom:10px">
      ${st.logo ? `<img src="${esc(st.logo)}" alt="Logo" style="max-height:56px;max-width:140px;object-fit:contain;margin:0 auto 6px;display:block;border-radius:6px">` : ''}
      <h2 style="margin:0">${esc(st.name || "D'PAWIRO")}</h2>
      ${st.address ? `<div class="mut">${esc(st.address)}</div>` : ''}
      ${st.phone ? `<div class="mut">${esc(st.phone)}</div>` : ''}
      ${socials ? `<div class="mut">${socials}</div>` : ''}
      ${(ord.queueNo) ? `<div style="font-size:26px;font-weight:900;letter-spacing:1px;margin:6px 0">ANTREAN ${esc(ord.queueNo)}</div>` : ''}
      <div class="mut" style="margin-top:4px">${esc(ord.id)} • ${esc(dt)}</div>
      <div class="mut"><b>${esc(ord.orderType || 'Dine In')}</b>${ord.tableNo ? ` • <b>Meja ${esc(ord.tableNo)}</b>` : ''} • Pelanggan: ${esc(ord.customer)} • ${esc(ord.method)}</div>
      ${ord.note ? `<div class="mut">Catatan: ${esc(ord.note)}</div>` : ''}
    </div>
    <div>${rows}</div>
    ${(ord.discount || ord.service || ord.tax) ? `
      <div style="margin-top:8px;padding-top:6px;border-top:1px dashed var(--ln)">
        <div class="row sp mut"><span>Subtotal</span><span>${rp(ord.subtotal || ord.total)}</span></div>
        ${dbk.menuDisc ? `<div class="row sp mut"><span>Diskon Per Menu</span><span>-${rp(dbk.menuDisc)}</span></div>` : ''}
        ${dbk.catDisc ? `<div class="row sp mut"><span>Diskon Per Kategori</span><span>-${rp(dbk.catDisc)}</span></div>` : ''}
        ${dbk.custDisc ? `<div class="row sp mut"><span>Diskon Pelanggan (${esc(dbk.custName || '')})</span><span>-${rp(dbk.custDisc)}</span></div>` : ''}
        ${dbk.globalDisc ? `<div class="row sp mut"><span>${esc(dbk.globalLabel || 'Diskon Keseluruhan')}</span><span>-${rp(dbk.globalDisc)}</span></div>` : ''}
        ${dbk.manualDisc ? `<div class="row sp mut"><span>Diskon Tambahan</span><span>-${rp(dbk.manualDisc)}</span></div>` : ''}
        ${(!dbk.menuDisc && !dbk.catDisc && !dbk.custDisc && !dbk.globalDisc && !dbk.manualDisc && ord.discount) ? `<div class="row sp mut"><span>Diskon</span><span>-${rp(ord.discount)}</span></div>` : ''}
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
    ${st.footer ? `<div class="mut" style="text-align:center;margin-top:10px">${esc(st.footer)}</div>` : ''}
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
    <div class="print-actions np">
      <button type="button" class="btn pbtn main" onclick="printAllForOrder('${esc(ord.id)}')">🖨 Cetak Semua (Struk + Dapur + Bar)</button>
      <div class="mut" style="grid-column:1 / -1;text-align:center;font-size:12.5px;margin-top:-2px">${countUnsent(ord.items) ? `⚠ ${countUnsent(ord.items)} item belum terkirim ke dapur/bar, ikut tercetak.` : 'Semua item sudah terkirim ke dapur/bar; tiket dapur/bar tidak dicetak lagi.'}</div>
      <button type="button" class="btn g pbtn main" onclick="printStationTicket('${esc(ord.id)}', 'tagihan')">Cetak Tagihan / Struk saja</button>
      <button type="button" class="btn g pbtn" onclick="printStationTicket('${esc(ord.id)}', 'pesanan')">Cetak Pesanan</button>
      <button type="button" class="btn g pbtn" onclick="printStationTicket('${esc(ord.id)}', 'dapur')">Printer Dapur</button>
      <button type="button" class="btn g pbtn" onclick="printStationTicket('${esc(ord.id)}', 'bar')">Meja Bar</button>
      ${ord.status !== 'refunded' ? `<button type="button" class="btn d pbtn" style="grid-column:span 2" onclick="openRefundModal('${esc(ord.id)}')">Batal / Refund</button>` : ''}
      <button type="button" class="btn g pbtn" style="${ord.status !== 'refunded' ? '' : 'grid-column:1 / -1'}" onclick="cm()">Tutup</button>
    </div>
  `);
}

function previewNewMenuCogs() {
  const baseCost = Math.max(0, Number(document.getElementById('mnBaseCost')?.value || 0));
  const overcost = Math.max(0, Number(document.getElementById('mnOvercost')?.value || 0));
  const price = Math.max(0, Number(document.getElementById('mnPrice')?.value || 0));
  const totalHpp = calcTotalMenuHpp(baseCost, overcost);
  const el = document.getElementById('mnCogsPreview');
  if (!el) return;
  const margin = price - totalHpp;
  el.innerHTML = `Total HPP / COGS: <strong>${rp(totalHpp)}</strong> (Bahan ${rp(baseCost)} + Overcost ${rp(overcost)})${price > 0 ? ` • Estimasi Margin: <strong class="${margin >= 0 ? 'ok' : 'bad'}">${rp(margin)}</strong>` : ''}`;
}

function suggestVariantPresetForCat(cat) {
  return classifyMenuKind(cat, '') === 'minuman' ? 'suhu_manis' : 'pedas_masak';
}

function autoPickVariantPresetByCat() {
  const cat = document.getElementById('mnCat')?.value || '';
  const sel = document.getElementById('mnVariantPreset');
  if (!sel) return;
  sel.value = suggestVariantPresetForCat(cat);
  toggleAddMenuVariantOptions();
}

function toggleAddMenuVariantOptions() {
  const key = document.getElementById('mnVariantPreset')?.value || 'none';
  const box = document.getElementById('mnColdDeltaBox');
  if (!box) return;
  box.style.display = (key === 'suhu' || key === 'suhu_manis') ? 'grid' : 'none';
}

function addMenuItem(e) {
  e.preventDefault();
  const name = (document.getElementById('mnName')?.value || '').trim();
  const cat = (document.getElementById('mnCat')?.value || 'Umum').trim();
  const price = Number(document.getElementById('mnPrice')?.value || 0);
  const baseCost = Math.max(0, Number(document.getElementById('mnBaseCost')?.value || 0));
  const overcost = Math.max(0, Number(document.getElementById('mnOvercost')?.value || 0));
  const totalCost = calcTotalMenuHpp(baseCost, overcost);
  const stock = Number(document.getElementById('mnStock')?.value || 0);
  const presetKey = document.getElementById('mnVariantPreset')?.value || 'none';
  const coldPriceDelta = Number(document.getElementById('mnColdPriceDelta')?.value || 0);
  const coldCostDelta = Number(document.getElementById('mnColdCostDelta')?.value || 0);
  const variants = buildVariantsFromPreset(presetKey, coldPriceDelta, coldCostDelta);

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
    baseCost,
    overcost,
    cost: totalCost,
    stock: Math.max(0, stock),
    active: true,
    variants
  });
  saveLocalState();
  syncToFirestore();
  render();
  toast('Menu & HPP (termasuk overcost) ditambahkan');
}

function previewEditMenuCogs() {
  const baseCost = Math.max(0, Number(document.getElementById('edBaseCost')?.value || 0));
  const overcost = Math.max(0, Number(document.getElementById('edOvercost')?.value || 0));
  const price = Math.max(0, Number(document.getElementById('edPrice')?.value || 0));
  const totalHpp = calcTotalMenuHpp(baseCost, overcost);
  const el = document.getElementById('edCogsPreview');
  if (!el) return;
  const margin = price - totalHpp;
  el.innerHTML = `Total HPP / COGS: <strong>${rp(totalHpp)}</strong> (Bahan ${rp(baseCost)} + Overcost ${rp(overcost)}) • Margin: <strong class="${margin >= 0 ? 'ok' : 'bad'}">${rp(margin)}</strong>`;
}

function applyPresetToEditMenu(menuId) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const presetKey = document.getElementById('edVariantPreset')?.value || 'none';
  if (presetKey === 'none') {
    m.variants = [];
    saveLocalState();
    syncToFirestore();
    editMenuModal(menuId);
    toast('Varian dikosongkan (Tanpa Varian)');
    return;
  }
  const coldPriceDelta = Number(document.getElementById('edColdPriceDelta')?.value || 2000);
  const coldCostDelta = Number(document.getElementById('edColdCostDelta')?.value || 500);
  m.variants = buildVariantsFromPreset(presetKey, coldPriceDelta, coldCostDelta);
  saveLocalState();
  syncToFirestore();
  editMenuModal(menuId);
  toast('Preset varian diterapkan');
}

function editMenuModal(id) {
  const m = state.menu.find((x) => x.id === id);
  if (!m) return;
  const catOptions = getAllCategories().map((c) =>
    `<option value="${esc(c)}" ${m.cat === c ? 'selected' : ''}>${esc(c)}</option>`
  ).join('');
  const overcostVal = Math.max(0, Number(m.overcost) || 0);
  const baseCostVal = m.baseCost !== undefined
    ? Math.max(0, Number(m.baseCost) || 0)
    : Math.max(0, (Number(m.cost) || 0) - overcostVal);
  const totalHppVal = calcTotalMenuHpp(baseCostVal, overcostVal);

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
    : '<div class="mut" style="margin-bottom:8px">Tanpa varian (langsung masuk keranjang saat diklik).</div>';

  const suggestedPreset = suggestVariantPresetForCat(m.cat);
  const presetOpts = Object.entries(VARIANT_PRESETS).map(([k, v]) =>
    `<option value="${k}" ${k === suggestedPreset ? 'selected' : ''}>${esc(v.label)}</option>`
  ).join('');

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Edit Menu, Overcost & Varian</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <form onsubmit="saveMenuEdit(event, '${esc(m.id)}')">
      <label style="margin-top:0">Nama menu</label>
      <input id="edName" type="text" required value="${esc(m.name)}">
      <label>Kategori</label>
      <select id="edCat">${catOptions}</select>
      <label>Harga jual dasar (Rp)</label>
      <input id="edPrice" type="number" min="500" step="500" required value="${Number(m.price) || 0}" oninput="previewEditMenuCogs()">
      <div class="two" style="gap:8px">
        <div>
          <label>Modal bahan / HPP dasar (Rp)</label>
          <input id="edBaseCost" type="number" min="0" step="100" value="${Math.round(baseCostVal)}" oninput="previewEditMenuCogs()">
        </div>
        <div>
          <label>Overcost / biaya tambahan COGS (Rp)</label>
          <input id="edOvercost" type="number" min="0" step="100" value="${Math.round(overcostVal)}" placeholder="Kemasan, gas, listrik, dll" oninput="previewEditMenuCogs()">
        </div>
      </div>
      <div id="edCogsPreview" class="card" style="padding:8px 10px;margin-top:8px;background:rgba(127,127,127,0.08)">
        Total HPP / COGS: <strong>${rp(totalHppVal)}</strong> (Bahan ${rp(baseCostVal)} + Overcost ${rp(overcostVal)})
      </div>
      <label>Stok saat ini</label>
      <input id="edStock" type="number" min="0" step="1" value="${Number(m.stock) || 0}">
      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="edActive" type="checkbox" style="width:auto;margin:0" ${m.active !== false ? 'checked' : ''}>
        <span>Tampilkan di kasir (tersedia)</span>
      </label>

      <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--ln)">
        <strong>Varian Menu</strong>
        <div style="margin-top:6px">${varListHtml}</div>
        <label style="margin-top:6px">Pilih Paket Varian Cepat</label>
        <select id="edVariantPreset">${presetOpts}</select>
        <div class="two" style="gap:6px;margin-top:4px">
          <div>
            <label style="margin-top:2px">Selisih harga Dingin (Rp)</label>
            <input id="edColdPriceDelta" type="number" step="500" value="2000">
          </div>
          <div>
            <label style="margin-top:2px">Selisih HPP Dingin (Rp)</label>
            <input id="edColdCostDelta" type="number" step="100" value="500">
          </div>
        </div>
        <button type="button" class="btn g s" style="margin-top:6px" onclick="applyPresetToEditMenu('${esc(m.id)}')">Terapkan Paket Varian</button>
      </div>

      <div class="row" style="margin-top:14px;justify-content:flex-end">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan Perubahan</button>
      </div>
    </form>
  `);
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
  const baseCost = Math.max(0, Number(document.getElementById('edBaseCost')?.value || 0));
  const overcost = Math.max(0, Number(document.getElementById('edOvercost')?.value || 0));
  const totalCost = calcTotalMenuHpp(baseCost, overcost);
  const stock = Number(document.getElementById('edStock')?.value || 0);
  const active = Boolean(document.getElementById('edActive')?.checked);
  if (!name || price <= 0) {
    toast('Nama dan harga wajib valid');
    return;
  }
  m.name = name;
  m.cat = cat;
  m.price = price;
  m.baseCost = baseCost;
  m.overcost = overcost;
  m.cost = totalCost;
  m.stock = Math.max(0, stock);
  m.active = active;
  m.variants = getMenuVariants(m);
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast('Menu & HPP (termasuk overcost) diperbarui');
}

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
      category: 'Belanja Bahan Baku',
      method: 'Tunai',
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

function adjustMenuStockModal(menuId, defaultReason = 'Stok Rusak / Basi') {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const curStock = Math.max(0, Number(m.stock) || 0);
  const unitCost = getEffectiveMenuCost(m);
  const reasons = [
    'Stok Rusak / Basi',
    'Tumpah / Jatuh',
    'Selisih Opname (Kurang)',
    'Selisih Opname (Lebih)',
    'Koreksi Input'
  ];

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Penyesuaian Stok Menu Jadi</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <strong>${esc(m.name)}</strong> (${esc(m.cat || 'Umum')})
      <div class="mut" style="margin-top:4px">Stok saat ini: <b>${curStock}</b> • HPP/unit: <b>${rp(unitCost)}</b></div>
    </div>
    <form onsubmit="submitMenuStockAdjustment(event, '${esc(m.id)}')">
      <label style="margin-top:0">Jenis penyesuaian</label>
      <select id="adjMenuMode" onchange="previewMenuStockAdjustment('${esc(m.id)}')">
        <option value="reduce">Kurangi Stok (Rusak / Basi / Jatuh / Opname Kurang)</option>
        <option value="add">Tambah Stok (Opname Lebih / Koreksi)</option>
        <option value="set">Set Stok Fisik Baru (Opname Langsung)</option>
      </select>

      <label>Jumlah (unit/porsi)</label>
      <input id="adjMenuQty" type="number" min="0" step="1" required value="1" oninput="previewMenuStockAdjustment('${esc(m.id)}')">

      <label>Alasan penyesuaian</label>
      <select id="adjMenuReasonSelect" onchange="syncAdjMenuReasonInput()">
        ${reasons.map((r) => `<option value="${esc(r)}" ${r === defaultReason ? 'selected' : ''}>${esc(r)}</option>`).join('')}
      </select>
      <input id="adjMenuReason" type="text" style="margin-top:6px" value="${esc(defaultReason)}" placeholder="Catatan alasan penyesuaian stok">

      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="adjMenuRecordLossExp" type="checkbox" style="width:auto;margin:0" onchange="previewMenuStockAdjustment('${esc(m.id)}')">
        <span>Catat nilai HPP stok rusak/hilang ke Kas Keluar (Operasional Lainnya)</span>
      </label>

      <div id="adjMenuPreview" class="card" style="padding:10px;margin-top:10px;background:rgba(127,127,127,0.08)"></div>

      <div class="row" style="margin-top:14px;justify-content:flex-end;gap:6px">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan Penyesuaian</button>
      </div>
    </form>
  `);
  previewMenuStockAdjustment(menuId);
}

function syncAdjMenuReasonInput() {
  const sel = document.getElementById('adjMenuReasonSelect');
  const inp = document.getElementById('adjMenuReason');
  if (sel && inp) inp.value = sel.value;
}

function calcMenuAdjustmentResult(curStock, unitCost, mode, qtyInput) {
  const q = Math.max(0, Math.round(Number(qtyInput) || 0));
  let nextStock = curStock;
  if (mode === 'reduce') {
    nextStock = Math.max(0, curStock - q);
  } else if (mode === 'add') {
    nextStock = curStock + q;
  } else {
    nextStock = q;
  }
  const delta = nextStock - curStock;
  const lostQty = delta < 0 ? Math.abs(delta) : 0;
  const lostValue = Math.round(lostQty * (Number(unitCost) || 0));
  return { nextStock, delta, lostQty, lostValue };
}

function previewMenuStockAdjustment(menuId) {
  const m = state.menu.find((x) => x.id === menuId);
  const box = document.getElementById('adjMenuPreview');
  if (!m || !box) return;
  const curStock = Math.max(0, Number(m.stock) || 0);
  const unitCost = getEffectiveMenuCost(m);
  const mode = document.getElementById('adjMenuMode')?.value || 'reduce';
  const qtyInput = Number(document.getElementById('adjMenuQty')?.value || 0);
  const { nextStock, delta, lostQty, lostValue } = calcMenuAdjustmentResult(curStock, unitCost, mode, qtyInput);
  const deltaTxt = delta > 0 ? `+${delta}` : `${delta}`;

  box.innerHTML = `
    <div class="row sp"><span>Stok baru</span><strong>${curStock} → ${nextStock} (<span class="${delta < 0 ? 'bad' : 'ok'}">${deltaTxt}</span>)</strong></div>
    ${lostQty > 0 ? `<div class="row sp mut" style="margin-top:4px"><span>Estimasi HPP stok berkurang/rusak</span><strong class="bad">${rp(lostValue)}</strong></div>` : ''}
  `;
}

async function submitMenuStockAdjustment(e, menuId) {
  e.preventDefault();
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const curStock = Math.max(0, Number(m.stock) || 0);
  const unitCost = getEffectiveMenuCost(m);
  const mode = document.getElementById('adjMenuMode')?.value || 'reduce';
  const qtyInput = Number(document.getElementById('adjMenuQty')?.value || 0);
  const reason = (document.getElementById('adjMenuReason')?.value || 'Penyesuaian Stok').trim() || 'Penyesuaian Stok';
  const recLossExp = Boolean(document.getElementById('adjMenuRecordLossExp')?.checked);

  if (Number.isNaN(qtyInput) || qtyInput < 0) {
    toast('Jumlah penyesuaian tidak valid');
    return;
  }

  const { nextStock, delta, lostQty, lostValue } = calcMenuAdjustmentResult(curStock, unitCost, mode, qtyInput);
  if (delta === 0) {
    toast('Tidak ada perubahan jumlah stok');
    return;
  }

  m.stock = nextStock;
  state.stockLogs.unshift({
    id: 'ADJ-M-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    menuId: m.id,
    menuName: m.name,
    oldStock: curStock,
    addQty: delta,
    newStock: nextStock,
    oldCost: unitCost,
    buyCost: unitCost,
    avgCost: unitCost,
    mode: `Penyesuaian (${reason})`,
    lostValue
  });

  if (recLossExp && lostQty > 0 && lostValue > 0) {
    state.expenses.unshift({
      id: 'EXP-' + Date.now().toString().slice(-6),
      time: new Date().toISOString(),
      category: 'Operasional Lainnya',
      method: 'Tunai',
      title: `Menu rusak/susut: ${m.name} (${lostQty}x - ${reason})`,
      amount: lostValue
    });
  }

  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Stok menu ${m.name} disesuaikan menjadi ${nextStock}`);
}

async function deleteMenuItem(id) {
  const mi = state.menu.find((x) => x.id === id);
  const okDel = await askConfirm({
    title: 'Hapus menu?',
    message: `"${mi ? mi.name : id}" akan dihapus dari daftar menu. Riwayat penjualan lama tidak ikut terhapus.`,
    needPin: true, danger: true, confirmText: 'Hapus Menu'
  });
  if (!okDel) return;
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
  const usedBy = (state.menu || []).filter((m) => m.cat === cat).length;
  const okDel = await askConfirm({
    title: 'Hapus kategori?',
    message: `Kategori "${cat}" akan dihapus.${usedBy ? `\n${usedBy} menu masih memakai kategori ini.` : ''}`,
    needPin: true, danger: true, confirmText: 'Hapus Kategori'
  });
  if (!okDel) return;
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
    const rawUrl = String(reader.result || '');
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 360;
        let w = img.width || maxSide;
        let h = img.height || maxSide;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, w);
        canvas.height = Math.max(1, h);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png', 0.9);
        const inp = document.getElementById('stLogo');
        if (inp) inp.value = dataUrl;
        state.store = {
          ...DEFAULT_STORE,
          ...(state.store || {}),
          logo: dataUrl,
          _updatedAt: new Date().toISOString()
        };
        writeLogoBackupV273(dataUrl);
        writeStoreBackupV275(state.store);
        applyActiveOutletToStore();
        saveLocalState();
        if (typeof syncToFirestore === 'function') syncToFirestore(true);
        render();
        toast('Logo struk dimuat & disimpan');
      } catch (_) {
        state.store.logo = rawUrl;
        state.store._updatedAt = new Date().toISOString();
        writeLogoBackupV273(rawUrl);
        writeStoreBackupV275(state.store);
        applyActiveOutletToStore();
        saveLocalState();
        render();
        toast('Logo struk dimuat');
      }
    };
    img.src = rawUrl;
  };
  reader.readAsDataURL(file);
}

async function saveStoreSettings(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  const logoInputEl = document.getElementById('stLogo');
  const rawLogoInput = logoInputEl ? logoInputEl.value.trim() : (state.store?.logo || '');
  const nextLogo = rawLogoInput || '';
  writeLogoBackupV273(nextLogo);
  state.store = {
    ...DEFAULT_STORE,
    ...(state.store || {}),
    name: (document.getElementById('stName')?.value ?? state.store?.name ?? "D'PAWIRO").trim() || "D'PAWIRO",
    logo: nextLogo,
    address: (document.getElementById('stAddr')?.value ?? '').trim(),
    phone: (document.getElementById('stPhone')?.value ?? '').trim(),
    tiktok: (document.getElementById('stTiktok')?.value ?? '').trim(),
    instagram: (document.getElementById('stInstagram')?.value ?? '').trim(),
    footer: (document.getElementById('stFooter')?.value ?? '').trim(),
    taxPct: Math.max(0, Number(document.getElementById('stTax')?.value ?? state.store?.taxPct ?? 0)),
    servicePct: Math.max(0, Number(document.getElementById('stService')?.value ?? state.store?.servicePct ?? 0)),
    _updatedAt: new Date().toISOString()
  };
  writeStoreBackupV275(state.store);
  applyActiveOutletToStore();
  saveLocalState();
  await syncToFirestore(false);
  render();
  toast('Pengaturan struk & toko disimpan');
}

async function addExpense(e) {
  e.preventDefault();
  const category = (document.getElementById('exCat')?.value || 'Operasional Lainnya').trim();
  const title = (document.getElementById('exTitle')?.value || '').trim();
  const payFrom = (document.getElementById('exMethod')?.value || 'Tunai').trim();
  const amount = Number(document.getElementById('exAmount')?.value || 0);
  if (!title || amount <= 0) {
    toast('Keterangan dan nominal kas keluar wajib diisi');
    return;
  }
  state.expenses.unshift({
    id: 'EXP-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    category,
    title,
    method: payFrom,
    amount
  });
  saveLocalState();
  await syncToFirestore();
  render();
  toast(`Kas keluar (${category}) dicatat`);
}

async function deleteExpense(id) {
  const ex = (state.expenses || []).find((x) => x.id === id);
  const okDel = await askConfirm({
    title: 'Hapus catatan pengeluaran?',
    message: ex ? `${ex.name || ex.title || ex.note || id} • ${rp(ex.amount)}` : 'Catatan ini akan dihapus.',
    needPin: true, danger: true, confirmText: 'Hapus'
  });
  if (!okDel) return;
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
    variantExtraRecipes: state.variantExtraRecipes || {},
    printers: state.printers,
    customers: state.customers,
    menuDiscounts: state.menuDiscounts,
    categoryDiscounts: state.categoryDiscounts,
    globalDiscount: state.globalDiscount,
    savedBills: state.savedBills
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `backup-dpawiro-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('File backup JSON diunduh');
}

async function importBackupJSON(e) {
  const inputEl = e.target;
  const file = inputEl.files?.[0];
  if (!file) return;
  const okRestore = await askConfirm({
    title: 'Restore backup?',
    message: 'Data di aplikasi akan ditimpa isi file backup. Data saat ini diunduh dulu sebagai cadangan.',
    needPin: true, danger: true, confirmText: 'Restore'
  });
  inputEl.value = '';
  if (!okRestore) return;
  try { exportBackupJSON(); } catch (_) {}
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(String(reader.result || '{}'));
      clearOrderStore();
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
        if (Array.isArray(data.ingredients)) state.ingredients = data.ingredients;
        if (data.recipes && typeof data.recipes === 'object') state.recipes = data.recipes;
        if (data.variantExtraRecipes && typeof data.variantExtraRecipes === 'object') state.variantExtraRecipes = data.variantExtraRecipes;
        if (data.variantRecipes && typeof data.variantRecipes === 'object') state.variantRecipes = data.variantRecipes;
        if (data.variantCostOverrides && typeof data.variantCostOverrides === 'object') state.variantCostOverrides = data.variantCostOverrides;
        if (Array.isArray(data.printers)) state.printers = data.printers;
        if (Array.isArray(data.customers)) state.customers = data.customers;
        if (data.menuDiscounts) state.menuDiscounts = data.menuDiscounts;
        if (data.categoryDiscounts) state.categoryDiscounts = data.categoryDiscounts;
        if (data.globalDiscount) state.globalDiscount = data.globalDiscount;
        if (Array.isArray(data.savedBills)) state.savedBills = data.savedBills;
        snapshotCurrentOutletData();
      }
      if (state.store?.logo) writeLogoBackupV273(state.store.logo);
      writeStoreBackupV275(state.store);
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
  const lines = [['ID', 'Waktu', 'Tipe Pesanan', 'Meja', 'Pelanggan', 'Metode', 'Subtotal', 'Diskon', 'Service', 'Pajak', 'Total']];
  for (const o of state.orders) {
    lines.push([
      o.id,
      new Date(o.time).toLocaleString('id-ID'),
      o.orderType || 'Dine In',
      o.tableNo || '-',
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

function exportReportPDF(forcedType, forcedPeriod) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    toast('Library PDF belum termuat');
    return;
  }
  const st = getEffectiveStoreSettings();
  const type = forcedType || state.reportType || 'semua';
  const period = forcedPeriod || state.reportPeriod || 'semua';

  const typeLabels = {
    semua: 'Laporan Lengkap (Keuangan, Kas, Laba Rugi & Stok)',
    kas_arus: 'Laporan Arus Kas (Kas Masuk & Kas Keluar)',
    pemasukan: 'Laporan Kas Masuk / Pemasukan per Metode Pembayaran',
    transaksi: 'Laporan Rincian Transaksi Penjualan',
    pengeluaran: 'Laporan Kas Keluar (Operasional & Belanja)',
    menu_terjual: 'Laporan Menu Terjual (Makanan & Minuman)',
    laba_rugi: 'Laporan Laba Rugi (Omzet, COGS/HPP & Operasional)',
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
  const validOrders = orders.filter((o) => o.status !== 'refunded');
  const hppTotal = validOrders.reduce((s, o) => {
    const cs = (o.items || []).reduce((acc, it) => acc + (Number(it.cost) || 0) * (Number(it.qty) || 0), 0);
    return s + cs;
  }, 0);
  const keluarTotal = expenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const labaKotor = inc.total - hppTotal;
  const labaBersih = labaKotor - keluarTotal;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const tableW = pageW - marginX * 2;
  const bottomLimit = pageH - 16;
  let y = 16;

  const ensureSpace = (needed = 12) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = 16;
    }
  };

  const drawSectionTitle = (title) => {
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(String(title), marginX, y);
    y += 2;
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, marginX + tableW, y);
    y += 3.5;
  };

  const drawTable = (title, cols, rows, options = {}) => {
    const {
      emptyMsg = 'Tidak ada data pada periode ini.',
      footerRow = null,
      fontSize = 8.5,
      headerFontSize = 8.5,
      lineH = 4.2,
      padY = 2.0,
      padX = 2.0
    } = options;

    if (title) drawSectionTitle(title);

    if (!rows || !rows.length) {
      ensureSpace(9);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(60, 60, 60);
      doc.text(emptyMsg, marginX + 2, y + 2);
      doc.setTextColor(0, 0, 0);
      y += 8;
      return;
    }

    const totalSpecW = cols.reduce((s, c) => s + (c.width || 1), 0);
    const colWidths = cols.map((c) => ((c.width || 1) / totalSpecW) * tableW);
    const colX = [];
    let curX = marginX;
    for (let i = 0; i < colWidths.length; i++) {
      colX.push(curX);
      curX += colWidths[i];
    }

    const renderHeaderRow = () => {
      const hdrH = 7;
      ensureSpace(hdrH + 5);
      doc.setFillColor(238, 238, 238);
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.25);
      doc.rect(marginX, y, tableW, hdrH, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(headerFontSize);
      doc.setTextColor(0, 0, 0);
      for (let i = 0; i < cols.length; i++) {
        const align = cols[i].align || 'left';
        const tx = align === 'right'
          ? colX[i] + colWidths[i] - padX
          : (align === 'center' ? colX[i] + colWidths[i] / 2 : colX[i] + padX);
        doc.text(String(cols[i].label || ''), tx, y + 4.7, { align });
        if (i > 0) {
          doc.setDrawColor(180, 180, 180);
          doc.setLineWidth(0.15);
          doc.line(colX[i], y, colX[i], y + hdrH);
        }
      }
      y += hdrH;
    };

    const renderRow = (cells, rowIdx, isFooter = false) => {
      doc.setFont('helvetica', isFooter ? 'bold' : 'normal');
      doc.setFontSize(isFooter ? fontSize + 0.3 : fontSize);

      const wrapped = cells.map((cell, i) => {
        const maxW = Math.max(4, colWidths[i] - padX * 2);
        return doc.splitTextToSize(String(cell ?? '-'), maxW);
      });
      const maxLines = Math.max(1, ...wrapped.map((arr) => arr.length));
      const rowH = Math.max(6, maxLines * lineH + padY * 2);

      if (y + rowH > bottomLimit) {
        doc.addPage();
        y = 16;
        renderHeaderRow();
        doc.setFont('helvetica', isFooter ? 'bold' : 'normal');
        doc.setFontSize(isFooter ? fontSize + 0.3 : fontSize);
      }

      if (isFooter) {
        doc.setFillColor(242, 242, 242);
        doc.rect(marginX, y, tableW, rowH, 'F');
      } else if (rowIdx % 2 === 1) {
        doc.setFillColor(250, 250, 250);
        doc.rect(marginX, y, tableW, rowH, 'F');
      }

      doc.setDrawColor(isFooter ? 0 : 205, isFooter ? 0 : 205, isFooter ? 0 : 205);
      doc.setLineWidth(isFooter ? 0.3 : 0.15);
      doc.line(marginX, y + rowH, marginX + tableW, y + rowH);
      if (isFooter) {
        doc.line(marginX, y, marginX + tableW, y);
      }

      doc.setDrawColor(190, 190, 190);
      doc.setLineWidth(0.15);
      doc.line(marginX, y, marginX, y + rowH);
      doc.line(marginX + tableW, y, marginX + tableW, y + rowH);

      doc.setTextColor(0, 0, 0);
      for (let i = 0; i < cols.length; i++) {
        const align = cols[i].align || 'left';
        const tx = align === 'right'
          ? colX[i] + colWidths[i] - padX
          : (align === 'center' ? colX[i] + colWidths[i] / 2 : colX[i] + padX);
        const lines = wrapped[i];
        lines.forEach((ln, li) => {
          doc.text(ln, tx, y + padY + 3.1 + li * lineH, { align });
        });
        if (i > 0) {
          doc.setDrawColor(225, 225, 225);
          doc.setLineWidth(0.12);
          doc.line(colX[i], y, colX[i], y + rowH);
        }
      }
      y += rowH;
    };

    renderHeaderRow();
    rows.forEach((r, idx) => renderRow(r, idx, false));
    if (footerRow) renderRow(footerRow, rows.length, true);
    y += 6;
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(0, 0, 0);
  doc.text(String(st.name || "D'PAWIRO"), marginX, y);
  y += 5;

  if (st.address) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(50, 50, 50);
    doc.text(String(st.address), marginX, y);
    y += 4.5;
  }

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.6);
  doc.line(marginX, y, marginX + tableW, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(String(typeLabels[type] || 'Laporan Keuangan'), marginX, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);
  doc.text(`Periode: ${periodLabels[period] || period}  |  Dicetak: ${new Date().toLocaleString('id-ID')}`, marginX, y);
  doc.setTextColor(0, 0, 0);
  y += 8;

  if (type === 'semua' || type === 'pemasukan' || type === 'kas_arus') {
    const incRows = [
      ['Tunai', rp(inc.Tunai)],
      ['QRIS', rp(inc.QRIS)],
      ['Pembayaran Lainnya', rp(inc.Lainnya)]
    ];
    const otherKeys = Object.keys(inc.detail || {}).filter((k) => !['tunai', 'qris'].includes(k.toLowerCase()));
    for (const k of otherKeys) {
      incRows.push([`  • ${k}`, rp(inc.detail[k])]);
    }
    drawTable(
      'RINCIAN KAS MASUK / PEMASUKAN PER METODE BAYAR',
      [
        { label: 'Metode Pembayaran', width: 120, align: 'left' },
        { label: 'Jumlah', width: 62, align: 'right' }
      ],
      incRows,
      {
        footerRow: [`Total Kas Masuk (${validOrders.length} transaksi)`, rp(inc.total)]
      }
    );
  }

  if (type === 'kas_arus') {
    const selisihKas = inc.total - keluarTotal;
    drawTable(
      'RINGKASAN ARUS KAS (KAS MASUK VS KAS KELUAR)',
      [
        { label: 'Komponen Arus Kas', width: 120, align: 'left' },
        { label: 'Nominal', width: 62, align: 'right' }
      ],
      [
        ['Total Kas Masuk', rp(inc.total)],
        ['Total Kas Keluar', rp(keluarTotal)]
      ],
      {
        footerRow: ['Saldo Kas Bersih', rp(selisihKas)]
      }
    );
  }

  if (type === 'semua' || type === 'laba_rugi') {
    drawTable(
      'RINGKASAN LABA RUGI',
      [
        { label: 'Komponen', width: 120, align: 'left' },
        { label: 'Nominal', width: 62, align: 'right' }
      ],
      [
        ['Omzet Penjualan', rp(inc.total)],
        ['Total COGS / HPP', rp(hppTotal)],
        ['Laba Kotor (Omzet - HPP)', rp(labaKotor)],
        ['Total Biaya / Kas Keluar', rp(keluarTotal)]
      ],
      {
        footerRow: ['Laba Bersih', rp(labaBersih)]
      }
    );
  }

  if (type === 'semua' || type === 'transaksi') {
    const trxRows = orders.map((o) => {
      const dt = new Date(o.time).toLocaleString('id-ID', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
      });
      const stt = o.status === 'refunded' ? ' [Refund]' : '';
      return [
        `${o.id || '-'}${stt}`,
        dt,
        o.orderType || 'Dine In',
        o.customer || '-',
        o.method || 'Tunai',
        rp(o.total)
      ];
    });
    drawTable(
      `DAFTAR TRANSAKSI (${orders.length})`,
      [
        { label: 'ID Transaksi', width: 32, align: 'left' },
        { label: 'Waktu', width: 26, align: 'left' },
        { label: 'Tipe', width: 22, align: 'left' },
        { label: 'Pelanggan', width: 46, align: 'left' },
        { label: 'Metode', width: 24, align: 'left' },
        { label: 'Total', width: 32, align: 'right' }
      ],
      trxRows,
      {
        emptyMsg: 'Tidak ada transaksi pada periode ini.',
        footerRow: trxRows.length ? ['Total Lunas', '', '', `${validOrders.length} transaksi`, '', rp(inc.total)] : null,
        fontSize: 8
      }
    );
  }

  if (type === 'semua' || type === 'pengeluaran' || type === 'kas_arus') {
    const expByCat = {};
    for (const ex of expenses) {
      const c = ex.category || 'Operasional Lainnya';
      expByCat[c] = (expByCat[c] || 0) + (Number(ex.amount) || 0);
    }
    const catRows = Object.entries(expByCat)
      .sort((a, b) => b[1] - a[1])
      .map(([catName, catSum]) => [catName, rp(catSum)]);

    if (catRows.length) {
      drawTable(
        'RINGKASAN KAS KELUAR PER KATEGORI',
        [
          { label: 'Kategori', width: 120, align: 'left' },
          { label: 'Total', width: 62, align: 'right' }
        ],
        catRows,
        {
          footerRow: ['Total Kas Keluar', rp(keluarTotal)]
        }
      );
    }

    const expRows = expenses.map((ex) => {
      const dt = new Date(ex.time).toLocaleDateString('id-ID');
      return [
        dt,
        ex.category || 'Operasional',
        ex.title || '-',
        ex.method || 'Tunai',
        rp(ex.amount)
      ];
    });
    drawTable(
      `RINCIAN KAS KELUAR / PENGELUARAN (${expenses.length})`,
      [
        { label: 'Tanggal', width: 24, align: 'left' },
        { label: 'Kategori', width: 36, align: 'left' },
        { label: 'Keterangan', width: 68, align: 'left' },
        { label: 'Sumber', width: 24, align: 'left' },
        { label: 'Nominal', width: 30, align: 'right' }
      ],
      expRows,
      {
        emptyMsg: 'Tidak ada catatan kas keluar pada periode ini.',
        footerRow: expRows.length ? ['Total', '', '', '', rp(keluarTotal)] : null,
        fontSize: 8
      }
    );
  }

  if (type === 'menu_terjual' || type === 'semua') {
    const sold = summarizeSoldMenuByKind(orders);
    const drawSoldSection = (sectionTitle, rowsArr, sumQty, sumOmzet, emptyMsg) => {
      const sortedRows = [...rowsArr].sort(
        (a, b) => (Number(b.qty) || 0) - (Number(a.qty) || 0) || (Number(b.omzet) || 0) - (Number(a.omzet) || 0)
      );
      const tRows = sortedRows.map((row, idx) => [
        String(idx + 1),
        String(row.name || '-'),
        `${Number(row.qty) || 0} porsi`,
        rp(row.omzet)
      ]);
      drawTable(
        sectionTitle,
        [
          { label: 'No', width: 14, align: 'center' },
          { label: 'Nama Menu', width: 102, align: 'left' },
          { label: 'Terjual', width: 30, align: 'right' },
          { label: 'Omzet', width: 36, align: 'right' }
        ],
        tRows,
        {
          emptyMsg,
          footerRow: tRows.length ? ['', 'Total', `${sumQty} porsi`, rp(sumOmzet)] : null
        }
      );
    };

    drawSoldSection(
      'LAPORAN MENU TERJUAL — MAKANAN (URUT TERBANYAK)',
      sold.makanan,
      sold.makananQty,
      sold.makananOmzet,
      'Belum ada penjualan makanan pada periode ini.'
    );
    drawSoldSection(
      'LAPORAN MENU TERJUAL — MINUMAN (URUT TERBANYAK)',
      sold.minuman,
      sold.minumanQty,
      sold.minumanOmzet,
      'Belum ada penjualan minuman pada periode ini.'
    );
  }

  if (type === 'semua' || type === 'stok') {
    const menuRows = (state.menu || []).map((m) => [
      m.name || '-',
      m.cat || 'Umum',
      String(Number(m.stock || 0)),
      rp(m.cost || 0),
      rp(m.price || 0)
    ]);
    drawTable(
      `DAFTAR STOK & HPP MENU (${state.menu.length})`,
      [
        { label: 'Nama Menu', width: 72, align: 'left' },
        { label: 'Kategori', width: 32, align: 'left' },
        { label: 'Stok', width: 18, align: 'right' },
        { label: 'HPP', width: 30, align: 'right' },
        { label: 'Harga Jual', width: 30, align: 'right' }
      ],
      menuRows,
      { emptyMsg: 'Belum ada data menu.' }
    );

    if (state.ingredients.length) {
      const ingRows = state.ingredients.map((ing) => [
        ing.name || '-',
        `${Number(ing.stock || 0)} ${ing.unit || ''}`,
        `${rp(ing.costPerUnit || 0)}/${ing.unit || ''}`
      ]);
      drawTable(
        `DAFTAR STOK BAHAN BAKU (${state.ingredients.length})`,
        [
          { label: 'Nama Bahan Baku', width: 96, align: 'left' },
          { label: 'Stok', width: 40, align: 'right' },
          { label: 'Harga / Satuan', width: 46, align: 'right' }
        ],
        ingRows
      );
    }

    if (state.stockLogs.length) {
      const logRows = state.stockLogs.slice(0, 25).map((lg) => {
        const dt = new Date(lg.time).toLocaleDateString('id-ID');
        return [
          dt,
          lg.menuName || '-',
          `${lg.oldStock} + ${lg.addQty} = ${lg.newStock}`,
          `${rp(lg.oldCost)} -> ${rp(lg.avgCost)}`,
          lg.mode || '-'
        ];
      });
      drawTable(
        'RIWAYAT RESTOCK & UPDATE HPP TERAKHIR',
        [
          { label: 'Tanggal', width: 22, align: 'left' },
          { label: 'Menu', width: 48, align: 'left' },
          { label: 'Perubahan Stok', width: 36, align: 'center' },
          { label: 'HPP Lama -> Baru', width: 46, align: 'right' },
          { label: 'Mode', width: 30, align: 'left' }
        ],
        logRows,
        { fontSize: 8 }
      );
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(
      `Halaman ${p} dari ${totalPages}`,
      pageW - marginX,
      pageH - 8,
      { align: 'right' }
    );
  }

  const slug = `${type}-${period}-${new Date().toISOString().slice(0, 10)}`;
  doc.save(`laporan-${slug}.pdf`);
  toast(`PDF (${typeLabels[type]?.split('(')[0].trim() || type}) diunduh`);
}

async function resetOrdersOnly() {
  const ok = await askConfirm({
    title: 'Reset riwayat & kas keluar?',
    message: `${state.orders.length} transaksi dan ${state.expenses.length} catatan pengeluaran akan DIHAPUS PERMANEN.\nFile backup otomatis diunduh dulu sebelum dihapus.`,
    needPin: true, danger: true, typeWord: 'HAPUS', confirmText: 'Reset Sekarang'
  });
  if (!ok) return;
  try { exportBackupJSON(); } catch (_) {}
  state.orders = [];
  clearOrderStore();
  localStorage.setItem('dpawiro_reset_at', new Date().toISOString());
  state.expenses = [];
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Riwayat transaksi & pengeluaran dikosongkan (backup sudah diunduh)');
}

/* ---------- Mulai dari Nol (outlet aktif) ---------- */
function openFreshStartModal() {
  const out = getActiveOutlet();
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Mulai dari Nol</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      Berlaku untuk outlet aktif: <b>${esc(out?.name || '')}</b> saja. Outlet lain tidak berubah.
    </div>
    <div class="mut" style="margin-bottom:6px"><b>Selalu dihapus:</b> ${state.orders.length} transaksi, ${state.expenses.length} kas keluar, ${(state.savedBills || []).length} bill tersimpan, catatan stok menu &amp; bahan, dan log cetak.</div>
    <div class="mut" style="margin-bottom:6px"><b>Tidak dihapus:</b> pengaturan toko, printer, pelanggan, diskon kategori/keseluruhan, PIN, dan daftar outlet.</div>
    <label>Menu &amp; bahan baku</label>
    <select id="fsMode">
      <option value="zero" selected>Pertahankan menu &amp; bahan, stok di-nol-kan (disarankan)</option>
      <option value="keep">Pertahankan semuanya (stok tetap)</option>
      <option value="wipe">Kosongkan total (menu, resep, bahan ikut terhapus)</option>
    </select>
    <div class="row" style="justify-content:flex-end;gap:6px;margin-top:14px">
      <button type="button" class="btn g s" onclick="cm()">Batal</button>
      <button type="button" class="btn d s" onclick="runFreshStart()">Lanjut</button>
    </div>
  `);
}

async function runFreshStart() {
  const mode = document.getElementById('fsMode')?.value || 'zero';
  const out = getActiveOutlet();
  const modeTxt = {
    keep: 'Menu, resep, bahan, dan stok dipertahankan.',
    zero: 'Menu, resep, dan bahan dipertahankan; semua stok menu & bahan jadi 0.',
    wipe: 'Menu, resep, dan bahan baku ikut DIHAPUS.'
  }[mode] || '';
  cm();
  const ok = await askConfirm({
    title: `Mulai dari nol: ${out?.name || 'outlet aktif'}?`,
    message: `Data berikut di outlet ini akan DIHAPUS PERMANEN:\n${state.orders.length} transaksi, ${state.expenses.length} kas keluar, ${(state.savedBills || []).length} bill tersimpan, catatan stok, dan log cetak.\n${modeTxt}\nFile backup otomatis diunduh dulu.`,
    needPin: true, danger: true, typeWord: 'HAPUS', confirmText: 'Mulai dari Nol'
  });
  if (!ok) return;
  try { exportBackupJSON(); } catch (_) {}

  state.orders = [];
  clearOrderStore();
  localStorage.setItem('dpawiro_reset_at', new Date().toISOString());
  state.expenses = [];
  state.savedBills = [];
  state.stockLogs = [];
  state.ingredientStockLogs = [];
  state.printLogs = [];

  if (mode === 'zero') {
    (state.menu || []).forEach((m) => { m.stock = 0; });
    (state.ingredients || []).forEach((i) => { i.stock = 0; });
  } else if (mode === 'wipe') {
    state.menu = [];
    state.ingredients = [];
    state.recipes = {};
    state.variantExtraRecipes = {};
    state.variantRecipes = {};
    state.variantCostOverrides = {};
    state.menuDiscounts = {};
  }

  state.cart = [];
  state.discount = 0;
  state.cashReceived = '';
  state.customer = '';
  state.tableNo = '';
  state.selectedCustomerId = '';
  state.activeBillId = '';
  state.note = '';
  state.mobileCartView = false;
  clearQueueNo();

  saveLocalState();
  await syncToFirestore();
  render();
  toast(`Outlet "${out?.name || ''}" dimulai dari nol (backup sudah diunduh)`);
}

function renderHeader() {
  const hd = document.getElementById('hd');
  if (!hd) return;
  const st = getEffectiveStoreSettings();
  const theme = document.documentElement.getAttribute('data-theme') || 'light';
  const tabs = [
    ['kasir', '🛒', 'Kasir'],
    ['riwayat', '🧾', 'Riwayat'],
    ['kelola', '⚙️', 'Kelola']
  ];
  const outlet = (typeof getActiveOutlet === 'function' && getActiveOutlet()) || null;
  hd.style.flexWrap = 'nowrap';
  hd.innerHTML = `
    <div class="brand">
      <b>${esc(st.name || "D'PAWIRO")}</b>
      ${outlet && outlet.name && outlet.name !== st.name ? `<span>${esc(outlet.name)}</span>` : ''}
    </div>
    <button type="button" class="hbtn f0" onclick="toggleTheme()">${theme === 'dark' ? '☀️ Terang' : '🌙 Gelap'}</button>
  `;
  const nav = document.getElementById('nav');
  if (nav) {
    nav.innerHTML = tabs.map(([key, ic, label]) =>
      `<button type="button" class="${state.tab === key ? 'on' : ''}" onclick="setTab('${key}')"><span class="ic">${ic}</span><span>${label}</span></button>`
    ).join('');
  }
}

function renderSavedBillsSection() {
  const bills = Array.isArray(state.savedBills) ? state.savedBills : [];
  if (!bills.length) return '';

  const rows = bills.map((b) => {
    const itemCount = (b.items || []).reduce((s, x) => s + (Number(x.qty) || 0), 0);
    const label = formatBillLabel(b.customer, b.tableNo, b.queueNo);
    const isLoaded = state.activeBillId === b.id;
    const unsent = countUnsent(b.items);
    const sentTag = unsent
      ? `<span class="warn" style="font-weight:700">⚠ ${unsent} item belum ke dapur/bar</span>`
      : '<span class="ok">✓ terkirim ke dapur/bar</span>';
    return `
      <div style="padding:8px;border:1px solid ${isLoaded ? 'var(--pri)' : 'var(--ln)'};border-radius:8px;margin-bottom:6px">
        <div>
          <strong>${esc(label)}</strong> ${isLoaded ? '<span class="ok">(Sedang dibuka)</span>' : '<span class="warn">(Belum Bayar)</span>'}
          <div class="mut">${itemCount} item • <b>${rp(b.total)}</b> • ${esc(b.orderType || 'Dine In')}${b.note ? ` • ${esc(b.note)}` : ''}</div>
          <div style="font-size:13px;margin-top:2px">${sentTag}</div>
        </div>
        <div class="row" style="gap:4px;flex-wrap:wrap;margin-top:8px">
          <button type="button" class="btn s" onclick="loadSavedBill('${esc(b.id)}')">Lanjut / Bayar</button>
          ${unsent ? `<button type="button" class="btn s" onclick="sendBillToKitchen('${esc(b.id)}')">Kirim Dapur/Bar</button>` : ''}
          <button type="button" class="btn g s" onclick="openMoveTableModal('${esc(b.id)}')">Pindah Meja</button>
          <button type="button" class="btn g s" onclick="openSplitBillModal('${esc(b.id)}')">Pisah Bill</button>
          ${bills.length > 1 ? `<button type="button" class="btn g s" onclick="openMergeBillModal('${esc(b.id)}')">Gabung Bill</button>` : ''}
          <button type="button" class="btn d s" onclick="deleteSavedBill('${esc(b.id)}')">Hapus</button>
        </div>
      </div>
    `;
  }).join('');

  return `
    <details class="fold" ${window.__billsOpen ? 'open' : ''} ontoggle="window.__billsOpen=this.open">
      <summary><span>📋 Bill Tersimpan (${bills.length})</span><span class="mut" style="margin-left:auto">belum dibayar</span></summary>
      <div class="fold-in">${rows}</div>
    </details>
  `;
}

function getFilteredKasirMenu() {
  const activeCat = String(state.cat || 'Semua').trim();
  const q = String(state.search || '').trim().toLowerCase();
  return (state.menu || []).filter((item) => {
    if (!item || item.active === false) return false;
    const itemCat = String(item.cat || 'Umum').trim();
    const matchCat = activeCat.toLowerCase() === 'semua' || itemCat.toLowerCase() === activeCat.toLowerCase();
    const matchQ = !q || String(item.name || '').toLowerCase().includes(q) || itemCat.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
}

function buildKasirMenuCardsHtml(filtered) {
  return filtered.map((item) => {
    const vCount = getMenuVariants(item).length;
    const availStock = getAvailableMenuStock(item);
    const isOut = availStock <= 0;
    const md = state.menuDiscounts?.[item.id];
    const discBadge = md && md.type !== 'none' && Number(md.value) > 0
      ? `<span class="badge">Diskon ${md.type === 'percent' ? `${md.value}%` : rp(md.value)}</span>`
      : '';
    const meta = isOut
      ? '<span class="bad">Habis</span>'
      : `Stok ${availStock}${vCount ? ` · ${vCount} varian` : ''}`;
    return `
      <button type="button" class="pr" style="${isOut ? 'opacity:0.5;cursor:not-allowed' : ''}" ${isOut ? `onclick="toast('Stok ${esc(item.name)} habis (0) dan tidak bisa dijual')"` : `onclick="addToCart('${esc(item.id)}')"`}>
        <span style="display:flex;flex-direction:column;gap:3px;width:100%">
          ${discBadge}
          <span class="nm">${esc(item.name)}</span>
        </span>
        <span style="display:flex;flex-direction:column;gap:1px;width:100%">
          <span class="pc">${rp(item.price)}</span>
          <span class="mt">${meta}</span>
        </span>
      </button>
    `;
  }).join('');
}

function onKasirSearch(val) {
  state.search = val;
  saveLocalState();
  const g = document.getElementById('kasirMenuGrid');
  if (g) g.innerHTML = buildKasirMenuCardsHtml(getFilteredKasirMenu()) || '<div class="card mut">Menu tidak ditemukan.</div>';
}

function applyCategoryFilterNow(catName) {
  const cleanCat = String(catName || 'Semua').trim() || 'Semua';
  state.cat = cleanCat;
  state.mobileCartView = false;
  saveLocalState();

  const filtered = getFilteredKasirMenu();
  const menuCards = buildKasirMenuCardsHtml(filtered);

  const gridEl = document.getElementById('kasirMenuGrid');
  if (gridEl) {
    gridEl.innerHTML = menuCards || '<div class="card mut">Menu tidak ditemukan.</div>';
  }

  document.querySelectorAll('[data-kasir-cat-btn="1"]').forEach((btn) => {
    const bCat = String(btn.getAttribute('data-category') || 'Semua').trim();
    const active = bCat.toLowerCase() === cleanCat.toLowerCase();
    btn.classList.toggle('g', !active);
    btn.classList.toggle('on', active);
  });
}

function selectKasirCategory(catName) {
  const cleanCat = String(catName || 'Semua').trim() || 'Semua';
  state.cat = cleanCat;
  state.mobileCartView = false;
  saveLocalState();
  const oldChips = document.querySelector('.chips');
  const keepLeft = oldChips ? oldChips.scrollLeft : 0;
  const keepY = window.scrollY || 0;
  render();
  applyCategoryFilterNow(cleanCat);
  const newChips = document.querySelector('.chips');
  if (newChips) newChips.scrollLeft = keepLeft;
  window.scrollTo(0, keepY);
}

document.addEventListener('click', (ev) => {
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-kasir-cat-btn="1"]') : null;
  if (!btn) return;
  const catVal = btn.getAttribute('data-category') || 'Semua';
  selectKasirCategory(catVal);
});

function renderKasir() {
  const cats = ['Semua', ...getAllCategories()];
  const activeCat = String(state.cat || 'Semua').trim();
  const catButtons = cats.map((c) => {
    const cleanC = String(c).trim();
    const isSel = cleanC.toLowerCase() === activeCat.toLowerCase();
    return `<button type="button" data-kasir-cat-btn="1" data-category="${esc(cleanC)}" class="btn s ${isSel ? 'on' : 'g'}">${esc(cleanC)}</button>`;
  }).join('');

  const filtered = getFilteredKasirMenu();
  const menuCards = buildKasirMenuCardsHtml(filtered);
  const isMob = isMobileKasirScreen();
  const showMobCart = isMob && Boolean(state.mobileCartView);

  const menuColHtml = `
    <div style="${showMobCart ? 'display:none' : ''}">
      ${renderTodaySummary()}
      <div class="menu-tools">
        <input type="search" placeholder="🔍 Cari menu..." value="${esc(state.search)}" oninput="onKasirSearch(this.value)">
        <div class="chips">${catButtons}</div>
      </div>
      ${renderSavedBillsSection()}
      <div id="kasirMenuGrid" class="grid">${menuCards || '<div class="card mut">Menu tidak ditemukan.</div>'}</div>
    </div>
  `;

  const cartColHtml = `<div id="cart" class="card" style="${isMob && !showMobCart ? 'display:none' : ''}"></div>`;

  return `<div class="kasir-wrap">${menuColHtml}${cartColHtml}</div>`;
}

function renderCart() {
  const box = document.getElementById('cart');
  if (!box) return;
  if (!state.activeBillId) ensureQueueNo();
  const st = getEffectiveStoreSettings();

  const linesHtml = state.cart.length
    ? state.cart.map((it) => `
        <div class="ln">
          <div style="min-width:0;flex:1">
            <div class="nm">${esc(it.name)}</div>
            <div class="mut">${rp(it.price)} × ${it.qty}${Number(it.sentQty) > 0 ? ` <span class="ok" style="font-weight:700">✓ ${Math.min(Number(it.sentQty), Number(it.qty))} terkirim</span>` : ''}</div>
          </div>
          <div class="lt">${rp((Number(it.price) || 0) * (Number(it.qty) || 0))}</div>
          <div class="qty">
            <button type="button" onclick="changeQty('${esc(it.lineKey || it.id)}', -1)">−</button>
            <span>${it.qty}</span>
            <button type="button" onclick="changeQty('${esc(it.lineKey || it.id)}', 1)">+</button>
          </div>
        </div>
      `).join('')
    : `<div class="mut" style="padding:22px 0;text-align:center">🛒<br>Keranjang masih kosong.<br>Pilih menu untuk mulai.</div>`;

  const t = calcTotals();
  const methods = ['Tunai', 'QRIS', 'Transfer'];
  const payBtns = methods.map((m) =>
    `<button type="button" class="btn g s ${state.payMethod === m ? 'on' : ''}" onclick="state.payMethod='${m}'; saveLocalState(); renderCart();">${m}</button>`
  ).join('');

  const cashVal = state.cashReceived === '' ? t.total : Number(state.cashReceived || 0);
  const change = state.payMethod === 'Tunai' && cashVal > t.total ? cashVal - t.total : 0;
  const quickCashList = getQuickCashSuggestions(t.total);
  const quickCashBtns = quickCashList.map((amt) => {
    const label = amt === t.total ? `Uang Pas` : rp(amt);
    const active = Number(state.cashReceived || 0) === amt || (state.cashReceived === '' && amt === t.total);
    return `<button type="button" class="btn g s ${active ? 'on' : ''}" onclick="setQuickCash(${amt})">${label}</button>`;
  }).join('');

  const custOpts = [
    `<option value="">-- Pelanggan terdaftar (opsional) --</option>`,
    ...(state.customers || []).map((c) => {
      const dTxt = c.discountType && c.discountType !== 'none' && Number(c.discountValue) > 0
        ? ` [Diskon ${c.discountType === 'percent' ? `${c.discountValue}%` : rp(c.discountValue)}]`
        : '';
      return `<option value="${esc(c.id)}" ${state.selectedCustomerId === c.id ? 'selected' : ''}>${esc(c.name)}${esc(dTxt)}</option>`;
    })
  ].join('');

  const mobBackBtn = isMobileKasirScreen()
    ? `<button type="button" class="btn g s" onclick="setMobileCartView(false)">← Menu</button>`
    : '';

  const hasExtra = Boolean(state.selectedCustomerId || state.customer || state.note || Number(state.discount) > 0);
  const discLines = [
    t.menuDisc > 0 ? `<div class="row sp ok"><span>Diskon per menu</span><span>-${rp(t.menuDisc)}</span></div>` : '',
    t.catDisc > 0 ? `<div class="row sp ok"><span>Diskon per kategori</span><span>-${rp(t.catDisc)}</span></div>` : '',
    t.custDisc > 0 ? `<div class="row sp ok"><span>Diskon pelanggan (${esc(t.custName)})</span><span>-${rp(t.custDisc)}</span></div>` : '',
    t.globalDisc > 0 ? `<div class="row sp ok"><span>${esc(t.globalLabel)}</span><span>-${rp(t.globalDisc)}</span></div>` : '',
    t.manualDisc > 0 ? `<div class="row sp ok"><span>Diskon tambahan</span><span>-${rp(t.manualDisc)}</span></div>` : '',
    t.service > 0 ? `<div class="row sp"><span>Service (${st.servicePct}%)</span><span>${rp(t.service)}</span></div>` : '',
    t.tax > 0 ? `<div class="row sp"><span>Pajak (${st.taxPct}%)</span><span>${rp(t.tax)}</span></div>` : ''
  ].join('');

  box.innerHTML = `
    <div class="cart-head">
      <h2>Pesanan ${state.activeBillId ? '<span class="warn" style="font-size:12px">(Edit Bill)</span>' : ''}</h2>
      <div class="row" style="gap:6px">
        ${mobBackBtn}
        ${state.cart.length ? `<button type="button" class="btn g s" onclick="confirmClearCart()">Kosongkan</button>` : ''}
      </div>
    </div>

    <div class="cart-body">
      <div>${linesHtml}</div>

      <div class="sec-t">Jenis & meja</div>
      <div class="seg">
        ${['Dine In', 'Take Away'].map((tp) =>
          `<button type="button" class="btn g s ${(state.orderType || 'Dine In') === tp ? 'on' : ''}" onclick="setOrderType('${tp}')">${tp}</button>`
        ).join('')}
      </div>
      ${(state.queueNo) ? `<div class="row sp" style="margin-top:8px;padding:8px 10px;border:1.5px solid var(--pri);border-radius:10px"><span class="mut">Nomor antrean</span><strong style="font-size:20px">${esc(state.queueNo)}</strong></div>` : ''}
      <div class="twocol" style="margin-top:8px">
        <input id="kasirTableNo" type="text" placeholder="No. meja" value="${esc(state.tableNo || '')}" oninput="state.tableNo=this.value; saveLocalState();">
        <input type="text" placeholder="Nama" value="${esc(state.customer)}" oninput="state.customer=this.value; saveLocalState();">
      </div>

      <details class="fold" ${window.__cartDetOpen ? 'open' : ''} ontoggle="window.__cartDetOpen=this.open">
        <summary><span>Catatan, pelanggan & diskon ${hasExtra ? '<span class="ok">●</span>' : ''}</span></summary>
        <div class="fold-in">
          <label>Pelanggan terdaftar</label>
          <select onchange="selectCustomerInKasir(this.value)">${custOpts}</select>
          <label>Catatan pesanan</label>
          <input type="text" placeholder="Contoh: Es sedikit, tanpa gula" value="${esc(state.note)}" oninput="state.note=this.value; saveLocalState();">
          <label>Diskon tambahan transaksi (Rp)</label>
          <input type="number" min="0" step="500" placeholder="0" value="${state.discount || ''}" oninput="state.discount=Number(this.value||0); saveLocalState(); renderCart();">
        </div>
      </details>

      <div class="sec-t">Pembayaran</div>
      <div class="seg">${payBtns}</div>
      ${state.payMethod === 'Tunai' ? `
        <div class="chipsw">${quickCashBtns}</div>
        <input type="number" min="0" step="500" placeholder="Uang diterima (pas: ${t.total})" value="${esc(cashVal)}" oninput="state.cashReceived=this.value; saveLocalState(); updateCashChangePreview(${t.total});">
        <div class="row sp" style="margin-top:8px">
          <span class="mut">Kembalian</span>
          <strong id="kasirChangeVal" class="ok" style="font-size:16px">${rp(change)}</strong>
        </div>
      ` : ''}

      <div class="sum">
        <div class="row sp"><span>Subtotal</span><span>${rp(t.subtotal)}</span></div>
        ${discLines}
      </div>
    </div>

    <div class="cart-foot">
      <div class="row sp">
        <span class="mut" style="font-weight:700">TOTAL</span>
        <span class="tot">${rp(t.total)}</span>
      </div>
      <div class="btns">
        <button type="button" class="btn g" ${!state.cart.length ? 'disabled' : ''} onclick="saveOpenBill()">${(state.settings && state.settings.autoKitchen) ? 'Simpan &amp; Kirim' : 'Simpan Bill'}</button>
        <button type="button" class="btn" ${!state.cart.length ? 'disabled' : ''} onclick="processPayment()">Bayar ${rp(t.total)}</button>
      </div>
    </div>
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
          <button type="button" class="btn g s" style="min-height:44px;font-size:14px;font-weight:800;padding:8px 16px" onclick="showReceipt('${esc(o.id)}')">🖨 Cetak Ulang</button>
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
    ${renderSavedBillsSection()}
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

function getVariantRecipeKey(menuId, variantId) {
  if (!variantId || variantId === '__base__') return '';
  return `${menuId}__var__${variantId}`;
}

/* ---------- Resep per opsi: diatur sekali, berlaku ke semua kombinasi & menu ---------- */
const OPT_STORE = '__opt__'; // disimpan di variantRecipes agar ikut tersimpan & ter-backup

function getOptionKeys(item, variantId) {
  const vs = getMenuVariants(item);
  const i = vs.findIndex((v) => v.id === variantId);
  if (i < 0) return [];
  const parts = vs.map((v) => String(v.name || '').split(' - ').map((x) => x.trim()));
  return parts[i].map((name, g) => {
    const label = guessVariantGroupLabel(Array.from(new Set(parts.map((p) => p[g] || ''))));
    return label ? `${label}: ${name}` : name;
  });
}

function getOptionRules(menuId, variantId) {
  const all = state.variantRecipes?.[OPT_STORE] || {};
  const item = state.menu.find((x) => x.id === menuId);
  return getOptionKeys(item, variantId).map((k) => all[k]).filter(Boolean);
}

function applyOptionRules(map, rules) {
  const mods = rules.flatMap((r) => Object.entries(r.ing || {}));
  for (const [id, mod] of mods) {
    if (mod.remove) continue;
    const qty = (map.get(id)?.qty || 0) + (Number(mod.qtyDelta) || 0);
    map.set(id, { ingredientId: id, qty: Number(qty.toFixed(3)) });
  }
  for (const [id, mod] of mods) if (mod.remove) map.delete(id);
  for (const [id, row] of map) if (row.qty <= 0) map.delete(id);
}

function openOptionRecipeModal(selected = 0) {
  const keys = Array.from(new Set((state.menu || []).flatMap((m) =>
    getMenuVariants(m).flatMap((v) => getOptionKeys(m, v.id))))).sort();
  if (!keys.length) return toast('Belum ada menu yang memakai varian');
  window.__optKeys = keys;
  const key = keys[selected] || keys[0];
  const rule = state.variantRecipes?.[OPT_STORE]?.[key] || {};
  const rows = (state.ingredients || []).map((g) => {
    const mod = rule.ing?.[g.id];
    const val = mod && !mod.remove ? mod.qtyDelta : '';
    return `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">
      <span style="flex:1">${esc(g.name)} <span class="mut">${esc(g.unit || '')}</span></span>
      <input class="optQty" data-id="${esc(g.id)}" type="number" step="any" value="${val}" placeholder="+/−" style="width:80px;margin:0">
      <label><input class="optDel" data-id="${esc(g.id)}" type="checkbox" style="width:auto;margin:0" ${mod?.remove ? 'checked' : ''}> Hapus</label>
    </div>`;
  }).join('');
  openModal(`<h2 style="margin-top:0">Resep per Opsi</h2>
    <select onchange="openOptionRecipeModal(Number(this.value))">
      ${keys.map((k, i) => `<option value="${i}" ${k === key ? 'selected' : ''}>${esc(k)}${state.variantRecipes?.[OPT_STORE]?.[k] ? ' ✓' : ''}</option>`).join('')}
    </select>
    <p class="mut">Isi angka plus untuk menambah, minus untuk mengurangi. Berlaku ke semua menu yang punya opsi ini.</p>
    ${rows || '<p class="mut">Belum ada bahan baku.</p>'}
    <label>Selisih HPP (Rp, kosongkan jika tidak ada)</label>
    <input id="optHpp" type="number" step="100" value="${rule.hpp ?? ''}">
    <div style="display:flex;gap:8px">
      <button type="button" class="btn" onclick="saveOptionRecipe(${keys.indexOf(key)})">Simpan</button>
      <button type="button" class="btn g" onclick="cm()">Tutup</button>
    </div>`);
}

function saveOptionRecipe(i) {
  const key = window.__optKeys?.[i];
  if (!key) return;
  const ing = {};
  document.querySelectorAll('.optQty').forEach((el) => {
    const q = Number(el.value) || 0;
    if (q) ing[el.dataset.id] = { qtyDelta: q };
  });
  document.querySelectorAll('.optDel').forEach((el) => {
    if (el.checked) ing[el.dataset.id] = { remove: true };
  });
  const hpp = document.getElementById('optHpp').value;
  if (!state.variantRecipes) state.variantRecipes = {};
  const all = state.variantRecipes[OPT_STORE] || (state.variantRecipes[OPT_STORE] = {});
  if (Object.keys(ing).length || hpp !== '') all[key] = { ing, hpp: hpp === '' ? null : Number(hpp) };
  else delete all[key];
  saveLocalState();
  render();
  toast(`Resep opsi "${key}" disimpan`);
  openOptionRecipeModal(i);
}

function getEffectiveRecipeForLine(menuId, variantId = '') {
  const baseRecipe = getRecipeForMenu(menuId);
  const vKey = getVariantRecipeKey(menuId, variantId);
  const vOverrides = vKey && state.variantRecipes && typeof state.variantRecipes === 'object'
    ? state.variantRecipes[vKey]
    : null;

  const optRules = getOptionRules(menuId, variantId);
  if (!optRules.length && (!vOverrides || typeof vOverrides !== 'object')) {
    const plain = baseRecipe.map((r) => ({ ...r }));
    if (!getVariantExtraRecipes(menuId, variantId).length) return plain;
  }

  const map = new Map();
  for (const r of baseRecipe) {
    if (!r || !r.ingredientId) continue;
    map.set(r.ingredientId, {
      ingredientId: r.ingredientId,
      qty: Number(r.qty) || 0
    });
  }

  applyOptionRules(map, optRules);

  for (const [ingId, mod] of Object.entries(vOverrides || {})) {
    if (!ingId || !mod) continue;
    if (mod.remove) {
      map.delete(ingId);
      continue;
    }
    if (mod.overrideQty !== undefined && mod.overrideQty !== null && mod.overrideQty !== '') {
      const ov = Number(mod.overrideQty) || 0;
      if (ov <= 0) map.delete(ingId);
      else map.set(ingId, { ingredientId: ingId, qty: ov });
      continue;
    }
    const delta = Number(mod.qtyDelta) || 0;
    const cur = map.get(ingId);
    const nextQty = Math.max(0, Number(((cur ? cur.qty : 0) + delta).toFixed(3)));
    if (nextQty <= 0) map.delete(ingId);
    else map.set(ingId, { ingredientId: ingId, qty: nextQty });
  }

  const extraList = getVariantExtraRecipes(menuId, variantId);
  const result = Array.from(map.values()).map((row) => ({ ...row, isVariantOnly: false }));
  for (const ext of extraList) {
    if (!ext || !ext.ingredientId) continue;
    const extQty = Number(ext.qty) || 0;
    if (extQty <= 0) continue;
    const existing = result.find((r) => r.ingredientId === ext.ingredientId);
    if (existing) {
      existing.qty = Number((existing.qty + extQty).toFixed(3));
    } else {
      result.push({
        ingredientId: ext.ingredientId,
        qty: extQty,
        isVariantOnly: true
      });
    }
  }
  return result;
}

function getVariantExtraRecipes(menuId, variantId) {
  const vKey = getVariantRecipeKey(menuId, variantId);
  if (!vKey || !state.variantExtraRecipes || typeof state.variantExtraRecipes !== 'object') {
    return [];
  }
  const list = state.variantExtraRecipes[vKey];
  return Array.isArray(list) ? list : [];
}

function addOrUpdateVariantExtraIngredient(menuId, variantId, ingId, qty) {
  const vKey = getVariantRecipeKey(menuId, variantId);
  const numQty = Number(qty);
  if (!vKey || !ingId || Number.isNaN(numQty) || numQty <= 0) {
    toast('Pilih bahan tambahan dan isi jumlah (> 0)');
    return false;
  }
  if (!state.variantExtraRecipes || typeof state.variantExtraRecipes !== 'object') {
    state.variantExtraRecipes = {};
  }
  const cur = getVariantExtraRecipes(menuId, variantId).slice();
  const found = cur.find((x) => x.ingredientId === ingId);
  if (found) {
    found.qty = Number(numQty.toFixed(3));
  } else {
    cur.push({ ingredientId: ingId, qty: Number(numQty.toFixed(3)), isVariantOnly: true });
  }
  state.variantExtraRecipes[vKey] = cur;
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId, variantId);
  toast('Bahan tambahan varian disimpan');
  return true;
}

function updateVariantExtraIngredientQty(menuId, variantId, ingId, qty) {
  const vKey = getVariantRecipeKey(menuId, variantId);
  const numQty = Number(qty);
  if (!vKey || !ingId) return;
  const cur = getVariantExtraRecipes(menuId, variantId).slice();
  const idx = cur.findIndex((x) => x.ingredientId === ingId);
  if (idx === -1) return;
  if (Number.isNaN(numQty) || numQty <= 0) {
    cur.splice(idx, 1);
  } else {
    cur[idx] = { ...cur[idx], qty: Number(numQty.toFixed(3)) };
  }
  state.variantExtraRecipes[vKey] = cur;
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId, variantId);
  toast('Jumlah bahan tambahan varian diperbarui');
}

function removeVariantExtraIngredient(menuId, variantId, ingId) {
  const vKey = getVariantRecipeKey(menuId, variantId);
  if (!vKey) return;
  const cur = getVariantExtraRecipes(menuId, variantId).filter((x) => x.ingredientId !== ingId);
  state.variantExtraRecipes[vKey] = cur;
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId, variantId);
  toast('Bahan tambahan varian dihapus');
}

function calcVariantRecipeCost(menuId, variantId = '') {
  const recipe = getEffectiveRecipeForLine(menuId, variantId);
  const m = state.menu.find((x) => x.id === menuId);
  const vObj = getMenuVariants(m).find((v) => v.id === variantId);
  const baseOvercost = Math.max(0, Number(m?.overcost) || 0);
  const optHpp = getOptionRules(menuId, variantId).map((r) => r.hpp).filter((x) => x !== null && x !== undefined);
  // selisih HPP opsi (jika diisi) menggantikan selisih HPP varian, supaya tidak dobel
  const varCostDelta = optHpp.length ? optHpp.reduce((a, b) => a + Number(b), 0) : Number(vObj?.costDelta) || 0;
  const vKey = getVariantRecipeKey(menuId, variantId);
  const manualOverride = (vKey && state.variantCostOverrides && state.variantCostOverrides[vKey] !== undefined && state.variantCostOverrides[vKey] !== '')
    ? Math.max(0, Math.round(Number(state.variantCostOverrides[vKey]) || 0))
    : null;

  if (manualOverride !== null) return manualOverride;
  if (!recipe.length && !baseOvercost && !varCostDelta) return null;

  let ingTotal = 0;
  for (const row of recipe) {
    const ing = state.ingredients.find((x) => x.id === row.ingredientId);
    if (ing) {
      ingTotal += (Number(ing.costPerUnit) || 0) * (Number(row.qty) || 0);
    }
  }
  // menu tanpa resep dasar: tetap pakai HPP menu sebagai dasar
  const start = m && !getRecipeForMenu(menuId).length ? getEffectiveMenuCost(m) : baseOvercost;
  return Math.max(0, Math.round(ingTotal + start + varCostDelta));
}

function getEffectiveVariantCost(menuId, variantId = '') {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return 0;
  const vCost = calcVariantRecipeCost(menuId, variantId);
  if (vCost !== null) return vCost;

  const baseCost = getEffectiveMenuCost(m);
  if (!variantId || variantId === '__base__') return baseCost;
  const vObj = getMenuVariants(m).find((v) => v.id === variantId);
  return Math.max(0, Math.round(baseCost + (Number(vObj?.costDelta) || 0)));
}

async function applyRecipeCostToVariant(menuId, variantId) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m || !variantId) return;
  const vObj = getMenuVariants(m).find((v) => v.id === variantId);
  if (!vObj) return;

  const vKey = getVariantRecipeKey(menuId, variantId);
  if (state.variantCostOverrides && vKey in state.variantCostOverrides) {
    delete state.variantCostOverrides[vKey];
  }

  const baseCost = calcRecipeCost(menuId);
  const varCost = calcVariantRecipeCost(menuId, variantId);
  if (baseCost !== null && varCost !== null) {
    vObj.costDelta = Math.round(varCost - baseCost);
  }
  saveLocalState();
  await syncToFirestore();
  editRecipeModal(menuId, variantId);
  toast(`HPP varian "${vObj.name}" disinkronkan dari resep (${rp(varCost || 0)})`);
}

async function setVariantCustomHpp(menuId, variantId, customCostVal) {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m || !variantId) return;
  if (!state.variantCostOverrides || typeof state.variantCostOverrides !== 'object') {
    state.variantCostOverrides = {};
  }
  const vKey = getVariantRecipeKey(menuId, variantId);
  const raw = String(customCostVal ?? '').trim();
  if (raw === '') {
    delete state.variantCostOverrides[vKey];
    toast('HPP varian kembali mengikuti perhitungan resep otomatis');
  } else {
    state.variantCostOverrides[vKey] = Math.max(0, Math.round(Number(raw) || 0));
    toast(`HPP khusus varian disimpan: ${rp(state.variantCostOverrides[vKey])}`);
  }
  saveLocalState();
  await syncToFirestore();
  editRecipeModal(menuId, variantId);
}

function setVariantIngredientAdjustment(menuId, variantId, ingId, qtyDelta) {
  if (!menuId || !variantId || !ingId) return;
  if (!state.variantRecipes || typeof state.variantRecipes !== 'object') {
    state.variantRecipes = {};
  }
  const vKey = getVariantRecipeKey(menuId, variantId);
  if (!state.variantRecipes[vKey] || typeof state.variantRecipes[vKey] !== 'object') {
    state.variantRecipes[vKey] = {};
  }
  const delta = Number(qtyDelta) || 0;
  if (Math.abs(delta) < 0.0001) {
    delete state.variantRecipes[vKey][ingId];
  } else {
    state.variantRecipes[vKey][ingId] = { qtyDelta: delta };
  }
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId, variantId);
  toast('Penyesuaian bahan varian disimpan');
}

function resetVariantRecipeAdjustment(menuId, variantId) {
  if (!state.variantRecipes || !menuId || !variantId) return;
  const vKey = getVariantRecipeKey(menuId, variantId);
  delete state.variantRecipes[vKey];
  saveLocalState();
  syncToFirestore();
  editRecipeModal(menuId, variantId);
  toast('Resep varian dikembalikan ke resep dasar');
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
  const m = state.menu.find((x) => x.id === menuId);
  const overcost = Math.max(0, Number(m?.overcost) || 0);
  return Math.round(total + overcost);
}

function getEffectiveMenuCost(menuItem) {
  if (!menuItem) return 0;
  const overcost = Math.max(0, Number(menuItem.overcost) || 0);
  const recipeCost = calcRecipeCost(menuItem.id);
  if (recipeCost !== null && recipeCost > 0) return recipeCost;
  if (menuItem.baseCost !== undefined) {
    return calcTotalMenuHpp(menuItem.baseCost, overcost);
  }
  return Number(menuItem.cost) || 0;
}

function deductIngredientsForOrder(cartItems) {
  for (const line of cartItems) {
    const recipe = getEffectiveRecipeForLine(line.id, line.variantId || '');
    const soldQty = Number(line.qty) || 0;
    line.usedRecipe = recipe.map((r) => ({ ingredientId: r.ingredientId, qty: r.qty })); // dipakai saat refund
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
      category: 'Belanja Bahan Baku',
      method: 'Tunai',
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
  const ing = (state.ingredients || []).find((x) => x.id === ingId);
  const okDel = await askConfirm({
    title: 'Hapus bahan baku?',
    message: `"${ing ? ing.name : ingId}" akan dihapus dari bahan dan semua resep yang memakainya.`,
    needPin: true, danger: true, confirmText: 'Hapus Bahan'
  });
  if (!okDel) return;
  state.ingredients = state.ingredients.filter((x) => x.id !== ingId);
  for (const key of Object.keys(state.recipes || {})) {
    state.recipes[key] = (state.recipes[key] || []).filter((r) => r.ingredientId !== ingId);
  }
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Bahan baku dihapus');
}

function adjustIngredientStockModal(ingId, defaultReason = 'Stok Rusak / Basi') {
  const ing = state.ingredients.find((x) => x.id === ingId);
  if (!ing) return;
  const curStock = Math.max(0, Number(ing.stock) || 0);
  const unitCost = Math.max(0, Number(ing.costPerUnit) || 0);
  const reasons = [
    'Stok Rusak / Basi',
    'Tumpah / Hilang',
    'Selisih Opname (Kurang)',
    'Selisih Opname (Lebih)',
    'Koreksi Input'
  ];

  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Penyesuaian Stok Bahan Baku</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <strong>${esc(ing.name)}</strong> (${esc(ing.unit)})
      <div class="mut" style="margin-top:4px">Stok saat ini: <b>${curStock} ${esc(ing.unit)}</b> • Harga/satuan: <b>${rp(unitCost)}</b></div>
    </div>
    <form onsubmit="submitIngredientStockAdjustment(event, '${esc(ing.id)}')">
      <label style="margin-top:0">Jenis penyesuaian</label>
      <select id="adjIngMode" onchange="previewIngredientStockAdjustment('${esc(ing.id)}')">
        <option value="reduce">Kurangi Stok (Rusak / Basi / Tumpah / Opname Kurang)</option>
        <option value="add">Tambah Stok (Opname Lebih / Koreksi)</option>
        <option value="set">Set Stok Fisik Baru (Opname Langsung)</option>
      </select>

      <label>Jumlah (${esc(ing.unit)})</label>
      <input id="adjIngQty" type="number" min="0" step="any" required value="100" oninput="previewIngredientStockAdjustment('${esc(ing.id)}')">

      <label>Alasan penyesuaian</label>
      <select id="adjIngReasonSelect" onchange="syncAdjReasonInput()">
        ${reasons.map((r) => `<option value="${esc(r)}" ${r === defaultReason ? 'selected' : ''}>${esc(r)}</option>`).join('')}
      </select>
      <input id="adjIngReason" type="text" style="margin-top:6px" value="${esc(defaultReason)}" placeholder="Catatan alasan penyesuaian stok">

      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="adjIngRecordLossExp" type="checkbox" style="width:auto;margin:0" onchange="previewIngredientStockAdjustment('${esc(ing.id)}')">
        <span>Catat nilai stok rusak/hilang ke Kas Keluar (Operasional Lainnya)</span>
      </label>

      <div id="adjIngPreview" class="card" style="padding:10px;margin-top:10px;background:rgba(127,127,127,0.08)"></div>

      <div class="row" style="margin-top:14px;justify-content:flex-end;gap:6px">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="submit" class="btn s">Simpan Penyesuaian</button>
      </div>
    </form>
  `);
  previewIngredientStockAdjustment(ingId);
}

function syncAdjReasonInput() {
  const sel = document.getElementById('adjIngReasonSelect');
  const inp = document.getElementById('adjIngReason');
  if (sel && inp) inp.value = sel.value;
}

function calcIngredientAdjustmentResult(curStock, unitCost, mode, qtyInput) {
  const q = Math.max(0, Number(qtyInput) || 0);
  let nextStock = curStock;
  let delta = 0;
  if (mode === 'reduce') {
    nextStock = Math.max(0, Number((curStock - q).toFixed(3)));
    delta = Number((nextStock - curStock).toFixed(3));
  } else if (mode === 'add') {
    nextStock = Number((curStock + q).toFixed(3));
    delta = Number((nextStock - curStock).toFixed(3));
  } else {
    nextStock = Number(q.toFixed(3));
    delta = Number((nextStock - curStock).toFixed(3));
  }
  const lostQty = delta < 0 ? Math.abs(delta) : 0;
  const lostValue = Math.round(lostQty * (Number(unitCost) || 0));
  return { nextStock, delta, lostQty, lostValue };
}

function previewIngredientStockAdjustment(ingId) {
  const ing = state.ingredients.find((x) => x.id === ingId);
  const box = document.getElementById('adjIngPreview');
  if (!ing || !box) return;
  const curStock = Math.max(0, Number(ing.stock) || 0);
  const unitCost = Math.max(0, Number(ing.costPerUnit) || 0);
  const mode = document.getElementById('adjIngMode')?.value || 'reduce';
  const qtyInput = Number(document.getElementById('adjIngQty')?.value || 0);
  const { nextStock, delta, lostQty, lostValue } = calcIngredientAdjustmentResult(curStock, unitCost, mode, qtyInput);
  const deltaTxt = delta > 0 ? `+${delta}` : `${delta}`;

  box.innerHTML = `
    <div class="row sp"><span>Stok baru</span><strong>${curStock} → ${nextStock} ${esc(ing.unit)} (<span class="${delta < 0 ? 'bad' : 'ok'}">${deltaTxt}</span>)</strong></div>
    ${lostQty > 0 ? `<div class="row sp mut" style="margin-top:4px"><span>Estimasi nilai stok berkurang/rusak</span><strong class="bad">${rp(lostValue)}</strong></div>` : ''}
  `;
}

async function submitIngredientStockAdjustment(e, ingId) {
  e.preventDefault();
  const ing = state.ingredients.find((x) => x.id === ingId);
  if (!ing) return;
  const curStock = Math.max(0, Number(ing.stock) || 0);
  const unitCost = Math.max(0, Number(ing.costPerUnit) || 0);
  const mode = document.getElementById('adjIngMode')?.value || 'reduce';
  const qtyInput = Number(document.getElementById('adjIngQty')?.value || 0);
  const reason = (document.getElementById('adjIngReason')?.value || 'Penyesuaian Stok').trim() || 'Penyesuaian Stok';
  const recLossExp = Boolean(document.getElementById('adjIngRecordLossExp')?.checked);

  if (Number.isNaN(qtyInput) || qtyInput < 0) {
    toast('Jumlah penyesuaian tidak valid');
    return;
  }

  const { nextStock, delta, lostQty, lostValue } = calcIngredientAdjustmentResult(curStock, unitCost, mode, qtyInput);
  if (Math.abs(delta) < 0.0001) {
    toast('Tidak ada perubahan jumlah stok');
    return;
  }

  ing.stock = nextStock;
  if (!Array.isArray(state.ingredientStockLogs)) state.ingredientStockLogs = [];
  state.ingredientStockLogs.unshift({
    id: 'ADJ-' + Date.now().toString().slice(-6),
    time: new Date().toISOString(),
    ingredientId: ing.id,
    ingredientName: ing.name,
    unit: ing.unit,
    oldStock: curStock,
    delta,
    newStock: nextStock,
    reason,
    lostValue
  });

  if (recLossExp && lostQty > 0 && lostValue > 0) {
    state.expenses.unshift({
      id: 'EXP-' + Date.now().toString().slice(-6),
      time: new Date().toISOString(),
      category: 'Operasional Lainnya',
      method: 'Tunai',
      title: `Stok rusak/susut: ${ing.name} (${lostQty} ${ing.unit} - ${reason})`,
      amount: lostValue
    });
  }

  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`Stok ${ing.name} disesuaikan menjadi ${nextStock} ${ing.unit}`);
}

const BO_AREAS = { bar: 'Meja Bar', dapur: 'Dapur' };
let boArea = {};
let boTab = 'all';

function inferIngredientAreas() {
  const barRe = /black|white|matcha|\bte[ah]\b|choco|coklat|cokelat|smoothie|kopi|coffee|minuman|susu/i;
  const dapurRe = /kenyang|camilan|paket|makan|snack|roti|nasi|mie|goreng/i;
  const seen = {};
  for (const m of (state.menu || [])) {
    const cat = String(m.cat || '');
    const a = barRe.test(cat) ? 'bar' : (dapurRe.test(cat) ? 'dapur' : '');
    if (!a) continue;
    let rec = [];
    try { rec = getRecipeForMenu(m.id) || []; } catch (e) { rec = []; }
    for (const r of rec) {
      if (!r || !r.ingredientId) continue;
      (seen[r.ingredientId] = seen[r.ingredientId] || new Set()).add(a);
    }
  }
  const out = {};
  for (const id of Object.keys(seen)) {
    if (seen[id].size === 1) out[id] = Array.from(seen[id])[0];
  }
  return out;
}

function bulkOpnameModal() {
  const list = (state.ingredients || []).slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'id'));
  if (!list.length) { toast('Belum ada bahan baku'); return; }
  const guess = inferIngredientAreas();
  boArea = {};
  list.forEach((ing) => { boArea[ing.id] = ing.area === 'bar' || ing.area === 'dapur' ? ing.area : (guess[ing.id] || ''); });
  boTab = 'all';
  const rows = list.map((ing) => `
    <div class="bo-row" data-id="${esc(ing.id)}" data-name="${esc(String(ing.name).toLowerCase())}" data-area="${esc(boArea[ing.id])}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px dashed var(--ln)">
      <div style="min-width:0;flex:1">
        <strong>${esc(ing.name)}</strong>
        <div class="mut">Sistem: <b>${Number(ing.stock || 0)} ${esc(ing.unit)}</b> <span class="bo-diff"></span></div>
        <button type="button" class="btn g s bo-area" onclick="toggleBoArea('${esc(ing.id)}')" style="min-height:28px;padding:3px 10px;font-size:12px;margin-top:3px"></button>
      </div>
      <input class="bo-in" type="number" inputmode="decimal" min="0" step="any" placeholder="Stok fisik" data-id="${esc(ing.id)}" oninput="updateBulkOpname()" style="width:110px;flex:0 0 110px">
    </div>
  `).join('');
  openModal(`
    <div class="row sp" style="margin-bottom:8px">
      <h2 style="margin:0">Opname Massal Stok Bahan</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="mut" style="margin-bottom:8px">Isi stok fisik hanya untuk bahan yang ingin diubah. Kolom kosong dibiarkan seperti semula. Tombol kecil di bawah nama bahan menentukan bahan itu milik Meja Bar atau Dapur (ketuk untuk mengganti).</div>
    <div id="boTabs" class="chips" style="padding:0 0 6px"></div>
    <input id="boSearch" type="search" placeholder="Cari bahan..." oninput="filterBulkOpname()" style="margin-bottom:6px">
    <form onsubmit="submitBulkOpname(event)">
      <div id="boList" style="max-height:48vh;overflow-y:auto">${rows}</div>
      <label class="row" style="margin-top:10px;cursor:pointer">
        <input id="boLossExp" type="checkbox" style="width:auto;margin:0">
        <span>Catat nilai stok yang berkurang ke Kas Keluar (Operasional Lainnya)</span>
      </label>
      <div id="boSummary" class="card" style="padding:10px;margin-top:10px;background:rgba(127,127,127,0.08)">Belum ada perubahan.</div>
      <div id="boPdfNote" class="mut" style="margin-top:6px"></div>
      <div class="row" style="margin-top:12px;justify-content:flex-end;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn g s" onclick="cm()">Batal</button>
        <button type="button" class="btn g s" onclick="submitBulkOpname(null, true)">Simpan & PDF</button>
        <button type="submit" class="btn s">Simpan Semua</button>
      </div>
    </form>
  `);
  refreshBoAreaUI();
}

function refreshBoAreaUI() {
  const cnt = { all: 0, bar: 0, dapur: 0, none: 0 };
  document.querySelectorAll('#boList .bo-row').forEach((r) => {
    const a = boArea[r.dataset.id] || '';
    r.dataset.area = a;
    cnt.all++;
    cnt[a || 'none']++;
    const b = r.querySelector('.bo-area');
    if (b) {
      b.textContent = a ? BO_AREAS[a] : 'Atur: Bar / Dapur';
      b.classList.toggle('on', Boolean(a));
      b.classList.toggle('g', !a);
    }
  });
  const tabs = document.getElementById('boTabs');
  if (tabs) {
    const defs = [['all', 'Semua'], ['bar', 'Meja Bar'], ['dapur', 'Dapur'], ['none', 'Belum diatur']];
    tabs.innerHTML = defs.map(([k, lbl]) => `<button type="button" class="btn s ${boTab === k ? 'on' : 'g'}" onclick="setBoTab('${k}')">${lbl} (${cnt[k]})</button>`).join('');
  }
  const note = document.getElementById('boPdfNote');
  if (note) {
    note.textContent = boTab === 'bar' ? 'PDF hanya memuat bahan Meja Bar.'
      : boTab === 'dapur' ? 'PDF hanya memuat bahan Dapur.'
      : 'PDF memuat semua bahan, dipisah per bagian (Meja Bar, Dapur) pada halaman berbeda.';
  }
  filterBulkOpname();
}

function setBoTab(k) {
  boTab = k;
  refreshBoAreaUI();
}

function toggleBoArea(id) {
  boArea[id] = boArea[id] === 'bar' ? 'dapur' : 'bar';
  refreshBoAreaUI();
}

function filterBulkOpname() {
  const q = String(document.getElementById('boSearch')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#boList .bo-row').forEach((r) => {
    const a = r.dataset.area || '';
    const tabOk = boTab === 'all' || (boTab === 'none' ? !a : a === boTab);
    const qOk = !q || (r.dataset.name || '').includes(q);
    r.style.display = tabOk && qOk ? 'flex' : 'none';
  });
}

function collectBulkOpname() {
  const out = [];
  document.querySelectorAll('#boList .bo-in').forEach((inp) => {
    if (String(inp.value).trim() === '') return;
    const ing = (state.ingredients || []).find((x) => x.id === inp.dataset.id);
    const val = Number(inp.value);
    if (!ing || Number.isNaN(val) || val < 0) return;
    const cur = Math.max(0, Number(ing.stock) || 0);
    const next = Number(val.toFixed(3));
    const delta = Number((next - cur).toFixed(3));
    out.push({ ing, inp, cur, next, delta });
  });
  return out;
}

function updateBulkOpname() {
  const items = collectBulkOpname();
  document.querySelectorAll('#boList .bo-row').forEach((r) => {
    const sp = r.querySelector('.bo-diff');
    if (sp) sp.textContent = '';
  });
  let changed = 0, lost = 0;
  for (const it of items) {
    const sp = it.inp.closest('.bo-row')?.querySelector('.bo-diff');
    if (Math.abs(it.delta) < 0.0001) { if (sp) sp.textContent = '(sama)'; continue; }
    changed++;
    if (sp) sp.innerHTML = `→ <b class="${it.delta < 0 ? 'bad' : 'ok'}">${it.next} (${it.delta > 0 ? '+' : ''}${it.delta})</b>`;
    if (it.delta < 0) lost += Math.round(Math.abs(it.delta) * (Number(it.ing.costPerUnit) || 0));
  }
  const box = document.getElementById('boSummary');
  if (box) {
    box.innerHTML = changed
      ? `<div class="row sp"><span>Bahan yang berubah</span><strong>${changed}</strong></div>${lost > 0 ? `<div class="row sp mut" style="margin-top:4px"><span>Estimasi nilai stok berkurang</span><strong class="bad">${rp(lost)}</strong></div>` : ''}`
      : 'Belum ada perubahan.';
  }
}

function exportOpnamePDF(rows) {
  if (!window.jspdf || !window.jspdf.jsPDF) { toast('Library PDF belum termuat'); return; }
  const st = getEffectiveStoreSettings();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const mx = 14;
  const tw = pageW - mx * 2;
  const c1 = tw * 0.62;
  const rowH = 7;
  const fmt = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 3 });
  const now = new Date();
  const tgl = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  let y = 16;

  const header = () => {
    doc.setFillColor(238, 238, 238);
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.25);
    doc.rect(mx, y, tw, rowH, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(0, 0, 0);
    doc.text('Nama Bahan', mx + 2.5, y + 4.8);
    doc.text('Jumlah Fisik', mx + tw - 2.5, y + 4.8, { align: 'right' });
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.15);
    doc.line(mx + c1, y, mx + c1, y + rowH);
    y += rowH;
  };

  const groups = [
    ['bar', 'MEJA BAR'],
    ['dapur', 'DAPUR'],
    ['', 'BELUM DIKELOMPOKKAN']
  ].map(([k, label]) => ({ label, rows: rows.filter((r) => (r.area || '') === k) })).filter((g) => g.rows.length);

  groups.forEach((g, gi) => {
    if (gi > 0) { doc.addPage(); }
    y = 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`LAPORAN STOK OPNAME - ${g.label}`, mx, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(String(st.name || "D'PAWIRO"), mx, y);
    y += 5;
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text(`${tgl}, ${jam}`, mx, y);
    doc.setTextColor(0, 0, 0);
    y += 6;
    header();

    g.rows.forEach((r, i) => {
      if (y + rowH > pageH - 14) {
        doc.addPage();
        y = 16;
        header();
      }
      if (i % 2 === 1) {
        doc.setFillColor(248, 248, 248);
        doc.rect(mx, y, tw, rowH, 'F');
      }
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.15);
      doc.line(mx, y + rowH, mx + tw, y + rowH);
      doc.line(mx, y, mx, y + rowH);
      doc.line(mx + tw, y, mx + tw, y + rowH);
      doc.line(mx + c1, y, mx + c1, y + rowH);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(0, 0, 0);
      const nm = doc.splitTextToSize(String(r.name), c1 - 5)[0] || '';
      doc.text(nm, mx + 2.5, y + 4.8);
      doc.text(`${fmt(r.qty)} ${r.unit}`, mx + tw - 2.5, y + 4.8, { align: 'right' });
      y += rowH;
    });
  });

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`Halaman ${p} / ${pages}`, pageW / 2, pageH - 8, { align: 'center' });
  }
  const scope = groups.length === 1 && groups[0].label === 'MEJA BAR' ? '-bar' : (groups.length === 1 && groups[0].label === 'DAPUR' ? '-dapur' : '');
  doc.save(`stok-opname${scope}-${now.toISOString().slice(0, 10)}.pdf`);
}

async function submitBulkOpname(e, withPdf) {
  if (e && e.preventDefault) e.preventDefault();
  const all = collectBulkOpname();
  const items = all.filter((it) => Math.abs(it.delta) >= 0.0001);

  let areaChanged = false;
  for (const ing of (state.ingredients || [])) {
    const a = boArea[ing.id] || '';
    if ((ing.area || '') !== a && a) { ing.area = a; areaChanged = true; }
  }

  let pdfRows = null;
  if (withPdf) {
    const typed = new Map(all.map((it) => [it.ing.id, it.next]));
    pdfRows = (state.ingredients || [])
      .filter((ing) => boTab === 'all' || (boTab === 'none' ? !(boArea[ing.id] || '') : (boArea[ing.id] || '') === boTab))
      .map((ing) => ({
        name: ing.name,
        unit: ing.unit,
        area: boArea[ing.id] || '',
        qty: typed.has(ing.id) ? typed.get(ing.id) : Math.max(0, Number(ing.stock) || 0)
      }))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), 'id'));
    if (!pdfRows.length) { toast('Tidak ada bahan di bagian ini'); return; }
  }

  if (!items.length) {
    if (areaChanged) { saveLocalState(); await syncToFirestore(); }
    if (pdfRows) { cm(); render(); exportOpnamePDF(pdfRows); return; }
    if (areaChanged) { cm(); render(); toast('Pengelompokan Bar / Dapur disimpan'); return; }
    toast('Tidak ada perubahan stok');
    return;
  }
  const recLossExp = Boolean(document.getElementById('boLossExp')?.checked);
  if (!Array.isArray(state.ingredientStockLogs)) state.ingredientStockLogs = [];
  const now = Date.now();
  let totalLost = 0;
  items.forEach((it, i) => {
    const unitCost = Math.max(0, Number(it.ing.costPerUnit) || 0);
    const lostValue = it.delta < 0 ? Math.round(Math.abs(it.delta) * unitCost) : 0;
    totalLost += lostValue;
    it.ing.stock = it.next;
    state.ingredientStockLogs.unshift({
      id: 'ADJ-' + String(now + i).slice(-6),
      time: new Date().toISOString(),
      ingredientId: it.ing.id,
      ingredientName: it.ing.name,
      unit: it.ing.unit,
      oldStock: it.cur,
      delta: it.delta,
      newStock: it.next,
      reason: it.delta < 0 ? 'Opname Massal (Kurang)' : 'Opname Massal (Lebih)',
      lostValue
    });
  });
  if (recLossExp && totalLost > 0) {
    state.expenses.unshift({
      id: 'EXP-' + String(now).slice(-6),
      time: new Date().toISOString(),
      category: 'Operasional Lainnya',
      method: 'Tunai',
      title: `Selisih opname massal (${items.filter((x) => x.delta < 0).length} bahan)`,
      amount: totalLost
    });
  }
  saveLocalState();
  await syncToFirestore();
  cm();
  render();
  toast(`${items.length} bahan diperbarui`);
  if (pdfRows) exportOpnamePDF(pdfRows);
}

function editRecipeModal(menuId, selectedVariantId = '') {
  const m = state.menu.find((x) => x.id === menuId);
  if (!m) return;
  const variants = getMenuVariants(m);
  const activeVarId = selectedVariantId || (variants[0]?.id || '');
  const activeVar = variants.find((v) => v.id === activeVarId) || null;
  const recipe = getRecipeForMenu(menuId);

  const rowsHtml = recipe.length
    ? recipe.map((r, idx) => {
        const ing = state.ingredients.find((x) => x.id === r.ingredientId);
        const lineCost = Math.round((Number(ing?.costPerUnit) || 0) * (Number(r.qty) || 0));
        return `
          <div class="row sp" style="padding:8px 10px;border:1px solid var(--ln);background:var(--sf);border-radius:8px;margin-bottom:6px">
            <div>
              <strong>${esc(ing?.name || 'Bahan terhapus')}</strong>
              <div class="mut">Takaran dasar: <b>${Number(r.qty) || 0} ${esc(ing?.unit || '')}</b> • HPP bahan: <b>${rp(lineCost)}</b></div>
            </div>
            <button type="button" class="btn d s" onclick="removeRecipeRow('${esc(menuId)}', ${idx})">Hapus</button>
          </div>
        `;
      }).join('')
    : '<div class="mut" style="margin-bottom:8px">Belum ada takaran resep dasar untuk menu ini.</div>';

  const ingOptions = state.ingredients.map((i) =>
    `<option value="${esc(i.id)}">${esc(i.name)} (${esc(i.unit)} • Stok: ${Number(i.stock || 0)})</option>`
  ).join('');

  const totalRecipeCost = calcRecipeCost(menuId) || 0;

  let variantSectionHtml = '';
  if (variants.length) {
    const vKey = getVariantRecipeKey(menuId, activeVarId);
    const vMap = (state.variantRecipes && state.variantRecipes[vKey]) || {};
    const defaultIngId = state.ingredients[0]?.id || '';
    const curDelta = activeVar ? (Number(vMap[document.getElementById?.('varRecIngId')?.value || defaultIngId]?.qtyDelta) || 0) : 0;
    const varEffRecipe = getEffectiveRecipeForLine(menuId, activeVarId);
    const varEffCost = calcVariantRecipeCost(menuId, activeVarId) || 0;
    const varSellPrice = Math.max(0, (Number(m.price) || 0) + (Number(activeVar?.priceDelta) || 0));
    const varMargin = varSellPrice - varEffCost;

    const pillBtns = variants.map((v) => {
      const vCost = calcVariantRecipeCost(menuId, v.id) || 0;
      const isOn = v.id === activeVarId;
      return `
        <button type="button" class="var-pill ${isOn ? 'on' : ''}" onclick="editRecipeModal('${esc(menuId)}', '${esc(v.id)}')">
          <span>${esc(v.name)}</span>
          <span style="opacity:0.88">${rp(vCost)}</span>
        </button>
      `;
    }).join('');

    const varAdjRows = Object.entries(vMap).map(([ingId, mod]) => {
      const ing = state.ingredients.find((x) => x.id === ingId);
      const dVal = Number(mod?.qtyDelta) || 0;
      const sign = dVal > 0 ? `+${dVal}` : `${dVal}`;
      return `
        <div class="row sp" style="padding:6px 10px;border:1px solid var(--ln);background:var(--sf);border-radius:8px;margin-bottom:6px">
          <div>
            <strong>${esc(ing?.name || ingId)}</strong>
            <div class="mut">Selisih per porsi: <b class="ok">${sign} ${esc(ing?.unit || '')}</b></div>
          </div>
          <button type="button" class="btn d s" onclick="setVariantIngredientAdjustment('${esc(menuId)}', '${esc(activeVarId)}', '${esc(ingId)}', 0)">Hapus</button>
        </div>
      `;
    }).join('') || '<div class="mut" style="margin-bottom:8px">Belum ada penyesuaian bahan khusus untuk varian ini.</div>';

    const varExtraList = getVariantExtraRecipes(menuId, activeVarId);
    const varExtraRowsHtml = varExtraList.length
      ? varExtraList.map((ext) => {
          const ig = state.ingredients.find((z) => z.id === ext.ingredientId);
          const lineCost = Math.round((Number(ig?.costPerUnit) || 0) * (Number(ext.qty) || 0));
          return `
            <div class="row sp" style="padding:7px 10px;border:1px solid var(--ln);background:var(--sf);border-radius:8px;margin-bottom:6px;gap:8px;flex-wrap:wrap">
              <div>
                <strong>${esc(ig?.name || ext.ingredientId)}</strong> <span class="badge">Khusus Varian</span>
                <div class="mut">Satuan: ${esc(ig?.unit || '')} • HPP: <b>${rp(lineCost)}</b></div>
              </div>
              <div class="row" style="gap:6px;align-items:center">
                <input type="number" min="0.1" step="any" style="width:92px;margin:0" value="${Number(ext.qty) || 0}" onchange="updateVariantExtraIngredientQty('${esc(menuId)}', '${esc(activeVarId)}', '${esc(ext.ingredientId)}', this.value)">
                <button type="button" class="btn d s" onclick="removeVariantExtraIngredient('${esc(menuId)}', '${esc(activeVarId)}', '${esc(ext.ingredientId)}')">Hapus</button>
              </div>
            </div>
          `;
        }).join('')
      : '<div class="mut" style="margin-bottom:8px">Belum ada bahan tambahan khusus varian (tidak mengubah resep dasar).</div>';

    const varIngControls = state.ingredients.length ? `
        <div class="card" style="padding:10px;margin-top:8px">
          <strong style="display:block;margin-bottom:4px">Tambah / Atur Bahan Tambahan Khusus Varian</strong>
          <div class="mut" style="margin-bottom:6px">Bahan ini ditambahkan ke varian <b>${esc(activeVar?.name || '')}</b> dan diatur jumlahnya tanpa mengubah resep dasar.</div>
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:2px">Bahan tambahan varian</label>
              <select id="varExtraIngId">${ingOptions}</select>
            </div>
            <div>
              <label style="margin-top:2px">Jumlah bahan varian</label>
              <input id="varExtraQty" type="number" min="0.1" step="any" placeholder="Contoh: 100">
            </div>
          </div>
          <button type="button" class="btn s" style="margin-top:8px" onclick="addOrUpdateVariantExtraIngredient('${esc(menuId)}', '${esc(activeVarId)}', document.getElementById('varExtraIngId')?.value || '', document.getElementById('varExtraQty')?.value || 0)">+ Simpan Bahan Varian</button>
          <div style="margin-top:8px">${varExtraRowsHtml}</div>
        </div>

        <div class="two" style="gap:8px;margin-top:10px">
          <div>
            <label style="margin-top:2px">Selisih bahan dasar (+/-)</label>
            <select id="varRecIngId">${ingOptions}</select>
          </div>
          <div>
            <label style="margin-top:2px">Selisih takaran (+/-)</label>
            <input id="varRecDelta" type="number" step="any" value="${curDelta}" placeholder="Contoh: 50 atau -10">
          </div>
        </div>
        <button type="button" class="btn g s" style="margin-top:8px" onclick="setVariantIngredientAdjustment('${esc(menuId)}', '${esc(activeVarId)}', document.getElementById('varRecIngId')?.value || '', document.getElementById('varRecDelta')?.value || 0)">Simpan Penyesuaian Dasar</button>
        <div style="margin-top:8px">${varAdjRows}</div>
    ` : `<div class="mut" style="margin-top:6px">Tambahkan bahan baku di tab <b>Bahan &amp; Resep</b> untuk mengatur takaran per varian, atau langsung atur HPP varian di bawah.</div>`;

    const recipeSummaryChips = varEffRecipe.length
      ? varEffRecipe.map((x) => {
          const ig = state.ingredients.find((z) => z.id === x.ingredientId);
          const tagSuffix = x.isVariantOnly ? ' [Varian]' : '';
          return `<span class="badge">${esc(ig?.name || x.ingredientId)}: ${x.qty} ${esc(ig?.unit || '')}${esc(tagSuffix)}</span>`;
        }).join(' ')
      : '<span class="mut">Mengikuti takaran dasar</span>';

    variantSectionHtml = `
      <div class="var-box">
        <div class="row sp" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
          <div>
            <strong>Resep &amp; HPP per Varian</strong>
            <div class="mut">Klik varian untuk melihat &amp; mengatur takaran serta HPP-nya</div>
          </div>
          <button type="button" class="btn g s" onclick="resetVariantRecipeAdjustment('${esc(menuId)}', '${esc(activeVarId)}')">Reset ke Resep Dasar</button>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${pillBtns}</div>
        <div class="card" style="padding:10px;margin-bottom:8px">
          <div class="row sp" style="gap:8px;flex-wrap:wrap">
            <div>
              <strong>Varian: ${esc(activeVar?.name || '')}</strong>
              <div class="mut">Harga varian: <b>${rp(varSellPrice)}</b> • Margin: <b class="${varMargin >= 0 ? 'ok' : 'bad'}">${rp(varMargin)}</b></div>
            </div>
            <div style="text-align:right">
              <div class="mut">HPP Varian</div>
              <strong class="ok" style="font-size:15px">${rp(varEffCost)}</strong>
            </div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${recipeSummaryChips}</div>
        </div>
        ${varIngControls}
        <div style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--ln)">
          <label style="margin-top:0">Atur / Kunci HPP Varian (otomatis dari resep jika dikosongkan)</label>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <input id="varCustomHppInput" type="number" min="0" step="100" style="margin:0;flex:1;min-width:140px" value="${(state.variantCostOverrides && state.variantCostOverrides[vKey] !== undefined) ? state.variantCostOverrides[vKey] : varEffCost}" placeholder="Contoh: 9500">
            <button type="button" class="btn s" onclick="setVariantCustomHpp('${esc(menuId)}', '${esc(activeVarId)}', document.getElementById('varCustomHppInput')?.value)">Simpan HPP Varian</button>
            <button type="button" class="btn g s" onclick="applyRecipeCostToVariant('${esc(menuId)}', '${esc(activeVarId)}')">Hitung Ulang dari Resep</button>
          </div>
        </div>
      </div>
    `;
  } else {
    variantSectionHtml = `
      <div class="var-box">
        <div class="mut">Menu ini belum memiliki varian. Tambahkan varian di <strong>Kelola Menu → Edit</strong> untuk membedakan resep dan HPP tiap varian.</div>
      </div>
    `;
  }

  openModal(`
    <div class="row sp" style="margin-bottom:10px">
      <h2 style="margin:0">Resep &amp; HPP Menu</h2>
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
    </div>
    <div class="card" style="padding:10px;margin-bottom:10px">
      <div class="row sp" style="gap:8px;flex-wrap:wrap">
        <div>
          <strong style="font-size:14px">${esc(m.name)}</strong>
          <div class="mut" style="margin-top:2px">Kategori: ${esc(m.cat || 'Umum')} • Harga jual dasar: <b>${rp(m.price)}</b></div>
        </div>
        <div style="text-align:right">
          <div class="mut">HPP Resep Dasar</div>
          <strong class="ok" style="font-size:15px">${rp(totalRecipeCost)}</strong>
        </div>
      </div>
    </div>
    <div>${rowsHtml}</div>
    ${state.ingredients.length ? `
      <div class="card" style="padding:10px;margin-top:10px">
        <label style="margin-top:0">Pilih bahan baku (resep dasar)</label>
        <select id="recIngId">${ingOptions}</select>
        <label>Takaran per porsi</label>
        <input id="recQty" type="number" min="0.1" step="any" placeholder="Contoh: 18 (gram) atau 1 (butir)">
        <div class="row" style="margin-top:10px;justify-content:space-between;flex-wrap:wrap;gap:6px">
          <button type="button" class="btn g s" onclick="addRecipeRow('${esc(menuId)}')">+ Tambah ke Resep</button>
          <button type="button" class="btn s" onclick="applyRecipeCostToMenu('${esc(menuId)}')">Terapkan HPP ke Menu</button>
        </div>
      </div>
    ` : '<div class="mut">Tambahkan bahan baku terlebih dahulu di tab Bahan & Resep.</div>'}
    ${variantSectionHtml}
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

function getPrinterCategories(p) {
  return Array.isArray(p && p.categories) ? p.categories : [];
}

function getItemCategoryName(it) {
  const m = state.menu.find((x) => x.id === it.id);
  return (m && m.cat) || it.cat || it.category || '';
}

// Item yang harus dicetak di printer tertentu.
// Jika printer punya daftar kategori -> pakai kategori itu (pasti, tidak menebak).
// Jika kosong -> cadangan: tebak dari nama menu (cara lama).
function getItemsForPrinter(ord, p, stationMode) {
  const all = ord.items || [];
  if (stationMode !== 'dapur' && stationMode !== 'bar') return all;
  const cats = getPrinterCategories(p);
  if (cats.length) return all.filter((it) => cats.includes(getItemCategoryName(it)));
  const { kitchenItems, barItems } = splitOrderItemsForStations(ord);
  return stationMode === 'dapur' ? kitchenItems : barItems;
}

async function togglePrinterCategory(id, idx) {
  const p = state.printers.find((x) => x.id === id);
  const c = (state.categories || [])[idx];
  if (!p || c == null) return;
  const cur = new Set(getPrinterCategories(p));
  if (cur.has(c)) cur.delete(c); else cur.add(c);
  p.categories = Array.from(cur);
  saveLocalState();
  await syncToFirestore();
  render();
}

function printStationTicket(orderId, stationMode) {
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) return;
  const st = getEffectiveStoreSettings();
  const { kitchenItems, barItems } = splitOrderItemsForStations(ord);

  let targetRole = 'pesanan';
  let title = 'TIKET PESANAN';
  let itemsToShow = ord.items || [];

  if (stationMode === 'dapur') {
    targetRole = 'dapur';
    title = 'TIKET DAPUR (MAKANAN)';
    itemsToShow = kitchenItems;
  } else if (stationMode === 'bar') {
    targetRole = 'bar';
    title = 'TIKET MEJA BAR (MINUMAN)';
    itemsToShow = barItems;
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

  if (stationMode === 'dapur' || stationMode === 'bar') {
    const picked = new Set();
    (matchedPrinters.length ? matchedPrinters : [null]).forEach((p) => {
      getItemsForPrinter(ord, p, stationMode).forEach((it) => picked.add(it));
    });
    itemsToShow = (ord.items || []).filter((it) => picked.has(it));
    if (!itemsToShow.length) {
      toast(stationMode === 'dapur' ? 'Tidak ada item untuk Printer Dapur pada pesanan ini' : 'Tidak ada item untuk Meja Bar pada pesanan ini');
      return;
    }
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

  const socials = [
    st.tiktok ? `TikTok: ${esc(st.tiktok)}` : '',
    st.instagram ? `IG: ${esc(st.instagram)}` : ''
  ].filter(Boolean).join(' • ');

  openModal(`
    <div style="text-align:center;margin-bottom:10px">
      ${stationMode === 'tagihan' && st.logo ? `<img src="${esc(st.logo)}" alt="Logo" style="max-height:52px;max-width:135px;object-fit:contain;margin:0 auto 6px;display:block;border-radius:6px">` : ''}
      ${(stationMode === 'dapur' || stationMode === 'bar')
        ? `<h1 style="margin:0;font-size:34px;letter-spacing:2px">${stationMode === 'dapur' ? 'DAPUR' : 'MEJA BAR'}</h1>`
        : `<h2 style="margin:0">${esc(title)}</h2>
      <div class="mut" style="font-size:11.5px"><b>${esc(st.name || "D'PAWIRO")}</b>${st.address ? ` • ${esc(st.address)}` : ''}</div>
      ${st.phone ? `<div class="mut" style="font-size:11.5px">Telp/WA: ${esc(st.phone)}</div>` : ''}
      ${st.tiktok ? `<div class="mut" style="font-size:11.5px">TikTok: ${esc(st.tiktok)}</div>` : ''}
      ${st.instagram ? `<div class="mut" style="font-size:11.5px">IG: ${esc(st.instagram)}</div>` : ''}`}
      <div class="mut"><b>${esc(ord.id)}</b> • <b>${esc(ord.orderType || 'Dine In')}</b>${ord.tableNo ? ` • <b>Meja ${esc(ord.tableNo)}</b>` : ''} • Pelanggan: ${esc(ord.customer)}</div>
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
      ${stationMode === 'tagihan' && st.footer ? `<div class="mut" style="text-align:center;margin-top:8px">${esc(st.footer)}</div>` : ''}
    ` : ''}
    <div class="print-actions two np">
      <button type="button" class="btn pbtn main" onclick="if (typeof printStationDirectOrBrowser === 'function') { printStationDirectOrBrowser('${esc(ord.id)}', '${esc(stationMode)}'); } else { window.print(); }">🖨 Cetak Sekarang</button>
      <button type="button" class="btn g pbtn" style="grid-column:1 / -1" onclick="cm()">Tutup</button>
    </div>
  `);
}

function buildReceiptEscPosLines(ord, stationMode = 'tagihan', titleText = 'TAGIHAN / STRUK PEMBAYARAN', itemsToShow = null) {
  const st = getEffectiveStoreSettings();
  const listItems = Array.isArray(itemsToShow) ? itemsToShow : (ord.items || []);
  const dt = ord.time ? new Date(ord.time).toLocaleString('id-ID') : '';
  const isStation = stationMode === 'dapur' || stationMode === 'bar';
  const LINE = '--------------------------------';

  const infoLines = [
    `No    : ${ord.id || '-'}`,
    ...(dt ? [`Tgl   : ${dt}`] : []),
    `Tipe  : ${ord.orderType || 'Dine In'}${ord.tableNo ? ` / Meja ${ord.tableNo}` : ''}`,
    `Plg   : ${ord.customer || 'Pelanggan'}`,
    ...(stationMode === 'tagihan' || stationMode === 'pesanan' ? [`Bayar : ${ord.method || 'Tunai'}`] : []),
    ...(ord.note ? [`Catatan: ${ord.note}`] : [])
  ];

  let lines;
  if (isStation) {
    // Dapur / Meja Bar: tanpa header toko, judul besar
    lines = [
      { text: stationMode === 'dapur' ? 'DAPUR' : 'MEJA BAR', align: 'center', big: true },
      ...((ord.queueNo) ? [{ text: `ANTREAN ${ord.queueNo}`, align: 'center', big: true }] : []),
      ...(ord.ticketNote ? [{ text: `*** ${ord.ticketNote} ***`, align: 'center', bold: true }] : []),
      LINE,
      ...infoLines,
      LINE
    ];
  } else {
    lines = [
      { text: st.name || "D'PAWIRO", align: 'center', bold: true },
      ...(st.address ? [{ text: st.address, align: 'center', small: true }] : []),
      ...(st.phone ? [{ text: `Telp/WA: ${st.phone}`, align: 'center', small: true }] : []),
      ...(st.tiktok ? [{ text: `TikTok: ${st.tiktok}`, align: 'center', small: true }] : []),
      ...(st.instagram ? [{ text: `IG: ${st.instagram}`, align: 'center', small: true }] : []),
      LINE,
      { text: titleText, align: 'center', bold: true },
      ...((ord.queueNo) ? [{ text: `ANTREAN ${ord.queueNo}`, align: 'center', big: true }] : []),
      ...infoLines,
      LINE
    ];
  }

  for (const it of listItems) {
    const qty = Number(it.qty) || 0;
    const price = Number(it.price) || 0;
    if (stationMode === 'dapur' || stationMode === 'bar') {
      lines.push({ text: `${qty}x ${it.name}`, hang: String(qty).length + 2 });
    } else {
      // Baris 1: nama item (otomatis dibungkus). Baris 2: qty x harga ......... jumlah
      lines.push(String(it.name || ''));
      lines.push({ left: `  ${qty} x ${rp(price)}`, right: rp(qty * price) });
    }
  }

  if (stationMode === 'tagihan' || stationMode === 'pesanan') {
    lines.push('--------------------------------');
    const sub = Number(ord.subtotal ?? ord.total ?? 0);
    const disc = Number(ord.discount || 0);
    const svc = Number(ord.service || 0);
    const tax = Number(ord.tax || 0);

    if (disc || svc || tax) {
      lines.push({ left: 'Subtotal', right: rp(sub) });
      if (disc > 0) lines.push({ left: 'Diskon', right: `-${rp(disc)}` });
      if (svc > 0) lines.push({ left: 'Service', right: rp(svc) });
      if (tax > 0) lines.push({ left: 'Pajak', right: rp(tax) });
    }

    lines.push({ left: 'TOTAL', right: rp(ord.total || 0), bold: true });

    if (ord.cash !== undefined && ord.cash !== null && ord.cash !== '') {
      lines.push({ left: 'Bayar', right: rp(ord.cash) });
    }
    if (ord.change !== undefined && ord.change !== null && ord.change !== '') {
      lines.push({ left: 'Kembali', right: rp(ord.change) });
    }
  }

  if (st.footer && !isStation) {
    lines.push('--------------------------------');
    lines.push({ text: st.footer, align: 'center' });
  }

  return lines;
}

async function printStationDirectOrBrowser(orderId, stationMode) {
  const ord = state.orders.find((x) => x.id === orderId);
  if (!ord) return;
  try {
    const r = await printTicketBt(ord, stationMode, {});
    if (r.ok) {
      if (r.printed.length) toast(`Tiket terkirim ke: ${r.printed.join(', ')}`);
      else toast(`Tidak ada item untuk ${(r.skipped || []).join(', ') || 'printer ini'} pada pesanan ini`);
      return;
    }
    if (r.error && !r.fallback) toast(r.error);
  } catch (err) {
    toast((err && err.message) ? err.message : 'Cetak Bluetooth gagal, membuka cetak browser');
  }
  window.print();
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
  const pr = (state.printers || []).find((x) => x.id === id);
  const okDel = await askConfirm({
    title: 'Hapus printer?',
    message: `"${pr ? pr.name : id}" akan dihapus. Pengaturan kategori & pairing Bluetooth-nya ikut hilang.`,
    danger: true, confirmText: 'Hapus Printer'
  });
  if (!okDel) return;
  state.printers = state.printers.filter((x) => x.id !== id);
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Printer dihapus');
}

function renderKelola() {
  const st = getEffectiveStoreSettings();
  const cfg = getSavedFirebaseConfig();
  const ordersFiltered = getFilteredOrders(state.reportPeriod);
  const expensesFiltered = getFilteredExpenses(state.reportPeriod);
  const inc = summarizeIncomeByMethod(ordersFiltered);

  const hppTotal = ordersFiltered.reduce((s, o) => {
    if (o.status === 'refunded') return s;
    const costSum = (o.items || []).reduce((cs, it) => cs + (Number(it.cost) || 0) * (Number(it.qty) || 0), 0);
    return s + costSum;
  }, 0);
  const keluar = expensesFiltered.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const labaKotor = inc.total - hppTotal;
  const labaBersih = labaKotor - keluar;
  const saldoKas = inc.total - keluar;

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

  const menuRows = filteredMenu.map((m) => {
    const oc = Math.max(0, Number(m.overcost) || 0);
    const totalHpp = getEffectiveMenuCost(m);
    const bc = m.baseCost !== undefined ? Math.max(0, Number(m.baseCost) || 0) : Math.max(0, totalHpp - oc);
    const md = state.menuDiscounts?.[m.id];
    const mdTxt = md && md.type !== 'none' && Number(md.value) > 0
      ? ` • Diskon: <b class="ok">${md.type === 'percent' ? `${md.value}%` : rp(md.value)}</b>`
      : '';
    return `
    <tr>
      <td>
        <strong>${esc(m.name)}</strong> ${m.active === false ? '<span class="bad">(Nonaktif)</span>' : ''}
        <div class="mut">${esc(m.cat || 'Umum')} • HPP <b>${rp(totalHpp)}</b> (Bahan ${rp(bc)} + Overcost ${rp(oc)})${mdTxt}${getMenuVariants(m).length ? ` • Varian: ${esc(getMenuVariants(m).map((v) => v.name).join(', '))}` : ''}</div>
        <div class="row" style="margin-top:4px;gap:4px;flex-wrap:wrap">
          <button type="button" class="btn g s" style="padding:2px 8px" onclick="adjustMenuStock('${esc(m.id)}', -1)">-1</button>
          <span class="mut">Stok: <b>${Number(m.stock ?? 0)}</b></span>
          <button type="button" class="btn g s" style="padding:2px 8px" onclick="adjustMenuStock('${esc(m.id)}', 1)">+1</button>
          <button type="button" class="btn g s" style="padding:2px 8px" onclick="adjustMenuStockModal('${esc(m.id)}')">Sesuaikan</button>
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
  `;
  }).join('');

  const expenseRows = expensesFiltered.slice(0, 25).map((ex) => `
    <tr>
      <td>
        <span class="badge">${esc(ex.category || 'Operasional')}</span>
        <strong style="margin-left:4px">${esc(ex.title)}</strong>
        <div class="mut">${esc(new Date(ex.time).toLocaleDateString('id-ID'))} • Sumber: ${esc(ex.method || 'Tunai')}</div>
      </td>
      <td class="n"><strong class="bad">${rp(ex.amount)}</strong></td>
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
    <div class="card subnav">
      <div class="chips">
        <button type="button" class="btn s ${subTab === 'menu' ? '' : 'g'}" onclick="state.manageSubTab='menu'; saveLocalState(); render();">Kelola Menu</button>
        <button type="button" class="btn s ${subTab === 'laporan' ? '' : 'g'}" onclick="state.manageSubTab='laporan'; saveLocalState(); render();">Kelola Laporan</button>
        <button type="button" class="btn s ${subTab === 'pelanggan_diskon' ? '' : 'g'}" onclick="state.manageSubTab='pelanggan_diskon'; saveLocalState(); render();">Pelanggan & Diskon</button>
        <button type="button" class="btn s ${subTab === 'stok' ? '' : 'g'}" onclick="state.manageSubTab='stok'; saveLocalState(); render();">Stok & HPP</button>
        <button type="button" class="btn s ${subTab === 'bahan_resep' ? '' : 'g'}" onclick="state.manageSubTab='bahan_resep'; saveLocalState(); render();">Bahan & Resep</button>
        <button type="button" class="btn s ${subTab === 'printer' ? '' : 'g'}" onclick="state.manageSubTab='printer'; saveLocalState(); render();">Printer</button>
        <button type="button" class="btn s ${subTab === 'toko_outlet' ? '' : 'g'}" onclick="state.manageSubTab='toko_outlet'; saveLocalState(); render();">Toko & Outlet</button>
      </div>
    </div>
  `;

  const presetOptionsHtml = Object.entries(VARIANT_PRESETS).map(([k, v]) =>
    `<option value="${k}">${esc(v.label)}</option>`
  ).join('');

  const expCatOptionsHtml = EXPENSE_CATEGORIES.map((c) =>
    `<option value="${esc(c)}">${esc(c)}</option>`
  ).join('');

  const menuOnlyHtml = `
    <div class="card">
      <h2 style="margin-top:0">Tambah Menu Baru</h2>
      <form onsubmit="addMenuItem(event)">
        <label style="margin-top:0">Nama menu</label>
        <input id="mnName" type="text" required placeholder="Contoh: Kopi Gula Aren / Sego Ndok">
        <div class="two" style="gap:8px">
          <div>
            <label>Kategori</label>
            <select id="mnCat" onchange="autoPickVariantPresetByCat()">${catOptions}</select>
          </div>
          <div>
            <label>Harga jual (Rp)</label>
            <input id="mnPrice" type="number" min="500" step="500" required placeholder="15000" oninput="previewNewMenuCogs()">
          </div>
        </div>
        <div class="two" style="gap:8px">
          <div>
            <label>Modal bahan / HPP dasar (Rp)</label>
            <input id="mnBaseCost" type="number" min="0" step="100" placeholder="6000" oninput="previewNewMenuCogs()">
          </div>
          <div>
            <label>Overcost / biaya tambahan COGS (Rp)</label>
            <input id="mnOvercost" type="number" min="0" step="100" placeholder="1000 (cup, gas, listrik)" oninput="previewNewMenuCogs()">
          </div>
        </div>
        <div id="mnCogsPreview" class="card" style="padding:8px 10px;margin-top:8px;background:rgba(127,127,127,0.08)">
          Total HPP / COGS: <strong>Rp0</strong> (Bahan Rp0 + Overcost Rp0)
        </div>
        <label>Stok awal</label>
        <input id="mnStock" type="number" min="0" step="1" value="20">
        <label>Pilihan Varian Menu</label>
        <select id="mnVariantPreset" onchange="toggleAddMenuVariantOptions()">
          ${presetOptionsHtml}
        </select>
        <div id="mnColdDeltaBox" class="two" style="gap:8px;display:none;margin-top:4px">
          <div>
            <label style="margin-top:2px">Selisih harga Dingin / Es (Rp)</label>
            <input id="mnColdPriceDelta" type="number" step="500" value="2000">
          </div>
          <div>
            <label style="margin-top:2px">Selisih HPP Dingin / Es (Rp)</label>
            <input id="mnColdCostDelta" type="number" step="100" value="500">
          </div>
        </div>
        <button type="submit" class="btn" style="margin-top:12px">+ Simpan Menu</button>
      </form>
    </div>

    <div class="card">
      <h2 style="margin-top:0">Kategori Menu</h2>
      <form onsubmit="addCategory(event)" class="row" style="gap:6px">
        <input id="newCatName" type="text" placeholder="Nama kategori baru..." style="margin:0;flex:1">
        <button type="submit" class="btn s">+ Tambah</button>
      </form>
      <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap">${catChips}</div>
    </div>

    <div class="card tw">
      <div class="row sp" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
        <h2 style="margin:0">Daftar Menu (${filteredMenu.length})</h2>
        <input type="search" placeholder="Cari menu..." value="${esc(state.manageSearch)}" style="max-width:220px;margin:0" oninput="state.manageSearch=this.value; render();">
      </div>
      <div class="row" style="margin-bottom:10px;gap:6px;flex-wrap:wrap">${filterCatBtns}</div>
      <table>
        <thead>
          <tr><th>Menu & Stok</th><th class="n">Harga</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${menuRows || '<tr><td colspan="3" class="mut">Belum ada menu.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  const laporanOnlyHtml = `
    <div class="card">
      <div class="row sp" style="flex-wrap:wrap;gap:8px">
        <div>
          <h2 style="margin:0">Kelola Laporan Keuangan & Arus Kas</h2>
          <div class="mut">Pisahkan Kas Masuk per metode bayar, Kas Keluar per pos biaya, Laba Rugi, dan Stok</div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <select onchange="state.reportPeriod=this.value; saveLocalState(); render();" style="width:auto;margin:0">
            <option value="semua" ${state.reportPeriod === 'semua' ? 'selected' : ''}>Semua Waktu</option>
            <option value="hari_ini" ${state.reportPeriod === 'hari_ini' ? 'selected' : ''}>Hari Ini</option>
            <option value="7_hari" ${state.reportPeriod === '7_hari' ? 'selected' : ''}>7 Hari Terakhir</option>
            <option value="bulan_ini" ${state.reportPeriod === 'bulan_ini' ? 'selected' : ''}>Bulan Ini</option>
          </select>
          <select onchange="state.reportType=this.value; saveLocalState(); render();" style="width:auto;margin:0">
            <option value="semua" ${state.reportType === 'semua' ? 'selected' : ''}>Laporan Lengkap</option>
            <option value="kas_arus" ${state.reportType === 'kas_arus' ? 'selected' : ''}>Kas Masuk & Kas Keluar</option>
            <option value="pemasukan" ${state.reportType === 'pemasukan' ? 'selected' : ''}>Kas Masuk per Metode</option>
            <option value="pengeluaran" ${state.reportType === 'pengeluaran' ? 'selected' : ''}>Kas Keluar / Biaya</option>
            <option value="menu_terjual" ${state.reportType === 'menu_terjual' ? 'selected' : ''}>Menu Terjual (Makanan & Minuman)</option>
            <option value="laba_rugi" ${state.reportType === 'laba_rugi' ? 'selected' : ''}>Laba Rugi</option>
            <option value="stok" ${state.reportType === 'stok' ? 'selected' : ''}>Stok & HPP</option>
          </select>
          <button type="button" class="btn s" onclick="exportReportPDF(state.reportType, state.reportPeriod)">Cetak / Unduh PDF</button>
          <button type="button" class="btn g s" onclick="exportOrdersCSV()">Export CSV</button>
        </div>
      </div>

      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:12px">
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Kas Masuk Tunai</div>
          <strong>${rp(inc.Tunai)}</strong>
        </div>
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Kas Masuk QRIS</div>
          <strong class="ok">${rp(inc.QRIS)}</strong>
        </div>
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Kas Masuk Lainnya</div>
          <strong>${rp(inc.Lainnya)}</strong>
        </div>
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Total Kas Masuk</div>
          <strong class="ok">${rp(inc.total)}</strong>
        </div>
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Total Kas Keluar</div>
          <strong class="bad">${rp(keluar)}</strong>
        </div>
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Saldo Kas Bersih</div>
          <strong class="${saldoKas >= 0 ? 'ok' : 'bad'}">${rp(saldoKas)}</strong>
        </div>
      </div>

      <div class="two" style="gap:10px;margin-top:10px">
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Omzet Penjualan</div>
          <strong>${rp(inc.total)}</strong>
          <div class="mut" style="margin-top:6px">Total HPP / COGS</div>
          <strong>${rp(hppTotal)}</strong>
        </div>
        <div class="card" style="margin:0;padding:10px">
          <div class="mut">Laba Kotor (Omzet - HPP)</div>
          <strong class="${labaKotor >= 0 ? 'ok' : 'bad'}">${rp(labaKotor)}</strong>
          <div class="mut" style="margin-top:6px">Laba Bersih (Setelah Biaya)</div>
          <strong class="${labaBersih >= 0 ? 'ok' : 'bad'}">${rp(labaBersih)}</strong>
        </div>
      </div>
    </div>

    ${(function() {
      const sold = summarizeSoldMenuByKind(ordersFiltered);
      const makeSoldTable = (titleText, arr, sumQty, sumOmzet, emptyLabel) => `
        <div class="card" style="margin:0;padding:10px">
          <h3 style="margin:0 0 8px 0">${titleText}</h3>
          <table>
            <thead>
              <tr><th>Menu</th><th class="n">Terjual</th><th class="n">Omzet</th></tr>
            </thead>
            <tbody>
              ${arr.length
                ? arr.map((row) => `
                    <tr>
                      <td><strong>${esc(row.name)}</strong></td>
                      <td class="n">${row.qty}x</td>
                      <td class="n"><strong>${rp(row.omzet)}</strong></td>
                    </tr>
                  `).join('')
                : `<tr><td colspan="3" class="mut">${emptyLabel}</td></tr>`
              }
            </tbody>
            <tfoot>
              <tr>
                <td><strong>Total</strong></td>
                <td class="n"><strong>${sumQty}x</strong></td>
                <td class="n"><strong class="ok">${rp(sumOmzet)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      `;
      return `
        <div class="card">
          <div class="row sp" style="margin-bottom:8px;flex-wrap:wrap;gap:8px">
            <div>
              <h3 style="margin:0">Laporan Menu Terjual (Makanan &amp; Minuman)</h3>
              <div class="mut">Rekap porsi terjual &amp; omzet per menu sesuai periode laporan</div>
            </div>
            <button type="button" class="btn g s" onclick="exportReportPDF('menu_terjual', state.reportPeriod)">Unduh PDF Menu Terjual</button>
          </div>
          <div class="two" style="gap:10px">
            ${makeSoldTable('Makanan Terjual', sold.makanan, sold.makananQty, sold.makananOmzet, 'Belum ada penjualan makanan.')}
            ${makeSoldTable('Minuman Terjual', sold.minuman, sold.minumanQty, sold.minumanOmzet, 'Belum ada penjualan minuman.')}
          </div>
        </div>
      `;
    })()}

    <div class="card">
      <h2 style="margin-top:0">Catat Kas Keluar / Pengeluaran Operasional</h2>
      <form onsubmit="addExpense(event)">
        <div class="two" style="gap:8px">
          <div>
            <label style="margin-top:0">Kategori pengeluaran</label>
            <select id="exCat">${expCatOptionsHtml}</select>
          </div>
          <div>
            <label style="margin-top:0">Sumber kas</label>
            <select id="exMethod">
              <option value="Tunai">Kas Tunai</option>
              <option value="QRIS / Bank">Rekening / QRIS</option>
            </select>
          </div>
        </div>
        <label>Keterangan pengeluaran</label>
        <input id="exTitle" type="text" required placeholder="Contoh: Gaji karyawan / Listrik / Es batu / Gelas plastik">
        <label>Nominal (Rp)</label>
        <input id="exAmount" type="number" min="500" step="500" required placeholder="50000">
        <button type="submit" class="btn" style="margin-top:10px">+ Simpan Kas Keluar</button>
      </form>
    </div>

    <div class="card tw">
      <h2 style="margin-top:0">Riwayat Kas Keluar (${expensesFiltered.length})</h2>
      <table>
        <thead>
          <tr><th>Keterangan</th><th class="n">Nominal</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>
          ${expenseRows || '<tr><td colspan="3" class="mut">Belum ada pengeluaran tercatat.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  const stokOnlyHtml = `
    <div class="card tw">
      <h2 style="margin-top:0">Riwayat Restock & Update HPP Average</h2>
      <table>
        <thead>
          <tr><th>Menu & Stok</th><th class="n">HPP</th></tr>
        </thead>
        <tbody>
          ${stockLogRows || '<tr><td colspan="2" class="mut">Belum ada riwayat restock. Klik tombol <b>+ Restock / HPP</b> pada daftar menu.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  const pelangganDiskonHtml = (function() {
    const custList = Array.isArray(state.customers) ? state.customers : [];
    const custRows = custList.map((c) => {
      const discText = c.discountType === 'percent' && Number(c.discountValue) > 0
        ? `${c.discountValue}%`
        : (c.discountType === 'nominal' && Number(c.discountValue) > 0 ? rp(c.discountValue) : 'Tidak ada');
      return `
        <tr>
          <td>
            <strong>${esc(c.name)}</strong>${c.group ? ` <span class="badge">${esc(c.group)}</span>` : ''}
            <div class="mut">${c.phone ? `WA: ${esc(c.phone)} • ` : ''}${c.defaultTable ? `Meja: ${esc(c.defaultTable)} • ` : ''}${esc(c.note || '')}</div>
          </td>
          <td class="n"><span class="badge">${esc(discText)}</span></td>
          <td class="n">
            <div class="row" style="justify-content:flex-end;gap:4px">
              <button type="button" class="btn g s" onclick="editCustomerModal('${esc(c.id)}')">Edit</button>
              ${c.id !== 'cust_reg' ? `<button type="button" class="btn d s" onclick="deleteCustomerItem('${esc(c.id)}')">Hapus</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const menuDiscEntries = Object.entries(state.menuDiscounts || {}).map(([mId, d]) => {
      const mObj = state.menu.find((x) => x.id === mId);
      if (!mObj || !d || d.type === 'none' || !(Number(d.value) > 0)) return '';
      return `
        <div class="row sp" style="padding:6px 8px;border:1px solid var(--ln);border-radius:8px;margin-bottom:6px">
          <div><strong>${esc(mObj.name)}</strong> <span class="badge">${d.type === 'percent' ? `${d.value}%` : rp(d.value)}</span></div>
          <button type="button" class="btn d s" onclick="removeMenuDiscount('${esc(mId)}')">Hapus</button>
        </div>
      `;
    }).filter(Boolean).join('');

    const catDiscEntries = Object.entries(state.categoryDiscounts || {}).map(([catName, d]) => {
      if (!d || d.type === 'none' || !(Number(d.value) > 0)) return '';
      return `
        <div class="row sp" style="padding:6px 8px;border:1px solid var(--ln);border-radius:8px;margin-bottom:6px">
          <div><strong>${esc(catName)}</strong> <span class="badge">${d.type === 'percent' ? `${d.value}%` : rp(d.value)}</span></div>
          <button type="button" class="btn d s" onclick="removeCategoryDiscount(${JSON.stringify(catName)})">Hapus</button>
        </div>
      `;
    }).filter(Boolean).join('');

    const gd = state.globalDiscount || DEFAULT_GLOBAL_DISCOUNT;
    const menuOpts = state.menu.map((m) => `<option value="${esc(m.id)}">${esc(m.name)} (${rp(m.price)})</option>`).join('');

    return `
      <div class="card">
        <h2 style="margin-top:0">Tambah Pelanggan Baru</h2>
        <form onsubmit="addCustomerItem(event)">
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:0">Nama pelanggan</label>
              <input id="cstName" type="text" required placeholder="Contoh: Mas Bagas / Komunitas Kopi">
            </div>
            <div>
              <label style="margin-top:0">No. HP / WA</label>
              <input id="cstPhone" type="text" placeholder="08xxxxxxxxxx">
            </div>
          </div>
          <div class="two" style="gap:8px">
            <div>
              <label>Meja favorit</label>
              <input id="cstTable" type="text" placeholder="Contoh: 02 / Lesehan 1">
            </div>
            <div>
              <label>Catatan</label>
              <input id="cstNote" type="text" placeholder="Contoh: Member / Langganan">
            </div>
          </div>
          <div class="two" style="gap:8px">
            <div>
              <label>Jenis diskon khusus pelanggan</label>
              <select id="cstDiscType">
                <option value="none">Tanpa Diskon Khusus</option>
                <option value="percent">Persen (%)</option>
                <option value="nominal">Nominal (Rp)</option>
              </select>
            </div>
            <div>
              <label>Nilai diskon khusus</label>
              <input id="cstDiscVal" type="number" min="0" step="any" value="0">
            </div>
          </div>
          <button type="submit" class="btn" style="margin-top:10px">+ Simpan Pelanggan</button>
        </form>
      </div>

      <div class="card tw">
        <h2 style="margin-top:0">Daftar Pelanggan (${custList.length})</h2>
        <button type="button" class="btn s" onclick="openCustomerGroupModal()">Grup Pelanggan & Promo</button>
        <table>
          <thead>
            <tr><th>Pelanggan</th><th class="n">Diskon</th><th class="n">Aksi</th></tr>
          </thead>
          <tbody>
            ${custRows || '<tr><td colspan="3" class="mut">Belum ada pelanggan.</td></tr>'}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2 style="margin-top:0">1. Diskon Per Menu</h2>
        <form onsubmit="saveMenuDiscount(event)">
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:0">Pilih menu</label>
              <select id="mdMenuId">${menuOpts}</select>
            </div>
            <div>
              <label style="margin-top:0">Tipe diskon</label>
              <select id="mdType">
                <option value="percent">Persen (%)</option>
                <option value="nominal">Nominal (Rp)</option>
                <option value="none">Nonaktif / Hapus</option>
              </select>
            </div>
          </div>
          <label>Nilai diskon</label>
          <input id="mdVal" type="number" min="0" step="any" value="10">
          <button type="submit" class="btn s" style="margin-top:8px">Simpan Diskon Menu</button>
        </form>
        <div style="margin-top:10px">${menuDiscEntries || '<div class="mut">Belum ada diskon per menu aktif.</div>'}</div>
      </div>

      <div class="card">
        <h2 style="margin-top:0">2. Diskon Per Kategori</h2>
        <form onsubmit="saveCategoryDiscount(event)">
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:0">Pilih kategori</label>
              <select id="cdCat">${catOptions}</select>
            </div>
            <div>
              <label style="margin-top:0">Tipe diskon</label>
              <select id="cdType">
                <option value="percent">Persen (%)</option>
                <option value="nominal">Nominal (Rp)</option>
                <option value="none">Nonaktif / Hapus</option>
              </select>
            </div>
          </div>
          <label>Nilai diskon</label>
          <input id="cdVal" type="number" min="0" step="any" value="10">
          <button type="submit" class="btn s" style="margin-top:8px">Simpan Diskon Kategori</button>
        </form>
        <div style="margin-top:10px">${catDiscEntries || '<div class="mut">Belum ada diskon per kategori aktif.</div>'}</div>
      </div>

      <div class="card">
        <h2 style="margin-top:0">3. Diskon Keseluruhan Transaksi (Promo / Event)</h2>
        <form onsubmit="saveGlobalDiscountSetting(event)">
          <label style="margin-top:0">Nama promo / diskon keseluruhan</label>
          <input id="gdLabel" type="text" value="${esc(gd.label || 'Diskon Keseluruhan')}" placeholder="Contoh: Promo Akhir Pekan">
          <div class="two" style="gap:8px">
            <div>
              <label>Tipe diskon</label>
              <select id="gdType">
                <option value="none" ${gd.type === 'none' ? 'selected' : ''}>Tidak Aktif</option>
                <option value="percent" ${gd.type === 'percent' ? 'selected' : ''}>Persen (%)</option>
                <option value="nominal" ${gd.type === 'nominal' ? 'selected' : ''}>Nominal (Rp)</option>
              </select>
            </div>
            <div>
              <label>Nilai diskon</label>
              <input id="gdVal" type="number" min="0" step="any" value="${Number(gd.value) || 0}">
            </div>
          </div>
          <button type="submit" class="btn s" style="margin-top:8px">Simpan Diskon Keseluruhan</button>
        </form>
        <div class="mut" style="margin-top:8px">
          *Jenis ke-4 (<b>Diskon Khusus Pelanggan</b>) diatur langsung per pelanggan pada tabel di atas dan otomatis berlaku saat pelanggan dipilih di kasir.
        </div>
      </div>
    `;
  })();

  const bahanResepHtml = (function() {
    const ingRows = (state.ingredients || []).map((ing) => {
      const low = Number(ing.stock || 0) <= Number(ing.minStock || 0);
      return `
        <tr>
          <td colspan="2" style="padding:9px 4px">
            <strong>${esc(ing.name)}</strong> ${low ? '<span class="bad">(Stok Menipis)</span>' : ''}
            <div class="mut">Stok: <b>${Number(ing.stock || 0)} ${esc(ing.unit)}</b> (Min: ${Number(ing.minStock || 0)}) • Modal: <b>${rp(ing.costPerUnit)}/${esc(ing.unit)}</b></div>
            <div class="ing-act">
              <button type="button" class="btn s" onclick="restockIngredientModal('${esc(ing.id)}')">+ Restock</button>
              <button type="button" class="btn g s" onclick="adjustIngredientStockModal('${esc(ing.id)}')">Sesuaikan</button>
              <button type="button" class="btn d s" onclick="deleteIngredientItem('${esc(ing.id)}')">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const recipeMenuRows = (state.menu || []).map((m) => {
      const rec = getRecipeForMenu(m.id);
      const rCost = calcRecipeCost(m.id);
      const summary = rec.length
        ? rec.map((r) => {
            const ig = state.ingredients.find((x) => x.id === r.ingredientId);
            return `${ig?.name || '?'}: ${r.qty} ${ig?.unit || ''}`;
          }).join(', ')
        : 'Belum diatur (memakai HPP manual)';
      return `
        <tr>
          <td>
            <strong>${esc(m.name)}</strong>
            <div class="mut">${esc(summary)}</div>
          </td>
          <td class="n"><strong>${rCost !== null ? rp(rCost) : rp(m.cost || 0)}</strong></td>
          <td class="n"><button type="button" class="btn g s" onclick="editRecipeModal('${esc(m.id)}')">Atur Resep</button></td>
        </tr>
      `;
    }).join('');

    return `
      <div class="card">
        <h2 style="margin-top:0">Tambah Bahan Baku</h2>
        <form onsubmit="addIngredientItem(event)">
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:0">Nama bahan baku</label>
              <input id="ingName" type="text" required placeholder="Contoh: Biji Kopi Arabika / Susu Cair">
            </div>
            <div>
              <label style="margin-top:0">Satuan</label>
              <input id="ingUnit" type="text" required value="gram" placeholder="gram / ml / butir / pcs">
            </div>
          </div>
          <div class="three" style="gap:8px">
            <div>
              <label>Stok awal</label>
              <input id="ingStock" type="number" min="0" step="any" value="1000">
            </div>
            <div>
              <label>Harga per satuan (Rp)</label>
              <input id="ingCost" type="number" min="0" step="any" value="100">
            </div>
            <div>
              <label>Batas stok minimum</label>
              <input id="ingMin" type="number" min="0" step="any" value="200">
            </div>
          </div>
          <button type="submit" class="btn" style="margin-top:10px">+ Simpan Bahan Baku</button>
        </form>
      </div>

      <div class="card">
        <div class="tools-row">
          <button type="button" class="btn s" onclick="bulkOpnameModal()">Opname Massal</button>
          <button type="button" class="btn g s" onclick="openOptionRecipeModal()">Resep per Opsi</button>
          <button type="button" class="btn g s" onclick="checkCloudSync()">Cek Sinkron</button>
        </div>
      </div>

      <div class="card tw">
        <h2 style="margin-top:0">Stok & Harga Bahan Baku (${(state.ingredients || []).length})</h2>
        <table>
          <thead>
            <tr><th colspan="2">Bahan Baku</th></tr>
          </thead>
          <tbody>
            ${ingRows || '<tr><td colspan="2" class="mut">Belum ada bahan baku.</td></tr>'}
          </tbody>
        </table>
      </div>

      <div class="card tw">
        <h2 style="margin-top:0">Resep & Kalkulasi HPP Otomatis Per Menu</h2>
        <table>
          <thead>
            <tr><th>Menu & Komposisi</th><th class="n">HPP Resep</th><th class="n">Aksi</th></tr>
          </thead>
          <tbody>
            ${recipeMenuRows || '<tr><td colspan="3" class="mut">Belum ada menu.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  })();

  const printerHtml = (function() {
    const roleLabels = {
      tagihan: 'Cetak Tagihan / Struk Kasir',
      dapur: 'Printer Dapur (Makanan)',
      bar: 'Printer Meja Bar (Minuman)',
      pesanan: 'Tiket Pesanan Umum'
    };
    const pRows = (state.printers || []).map((p) => `
      <tr>
        <td>
          <strong>${esc(p.name)}</strong> ${p.enabled === false ? '<span class="bad">(Nonaktif)</span>' : '<span class="ok">(Aktif)</span>'} ${p.connected ? '<span class="ok">• Terhubung BT</span>' : ''}
          <div class="mut">Kertas: <b>${esc(p.paperWidth || '58mm')}</b> • Koneksi: ${esc(p.connection || 'Bluetooth / USB')}</div>
          <div style="margin-top:4px">
            <select style="width:auto;margin:0;padding:4px 8px;font-size:12px" onchange="updatePrinterRole('${esc(p.id)}', this.value)">
              <option value="tagihan" ${p.role === 'tagihan' ? 'selected' : ''}>Cetak Tagihan / Struk</option>
              <option value="dapur" ${p.role === 'dapur' ? 'selected' : ''}>Printer Dapur (Makanan)</option>
              <option value="bar" ${p.role === 'bar' ? 'selected' : ''}>Printer Meja Bar (Minuman)</option>
              <option value="pesanan" ${p.role === 'pesanan' ? 'selected' : ''}>Tiket Pesanan Umum</option>
            </select>
          </div>
          ${(p.role === 'dapur' || p.role === 'bar') ? `
            <div style="margin-top:8px">
              <div class="mut" style="margin-bottom:4px"><b>Kategori yang dicetak di printer ini:</b></div>
              <div class="chipsw" style="margin:4px 0">
                ${(state.categories || []).map((c, ci) => {
                  const on = getPrinterCategories(p).includes(c);
                  return `<button type="button" class="btn s ${on ? '' : 'g'}" style="min-height:40px" onclick="togglePrinterCategory('${esc(p.id)}', ${ci})">${on ? '✓ ' : ''}${esc(c)}</button>`;
                }).join('')}
              </div>
              <div class="mut">${getPrinterCategories(p).length ? 'Hanya item dari kategori bertanda ✓ yang dicetak di printer ini.' : 'Belum ada yang dipilih: sistem menebak dari nama menu (bisa tercampur). Pilih kategori agar pasti.'}</div>
            </div>` : ''}
        </td>
        <td class="n">
          <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
            <button type="button" class="btn ${p.connected ? 'g' : ''} s" onclick="toggleReconnectPrinter('${esc(p.id)}')">${p.connected ? 'Putuskan BT' : 'Sambung BT'}</button>
            <button type="button" class="btn g s" style="min-height:44px;font-size:14px;font-weight:800;padding:8px 16px" onclick="testPrintBluetoothPrinter('${esc(p.id)}')">🖨 Test Cetak</button>
            <button type="button" class="btn g s" onclick="repairBluetoothPrinter('${esc(p.id)}')">Ganti Perangkat</button>
            <button type="button" class="btn g s" onclick="togglePrinterDevice('${esc(p.id)}')">${p.enabled === false ? 'Aktifkan' : 'Nonaktifkan'}</button>
            <button type="button" class="btn d s" onclick="deletePrinterDevice('${esc(p.id)}')">Hapus</button>
          </div>
        </td>
      </tr>
    `).join('');

    const recentPrints = (state.printLogs || []).slice(0, 8).map((pl) => `
      <div class="row sp" style="padding:6px 0;border-bottom:1px dashed var(--ln)">
        <div><strong>${esc(pl.orderId)}</strong> • ${esc(pl.station)}<div class="mut">${esc(pl.printers)}</div></div>
        <span class="mut">${esc(new Date(pl.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }))}</span>
      </div>
    `).join('');

    return `
      <div class="card">
        <h2 style="margin-top:0">Pengaturan Printer Dapur, Meja Bar & Struk</h2>
        <div class="mut" style="margin-bottom:8px">Atur printer terpisah untuk <b>Printer Dapur</b> (makanan), <b>Meja Bar</b> (minuman), dan <b>Struk / Tagihan</b>.</div>
        <form onsubmit="addPrinterDevice(event)">
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:0">Nama printer</label>
              <input id="prName" type="text" required placeholder="Contoh: Thermal Dapur / Bar 58mm">
            </div>
            <div>
              <label style="margin-top:0">Fungsi / Pos cetak</label>
              <select id="prRole">
                <option value="dapur">Printer Dapur (Makanan)</option>
                <option value="bar">Printer Meja Bar (Minuman)</option>
                <option value="tagihan">Cetak Tagihan / Struk</option>
                <option value="pesanan">Tiket Pesanan Umum</option>
              </select>
            </div>
          </div>
          <div class="two" style="gap:8px">
            <div>
              <label>Ukuran kertas</label>
              <select id="prPaper">
                <option value="58mm">58mm</option>
                <option value="80mm">80mm</option>
              </select>
            </div>
            <div>
              <label>Tipe koneksi</label>
              <select id="prConn">
                <option value="Bluetooth">Bluetooth</option>
                <option value="LAN / Wi-Fi">LAN / Wi-Fi</option>
                <option value="USB / Browser">USB / Browser</option>
              </select>
            </div>
          </div>
          <button type="submit" class="btn" style="margin-top:10px">+ Tambah Printer</button>
        </form>
      </div>

      <div class="card tw">
        <h2 style="margin-top:0">Daftar Printer (${(state.printers || []).length})</h2>
        <table>
          <thead>
            <tr><th>Printer & Pos</th><th class="n">Aksi</th></tr>
          </thead>
          <tbody>
            ${pRows || '<tr><td colspan="2" class="mut">Belum ada printer terdaftar.</td></tr>'}
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2 style="margin-top:0">Log Cetak Tiket Terakhir</h2>
        ${recentPrints || '<div class="mut">Belum ada riwayat cetak tiket.</div>'}
      </div>
    `;
  })();

  const tokoOutletHtml = (function() {
    const activeOut = getActiveOutlet();
    const outletsList = Array.isArray(state.outlets) && state.outlets.length ? state.outlets : DEFAULT_OUTLETS;
    const outletRows = outletsList.map((o) => {
      const isCur = o.id === activeOut?.id;
      const bkt = state.outletData?.[o.id] || {};
      const ordCount = Array.isArray(bkt.orders) ? bkt.orders.length : (isCur ? state.orders.length : 0);
      const menuCount = Array.isArray(bkt.menu) ? bkt.menu.length : (isCur ? state.menu.length : 0);
      return `
        <tr>
          <td>
            <strong>${esc(o.name)}</strong> ${isCur ? '<span class="ok">(Outlet Aktif)</span>' : ''}
            <div class="mut">${o.address ? `${esc(o.address)} • ` : ''}${menuCount} menu • ${ordCount} transaksi</div>
          </td>
          <td class="n">
            <div class="row" style="justify-content:flex-end;gap:4px;flex-wrap:wrap">
              ${!isCur ? `<button type="button" class="btn s" onclick="switchActiveOutlet('${esc(o.id)}')">Pakai Outlet</button>` : ''}
              ${outletsList.length > 1 ? `<button type="button" class="btn d s" onclick="deleteOutletItem('${esc(o.id)}')">Hapus</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="card">
        <div class="row sp" style="flex-wrap:wrap;gap:8px">
          <div>
            <h2 style="margin:0">Multi-Outlet &amp; Sinkronisasi Server</h2>
            <div class="mut">Outlet aktif: <strong>${esc(activeOut?.name || "D'PAWIRO Pusat")}</strong>${state.lastSyncAt ? ` • Sync terakhir: ${esc(new Date(state.lastSyncAt).toLocaleTimeString('id-ID'))}` : ''}</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="btn g s" onclick="syncFromFirestore(false)">Tarik Data Server</button>
            <button type="button" class="btn s" onclick="syncToFirestore(false)">Kirim ke Server</button>
          </div>
        </div>
        <form onsubmit="addOutletItem(event)" style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--ln)">
          <h3 style="margin:0 0 6px 0">Tambah Outlet Baru</h3>
          <div class="two" style="gap:8px">
            <div>
              <label style="margin-top:0">Nama outlet baru</label>
              <input id="outName" type="text" required placeholder="Contoh: D'PAWIRO Cabang Seturan">
            </div>
            <div>
              <label style="margin-top:0">Mode data awal outlet</label>
              <select id="outInitMode">
                <option value="empty">Outlet Baru Kosong (transaksi &amp; stok mulai dari 0)</option>
                <option value="copy_menu">Salin Daftar Menu &amp; Resep (transaksi &amp; stok mulai dari 0)</option>
              </select>
            </div>
          </div>
          <div class="two" style="gap:8px">
            <div>
              <label>Alamat outlet</label>
              <input id="outAddr" type="text" placeholder="Alamat cabang...">
            </div>
            <div>
              <label>No. HP / WA outlet</label>
              <input id="outPhone" type="text" placeholder="08xxxxxxxxxx">
            </div>
          </div>
          <button type="submit" class="btn s" style="margin-top:10px">+ Buat Outlet Baru</button>
        </form>
        <div class="tw" style="margin-top:10px">
          <table>
            <thead>
              <tr><th>Outlet</th><th class="n">Aksi</th></tr>
            </thead>
            <tbody>${outletRows}</tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-top:0">Pengaturan Struk &amp; Toko</h2>
        <form onsubmit="saveStoreSettings(event)">
          <label style="margin-top:0">Nama usaha / outlet</label>
          <input id="stName" type="text" value="${esc(st.name || "D'PAWIRO")}">
          <label>Logo struk (URL atau upload gambar)</label>
          <input id="stLogo" type="text" value="${esc(st.logo || '')}" placeholder="https://... atau pilih file gambar di bawah" oninput="if(typeof state!=='undefined'&&state.store){state.store.logo=this.value.trim(); if(typeof writeLogoBackupV273==='function') writeLogoBackupV273(state.store.logo); if(typeof writeStoreBackupV275==='function') writeStoreBackupV275(state.store);}">
          <input type="file" accept="image/*" style="margin-top:6px" onchange="handleStoreLogoFile(event)">
          ${st.logo ? `<div class="row" style="margin-top:8px;gap:8px;align-items:center"><img src="${esc(st.logo)}" alt="Logo" style="height:44px;width:44px;object-fit:contain;border:1px solid var(--ln);border-radius:6px"><button type="button" class="btn d s" onclick="if(document.getElementById('stLogo'))document.getElementById('stLogo').value=''; state.store.logo=''; writeLogoBackupV273(''); writeStoreBackupV275(state.store); saveLocalState(); render(); toast('Logo dihapus');">Hapus Logo</button></div>` : ''}
          <label>Alamat</label>
          <input id="stAddr" type="text" value="${esc(st.address || '')}">
          <label>No. HP / WA</label>
          <input id="stPhone" type="text" value="${esc(st.phone || '')}">
          <div class="two" style="gap:8px">
            <div>
              <label>TikTok</label>
              <input id="stTiktok" type="text" value="${esc(st.tiktok || '')}" placeholder="@dpawiro">
            </div>
            <div>
              <label>Instagram</label>
              <input id="stInstagram" type="text" value="${esc(st.instagram || '')}" placeholder="@dpawiro">
            </div>
          </div>
          <div class="two" style="gap:8px">
            <div>
              <label>Pajak / PB1 (%)</label>
              <input id="stTax" type="number" min="0" max="100" step="0.5" value="${Number(st.taxPct) || 0}">
            </div>
            <div>
              <label>Service Charge (%)</label>
              <input id="stService" type="number" min="0" max="100" step="0.5" value="${Number(st.servicePct) || 0}">
            </div>
          </div>
          <label>Catatan kaki struk</label>
          <input id="stFooter" type="text" value="${esc(st.footer || '')}">
          <button type="submit" class="btn" style="margin-top:10px">Simpan Pengaturan Struk</button>
        </form>
      </div>

      ${renderSecuritySettingsCard()}

      <div class="card">
        <h2 style="margin-top:0">Akun, Database & Backup Data</h2>
        <div class="mut" style="margin-bottom:8px">
          Akun: <strong>${esc(state.user?.email || 'Belum masuk')}</strong> • Database: <strong>${esc(cfg?.projectId || 'Belum diatur')}</strong>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="btn g s" onclick="dbM()">Atur Firebase</button>
          <button type="button" class="btn g s" onclick="exportBackupJSON()">Backup JSON</button>
          <label class="btn g s" style="margin:0;cursor:pointer">
            Restore JSON
            <input type="file" accept="application/json" style="display:none" onchange="importBackupJSON(event)">
          </label>
          <button type="button" class="btn g s" onclick="logout()">Keluar Akun</button>
          <button type="button" class="btn d s" onclick="resetOrdersOnly()">Reset Riwayat &amp; Kas Keluar</button>
          <button type="button" class="btn d s" onclick="openFreshStartModal()">Mulai dari Nol</button>
        </div>
      </div>
    `;
  })();

  let activeSectionHtml = menuOnlyHtml;
  if (subTab === 'laporan') activeSectionHtml = laporanOnlyHtml;
  else if (subTab === 'pelanggan_diskon') activeSectionHtml = pelangganDiskonHtml;
  else if (subTab === 'stok') activeSectionHtml = stokOnlyHtml;
  else if (subTab === 'bahan_resep') activeSectionHtml = bahanResepHtml;
  else if (subTab === 'printer') activeSectionHtml = printerHtml;
  else if (subTab === 'toko_outlet') activeSectionHtml = tokoOutletHtml;

  return `
    ${subNav}
    ${activeSectionHtml}
  `;
}

function renderMobileBar() {
  const bar = document.getElementById('bar');
  const btn = document.getElementById('barb');
  if (!bar || !btn) return;
  const count = state.cart.reduce((x, y) => x + y.qty, 0);
  if (state.tab !== 'kasir' || state.mobileCartView || count <= 0 || !isMobileKasirScreen()) {
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'block';
  btn.innerHTML = `🛒 ${count} item &nbsp;•&nbsp; ${rp(cartTotal())} &nbsp;→&nbsp; Lihat Pesanan`;
  btn.onclick = () => setMobileCartView(true);
}

function render() {
  if (typeof normalizePrinterConnFlags === 'function') normalizePrinterConnFlags();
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
  updateAuthGate();
}

(function () {
  let lastMob = null;
  let tmr = null;
  window.addEventListener('resize', () => {
    clearTimeout(tmr);
    tmr = setTimeout(() => {
      const now = window.innerWidth <= 700;
      if (lastMob === null) { lastMob = now; return; }
      if (now !== lastMob) { lastMob = now; if (typeof render === 'function') render(); }
    }, 150);
  });
  lastMob = window.innerWidth <= 700;
})();

window.addEventListener('DOMContentLoaded', async () => {
  applyTheme();
  const lgForm = document.querySelector('#lg form');
  if (lgForm) {
    lgForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      login();
    });
  }
  const lgBtn = document.querySelector('#lg button[type="submit"]');
  if (lgBtn && !lgBtn.closest('form')) {
    lgBtn.addEventListener('click', (ev) => {
      ev.preventDefault();
      login();
    });
  }
  render();
  await openIDB();
  await initFirebase();
});

restoreOrders();
window.addEventListener('online', () => { syncToFirestore().catch(() => {}); });
