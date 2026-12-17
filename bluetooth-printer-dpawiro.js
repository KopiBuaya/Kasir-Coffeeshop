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

  function formatEscPosLeftRight(leftText, rightText, width = 32) {
    const l = String(leftText ?? '');
    const r = String(rightText ?? '');
    if (!r) return l.slice(0, width);
    if (l.length + r.length + 1 <= width) {
      return l + ' '.repeat(width - l.length - r.length) + r;
    }
    return l.slice(0, width) + '\n' + ' '.repeat(Math.max(0, width - r.length)) + r;
  }

  function buildEscPosReceiptBytes(lines = [], width = 32) {
    const encoder = new TextEncoder();
    const chunks = [];
    chunks.push(new Uint8Array([0x1b, 0x40])); // ESC @ (Initialize)
    chunks.push(new Uint8Array([0x1b, 0x21, 0x00])); // Normal font
    chunks.push(new Uint8Array([0x1b, 0x61, 0x00])); // Left align

    for (const entry of lines) {
      if (entry && typeof entry === 'object' && ('left' in entry || 'right' in entry)) {
        if (entry.bold) chunks.push(new Uint8Array([0x1b, 0x45, 0x01]));
        const lineStr = formatEscPosLeftRight(entry.left || '', entry.right || '', width);
        chunks.push(encoder.encode(lineStr + '\n'));
        if (entry.bold) chunks.push(new Uint8Array([0x1b, 0x45, 0x00]));
      } else if (entry && typeof entry === 'object' && 'text' in entry) {
        const alignCmd = entry.align === 'center' ? 0x01 : (entry.align === 'right' ? 0x02 : 0x00);
        chunks.push(new Uint8Array([0x1b, 0x61, alignCmd]));
        if (entry.bold) chunks.push(new Uint8Array([0x1b, 0x45, 0x01]));
        chunks.push(encoder.encode(String(entry.text) + '\n'));
        if (entry.bold) chunks.push(new Uint8Array([0x1b, 0x45, 0x00]));
        chunks.push(new Uint8Array([0x1b, 0x61, 0x00]));
      } else {
        const rawLine = String(entry);
        const outLine = /^[-=]+$/.test(rawLine) ? rawLine[0].repeat(width) : rawLine;
        chunks.push(encoder.encode(outLine + '\n'));
      }
    }

    chunks.push(new Uint8Array([0x0a, 0x0a, 0x0a, 0x0a]));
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

  async function connectBluetoothDevice(device, printerId = null) {
    if (!device || !device.gatt) {
      throw new Error('Perangkat Bluetooth tidak mendukung GATT');
    }

    let server = device.gatt.connected ? device.gatt : await device.gatt.connect();
    const char = await findWritableCharacteristic(server);

    const connEntry = { device, server, char, printerId };
    btConnections.set(device.id, connEntry);
    if (printerId) {
      btConnections.set(printerId, connEntry);
      const meta = loadSavedBtMeta();
      meta[printerId] = {
        deviceId: device.id,
        deviceName: device.name || 'Printer Bluetooth'
      };
      saveBtMeta(meta);
    }

    device.addEventListener('gattserverdisconnected', () => {
      if (printerId && typeof state !== 'undefined' && Array.isArray(state.printers)) {
        const p = state.printers.find((x) => x.id === printerId);
        if (p) {
          p.connected = false;
          if (typeof saveLocalState === 'function') saveLocalState();
          if (typeof render === 'function') render();
        }
      }
    });

    return connEntry;
  }

  async function pairAndConnectBluetoothPrinter(printerId = null) {
    if (!navigator.bluetooth || typeof navigator.bluetooth.requestDevice !== 'function') {
      throw new Error('Browser ini belum mendukung Web Bluetooth (gunakan Chrome/Edge di Android/Desktop)');
    }

    const device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: COMMON_PRINTER_SERVICES
    });

    const conn = await connectBluetoothDevice(device, printerId);
    if (printerId && typeof state !== 'undefined' && Array.isArray(state.printers)) {
      const p = state.printers.find((x) => x.id === printerId);
      if (p) {
        p.connected = true;
        p.btDeviceId = device.id;
        p.btDeviceName = device.name || p.name;
        if (!p.connection || p.connection === 'Bluetooth / USB') {
          p.connection = 'Bluetooth';
        }
        if (typeof saveLocalState === 'function') saveLocalState();
      }
    }
    return conn;
  }

  async function reconnectSavedBluetoothPrinter(printerId) {
    const p = (typeof state !== 'undefined' && Array.isArray(state.printers))
      ? state.printers.find((x) => x.id === printerId)
      : null;
    const meta = loadSavedBtMeta()[printerId] || {};
    const targetDeviceId = (p && p.btDeviceId) || meta.deviceId;

    let existing = btConnections.get(printerId) || (targetDeviceId ? btConnections.get(targetDeviceId) : null);
    if (existing && existing.device && existing.device.gatt) {
      try {
        const conn = await connectBluetoothDevice(existing.device, printerId);
        if (p) p.connected = true;
        if (typeof saveLocalState === 'function') saveLocalState();
        return conn;
      } catch (_) {}
    }

    if (navigator.bluetooth && typeof navigator.bluetooth.getDevices === 'function' && targetDeviceId) {
      try {
        const devices = await navigator.bluetooth.getDevices();
        const match = devices.find((d) => d.id === targetDeviceId);
        if (match) {
          const conn = await connectBluetoothDevice(match, printerId);
          if (p) p.connected = true;
          if (typeof saveLocalState === 'function') saveLocalState();
          return conn;
        }
      } catch (_) {}
    }

    return await pairAndConnectBluetoothPrinter(printerId);
  }

  function disconnectBluetoothPrinter(printerId) {
    const p = (typeof state !== 'undefined' && Array.isArray(state.printers))
      ? state.printers.find((x) => x.id === printerId)
      : null;
    const meta = loadSavedBtMeta()[printerId] || {};
    const targetDeviceId = (p && p.btDeviceId) || meta.deviceId;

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

  async function sendRawBytesToBluetoothPrinter(printerId, bytes, chunkSize = 180) {
    let conn = btConnections.get(printerId);
    if (!conn || !conn.char || !conn.device || !conn.device.gatt || !conn.device.gatt.connected) {
      conn = await reconnectSavedBluetoothPrinter(printerId);
    }

    const ch = conn.char;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.slice(i, i + chunkSize);
      if (ch.properties && ch.properties.writeWithoutResponse && typeof ch.writeValueWithoutResponse === 'function') {
        await ch.writeValueWithoutResponse(slice);
      } else {
        await ch.writeValue(slice);
      }
      await new Promise((r) => setTimeout(r, 25));
    }
  }

  async function toggleReconnectPrinter(printerId) {
    const p = (typeof state !== 'undefined' && Array.isArray(state.printers))
      ? state.printers.find((x) => x.id === printerId)
      : null;
    try {
      if (p && p.connected) {
        disconnectBluetoothPrinter(printerId);
        if (typeof render === 'function') render();
        if (typeof toast === 'function') toast(`Koneksi ${p.name} diputus`);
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
        ...(st.address ? [{ text: st.address, align: 'center' }] : []),
        ...(st.phone ? [{ text: `Telp/WA: ${st.phone}`, align: 'center' }] : []),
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
  window.testPrintBluetoothPrinter = testPrintBluetoothPrinter;
})();
