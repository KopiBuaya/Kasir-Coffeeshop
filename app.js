window.addEventListener("error", function (ev) {
  var el = document.getElementById("t");
  if (el && ev && ev.message) {
    el.textContent = "Error: " + ev.message;
    el.style.display = "block";
    clearTimeout(el._h);
    el._h = setTimeout(function () {
      el.style.display = "none";
    }, 3500);
  }
});

(function () {
  try {
    var th = localStorage.getItem("kasirkopi_theme");
    if (th === "dark" || th === "light") document.documentElement.setAttribute("data-theme", th);
  } catch (e) {}
  var c = window.FIREBASE_CONFIG;
  if (!(c && c.apiKey)) {
    try {
      var l = JSON.parse(localStorage.getItem("kasirkopi_fbcfg"));
      if (l && l.apiKey) window.FIREBASE_CONFIG = c = l;
    } catch (e) {}
  }
  if (c && c.apiKey) {
    ["app", "auth", "firestore"].forEach(function (n) {
      var s = document.createElement("script");
      s.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-" + n + "-compat.js";
      s.async = false;
      document.head.appendChild(s);
    });
  }
})();

window.IDB = {
  db: null,
  ok: false,
  open: function () {
    return new Promise(function (res) {
      try {
        if (!window.indexedDB) return res(false);
        var r = indexedDB.open("dpawiro-kasir", 1);
        r.onupgradeneeded = function () {
          r.result.createObjectStore("kv");
        };
        r.onsuccess = function () {
          IDB.db = r.result;
          IDB.ok = true;
          res(true);
        };
        r.onerror = function () {
          res(false);
        };
        r.onblocked = function () {
          res(false);
        };
      } catch (e) {
        res(false);
      }
    });
  },
  get: function (k) {
    return new Promise(function (res, rej) {
      try {
        var q = IDB.db.transaction("kv").objectStore("kv").get(k);
        q.onsuccess = function () {
          res(q.result);
        };
        q.onerror = function () {
          rej(q.error);
        };
      } catch (e) {
        rej(e);
      }
    });
  },
  set: function (k, v) {
    return new Promise(function (res, rej) {
      try {
        var t = IDB.db.transaction("kv", "readwrite");
        t.objectStore("kv").put(v, k);
        t.oncomplete = function () {
          res();
        };
        t.onerror = t.onabort = function () {
          rej(t.error);
        };
      } catch (e) {
        rej(e);
      }
    });
  },
  del: function (k) {
    return new Promise(function (res, rej) {
      try {
        var t = IDB.db.transaction("kv", "readwrite");
        t.objectStore("kv").delete(k);
        t.oncomplete = function () {
          res();
        };
        t.onerror = t.onabort = function () {
          rej(t.error);
        };
      } catch (e) {
        rej(e);
      }
    });
  }
};

window.stSet = function (k, v) {
  if (IDB.ok) return IDB.set(k, v);
  try {
    localStorage.setItem(k, v);
  } catch (e) {}
  return Promise.resolve();
};

window.stDel = function (k) {
  try {
    localStorage.removeItem(k);
  } catch (e) {}
  return IDB.ok ? IDB.del(k).catch(function () {}) : Promise.resolve();
};

window.__boot = (async function () {
  var OID = "utama";
  try {
    OID = localStorage.getItem("kasirkopi_outlet") || "utama";
  } catch (e) {}
  var K = OID == "utama" ? "kasirkopi_v1" : "kasirkopi_v1_" + OID,
    v = null,
    old = null;
  try {
    old = localStorage.getItem(K);
  } catch (e) {}
  try {
    if (await IDB.open()) {
      v = await IDB.get(K);
      if (v == null && old) {
        await IDB.set(K, old);
        if ((await IDB.get(K)) === old) {
          v = old;
          try {
            localStorage.removeItem(K);
          } catch (e) {}
        } else {
          IDB.ok = false;
          v = old;
        }
      }
    } else v = old;
  } catch (e) {
    IDB.ok = false;
    v = old;
  }
  window.__SJ = v;
})();

const OID = (() => {
  try {
    return localStorage.getItem("kasirkopi_outlet") || "utama";
  } catch (e) {
    return "utama";
  }
})();
const K = OID == "utama" ? "kasirkopi_v1" : "kasirkopi_v1_" + OID;
let S = null;
const DEV = (() => {
  try {
    let d = localStorage.getItem("kasirkopi_dev");
    if (!d) {
      d = Math.random().toString(36).slice(2, 4).toUpperCase();
      localStorage.setItem("kasirkopi_dev", d);
    }
    return d;
  } catch (e) {
    return "XX";
  }
})();
try {
  S = window.__SJ ? JSON.parse(window.__SJ) : null;
} catch (e) {
  S = null;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

var SEEDED = !S || !Array.isArray(S.ing) || !Array.isArray(S.prod);
if (SEEDED) {
  S = {
    ing: [
      { id: "i1", n: "Biji kopi", u: "gram", st: 5000, cost: 250, min: 1000 },
      { id: "i2", n: "Susu cair", u: "ml", st: 10000, cost: 20, min: 2000 },
      { id: "i3", n: "Sirup gula aren", u: "ml", st: 2000, cost: 30, min: 500 },
      { id: "i4", n: "Bubuk cokelat", u: "gram", st: 1000, cost: 150, min: 300 },
      { id: "i5", n: "Cup + tutup", u: "pcs", st: 200, cost: 700, min: 50 }
    ],
    prod: [
      { id: "p1", n: "Espresso", price: 18000, disc: 0, oh: 1500, rec: [{ i: "i1", q: 18 }, { i: "i5", q: 1 }], vgrp: [], vrec: {} },
      { id: "p2", n: "Latte", price: 28000, disc: 0, oh: 1500, rec: [{ i: "i1", q: 18 }, { i: "i2", q: 150 }, { i: "i5", q: 1 }], vgrp: ["suhu", "gula"], vrec: {} },
      { id: "p3", n: "Kopi Susu Gula Aren", price: 25000, disc: 10, oh: 1500, rec: [{ i: "i1", q: 18 }, { i: "i2", q: 100 }, { i: "i3", q: 20 }, { i: "i5", q: 1 }], vgrp: ["suhu", "gula"], vrec: {} },
      { id: "p4", n: "Es Cokelat", price: 26000, disc: 0, oh: 1500, rec: [{ i: "i4", q: 30 }, { i: "i2", q: 150 }, { i: "i5", q: 1 }], vgrp: ["gula"], vrec: {} }
    ],
    bills: [],
    sales: [],
    cash: [],
    mov: [],
    cart: { items: [], disc: 0, bill: null, type: "Dine in" }
  };
}
if (SEEDED && OID != "utama") {
  S.ing = [];
  S.prod = [];
}

S.bills = S.bills || [];
S.sales = S.sales || [];
S.cash = S.cash || [];
S.mov = S.mov || [];
S.shop = Object.assign(
  {
    n: "D'PAWIRO COFFEE",
    logo: "",
    a: "Alamat coffeeshop",
    tel: "",
    ig: "",
    tt: "",
    tax: 0,
    f: "Terima kasih, sampai jumpa lagi!"
  },
  S.shop || {}
);
S.prCfg = Object.assign(
  {
    width: 32,
    autoRc: false,
    autoTix: false
  },
  S.prCfg || {}
);
S.cust = S.cust || [];
S.ev = S.ev || [];
S.cart = S.cart || { items: [], disc: 0, bill: null, type: "Dine in" };

const APP_V = "2.4",
  SCHEMA = 1;
(function () {
  if (S.shop.n == "Kopi Saya") S.shop.n = "D'PAWIRO COFFEE";
  S.shop.logo = S.shop.logo || "";
  S.shop.tel = S.shop.tel || "";
  S.shop.ig = S.shop.ig || "";
  S.shop.tt = S.shop.tt || "";
  S.shop.tax = +S.shop.tax || 0;
  S.v = SCHEMA;
})();

let lsT = null,
  NOSAVE = false,
  wr = Promise.resolve();
const lsWarn = () => {
  if (!lsWarn.w || Date.now() - lsWarn.w > 15000) {
    lsWarn.w = Date.now();
    try {
      toast("PERINGATAN: data gagal disimpan di perangkat ini. Segera Backup data (Kelola).");
    } catch (x) {}
  }
};
const lsLocal = () => {
  try {
    localStorage.setItem(K, JSON.stringify(S));
  } catch (e) {
    lsWarn();
  }
};
function flushNow() {
  clearTimeout(lsT);
  if (NOSAVE) return Promise.resolve();
  if (!IDB.ok) {
    lsLocal();
    return Promise.resolve();
  }
  let str;
  try {
    str = JSON.stringify(S);
  } catch (e) {
    lsWarn();
    return wr;
  }
  wr = wr.then(() => IDB.set(K, str)).catch(lsWarn);
  return wr;
}
const lsv = () => {
  if (IDB.ok) {
    clearTimeout(lsT);
    lsT = setTimeout(flushNow, 400);
  } else lsLocal();
};
const save = () => {
  lsv();
  if (typeof push === "function") push();
};
addEventListener("pagehide", () => {
  flushNow();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState == "hidden") flushNow();
});

const $ = (s) => document.querySelector(s);
const R = (n) => (n < 0 ? "-" : "") + "Rp" + Math.abs(Math.round(n || 0)).toLocaleString("id-ID");
const N = (n) => (Math.round(n * 10) / 10).toLocaleString("id-ID");
const E = (s) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ing = (id) => S.ing.find((i) => i.id == id),
  prod = (id) => S.prod.find((p) => p.id == id);

const VDEF = {
  suhu: { label: "Suhu", opts: ["Panas", "Dingin"] },
  gula: { label: "Level Gula", opts: ["Manis", "Sedang", "Less Sugar"] },
  pedas: { label: "Level Pedas", opts: ["Pedas", "Sedang", "Tidak Pedas"] },
  masak: { label: "Cara Masak", opts: ["Goreng", "Rebus"] }
};
const getProdVarGroups = (p) => {
  if (!p) return [];
  const out = [];
  (p.vgrp || []).forEach((gk) => {
    if (VDEF[gk]) out.push({ key: gk, label: VDEF[gk].label, opts: VDEF[gk].opts });
  });
  (p.cvars || []).forEach((cv) => {
    if (cv && cv.label && Array.isArray(cv.opts) && cv.opts.length) {
      out.push({ key: cv.id, label: cv.label, opts: cv.opts });
    }
  });
  return out;
};
const hasVariants = (p) => getProdVarGroups(p).length > 0;
const vKey = (pid, vars) =>
  pid +
  (vars && Object.keys(vars).length
    ? "::" +
      Object.entries(vars)
        .sort()
        .map((x) => x[0] + "=" + x[1])
        .join("|")
    : "");
const vText = (vars) => (vars && Object.keys(vars).length ? " (" + Object.values(vars).join(", ") + ")" : "");

const varExtraPrice = (p, vars) => {
  if (!vars || !p || !p.vprice) return 0;
  let extra = 0;
  Object.entries(vars).forEach(([gk, opt]) => {
    extra += +(p.vprice[gk] && p.vprice[gk][opt]) || 0;
  });
  return extra;
};

const bahan = (p, vars) => {
  if (!p) return 0;
  let b = (p.rec || []).reduce((a, r) => a + (ing(r.i) ? ing(r.i).cost * r.q : 0), 0);
  if (vars && p.vrec)
    Object.entries(vars).forEach(([gk, opt]) => {
      ((p.vrec[gk] && p.vrec[gk][opt]) || []).forEach((r) => {
        if (ing(r.i)) b += ing(r.i).cost * r.q;
      });
    });
  return Math.max(0, b);
};
const hpp = (p, vars) => bahan(p, vars) + (+(p && p.oh) || 0);
const net = (p, m, vars) => {
  if (!p) return 0;
  return ((m && p.mp > 0 ? p.mp : p.price) + varExtraPrice(p, vars)) * (1 - (p.disc || 0) / 100);
};
const METODE = ["Tunai", "QRIS", "Debit", "Transfer", "Online"];
const ONLINE_APPS = ["GrabFood", "GoFood", "ShopeeFood"];

let tab = "kasir",
  per = "today",
  ed = null,
  sp = {},
  kf = "Semua",
  q0 = "";
function go(t) {
  if (PROT.includes(t) && pinOn() && !unlocked) return pinM(t);
  if (t == "kasir") unlocked = false;
  tab = t;
  render();
}
function toast(s) {
  const t = $("#t");
  if (!t) return;
  t.textContent = s;
  t.style.display = "block";
  clearTimeout(toast.h);
  toast.h = setTimeout(() => {
    t.style.display = "none";
  }, 2400);
}
function mod(h) {
  $("#mb").innerHTML = h;
  $("#m").classList.add("on");
}
function cm() {
  $("#m").classList.remove("on");
}

function getTheme() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function setTheme(mode, reopenKelola) {
  const next = mode === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("kasirkopi_theme", next);
  } catch (e) {}
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.setAttribute("content", next === "dark" ? "#1c0f12" : "#c8102e");
  render();
  if (reopenKelola) kelolaM();
  toast(next === "dark" ? "Tema Gelap aktif" : "Tema Terang aktif");
}
function toggleTheme(reopenKelola) {
  setTheme(getTheme() === "dark" ? "light" : "dark", !!reopenKelola);
}

function render() {
  const btCount = Object.keys(bt).length;
  const isDark = getTheme() === "dark";
  const themeLabel = isDark ? "☀️ Terang" : "🌙 Gelap";
  $("#hd").innerHTML =
    tab == "kasir"
      ? `<b style="flex:1">${E(S.shop.n)}</b>
       <button class="tab bd" onclick="toggleTheme(false)" title="Ganti Tema Gelap / Terang">${themeLabel}</button>
       <button class="tab bd" onclick="outletM()" title="Pilih / tambah outlet">📍 ${E(outName())}</button>
       <button class="tab bd" onclick="btM()" title="Printer Bluetooth">🖨️ Printer${btCount ? " (" + btCount + ")" : ""}</button>
       <button class="tab bd" onclick="shopM()" title="Pengaturan Struk & Pajak">🧾 Struk</button>
       <button class="tab on" onclick="kelolaM()">Kelola</button>`
      : `<button class="tab on" onclick="go('kasir')">← Kasir</button><b>${
          { menu: "Menu &amp; HPP", stok: "Stok bahan", lap: "Laporan", pel: "Pelanggan &amp; diskon" }[tab]
        }</b><span style="flex:1"></span><button class="tab bd" onclick="toggleTheme(false)" title="Ganti Tema Gelap / Terang">${themeLabel}</button>`;
  $("#v").innerHTML = { kasir: vKasir, menu: vMenu, stok: vStok, lap: vLap, pel: vPel }[tab]();
  const n = S.cart.items.reduce((a, i) => a + i.q, 0);
  $("#bar").style.display = tab == "kasir" && n ? "block" : "none";
  $("#barb").textContent = n + " item · " + R(cartTotal());
}

const sub = (items, m = memOn()) =>
  items.reduce((a, i) => a + (prod(i.pid) ? net(prod(i.pid), m, i.vars) * i.q : 0), 0);
const calcTotals = (st, discTotal) => {
  const afterDisc = Math.max(0, st - (+discTotal || 0));
  const taxPct = +S.shop.tax || 0;
  const taxAmt = taxPct > 0 ? Math.round((afterDisc * taxPct) / 100) : 0;
  return { afterDisc, taxPct, taxAmt, grand: afterDisc + taxAmt };
};
const cartTotal = () => {
  const st = sub(S.cart.items);
  const discTotal = Math.round((st * autoD().pct) / 100) + (+S.cart.disc || 0);
  return calcTotals(st, discTotal).grand;
};

function setOrderType(t) {
  S.cart.type = t;
  save();
  render();
}

function resetCartAfterPay() {
  var keepType = ty();
  S.cart = { items: [], disc: 0, bill: null, type: keepType, note: "", cust: null };
}

function vKasir() {
  const c = S.cart,
    st = sub(c.items),
    a = autoD();
  const discTotal = Math.round((st * a.pct) / 100) + (+c.disc || 0);
  const { taxPct, taxAmt, grand } = calcTotals(st, discTotal);

  return (
    bkB() +
    lowB() +
    `<div class="two"><div><h2 style="margin-top:4px">Menu</h2><input id="qs" placeholder="Cari menu…" value="${E(
      q0
    )}" oninput="q0=this.value;render();const e=$('#qs');e.focus();e.setSelectionRange(e.value.length,e.value.length)" style="margin-bottom:8px"><div class="row" style="margin-bottom:8px">${[
      "Semua",
      "Minuman",
      "Makanan",
      "Biji kopi"
    ]
      .map(
        (x) =>
          `<button class="btn ${kf == x ? "" : "g"} s" onclick="kf='${x}';render()">${x}</button>`
      )
      .join("")}</div><div class="grid">` +
    S.prod
      .filter(
        (p) =>
          (kf == "Semua" || (p.k || "Minuman") == kf) &&
          p.n.toLowerCase().includes(q0.trim().toLowerCase())
      )
      .map(
        (p) =>
          `<button class="pr" onclick="add('${p.id}')"><b>${E(p.n)}</b>${stB(p)}${
            p.disc ? `<s>${R(p.price)}</s> ` : ""
          }<span>${R(net(p, memOn()))}</span>${p.disc ? ` <span class="ok">-${p.disc}%</span>` : ""}${
            hasVariants(p) ? `<div><span class="badge">+ Varian</span></div>` : ""
          }</button>`
      )
      .join("") +
    `</div></div><div id="cart"><h2 style="margin-top:4px">Pesanan${
      c.bill ? ` · ${E(S.bills.find((b) => b.id == c.bill)?.name || "")}` : ""
    }</h2><div class="card">
    <label style="margin-top:0">Jenis layanan</label>
    <div class="row" style="margin-bottom:8px">
      <button class="btn ${ty() == "Dine in" ? "" : "g"} s" onclick="setOrderType('Dine in')">🍽️ Dine in</button>
      <button class="btn ${ty() == "Take away" ? "" : "g"} s" onclick="setOrderType('Take away')">🛍️ Take away</button>
    </div>
    <input placeholder="${
      ty() == "Dine in" ? "No. meja / nama pelanggan" : "Nama pemesan / catatan bungkus"
    }" value="${E(c.note || "")}" oninput="S.cart.note=this.value;save()" style="margin-bottom:8px">
    <div class="row" style="margin-bottom:10px"><select onchange="S.cart.cust=this.value||null;save();render()"><option value="">Pelanggan umum</option>${S.cust
      .map(
        (x) => `<option value="${x.id}" ${c.cust == x.id ? "selected" : ""}>${E(x.n)}</option>`
      )
      .join("")}</select><button class="btn g s f0" onclick="custM()">+ Pelanggan</button></div>` +
    (c.items.length
      ? c.items
          .map((i) => {
            const p = prod(i.pid),
              k = i.key || i.pid;
            if (!p) return "";
            return `<div class="ln"><div>${E(p.n)}<span class="ok">${E(
              vText(i.vars)
            )}</span><div class="mut">${R(net(p, memOn(), i.vars))}</div></div><div class="qty"><button onclick="chg('${k}',-1)">−</button>${
              i.q
            }<button onclick="chg('${k}',1)">+</button></div><b>${R(
              net(p, memOn(), i.vars) * i.q
            )}</b></div>`;
          })
          .join("") +
        `<div class="ln"><span>Subtotal</span><span>${R(st)}</span></div>
      ${
        a.pct
          ? `<div class="ln"><span>${E(a.l)} (${a.pct}%)</span><span>-${R(
              Math.round((st * a.pct) / 100)
            )}</span></div>`
          : ""
      }
      <div class="ln"><span>Diskon pesanan (Rp)</span><input type="number" min="0" style="width:110px;text-align:right" value="${
        c.disc || ""
      }" onchange="S.cart.disc=Math.min(+this.value||0,${st});save();render()"></div>
      ${
        taxPct > 0
          ? `<div class="ln"><span>Pajak / PB1 (${taxPct}%)</span><span>+${R(taxAmt)}</span></div>`
          : ""
      }
      <div class="row sp" style="padding:10px 0"><span>Total (${E(
        ty()
      )})</span><span class="tot" style="text-align:right">${R(grand)}</span></div>
      <div class="row" style="margin-bottom:8px"><button class="btn g" onclick="saveBillM()">Simpan bill</button><button class="btn g" onclick="splitM()">Split bill</button></div>
      <button class="btn g" style="width:100%;margin-bottom:8px" onclick="tixM()">🖨️ Cetak pesanan Bar / Dapur</button>
      <div class="row"><button class="btn d" onclick="clearCart()">Kosongkan</button><button class="btn" onclick="payM(S.cart.items,${discTotal},resetCartAfterPay)">Bayar</button></div>`
      : `<div class="mut">Ketuk menu untuk menambah pesanan (${E(ty())}).</div>`) +
    `</div><button class="btn g" style="width:100%" onclick="billsM()">Bill tersimpan (${S.bills.length})</button></div></div>`
  );
}

