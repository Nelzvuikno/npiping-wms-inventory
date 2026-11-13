# Main Task 14: Web PPIC - Submenu Manajemen Stok Terintegrasi (Multi-Bin Status Allocation & Audit Trail)

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 03 PPIC `Submenu Stok 38 Gudang` [Node ID: `cwOH9`] & Frame 07 `Pop-up SKU / Rincian SKU` [Node ID: `c3FBe`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 F-04 & F-07, Bagian 3.1 Epic 1 & 2, Bagian 3.3 Data Model `StockBalance`, `StorageBin`, `StockMovementLog`)  

---

## Expected Result
Admin PPIC, Inventory Controller, serta Supervisor Gudang dapat memantau, menelusuri, dan merekonsiliasi buku besar saldo persediaan (*Inventory Ledger*) secara terperinci hingga tingkat koordinat lokasi rak fisik (*Multi-Bin Stock Allocation*), membedakan status ketersediaan stok (`Available for Sale`, `Allocated for Wave/DO`, `In-Transit STO`, `On-Hold QC`, `Quarantine Damage`), menelusuri silsilah histori mutasi pergerakan batch SKU (*End-to-End Stock Movement Audit Trail*), melakukan penyesuaian status saldo manual terotorisasi (*Manual Status Adjustment*), serta mengekspor laporan mutasi persediaan multi-cabang. Modul ini menjamin transparansi 100% atas posisi fisik barang di 38 hub provinsi dan menghilangkan ketidakpastian persediaan siluman (*Phantom Inventory*).

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`PPIC Logistics Planner`**, **`Supervisor Gudang Cabang`**, **`National Supply Chain Manager`**, atau **`SuperAdmin`** (**MT-01**).
- Modul Master Produk Multi-UoM (**MT-02**) dan Master Layout Bin Rak (**MT-03**) telah aktif.
- Seluruh modul transaksi fisik lantai gudang (Inbound **MT-04**, e-BAP **MT-05**, Wave Picking **MT-06**, Dispatch **MT-08**, STO **MT-12**, Opname **MT-13**) terhubung aktif mencatat transaksi ke tabel `StockBalance` dan `StockMovementLog`.

---

## User Journey
- `PPIC Planner` atau `Supervisor Gudang` membuka menu `Manajemen Persediaan` pada sidebar kiri Aplikasi Web lalu memilih `Submenu Stok 38 Gudang` (`Frame 03 - cwOH9`).
- Pengguna melihat tabel saldo persediaan produk nasional, menggunakan dropdown pemilih gudang (*Warehouse Switcher*) untuk menyaring saldo stok pada cabang tertentu (misal: DC Hub Surabaya) atau melihat total agregasi nasional 38 gudang.
- Pengguna meninjau saldo stok produk yang terbagi ke dalam 5 status alokasi: Stok Tersedia, Stok Teralokasi Order, Stok Dalam Perjalanan (In-Transit), Stok Ditahan QC, dan Stok Karantina Rusak.
- Pengguna mengklik salah satu baris produk untuk membuka modal geser `Rincian Alokasi Multi-Bin SKU` (`Frame 07 - c3FBe`).
- Di dalam modal, pengguna melihat daftar koordinat bin rak fisik tempat produk tersebut disimpan beserta kuantitas, nomor batch, dan sisa hari expired di masing-masing rak.
- Pengguna beralih ke tab `Riwayat Mutasi (Audit Trail)` untuk menelusuri riwayat pergerakan keluar-masuk SKU tersebut (mencakup tanggal transaksi, jenis dokumen transaksi, bin asal, bin tujuan, dan nama petugas pelaksana).
- Untuk kebutuhan investigasi mutu mendesak, pengguna berwenang dapat memilih kuantitas di bin tertentu lalu mengubah statusnya menjadi `On-Hold QC` dengan memasukkan alasan penahanan wajib.
- Pengguna menekan tombol `Export Kartu Stok` untuk mengunduh laporan mutasi dalam format spreadsheet Excel (.xlsx) atau PDF.

---

## Acceptance Criteria:

