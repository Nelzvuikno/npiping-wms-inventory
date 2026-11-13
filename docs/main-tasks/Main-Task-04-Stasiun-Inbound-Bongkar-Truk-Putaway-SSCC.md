# Main Task 04: Konsol Lantai & Web PPIC - Stasiun Inbound Bongkar Truk Pabrik dan Putaway Pallet SSCC

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 03 Lantai `Stasiun Inbound: Bongkar & Putaway` [Node ID: `PdyRo`] & Frame 05 PPIC `Action: Request Inbound Pabrik` [Node ID: `DfOFa`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 F-03 & H-03, Bagian 3.1 Epic 4, Bagian 3.3 Data Model `InboundShipment`, `PalletTag`, `StockBalance`)  

---

## Expected Result
Petugas Checker Inbound dan Operator Forklift di lantai gudang serta Tim PPIC dapat mengelola penerimaan barang pabrik secara terpadu tanpa kertas (*paperless dock*), mulai dari pembuatan dokumen *Advance Shipping Notice* (ASN) jadwal pengiriman pabrik di Web PPIC, pencatatan check-in armada truk FTL Wingbox (kapasitas 24 Pallet) di dermaga bongkar (*Dock Bay Receiving*), pemindaian cepat barcode pallet tag SSCC-18 dan karton produk dengan latensi respon `<= 300 ms`, pencocokan kuantitas fisik aktual vs manifes secara instan, pencetakan label SSCC on-demand untuk palet tanpa label, serta eksekusi penempatan rak (*Direct Putaway*) berbasis saran lokasi otomatis yang memperhitungkan kesesuaian suhu, perputaran SKU, dan batas beban rak. Sistem ini memangkas waktu proses bongkar (*dock-to-stock SLA*) dari baseline 4.8 jam menjadi di bawah 1.5 jam per truk FTL 24 Pallet.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`PPIC Logistics Planner`** untuk pembuatan jadwal ASN pabrik, atau **`Checker Inbound`** untuk eksekusi pemindaian di stasiun dermaga gudang lokalnya (**MT-01**).
- Modul Master Produk Multi-UoM (**MT-02**) telah mendefinisikan rasio kemasan karton/pallet dan data bobot produk.
- Modul Master Layout Bin Rak (**MT-03**) telah menyediakan lokasi slot bin rak kosong (`EMPTY`) pada zonasi yang sesuai.
- Perangkat Handheld Scanner Rugged atau terminal PC dermaga berada dalam kondisi aktif dan printer barcode termal Zebra ZT411 siap pakai di meja stasiun dermaga.

---

## User Journey
- `PPIC Planner` membuka menu `Operasional PPIC` lalu memilih `Request Inbound Pabrik` (`Frame 05 - DfOFa`).
- `PPIC Planner` mengisi formulir pengiriman (Pabrik Asal, Gudang Tujuan, Jenis Armada, Nomor Polisi Truk, Nama Supir, dan Estimasi Tiba / ETA), menambahkan daftar SKU beserta nomor batch, kuantitas pallet, dan tanggal expired, lalu menekan tombol `Rilis Jadwal Inbound (Publish ASN)`.
- Dokumen ASN berstatus `Scheduled` muncul pada antrean stasiun dermaga gudang tujuan.
- Saat truk tiba di dermaga, `Checker Inbound` membuka antarmuka `Stasiun Inbound` (`Frame 03 - PdyRo`) pada konsol dermaga.
- Checker memilih nomor ASN yang sesuai dari tab `Menunggu Kedatangan`, memeriksa kecocokan nomor polisi truk dan nama supir, memilih nomor pintu dermaga (misal: Dock Inbound 02), lalu menekan tombol `Mulai Proses Bongkar`.
- Status ASN berubah menjadi `Unloading` dan timer durasi waktu bongkar aktif mulai berjalan.
- Operator forklift menurunkan pallet pertama ke area lantai transit dermaga (*Inbound Staging Bay*).
- Checker memindai barcode pallet tag SSCC-18 pada palet menggunakan handheld scanner.
- Sistem memvalidasi barcode, mencocokkan SKU dan Batch terhadap manifes ASN, serta memperbarui bar progres bongkar secara visual.
- Jika palet dari pabrik belum berlabel barcode, Checker menekan tombol `Cetak Label Pallet Baru` pada layar scanner; printer termal dermaga mencetak label SSCC-18 baru dan ditempelkan pada *stretch film* palet.
- Sistem mengeksekusi rekomendasi penempatan rak dan menampilkan lokasi bin target di layar scanner (misal: *Rekomendasi Bin: A-04-02-A*).
- Operator forklift membawa pallet ke lorong rak yang ditunjuk dan memindai barcode lokasi bin fisik di balok rak sebelum meletakkan palet.
- Sistem mengonfirmasi kesesuaian lokasi, mengubah saldo stok bin menjadi `Occupied`, dan menambah persediaan sebagai stok yang siap dijual (*Available for Sale*).
- Setelah seluruh palet (24/24 pallet) selesai diverifikasi dan di-putaway, Checker menekan tombol `Selesaikan Penerimaan Truk`.