const bkB = () => {
  if (S.sync || !S.sales.length) return "";
  let l = 0;
  try {
    l = +localStorage.getItem("kasirkopi_lastbackup") || 0;
  } catch (e) {}
  return Date.now() - l > 864e5
    ? `<div class="card row sp" style="margin:0 0 10px"><div><b class="warn">Data belum di-backup${
        l ? " sejak " + dts({ t: l }) : ""
      }</b><div class="mut">Data hanya ada di perangkat ini. Backup agar aman jika HP rusak atau browser dibersihkan.</div></div><button class="btn s f0" onclick="backup();render()">Backup sekarang</button></div>`
    : "";
};
const left = (p) =>
  p && p.rec && p.rec.length
    ? Math.min(
        ...p.rec.map((r) => {
          const g = ing(r.i);
          return g && r.q > 0 ? Math.floor(Math.max(0, g.st) / r.q) : Infinity;
        })
      )
    : Infinity;
const stB = (p) => {
  const l = left(p);
  return l === Infinity
    ? ""
    : l <= 0
    ? '<span class="bad mut">Stok habis</span> '
    : l <= 5
    ? `<span class="warn mut">Sisa ${l}</span> `
    : "";
};
const lowB = () => {
  const L = S.ing.filter((g) => g.st <= g.min),
    t = new Date();
  t.setHours(0, 0, 0, 0);
  const td = S.sales.filter((s) => s.t >= +t && !s.void);
  return `<div class="card row sp" style="margin:0 0 10px"><div><div class="mut">Hari ini · ${E(
    outName()
  )}</div><b>${R(td.reduce((a, s) => a + (+s.total || 0), 0))}</b> · ${td.length} transaksi</div>${
    L.length
      ? `<button class="btn g s f0 warn" onclick="go('stok')">⚠ ${L.length} bahan menipis</button>`
      : ""
  }</div>`;
};

function pickVarOpt(btn) {
  if (!window._vsel || !btn) return;
  const gk = btn.getAttribute("data-gk");
  const opt = decodeURIComponent(btn.getAttribute("data-opt") || "");
  if (gk) {
    window._vsel.sel[gk] = opt;
    renderVarModal();
  }
}
function renderVarModal() {
  if (!window._vsel) return cm();
  const { pid, sel } = window._vsel;
  const p = prod(pid);
  if (!p) return cm();
  const groups = getProdVarGroups(p);
  const curPrice = net(p, memOn(), sel);
  let h = `<h2 style="margin-top:0">${E(p.n)}</h2><div class="mut">Pilih varian menu · Harga: <b>${R(
    curPrice
  )}</b></div>`;
  groups.forEach((g) => {
    h +=
      `<label>${E(g.label)}</label><div class="row" style="flex-wrap:wrap;margin-bottom:6px">` +
      g.opts
        .map((o) => {
          const ep = +(p.vprice && p.vprice[g.key] && p.vprice[g.key][o]) || 0;
          const lbl = E(o) + (ep ? ` (${ep > 0 ? "+" : ""}${R(ep)})` : "");
          return `<button type="button" class="btn ${
            sel[g.key] == o ? "" : "g"
          } s" data-gk="${E(g.key)}" data-opt="${encodeURIComponent(
            o
          )}" onclick="pickVarOpt(this)">${lbl}</button>`;
        })
        .join("") +
      `</div>`;
  });
  h += `<div class="row" style="margin-top:14px"><button type="button" class="btn g" onclick="cm()">Batal</button><button type="button" class="btn" onclick="confirmVarAdd()">Tambah (${R(
    curPrice
  )})</button></div>`;
  mod(h);
}
function confirmVarAdd() {
  if (!window._vsel) return cm();
  const { pid, sel } = window._vsel;
  const key = vKey(pid, sel);
  const c = S.cart;
  let item = c.items.find((x) => (x.key || vKey(x.pid, x.vars)) == key);
  if (item) item.q++;
  else c.items.push({ pid, q: 1, vars: Object.assign({}, sel), key });
  save();
  cm();
  render();
}

function add(id) {
  const p = prod(id);
  if (!p) return;
  const groups = getProdVarGroups(p);
  if (groups.length) {
    const sel = {};
    groups.forEach((g) => {
      sel[g.key] = g.opts[0];
    });
    window._vsel = { pid: id, sel };
    return renderVarModal();
  }
  const c = S.cart,
    i = c.items.find((x) => x.pid == id && !x.vars);
  i ? i.q++ : c.items.push({ pid: id, q: 1 });
  const q = c.items.find((x) => x.pid == id && !x.vars).q;
  if (left(p) < q) toast("Stok bahan tidak cukup untuk " + q + " porsi");
  save();
  render();
}
function chg(id, d) {
  const c = S.cart,
    i = c.items.find((x) => (x.key || x.pid) == id);
  if (!i) return;
  i.q += d;
  if (i.q <= 0) c.items = c.items.filter((x) => x !== i);
  c.disc = Math.min(c.disc || 0, sub(c.items));
  save();
  render();
}
function clearCart() {
  S.cart = { items: [], disc: 0, bill: null, type: ty() };
  save();
  render();
}

function saveBillM() {
  const b = S.bills.find((x) => x.id == S.cart.bill);
  mod(
    `<h2 style="margin-top:0">Simpan bill (${E(
      ty()
    )})</h2><label>Nama / nomor meja</label><input id="bn" value="${E(
      b ? b.name : S.cart.note || ""
    )}" placeholder="Meja 3"><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="saveBill()">Simpan bill</button></div>`
  );
}
function saveBill() {
  const n = $("#bn").value.trim();
  if (!n) return toast("Isi nama bill dulu");
  let b = S.bills.find((x) => x.id == S.cart.bill);
  if (!b) {
    b = { id: uid() };
    S.bills.push(b);
  }
  Object.assign(b, {
    name: n,
    items: JSON.parse(JSON.stringify(S.cart.items)),
    disc: S.cart.disc || 0,
    cust: S.cart.cust || null,
    type: ty(),
    note: S.cart.note || "",
    t: Date.now()
  });
  S.cart = { items: [], disc: 0, bill: null, type: "Dine in" };
  save();
  cm();
  render();
  toast("Bill tersimpan");
}
function billsM() {
  mod(
    `<h2 style="margin-top:0">Bill tersimpan</h2>` +
      (S.bills.length
        ? S.bills
            .map(
              (b) =>
                `<div class="ln"><div><b>${E(b.name)}</b> <span class="mut">(${E(
                  b.type || "Dine in"
                )})</span><div class="mut">${b.items.reduce((a, i) => a + i.q, 0)} item · ${R(
                  Math.max(0, sub(b.items, !!b.cust) - b.disc)
                )}</div></div><div class="row f0"><button class="btn s" onclick="loadBill('${
                  b.id
                }')">Buka</button><button class="btn d s" onclick="delBill('${
                  b.id
                }')">Hapus</button></div></div>`
            )
            .join("")
        : `<div class="mut">Belum ada bill tersimpan.</div>`) +
      `<button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}
function loadBill(id) {
  if (S.cart.items.length) return toast("Simpan atau kosongkan pesanan saat ini dulu");
  const b = S.bills.find((x) => x.id == id);
  if (!b) return;
  S.cart = {
    items: JSON.parse(JSON.stringify(b.items)),
    disc: b.disc,
    bill: id,
    cust: b.cust || null,
    type: b.type || "Dine in",
    note: b.note || b.name
  };
  save();
  cm();
  render();
}
function delBill(id) {
  S.bills = S.bills.filter((b) => b.id != id);
  if (S.cart.bill == id) S.cart.bill = null;
  save();
  billsM();
  render();
}

function splitM() {
  if (!S.cart.items.length) return;
  sp = {};
  S.cart.items.forEach((i) => {
    sp[i.key || i.pid] = 0;
  });
  splitR();
}
function splitR() {
  const its = S.cart.items
    .filter((i) => (sp[i.key || i.pid] || 0) > 0)
    .map((i) => ({ pid: i.pid, q: sp[i.key || i.pid], vars: i.vars, key: i.key }));
  const s = sub(its),
    all = sub(S.cart.items),
    d = sd(s, all);
  const { taxPct, taxAmt, grand } = calcTotals(s, d);
  mod(
    `<h2 style="margin-top:0">Split bill (${E(
      ty()
    )})</h2><div class="mut">Pilih item yang dibayar sekarang oleh pelanggan ini. Sisanya tetap di pesanan.</div>` +
      S.cart.items
        .map((i) => {
          const p = prod(i.pid),
            k = i.key || i.pid,
            v = sp[k] || 0;
          if (!p) return "";
          return `<div class="ln"><span>${E(p.n + vText(i.vars))} <span class="mut">(maks ${
            i.q
          })</span></span><div class="qty"><button onclick="sp['${k}']=Math.max(0,(sp['${k}']||0)-1);splitR()">−</button>${v}<button onclick="sp['${k}']=Math.min(${
            i.q
          },(sp['${k}']||0)+1);splitR()">+</button></div></div>`;
        })
        .join("") +
      `<div class="ln"><span>Subtotal bagian ini</span><span>${R(s)}</span></div>
    <div class="ln"><span>Diskon (proporsional)</span><span>-${R(d)}</span></div>
    ${
      taxPct > 0 ? `<div class="ln"><span>Pajak (${taxPct}%)</span><span>+${R(taxAmt)}</span></div>` : ""
    }
    <div class="row sp" style="padding:10px 0"><span>Total bagian ini</span><b class="tot">${R(
      grand
    )}</b></div>
    <div class="row"><button class="btn g" onclick="cm()">Batal</button><button class="btn" ${
      its.length ? "" : "disabled"
    } onclick="splitPay()">Bayar bagian ini</button></div>`
  );
}
function splitPay() {
  const its = S.cart.items
    .filter((i) => (sp[i.key || i.pid] || 0) > 0)
    .map((i) => ({ pid: i.pid, q: sp[i.key || i.pid], vars: i.vars, key: i.key }));
  const s = sub(its),
    all = sub(S.cart.items),
    d = sd(s, all);
  payM(its, d, () => {
    its.forEach((x) => {
      const k = x.key || x.pid;
      const i = S.cart.items.find((y) => (y.key || y.pid) == k);
      if (i) i.q -= x.q;
    });
    S.cart.items = S.cart.items.filter((i) => i.q > 0);
    S.cart.disc = Math.max(
      0,
      (S.cart.disc || 0) - (all ? Math.round(((S.cart.disc || 0) * s) / all) : 0)
    );
    if (!S.cart.items.length) {
      S.bills = S.bills.filter((b) => b.id != S.cart.bill);
      S.cart = { items: [], disc: 0, bill: null, type: "Dine in" };
    } else if (S.cart.bill) {
      const b = S.bills.find((b) => b.id == S.cart.bill);
      if (b) {
        b.items = JSON.parse(JSON.stringify(S.cart.items));
        b.disc = S.cart.disc;
      }
    }
  });
}

let pm = {};
function payM(items, disc, done) {
  const st = sub(items);
  const safeDisc = +disc || 0;
  const a = autoD(),
    ap = Math.round((st * a.pct) / 100);
  const { taxPct, taxAmt, grand } = calcTotals(st, safeDisc);
  const curType = ty();
  pm = {
    items: items || [],
    disc: safeDisc,
    tax: taxAmt,
    taxPct: taxPct,
    done: done,
    tot: grand,
    m: "Tunai",
    onlineCh: "GrabFood",
    cash: "",
    type: curType,
    note: S.cart.note || (curType == "Take away" ? "Bungkus" : ""),
    dl: [a.pct ? a.l + " " + a.pct + "%" : "", safeDisc > ap ? "manual" : ""].filter(Boolean).join(" + ")
  };
  payR();
}
function payR() {
  const quickCash = [
    ...new Set(
      [
        Math.ceil(pm.tot / 10000) * 10000,
        Math.ceil(pm.tot / 20000) * 20000,
        Math.ceil(pm.tot / 50000) * 50000,
        100000
      ].filter((v) => v > pm.tot)
    )
  ]
    .sort((a, b) => a - b)
    .slice(0, 3);

  mod(
    `<h2 style="margin-top:0">Pembayaran</h2>
    <div class="row sp"><span class="mut">Total tagihan</span><span class="tot">${R(
      pm.tot
    )}</span></div>
    <label>Pilihan layanan</label>
    <div class="row">
      <button class="btn ${
        pm.type == "Dine in" ? "" : "g"
      } s" onclick="pm.type='Dine in';S.cart.type='Dine in';payR()">🍽️ Dine in</button>
      <button class="btn ${
        pm.type == "Take away" ? "" : "g"
      } s" onclick="pm.type='Take away';S.cart.type='Take away';payR()">🛍️ Take away</button>
    </div>
    <label>${
      pm.type == "Dine in" ? "No. meja / nama pelanggan" : "Nama pemesan / keterangan"
    }</label>
    <input value="${E(pm.note)}" oninput="pm.note=this.value;S.cart.note=this.value" placeholder="${
      pm.type == "Dine in" ? "Meja 3 / Budi" : "Bungkus - Budi"
    }">
    <label>Metode pembayaran</label>
    <div class="pay">${METODE.map(
      (m) =>
        `<button class="btn g ${pm.m == m ? "on" : ""}" onclick="pm.m='${m}';payR()">${
          m == "Online" ? "🛵 Online" : m
        }</button>`
    ).join("")}</div>` +
      (pm.m == "Online"
        ? `<label>Platform pesanan online</label>
         <div class="row" style="flex-wrap:wrap;margin-bottom:6px">
           ${ONLINE_APPS.map(
             (ch) =>
               `<button class="btn ${
                 pm.onlineCh == ch ? "" : "g"
               } s" onclick="pm.onlineCh='${ch}';payR()">${ch}</button>`
           ).join("")}
         </div>
         <input value="${E(
           pm.onlineCh
         )}" oninput="pm.onlineCh=this.value" placeholder="GrabFood / GoFood / ShopeeFood / No. order">
         <div class="mut" style="margin-top:8px">Pesanan online (${E(
           pm.onlineCh || "Online"
         )}) tercatat penuh sejumlah <b>${R(pm.tot)}</b> tanpa kembalian tunai.</div>`
        : pm.m == "Tunai"
        ? `<label>Jumlah uang dibayar (Rp)</label>
           <input id="cg" type="number" inputmode="numeric" placeholder="Masukkan nominal uang diterima" value="${
             pm.cash
           }" oninput="pm.cash=this.value;$('#kb').innerHTML=cb()">
           <div class="row" style="margin-top:6px;flex-wrap:wrap">
             <button class="btn g s" onclick="pm.cash=${pm.tot};payR()">Uang pas (${R(
            pm.tot
          )})</button>
             ${quickCash
               .map(
                 (v) => `<button class="btn g s" onclick="pm.cash=${v};payR()">${R(v)}</button>`
               )
               .join("")}
           </div>
           <div class="row sp" style="margin-top:10px;padding:8px;background:var(--bg);border-radius:8px">
             <span class="mut">Kembalian</span>
             <b id="kb" style="font-size:16px">${cb()}</b>
           </div>`
        : `<div class="mut" style="margin-top:8px">Pembayaran non-tunai (${pm.m}) sejumlah <b>${R(
            pm.tot
          )}</b>.</div>`) +
      `<div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="finish()">Selesaikan</button></div>`
  );
}
const cb = () => {
  const c = (+pm.cash || 0) - (+pm.tot || 0);
  return c >= 0 ? `<span class="ok">${R(c)}</span>` : `<span class="bad">kurang ${R(-c)}</span>`;
};
function finish() {
  var safeTot = +pm.tot || 0;
  var safeDisc = +pm.disc || 0;
  var safeTax = +pm.tax || 0;
  var paidNum = +pm.cash || 0;
  if (pm.m == "Tunai" && paidNum < safeTot) return toast("Jumlah uang dibayar kurang");

  var rawItems = JSON.parse(JSON.stringify(pm.items || []));
  var its = rawItems
    .map(function (i) {
      var p = prod(i.pid);
      if (!p) return null;
      var pr = +net(p, memOn(), i.vars) || 0;
      var hpVal = +hpp(p, i.vars) || 0;
      var bhVal = +bahan(p, i.vars) || 0;
      return {
        pid: p.id,
        n: p.n + vText(i.vars),
        q: +i.q || 1,
        price: pr,
        k: p.k || "Minuman",
        hpp: hpVal,
        bahan: bhVal,
        vars: i.vars || null
      };
    })
    .filter(Boolean);

  var chTag =
    pm.m == "Online" && (pm.onlineCh || "").trim() ? " [" + (pm.onlineCh || "").trim() + "]" : "";
  var mergedNote = ((pm.note || "").trim() + chTag).trim();
  var curCustId = (S.cart && S.cart.cust) || null;
  var curCustObj = custOf(curCustId);

  var s = {
    id: uid(),
    t: Date.now(),
    items: its,
    disc: safeDisc,
    tax: safeTax,
    total: safeTot,
    m: pm.m || "Tunai",
    ch: pm.m == "Online" ? (pm.onlineCh || "").trim() : "",
    no: (S.seq = (S.seq || 0) + 1),
    no2:
      new Date().toISOString().slice(2, 10).replace(/-/g, "") +
      "-" +
      OID.slice(0, 2).toUpperCase() +
      DEV +
      "-" +
      Date.now().toString(36).slice(-3).toUpperCase(),
    type: pm.type || ty(),
    note: mergedNote,
    cid: curCustId,
    cn: (curCustObj && curCustObj.n) || "",
    dl: pm.dl || "",
    paid: pm.m == "Tunai" ? paidNum : safeTot,
    cogs: its.reduce(function (a, i) {
      return a + (+i.hpp || 0) * (+i.q || 0);
    }, 0)
  };

  var mvm = {};
  rawItems.forEach(function (i) {
    var p = prod(i.pid);
    if (!p) return;
    (p.rec || []).forEach(function (r) {
      var g = ing(r.i);
      if (g) {
        g.st -= (+r.q || 0) * (+i.q || 1);
        mvm[g.id] = (mvm[g.id] || 0) - (+r.q || 0) * (+i.q || 1);
      }
    });
    if (i.vars && p.vrec) {
      Object.entries(i.vars).forEach(function (entry) {
        var gk = entry[0],
          opt = entry[1];
        ((p.vrec[gk] && p.vrec[gk][opt]) || []).forEach(function (r) {
          var g = ing(r.i);
          if (g) {
            g.st -= (+r.q || 0) * (+i.q || 1);
            mvm[g.id] = (mvm[g.id] || 0) - (+r.q || 0) * (+i.q || 1);
          }
        });
      });
    }
  });

  s.mv = Object.entries(mvm).map(function (entry) {
    return { i: entry[0], q: entry[1] };
  });
  S.sales.push(s);
  if (typeof pm.done === "function") pm.done();
  save();
  render();
  rcM(s.id, true);
  if (S.prCfg && S.prCfg.autoRc && (bt.Struk || bt.Bar)) {
    setTimeout(function () {
      rcBt(s.id);
    }, 250);
  }
  if (S.prCfg && S.prCfg.autoTix) {
    var g = grp(rawItems);
    Object.keys(g).forEach(function (area, idx) {
      if (bt[area])
        setTimeout(function () {
          tixBtDirect(area, mergedNote, g[area]);
        }, 600 + idx * 450);
    });
  }
}

function kelolaM() {
  if (pinOn() && !unlocked) return pinM("kelola");
  var isDark = getTheme() === "dark";
  var curUser =
    (typeof FB !== "undefined" && FB && (FB.user || (FB.auth && FB.auth.currentUser))) || null;
  mod(
    `<h2 style="margin-top:0">Kelola</h2><div class="pay" style="grid-template-columns:1fr">` +
      [
        ["menu", "Menu, Varian &amp; HPP"],
        ["stok", "Stok bahan"],
        ["pel", "Pelanggan &amp; diskon"],
        ["lap", "Laporan"]
      ]
        .map(function (x) {
          return `<button class="btn g" onclick="cm();go('${x[0]}')">${x[1]}</button>`;
        })
        .join("") +
      `<button class="btn" onclick="toggleTheme(true)">Tema: ${
        isDark ? "Gelap 🌙" : "Terang ☀️"
      }</button>
    <button class="btn g" onclick="shopM()">🧾 Pengaturan struk &amp; pajak</button>
    <button class="btn g" onclick="btM()">🖨️ Printer Bluetooth</button>
    <button class="btn g" onclick="dbM()">Sambungkan database (Firebase)</button>
    <button class="btn g" onclick="syncM()">Sinkron antar perangkat</button>
    <button class="btn g" onclick="outletM()">📍 Outlet (${E(outName())})</button>
    <button class="btn g" onclick="pinSetM()">Atur PIN pemilik</button>
    <button class="btn g" onclick="backup()">Backup data (JSON)</button>
    <button class="btn d" onclick="logout()">Keluar${
      curUser && curUser.email ? " (" + E(curUser.email) + ")" : ""
    }</button>
    <div class="mut" style="text-align:center">Versi ${APP_V}</div>
    <button class="btn g" onclick="restoreM()">Pulihkan data</button></div>
    <button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}