**A. Halaman Submenu Stok 38 Gudang (`Frame 03 - cwOH9`)**
1. Bagian atas halaman menampilkan kartu ringkasan eksekutif persediaan:
   - `Total Nilai Persediaan Aktif (IDR)`: estimasi nilai rupiah stok yang berstatus siap jual (*Available for Sale*).
   - `Total Kuantitas Fisik Tersimpan`: jumlah akumulasi karton dan pallet yang tersimpan di rak gudang.
   - `Total SKU Aktif Berstok`: jumlah jenis produk unik yang memiliki saldo fisik > 0.
   - `Total Stok Karantina & Ditahan`: kuantitas barang yang terkunci dan tidak dapat dijual (karantina rusak atau investigasi mutu).
2. Tombol toggle satuan tampilan (*UoM Display Switcher*):
   - Pengguna dapat beralih tampilan kuantitas di seluruh tabel hanya dengan 1 klik:
     * Pilihan `Pcs` (Satuan Dasar Terkecil).
     * Pilihan `Karton` (Kemasan Karton Luar).
     * Pilihan `Pallet` (Unit Beban Logistik).
   - By default menampilkan satuan **`Karton`**.

**B. Filter Toolbar & Pemilih Gudang Terpusat (Warehouse Switcher)**
1. Bilah penyaringan di atas tabel memuat:
   - Dropdown `Pilih Gudang Terpusat`:
     * Menampilkan pilihan *"Konsolidasi Nasional (Seluruh 38 Gudang)"* dan daftar 38 nama hub provinsi.
     * Pengguna staf lantai gudang terkunci otomatis hanya pada gudang penugasannya (*disabled switcher*), sedangkan PPIC dan SCM Manager bebas beralih gudang.
   - Kolom pencarian instan `Cari SKU...`: memfilter tabel secara *case-insensitive* berdasarkan Kode SKU, Nama Produk, atau Barcode EAN-13.
   - Filter dropdown `Kategori Produk`: menyaring berdasarkan kelompok industri FMCG.
   - Filter dropdown `Status Ketersediaan`: pilihan *"Semua Stok"*, *"Stok Menipis (< Safety Stock)"*, *"Stok Kritis / Habis (0)"*, *"Stok Overstock"*.
   - Tombol sekunder `Export Kartu Stok` dan tombol `Refresh Saldo`.

**C. Struktur Kolom Tabel Agregasi Saldo Stok**
1. Tabel menampilkan kolom data persediaan secara berurutan:
   - `Kode SKU & Nama Produk`: identitas resmi produk beserta foto miniatur kemasan.
   - `Kategori & Merek`: label kelompok produk.
   - `Stok Tersedia (Available for Sale)`: saldo stok yang bebas dialokasikan untuk pesanan penjualan baru (badge warna hijau).
   - `Stok Teralokasi (Allocated)`: stok yang telah diikat oleh dokumen DO picking wave atau STO yang sedang diproses di lantai (badge warna biru).
   - `Stok Dalam Perjalanan (In-Transit)`: stok yang sedang dikirim antar-gudang melalui armada laut/darat (badge warna abu-abu).
   - `Stok Ditahan QC (On-Hold)`: stok yang dibekukan sementara untuk investigasi mutu (badge warna kuning).
   - `Stok Karantina Rusak (Quarantine)`: stok barang cacat/rusak di `BIN-QUARANTINE-01` (badge warna merah).
   - `Total Saldo Fisik (Total On-Hand)`: total akumulasi fisik $(Available + Allocated + OnHold + Quarantine)$.
   - `Aksi`: tombol `Lihat Alokasi Bin Rak` dan `Riwayat Mutasi`.

**D. Modal Rincian Alokasi Multi-Bin SKU (`Frame 07 - c3FBe`)**
1. Saat baris produk diklik atau tombol `Lihat Alokasi Bin Rak` ditekan, sistem membuka modal pop-up besar:
   - Header modal menampilkan: Kode SKU, Nama Lengkap Produk, Barcode EAN-13, dan Gudang Aktif terpilih.
2. Tabel rincian persebaran bin rak fisik (*Bin Location Table*):
   - Menampilkan daftar seluruh rak penyimpanan yang sedang menampung produk tersebut:
     * `Koordinat Bin Rak`: kode lokasi fisik (contoh: `A-02-01-A`, `A-04-02-B`, `C-01-03-A`).
     * `Zonasi Rak`: label zona area (Zone FAST, Zone SLOW, Zone COLD, Zone QUARANTINE).
     * `Nomor Batch Produksi`: nomor batch produk yang tersimpan di bin tersebut.
     * `Tanggal Kedaluwarsa & Sisa Hari`: tanggal EXP beserta persentase RSL FEFO (**MT-10**).
     * `Kuantitas Tersimpan`: jumlah karton dan pcs di bin tersebut.
     * `Status Bin`: badge status rak (*Occupied*, *Locked Opname*, *Quarantine*).
     * `Aksi Baris`: tombol `Ubah Status Stok (Hold/Release)` dan `Pindahkan Rak (Relokasi)`.

