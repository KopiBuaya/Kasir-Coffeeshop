/**
 * D'PAWIRO POS - Direct Bluetooth Thermal Printer (Web Bluetooth + ESC/POS)
 * 
 * CARA PAKAI (Tanpa mengedit file utama app_update-v2_7_3-fixed (1)_2.js):
 * 1. Simpan file ini satu folder dengan index.html dan file JS utama Anda.
 * 2. Di file index.html, tambahkan baris berikut TEPAT DI BAWAH tag <script> file JS utama Anda:
 *    <script src="bluetooth-printer-dpawiro.js"></script>
 * 3. Upload ulang ke hosting (pastikan menggunakan HTTPS) lalu refresh halaman di browser Android (Chrome/Edge/Brave).
 */

const BT_CONN_CACHE = new Map(); // printerId -> { device, server, char }

function getEscPosServiceUuids() {
  return [
    '000018f0-0000-1000-8000-00805f9b34fb', // Umum printer thermal BLE
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // Serial/print service umum
    '49535343-fe7d-4ae5-8fa9-9fafd205e455'  // Modul BLE serial umum
  ];
}

async function connectBluetoothPrinterDirect(printerOrId) {
  const printer = (typeof printerOrId === 'object' && printerOrId)
    ? printerOrId
    : ((typeof state === 'object' && state && Array.isArray(state.printers))
        ? (state.printers.find((x) => x.id === printerOrId) || state.printers.find((x) => x.enabled !== false))
        : null);
  if (!printer) {
    throw new Error('Printer tidak ditemukan');
  }
  if (!navigator.bluetooth || typeof navigator.bluetooth.requestDevice !== 'function') {
    throw new Error('Browser ini tidak mendukung Web Bluetooth langsung. Gunakan Chrome di Android (HTTPS).');
  }

  const cacheKey = printer.id || 'default_bt_printer';
  const cached = BT_CONN_CACHE.get(cacheKey);
  if (cached && cached.char && cached.device && cached.device.gatt && cached.device.gatt.connected) {
    return cached;
  }

  let device = cached ? cached.device : null;
  if (!device) {
    device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: getEscPosServiceUuids()
    });
  }

  const server = device.gatt.connected ? device.gatt : await device.gatt.connect();
  let targetChar = null;

  const services = await server.getPrimaryServices();
  for (const svc of services) {
    const chars = await svc.getCharacteristics();
    for (const ch of chars) {
      if (ch.properties.writeWithoutResponse || ch.properties.write) {
        targetChar = ch;
        break;
      }
    }
    if (targetChar) break;
  }

  if (!targetChar) {
    throw new Error('Karakteristik tulis (write) printer Bluetooth tidak ditemukan.');
  }

  const entry = { device, server, char: targetChar };
  BT_CONN_CACHE.set(cacheKey, entry);
  printer.btDeviceName = device.name || printer.name;
  printer.connected = true;
  return entry;
}

function formatEscPosLeftRight(leftText, rightText, width = 32) {
  const l = String(leftText ?? '');
  const r = String(rightText ?? '');
  if (!r) return l;
  if (l.length + r.length + 1 <= width) {
    return l + ' '.repeat(width - l.length - r.length) + r;
  }
  return l + '\n' + ' '.repeat(Math.max(0, width - r.length)) + r;
}

function buildEscPosReceiptBytes(lines = []) {
  const encoder = new TextEncoder();
  const chunks = [];
  chunks.push(new Uint8Array([0x1b, 0x40])); // ESC @ (Initialize)
  chunks.push(new Uint8Array([0x1b, 0x21, 0x00])); // Normal font crisp
  chunks.push(new Uint8Array([0x1b, 0x61, 0x00])); // Left align
  for (const entry of lines) {
    if (entry && typeof entry === 'object' && ('left' in entry || 'right' in entry)) {
      const lineStr = formatEscPosLeftRight(entry.left || '', entry.right || '', 32);
      chunks.push(encoder.encode(lineStr + '\n'));
    } else {
      chunks.push(encoder.encode(String(entry) + '\n'));
    }
  }
  chunks.push(new Uint8Array([0x0a, 0x0a, 0x0a, 0x0a])); // Feed kertas cukup
  const totalLen = chunks.reduce((acc, arr) => acc + arr.length, 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const arr of chunks) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

async function sendRawBytesToBluetoothPrinter(printerId, bytes) {
  const printer = (typeof printerId === 'object' && printerId)
    ? printerId
    : ((state.printers || []).find((x) => x.id === printerId) || (state.printers || []).find((x) => x.enabled !== false));
  if (!printer) throw new Error('Printer tidak ditemukan');
  const { char } = await connectBluetoothPrinterDirect(printer);

  const chunkSize = 120; // Aman untuk paket BLE MTU standar
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.slice(i, i + chunkSize);
    if (char.properties.writeWithoutResponse && typeof char.writeValueWithoutResponse === 'function') {
      await char.writeValueWithoutResponse(slice);
    } else {
      await char.writeValue(slice);
    }
  }
}

async function toggleReconnectPrinter(id) {
  const p = (state.printers || []).find((x) => x.id === id);
  if (!p) return;
  p.reconnecting = true;
  p.enabled = true;
  p.lastReconnectAt = new Date().toISOString();
  if (typeof saveLocalState === 'function') saveLocalState();
  if (typeof render === 'function') render();

  try {
    const isBt = /bluetooth/i.test(String(p.connection || ''));
    if (isBt) {
      await connectBluetoothPrinterDirect(p);
      const testBytes = buildEscPosReceiptBytes([
        (state.store && state.store.name) ? state.store.name : "D'PAWIRO",
        `Printer: ${p.name}`,
        'Koneksi Bluetooth OK',
        '--------------------------------'
      ]);
      await sendRawBytesToBluetoothPrinter(p.id, testBytes);
    } else {
      await new Promise((r) => setTimeout(r, 350));
    }

    p.reconnecting = false;
    p.connected = true;
    if (typeof saveLocalState === 'function') saveLocalState();
    if (typeof syncToFirestore === 'function') await syncToFirestore(true);
    if (typeof render === 'function') render();
    if (typeof toast === 'function') toast(`Terhubung & siap cetak: ${p.name}`);
  } catch (err) {
    p.reconnecting = false;
    p.connected = false;
    if (typeof saveLocalState === 'function') saveLocalState();
    if (typeof render === 'function') render();
    if (typeof toast === 'function') toast((err && err.message) ? err.message : `Gagal konek Bluetooth ke ${p.name}`);
  } finally {
    p.reconnecting = false;
  }
}