let _shopDraft = null;
function shopM() {
  const s = S.shop;
  _shopDraft = {
    n: s.n || "",
    logo: s.logo || "",
    a: s.a || "",
    tel: s.tel || "",
    ig: s.ig || "",
    tt: s.tt || "",
    tax: s.tax || 0,
    f: s.f || ""
  };
  shopR();
}
function shopSyncDraft() {
  if (!_shopDraft || !$("#sn")) return;
  _shopDraft.n = $("#sn").value;
  _shopDraft.a = $("#sa").value;
  _shopDraft.tel = $("#stel").value;
  _shopDraft.ig = $("#sig").value;
  _shopDraft.tt = $("#stt").value;
  _shopDraft.tax = Math.max(0, Math.min(100, +$("#stax").value || 0));
  _shopDraft.f = $("#sf").value;
}
function shopLogoPick(inp) {
  shopSyncDraft();
  const f = inp.files && inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas");
      const maxW = 240,
        sc = img.width > maxW ? maxW / img.width : 1;
      cv.width = Math.max(1, Math.round(img.width * sc));
      cv.height = Math.max(1, Math.round(img.height * sc));
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      _shopDraft.logo = cv.toDataURL("image/png");
      shopR();
      toast("Logo dimuat");
    };
    img.src = r.result;
  };
  r.readAsDataURL(f);
}
function shopPreviewHtml(d) {
  return `<div style="font-family:ui-monospace,Menlo,monospace;font-size:12px;background:#fff;color:#000;border:1px dashed #999;border-radius:8px;padding:10px;margin-top:8px">
    <div style="text-align:center">
      ${
        d.logo
          ? `<img src="${d.logo}" alt="Logo" style="max-height:48px;max-width:120px;object-fit:contain;margin:0 auto 4px;display:block">`
          : ""
      }
      <b>${E(d.n || "D'PAWIRO COFFEE")}</b>
      ${d.a ? `<div>${E(d.a)}</div>` : ""}
      ${d.tel ? `<div>Telp: ${E(d.tel)}</div>` : ""}
      ${d.ig ? `<div>IG: ${E(d.ig)}</div>` : ""}
      ${d.tt ? `<div>TikTok: ${E(d.tt)}</div>` : ""}
    </div>
    <div style="border-top:1px dashed #999;margin:6px 0;padding-top:4px;display:flex;justify-content:space-between"><span>No. 261216-UTXX-001</span><span>Dine in</span></div>
    <div style="display:flex;justify-content:space-between"><span>1x Kopi Susu Gula Aren</span><span>Rp22.500</span></div>
    ${
      d.tax > 0
        ? `<div style="display:flex;justify-content:space-between"><span>Pajak (${
            d.tax
          }%)</span><span>+Rp${Math.round((22500 * d.tax) / 100).toLocaleString("id-ID")}</span></div>`
        : ""
    }
    <div style="border-top:1px dashed #999;margin-top:4px;padding-top:4px;display:flex;justify-content:space-between"><b>TOTAL</b><b>Rp${(
      22500 + Math.round((22500 * d.tax) / 100)
    ).toLocaleString("id-ID")}</b></div>
    <div style="text-align:center;margin-top:8px">${E(d.f || "")}</div>
  </div>`;
}
function shopR() {
  const d = _shopDraft;
  mod(
    `<h2 style="margin-top:0">🧾 Pengaturan struk &amp; pajak</h2>
<label>Logo coffeeshop</label>
<div class="row" style="margin-bottom:6px"><input id="slogo" type="file" accept="image/*" onchange="shopLogoPick(this)">${
      d.logo
        ? `<button class="btn d s f0" onclick="shopSyncDraft();_shopDraft.logo='';shopR()">Hapus logo</button>`
        : ""
    }</div>
<label>Nama coffeeshop</label><input id="sn" value="${E(
      d.n
    )}" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)">
<label>Alamat</label><input id="sa" value="${E(
      d.a
    )}" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)">
<div class="row">
  <div><label>Nomor telepon</label><input id="stel" type="tel" value="${E(
    d.tel
  )}" placeholder="08xxxxxxxxxx" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)"></div>
  <div><label>Pajak / PB1 (%)</label><input id="stax" type="number" min="0" max="100" step="0.5" value="${
    d.tax || 0
  }" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)"></div>
</div>
<div class="row">
  <div><label>Alamat Instagram</label><input id="sig" value="${E(
    d.ig
  )}" placeholder="@dpawiro.coffee" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)"></div>
  <div><label>Alamat TikTok</label><input id="stt" value="${E(
    d.tt
  )}" placeholder="@dpawiro.coffee" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)"></div>
</div>
<label>Pesan di bawah struk</label><input id="sf" value="${E(
      d.f
    )}" oninput="shopSyncDraft();$('#sprev').innerHTML=shopPreviewHtml(_shopDraft)">
<label>Pratinjau tampilan struk</label>
<div id="sprev">${shopPreviewHtml(d)}</div>
<div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="saveShop()">Simpan pengaturan</button></div>`
  );
}
function saveShop() {
  shopSyncDraft();
  S.shop = Object.assign({}, S.shop, {
    n: _shopDraft.n.trim() || "D'PAWIRO COFFEE",
    logo: _shopDraft.logo || "",
    a: _shopDraft.a.trim(),
    tel: _shopDraft.tel.trim(),
    ig: _shopDraft.ig.trim(),
    tt: _shopDraft.tt.trim(),
    tax: _shopDraft.tax || 0,
    f: _shopDraft.f.trim()
  });
  save();
  if (typeof pushShop === "function") pushShop();
  cm();
  render();
  toast("Pengaturan struk tersimpan");
}

const pad = (s) => s.no2 || String(s.no || "").padStart(4, "0");
const dts = (s) =>
  new Date(s.t).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

function rcHtml(s) {
  const sh = S.shop,
    tn = s.m == "Tunai",
    tot = +s.total || 0,
    dsc = +s.disc || 0,
    pd = +(s.paid ?? tot) || 0,
    tx = +s.tax || 0;
  const subGross = tot + dsc - tx;
  const contactLines = [
    sh.a ? `<div>${E(sh.a)}</div>` : "",
    sh.tel ? `<div>Telp: ${E(sh.tel)}</div>` : "",
    sh.ig ? `<div>IG: ${E(sh.ig)}</div>` : "",
    sh.tt ? `<div>TikTok: ${E(sh.tt)}</div>` : ""
  ].join("");
  return (
    `<div id="rc" style="font-family:ui-monospace,Menlo,monospace;font-size:13px"><div style="text-align:center">${
      sh.logo
        ? `<img src="${sh.logo}" alt="Logo" style="max-height:56px;max-width:140px;object-fit:contain;margin:0 auto 4px;display:block">`
        : ""
    }<b>${E(sh.n)}</b>${contactLines}</div><div class="ln"><span>No. ${pad(s)}</span><span>${dts(
      s
    )}</span></div><div class="ln" style="border:0"><span><b>${E(s.type || "Dine in")}</b>${
      s.cn ? " · " + E(s.cn) : ""
    }</span><span>${E(s.note || "")}</span></div>` +
    (s.items || [])
      .map(
        (i) =>
          `<div class="ln" style="border:0"><span>${i.q}x ${E(i.n)}</span><span>${R(
            (+i.price || 0) * (+i.q || 0)
          )}</span></div>`
      )
      .join("") +
    `<div class="ln"><span>Subtotal</span><span>${R(subGross)}</span></div>` +
    (dsc
      ? `<div class="ln" style="border:0"><span>${E(s.dl || "Diskon")}</span><span>-${R(
          dsc
        )}</span></div>`
      : "") +
    (tx ? `<div class="ln" style="border:0"><span>Pajak</span><span>+${R(tx)}</span></div>` : "") +
    `<div class="ln"><b>Total</b><b>${R(tot)}</b></div><div class="ln" style="border:0"><span>${E(
      s.m
    )}${s.ch ? " (" + E(s.ch) + ")" : ""}</span><span>${R(tn ? pd : tot)}</span></div>` +
    (tn
      ? `<div class="ln" style="border:0"><span>Kembalian</span><span>${R(pd - tot)}</span></div>`
      : "") +
    `<div style="text-align:center;margin-top:10px">${E(sh.f)}</div></div>`
  );
}
function rcM(id, nw) {
  const s = S.sales.find((x) => x.id == id);
  if (!s) return;
  mod(
    `<h2 class="np" style="margin-top:0">${nw ? "Pembayaran berhasil" : "Struk"}</h2>` +
      (s.void ? `<div class="bad np"><b>DIBATALKAN</b> · ${E(s.void.r)}</div>` : "") +
      rcHtml(s) +
      `<div class="np"><button class="btn" style="width:100%;margin-top:14px" onclick="rcBt('${id}')">🖨️ Cetak struk (Bluetooth)</button><div class="row" style="margin-top:8px"><button class="btn g" onclick="rcPdf('${id}')">Unduh PDF</button><button class="btn g" onclick="window.print()">Print Browser</button></div><button class="btn g" style="width:100%;margin-top:8px" onclick="cm()">${
        nw ? "Selesai" : "Tutup"
      }</button>${
        nw || s.void
          ? ""
          : `<button class="btn d" style="width:100%;margin-top:8px" onclick="voidM('${id}')">Batalkan transaksi</button>`
      }</div>`
  );
}

function voidM(id) {
  const s = S.sales.find((x) => x.id == id);
  if (!s) return;
  mod(
    `<h2 style="margin-top:0">Batalkan transaksi ${pad(
      s
    )}?</h2><div class="mut">Transaksi ${R(
      s.total
    )} dikeluarkan dari laporan dan stok bahan dikembalikan sesuai resep. Transaksi tetap tercatat di daftar dibatalkan.</div><label>Alasan (wajib)</label><input id="vr" placeholder="Salah input / pelanggan batal"><div class="row" style="margin-top:14px"><button class="btn g" onclick="rcM('${id}')">Kembali</button><button class="btn d" onclick="doVoid('${id}')">Ya, batalkan</button></div>`
  );
}
function doVoid(id) {
  const s = S.sales.find((x) => x.id == id),
    r = $("#vr").value.trim();
  if (!s || s.void) return;
  if (!r) return toast("Isi alasan pembatalan");
  if (s.mv) {
    s.mv.forEach((x) => {
      const g = ing(x.i);
      if (g) g.st -= x.q;
    });
  } else {
    s.items.forEach((i) => {
      const p = prod(i.pid);
      if (p)
        (p.rec || []).forEach((x) => {
          const g = ing(x.i);
          if (g) {
            g.st += x.q * i.q;
            S.mov.push({ t: Date.now(), i: g.id, q: x.q * i.q });
          }
        });
    });
  }
  s.void = {
    r,
    t: Date.now(),
    by: (typeof FB !== "undefined" && FB && FB.user && FB.user.email) || ""
  };
  save();
  cm();
  render();
  toast("Transaksi dibatalkan");
}
const voidH = () => {
  const a = S.sales.filter((s) => s.void && s.t >= since() && s.t < until());
  return a.length
    ? `<h2>Transaksi dibatalkan</h2><div class="card">` +
        a
          .map(
            (s) =>
              `<div class="ln"><div>${pad(s)} · ${R(s.total)}<div class="mut">${E(
                s.void.r
              )}${
                s.void.by ? " · " + E(s.void.by) : ""
              }</div></div><button class="btn g s f0" onclick="rcM('${
                s.id
              }')">Struk</button></div>`
          )
          .join("") +
        `</div>`
    : "";
};

function backup() {
  try {
    localStorage.setItem("kasirkopi_lastbackup", Date.now());
  } catch (e) {}
  dl(
    "backup-dpawiro-" + OID + "-" + new Date().toISOString().slice(0, 10) + ".json",
    new Blob([JSON.stringify(S)], { type: "application/json" })
  );
}
function restoreM() {
  mod(
    `<h2 style="margin-top:0">Pulihkan data</h2><div class="mut">Pilih file backup (.json). Semua data saat ini akan diganti.</div><input id="rf" type="file" accept=".json,application/json" style="margin-top:10px"><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="doRestore()">Pulihkan</button></div>`
  );
}
function doRestore() {
  const f = $("#rf").files[0];
  if (!f) return toast("Pilih file dulu");
  const r = new FileReader();
  r.onload = async () => {
    try {
      const o = JSON.parse(r.result);
      if (!Array.isArray(o.ing) || !Array.isArray(o.prod) || !Array.isArray(o.sales)) throw 0;
      S = o;
      save();
      await flushNow();
      location.reload();
    } catch (e) {
      toast("File backup tidak valid");
    }
  };
  r.readAsText(f);
}
function dl(name, blob) {
  const u = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = u;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}

function drawRc(doc, s) {
  const sh = S.shop,
    tn = s.m == "Tunai",
    tot = +s.total || 0,
    dsc = +s.disc || 0,
    pd = +(s.paid ?? tot) || 0,
    tx = +s.tax || 0;
  const subGross = tot + dsc - tx;
  let y = 8;
  const T = (t, x, al) => doc.text(String(t), x, y, { align: al || "left" });
  const LN = () => {
    doc.line(5, y, 75, y);
    y += 4;
  };
  if (sh.logo && /^data:image\/(png|jpeg|jpg|webp)/i.test(sh.logo)) {
    try {
      const fmt = /jpeg|jpg/i.test(sh.logo) ? "JPEG" : "PNG";
      doc.addImage(sh.logo, fmt, 28, y, 24, 14, undefined, "FAST");
      y += 16;
    } catch (e) {}
  }
  doc.setFont("courier", "bold");
  doc.setFontSize(11);
  T(sh.n, 40, "center");
  y += 5;
  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  [
    sh.a,
    sh.tel ? "Telp: " + sh.tel : "",
    sh.ig ? "IG: " + sh.ig : "",
    sh.tt ? "TikTok: " + sh.tt : ""
  ]
    .filter(Boolean)
    .forEach((line) => {
      doc.splitTextToSize(line, 68).forEach((l) => {
        T(l, 40, "center");
        y += 3.8;
      });
    });
  y += 1;
  LN();
  T("No. " + pad(s), 5);
  T(dts(s), 75, "right");
  y += 4;
  LN();
  T(s.type || "Dine in", 5);
  if (s.note) T(String(s.note).slice(0, 30), 75, "right");
  y += 4;
  if (s.cn) {
    T("Pelanggan: " + s.cn, 5);
    y += 4;
  }
  (s.items || []).forEach((i) => {
    doc.splitTextToSize(i.q + "x " + i.n, 44).forEach((l, k) => {
      T(l, 5);
      if (!k) T(R((+i.price || 0) * (+i.q || 0)), 75, "right");
      y += 4;
    });
  });
  LN();
  const P = (a, b, bold) => {
    doc.setFont("courier", bold ? "bold" : "normal");
    T(a, 5);
    T(b, 75, "right");
    y += 4;
  };
  P("Subtotal", R(subGross));
  if (dsc) P(String(s.dl || "Diskon").slice(0, 26), "-" + R(dsc));
  if (tx) P("Pajak", "+" + R(tx));
  P("TOTAL", R(tot), 1);
  P(s.m + (s.ch ? " (" + s.ch + ")" : ""), R(tn ? pd : tot));
  if (tn) P("Kembalian", R(pd - tot));
  y += 2;
  doc.setFont("courier", "normal");
  doc.splitTextToSize(sh.f || "", 68).forEach((l) => {
    T(l, 40, "center");
    y += 4;
  });
  return y;
}
function rcPdf(id) {
  const s = S.sales.find((x) => x.id == id),
    J = window.jspdf && window.jspdf.jsPDF;
  if (!s || !J) return toast("PDF belum siap");
  const y = drawRc(new J({ unit: "mm", format: [80, 600] }), s);
  const doc = new J({ unit: "mm", format: [80, y + 6] });
  drawRc(doc, s);
  dl("struk-" + (pad(s) || s.id) + ".pdf", doc.output("blob"));
}