**E. Tab Riwayat Mutasi Kartu Stok Digital (Stock Movement Audit Trail)**
1. Tab `Riwayat Mutasi Transaksi` di dalam modal rincian SKU:
   - Menampilkan buku besar elektronik mutasi kartu stok kronologis (*Chronological Inventory Ledger*):
     * `Waktu Transaksi`: timestamp detik transaksi (format `YYYY-MM-DD HH:mm:ss`).
     * `Jenis Transaksi`: badge berwarna semantik jenis pergerakan:
       - Hijau: `INBOUND_RECEIVING` (Penerimaan truk pabrik).
       - Biru: `OUTBOUND_PICKING` (Pemungutan pesanan penjualan).
       - Ungu: `STO_TRANSFER_OUT` / `STO_TRANSFER_IN` (Mutasi antar-cabang).
       - Oranye: `STOCK_OPNAME_ADJUSTMENT` (Penyesuaian audit fisik).
       - Merah: `DAMAGE_QUARANTINE` (Pemindahan barang rusak e-BAP).
     * `Nomor Dokumen Referensi`: nomor dokumen transaksi terkait (No ASN, No DO, No STO, No e-BAP, No Opname) yang dapat diklik untuk membuka berkas aslinya.
     * `Lokasi Rak Asal -> Tujuan`: pergerakan fisik dari bin asal ke bin tujuan (contoh: `Dock 02 -> A-04-02-B`).
     * `Kuantitas Mutasi (+/-)`: kuantitas masuk (+ hijau) atau keluar (- merah).
     * `Saldo Akhir`: saldo kumulatif pasca transaksi.
     * `Petugas Pelaksana`: nama dan NIK personel yang mengeksekusi pemindaian.

**F. Fitur Penyesuaian Status Saldo Manual Terotorisasi (Manual Status Adjustment)**
1. Alur penahanan stok manual (*Manual On-Hold Action*):
   - Pengguna dengan peran `QC Specialist` atau `Supervisor Gudang` dapat memilih baris bin rak tertentu lalu menekan tombol `Tahan Stok (Set On-Hold)`.
   - Sistem memunculkan modal konfirmasi:
     * Input `Jumlah Kuantitas Ditahan *` (Karton / Pcs).
     * Dropdown `Alasan Penahanan Wajib *`: pilihan *"Pemeriksaan Sampel Laboratorium"*, *"Keluhan Retur Konsumen"*, *"Karton Diduga Lembab"*, *"Investigasi Selisih Fisik"*.
     * Input `Catatan Tambahan`.
   - Saat disimpan, kuantitas tersebut berpindah dari kolom `Available` menjadi `On-Hold` di tabel `StockBalance`.
2. Alur pelepasan penahanan (*Release On-Hold*):
   - Hanya dapat dieksekusi setelah investigasi selesai, dengan kewajiban memasukkan nomor berita acara hasil pemeriksaan mutu.

**G. Ekspor Laporan Rekonsiliasi Buku Besar Stok (Excel & PDF)**
1. Tombol `Export Kartu Stok`:
   - Menghasilkan berkas spreadsheet `.xlsx` resmi yang memuat saldo awal, akumulasi mutasi masuk, akumulasi mutasi keluar, dan saldo akhir per SKU dan per bin rak.
   - Dokumen berstandar audit akuntansi keuangan korporat yang siap digunakan untuk penutupan buku akhir bulan (*Monthly Inventory Closing*).

---

## Catatan
- Transaksi mutasi stok pada tabel `StockMovementLog` bersifat *Append-Only* permanen; tidak ada fasilitas pengeditan atau penghapusan riwayat transaksi (*no update / no delete*) guna menjamin kepatuhan audit forensik persediaan.
- Keterikatan dengan alokasi pesanan: Sistem secara otomatis memotong stok dari kolom `Available` dan menambahkannya ke kolom `Allocated` saat Picking Wave dirilis (**MT-06**), lalu memotongnya dari kolom `Allocated` saat manifes dispatch dirilis (**MT-08**).