---

## Acceptance Criteria:

**A. Halaman Request Inbound Pabrik & Pembuatan Dokumen ASN (`Frame 05 - DfOFa`)**
1. Formulir pengiriman inbound pabrik menampilkan field informasi header:
   - `Nomor Referensi ASN`: terisi otomatis kode unik berformat `ASN-INB-[YYYYMMDD]-[4 DIGIT URUT]` (bersifat *read-only*).
   - Dropdown `Pabrik Asal *`: pilihan pabrik manufaktur aktif (contoh: *"Plant Cikarang Utama"*).
   - Dropdown `Gudang Tujuan *`: pilihan dari 38 hub provinsi (contoh: *"DC Hub Surabaya Rungkut"*).
   - Dropdown `Jenis Moda Armada *`: pilihan *"Truk Wingbox FTL (24 Pallet / 45 m3)"*, *"Truk Tronton FTL (18 Pallet / 35 m3)"*, *"Truk CDD Double (10 Pallet / 20 m3)"*, *"Kontainer Tol Laut 20ft / 40ft"*.
   - Field `Nomor Polisi Truk / Nomor Kontainer *`: input teks alfanumerik tanpa spasi (contoh: `B-9421-UEK`).
   - Field `Nama Supir *` dan `Nomor Telepon Supir *`: input identitas pengemudi armada.
   - Field `Jadwal Keberangkatan *` dan `Estimasi Waktu Tiba (ETA) *`: pemilih tanggal dan waktu (format `YYYY-MM-DD HH:mm`).
2. Tabel daftar muatan produk (Line Items):
   - Kolom pencarian `Pilih SKU *`: memilih SKU aktif dari master produk (**MT-02**).
   - Field `Nomor Batch Produksi *`: input string nomor batch pabrik (contoh: `BATCH-202611-04A`).
   - Field `Tanggal Produksi (MFG Date) *` dan `Tanggal Kedaluwarsa (EXP Date) *`:
     * Sistem memvalidasi tanggal EXP wajib lebih besar dari tanggal MFG.
     * Sistem memvalidasi sisa masa simpan saat pengiriman wajib memenuhi syarat Modern Trade RSL >= 75%. Jika kurang, muncul peringatan kuning konfirmasi pengecualian.
   - Field `Kuantitas Pallet *`: input angka bulat positif (contoh: `12 Pallet`).
   - Field `Kuantitas Karton`: terhitung otomatis dari rasio master SKU (`Jumlah Pallet * Karton per Pallet`), dapat diedit jika ada sisa karton eceran (*loose cartons*).
   - Teks total kuantitas pcs terhitung otomatis di baris bawah.
3. Tombol aksi formulir:
   - Tombol sekunder `Simpan Draf`.
   - Tombol primer `Rilis Jadwal Inbound (Publish ASN)`: memvalidasi seluruh field wajib, mengubah status dokumen menjadi `SCHEDULED`, dan mengirimkan jadwal ke dermaga tujuan.

**B. Konsol Dermaga Inbound & Check-in Armada Truk (`Frame 03 - PdyRo`)**
1. Header stasiun kerja dermaga menampilkan:
   - Nama Pintu Dermaga (contoh: *"Dock Inbound Bay 02"*).
   - Nama Petugas Checker dan Shift Kerja Aktif.
   - Jam sistem real-time dan indikator status koneksi terminal.