let rf = "",
  rt = "",
  lapFilterM = "Semua",
  lapFilterT = "Semua";
const perLab = () =>
  ({
    today: "Hari ini",
    yest: "Kemarin",
    7: "7 hari terakhir",
    30: "30 hari terakhir",
    all: "Semua waktu",
    custom: "Rentang " + (rf || "awal") + " s/d " + (rt || "sekarang")
  }[per]);
function since() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return {
    today: +d,
    yest: +d - 864e5,
    7: +d - 6 * 864e5,
    30: +d - 29 * 864e5,
    all: 0,
    custom: rf ? +new Date(rf + "T00:00:00") : 0
  }[per];
}
function until() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return per == "yest" ? +d : per == "custom" && rt ? +new Date(rt + "T00:00:00") + 864e5 : Infinity;
}

function newRepDoc(title) {
  const J = window.jspdf && window.jspdf.jsPDF;
  if (!J) throw new Error("jsPDF tidak tersedia");
  const doc = new J({ unit: "mm", format: "a4" });
  let y = 18;
  const chk = () => {
    if (y > 280) {
      doc.addPage();
      y = 18;
    }
  };
  const H = (t) => {
    y += 3;
    chk();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(t, 15, y);
    y += 7;
    doc.setFontSize(10);
  };
  const L = (a, b, bold) => {
    chk();
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(String(a), 15, y);
    doc.text(String(b), 195, y, { align: "right" });
    y += 5.5;
  };
  const XS = [100, 130, 160, 195];
  const W = (a, bold) => {
    chk();
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(String(a[0]).slice(0, 34), 15, y);
    a.slice(1).forEach((v, k) => doc.text(String(v), XS[k], y, { align: "right" }));
    y += 5.5;
  };
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(S.shop.n + " (" + outName() + ")", 15, y);
  y += 7;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(title + " · " + perLab(), 15, y);
  y += 5;
  doc.setFontSize(9);
  doc.text("Dicetak " + dts({ t: Date.now() }), 15, y);
  y += 4;
  doc.setFontSize(10);
  return {
    doc,
    H,
    L,
    W,
    save: (slug) =>
      dl(
        "laporan-" + slug + "-" + OID + "-" + per + "-" + new Date().toISOString().slice(0, 10) + ".pdf",
        doc.output("blob")
      )
  };
}

function catPdf(cat) {
  const d = rep(),
    wt = d.wo.reduce((a, m) => a + (m.v || 0), 0);
  if (cat == "laba") {
    const r = newRepDoc("Laporan Ringkasan Laba");
    r.H("Ringkasan laba");
    r.L("Omzet kotor (" + d.sl.length + " transaksi)", R(d.om));
    if (d.tx) r.L("Pajak terkumpul (PB1/PPN)", R(d.tx));
    r.L("Omzet bersih (tanpa pajak)", R(d.omNet));
    r.L("Diskon yang diberikan", R(d.ds));
    r.L("HPP / COGS", R(d.hp));
    r.L("  di antaranya overcost", R(d.ov));
    r.L("Laba kotor", R(d.omNet - d.hp), 1);
    if (wt) {
      r.L("Kerugian stok (expired/rusak/hilang)", "-" + R(wt));
      r.L("Laba setelah kerugian stok", R(d.omNet - d.hp - wt), 1);
    }
    return r.save("ringkasan-laba");
  }
  if (cat == "cashflow") {
    const r = newRepDoc("Laporan Cash Flow");
    r.H("Cash flow");
    Object.entries(d.byM).forEach(([k, v]) => r.L("Penjualan " + k, R(v)));
    Object.entries(d.byIn).forEach(([k, v]) => r.L("Kas masuk: " + k, R(v)));
    r.L("Pembelian bahan baku", "-" + R(d.bT), 1);
    Object.entries(d.byBhn).forEach(([k, v]) => r.L("   " + k, "-" + R(v)));
    r.L("Pengeluaran selain bahan", "-" + R(d.oT), 1);
    Object.entries(d.byOps).forEach(([k, v]) => r.L("   " + k, "-" + R(v)));
    r.L("Arus kas bersih", R(d.cf), 1);
    return r.save("cash-flow");
  }
  if (cat == "inventory") {
    const r = newRepDoc("Laporan Inventory");
    r.H("Inventory");
    r.W(["Bahan", "Masuk", "Terpakai", "Stok akhir", "Nilai"], 1);
    S.ing.forEach((g) => {
      const u = d.used[g.id] || { in: 0, out: 0 };
      r.W([g.n, N(u.in), N(u.out), N(g.st) + " " + g.u, R(g.st * g.cost)]);
    });
    r.W(["Total persediaan", "", "", "", R(S.ing.reduce((a, g) => a + g.st * g.cost, 0))], 1);
    return r.save("inventory");
  }
  if (cat == "menu") {
    const r = newRepDoc("Laporan Laba per Menu");
    r.H("Laba per menu");
    r.W(["Menu", "Terjual", "Omzet", "HPP", "Laba"], 1);
    Object.entries(d.byP).forEach(([n, o]) => r.W([n, o.q, R(o.r), R(o.c), R(o.r - o.c)]));
    return r.save("laba-per-menu");
  }
  if (cat == "penyusutan") {
    const r = newRepDoc("Laporan Penyusutan Stok");
    r.H("Penyusutan stok");
    if (!d.wo.length) r.L("Status", "Tidak ada penyusutan stok pada periode ini");
    else {
      r.W(["Bahan / Alasan", "Jumlah", "Catatan", "Nilai", "Rugi"], 1);
      d.wo.forEach((m) => {
        const x = ing(m.i);
        r.W([
          (x ? x.n : "?") + " (" + (m.r || "") + ")",
          N(-m.q) + (x ? " " + x.u : ""),
          m.n || "-",
          "",
          "-" + R(m.v || 0)
        ]);
      });
      r.L("Total kerugian stok", "-" + R(wt), 1);
    }
    return r.save("penyusutan-stok");
  }
  if (cat == "layanan") {
    const r = newRepDoc("Laporan Dine In & Take Away");
    r.H("Penjualan per jenis layanan");
    const byT = {};
    d.sl.forEach((s) => {
      const t = s.type || "Dine in";
      byT[t] = (byT[t] || 0) + s.total;
    });
    Object.entries(byT).forEach(([k, v]) => r.L(k, R(v)));
    return r.save("layanan-dine-in-take-away");
  }
  return itemPdf();
}

function repPdf() {
  const d = rep(),
    r = newRepDoc("Laporan Lengkap");
  r.H("Ringkasan laba");
  r.L("Omzet (" + d.sl.length + " transaksi)", R(d.om));
  if (d.tx) r.L("Pajak terkumpul", R(d.tx));
  r.L("Diskon yang diberikan", R(d.ds));
  r.L("HPP / COGS", R(d.hp));
  r.L("  di antaranya overcost", R(d.ov));
  r.L("Laba kotor", R(d.omNet - d.hp), 1);
  const wt = d.wo.reduce((a, m) => a + (m.v || 0), 0);
  if (wt) {
    r.L("Kerugian stok (expired/rusak/hilang)", "-" + R(wt));
    r.L("Laba setelah kerugian stok", R(d.omNet - d.hp - wt), 1);
  }
  r.H("Cash flow");
  Object.entries(d.byM).forEach(([k, v]) => r.L("Penjualan " + k, R(v)));
  Object.entries(d.byIn).forEach(([k, v]) => r.L("Kas masuk: " + k, R(v)));
  r.L("Pembelian bahan baku", "-" + R(d.bT), 1);
  Object.entries(d.byBhn).forEach(([k, v]) => r.L("   " + k, "-" + R(v)));
  r.L("Pengeluaran selain bahan", "-" + R(d.oT), 1);
  Object.entries(d.byOps).forEach(([k, v]) => r.L("   " + k, "-" + R(v)));
  r.L("Arus kas bersih", R(d.cf), 1);
  r.H("Inventory");
  r.W(["Bahan", "Masuk", "Terpakai", "Stok akhir", "Nilai"], 1);
  S.ing.forEach((g) => {
    const u = d.used[g.id] || { in: 0, out: 0 };
    r.W([g.n, N(u.in), N(u.out), N(g.st) + " " + g.u, R(g.st * g.cost)]);
  });
  r.W(["Total persediaan", "", "", "", R(S.ing.reduce((a, g) => a + g.st * g.cost, 0))], 1);
  r.H("Penjualan per menu");
  r.W(["Menu", "Terjual", "Omzet", "HPP", "Laba"], 1);
  Object.entries(d.byP).forEach(([n, o]) => r.W([n, o.q, R(o.r), R(o.c), R(o.r - o.c)]));
  r.save("lengkap");
}

function chartH(sl) {
  if (!sl.length) return "";
  const h = per == "today" || per == "yest",
    ky = (d) =>
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0"),
    g = {};
  sl.forEach((s) => {
    const d = new Date(s.t),
      k = h ? d.getHours() : ky(d);
    g[k] = (g[k] || 0) + (+s.total || 0);
  });
  let ks = [];
  if (h) {
    const a = Math.min(...Object.keys(g).map(Number)),
      b = Math.max(...Object.keys(g).map(Number));
    for (let x = a; x <= b; x++) ks.push(x);
  } else {
    const a = new Date(Math.min(...sl.map((s) => s.t)));
    a.setHours(0, 0, 0, 0);
    const b = new Date(Math.max(...sl.map((s) => s.t)));
    for (let d = new Date(a); d <= b && ks.length < 90; d.setDate(d.getDate() + 1)) ks.push(ky(d));
  }
  const mx = Math.max(...ks.map((k) => g[k] || 0), 1),
    bw = 36,
    H = 150,
    W = ks.length * bw + 10;
  const bars = ks
    .map((k, i) => {
      const v = g[k] || 0,
        bh = Math.round((v / mx) * (H - 40)),
        x = i * bw + bw / 2 + 2;
      return `<rect x="${i * bw + 6}" y="${H - 18 - bh}" width="${bw - 8}" height="${bh}" rx="3" style="fill:var(--ac)"><title>${
        h ? k + ":00" : k
      } · ${R(v)}</title></rect><text x="${x}" y="${
        H - 5
      }" text-anchor="middle" font-size="9" style="fill:var(--mut)">${
        h ? k + "h" : k.slice(8) + "/" + k.slice(5, 7)
      }</text>${
        v
          ? `<text x="${x}" y="${
              H - 21 - bh
            }" text-anchor="middle" font-size="8" style="fill:var(--mut)">${
              v >= 1e6 ? N(v / 1e6) + "jt" : Math.round(v / 1000) + "k"
            }</text>`
          : ""
      }`;
    })
    .join("");
  return `<h2>Grafik omzet ${
    h ? "per jam" : "per hari"
  }</h2><div class="card tw"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik omzet">${bars}</svg></div>`;
}
const topH = (b) => {
  const a = Object.entries(b)
      .sort((x, y) => y[1].q - x[1].q)
      .slice(0, 5),
    m = Math.max(...a.map((x) => x[1].q), 1);
  return a.length
    ? `<h2>Menu terlaris</h2><div class="card">` +
        a
          .map(
            ([n, o]) =>
              `<div style="margin:6px 0"><div class="row sp"><span>${E(n)}</span><b class="f0">${
                o.q
              } terjual</b></div><div style="height:8px;border-radius:4px;background:var(--bg)"><div style="height:8px;border-radius:4px;background:var(--ac);width:${
                (o.q / m) * 100
              }%"></div></div></div>`
          )
          .join("") +
        `</div>`
    : "";
};
function sum(o, k) {
  return (
    Object.entries(o)
      .sort((a, b) => b[1] - a[1])
      .map(([n, v]) => `<div class="ln"><span>${E(n)}</span><b>${R(v)}</b></div>`)
      .join("") || `<div class="mut">Belum ada data.</div>`
  );
}
function rep() {
  const t0 = since(),
    t1 = until(),
    sl = S.sales.filter((s) => s.t >= t0 && s.t < t1 && !s.void),
    cs = S.cash.filter((c) => c.t >= t0 && c.t < t1);
  const om = sl.reduce((a, s) => a + (+s.total || 0), 0),
    tx = sl.reduce((a, s) => a + (+s.tax || 0), 0),
    omNet = om - tx;
  const hp = sl.reduce((a, s) => a + (+s.cogs || 0), 0),
    ds = sl.reduce((a, s) => a + (+s.disc || 0), 0),
    ov = sl.reduce(
      (a, s) =>
        a +
        (s.items || []).reduce((b, i) => b + ((+i.hpp || 0) - (+i.bahan || 0)) * (+i.q || 0), 0),
      0
    );
  const byM = {},
    byBhn = {},
    byOps = {},
    byIn = {},
    byP = {},
    used = {};
  sl.forEach((s) => {
    const ml = s.m == "Online" && s.ch ? "Online (" + s.ch + ")" : s.m;
    byM[ml] = (byM[ml] || 0) + (+s.total || 0);
    (s.items || []).forEach((i) => {
      const o = byP[i.n] || (byP[i.n] = { q: 0, r: 0, c: 0 });
      o.q += +i.q || 0;
      o.r += (+i.price || 0) * (+i.q || 0);
      o.c += (+i.hpp || 0) * (+i.q || 0);
    });
  });
  cs.forEach((c) => {
    const k = kd(c),
      o = k == "in" ? byIn : k == "bahan" ? byBhn : byOps,
      key = k == "bahan" ? c.note || c.cat : c.cat;
    o[key] = (o[key] || 0) + (+c.amt || 0);
  });
  S.mov
    .filter((m) => m.t >= t0 && m.t < t1)
    .forEach((m) => {
      const o = used[m.i] || (used[m.i] = { in: 0, out: 0 });
      m.q > 0 ? (o.in += m.q) : (o.out -= m.q);
    });
  sl.forEach((s) =>
    (s.mv || []).forEach((x) => {
      const o = used[x.i] || (used[x.i] = { in: 0, out: 0 });
      o.out -= x.q;
    })
  );
  const inO = Object.values(byIn).reduce((a, b) => a + b, 0),
    bT = Object.values(byBhn).reduce((a, b) => a + b, 0),
    oT = Object.values(byOps).reduce((a, b) => a + b, 0),
    outO = bT + oT,
    cf = om + inO - outO;
  const wo = S.mov.filter((m) => m.t >= t0 && m.t < t1 && m.r && m.q < 0);
  return {
    sl,
    cs,
    om,
    tx,
    omNet,
    hp,
    ds,
    ov,
    byM,
    byIn,
    byBhn,
    byOps,
    byP,
    used,
    inO,
    outO,
    bT,
    oT,
    cf,
    wo
  };
}

