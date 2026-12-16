/* D'PAWIRO Kasir - app.js */
const CFG_KEY = 'dpawiro_firebase_config_v1';
const STATE_KEY = 'dpawiro_kasir_state_v1';
const THEME_KEY = 'dpawiro_kasir_theme_v1';
const DB_NAME = 'dpawiro_kasir_db';
const DB_VER = 1;

const DEFAULT_MENU = [
  { id: 'm1', name: 'Kopi Susu Pawiro', cat: 'Kopi', price: 18000, stock: 50 },
  { id: 'm2', name: 'Kopi Hitam Tubruk', cat: 'Kopi', price: 12000, stock: 50 },
  { id: 'm3', name: 'Es Teh Kampul', cat: 'Minuman', price: 8000, stock: 60 },
  { id: 'm4', name: 'Sego Ndok Pawiro', cat: 'Makanan', price: 15000, stock: 30 },
  { id: 'm5', name: 'Pisang Goreng Krispi', cat: 'Camilan', price: 12000, stock: 25 }
];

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
        menu: Array.isArray(parsed.menu) && parsed.menu.length ? parsed.menu : DEFAULT_MENU.slice(),
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        payMethod: parsed.payMethod || 'Tunai',
        cashReceived: parsed.cashReceived || '',
        customer: parsed.customer || '',
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        user: parsed.user || null
      };
    }
  } catch (_) {}
  return {
    tab: 'kasir',
    cat: 'Semua',
    search: '',
    menu: DEFAULT_MENU.slice(),
    cart: [],
    payMethod: 'Tunai',
    cashReceived: '',
    customer: '',
    orders: [],
    user: null
  };
}

function saveLocalState() {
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
  return 'Rp' + Number(n || 0).toLocaleString('id-ID');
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

async function syncFromFirestore() {
  if (!FB.db || !state.user) return;
  try {
    const snap = await FB.db.collection('dpawiro_kasir').doc('main').get();
    if (snap.exists) {
      const data = snap.data() || {};
      if (Array.isArray(data.menu) && data.menu.length) state.menu = data.menu;
      if (Array.isArray(data.orders) && data.orders.length) state.orders = data.orders;
      saveLocalState();
      render();
    }
  } catch (_) {}
}

async function syncToFirestore() {
  if (!FB.db || !state.user) return;
  try {
    await FB.db.collection('dpawiro_kasir').doc('main').set({
      menu: state.menu,
      orders: state.orders,
      updatedAt: new Date().toISOString(),
      updatedBy: state.user.email || state.user.uid
    }, { merge: true });
  } catch (_) {}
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
      Tempel isi <b>firebaseConfig</b> dari Firebase Console (Project settings → Your apps → Web app). Cukup sekali di tiap perangkat. Setelah itu muncul layar login.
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

function addToCart(id) {
  const item = state.menu.find((x) => x.id === id);
  if (!item) return;
  const existing = state.cart.find((x) => x.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ id: item.id, name: item.name, price: Number(item.price) || 0, qty: 1 });
  }
  saveLocalState();
  renderCart();
  renderMobileBar();
}

function changeQty(id, delta) {
  const idx = state.cart.findIndex((x) => x.id === id);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  saveLocalState();
  renderCart();
  renderMobileBar();
}

function clearCart() {
  state.cart = [];
  state.cashReceived = '';
  state.customer = '';
  saveLocalState();
  renderCart();
  renderMobileBar();
}

function cartTotal() {
  return state.cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);
}

async function processPayment() {
  const total = cartTotal();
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
    customer: (state.customer || 'Pelanggan').trim(),
    method: state.payMethod,
    items: state.cart.map((x) => ({ ...x })),
    total,
    cash,
    change: Math.max(0, cash - total)
  };

  state.orders.unshift(order);
  for (const line of state.cart) {
    const m = state.menu.find((x) => x.id === line.id);
    if (m && typeof m.stock === 'number') {
      m.stock = Math.max(0, m.stock - line.qty);
    }
  }

  state.cart = [];
  state.cashReceived = '';
  state.customer = '';
  saveLocalState();
  await syncToFirestore();
  render();
  showReceipt(order.id);
  toast('Transaksi berhasil disimpan');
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

  openModal(`
    <div style="text-align:center;margin-bottom:10px">
      <h2 style="margin:0">D'PAWIRO Kasir</h2>
      <div class="mut">${esc(ord.id)} • ${esc(dt)}</div>
      <div class="mut">Pelanggan: ${esc(ord.customer)} • ${esc(ord.method)}</div>
    </div>
    <div>${rows}</div>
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
    <div class="row np" style="margin-top:14px;justify-content:flex-end">
      <button type="button" class="btn g s" onclick="cm()">Tutup</button>
      <button type="button" class="btn s" onclick="window.print()">Cetak Struk</button>
    </div>
  `);
}

function addMenuItem(e) {
  e.preventDefault();
  const name = (document.getElementById('mnName')?.value || '').trim();
  const cat = (document.getElementById('mnCat')?.value || 'Umum').trim();
  const price = Number(document.getElementById('mnPrice')?.value || 0);
  const stock = Number(document.getElementById('mnStock')?.value || 0);
  if (!name || price <= 0) {
    toast('Nama menu dan harga wajib diisi');
    return;
  }
  state.menu.push({
    id: 'm_' + Date.now(),
    name,
    cat,
    price,
    stock: Math.max(0, stock)
  });
  saveLocalState();
  syncToFirestore();
  render();
  toast('Menu ditambahkan');
}

