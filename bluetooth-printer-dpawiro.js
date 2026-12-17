/* D'PAWIRO Bluetooth Thermal Printer Module (Web Bluetooth ESC/POS + Logo Raster) */
(function () {
  const BT_SAVED_KEY = 'dpawiro_bt_printers_v1';
  const btConnections = new Map();

  const COMMON_PRINTER_SERVICES = [
    '000018f0-0000-1000-8000-00805f9b34fb',
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
    '49535343-fe7d-4ae5-8fa9-9fafd205e455',
    '0000ff00-0000-1000-8000-00805f9b34fb'
  ];

  function loadSavedBtMeta() {
    try {
      const raw = localStorage.getItem(BT_SAVED_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveBtMeta(meta) {
    try {
      localStorage.setItem(BT_SAVED_KEY, JSON.stringify(meta));
    } catch (_) {}
  }

  // Ubah teks ke ASCII murni supaya lebar tiap karakter pasti 1 kolom
  // (karakter seperti • – ’ é atau spasi khusus bisa merusak perataan di printer thermal)
  function toPrinterText(s) {
    return String(s ?? '')
      .replace(/[\u2018\u2019\u201B]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014\u2212]/g, '-')
      .replace(/[\u2022\u00B7\u25CF]/g, '-')
      .replace(/\u00D7/g, 'x')
      .replace(/\u2026/g, '...')
      .replace(/[\u00A0\u202F\u2007\u2009]/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7E]/g, '');
  }

  // Bungkus teks per kata agar tidak melebihi lebar kertas. hang = indent baris lanjutan.
  function wrapEscPosText(text, width, hang = 0) {
    const src = toPrinterText(text).replace(/\s+$/g, '');
    if (!src) return [''];
    const out = [];
    let line = '';
    const indent = ' '.repeat(Math.min(hang, Math.floor(width / 2)));
    const push = () => { out.push(line); line = indent; };
    for (const word of src.split(' ')) {
      let w = word;
      if (!w && !line.trim()) { line += ' '; continue; }
      if (!w) { if (line.length < width) line += ' '; continue; }
      const sep = (line.trim().length === 0) ? '' : ' ';
      if ((line + sep + w).length <= width) { line += sep + w; continue; }
      if (line.trim().length) push();
      while (w.length > width - line.length) {
        const room = width - line.length;
        line += w.slice(0, room);
        w = w.slice(room);
        push();
      }
      line += w;
    }
    if (line.trim().length || !out.length) out.push(line);
    return out.map((l) => l.replace(/\s+$/g, ''));
  }

  function padCenter(s, width) {
    const gap = Math.max(0, width - s.length);
    return ' '.repeat(Math.floor(gap / 2)) + s;
  }

  function padRight(s, width) {
    return ' '.repeat(Math.max(0, width - s.length)) + s;
  }

  // Kiri + kanan dalam satu baris; jika kiri terlalu panjang, kiri dibungkus dan kanan ditaruh di baris terakhir
  function formatEscPosLeftRight(leftText, rightText, width = 32) {
    const l = toPrinterText(leftText);
    const r = toPrinterText(rightText);
    if (!r) return wrapEscPosText(l, width);
    if (!l.trim()) return [padRight(r, width)];
    if (l.length + r.length + 1 <= width) {
      return [l + ' '.repeat(width - l.length - r.length) + r];
    }
    const lead = (l.match(/^\s*/) || [''])[0].length;
    const rows = wrapEscPosText(l, width - r.length - 1, lead);
    const last = rows.pop();
    if (last.length + r.length + 1 <= width) {
      rows.push(last + ' '.repeat(width - last.length - r.length) + r);
    } else {
      rows.push(last, padRight(r, width));
    }
    return rows;
  }

  // Baris "Label : nilai" -> baris lanjutan menjorok sejajar nilai
  function autoHang(text) {
    const m = String(text).match(/^[A-Za-z\/ ]{1,9}:\s+/);
    return m ? m[0].length : 0;
  }

  function buildEscPosReceiptBytes(lines = [], width = 32) {
    const chunks = [];
    const add = (u8) => chunks.push(u8);
    const asciiBytes = (s) => {
      const u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 0x7f;
      return u;
    };
    const emit = (rows, opts = {}) => {
      if (typeof opts === 'boolean') opts = { bold: opts };
      if (opts.bold) add(new Uint8Array([0x1b, 0x45, 0x01]));
      if (opts.small) add(new Uint8Array([0x1b, 0x4d, 0x01])); // font B (lebih kecil)
      if (opts.big) add(new Uint8Array([0x1d, 0x21, 0x11]));   // lebar & tinggi 2x
      for (const row of rows) add(asciiBytes(row + '\n'));
      if (opts.big) add(new Uint8Array([0x1d, 0x21, 0x00]));
      if (opts.small) add(new Uint8Array([0x1b, 0x4d, 0x00]));
      if (opts.bold) add(new Uint8Array([0x1b, 0x45, 0x00]));
    };
    // Lebar kolom font kecil (font B): 58mm = 42, 80mm = 64
    const smallWidth = (w) => (w <= 32 ? 42 : (w <= 48 ? 64 : Math.floor(w * 1.33)));

    add(new Uint8Array([0x1b, 0x40]));       // ESC @  : reset
    add(new Uint8Array([0x1b, 0x74, 0x00])); // ESC t 0: code page PC437
    add(new Uint8Array([0x1b, 0x4d, 0x00])); // ESC M 0: font A (32 kolom di 58mm)
    add(new Uint8Array([0x1b, 0x21, 0x00])); // font normal
    add(new Uint8Array([0x1b, 0x32]));       // jarak baris standar
    add(new Uint8Array([0x1b, 0x61, 0x00])); // rata kiri (perataan lain dibuat manual dgn spasi)

    for (const entry of lines) {
      if (entry && typeof entry === 'object' && ('left' in entry || 'right' in entry)) {
        emit(formatEscPosLeftRight(entry.left || '', entry.right || '', width), !!entry.bold);
      } else if (entry && typeof entry === 'object' && 'text' in entry) {
        const small = !!entry.small;
        const big = !!entry.big;
        const w = big ? Math.max(8, Math.floor(width / 2)) : (small ? smallWidth(width) : width);
        const hang = entry.hang != null ? entry.hang : (entry.align ? 0 : autoHang(entry.text));
        let rows = wrapEscPosText(entry.text, w, hang);
        if (entry.align === 'center') rows = rows.map((r) => padCenter(r, w));
        else if (entry.align === 'right') rows = rows.map((r) => padRight(r, w));
        emit(rows, { bold: !!entry.bold || big, small, big });
      } else {
        const rawLine = String(entry);
        if (/^[-=]+$/.test(rawLine)) {
          emit([rawLine[0].repeat(width)]);
        } else {
          emit(wrapEscPosText(rawLine, width, autoHang(rawLine)));
        }
      }
    }

    add(new Uint8Array([0x0a, 0x0a, 0x0a, 0x0a]));
    const totalLen = chunks.reduce((acc, arr) => acc + arr.length, 0);
    const out = new Uint8Array(totalLen);
    let offset = 0;
    for (const arr of chunks) {
      out.set(arr, offset);
      offset += arr.length;
    }
    return out;
  }

  async function imageSrcToEscPosRaster(imgSrc, maxWidthPx = 224, threshold = 160) {
    if (!imgSrc) return null;
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const ratio = img.height && img.width ? img.height / img.width : 0.5;
          const targetW = Math.max(8, Math.round(Math.min(maxWidthPx, img.width || maxWidthPx) / 8) * 8);
          const targetH = Math.max(8, Math.round(targetW * ratio));

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          const { data } = ctx.getImageData(0, 0, targetW, targetH);
          const bytesPerRow = targetW / 8;
          const raster = new Uint8Array(bytesPerRow * targetH);

          for (let y = 0; y < targetH; y++) {
            for (let xByte = 0; xByte < bytesPerRow; xByte++) {
              let byteVal = 0;
              for (let bit = 0; bit < 8; bit++) {
                const x = xByte * 8 + bit;
                const idx = (y * targetW + x) * 4;
                const alpha = data[idx + 3] / 255;
                const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) * alpha + 255 * (1 - alpha);
                if (lum < threshold) {
                  byteVal |= (1 << (7 - bit));
                }
              }
              raster[y * bytesPerRow + xByte] = byteVal;
            }
          }

          const xL = bytesPerRow & 0xff;
          const xH = (bytesPerRow >> 8) & 0xff;
          const yL = targetH & 0xff;
          const yH = (targetH >> 8) & 0xff;

          const header = new Uint8Array([0x1b, 0x61, 0x01, 0x1d, 0x76, 0x30, 0x00, xL, xH, yL, yH]);
          const resetAlign = new Uint8Array([0x1b, 0x61, 0x00, 0x0a]);
          const combined = new Uint8Array(header.length + raster.length + resetAlign.length);
          combined.set(header, 0);
          combined.set(raster, header.length);
          combined.set(resetAlign, header.length + raster.length);
          resolve(combined);
        } catch (_) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = imgSrc;
    });
  }

  async function findWritableCharacteristic(server) {
    const services = await server.getPrimaryServices();
    for (const service of services) {
      const chars = await service.getCharacteristics();
      for (const ch of chars) {
        if (ch.properties && (ch.properties.writeWithoutResponse || ch.properties.write)) {
          return ch;
        }
      }
    }
    throw new Error('Characteristic tulis ESC/POS tidak ditemukan pada printer Bluetooth');
  }

  const manualDisconnects = new Set();
  const retryTimers = new Map();
  const RETRY_DELAYS = [1500, 4000, 8000, 15000];

  function getPrinterObj(id) {
    return (typeof state !== 'undefined' && Array.isArray(state.printers))
      ? state.printers.find((x) => x.id === id)
      : null;
  }

  function isPrinterConnected(id) {
    const c = btConnections.get(id);
    return !!(c && c.device && c.device.gatt && c.device.gatt.connected);
  }

  function setPrinterConnected(id, val) {
    const p = getPrinterObj(id);
    if (!p || p.connected === val) return;
    p.connected = val;
    if (typeof saveLocalState === 'function') saveLocalState();
    // Segarkan layar hanya di halaman Kelola (tempat status ditampilkan) agar tidak mengganggu input kasir
    if (typeof state !== 'undefined' && state.tab === 'kelola' && typeof render === 'function') render();
  }

  function withTimeout(promise, ms, msg) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(msg || 'Waktu koneksi habis')), ms);
      promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
    });
  }

  function scheduleSilentRetry(printerId, attempt) {
    if (attempt >= RETRY_DELAYS.length) return;
    clearTimeout(retryTimers.get(printerId));
    retryTimers.set(printerId, setTimeout(async () => {
      if (isPrinterConnected(printerId) || manualDisconnects.has(printerId)) return;
      try {
        await reconnectSavedBluetoothPrinter(printerId, { allowPicker: false });
      } catch (_) {
        scheduleSilentRetry(printerId, attempt + 1);
      }
    }, RETRY_DELAYS[attempt]));
  }

  async function connectBluetoothDevice(device, printerId = null) {
    if (!device || !device.gatt) {
      throw new Error('Perangkat Bluetooth tidak mendukung GATT');
    }

    const server = device.gatt.connected ? device.gatt : await withTimeout(device.gatt.connect(), 10000, 'Printer tidak terjangkau / belum menyala');
    const char = await findWritableCharacteristic(server);

    const connEntry = { device, server, char, printerId };
    btConnections.set(device.id, connEntry);
    if (printerId) {
      btConnections.set(printerId, connEntry);
      manualDisconnects.delete(printerId);
      const meta = loadSavedBtMeta();
      meta[printerId] = {
        deviceId: device.id,
        deviceName: device.name || ''
      };
      saveBtMeta(meta);
      device.__dpPrinterId = printerId;
      const p = getPrinterObj(printerId);
      if (p) {
        p.btDeviceId = device.id;
        if (device.name) p.btRealName = device.name;
      }
      setPrinterConnected(printerId, true);
    }

    if (!device.__dpBound) {
      device.__dpBound = true;
      device.addEventListener('gattserverdisconnected', () => {
        const pid = device.__dpPrinterId;
        if (!pid) return;
        setPrinterConnected(pid, false);
        // Putus tak sengaja (pindah aplikasi, printer tidur) -> sambung ulang otomatis tanpa pilih printer
        if (!manualDisconnects.has(pid)) scheduleSilentRetry(pid, 0);
      });
    }

    return connEntry;
  }

  async function pairAndConnectBluetoothPrinter(printerId = null, forceAll = false) {
    if (!navigator.bluetooth || typeof navigator.bluetooth.requestDevice !== 'function') {
      throw new Error('Browser ini belum mendukung Web Bluetooth (gunakan Chrome/Edge di Android/Desktop)');
    }

    const p = printerId ? getPrinterObj(printerId) : null;
    const realName = (!forceAll && p && p.btRealName) ? String(p.btRealName) : '';
    // Jika nama printer sudah dikenal, daftar pilihan hanya menampilkan printer itu saja
    const options = realName
      ? { filters: [{ namePrefix: realName }], optionalServices: COMMON_PRINTER_SERVICES }
      : { acceptAllDevices: true, optionalServices: COMMON_PRINTER_SERVICES };

    const device = await navigator.bluetooth.requestDevice(options);

    const conn = await connectBluetoothDevice(device, printerId);
    if (p) {
      p.connected = true;
      p.btDeviceId = device.id;
      p.btRealName = device.name || '';
      p.btDeviceName = device.name || p.name;
      if (!p.connection || p.connection === 'Bluetooth / USB') {
        p.connection = 'Bluetooth';
      }
      if (typeof saveLocalState === 'function') saveLocalState();
    }
    return conn;
  }

  async function reconnectSavedBluetoothPrinter(printerId, opts = {}) {
    const allowPicker = opts.allowPicker !== false;
    if (isPrinterConnected(printerId)) return btConnections.get(printerId);

    const p = getPrinterObj(printerId);
    const meta = loadSavedBtMeta()[printerId] || {};
    const targetDeviceId = (p && p.btDeviceId) || meta.deviceId;
    const targetName = (p && p.btRealName) || meta.deviceName || '';

    // 1) Perangkat yang masih diingat di sesi ini
    const existing = btConnections.get(printerId) || (targetDeviceId ? btConnections.get(targetDeviceId) : null);
    if (existing && existing.device && existing.device.gatt) {
      try {
        return await connectBluetoothDevice(existing.device, printerId);
      } catch (_) {}
    }

    // 2) Perangkat yang sudah pernah diizinkan (tanpa dialog pilih printer)
    if (navigator.bluetooth && typeof navigator.bluetooth.getDevices === 'function') {
      try {
        const devices = await navigator.bluetooth.getDevices();
        const match = devices.find((d) => targetDeviceId && d.id === targetDeviceId)
          || (targetName ? devices.find((d) => d.name === targetName) : null);
        if (match) {
          return await connectBluetoothDevice(match, printerId);
        }
      } catch (_) {}
    }

    if (!allowPicker) throw new Error('Printer belum terhubung');

    // 3) Terakhir: dialog pilih printer (hanya jika benar-benar perlu)
    return await pairAndConnectBluetoothPrinter(printerId);
  }

  function disconnectBluetoothPrinter(printerId) {
    const p = getPrinterObj(printerId);
    const meta = loadSavedBtMeta()[printerId] || {};
    const targetDeviceId = (p && p.btDeviceId) || meta.deviceId;

    manualDisconnects.add(printerId);
    clearTimeout(retryTimers.get(printerId));

    const conn = btConnections.get(printerId) || (targetDeviceId ? btConnections.get(targetDeviceId) : null);
    if (conn && conn.device && conn.device.gatt && conn.device.gatt.connected) {
      try {
        conn.device.gatt.disconnect();
      } catch (_) {}
    }
    if (printerId) btConnections.delete(printerId);
    if (targetDeviceId) btConnections.delete(targetDeviceId);

    if (p) {
      p.connected = false;
      if (typeof saveLocalState === 'function') saveLocalState();
    }
  }

  // Pilih ulang / ganti perangkat Bluetooth untuk printer ini
  async function repairBluetoothPrinter(printerId) {
    try {
      disconnectBluetoothPrinter(printerId);
      const p = getPrinterObj(printerId);
      if (p) { p.btDeviceId = ''; p.btRealName = ''; }
      const meta = loadSavedBtMeta();
      delete meta[printerId];
      saveBtMeta(meta);
      await pairAndConnectBluetoothPrinter(printerId, true);
      if (typeof render === 'function') render();
      if (typeof toast === 'function') toast(`Printer ${p ? p.name : ''} terhubung ke perangkat baru`);
    } catch (err) {
      if (typeof render === 'function') render();
      if (typeof toast === 'function') toast((err && err.message) ? err.message : 'Gagal memilih printer');
    }
  }

  async function sendRawBytesToBluetoothPrinter(printerId, bytes, chunkSize = 180) {
    const writeAll = async (ch) => {
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const slice = bytes.slice(i, i + chunkSize);
        if (ch.properties && ch.properties.writeWithoutResponse && typeof ch.writeValueWithoutResponse === 'function') {
          await ch.writeValueWithoutResponse(slice);
        } else {
          await ch.writeValue(slice);
        }
        await new Promise((r) => setTimeout(r, 25));
      }
    };

    let conn = isPrinterConnected(printerId) ? btConnections.get(printerId) : null;
    if (!conn || !conn.char) {
      conn = await reconnectSavedBluetoothPrinter(printerId);
    }
    try {
      await writeAll(conn.char);
    } catch (err) {
      // Koneksi lama ternyata sudah mati: sambung ulang sekali lalu kirim lagi
      btConnections.delete(printerId);
      conn = await reconnectSavedBluetoothPrinter(printerId);
      await writeAll(conn.char);
    }
  }

  async function toggleReconnectPrinter(printerId) {
    const p = getPrinterObj(printerId);
    try {
      if (isPrinterConnected(printerId)) {
        disconnectBluetoothPrinter(printerId);
        if (typeof render === 'function') render();
        if (typeof toast === 'function') toast(`Koneksi ${p ? p.name : ''} diputus`);
        return false;
      }
      await reconnectSavedBluetoothPrinter(printerId);
      if (typeof render === 'function') render();
      if (typeof toast === 'function') toast(`Printer ${p ? p.name : ''} terhubung`);
      return true;
    } catch (err) {
      if (typeof render === 'function') render();
      if (typeof toast === 'function') {
        toast((err && err.message) ? err.message : 'Gagal menghubungkan printer Bluetooth');
      }
      return false;
    }
  }

  // Samakan penanda "terhubung" di data dengan kondisi koneksi sebenarnya
  function normalizePrinterConnFlags() {
    if (typeof state === 'undefined' || !Array.isArray(state.printers)) return;
    for (const p of state.printers) p.connected = isPrinterConnected(p.id);
  }

  // Sambung otomatis semua printer yang pernah dipasangkan (tanpa dialog)
  let autoRunning = false;
  async function autoConnectSavedPrinters() {
    if (autoRunning || typeof state === 'undefined' || !Array.isArray(state.printers)) return;
    autoRunning = true;
    try {
      for (const p of state.printers) {
        if (p.enabled === false || isPrinterConnected(p.id)) continue;
        if (!(p.btDeviceId || p.btRealName || loadSavedBtMeta()[p.id])) continue;
        if (manualDisconnects.has(p.id)) continue;
        try {
          await reconnectSavedBluetoothPrinter(p.id, { allowPicker: false });
        } catch (_) {}
      }
    } finally {
      autoRunning = false;
    }
  }

  async function testPrintBluetoothPrinter(printerId) {
    const p = (typeof state !== 'undefined' && Array.isArray(state.printers))
      ? state.printers.find((x) => x.id === printerId)
      : null;
    const st = (typeof getEffectiveStoreSettings === 'function')
      ? getEffectiveStoreSettings()
      : ((typeof state !== 'undefined' && state.store) ? state.store : {});
    try {
      const is80mm = p && String(p.paperWidth || '').includes('80');
      const widthChars = is80mm ? 48 : 32;
      const maxLogoPx = is80mm ? 320 : 224;
      const testLines = [
        { text: st.name || "D'PAWIRO", align: 'center', bold: true },
        ...(st.address ? [{ text: st.address, align: 'center', small: true }] : []),
        ...(st.phone ? [{ text: `Telp/WA: ${st.phone}`, align: 'center', small: true }] : []),
        '--------------------------------',
        { text: 'TEST CETAK PRINTER', align: 'center', bold: true },
        `Printer: ${p ? p.name : printerId}`,
        `Peran  : ${p ? p.role : '-'}`,
        `Kertas : ${p ? p.paperWidth : '58mm'}`,
        `Waktu  : ${new Date().toLocaleString('id-ID')}`,
        '--------------------------------',
        ...(st.footer ? [{ text: st.footer, align: 'center' }] : [{ text: 'Koneksi Bluetooth OK', align: 'center' }])
      ];
      const textBytes = buildEscPosReceiptBytes(testLines, widthChars);
      let logoBytes = null;
      if (st.logo && typeof imageSrcToEscPosRaster === 'function') {
        logoBytes = await imageSrcToEscPosRaster(st.logo, maxLogoPx);
      }
      let finalBytes = textBytes;
      if (logoBytes && logoBytes.length) {
        finalBytes = new Uint8Array(logoBytes.length + textBytes.length);
        finalBytes.set(logoBytes, 0);
        finalBytes.set(textBytes, logoBytes.length);
      }
      await sendRawBytesToBluetoothPrinter(printerId, finalBytes);
      if (typeof render === 'function') render();
      if (typeof toast === 'function') toast(`Test cetak terkirim ke ${p ? p.name : 'printer'}`);
    } catch (err) {
      if (typeof render === 'function') render();
      if (typeof toast === 'function') {
        toast((err && err.message) ? err.message : 'Gagal test cetak Bluetooth');
      }
    }
  }

  window.buildEscPosReceiptBytes = buildEscPosReceiptBytes;
  window.imageSrcToEscPosRaster = imageSrcToEscPosRaster;
  window.pairAndConnectBluetoothPrinter = pairAndConnectBluetoothPrinter;
  window.reconnectSavedBluetoothPrinter = reconnectSavedBluetoothPrinter;
  window.disconnectBluetoothPrinter = disconnectBluetoothPrinter;
  window.sendRawBytesToBluetoothPrinter = sendRawBytesToBluetoothPrinter;
  window.toggleReconnectPrinter = toggleReconnectPrinter;
  window.repairBluetoothPrinter = repairBluetoothPrinter;
  window.normalizePrinterConnFlags = normalizePrinterConnFlags;
  window.autoConnectSavedPrinters = autoConnectSavedPrinters;
  window.isPrinterBtConnected = isPrinterConnected;
  window.testPrintBluetoothPrinter = testPrintBluetoothPrinter;

  window.addEventListener('load', () => {
    normalizePrinterConnFlags();
    setTimeout(autoConnectSavedPrinters, 1500);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) setTimeout(autoConnectSavedPrinters, 800);
  });
})();