function vLap() {
  const { sl, cs, om, tx, omNet, hp, ds, ov, byM, byIn, byBhn, byOps, byP, used, inO, outO, bT, oT, cf } =
    rep();
  const byT = {},
    byK = {};
  sl.forEach((s) => {
    const t = s.type || "Dine in";
    byT[t] = (byT[t] || 0) + (+s.total || 0);
    (s.items || []).forEach((i) => {
      const k = i.k || "Minuman";
      byK[k] = (byK[k] || 0) + (+i.price || 0) * (+i.q || 0);
    });
  });
  const P = [
    ["today", "Hari ini"],
    ["yest", "Kemarin"],
    ["7", "7 hari"],
    ["30", "30 hari"],
    ["all", "Semua"],
    ["custom", "Rentang"]
  ];
  const catBtns = [
    ["laba", "PDF Ringkasan Laba"],
    ["cashflow", "PDF Cash Flow"],
    ["inventory", "PDF Inventory"],
    ["menu", "PDF Laba per Menu"],
    ["item", "PDF Penjualan Item"],
    ["layanan", "PDF Dine In / Take Away"],
    ["penyusutan", "PDF Penyusutan Stok"]
  ]
    .map(([k, l]) => `<button class="btn g s" onclick="catPdf('${k}')">${l}</button>`)
    .join("");

  const filteredSales = sl
    .slice()
    .reverse()
    .filter(
      (s) =>
        (lapFilterM == "Semua" || s.m == lapFilterM) &&
        (lapFilterT == "Semua" || (s.type || "Dine in") == lapFilterT)
    )
    .slice(0, 40);

  return (
    `<div class="row" style="margin:12px 0 0;flex-wrap:wrap">${P.map(
      ([k, l]) =>
        `<button class="btn ${per == k ? "" : "g"} s" onclick="per='${k}';render()">${l}</button>`
    ).join("")}</div>
${
  per == "custom"
    ? `<div class="row" style="margin-top:8px"><div><label>Dari</label><input type="date" value="${rf}" onchange="rf=this.value;render()"></div><div><label>Sampai</label><input type="date" value="${rt}" onchange="rt=this.value;render()"></div></div>`
    : ""
}
<div class="card" style="margin-top:10px"><div class="mut" style="margin-bottom:6px"><b>Unduh PDF terpisah per kategori laporan</b> (${E(
      outName()
    )})</div><div class="row" style="flex-wrap:wrap">${catBtns}</div><div style="margin-top:8px"><button class="btn s" onclick="repPdf()">Unduh laporan gabungan (PDF)</button></div></div>
<h2>Ringkasan laba</h2><div class="card"><div class="ln"><span>Omzet (${
      sl.length
    } transaksi)</span><b>${R(om)}</b></div>${
      tx ? `<div class="ln"><span class="mut">Pajak terkumpul</span><span>${R(tx)}</span></div>` : ""
    }<div class="ln"><span class="mut">Diskon yang diberikan</span><span>${R(
      ds
    )}</span></div><div class="ln"><span>HPP / COGS</span><span>${R(
      hp
    )}</span></div><div class="ln"><span class="mut">di antaranya overcost</span><span>${R(
      ov
    )}</span></div><div class="ln"><span><b>Laba kotor</b></span><b class="${
      omNet - hp < 0 ? "bad" : "ok"
    }">${R(omNet - hp)}</b></div>${woRow(omNet - hp)}</div>
${chartH(sl)}${topH(byP)}<h2>Laporan cash flow</h2><div class="card"><b>Kas masuk dari penjualan</b>${sum(
      byM
    )}<div style="height:8px"></div><b>Kas masuk lain</b>${sum(
      byIn
    )}<div style="height:8px"></div><b>Pembelian bahan baku</b>${sum(
      byBhn
    )}<div class="ln"><span class="mut">Subtotal bahan</span><b>${R(
      bT
    )}</b></div><div style="height:8px"></div><b>Pengeluaran kas selain bahan</b>${sum(
      byOps
    )}<div class="ln"><span class="mut">Subtotal non-bahan</span><b>${R(
      oT
    )}</b></div><div class="ln" style="margin-top:8px"><span><b>Arus kas bersih</b></span><b class="${
      cf < 0 ? "bad" : "ok"
    }">${R(
      cf
    )}</b></div><div class="row" style="margin-top:10px"><button class="btn g" onclick="cashM('in')">Catat kas masuk</button><button class="btn g" onclick="cashM('out')">Pengeluaran non-bahan</button></div></div>
${woH()}<h2>Laporan inventory</h2><div class="card tw"><table><tr><th>Bahan</th><th class="n">Masuk</th><th class="n">Terpakai</th><th class="n">Stok akhir</th><th class="n">Nilai</th></tr>` +
    S.ing
      .map((g) => {
        const u = used[g.id] || { in: 0, out: 0 };
        return `<tr><td>${E(g.n)}</td><td class="n">${N(u.in)}</td><td class="n">${N(
          u.out
        )}</td><td class="n ${g.st <= g.min ? "bad" : ""}">${N(g.st)} ${g.u}</td><td class="n">${R(
          g.st * g.cost
        )}</td></tr>`;
      })
      .join("") +
    `<tr><th>Total nilai persediaan</th><th></th><th></th><th></th><th class="n">${R(
      S.ing.reduce((a, g) => a + g.st * g.cost, 0)
    )}</th></tr></table></div>
${itemH(sl)}<h2>Laba per menu</h2><div class="card tw"><table><tr><th>Menu</th><th class="n">Terjual</th><th class="n">Omzet</th><th class="n">HPP</th><th class="n">Laba</th></tr>` +
    Object.entries(byP)
      .map(
        ([n, o]) =>
          `<tr><td>${E(n)}</td><td class="n">${o.q}</td><td class="n">${R(o.r)}</td><td class="n">${R(
            o.c
          )}</td><td class="n">${R(o.r - o.c)}</td></tr>`
      )
      .join("") +
    `</table></div>
<h2>Dine in / take away dan kategori</h2><div class="card"><b>Tipe pesanan</b>${sum(
      byT
    )}<div style="height:8px"></div><b>Kategori produk (sebelum diskon pesanan)</b>${sum(byK)}</div>
<h2>Transaksi</h2><div class="card">
<div class="row" style="flex-wrap:wrap;margin-bottom:8px">
  ${["Semua", "Dine in", "Take away"]
    .map(
      (t) =>
        `<button class="btn ${
          lapFilterT == t ? "" : "g"
        } s" onclick="lapFilterT='${t}';render()">${t}</button>`
    )
    .join("")}
</div>
<div class="row" style="flex-wrap:wrap;margin-bottom:10px">
  ${["Semua", ...METODE]
    .map(
      (m) =>
        `<button class="btn ${
          lapFilterM == m ? "" : "g"
        } s" onclick="lapFilterM='${m}';render()">${m}</button>`
    )
    .join("")}
</div>` +
    (filteredSales
      .map(
        (s) =>
          `<div class="ln"><div>${new Date(s.t).toLocaleString("id-ID", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
          })}<div class="mut"><b>${E(s.type || "Dine in")}</b>${
            s.note ? " · " + E(s.note) : ""
          }${s.cn ? " · " + E(s.cn) : ""}<br>${(s.items || [])
            .map((i) => i.q + "× " + E(i.n))
            .join(", ")}</div></div><div style="text-align:right"><b>${R(
            s.total
          )}</b><div class="mut">${E(s.m)}${
            s.ch ? " · " + E(s.ch) : ""
          }</div><button class="btn g s" onclick="rcM('${s.id}')">Struk</button></div></div>`
      )
      .join("") || `<div class="mut">Belum ada transaksi yang cocok.</div>`) +
    `</div>
${voidH()}<button class="btn d" onclick="resetM()">Reset semua data</button>`
  );
}

function cashM(type) {
  mod(
    `<h2 style="margin-top:0">${
      type == "in" ? "Kas masuk" : "Pengeluaran selain bahan"
    }</h2>${
      type == "out"
        ? '<div class="mut">Untuk membeli bahan baku, gunakan Restock di tab Stok.</div>'
        : ""
    }<label>Kategori</label><input id="cc" placeholder="${
      type == "in" ? "Modal awal" : "Listrik, gaji, sewa"
    }"><label>Jumlah (Rp)</label><input id="ca" type="number"><label>Catatan</label><input id="cn"><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="saveCash('${type}')">Simpan</button></div>`
  );
}
function saveCash(type) {
  const a = +$("#ca").value;
  if (!(a > 0)) return toast("Isi jumlah");
  S.cash.push({
    id: uid(),
    t: Date.now(),
    type,
    kind: type == "out" ? "ops" : "in",
    cat: $("#cc").value.trim() || "Lainnya",
    note: $("#cn").value,
    amt: a
  });
  save();
  cm();
  render();
}
function resetM() {
  mod(
    `<h2 style="margin-top:0">Reset semua data?</h2><div class="mut">Semua menu, stok, bill, dan transaksi di outlet ini akan kembali ke data contoh. Tindakan ini tidak bisa dibatalkan.</div><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn d" onclick="NOSAVE=true;clearTimeout(lsT);stDel(K).then(()=>location.reload())">Reset data</button></div>`
  );
}

var rk = "Semua";
const KATS = ["Minuman", "Makanan", "Biji kopi"];
function itemGroups(sl) {
  const m = {};
  sl.forEach((s) =>
    (s.items || []).forEach((i) => {
      const k = i.k || "Minuman",
        o = m[k + "|" + i.n] || (m[k + "|" + i.n] = { n: i.n, k, q: 0, r: 0, c: 0 });
      o.q += +i.q || 0;
      o.r += (+i.price || 0) * (+i.q || 0);
      o.c += (+i.hpp || 0) * (+i.q || 0);
    })
  );
  const rows = Object.values(m).sort((a, b) => b.q - a.q);
  return [...new Set([...KATS, ...rows.map((r) => r.k)])]
    .filter((k) => rk == "Semua" || rk == k)
    .map((k) => ({ k, rows: rows.filter((r) => r.k == k) }))
    .filter((g) => g.rows.length);
}
const sm = (a) =>
  a.reduce((x, r) => ({ q: x.q + r.q, r: x.r + r.r, c: x.c + r.c }), { q: 0, r: 0, c: 0 });
function itemH(sl) {
  const G = itemGroups(sl),
    all = sm(G.flatMap((g) => g.rows)),
    b = (t) => `<td class="n"><b>${t}</b></td>`;
  return (
    `<h2>Penjualan per item</h2><div class="row" style="flex-wrap:wrap;margin-bottom:8px">${[
      "Semua",
      ...KATS
    ]
      .map((k) => `<button class="btn ${rk == k ? "" : "g"} s" onclick="rk='${k}';render()">${k}</button>`)
      .join("")}</div><div class="card tw"><table><tr><th>Item</th><th class="n">Terjual</th><th class="n">Omzet</th><th class="n">Laba</th></tr>` +
    (G.map((g) => {
      const t = sm(g.rows);
      return (
        `<tr><th colspan="4">${E(g.k)}</th></tr>` +
        g.rows
          .map(
            (r) =>
              `<tr><td>${E(r.n)}</td><td class="n">${r.q}</td><td class="n">${R(
                r.r
              )}</td><td class="n">${R(r.r - r.c)}</td></tr>`
          )
          .join("") +
        `<tr><td><b>Subtotal ${E(g.k)}</b></td>${b(t.q)}${b(R(t.r))}${b(R(t.r - t.c))}</tr>`
      );
    }).join("") ||
      `<tr><td colspan="4" class="mut">Belum ada penjualan pada periode ini.</td></tr>`) +
    (G.length > 1
      ? `<tr><td><b>Total</b></td>${b(all.q)}${b(R(all.r))}${b(R(all.r - all.c))}</tr>`
      : "") +
    `</table></div><div class="mut" style="margin-bottom:8px">Omzet per item sebelum diskon pesanan.</div><button class="btn g" onclick="itemPdf()">Unduh laporan item (PDF)</button>`
  );
}
function itemPdf() {
  const { sl } = rep(),
    G = itemGroups(sl),
    J = window.jspdf && window.jspdf.jsPDF;
  if (!J) return toast("PDF belum siap");
  const doc = new J({ unit: "mm", format: "a4" });
  let y = 18;
  const L = (a, q, r, l, bd) => {
    if (y > 280) {
      doc.addPage();
      y = 18;
    }
    doc.setFont("helvetica", bd ? "bold" : "normal");
    doc.text(String(a).slice(0, 44), 15, y);
    doc.text(String(q), 115, y, { align: "right" });
    doc.text(String(r), 155, y, { align: "right" });
    doc.text(String(l), 195, y, { align: "right" });
    y += 5.5;
  };
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(S.shop.n + " (" + outName() + ")", 15, y);
  y += 7;
  doc.setFontSize(11);
  doc.text("Penjualan per item - " + perLab() + (rk != "Semua" ? " - " + rk : ""), 15, y);
  y += 8;
  doc.setFontSize(10);
  L("Item", "Terjual", "Omzet", "Laba", 1);
  G.forEach((g) => {
    y += 2;
    L(g.k.toUpperCase(), "", "", "", 1);
    g.rows.forEach((r) => L(r.n, r.q, R(r.r), R(r.r - r.c)));
    const t = sm(g.rows);
    L("Subtotal " + g.k, t.q, R(t.r), R(t.r - t.c), 1);
  });
  if (G.length > 1) {
    const t = sm(G.flatMap((g) => g.rows));
    y += 2;
    L("TOTAL", t.q, R(t.r), R(t.r - t.c), 1);
  }
  dl(
    "laporan-item-" + OID + "-" + per + "-" + new Date().toISOString().slice(0, 10) + ".pdf",
    doc.output("blob")
  );
}

const ty = () => S.cart.type || "Dine in",
  memOn = () => !!S.cart.cust,
  custOf = (id) => S.cust.find((c) => c.id == id);
function autoD() {
  const c = custOf(S.cart.cust),
    ev = S.ev.filter((e) => e.on).sort((a, b) => b.pct - a.pct)[0],
    a = c && c.disc > 0 ? { pct: c.disc, l: "Pelanggan " + c.n } : null,
    b = ev ? { pct: ev.pct, l: "Event " + ev.n } : null;
  return a && b ? (a.pct >= b.pct ? a : b) : a || b || { pct: 0, l: "" };
}
const sd = (s, all) =>
  (all ? Math.round(((S.cart.disc || 0) * s) / all) : 0) + Math.round((s * autoD().pct) / 100);
function vPel() {
  return (
    `<div class="row sp"><h2>Pelanggan</h2><button class="btn f0" onclick="custM()">Tambah pelanggan</button></div><div class="mut" style="margin-bottom:8px">Pelanggan otomatis mendapat harga pelanggan (jika diisi di menu) dan bisa punya diskon khusus.</div><div class="card tw"><table><tr><th>Nama</th><th>HP</th><th class="n">Diskon</th><th class="n">Transaksi</th><th class="n">Total belanja</th><th></th></tr>` +
    S.cust
      .map((c) => {
        const t = S.sales.filter((s) => s.cid == c.id && !s.void);
        return `<tr><td>${E(c.n)}</td><td>${E(c.hp)}</td><td class="n">${
          c.disc || 0
        }%</td><td class="n">${t.length}</td><td class="n">${R(
          t.reduce((a, s) => a + (+s.total || 0), 0)
        )}</td><td><button class="btn g s" onclick="custM('${c.id}')">Ubah</button></td></tr>`;
      })
      .join("") +
    `</table></div><div class="row sp"><h2>Event diskon global</h2><button class="btn f0" onclick="evM()">Tambah event</button></div><div class="mut" style="margin-bottom:8px">Event yang aktif berlaku untuk semua pesanan. Jika pelanggan juga punya diskon khusus, yang dipakai adalah yang lebih besar (tidak ditumpuk).</div><div class="card">` +
    (S.ev
      .map(
        (e) =>
          `<div class="ln"><div><b>${E(e.n)}</b> · ${
            e.pct
          }%</div><div class="row f0"><button class="btn ${
            e.on ? "" : "g"
          } s" onclick="evTog('${e.id}')">${
            e.on ? "Aktif" : "Nonaktif"
          }</button><button class="btn g s" onclick="evM('${e.id}')">Ubah</button></div></div>`
      )
      .join("") || `<div class="mut">Belum ada event.</div>`) +
    `</div>`
  );
}
function custM(id) {
  const c = id ? custOf(id) : { n: "", hp: "", disc: 0 };
  mod(
    `<h2 style="margin-top:0">${
      id ? "Ubah" : "Tambah"
    } pelanggan</h2><label>Nama</label><input id="cn1" value="${E(
      c.n
    )}"><label>No. HP</label><input id="ch" value="${E(
      c.hp
    )}"><label>Diskon khusus pelanggan (%)</label><input id="cd" type="number" value="${
      c.disc || 0
    }"><div class="row" style="margin-top:14px">${
      id ? `<button class="btn d f0" onclick="delCust('${id}')">Hapus</button>` : ""
    }<button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="saveCust('${
      id || ""
    }')">Simpan</button></div>`
  );
}
function saveCust(id) {
  const n = $("#cn1").value.trim();
  if (!n) return toast("Nama wajib diisi");
  const d = { n, hp: $("#ch").value.trim(), disc: Math.min(100, +$("#cd").value || 0) };
  if (id) Object.assign(custOf(id), d);
  else {
    const c = { id: uid(), ...d };
    S.cust.push(c);
    if (tab == "kasir") S.cart.cust = c.id;
  }
  save();
  cm();
  render();
}
function delCust(id) {
  S.cust = S.cust.filter((c) => c.id != id);
  if (S.cart.cust == id) S.cart.cust = null;
  save();
  cm();
  render();
}
function evM(id) {
  const e = id ? S.ev.find((x) => x.id == id) : { n: "", pct: 10 };
  mod(
    `<h2 style="margin-top:0">${
      id ? "Ubah" : "Tambah"
    } event diskon</h2><label>Nama event</label><input id="vn" value="${E(
      e.n
    )}" placeholder="Promo Natal"><label>Diskon (%)</label><input id="vp" type="number" value="${
      e.pct
    }"><div class="row" style="margin-top:14px">${
      id ? `<button class="btn d f0" onclick="delEv('${id}')">Hapus</button>` : ""
    }<button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="saveEv('${
      id || ""
    }')">Simpan</button></div>`
  );
}
function saveEv(id) {
  const n = $("#vn").value.trim(),
    p = Math.min(100, +$("#vp").value || 0);
  if (!n || !p) return toast("Isi nama dan persen diskon");
  if (id) {
    const e = S.ev.find((x) => x.id == id);
    e.n = n;
    e.pct = p;
  } else S.ev.push({ id: uid(), n, pct: p, on: true });
  save();
  cm();
  render();
}
function evTog(id) {
  const e = S.ev.find((x) => x.id == id);
  e.on = !e.on;
  save();
  render();
}
function delEv(id) {
  S.ev = S.ev.filter((e) => e.id != id);
  save();
  cm();
  render();
}

const mg = (p, h) => (p > 0 ? ((p - h) / p) * 100 : 0),
  mgv = (p, h) => Math.round(mg(p, h) * 10) / 10;
const kd = (c) =>
  c.type == "out" ? c.kind || (c.cat == "Pembelian stok" ? "bahan" : "ops") : "in";
