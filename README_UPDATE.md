# D'PAWIRO Kasir v2.9.6 — Tema Biru Navy Lembut, Rose & Putih + Tombol Cetak Besar + Struk Rapi + Kategori per Printer

Isi paket (upload semuanya, termasuk folder `icons`):
- index.html, app_update-v2_7_4-pdf-table.js, bluetooth-printer-dpawiro.js (sw.js TIDAK disertakan: biarkan sw.js yang sudah ada di hosting)
- manifest.json, icons/icon-192.png, icons/icon-512.png

Perubahan:
- Tema warna: biru navy lembut (tombol utama), rose/pink pudar (tombol sekunder & menu aktif), latar putih. Mode gelap: latar navy tua dengan aksen biru muda. Semua teks kontras minimal 4,5:1.
- Tombol cetak (Cetak Tagihan, Cetak Pesanan, Printer Dapur, Meja Bar, Cetak Sekarang, Cetak Ulang, Test Cetak) dibuat jauh lebih besar; Cetak Tagihan full-width. Tombol kecil lain juga sedikit diperbesar.
- Struk Bluetooth: teks dibungkus per kata sesuai lebar kertas (32 kolom untuk 58mm, 48 untuk 80mm), nama item panjang tidak lagi terpotong, kolom harga rata kanan, judul rata tengah dibuat dengan spasi (tidak bergantung perintah align printer), karakter non-ASCII dibersihkan, label (No, Tgl, Tipe, ...) sejajar.

- Printer Dapur / Meja Bar: kini tiap printer punya pilihan "Kategori yang dicetak" (Kelola > Printer). Item hanya dicetak di printer yang kategorinya cocok. Jika pesanan tidak punya item untuk printer itu, tiket tidak dicetak (dulu mencetak semua item). Bila belum ada kategori dipilih, sistem memakai tebakan dari nama menu seperti sebelumnya.

Cara pasang: upload ke hosting HTTPS, buka di Chrome, hard refresh sekali.
