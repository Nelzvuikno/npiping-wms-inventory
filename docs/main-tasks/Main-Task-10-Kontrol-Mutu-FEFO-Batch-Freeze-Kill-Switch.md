# Main Task 10: Web PPIC - Kontrol Mutu FEFO Terpusat dan Fitur Darurat Batch Freeze Kill-Switch

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 11 PPIC `Kontrol Mutu FEFO & Multi-UoM` [Node ID: `d0c0d2` / `SCMZj`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 1.2 Formula 3 RSL FEFO, Bagian 2 F-11, Bagian 3.1 Epic 2, Bagian 3.3 Data Model `InventoryBatch`, `StockBalance`)  

---

## Expected Result
Tim Pengendalian Mutu (Quality Control Specialist), Admin PPIC, serta Manajemen Supply Chain dapat memantau profil masa simpan seluruh persediaan barang jadi FMCG secara terpusat lintas 38 hub provinsi, menegakkan kebijakan alokasi First-Expired, First-Out (FEFO) secara otomatis berdasarkan perhitungan sisa umur simpan (*Remaining Shelf Life* / RSL %), membatasi penyaluran produk sesuai standar kepatuhan saluran penjualan (Modern Trade minimal 75% RSL vs General Trade minimal 50% RSL), serta memiliki kendali tombol darurat nasional (*Emergency Batch Freeze Kill-Switch*) yang mampu mengunci dan membekukan pergerakan suatu nomor batch yang terindikasi cacat produksi di seluruh Indonesia dalam waktu `<= 5 detik`. Sistem ini mengeliminasi risiko penolakan produk kedaluwarsa oleh jaringan ritel modern, menekan kerugian scrap kadaluwarsa dari baseline Rp 1.48 Miliar menjadi di bawah Rp 200 Juta per kuartal, serta menjamin kepatuhan regulasi BPOM dalam penarikan produk cacat (*Product Recall Traceability*).

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Quality Control (QC) Specialist`** atau **`National Supply Chain Manager`** untuk akses eksekusi pembekuan mutu (*Batch Freeze*) dan pembatalan pembekuan (*Unfreeze*), sedangkan peran lain hanya memiliki hak akses *Read-Only* (**MT-01**).
- Modul Master Produk Multi-UoM (**MT-02**) telah mendefinisikan total masa simpan (*shelf life days*) dan batas ambang RSL minimum per SKU.
- Modul Inbound Receiving (**MT-04**) telah mendaftarkan nomor batch pabrik, tanggal manufaktur (MFG), dan tanggal kedaluwarsa (EXP) ke dalam tabel `InventoryBatch`.

---

## User Journey
- `QC Specialist` membuka menu `Manajemen Mutu` pada sidebar kiri Aplikasi Web lalu memilih `Kontrol Mutu FEFO & Multi-UoM` (`Frame 11 PPIC - d0c0d2`).
- Pengguna melihat 5 kartu KPI kesehatan batch nasional (Total Batch Aktif, Lolos Modern Trade >= 75%, Khusus General Trade 50-74%, Kritis Near-Expiry < 50%, dan Batch Dibekukan).
- Pengguna menelusuri tabel matriks batch produk, memfilter berdasarkan kategori produk atau status saluran, serta memeriksa persentase RSL yang dihitung otomatis oleh sistem.
- Saat pesanan penjualan dirilis:
  * Jika pesanan untuk Modern Trade, sistem secara otomatis hanya mencadangkan stok dari nomor batch yang memiliki RSL >= 75%.
  * Jika pesanan untuk General Trade, sistem memprioritaskan batch yang memiliki RSL 50% sampai 74% guna menghabiskan stok yang mendekati ambang batas aman terlebih dahulu.
- Saat ditemukan cacat produksi massal pada nomor batch tertentu (misal: *Batch BATCH-202611-04A terindikasi bocor mikro*), QC Specialist membuka baris nomor batch tersebut lalu menekan tombol merah darurat: **`EKSEKUSI BATCH FREEZE NASIONAL`**.
- Sistem memunculkan dialog verifikasi keamanan tingkat tinggi: QC memilih alasan pembekuan, menentukan tingkat bahaya mutu, dan mengonfirmasi dengan kata sandi akunnya.
- Dalam waktu `<= 5 detik`, status batch di seluruh 38 gudang provinsi berubah menjadi `FROZEN`, tugas petik yang sedang berjalan di lorong gudang (**MT-06**) seketika dibatalkan otomatis, dan proses packing (**MT-07**) diblokir.
- Setelah sampel fisik diuji di laboratorium dan dinyatakan aman, Tim QC mengajukan *Unfreeze Request* dengan melampirkan berkas resmi *Certificate of Analysis (CoA)* berformat PDF.
- Direktur Supply Chain memvalidasi dokumen hasil lab dan memberikan persetujuan tanda tangan digital; status batch dipulihkan kembali menjadi `RELEASED` dan stok kembali tersedia untuk penjualan komersial.

---

## Acceptance Criteria:

**A. Kartu Metrik Kesehatan Umur Simpan Nasional (`Frame 11 - d0c0d2`)**
1. Bagian atas halaman Kontrol Mutu menampilkan 5 kartu KPI kesehatan persediaan:
   - **Kartu 1 - Total Batch Aktif Terdaftar:** menampilkan jumlah akumulasi seluruh nomor batch produk yang memiliki saldo fisik di 38 gudang (contoh: `184 Batch Aktif`).
   - **Kartu 2 - Batch Memenuhi Syarat Modern Trade (RSL >= 75%):** menampilkan jumlah batch yang lolos kualifikasi penerimaan ritel modern beserta persentase kepatuhan (contoh: `142 Batch - 77.2%`). Badge warna hijau.
   - **Kartu 3 - Batch Khusus General Trade (50% <= RSL < 75%):** menampilkan jumlah batch yang dibatasi khusus untuk penyaluran pasar tradisional/grosir (contoh: `32 Batch - 17.4%`). Badge warna kuning.
   - **Kartu 4 - Peringatan Kritis Near-Expiry (< 50% RSL / H-90 Hari):** menampilkan jumlah batch yang mendekati batas kedaluwarsa dan memerlukan percepatan penjualan (contoh: `8 Batch - 4.3%`). Badge warna oranye.
   - **Kartu 5 - Batch Dibekukan / Karantina (FROZEN):** menampilkan jumlah batch yang sedang dalam status penguncian darurat mutu (contoh: `2 Batch`). Badge warna merah berkedip.

**B. Formula Perhitungan Remaining Shelf Life (RSL %) & Matriks Kelayakan Saluran**
1. Rumus kalkulasi matematis RSL harian:
   - Dihitung otomatis untuk setiap batch:
     $$\text{RSL (\%)} = \left( \frac{\text{Tanggal Kedaluwarsa} - \text{Tanggal Hari Ini}}{\text{Tanggal Kedaluwarsa} - \text{Tanggal Produksi}} \right) \times 100\%$$
2. Matriks kebijakan alokasi pesanan penjualan:
   - `MODERN_TRADE_ELIGIBLE` ($\text{RSL} \ge 75\%$): bebas dialokasikan untuk seluruh saluran penjualan tanpa batasan.
   - `GENERAL_TRADE_ONLY` ($50\% \le \text{RSL} < 75\%$): dilarang dialokasikan untuk pesanan Modern Trade; hanya diizinkan untuk pasar grosir tradisional.
   - `CLEARANCE_PROMO` ($25\% \le \text{RSL} < 50\%$): dibatasi hanya untuk pesanan program promosi cuci gudang atau diskon khusus.
   - `NEAR_EXPIRY_CRITICAL` ($0\% < \text{RSL} < 25\%$): dilarang untuk penjualan reguler; memicu notifikasi evaluasi retur ke pabrik atau pemusnahan scrap.
   - `EXPIRED_SCRAP` ($\text{RSL} \le 0\%$): produk kedaluwarsa; sistem otomatis memindahkan stok ke status karantina pemusnahan.

**C. Tabel Matriks Kontrol Mutu FEFO Lintas 38 Gudang**
1. Struktur kolom tabel kontrol mutu menampilkan data:
   - `Kode SKU & Nama Produk`: teks lengkap SKU beserta varian kemasan.
   - `Nomor Batch Produksi`: nomor batch pabrik (contoh: `BATCH-202611-04A`).
   - `Tanggal Produksi (MFG) & Expired (EXP)`: tanggal pembuatan dan kedaluwarsa beserta hitung mundur sisa hari aktif (contoh: *Exp: 14 Des 2027 - Sisa 398 Hari*).
   - `Indikator Sisa Umur Simpan (RSL %)`: persentase angka dilengkapi bar progres warna semantik (Hijau >= 75%, Kuning 50-74%, Oranye 25-49%, Merah < 25%).
   - `Kelayakan Saluran`: label badge penanda Modern Trade / General Trade / Promo.
   - `Persebaran Stok Nasional`: total stok fisik di 38 gudang provinsi (Pallet / Karton / Pcs).
   - `Status QC`: badge `RELEASED` (Hijau), `QUARANTINED` (Kuning), `FROZEN` (Merah), atau `SCRAP` (Hitam).
   - `Aksi`: tombol `Lihat Persebaran 38 Gudang`, `Investigasi Mutu`, dan tombol merah `Freeze Batch`.

**D. Modal Persebaran Stok Batch di 38 Gudang Provinsi**
1. Menekan tombol `Lihat Persebaran 38 Gudang` pada baris tabel membuka modal rincian:
   - Menampilkan tabel saldo fisik batch tersebut di setiap cabang provinsi: Nama Gudang, Lokasi Bin Rak yang menampung, Kuantitas Tersimpan (Pallet / Karton), dan Tanggal Kedatangan Inbound.

**E. Tombol Darurat Batch Freeze Kill-Switch (Emergency Freeze)**
1. Akses tombol eksekusi:
   - Tombol merah menyala `EKSEKUSI BATCH FREEZE NASIONAL` hanya dapat diklik oleh pengguna dengan peran **`QC Specialist`**, **`National Supply Chain Manager`**, atau **`SuperAdmin`**.
2. Batas waktu eksekusi propagasi sistem:
   - Backend wajib menyelesaikan proses penguncian batch di seluruh database 38 hub provinsi dalam waktu **<= 5 detik**.
3. Dampak sistemik otomatis pasca-eksekusi:
   - Status entitas batch seketika berubah menjadi `FROZEN`.
   - Pada database stok, seluruh saldo yang memiliki batch tersebut diubah statusnya menjadi `FROZEN_LOCK` dengan kunci alokasi mutlak (*Hard Allocation Lock*).
   - **Pembatalan Tugas Petik (MT-06):** Sistem mengirimkan sinyal pembatalan seketika ke seluruh terminal scanner lantai; jika ada picker yang sedang memungut batch tersebut di lorong rak, tugas petik langsung dibatalkan (*Pick Task Aborted*) dan layar scanner memerintahkan pengembalian barang ke rak asal.
   - **Pemblokiran Meja Packing (MT-07):** Pesanan di meja packing yang mengandung batch tersebut secara otomatis diblokir dari proses cetak resi pengiriman.

**F. Modal Konfirmasi Bahaya Mutu & Proteksi Password**
1. Modal verifikasi keamanan tingkat tinggi (*High-Security Modal*) menampilkan:
   - Nama produk, kode SKU, dan nomor batch target pembekuan.
   - Dropdown `Alasan Pembekuan Wajib *`: pilihan *"Kontaminasi Bakteri / Fisik"*, *"Kerusakan Kemasan Masif"*, *"Keluhan Konsumen Berulang"*, *"Perintah Recall Resmi BPOM"*, *"Salah Cetak Label Expired"*.
   - Dropdown `Tingkat Bahaya Mutu *`: pilihan *"Kritis (Class 1 Recall - Risiko Kesehatan)"* atau *"Mayor (Class 2 Recall - Cacat Mutu)"*.
   - Kolom `Deskripsi Kronologis Insiden *`: area teks penjelasan teknis lapangan.
   - Kolom `Konfirmasi Kata Sandi Akun *`: wajib memasukkan kata sandi akun pengguna untuk mengeksekusi pembekuan.
   - Tombol sekunder `Batal` dan tombol primer merah `Konfirmasi & Eksekusi Freeze Nasional`.

**G. Alur Investigasi Mutu & Pembukaan Kunci (Unfreeze Workflow)**
1. Formulir permohonan pembatalan pembekuan (*Unfreeze Request*):
   - Tim QC mengisi ringkasan hasil pengujian laboratorium.
   - Wajib mengunggah berkas resmi *Certificate of Analysis (CoA)* berformat PDF ber-tanda tangan kepala laboratorium.
2. Persetujuan bertingkat tingkat direksi:
   - Pembatalan status pembekuan wajib disetujui bersama oleh **`QC Lead Specialist`** dan **`National Supply Chain Director`** menggunakan tanda tangan digital legal.
3. Pemulihan status saldo persediaan:
   - Setelah disetujui, status batch kembali berubah menjadi `RELEASED`, saldo stok dikembalikan ke status `Available for Sale`, dan sistem mencatat seluruh riwayat audit secara permanen.

**H. Laporan Jejak Penarikan Produk (Recall Traceability Matrix BPOM)**
1. Matriks jejak distribusi produk:
   - Jika batch yang dibekukan ternyata telah terlanjur dikirim ke toko sebelum tombol ditekan, sistem secara otomatis menghasilkan laporan **Daftar Penarikan Produk (Recall List)**:
     * Menampilkan daftar seluruh Nomor Faktur Penjualan, Tanggal Pengiriman, Nama Toko / Outlet Penerima, Alamat Lengkap, Nomor Kontak Outlet, dan Kuantitas Karton yang telah diterima.
2. Fasilitas ekspor satu klik berkas *Traceability Audit Report* berformat PDF dan Excel resmi yang memenuhi standar regulasi BPOM dan audit ISO 22000.

---

## Catatan
- Sistem menjalankan scheduled cron job setiap malam pukul 00:00 WIB; setiap batch yang mencapai $\text{RSL} \le 0\%$ secara otomatis dipindahkan statusnya menjadi `EXPIRED_SCRAP` tanpa intervensi manual, mengunci stok dari alokasi komersial dan memicu tiket tugas pemindahan ke area karantina pemusnahan.
- Nomor batch yang berstatus `FROZEN` atau `NEAR_EXPIRY` secara otomatis mengubah indikator kesehatan persediaan pada Peta Logistik Nasional 38 Gudang (**MT-11**).