function edLive() {
  if (!ed) return;
  edSync();
  const h = hpp(ed),
    n = ed.price * (1 - ed.disc / 100);
  $("#sh").textContent = R(h);
  $("#sd").textContent = R(n);
  $("#sg").textContent = N(mg(n, h)) + "%";
  if (document.activeElement !== $("#em")) $("#em").value = mgv(ed.price, h);
}
function setMargin(m) {
  if (!ed) return;
  edSync();
  const h = hpp(ed);
  m = Math.max(0, Math.min(+m || 0, 95));
  ed.price = Math.ceil(h / (1 - m / 100) / 500) * 500;
  $("#ep").value = ed.price;
  edLive();
  $("#em").value = mgv(ed.price, h);
}
function grp(items) {
  const g = {};
  items.forEach((i) => {
    const p = prod(i.pid),
      a = (p && p.st) || "Bar";
    if (!p || a == "Retail") return;
    (g[a] = g[a] || []).push({ n: p.n + vText(i.vars), q: i.q });
  });
  return g;
}
function tixM() {
  const c = S.cart;
  if (!c.items.length) return;
  const b = S.bills.find((x) => x.id == c.bill),
    g = grp(c.items);
  if (!Object.keys(g).length) return toast("Tidak ada item untuk Bar / Dapur");
  mod(
    `<h2 style="margin-top:0">🖨️ Cetak pesanan (${E(
      ty()
    )})</h2><label>Meja / nama pelanggan</label><input id="tmj" value="${E(
      S.cart.note || (b ? b.name : "")
    )}" placeholder="Meja 3">` +
      Object.keys(g)
        .map(
          (a) =>
            `<div class="card" style="margin:12px 0 0"><b>Area ${a}</b>${g[a]
              .map((i) => `<div class="ln"><span>${i.q}x ${E(i.n)}</span></div>`)
              .join(
                ""
              )}<button class="btn" style="width:100%;margin-top:8px" onclick="tixBt('${a}')">🖨️ Cetak ke printer ${a} (Bluetooth)</button><button class="btn g" style="width:100%;margin-top:8px" onclick="tixPdf('${a}')">Unduh tiket ${a} (PDF)</button></div>`
        )
        .join("") +
      `<button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}
function drawTix(doc, a, mj, its) {
  let y = 8;
  const T = (t, x, al) => doc.text(String(t), x, y, { align: al || "left" });
  doc.setFont("courier", "bold");
  doc.setFontSize(13);
  T("TIKET " + a.toUpperCase(), 40, "center");
  y += 6;
  doc.setFontSize(11);
  T(ty() + ": " + (mj || "-"), 5);
  y += 5;
  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  T(dts({ t: Date.now() }), 5);
  y += 3;
  doc.line(5, y, 75, y);
  y += 5;
  doc.setFontSize(11);
  doc.setFont("courier", "bold");
  its.forEach((i) => {
    doc.splitTextToSize(i.q + "x " + i.n, 68).forEach((l) => {
      T(l, 5);
      y += 5;
    });
  });
  y += 1;
  doc.line(5, y, 75, y);
  return y + 2;
}
function tixPdf(a) {
  const mj = $("#tmj").value.trim(),
    its = grp(S.cart.items)[a],
    J = window.jspdf && window.jspdf.jsPDF;
  if (!its || !J) return toast("Tiket PDF belum siap");
  const y = drawTix(new J({ unit: "mm", format: [80, 600] }), a, mj, its);
  const doc = new J({ unit: "mm", format: [80, y + 4] });
  drawTix(doc, a, mj, its);
  dl(
    "tiket-" + a.toLowerCase() + "-" + (mj.replace(/[^\w-]+/g, "_") || "pesanan") + ".pdf",
    doc.output("blob")
  );
}

function vMenu() {
  return (
    `<div class="row sp"><h2>Menu, Varian &amp; HPP</h2><button class="btn f0" onclick="editP()">Tambah menu</button></div>
<div class="mut" style="margin-bottom:8px">HPP = biaya bahan resep + overcost per porsi. Klik <b>Ubah</b> pada menu untuk mengatur opsi varian (Suhu, Level Gula, Pedas, Cara Masak, atau varian custom beserta selisih harga &amp; resepnya).</div><div class="card tw"><table><tr><th>Menu</th><th>Kategori · Area · Varian</th><th class="n">Bahan</th><th class="n">Overcost</th><th class="n">HPP</th><th class="n">Harga jual</th><th class="n">Diskon</th><th class="n">Harga diskon</th><th class="n">Margin</th><th></th></tr>` +
    S.prod
      .map((p) => {
        const h = hpp(p),
          m = net(p) - h;
        const vList = getProdVarGroups(p)
          .map((g) => g.label)
          .join(", ");
        return `<tr><td>${E(p.n)}</td><td>${p.k || "Minuman"} · ${p.st || "Bar"}${
          vList ? `<div class="ok mut">Varian: ${E(vList)}</div>` : ""
        }</td><td class="n">${R(bahan(p))}</td><td class="n">${R(p.oh)}</td><td class="n">${R(
          h
        )}</td><td class="n">${R(p.price)}${
          p.mp ? `<div class="mut">Pelanggan ${R(p.mp)}</div>` : ""
        }</td><td class="n">${p.disc || 0}%</td><td class="n">${R(
          net(p)
        )}</td><td class="n ${m < 0 ? "bad" : "ok"}">${R(m)} (${
          net(p) ? N((m / net(p)) * 100) : 0
        }%)</td><td><button class="btn g s" onclick="editP('${p.id}')">Ubah</button></td></tr>`;
      })
      .join("") +
    `</table></div>`
  );
}
function togVGrp(gk, on) {
  if (!ed) return;
  edSync();
  ed.vgrp = ed.vgrp || [];
  if (on && !ed.vgrp.includes(gk)) ed.vgrp.push(gk);
  if (!on) ed.vgrp = ed.vgrp.filter((x) => x !== gk);
  edR();
}
function addCustomVar() {
  if (!ed) return;
  edSync();
  const lbl = ($("#cvlbl") && $("#cvlbl").value.trim()) || "";
  const rawOpts = ($("#cvopts") && $("#cvopts").value) || "";
  const opts = rawOpts
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!lbl || opts.length < 1)
    return toast("Isi nama varian dan minimal 1 pilihan (pisahkan dengan koma)");
  ed.cvars = ed.cvars || [];
  ed.cvars.push({ id: "cv_" + uid(), label: lbl, opts });
  edR();
}
function delCustomVar(cid) {
  if (!ed) return;
  edSync();
  ed.cvars = (ed.cvars || []).filter((c) => c.id !== cid);
  if (ed.vrec) delete ed.vrec[cid];
  if (ed.vprice) delete ed.vprice[cid];
  edR();
}
function setVarPriceEl(el) {
  if (!ed || !el) return;
  const gk = el.getAttribute("data-gk");
  const opt = decodeURIComponent(el.getAttribute("data-opt") || "");
  ed.vprice = ed.vprice || {};
  ed.vprice[gk] = ed.vprice[gk] || {};
  ed.vprice[gk][opt] = +el.value || 0;
  edLive();
}
function setVarRecIngEl(el) {
  if (!ed || !el) return;
  const gk = el.getAttribute("data-gk");
  const opt = decodeURIComponent(el.getAttribute("data-opt") || "");
  const idx = +el.getAttribute("data-idx");
  if (ed.vrec && ed.vrec[gk] && ed.vrec[gk][opt] && ed.vrec[gk][opt][idx]) {
    ed.vrec[gk][opt][idx].i = el.value;
    edLive();
  }
}
function setVarRecQtyEl(el) {
  if (!ed || !el) return;
  const gk = el.getAttribute("data-gk");
  const opt = decodeURIComponent(el.getAttribute("data-opt") || "");
  const idx = +el.getAttribute("data-idx");
  if (ed.vrec && ed.vrec[gk] && ed.vrec[gk][opt] && ed.vrec[gk][opt][idx]) {
    ed.vrec[gk][opt][idx].q = +el.value || 0;
    edLive();
  }
}
function delVarRecRow(btn) {
  if (!ed || !btn) return;
  const gk = btn.getAttribute("data-gk");
  const opt = decodeURIComponent(btn.getAttribute("data-opt") || "");
  const idx = +btn.getAttribute("data-idx");
  edSync();
  if (ed.vrec && ed.vrec[gk] && Array.isArray(ed.vrec[gk][opt])) {
    ed.vrec[gk][opt].splice(idx, 1);
    edR();
  }
}
function addVarRecRow(btn) {
  if (!ed || !btn) return;
  const gk = btn.getAttribute("data-gk");
  const opt = decodeURIComponent(btn.getAttribute("data-opt") || "");
  edSync();
  ed.vrec = ed.vrec || {};
  ed.vrec[gk] = ed.vrec[gk] || {};
  ed.vrec[gk][opt] = ed.vrec[gk][opt] || [];
  ed.vrec[gk][opt].push({ i: S.ing[0]?.id, q: 1 });
  edR();
}
function editP(id) {
  const found = id ? prod(id) : null;
  ed = found
    ? JSON.parse(JSON.stringify(found))
    : {
        id: null,
        n: "",
        st: "Bar",
        price: 0,
        disc: 0,
        oh: 0,
        rec: [],
        vgrp: [],
        cvars: [],
        vrec: {},
        vprice: {}
      };
  ed.vgrp = ed.vgrp || [];
  ed.cvars = ed.cvars || [];
  ed.vrec = ed.vrec || {};
  ed.vprice = ed.vprice || {};
  edR();
}
function edSync() {
  if (!ed || !$("#en")) return;
  ed.n = $("#en").value;
  ed.st = $("#es").value;
  ed.k = $("#ek").value;
  ed.mp = +$("#emp").value || 0;
  ed.price = +$("#ep").value || 0;
  ed.disc = +$("#ed").value || 0;
  ed.oh = +$("#eo").value || 0;
  ed.rec.forEach((r, k) => {
    if ($("#ri" + k)) r.i = $("#ri" + k).value;
    if ($("#rq" + k)) r.q = +$("#rq" + k).value || 0;
  });
}
function edR() {
  if (!ed) return;
  const h = hpp(ed);
  ed.vgrp = ed.vgrp || [];
  ed.cvars = ed.cvars || [];
  ed.vrec = ed.vrec || {};
  ed.vprice = ed.vprice || {};
  const activeGroups = getProdVarGroups(ed);

  let vh = `<h2 style="font-size:15px;margin-top:14px">Opsi Varian Menu</h2>
  <div class="mut">Centang grup varian bawaan atau buat varian custom sendiri:</div>
  <div class="row" style="flex-wrap:wrap;margin:6px 0">`;
  Object.entries(VDEF).forEach(([gk, g]) => {
    vh += `<label style="display:flex;align-items:center;gap:6px;margin:4px 10px 4px 0;color:var(--ink)"><input type="checkbox" style="width:auto" ${
      ed.vgrp.includes(gk) ? "checked" : ""
    } onchange="togVGrp('${E(gk)}',this.checked)"> ${E(g.label)}</label>`;
  });
  vh += `</div>
  <div class="card" style="padding:8px;margin-bottom:8px">
    <div class="mut"><b>+ Tambah Varian Custom</b> (contoh: Ukuran Cup → Regular, Large)</div>
    <div class="row" style="margin-top:6px">
      <input id="cvlbl" placeholder="Nama grup (mis. Ukuran)">
      <input id="cvopts" placeholder="Pilihan pisah koma (Regular, Large)">
      <button type="button" class="btn g s f0" onclick="addCustomVar()">Tambah</button>
    </div>
  </div>`;

  activeGroups.forEach((g) => {
    const gk = g.key,
      eGk = E(gk);
    ed.vrec[gk] = ed.vrec[gk] || {};
    ed.vprice[gk] = ed.vprice[gk] || {};
    const isCustom = gk.startsWith("cv_");
    vh += `<div class="card" style="padding:8px;margin-bottom:8px">
      <div class="row sp"><b>Varian: ${E(g.label)}</b>${
      isCustom
        ? `<button type="button" class="btn d s f0" onclick="delCustomVar('${eGk}')">Hapus grup</button>`
        : ""
    }</div>
      <div class="mut">Atur tambahan harga (+Rp) atau penyesuaian bahan per pilihan varian:</div>`;
    g.opts.forEach((opt) => {
      ed.vrec[gk][opt] = ed.vrec[gk][opt] || [];
      const curVp = ed.vprice[gk][opt] || 0;
      const eOpt = encodeURIComponent(opt);
      vh += `<div style="margin-top:8px;padding-top:6px;border-top:1px dashed var(--ln)">
        <div class="row sp">
          <u><b>${E(opt)}</b></u>
          <div class="row f0" style="gap:4px"><span class="mut">+Harga Rp</span><input type="number" value="${
            curVp || ""
          }" placeholder="0" style="width:95px;text-align:right" data-gk="${eGk}" data-opt="${eOpt}" onchange="setVarPriceEl(this)"></div>
        </div>`;
      ed.vrec[gk][opt].forEach((r, idx) => {
        vh += `<div class="row" style="margin:4px 0"><select data-gk="${eGk}" data-opt="${eOpt}" data-idx="${idx}" onchange="setVarRecIngEl(this)">${S.ing
          .map(
            (ig) =>
              `<option value="${ig.id}" ${ig.id == r.i ? "selected" : ""}>${E(ig.n)} (${
                ig.u
              })</option>`
          )
          .join(
            ""
          )}</select><input type="number" value="${r.q}" style="max-width:75px" data-gk="${eGk}" data-opt="${eOpt}" data-idx="${idx}" onchange="setVarRecQtyEl(this)"><button type="button" class="btn d s f0" data-gk="${eGk}" data-opt="${eOpt}" data-idx="${idx}" onclick="delVarRecRow(this)">×</button></div>`;
      });
      vh += `<button type="button" class="btn g s" style="margin-top:4px" data-gk="${eGk}" data-opt="${eOpt}" onclick="addVarRecRow(this)">+ Bahan khusus ${E(
        opt
      )}</button>
      </div>`;
    });
    vh += `</div>`;
  });

  mod(
    `<h2 style="margin-top:0">${
      ed.id ? "Ubah" : "Tambah"
    } menu</h2><label>Nama menu</label><input id="en" value="${E(
      ed.n
    )}"><div class="row"><div><label>Kategori</label><select id="ek" onchange="$('#es').value={Minuman:'Bar',Makanan:'Dapur','Biji kopi':'Retail'}[this.value]">${[
      "Minuman",
      "Makanan",
      "Biji kopi"
    ]
      .map((k) => `<option ${(ed.k || "Minuman") == k ? "selected" : ""}>${k}</option>`)
      .join(
        ""
      )}</select></div><div><label>Area penyajian</label><select id="es">${["Bar", "Dapur", "Retail"]
      .map((a) => `<option ${(ed.st || "Bar") == a ? "selected" : ""}>${a}</option>`)
      .join(
        ""
      )}</select></div></div><label>Overcost per porsi (Rp)</label><input id="eo" type="number" value="${
      ed.oh
    }" oninput="edLive()"><div class="mut">Biaya tambahan per porsi yang diisi manual (kemasan, listrik, tenaga kerja, dll). Otomatis masuk ke HPP.</div><div class="row"><div><label>Harga jual (Rp)</label><input id="ep" type="number" value="${
      ed.price
    }" oninput="edLive()"></div><div><label>Margin (%)</label><input id="em" type="number" value="${mgv(
      ed.price,
      h
    )}" onchange="setMargin(this.value)"></div><div><label>Diskon (%)</label><input id="ed" type="number" value="${
      ed.disc
    }" oninput="edLive()"></div></div><div class="mut">Ubah margin untuk menghitung harga jual otomatis (dibulatkan ke atas kelipatan Rp500).</div><label>Harga pelanggan (Rp, kosongkan jika sama dengan harga reguler)</label><input id="emp" type="number" value="${
      ed.mp || ""
    }">
<h2 style="font-size:15px">Resep Dasar</h2>` +
      ed.rec
        .map(
          (r, k) =>
            `<div class="row" style="margin-bottom:6px"><select id="ri${k}" onchange="edLive()">${S.ing
              .map(
                (g) =>
                  `<option value="${g.id}" ${g.id == r.i ? "selected" : ""}>${E(g.n)} (${
                    g.u
                  })</option>`
              )
              .join(
                ""
              )}</select><input id="rq${k}" type="number" value="${
              r.q
            }" oninput="edLive()" style="max-width:80px"><button class="btn d s f0" onclick="edSync();ed.rec.splice(${k},1);edR()">×</button></div>`
        )
        .join("") +
      `<button class="btn g s" onclick="edSync();ed.rec.push({i:S.ing[0]?.id,q:1});edR()">Tambah bahan</button>` +
      vh +
      `<div class="ln" style="margin-top:10px"><span>HPP dasar saat ini</span><b id="sh">${R(
        h
      )}</b></div><div class="ln"><span>Harga setelah diskon</span><b id="sd">${R(
        ed.price * (1 - ed.disc / 100)
      )}</b></div><div class="ln"><span>Margin setelah diskon</span><b id="sg">${N(
        mg(ed.price * (1 - ed.disc / 100), h)
      )}%</b></div>
<div class="row" style="margin-top:14px">${
      ed.id ? `<button class="btn d f0" onclick="delP()">Hapus</button>` : ""
    }<button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="edSync();saveP()">Simpan menu</button></div>`
  );
}
function saveP() {
  if (!ed || !ed.n.trim()) return toast("Nama menu wajib diisi");
  if (ed.id) Object.assign(prod(ed.id), ed);
  else {
    ed.id = uid();
    S.prod.push(ed);
  }
  save();
  cm();
  render();
}
function delP() {
  if (!ed) return;
  S.prod = S.prod.filter((p) => p.id != ed.id);
  S.cart.items = S.cart.items.filter((i) => i.pid != ed.id);
  S.bills.forEach((b) => {
    b.items = b.items.filter((i) => i.pid != ed.id);
  });
  save();
  cm();
  render();
}

function vStok() {
  return (
    `<div class="row sp"><h2>Stok bahan</h2><button class="btn f0" onclick="editI()">Tambah bahan</button></div><div class="card tw"><table><tr><th>Bahan</th><th class="n">Stok</th><th class="n">Biaya/unit</th><th class="n">Nilai</th><th></th></tr>` +
    S.ing
      .map(
        (g) =>
          `<tr><td>${E(g.n)}</td><td class="n ${g.st <= g.min ? "bad" : ""}">${N(g.st)} ${g.u}${
            g.st <= g.min ? " ⚠" : ""
          }</td><td class="n">${RC(g.cost)}</td><td class="n">${R(
            g.st * g.cost
          )}</td><td><button class="btn s" onclick="restock('${
            g.id
          }')">Restock</button> <button class="btn g s" onclick="adjM('${
            g.id
          }')">Sesuaikan</button> <button class="btn g s" onclick="histM('${
            g.id
          }')">Riwayat</button> <button class="btn g s" onclick="editI('${
            g.id
          }')">Ubah</button></td></tr>`
      )
      .join("") +
    `</table></div><div class="mut">⚠ = stok di bawah batas minimum. Restock menghitung ulang biaya/unit (rata-rata tertimbang atau harga beli terbaru, Anda pilih), otomatis dicatat sebagai kas keluar, dan menampilkan dampaknya ke HPP menu. Harga jual tidak berubah otomatis.</div>`
  );
}
const RC = (c) =>
  (c < 0 ? "-" : "") + "Rp" + (Math.round(Math.abs(c || 0) * 100) / 100).toLocaleString("id-ID");