2. Tab antrean penerimaan barang:
   - Tab `Menunggu Kedatangan (Scheduled)`: menampilkan daftar ASN yang terjadwal tiba hari ini, diurutkan berdasarkan jam ETA terdekat.
   - Tab `Sedang Dibongkar (Unloading Active)`: menampilkan armada truk yang saat ini sedang dalam proses bongkar di dermaga.
   - Tab `Selesai Hari Ini (Completed)`: histori pembongkaran yang telah selesai beserta durasi waktu bongkarnya.
3. Alur Check-in & Timer Bongkar:
   - Checker memilih baris ASN yang sesuai lalu menekan tombol `Mulai Proses Bongkar`.
   - Sistem memunculkan dialog pilihan Pintu Dermaga (`Dock Bay 01` sampai `Dock Bay 06`).
   - Sistem mencatat waktu timestamp kedatangan riil, mengubah status ASN menjadi `UNLOADING`, dan menyalakan timer penghitung durasi bongkar aktif pada layar konsol secara real-time.

**C. Antarmuka Pemindaian Barcode Pallet Tag SSCC-18**
1. Performa dan validasi pemindaian barcode:
   - Waktu respons validasi scan barcode dari scanner ke sistem wajib **<= 300 ms** per scan.
   - Mendukung pemindaian barcode standar GS1 SSCC-18 (18 digit angka dengan Application Identifier `(00)`):
     * Format: `(00) 1 8991234 123456789 5`.
   - Sistem memverifikasi kesesuaian nomor SSCC, SKU, dan Nomor Batch terhadap manifes ASN.
2. Respon audio dan visual pemindaian:
   - Pemindaian Valid: terminal membunyikan nada tinggi ganda (*Success Beep*) dan layar menampilkan garis batas hijau berkedip.
   - Pemindaian Tidak Sesuai (Salah SKU / Salah Batch): terminal membunyikan nada alarm rendah panjang (*Error Alarm*), menghasilkan getaran haptik panjang, dan menampilkan modal merah: *"Barang Tidak Sesuai ASN: Nomor batch atau SKU tidak terdaftar pada manifes truk ini!"*
3. Indikator progres bongkar visual:
   - Progress bar horizontal yang menampilkan:
     * Kuantitas Pallet: `Diterima / Target ASN` (contoh: `16 / 24 Pallet`).
     * Kuantitas Karton: `Diterima / Target ASN` (contoh: `640 / 960 Karton`).
     * Indikator warna progres: Biru (proses berjalan), Hijau (lengkap 100%), Oranye (terdapat selisih atau barang rusak).

**D. Fitur Cetak On-Demand Label Pallet Tag SSCC**
1. Tombol `+ Cetak SSCC Baru` pada layar scanner:
   - Aktif jika palet yang diturunkan dari truk belum memiliki stiker barcode SSCC atau stiker fisiknya rusak.
   - Menekan tombol membuka dialog konfirmasi SKU, Batch, dan Jumlah Karton.
2. Spesifikasi cetak stiker termal:
   - Sistem menerbitkan nomor seri SSCC unik baru dan mengirimkan perintah cetak langsung ke printer Zebra ZT411 di meja dermaga (*Direct Raw ZPL Print*).
   - Format stiker termal berukuran 100 x 150 mm yang memuat: Kode SKU, Nama Produk, Nomor Batch, Tanggal Kedaluwarsa, Jumlah Karton & Pcs, serta Barcode GS1-128 SSCC.

**E. Layar Instruksi Rekomendasi Lokasi Rak (Putaway Guidance)**
1. Logika rekomendasi penempatan bin otomatis:
   - Begitu palet berhasil diverifikasi, sistem menjalankan algoritma pemilihan lokasi rak kosong:
     * Aturan Suhu: Produk berkategori *Cold Storage* atau *Chilled* hanya diarahkan ke bin di dalam `Zone COLD`.
     * Aturan Beban: Berat total palet wajib lebih kecil atau sama dengan kapasitas beban maksimal bin target (**MT-03**).
     * Aturan Kecepatan: Produk *Fast-Moving* diarahkan ke `Zone FAST` pada Level 01 (lantai dasar) atau Level 02.
     * Aturan Konsolidasi: Memprioritaskan bin parsial yang telah menampung SKU dan Batch yang sama jika kapasitas masih mencukupi.
