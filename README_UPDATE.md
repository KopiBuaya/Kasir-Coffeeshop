# Tambahan: tombol "Mulai dari Nol"

Hanya file app_update-v2_7_4-pdf-table.js yang berubah.
- Lokasi: Kelola > Toko & Outlet > Akun, Database & Backup Data > "Mulai dari Nol".
- Berlaku untuk OUTLET AKTIF saja.
- Selalu dihapus: transaksi, kas keluar, bill tersimpan, catatan stok menu & bahan, log cetak.
- Pilihan menu & bahan: (1) pertahankan, stok di-nol-kan [default], (2) pertahankan semuanya, (3) kosongkan total.
- Tidak dihapus: pengaturan toko, printer, pelanggan, diskon kategori/keseluruhan, PIN, daftar outlet.
- Pengaman: PIN, ketik HAPUS, backup JSON otomatis diunduh dulu.

---

# D'PAWIRO Kasir v3.0.0 — Alur Dapur, Cetak Semua, PIN Pengaman, Ringkasan Harian

Isi paket yang berubah (upload bersama file lama; bluetooth-printer-dpawiro.js, manifest.json, icons, sw.js TIDAK berubah):
- app_update-v2_7_4-pdf-table.js, index.html (hanya nomor versi), README_UPDATE.md

Cara pasang: upload ke hosting HTTPS, buka di Chrome, hard refresh sekali.

## Perubahan v3.0.0

1. Pesanan masuk dapur/bar SEBELUM bayar
- Tombol "Simpan Bill" kini "Simpan & Kirim": bill disimpan dan tiket Dapur + Bar langsung tercetak.
- Tambahan pesanan: hanya item BARU yang dicetak, ditandai "TAMBAHAN #2" dst. Item tidak pernah tercetak dobel.
- Di keranjang tiap item menampilkan "✓ n terkirim". Di Bill Tersimpan ada status terkirim / "⚠ n item belum ke dapur/bar" dan tombol "Kirim Dapur/Bar" untuk mencoba lagi jika printer sempat mati.
- Tiket otomatis hanya ke printer berfungsi Dapur / Meja Bar (atau "Tiket Pesanan Umum"), tidak pernah ke printer struk kasir.
- Bayar langsung tanpa simpan bill juga otomatis mengirim tiket dapur/bar.

2. Cetak lebih sedikit ketukan
- Setelah Bayar: tiket dapur/bar (yang belum terkirim) + struk tercetak otomatis.
- Di layar struk ada tombol besar "Cetak Semua (Struk + Dapur + Bar)". Tiket dapur/bar tidak dicetak ulang untuk item yang sudah terkirim; tombol Dapur / Meja Bar manual tetap ada untuk cetak ulang.
- Kelola > Toko & Outlet > Keamanan & Alur Pesanan: saklar "Kirim ke Dapur/Bar otomatis" dan "Cetak struk otomatis setelah bayar".

3. Pengaman
- PIN 4-6 angka (Kelola > Toko & Outlet > Keamanan). Disimpan sebagai hash dan ikut tersinkron antar HP.
- Dengan PIN: hapus menu, bahan, kategori, pengeluaran, outlet, Refund, Reset Riwayat, Restore Backup, dan hapus bill yang sudah dikirim ke dapur selalu minta PIN. Salah 5 kali = terkunci 30 detik.
- Reset Riwayat & Restore juga harus mengetik HAPUS dan otomatis mengunduh file backup lebih dulu.
- Hapus pelanggan, printer, bill belum terkirim, dan "Kosongkan" keranjang minta konfirmasi (tanpa PIN).
- Tanpa PIN, semua aksi di atas tetap minta konfirmasi, dan dialog mengingatkan untuk mengatur PIN.

4. Ringkasan & fitur baru
- Layar Kasir: omzet hari ini, jumlah transaksi, bill terbuka (jumlah & nilai), dan 3 menu terlaris hari ini (refund tidak dihitung).
- Nomor antrean Take Away (A-001, A-002, ...), reset otomatis tiap hari, tampil di keranjang, bill, struk, dan tiket dapur/bar. Take Away boleh tanpa nama/meja.
- Pindah Meja (Bill Tersimpan): jika meja tujuan sudah punya bill, bisa digabung.
- Pisah Bill (Bill Tersimpan): pilih jumlah item per menu untuk dipindah ke bill baru, lalu bayar terpisah.

Catatan: PIN adalah pengaman dari salah tap dan penyalahgunaan biasa, bukan enkripsi kuat. Jika PIN lupa, hapus field `settings.pinHash` pada dokumen dpawiro_kasir/main di Firebase.

---

# D'PAWIRO Kasir v2.9.9 — Tema Biru & Putih + Tombol Cetak Besar + Struk Rapi + Kategori per Printer

Isi paket (upload semuanya, termasuk folder `icons`):
- index.html, app_update-v2_7_4-pdf-table.js, bluetooth-printer-dpawiro.js (sw.js TIDAK disertakan: biarkan sw.js yang sudah ada di hosting)
- manifest.json, icons/icon-192.png, icons/icon-512.png

Perubahan:
- Tema warna: biru kalem (#2a62c4) & putih; tombol sekunder biru sangat muda. Mode gelap: latar biru-navy tua dengan aksen biru muda. Teks kontras minimal 4,5:1.
- Keranjang (Pesanan): font & tinggi tombol diperbesar (Dine In/Take Away, Tunai/QRIS/Transfer, Simpan Bill, Bayar, Menu, Kosongkan, +/-), teks bantu dan label lebih besar.
- Tombol cetak (Cetak Tagihan, Cetak Pesanan, Printer Dapur, Meja Bar, Cetak Sekarang, Cetak Ulang, Test Cetak) dibuat jauh lebih besar; Cetak Tagihan full-width. Tombol kecil lain juga sedikit diperbesar.
- Struk Bluetooth: teks dibungkus per kata sesuai lebar kertas (32 kolom untuk 58mm, 48 untuk 80mm), nama item panjang tidak lagi terpotong, kolom harga rata kanan, judul rata tengah dibuat dengan spasi (tidak bergantung perintah align printer), karakter non-ASCII dibersihkan, label (No, Tgl, Tipe, ...) sejajar.

- Printer Dapur / Meja Bar: kini tiap printer punya pilihan "Kategori yang dicetak" (Kelola > Printer). Item hanya dicetak di printer yang kategorinya cocok. Jika pesanan tidak punya item untuk printer itu, tiket tidak dicetak (dulu mencetak semua item). Bila belum ada kategori dipilih, sistem memakai tebakan dari nama menu seperti sebelumnya.

- Header struk: alamat, telp/WA, TikTok, dan IG kini memakai huruf lebih kecil dan masing-masing di baris sendiri (tidak menyatu/terpotong lagi).
- Tiket Dapur & Meja Bar: tanpa header D'PAWIRO dan tanpa footer; hanya judul besar "DAPUR" atau "MEJA BAR" (huruf 2x), lalu info pesanan dan item.

- Bluetooth: printer yang pernah dipasangkan kini tersambung otomatis saat aplikasi dibuka / kembali ke aplikasi, dan menyambung ulang sendiri jika terputus. Saat cetak, tidak ada lagi dialog pilih printer kecuali memang belum pernah dipasangkan. Jika dialog muncul, hanya printer tersimpan yang ditampilkan. Tombol baru "Ganti Perangkat" di Kelola > Printer untuk memilih perangkat lain. Status "Terhubung" kini mengikuti kondisi koneksi sebenarnya.

Cara pasang: upload ke hosting HTTPS, buka di Chrome, hard refresh sekali.