function hppImpact(id, c0, c1) {
  const g = ing(id);
  if (!g) return [];
  return S.prod
    .filter((p) => (p.rec || []).some((r) => r.i == id))
    .map((p) => {
      const dq = p.rec.filter((r) => r.i == id).reduce((a, r) => a + (+r.q || 0), 0),
        cur = hpp(p),
        h0 = cur - dq * (g.cost - c0),
        h1 = cur - dq * (g.cost - c1),
        pr = net(p);
      return { p, h0, h1, m0: mg(pr, h0), m1: mg(pr, h1) };
    });
}
function impactRows(rows, edit) {
  if (!rows.length) return '<div class="mut">Bahan ini belum dipakai di resep menu mana pun.</div>';
  return rows
    .map((x) => {
      const d = x.h1 - x.h0,
        cl = x.m1 < 0 ? "bad" : x.m1 < x.m0 - 0.05 ? "warn" : "ok";
      return `<div class="ln"><div><b>${E(x.p.n)}</b><div class="mut">HPP ${R(x.h0)} → <b>${R(
        x.h1
      )}</b> (${d >= 0 ? "+" : ""}${R(d)})</div><div class="${cl} mut">Margin ${N(x.m0)}% → ${N(
        x.m1
      )}%${x.m1 < 0 ? " · RUGI per porsi" : ""}</div></div>${
        edit
          ? `<button class="btn g s f0" onclick="editP('${x.p.id}')">Atur harga</button>`
          : ""
      }</div>`;
    })
    .join("");
}
function newCost(g, q, p, m) {
  return m == "last" ? p / q : (Math.max(0, g.st) * g.cost + p) / (Math.max(0, g.st) + q);
}
function restock(id) {
  const g = ing(id);
  if (!g) return;
  mod(
    `<h2 style="margin-top:0">Restock ${E(g.n)}</h2><div class="mut">Stok sekarang ${N(g.st)} ${
      g.u
    } · biaya saat ini ${RC(g.cost)} per ${
      g.u
    }</div><label>Jumlah masuk (${
      g.u
    })</label><input id="rq" type="number" inputmode="decimal" oninput="restockLive('${id}')"><label>Total harga beli (Rp, isi 0 jika gratis/bonus)</label><input id="rp" type="number" inputmode="decimal" oninput="restockLive('${id}')"><label>Cara menghitung biaya per ${
      g.u
    }</label><select id="rm" onchange="restockLive('${id}')"><option value="avg">Rata-rata tertimbang (stok lama + baru)</option><option value="last">Harga beli terbaru (pakai harga pembelian ini)</option></select><div class="mut">Rata-rata cocok jika sisa stok lama masih banyak. Harga terbaru cocok jika harga naik/turun permanen atau stok lama hampir habis.</div><div id="rpv" class="card" style="margin:12px 0 0"><div class="mut">Isi jumlah dan harga untuk melihat dampak ke HPP.</div></div><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="doRestock('${id}')">Simpan restock</button></div>`
  );
}
function restockLive(id) {
  const g = ing(id),
    q = +$("#rq").value,
    pv = $("#rp").value,
    p = +pv,
    e = $("#rpv");
  if (!g || !e) return;
  if (!(q > 0) || pv === "" || p < 0) {
    e.innerHTML = '<div class="mut">Isi jumlah dan harga untuk melihat dampak ke HPP.</div>';
    return;
  }
  const c1 = newCost(g, q, p, $("#rm").value);
  e.innerHTML = `<b>Biaya per ${g.u}: ${RC(g.cost)} → ${RC(
    c1
  )}</b><div class="mut">Harga beli ini: ${RC(p / q)} per ${
    g.u
  }</div><div style="margin-top:6px">${impactRows(hppImpact(id, g.cost, c1), false)}</div>`;
}
function doRestock(id) {
  const g = ing(id),
    q = +$("#rq").value,
    pv = $("#rp").value,
    p = +pv,
    m = $("#rm").value;
  if (!g) return;
  if (!(q > 0)) return toast("Isi jumlah masuk");
  if (pv === "" || !(p >= 0)) return toast("Isi total harga beli (isi 0 jika gratis)");
  const c0 = g.cost,
    c1 = newCost(g, q, p, m);
  g.cost = c1;
  g.st += q;
  S.mov.push({ id: uid(), t: Date.now(), i: id, q: q, r: "Restock", p: p, c0: c0, c1: c1, m: m });
  if (p > 0)
    S.cash.push({
      id: uid(),
      t: Date.now(),
      type: "out",
      kind: "bahan",
      cat: "Pembelian bahan",
      note: g.n,
      amt: p
    });
  save();
  cm();
  render();
  costDone(id, c0, c1);
}
function costDone(id, c0, c1) {
  const g = ing(id);
  if (!g || Math.abs(c1 - c0) < 0.005) return toast("Stok bertambah");
  const rows = hppImpact(id, c0, c1);
  mod(
    `<h2 style="margin-top:0">Harga bahan berubah</h2><div class="mut">${E(g.n)}: ${RC(
      c0
    )} → <b>${RC(c1)}</b> per ${
      g.u
    }. HPP menu di bawah sudah ikut dihitung ulang. Harga jual belum diubah.</div><div style="margin-top:8px">${impactRows(
      rows,
      true
    )}</div><button class="btn" style="width:100%;margin-top:12px" onclick="cm()">Mengerti</button>`
  );
}
function histM(id) {
  const g = ing(id),
    h = S.mov
      .filter((m) => m.i == id && m.c1 != null)
      .slice()
      .reverse()
      .slice(0, 30);
  if (!g) return;
  mod(
    `<h2 style="margin-top:0">Riwayat harga ${E(g.n)}</h2><div class="mut">Biaya saat ini ${RC(
      g.cost
    )} per ${
      g.u
    }. Transaksi lama tidak berubah: HPP tiap penjualan dikunci saat transaksi terjadi.</div>` +
      (h.length
        ? h
            .map(
              (m) =>
                `<div class="ln"><div>${
                  m.r == "Restock" ? `+${N(m.q)} ${g.u} · ${R(m.p || 0)}` : E(m.r || "Ubah")
                }<div class="mut">${new Date(m.t).toLocaleString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}${
                  m.m == "last" ? " · harga terbaru" : m.m == "avg" ? " · rata-rata" : ""
                }</div></div><div style="text-align:right">${RC(m.c0)} → <b>${RC(
                  m.c1
                )}</b></div></div>`
            )
            .join("")
        : '<div class="mut">Belum ada perubahan harga tercatat.</div>') +
      `<button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}
function editI(id) {
  const g = id ? ing(id) : { n: "", u: "gram", st: 0, cost: 0, min: 0 };
  mod(
    `<h2 style="margin-top:0">${
      id ? "Ubah" : "Tambah"
    } bahan</h2><label>Nama</label><input id="gn" value="${E(
      g.n
    )}"><div class="row"><div><label>Satuan</label><input id="gu" value="${E(
      g.u
    )}"></div><div><label>Batas minimum</label><input id="gm" type="number" value="${
      g.min
    }"></div></div><div class="row"><div><label>Stok (koreksi/opname)</label><input id="gs" type="number" value="${
      g.st
    }"></div><div><label>Biaya per unit (Rp)</label><input id="gc" type="number" inputmode="decimal" value="${
      Math.round(g.cost * 100) / 100
    }"></div></div><div class="mut">Mengubah biaya per unit langsung mengubah HPP menu yang memakai bahan ini. Untuk pembelian baru, gunakan Restock.</div>
<div class="row" style="margin-top:14px">${
      id ? `<button class="btn d f0" onclick="delI('${id}')">Hapus</button>` : ""
    }<button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="saveI('${
      id || ""
    }')">Simpan</button></div>`
  );
}
function saveI(id) {
  const n = $("#gn").value.trim();
  if (!n) return toast("Nama wajib diisi");
  const d = {
    n,
    u: $("#gu").value || "pcs",
    min: +$("#gm").value || 0,
    st: +$("#gs").value || 0,
    cost: +$("#gc").value || 0
  };
  let c0 = null;
  if (id) {
    const g = ing(id);
    c0 = g.cost;
    if (d.st != g.st)
      S.mov.push({
        id: uid(),
        t: Date.now(),
        i: id,
        q: d.st - g.st,
        r: "Koreksi opname",
        n: "",
        v: Math.max(0, g.st - d.st) * g.cost
      });
    if (Math.abs(d.cost - c0) >= 0.005)
      S.mov.push({
        id: uid(),
        t: Date.now(),
        i: id,
        q: 0,
        r: "Ubah harga manual",
        c0: c0,
        c1: d.cost
      });
    Object.assign(g, d);
  } else S.ing.push({ id: uid(), ...d });
  save();
  cm();
  render();
  if (id && Math.abs(d.cost - c0) >= 0.005) costDone(id, c0, d.cost);
}
function delI(id) {
  if (S.prod.some((p) => (p.rec || []).some((r) => r.i == id)))
    return toast("Bahan dipakai di resep menu");
  S.ing = S.ing.filter((g) => g.id != id);
  save();
  cm();
  render();
}

var bt = {};
const SV = [
  "000018f0-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
  "49535343-fe7d-4ae5-8fa9-9fafd205e455",
  "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "0000ff00-0000-1000-8000-00805f9b34fb"
];
const PSLOT = ["Bar", "Dapur", "Struk"];
const getPW = () => (S.prCfg && +S.prCfg.width) || 32;
const getSEP = () => "-".repeat(getPW()) + "\n";
const toBytes = (t) =>
  Uint8Array.from(
    String(t)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\x00-\x7e]/g, "?"),
    (c) => c.charCodeAt(0)
  );
const two = (a, b) => {
  const pw = getPW();
  a = String(a);
  b = String(b);
  return a.slice(0, Math.max(1, pw - b.length - 1)).padEnd(pw - b.length) + b + "\n";
};

async function btResetSlot(slot) {
  const prev = bt[slot];
  delete bt[slot];
  if (prev && prev.dev && prev.dev.gatt && prev.dev.gatt.connected) {
    try {
      prev.dev.gatt.disconnect();
    } catch (e) {}
  }
}
async function btFind(dev) {
  if (dev.gatt.connected) {
    try {
      dev.gatt.disconnect();
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 120));
  }
  const srv = await dev.gatt.connect();
  for (const s of await srv.getPrimaryServices()) {
    for (const c of await s.getCharacteristics()) {
      if (c.properties.write || c.properties.writeWithoutResponse) return c;
    }
  }
  throw new Error("Printer tidak mendukung penulisan BLE");
}
async function btConnect(slot) {
  if (!navigator.bluetooth)
    return toast("Browser ini tidak mendukung Bluetooth. Gunakan Chrome di Android / Desktop.");
  try {
    await btResetSlot(slot);
    const dev = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: SV
    });
    const ch = await btFind(dev);
    bt[slot] = { dev, ch };
    S.pr = S.pr || {};
    S.pr[slot] = dev.name || "Printer";
    save();
    render();
    btM();
    toast("Printer " + slot + " terhubung ulang");
  } catch (e) {
    await btResetSlot(slot);
    render();
    btM();
    if (!e || e.name != "NotFoundError")
      toast("Gagal terhubung: " + ((e && e.message) || e));
  }
}
async function btSend(slot, bytes) {
  if (!bt[slot] && slot == "Struk" && bt.Bar) slot = "Bar";
  const p = bt[slot];
  if (!p) return toast("Printer " + slot + " belum dikoneksikan ulang (klik 🖨️ Printer)");
  try {
    p.ch = await btFind(p.dev);
    const w = p.ch.properties.writeWithoutResponse ? "writeValueWithoutResponse" : "writeValue";
    for (let i = 0; i < bytes.length; i += 100) {
      await p.ch[w](bytes.slice(i, i + 100));
      await new Promise((r) => setTimeout(r, 30));
    }
    toast("Dicetak ke printer " + slot);
  } catch (e) {
    await btResetSlot(slot);
    render();
    toast("Koneksi terputus, silakan koneksikan ulang: " + ((e && e.message) || e));
  }
}
const btTest = (sl) =>
  btSend(
    sl,
    toBytes(
      "\x1b@\x1ba\x01TES PRINTER " +
        sl.toUpperCase() +
        "\n" +
        S.shop.n +
        "\n" +
        dts({ t: Date.now() }) +
        "\n" +
        getSEP() +
        "\n\n\n"
    )
  );
function btM() {
  S.prCfg = S.prCfg || { width: 32, autoRc: false, autoTix: false };
  mod(
    `<h2 style="margin-top:0">🖨️ Printer Bluetooth</h2>
    <div class="mut">Printer selalu harus dikoneksikan ulang setiap sesi / sebelum dipakai agar koneksi selalu segar.</div>` +
      PSLOT.map((sl) => {
        const n = (S.pr || {})[sl];
        return `<div class="ln"><div><b>${
          sl == "Struk" ? "Struk kasir (opsional)" : "Printer " + sl
        }</b><div class="mut">${
          bt[sl]
            ? '<span class="ok">● Terhubung sesi ini: ' + E(n) + "</span>"
            : "Wajib koneksikan ulang" + (n ? " (terakhir: " + E(n) + ")" : "")
        }</div></div><div class="row f0"><button class="btn s" onclick="btConnect('${sl}')">Koneksikan ulang</button>${
          bt[sl] ? `<button class="btn g s" onclick="btTest('${sl}')">Tes</button>` : ""
        }</div></div>`;
      }).join("") +
      `<div class="card" style="margin-top:12px">
      <b>Pengaturan cetak thermal</b>
      <label>Lebar kertas printer</label>
      <select onchange="S.prCfg.width=+this.value;save()">
        <option value="32" ${getPW() == 32 ? "selected" : ""}>58mm (32 karakter)</option>
        <option value="48" ${getPW() == 48 ? "selected" : ""}>80mm (48 karakter)</option>
      </select>
      <label style="display:flex;align-items:center;gap:8px;margin-top:10px;color:var(--ink)">
        <input type="checkbox" style="width:auto" ${
          S.prCfg.autoRc ? "checked" : ""
        } onchange="S.prCfg.autoRc=this.checked;save()">
        Otomatis cetak struk setelah bayar (jika printer terhubung)
      </label>
      <label style="display:flex;align-items:center;gap:8px;margin-top:8px;color:var(--ink)">
        <input type="checkbox" style="width:auto" ${
          S.prCfg.autoTix ? "checked" : ""
        } onchange="S.prCfg.autoTix=this.checked;save()">
        Otomatis cetak tiket Bar / Dapur saat bayar
      </label>
    </div>
    <div class="mut">Catatan: Struk memakai printer Bar jika printer Struk tidak dikoneksikan.</div>
    <button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}
function tixBtDirect(a, mj, its) {
  const sep = getSEP();
  btSend(
    a,
    toBytes(
      "\x1b@\x1ba\x01\x1b!\x30TIKET " +
        a.toUpperCase() +
        "\n\x1b!\x00\x1ba\x00" +
        ty() +
        ": " +
        (mj || "-") +
        "\n" +
        dts({ t: Date.now() }) +
        "\n" +
        sep +
        "\x1b!\x10" +
        its.map((i) => i.q + "x " + i.n + "\n").join("") +
        "\x1b!\x00" +
        sep +
        "\n\n\n"
    )
  );
}
function tixBt(a) {
  const mj = $("#tmj").value.trim(),
    its = grp(S.cart.items)[a];
  if (!its) return;
  tixBtDirect(a, mj, its);
}
function rcBt(id) {
  const s = S.sales.find((x) => x.id == id),
    sh = S.shop;
  if (!s) return;
  const tn = s.m == "Tunai",
    tot = +s.total || 0,
    dsc = +s.disc || 0,
    pd = +(s.paid ?? tot) || 0,
    tx = +s.tax || 0;
  const subGross = tot + dsc - tx,
    sep = getSEP();
  const info = [
    sh.a,
    sh.tel ? "Telp: " + sh.tel : "",
    sh.ig ? "IG: " + sh.ig : "",
    sh.tt ? "TikTok: " + sh.tt : ""
  ]
    .filter(Boolean)
    .join("\n");
  btSend(
    "Struk",
    toBytes(
      "\x1b@\x1ba\x01\x1bE\x01" +
        sh.n +
        "\n\x1bE\x00" +
        (info ? info + "\n" : "") +
        "\x1ba\x00" +
        sep +
        two("No. " + pad(s), dts(s)) +
        (s.type || "Dine in") +
        (s.note ? " / " + s.note : "") +
        "\n" +
        (s.cn ? "Pelanggan: " + s.cn + "\n" : "") +
        sep +
        (s.items || [])
          .map((i) => two(i.q + "x " + i.n, R((+i.price || 0) * (+i.q || 0))))
          .join("") +
        sep +
        two("Subtotal", R(subGross)) +
        (dsc ? two(s.dl || "Diskon", "-" + R(dsc)) : "") +
        (tx ? two("Pajak", "+" + R(tx)) : "") +
        "\x1bE\x01" +
        two("TOTAL", R(tot)) +
        "\x1bE\x00" +
        two(s.m + (s.ch ? " (" + s.ch + ")" : ""), R(tn ? pd : tot)) +
        (tn ? two("Kembalian", R(pd - tot)) : "") +
        "\x1ba\x01\n" +
        sh.f +
        "\n\n\n\n"
    )
  );
}

const FIREBASE_CONFIG = window.FIREBASE_CONFIG || {},
  SHOP_ID = window.SHOP_ID || "main";
var FB = null;
try {
  if (FIREBASE_CONFIG.apiKey && window.firebase) {
    const app =
      firebase.apps && firebase.apps.length
        ? firebase.app()
        : firebase.initializeApp(FIREBASE_CONFIG);
    const fs = app.firestore(),
      P = "shops/" + SHOP_ID + (OID == "utama" ? "" : "_" + OID) + "/";
    fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
    FB = {
      auth: app.auth(),
      fs,
      P,
      meta: fs.doc("shops/" + SHOP_ID + "/meta/outlets"),
      shopDoc: fs.doc("shops/" + SHOP_ID + "/meta/shop_" + OID),
      user: null,
      db: { doc: (p) => fs.doc(P + p), collection: (c) => fs.collection(P + c) }
    };
  }
} catch (e) {
  console.error(e);
}

function login() {
  if (!FB || !FB.auth) {
    if ($("#lerr")) $("#lerr").textContent = "Firebase belum siap / belum diatur";
    return;
  }
  if ($("#lerr")) $("#lerr").textContent = "";
  var emailEl = $("#le");
  var passEl = $("#lp");
  var email = emailEl ? emailEl.value.trim() : "";
  var pass = passEl ? passEl.value : "";
  if (!email || !pass) {
    if ($("#lerr")) $("#lerr").textContent = "Isi email dan kata sandi dulu";
    return;
  }
  FB.auth.signInWithEmailAndPassword(email, pass).catch(function (err) {
    if ($("#lerr")) {
      $("#lerr").textContent = (err && err.message) || "Email atau kata sandi salah";
    }
  });
}

async function afterLogin() {
  if (afterLogin._busy) return;
  afterLogin._busy = true;
  try {
    outSync();
    await initSync();
    if (S.sync) return;
    var empty = true;
    try {
      empty = (await FB.fs.collection(FB.P + "prod").limit(1).get()).empty;
    } catch (e) {
      syncErr(e);
      return;
    }
    if (!S.sales.length && !S.cash.length) {
      await initSync(empty ? "up" : "join");
      return;
    }
    syncM();
  } finally {
    afterLogin._busy = false;
  }
}

function bootAuth() {
  if (!FB || !FB.auth) return;
  if ($("#lg")) $("#lg").style.display = "flex";
  FB.auth.onAuthStateChanged(function (u) {
    FB.user = u || null;
    if ($("#lg")) $("#lg").style.display = u ? "none" : "flex";
    render();
    if (u) afterLogin();
  });
}

function logout() {
  syncUn.forEach(function (f) {
    try {
      f();
    } catch (e) {}
  });
  syncUn = [];
  DB = null;
  SYN = {};
  unlocked = false;
  cm();
  var finishOut = function () {
    if ($("#lp")) $("#lp").value = "";
    if ($("#lerr")) $("#lerr").textContent = "";
    if ($("#lg")) $("#lg").style.display = "flex";
    render();
    toast("Berhasil keluar");
  };
  if (typeof FB !== "undefined" && FB && FB.auth) {
    FB.user = null;
    FB.auth
      .signOut()
      .catch(function () {})
      .finally(finishOut);
  } else {
    finishOut();
  }
}

var DB = null,
  SYN = {},
  pt,
  syncUn = [],
  syncBad = "",
  lastShopSig = "";
const SC = ["ing", "prod", "bills", "sales", "cash", "cust", "ev", "mov"];
const dstr = (c, o) => {
  const x = Object.assign({}, o);
  if (c == "ing") delete x.st;
  return JSON.stringify(x);
};
const movSum = () => {
  const m = {};
  S.mov.forEach((x) => {
    m[x.i] = (m[x.i] || 0) + x.q;
  });
  S.sales.forEach((s) => {
    if (s.mv && !s.void)
      s.mv.forEach((x) => {
        m[x.i] = (m[x.i] || 0) + x.q;
      });
  });
  return m;
};
function recalc() {
  const m = movSum();
  S.ing.forEach((g) => {
    if (g.st0 != null) g.st = g.st0 + (m[g.id] || 0);
  });
}
function prep() {
  S.mov.forEach((m) => {
    if (!m.id) m.id = uid();
  });
  const m = movSum();
  S.ing.forEach((g) => {
    if (g.st0 == null) g.st0 = g.st - (m[g.id] || 0);
  });
}
function push() {
  if (!DB || !S.sync) return;
  clearTimeout(pt);
  pt = setTimeout(doPush, 400);
}
function pushShop() {
  if (!FB || !FB.user || !S.sync) return;
  const sig = JSON.stringify(S.shop);
  if (sig === lastShopSig) return;
  FB.shopDoc
    .set({ shop: S.shop, t: Date.now() }, { merge: true })
    .then(() => {
      lastShopSig = sig;
    })
    .catch(syncErr);
}
function syncErr(e) {
  syncBad = (e && e.message) || String(e);
  toast("Sinkron bermasalah: " + syncBad);
}
async function doPush() {
  prep();
  for (const c of SC) {
    if (!SYN[c]) continue;
    const cur = new Map(S[c].map((o) => [o.id, dstr(c, o)]));
    for (const [id, j] of cur)
      if (SYN[c].get(id) !== j) {
        try {
          await DB.doc(c + "/" + id).set(JSON.parse(j));
          SYN[c].set(id, j);
        } catch (e) {
          return syncErr(e);
        }
      }
    for (const id of [...SYN[c].keys()])
      if (!cur.has(id)) {
        try {
          await DB.doc(c + "/" + id).delete();
          SYN[c].delete(id);
        } catch (e) {
          return syncErr(e);
        }
      }
  }
  pushShop();
  S.sy = {};
  SC.forEach((c) => {
    S.sy[c] = SYN[c] ? [...SYN[c].keys()] : [];
  });
  lsv();
}
function onSnap(c, snap) {
  if (snap.metadata.fromCache && snap.empty && !SYN[c]) return;
  const rem = new Map(snap.docs.map((d) => [d.id, d.data()])),
    known = new Set((S.sy || {})[c] || []),
    old = new Map(S[c].map((o, i) => [o.id, [o, i]])),
    out = [];
  rem.forEach((o, id) => {
    if (c == "ing") {
      const l = old.get(id);
      o.st = l ? l[0].st : o.st0 || 0;
    }
    out.push(o);
  });
  old.forEach(([o], id) => {
    if (!rem.has(id) && !known.has(id) && !(SYN[c] && SYN[c].has(id))) out.push(o);
  });
  if (["sales", "cash", "mov", "bills"].includes(c)) out.sort((a, b) => (a.t || 0) - (b.t || 0));
  else
    out.sort(
      (a, b) => ((old.get(a.id) || [0, 1e9])[1]) - ((old.get(b.id) || [0, 1e9])[1])
    );
  S[c] = out;
  SYN[c] = new Map(out.filter((o) => rem.has(o.id)).map((o) => [o.id, dstr(c, o)]));
  recalc();
  S.cart.items = S.cart.items.filter((i) => prod(i.pid));
  S.sy = S.sy || {};
  S.sy[c] = [...SYN[c].keys()];
  lsv();
  rr();
}
function rr() {
  clearTimeout(rr.h);
  rr.h = setTimeout(() => {
    const a = document.activeElement;
    if (a && a.closest && a.closest("#v") && /INPUT|SELECT/.test(a.tagName)) return;
    render();
  }, 180);
}
async function initSync(mode) {
  if (!S.sync && !mode) return;
  DB = FB && FB.user ? FB.db : null;
  if (!DB) {
    if (mode) {
      S.sync = false;
      toast("Sinkron belum tersedia: Firebase belum diatur atau belum login.");
    }
    return;
  }
  syncUn.forEach((f) => {
    try {
      f();
    } catch (e) {}
  });
  SYN = {};
  if (mode) {
    S.sync = true;
    if (mode == "join") {
      SC.forEach((c) => {
        S[c] = [];
      });
      S.sy = {};
    } else {
      prep();
      SC.forEach((c) => {
        SYN[c] = new Map();
      });
    }
    lsv();
  }
  syncUn = SC.map((c) => DB.collection(c).onSnapshot((s) => onSnap(c, s), syncErr));
  const uShop = FB.shopDoc.onSnapshot((d) => {
    if (d.exists && d.data() && d.data().shop) {
      const remShop = d.data().shop;
      const sig = JSON.stringify(remShop);
      if (sig !== lastShopSig) {
        lastShopSig = sig;
        S.shop = Object.assign({}, S.shop, remShop);
        lsv();
        rr();
      }
    }
  }, () => {});
  syncUn.push(uShop);
  if (mode == "up") doPush();
  if (mode) {
    cm();
    render();
    toast("Sinkron aktif");
  }
}
function stopSync() {
  S.sync = false;
  syncUn.forEach((f) => {
    try {
      f();
    } catch (e) {}
  });
  syncUn = [];
  lsv();
  cm();
  toast("Sinkron dimatikan");
}
function syncM() {
  mod(
    `<h2 style="margin-top:0">Sinkron antar perangkat</h2><div class="mut">Menu, varian, stok, transaksi, bill tersimpan, pelanggan, kas, pengaturan struk, dan outlet disamakan di semua perangkat yang login dengan akun staf yang sama.</div>` +
      (S.sync
        ? `<div class="ln"><span>Status</span><b class="${
            DB && !syncBad ? "ok" : "warn"
          }">${
            DB ? (syncBad ? "Bermasalah" : "Aktif") : "Menyambung…"
          }</b></div>${
            syncBad ? `<div class="mut bad">${E(syncBad)}</div>` : ""
          }<button class="btn d" style="width:100%;margin-top:12px" onclick="stopSync()">Matikan sinkron di perangkat ini</button>`
        : `<div class="card" style="margin:12px 0 0"><b>Perangkat utama</b><div class="mut">Unggah data di perangkat ini ke cloud. Pilih ini di satu perangkat saja yang datanya paling lengkap.</div><button class="btn" style="width:100%;margin-top:8px" onclick="initSync('up')">Unggah data ini</button></div><div class="card" style="margin:12px 0 0"><b>Perangkat tambahan</b><div class="mut">Ambil data dari cloud. Data di perangkat ini akan diganti.</div><button class="btn g" style="width:100%;margin-top:8px" onclick="initSync('join')">Gabung dan ambil data</button></div>`) +
      `<button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}