2. Tampilan kartu instruksi putaway pada scanner:
   - Menampilkan teks judul: `TUGAS PUTAWAY PALLET #[Nomor Urut]`.
   - Nama SKU, Nomor Batch, dan Estimasi Bobot Pallet (kg).
   - **Rekomendasi Bin Utama:** ditampilkan dalam ukuran font 32 pt tebal berwarna magenta (contoh: **`A-03-01-A`**).
   - **Dua Lokasi Alternatif Terdekat:** menampilkan koordinat alternatif jika bin utama terhalang secara fisik (contoh: `A-03-01-B` atau `A-04-01-A`).

**F. Konfirmasi Dua Arah Penempatan Rak (Two-Step Putaway Confirmation)**
1. Validasi pemindaian barcode fisik rak:
   - Operator forklift wajib memindai barcode stiker pada balok rak fisik sebelum meletakkan palet ke dalam rak.
   - Jika operator memindai barcode lokasi yang berbeda dari rekomendasi utama:
     * Sistem mengecek apakah bin alternatif tersebut berstatus `EMPTY` dan memenuhi kriteria suhu serta batas beban.
     * Jika memenuhi syarat, sistem menyetujui penempatan (*Overridden Putaway*) dan mencatat deviasi lokasi.
     * Jika bin alternatif tersebut berstatus `MAINTENANCE` atau kapasitas bebannya tidak cukup, sistem menolak dan membunyikan alarm error.
2. Pembaruan saldo stok real-time:
   - Menekan tombol `Konfirmasi Penempatan Selesai`:
     * Saldo stok pada bin bersangkutan bertambah secara transaksional di database.
     * Status stok berubah dari `Inbound Staging` menjadi `Available for Sale`.
     * Status okupansi bin pada denah 2D (**MT-03**) berubah dari `EMPTY` menjadi `OCCUPIED`.

**G. Penyelesaian Bongkar ASN & Evaluasi SLA Waktu Bongkar**
1. Tombol `Selesaikan Pembongkaran Truk`:
   - Berstatus *enabled* jika seluruh palet target ASN telah selesai diverifikasi dan di-putaway ke rak tanpa selisih.
   - Menekan tombol menghentikan timer durasi bongkar dan menampilkan modal ringkasan performa:
     * Nomor Dokumen ASN dan Nomor Polisi Truk.
     * Total Pallet Diterima: contoh `24 / 24 Pallet`.
     * Total Karton Diterima: contoh `960 / 960 Karton`.
     * Durasi Bongkar Aktual: contoh `74 Menit`.
     * Evaluasi SLA: badge hijau *"LULUS SLA (< 90 Menit)"* jika durasi <= 90 menit; badge merah *"MELEWATI BATAS SLA (> 90 Menit)"* jika durasi > 90 menit.
2. Kondisi selisih kuantitas atau barang rusak (Pemicu e-BAP):
   - Jika terdapat perbedaan kuantitas (kurang/lebih) atau ditemukan karton rusak/pecah/basah, tombol penyelesaian normal dinonaktifkan dan sistem menampilkan tombol merah berkedip: **`Terbitkan e-BAP Selisih/Rusak`** (mengarah ke **MT-05**).
   - Dokumen ASN tidak dapat ditutup sebelum proses e-BAP diselesaikan.

---

## Catatan
- Jika sinyal jaringan Wi-Fi terputus di dalam boks truk, aplikasi scanner menyimpan hasil pemindaian pada *Local Cache* perangkat dan melakukan sinkronisasi otomatis saat koneksi pulih tanpa menimbulkan pencatatan data ganda.
- Barang yang dilaporkan rusak saat pembongkaran dilarang mengikuti instruksi putaway ke rak reguler, melainkan otomatis dialihkan ke lokasi isolasi `BIN-QUARANTINE-01` melalui prosedur e-BAP (**MT-05**).
