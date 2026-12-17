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
