# Main Task 13: Web PPIC & Konsol Lantai - Rekonsiliasi Blind Stock Opname dan Alur Persetujuan Bertingkat Write-Off

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 04 PPIC `Stock Opname & Audit Fisik` [Node ID: `TUhWL`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 1.2 Formula 1 IRA, Bagian 2 F-08, Bagian 3.1 Epic 7, Bagian 3.3 Data Model `OpnameSession`, `OpnameRecord`, `StockBalance`)  

---

## Expected Result
Tim Inventory Control, Supervisor Gudang Cabang, Auditor Keuangan, serta Manajemen Supply Chain dapat menjadwalkan, mengeksekusi, dan merekonsiliasi audit penghitungan fisik persediaan (*Stock Opname / Cycle Count*) secara objektif menggunakan metode *Blind Count* (layar pemindai petugas lapangan HANYA menampilkan kode bin dan nama produk tanpa menampilkan angka kuantitas sistem untuk mencegah manipulasi dan bias penghitungan), membekukan pergerakan stok sementara pada bin yang sedang diaudit (*Opname Bin Lock*), menghitung metrik akurasi persediaan (*Inventory Record Accuracy* / IRA), memicu penghitungan ulang otomatis (*Automatic Recount*) pada bin yang mengalami deviasi > 2%, serta mengeksekusi alur persetujuan selisih stok (*Write-Off / Write-On*) berjenjang berdasarkan nilai finansial selisih (Supervisor < Rp 500rb, Branch Manager Rp 500rb sampai 5jt, Direktur SCM > Rp 5jt) hingga penyesuaian saldo buku besar persediaan resmi.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Supervisor Gudang Cabang`** untuk penjadwalan dan approval lokal, **`National Supply Chain Manager`** untuk approval selisih besar, atau **`Checker / Petugas Opname`** untuk eksekusi hitung fisik di lantai (**MT-01**).
- Modul Master Layout Bin Rak (**MT-03**) telah aktif memetakan koordinat seluruh bin rak di gudang bersangkutan.
- Seluruh tugas pemungutan barang (*picking task*) atau penempatan (*putaway*) pada zona rak yang akan diaudit telah diselesaikan atau dijeda terlebih dahulu guna menghindari bias data transaksi berjalan.

---

## User Journey
- `Supervisor Gudang` membuka menu `Audit Persediaan` pada sidebar kiri Aplikasi Web lalu memilih `Stock Opname & Audit Fisik` (`Frame 04 - TUhWL`).
- Supervisor melihat tabel histori sesi opname, kartu pencapaian nilai IRA bulan berjalan, dan menekan tombol `+ Jadwalkan Sesi Opname Baru`.
- Supervisor menentukan Tipe Opname (Cycle Count berkala per lorong/zona rak atau Wall-to-Wall menyeluruh), memilih cakupan lorong rak (misal: Lorong A dan B), memastikan opsi *Blind Count* aktif, lalu menekan tombol `Rilis Jadwal Sesi Opname`.
- Sistem mengubah status sesi menjadi `COUNTING_IN_PROGRESS` dan secara otomatis mengunci seluruh bin pada lorong terpilih dengan status `LOCKED_OPNAME`.
- `Petugas Penghitung (Counter)` membuka aplikasi scanner handheld di lantai gudang, memilih tugas sesi opname aktif, dan berjalan menuju bin pertama di lorong rak.
- Di depan rak, petugas memindai barcode stiker lokasi bin, memindai barcode karton produk, menghitung jumlah fisik yang ada di rak, memasukkan angka hasil hitung fisik pada keypad scanner, lalu menekan tombol `Simpan & Lanjut ke Bin Berikutnya`.
- Setelah seluruh bin selesai dihitung, petugas menekan tombol `Kirim Hasil Hitung Fisik`.
- Sistem membandingkan angka fisik hasil hitung terhadap saldo tercatat di database:
  * Jika terdapat bin dengan deviasi selisih > 2%, sistem secara otomatis menugaskan petugas kedua (*Second Counter*) yang berbeda untuk melakukan hitung ulang independen (*Blind Recount*).
  * Jika selisih telah final, sistem menghitung persentase akurasi IRA (%) dan akumulasi nilai kerugian selisih rupiah.
- Jika terdapat selisih nilai finansial, sistem menerbitkan tiket persetujuan penyesuaian (*Write-Off Approval Ticket*) ke pejabat berwenang sesuai ambang batas nilai kerugian.
- Pejabat berwenang meninjau alasan selisih dan memberikan tanda tangan persetujuan; sistem mengeksekusi penyesuaian saldo stok (*Inventory Adjustment*), membuka kunci bin rak (*Unlock Bin*), dan menutup sesi opname menjadi `COMPLETED`.

---

## Acceptance Criteria:

**A. Halaman Submenu Stock Opname (`Frame 04 - TUhWL`)**
1. Bagian atas halaman menampilkan 4 kartu rangkuman KPI audit persediaan:
   - **Kartu 1 - Nilai Inventory Record Accuracy (IRA %):** persentase kesesuaian fisik vs sistem bulan berjalan (target industri FMCG: `>= 99.0%`, baseline: `88.4%`).
   - **Kartu 2 - Sesi Opname Aktif:** jumlah sesi audit yang saat ini sedang berlangsung di lantai gudang.
   - **Kartu 3 - Total Nilai Selisih Bulan Ini (IDR):** akumulasi nilai nominal deviasi selisih kurang/lebih yang belum atau sudah disetujui.
   - **Kartu 4 - Jumlah Bin Terkunci Opname:** jumlah lokasi rak yang saat ini sedang dibekukan pergerakannya.
2. Tab navigasi antrean sesi audit:
   - Tab `Sesi Berjalan (In Progress)`: daftar sesi yang sedang dalam tahap penghitungan fisik atau rekonsiliasi.
   - Tab `Menunggu Persetujuan (Pending Approval)`: daftar sesi yang memiliki deviasi selisih dan menunggu otorisasi pejabat berwenang.
   - Tab `Selesai & Riwayat (Completed)`: arsip sesi opname yang telah disetujui dan disesuaikan buku besarnya.
3. Tombol aksi primer `+ Jadwalkan Sesi Opname Baru` di sudut kanan atas tabel.

**B. Modal Penjadwalan Sesi Opname Baru (Schedule Opname Modal)**
1. Form penjadwalan sesi audit memuat field:
   - `Nomor Kode Sesi`: terisi otomatis nomor unik berformat `OPN-[KODE_GUDANG]-[YYYYMMDD]-[4 DIGIT URUT]` (contoh: `OPN-SBY-20261110-0002`).
   - Dropdown `Tipe Opname *`:
     * *"Cycle Count Berkala (Per Lorong / Zona Rak)"*
     * *"Kategori SKU Spesifik (Per Kategori Produk)"*
     * *"Audit Menyeluruh (Wall-to-Wall Full Opname)"*
   - Pilihan Cakupan Area Rak (*Scope Selection*): checkbox pilihan lorong rak (misal: Lorong A, B, C) atau pilihan zona area gudang.
   - Checkbox `Aktifkan Metode Blind Count *`: by default tercentang mutlak (*checked and locked*) untuk mencegah bias penghitungan operator.
   - Dropdown `Tugaskan Petugas Penghitung Utama (Counter 1) *`: memilih nama staf pemeriksa berstatus aktif.
   - Dropdown `Tugaskan Petugas Hitung Ulang (Counter 2) *`: memilih nama staf pemeriksa kedua yang berbeda dari Counter 1.
   - Field `Jadwal Pelaksanaan *`: pemilih tanggal dan jam mulai audit.
2. Tombol aksi formulir:
   - Tombol sekunder `Batal` dan tombol primer `Rilis Jadwal Sesi Opname`.

**C. Penguncian Bin Sementara Selama Audit (Opname Bin Freeze Lock)**
1. Mekanisme penguncian transaksional:
   - Saat sesi opname berstatus `COUNTING_IN_PROGRESS`, sistem secara otomatis mengubah status seluruh lokasi bin yang masuk dalam cakupan audit menjadi `LOCKED_OPNAME` di tabel `StorageBin`.
   - Pada denah visualisasi 2D layout rak (**MT-03**), sel-sel bin yang bersangkutan berubah warna menjadi biru bergaris (*blue striped*).
2. Dampak penguncian pergerakan fisik:
   - Modul Wave Picking (**MT-06**) secara mutlak dilarang mengalokasikan stok dari bin yang sedang terkunci opname.
   - Modul Inbound Receiving (**MT-04**) secara mutlak dilarang menyarankan putaway barang masuk ke bin yang sedang terkunci opname.
   - Penguncian tetap berlaku hingga seluruh proses rekonsiliasi dan persetujuan selisih selesai 100%.

**D. Antarmuka Pemindaian Hitung Fisik Buta (Blind Count Scanner UI)**
1. Aturan tampilan layar scanner petugas lapangan:
   - Layar scanner HANYA menampilkan:
     * Koordinat Bin Rak Target (contoh: **`A-02-01-A`**).
     * Nama SKU dan Foto Kemasan Produk.
     * Nomor Batch Produk yang terdaftar.
   - **Larangan Tampilan Angka Sistem (Blind Count Rule):** Sistem DILARANG KERAS menampilkan angka saldo kuantitas yang tercatat di sistem pada layar scanner petugas, guna memaksa petugas menghitung fisik secara riil tanpa asumsi.
2. Input kuantitas fisik hasil hitung:
   - Operator memasukkan jumlah fisik yang dihitung pada kolom input `Jumlah Karton Fisik *` dan `Jumlah Pcs Ekstra` menggunakan keypad layar sentuh scanner.
   - Tombol `Simpan & Lanjut ke Bin Berikutnya`: menyimpan angka hitung fisik dan membuka lokasi bin berikutnya.

**E. Logika Rekonsiliasi, Formula IRA (%), dan Trigger Recount Otomatis**
1. Rumus kalkulasi Inventory Record Accuracy (IRA):
   $$\text{IRA (\%)} = \left( \frac{\text{Jumlah Bin yang Angka Fisiknya Sesuai 100\%}}{\text{Total Bin yang Dihitung dalam Sesi}} \right) \times 100\%$$
2. Deteksi deviasi selisih dan trigger hitung ulang otomatis (Recount Protocol):
   - Sistem membandingkan angka fisik Counter 1 dengan angka sistem:
     * Jika deviasi kuantitas `<= 2%` atau selisih kuantitas = 0: data dianggap final dan siap direkonsiliasi.
     * Jika deviasi kuantitas `> 2%` (misal fisik berbeda lebih dari 2% dari sistem): sistem secara otomatis memicu tugas **Hitung Ulang Buta (Blind Recount)** yang langsung dikirimkan ke perangkat scanner Petugas Kedua (Counter 2).
   - Counter 2 menghitung ulang bin tersebut secara independen tanpa mengetahui hasil hitungan Counter 1 maupun angka sistem.
   - Jika hasil Counter 2 sama dengan Counter 1, angka tersebut ditetapkan sebagai angka fisik final. Jika masih berbeda, Supervisor Gudang turun langsung melakukan hitung penengah ketiga (*Tie-Breaker Count*).

**F. Alur Persetujuan Bertingkat Penyesuaian Selisih (Write-Off Approval)**
1. Matriks wewenang persetujuan finansial selisih persediaan:
   - **Tier 1 (Total Nilai Selisih < Rp 500.000):** cukup disetujui secara tunggal oleh **`Supervisor Gudang Cabang`**.
   - **Tier 2 (Total Nilai Selisih Rp 500.000 sampai Rp 5.000.000):** mewajibkan persetujuan bertingkat dari **`Supervisor Gudang`** dan **`Branch Logistics Manager`**.
   - **Tier 3 (Total Nilai Selisih > Rp 5.000.000):** mewajibkan persetujuan akhir dari **`National Supply Chain Director`** dan auditor internal.
2. Formulir tiket persetujuan penyesuaian selisih (*Stock Adjustment Ticket*):
   - Menampilkan tabel rincian selisih: Kode SKU, Nomor Batch, Saldo Sistem, Fisik Akhir, Selisih Kuantitas (+/-), dan Nilai Nominal Kerugian Rupiah (+/- IDR).
   - Kolom `Alasan Deviasi Wajib *`: dropdown pilihan (*"Barang Rusak Bocor di Rak"*, *"Salah Catat Satuan UoM"*, *"Dugaan Kehilangan / Selisih Fisik"*, *"Ketinggalan di Meja Packing"*).
   - Kanvas tanda tangan digital pejabat berwenang.

**G. Penyesuaian Saldo Buku Besar & Laporan Audit Finansial**
1. Eksekusi transaksional penyesuaian saldo (*Inventory Balance Adjustment*):
   - Saat tiket persetujuan disetujui pejabat berwenang:
     * Jika fisik kurang dari sistem: sistem membuat jurnal *Inventory Write-Off (Adjustment Minus)* dan memotong saldo stok terkait.
     * Jika fisik lebih dari sistem: sistem membuat jurnal *Inventory Write-On (Adjustment Plus)* dan menambah saldo stok terkait.
     * Status lokasi bin rak dikembalikan dari `LOCKED_OPNAME` menjadi `OCCUPIED` atau `EMPTY`.
     * Dokumen sesi opname ditutup dengan status `COMPLETED`.
2. Generator laporan audit opname resmi:
   - Fasilitas unduh berkas *Berita Acara Rekonsiliasi Stock Opname* berformat A4 PDF resmi dan Excel yang memuat tandatangan digital pemeriksa, angka sebelum/sesudah penyesuaian, serta nilai IRA akhir untuk lampiran audit tahunan akuntan publik.

---

## Catatan
- Sesi Stock Opname tipe *Wall-to-Wall* (audit menyeluruh seluruh gudang) wajib mematikan seluruh operasi pengiriman dan penerimaan gudang (*Warehouse Operations Standstill*) selama periode audit berlangsung.
- Seluruh histori penyesuaian write-off dan write-on tersimpan permanen di tabel audit log keuangan dan tidak dapat dihapus (*no hard-delete*).