function dbM() {
  const c = window.FIREBASE_CONFIG || {},
    has = !!c.apiKey;
  let inApp = false;
  try {
    inApp = !!localStorage.getItem("kasirkopi_fbcfg");
  } catch (e) {}
  mod(
    `<h2 style="margin-top:0">Database (Firebase)</h2><div class="ln" style="border:0"><span>Status</span><b class="${
      has ? "ok" : "warn"
    }">${
      has ? "Tersambung: " + E(c.projectId || "") : "Belum tersambung"
    }</b></div><div class="mut">Tempel isi <b>firebaseConfig</b> dari Firebase Console (Project settings → Your apps → Web app). Cukup sekali di tiap perangkat. Setelah itu muncul layar login.</div><label>firebaseConfig</label><textarea id="fbt" rows="8" placeholder="apiKey: ..." style="font:12px ui-monospace,Menlo,monospace"></textarea><div class="row" style="margin-top:14px">${
      inApp ? `<button class="btn d f0" onclick="dbClear()">Putuskan</button>` : ""
    }<button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="dbSave()">Simpan dan muat ulang</button></div>`
  );
}
function dbSave() {
  const t = $("#fbt").value,
    o = {};
  [
    "apiKey",
    "authDomain",
    "projectId",
    "storageBucket",
    "messagingSenderId",
    "appId",
    "measurementId"
  ].forEach((k) => {
    const m = t.match(new RegExp(k + '\\s*["\']?\\s*[:=]\\s*["\']([^"\']+)["\']'));
    if (m) o[k] = m[1];
  });
  if (!o.apiKey || !o.projectId)
    return toast("firebaseConfig tidak lengkap: apiKey dan projectId wajib ada");
  try {
    localStorage.setItem("kasirkopi_fbcfg", JSON.stringify(o));
  } catch (e) {
    return toast("Gagal menyimpan konfigurasi");
  }
  location.reload();
}
function dbClear() {
  try {
    localStorage.removeItem("kasirkopi_fbcfg");
  } catch (e) {}
  location.reload();
}

var OUT = (() => {
  try {
    const o = JSON.parse(localStorage.getItem("kasirkopi_outlets"));
    if (Array.isArray(o) && o.length) return o;
  } catch (e) {}
  return [{ id: "utama", n: "Outlet Utama" }];
})();
const outName = () => (OUT.find((o) => o.id == OID) || { n: OID }).n;
const saveOut = () => {
  try {
    localStorage.setItem("kasirkopi_outlets", JSON.stringify(OUT));
  } catch (e) {}
};
function outSync() {
  if (!FB || !FB.user || outSync.on) return;
  outSync.on = 1;
  FB.meta.onSnapshot((d) => {
    const l = (d.exists && d.data().list) || [];
    let ch = false;
    l.forEach((x) => {
      if (!OUT.some((o) => o.id == x.id)) {
        OUT.push(x);
        ch = true;
      }
    });
    saveOut();
    if (OUT.length > l.length) FB.meta.set({ list: OUT }).catch(() => {});
    if (ch && $("#olt")) outletM();
    if (ch) render();
  }, () => {});
}
function outletM() {
  mod(
    `<h2 style="margin-top:0">📍 Outlet</h2><div id="olt">` +
      OUT.map(
        (o) =>
          `<div class="ln"><div><b>${E(o.n)}</b>${
            o.id == OID ? ' <span class="ok mut">aktif</span>' : ""
          }</div>${
            o.id == OID
              ? ""
              : `<button class="btn s f0" onclick="switchOut('${o.id}')">Pindah</button>`
          }</div>`
      ).join("") +
      `</div><div class="mut" style="margin-top:6px">Setiap outlet menyimpan transaksi, kas, dan stoknya sendiri. Pindah outlet tidak perlu keluar akun.</div>
  <div class="card" style="margin:12px 0 0">
    <b>Tambah outlet baru</b>
    <label>Nama outlet</label><input id="on1" placeholder="Cabang 2">
    <label>Alamat outlet (opsional)</label><input id="oa1" placeholder="Alamat cabang baru">
    <label>Mode data awal outlet baru</label>
    <select id="omode">
      <option value="empty">Outlet kosong (mulai bersih tanpa menu/stok lama)</option>
      <option value="catalog">Salin daftar menu &amp; pelanggan saja (stok &amp; transaksi = 0)</option>
    </select>
    <button class="btn" style="width:100%;margin-top:10px" onclick="addOut()">Tambah dan pindah</button>
  </div>
  <button class="btn g" style="width:100%;margin-top:12px" onclick="cm()">Tutup</button>`
  );
}
async function addOut() {
  const n = $("#on1").value.trim();
  if (!n) return toast("Isi nama outlet");
  const addr = ($("#oa1") && $("#oa1").value.trim()) || "Alamat " + n;
  const mode = ($("#omode") && $("#omode").value) || "empty";
  const id = uid(),
    j = (o) => JSON.parse(JSON.stringify(o));
  const newIng =
    mode == "catalog"
      ? S.ing.map((g) => ({
          id: g.id,
          n: g.n,
          u: g.u,
          cost: g.cost,
          min: g.min,
          st: 0,
          st0: 0
        }))
      : [];
  const newProd = mode == "catalog" ? j(S.prod) : [];
  const newCust = mode == "catalog" ? j(S.cust) : [];
  const newEv = mode == "catalog" ? j(S.ev) : [];
  const outData = {
    ing: newIng,
    prod: newProd,
    bills: [],
    sales: [],
    cash: [],
    mov: [],
    cust: newCust,
    ev: newEv,
    cart: { items: [], disc: 0, bill: null, type: "Dine in" },
    shop: Object.assign({}, j(S.shop), { n: S.shop.n + " · " + n, a: addr }),
    prCfg: j(S.prCfg),
    sync: !!S.sync,
    v: SCHEMA
  };
  OUT.push({ id, n });
  saveOut();
  await stSet("kasirkopi_v1_" + id, JSON.stringify(outData));
  if (typeof FB !== "undefined" && FB && FB.user) {
    try {
      await FB.meta.set({ list: OUT });
    } catch (e) {}
    if (S.sync) {
      const subP = "shops/" + SHOP_ID + "_" + id + "/";
      try {
        await FB.fs
          .doc("shops/" + SHOP_ID + "/meta/shop_" + id)
          .set({ shop: outData.shop, t: Date.now() }, { merge: true });
        for (const col of ["ing", "prod", "cust", "ev"]) {
          for (const item of outData[col]) {
            await FB.fs.doc(subP + col + "/" + item.id).set(item);
          }
        }
      } catch (e) {}
    }
  }
  switchOut(id);
}
async function switchOut(id) {
  await flushNow();
  if (DB && S.sync) {
    try {
      await Promise.race([doPush(), new Promise((r) => setTimeout(r, 3000))]);
    } catch (e) {}
  }
  try {
    localStorage.setItem("kasirkopi_outlet", id);
  } catch (e) {}
  location.reload();
}

var unlocked = false;
const PROT = ["menu", "stok", "lap", "pel"],
  pinOn = () => {
    try {
      return !!localStorage.getItem("kasirkopi_pin");
    } catch (e) {
      return false;
    }
  };
function pinM(next, err) {
  mod(
    `<h2 style="margin-top:0">PIN pemilik</h2><div class="mut">Masukkan PIN untuk membuka bagian ini.</div><input id="pn" type="password" inputmode="numeric" autocomplete="off" onkeydown="if(event.key==='Enter')pinOk('${next}')" style="margin-top:10px">${
      err ? '<div class="bad mut">PIN salah</div>' : ""
    }<div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="pinOk('${next}')">Buka</button></div>`
  );
  setTimeout(() => {
    const e = $("#pn");
    e && e.focus();
  }, 50);
}
function pinOk(next) {
  if (btoa($("#pn").value) !== localStorage.getItem("kasirkopi_pin")) return pinM(next, 1);
  unlocked = true;
  cm();
  next == "kelola" ? kelolaM() : go(next);
}
function pinSetM() {
  mod(
    `<h2 style="margin-top:0">PIN pemilik</h2><div class="mut">PIN mengunci Menu, Stok, Pelanggan, Laporan, dan Kelola di perangkat ini. Kosongkan untuk mematikan. Ini pencegah akses iseng, bukan pengganti akun terpisah.</div><label>PIN baru (4–8 angka)</label><input id="np" type="password" inputmode="numeric"><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="pinSet()">Simpan</button></div>`
  );
}
function pinSet() {
  const v = $("#np").value.trim();
  if (v && !/^\d{4,8}$/.test(v)) return toast("PIN 4 sampai 8 angka");
  try {
    v ? localStorage.setItem("kasirkopi_pin", btoa(v)) : localStorage.removeItem("kasirkopi_pin");
  } catch (e) {}
  unlocked = !!v;
  cm();
  toast(v ? "PIN disimpan" : "PIN dimatikan");
}

function adjM(id) {
  const g = ing(id);
  if (!g) return;
  mod(
    `<h2 style="margin-top:0">Sesuaikan stok ${E(g.n)}</h2><div class="mut">Stok tercatat: ${N(
      g.st
    )} ${g.u}</div><label>Alasan</label><select id="ar">${["Expired", "Rusak", "Hilang", "Lainnya"]
      .map((r) => `<option>${r}</option>`)
      .join(
        ""
      )}<option value="+">Koreksi tambah (stok ketemu)</option></select><label>Jumlah (${
      g.u
    })</label><input id="aq" type="number" inputmode="decimal"><label>Catatan</label><input id="an" placeholder="mis. kadaluarsa, tumpah saat dibuat"><div class="row" style="margin-top:14px"><button class="btn g" onclick="cm()">Batal</button><button class="btn" onclick="doAdj('${id}')">Simpan</button></div>`
  );
}
function doAdj(id) {
  const g = ing(id),
    r = $("#ar").value,
    q = +$("#aq").value;
  if (!g) return;
  if (!(q > 0)) return toast("Isi jumlah");
  const add = r == "+";
  if (!add && q > g.st)
    return toast("Melebihi stok tercatat (" + N(g.st) + " " + g.u + ")");
  g.st += add ? q : -q;
  S.mov.push({
    id: uid(),
    t: Date.now(),
    i: id,
    q: add ? q : -q,
    r: add ? "Koreksi tambah" : r,
    n: $("#an").value.trim(),
    v: add ? 0 : q * g.cost,
    by: (typeof FB != "undefined" && FB && FB.user && FB.user.email) || ""
  });
  save();
  cm();
  render();
  toast("Stok disesuaikan");
}
function woH() {
  const w = rep().wo;
  if (!w.length) return "";
  const g = {};
  w.forEach((m) => {
    const o = g[m.r] || (g[m.r] = { v: 0, n: 0 });
    o.v += m.v || 0;
    o.n++;
  });
  return (
    `<h2>Penyusutan stok</h2><div class="card">` +
    Object.entries(g)
      .map(
        ([k, o]) =>
          `<div class="ln"><span>${E(k)} <span class="mut">(${
            o.n
          }x)</span></span><b class="bad">-${R(o.v)}</b></div>`
      )
      .join("") +
    w
      .slice()
      .reverse()
      .slice(0, 20)
      .map((m) => {
        const x = ing(m.i);
        return `<div class="ln"><div>${E(x ? x.n : "?")}: ${N(-m.q)} ${
          x ? x.u : ""
        }<div class="mut">${E(m.r)}${m.n ? " · " + E(m.n) : ""} · ${new Date(
          m.t
        ).toLocaleString("id-ID", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit"
        })}</div></div><span class="bad">-${R(m.v || 0)}</span></div>`;
      })
      .join("") +
    `</div>`
  );
}
const woRow = (lb) => {
  const t = rep().wo.reduce((a, m) => a + (m.v || 0), 0);
  return t
    ? `<div class="ln"><span>Kerugian stok (expired/rusak/hilang)</span><span class="bad">-${R(
        t
      )}</span></div><div class="ln"><span><b>Laba setelah kerugian stok</b></span><b class="${
        lb - t < 0 ? "bad" : "ok"
      }">${R(lb - t)}</b></div>`
    : "";
};

window.__boot.then(function () {
  bt = {};
  bootAuth();
  render();
  try {
    navigator.storage && navigator.storage.persist && navigator.storage.persist();
  } catch (e) {}
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") == 0) {
    addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
});