async function deleteMenuItem(id) {
  state.menu = state.menu.filter((x) => x.id !== id);
  saveLocalState();
  await syncToFirestore();
  render();
  toast('Menu dihapus');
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
    `<button type="button" class="tab ${state.tab === key ? 'on' : ''}" onclick="setTab('${key}')">${label}</button>`
  ).join('');

  hd.innerHTML = `
    <b>D'PAWIRO Kasir</b>
    ${tabHtml}
    <span style="margin-left:auto"></span>
    <button type="button" class="tab f0" onclick="toggleTheme()">${theme === 'dark' ? 'Terang' : 'Gelap'}</button>
    <button type="button" class="tab f0" onclick="logout()">Keluar</button>
  `;
}

function renderKasir() {
  const cats = ['Semua', ...Array.from(new Set(state.menu.map((x) => x.cat || 'Umum')))];
  const catButtons = cats.map((c) =>
    `<button type="button" class="btn s ${state.cat === c ? '' : 'g'}" onclick="state.cat=${JSON.stringify(c)}; saveLocalState(); render();">${esc(c)}</button>`
  ).join('');

  const q = (state.search || '').trim().toLowerCase();
  const filtered = state.menu.filter((item) => {
    const matchCat = state.cat === 'Semua' || (item.cat || 'Umum') === state.cat;
    const matchQ = !q || item.name.toLowerCase().includes(q) || (item.cat || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const menuCards = filtered.map((item) => `
    <button type="button" class="pr" onclick="addToCart('${esc(item.id)}')">
      <span class="badge">${esc(item.cat || 'Menu')}</span>
      <b>${esc(item.name)}</b>
      <span class="ok" style="font-weight:700">${rp(item.price)}</span>
      <span class="mut">Stok: ${Number(item.stock ?? 0)}</span>
    </button>
  `).join('');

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
            <button type="button" onclick="changeQty('${esc(it.id)}', -1)">-</button>
            <span>${it.qty}</span>
            <button type="button" onclick="changeQty('${esc(it.id)}', 1)">+</button>
          </div>
        </div>
      `).join('')
    : `<div class="mut" style="padding:12px 0">Belum ada item di keranjang.</div>`;

  const total = cartTotal();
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
    <div class="row sp" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--ln)">
      <strong>Total</strong>
      <span class="tot">${rp(total)}</span>
    </div>
    <label>Nama pelanggan / meja</label>
    <input type="text" placeholder="Opsional" value="${esc(state.customer)}" oninput="state.customer=this.value; saveLocalState();">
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
  const omzet = state.orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const rows = state.orders.map((o) => `
    <tr>
      <td><strong>${esc(o.id)}</strong><div class="mut">${esc(new Date(o.time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }))}</div></td>
      <td>${esc(o.customer || '-')}<div class="mut">${esc(o.method)}</div></td>
      <td class="n"><strong>${rp(o.total)}</strong></td>
      <td class="n"><button type="button" class="btn g s" onclick="showReceipt('${esc(o.id)}')">Struk</button></td>
    </tr>
  `).join('');

  return `
    <div class="card">
      <div class="row sp">
        <div>
          <div class="mut">Total Transaksi (${state.orders.length})</div>
          <div class="tot">${rp(omzet)}</div>
        </div>
        <button type="button" class="btn g s" onclick="syncFromFirestore()">Sinkronkan</button>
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

function renderKelola() {
  const cfg = getSavedFirebaseConfig();
  const menuRows = state.menu.map((m) => `
    <tr>
      <td><strong>${esc(m.name)}</strong><div class="mut">${esc(m.cat || 'Umum')} • Stok ${Number(m.stock ?? 0)}</div></td>
      <td class="n">${rp(m.price)}</td>
      <td class="n"><button type="button" class="btn d s" onclick="deleteMenuItem('${esc(m.id)}')">Hapus</button></td>
    </tr>
  `).join('');

  return `
    <div class="card">
      <h2 style="margin-top:0">Koneksi & Akun</h2>
      <div class="mut">Akun: <strong>${esc(state.user?.email || 'Tidak masuk')}</strong></div>
      <div class="mut" style="margin-top:4px">Proyek Firebase: <strong>${esc(cfg?.projectId || 'Belum diatur')}</strong></div>
      <div class="row" style="margin-top:10px;flex-wrap:wrap">
        <button type="button" class="btn g s" onclick="dbM()">Sambungkan database (Firebase)</button>
        <button type="button" class="btn d s" onclick="logout()">Keluar</button>
      </div>
    </div>
    <div class="card">
      <h2 style="margin-top:0">Tambah Menu</h2>
      <form onsubmit="addMenuItem(event)">
        <label style="margin-top:0">Nama menu</label>
        <input id="mnName" type="text" required placeholder="Contoh: Kopi Gula Aren">
        <label>Kategori</label>
        <input id="mnCat" type="text" value="Kopi">
        <label>Harga (Rp)</label>
        <input id="mnPrice" type="number" min="500" step="500" required placeholder="15000">
        <label>Stok awal</label>
        <input id="mnStock" type="number" min="0" step="1" value="20">
        <button type="submit" class="btn" style="margin-top:12px">Simpan Menu</button>
      </form>
    </div>
    <div class="card tw">
      <h2 style="margin-top:0">Daftar Menu (${state.menu.length})</h2>
      <table>
        <thead>
          <tr><th>Menu</th><th class="n">Harga</th><th class="n">Aksi</th></tr>
        </thead>
        <tbody>${menuRows}</tbody>
      </table>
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

window.addEventListener('resize', renderMobileBar);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

(async function boot() {
  applyTheme();
  await openIDB();
  await initFirebase();
  updateAuthGate();
  render();
})();
