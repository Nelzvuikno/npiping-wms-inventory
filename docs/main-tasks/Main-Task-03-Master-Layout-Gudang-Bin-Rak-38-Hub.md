# Main Task 03: Aplikasi Web & Konsol Lantai - Master Layout Fisik Gudang dan Manajemen Bin Rak 38 Hub Provinsi

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 09 `Submenu List 38 Gudang` [Node ID: `uAnTk`], Frame 02 `Modal Detail Gudang` [Node ID: `haqnX`], serta antarmuka Grid Denah Rak 2D)  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 F-02 & F-05, Bagian 3.1 Epic 1 & 4, Bagian 3.3 Data Model `Warehouse` & `StorageBin`)  

---

## Expected Result
Pengguna dengan peran `PPIC Logistics Planner`, `National Supply Chain Manager`, atau `SuperAdmin` dapat mengonfigurasi profil operasional 38 gudang distribusi provinsi (kapasitas kubikasi m3, daya tampung slot pallet, koordinat geografis, serta kontak PIC regional), sedangkan `Supervisor Gudang Cabang` dapat memetakan tata letak fisik lorong penyimpanan (*aisle layout*) dan mengelola master lokasi bin rak dengan struktur koordinat terstandar empat segmen (`Aisle-Column-Level-Bin`). Modul ini mengklasifikasikan zonasi area rak (*Fast-Moving Golden Zone*, *Slow-Moving Upper Rack*, *Cold/Chilled Chamber*, *Staging Dock Bay*, dan *Quarantine Bin*), menetapkan batas beban berat maksimal rak dalam kilogram guna mencegah kelebihan muatan, menyediakan generator massal kode bin, mencetak barcode label fisik rak, serta menampilkan denah 2D status okupansi rak real-time beserta fitur penguncian pemeliharaan (*Maintenance Lock*).

---

## Prasyarat
- Pengguna telah berhasil login ke Aplikasi Web menggunakan akun dengan peran **`PPIC Logistics Planner`**, **`National Supply Chain Manager`**, atau **`SuperAdmin`** untuk konfigurasi master gudang, atau **`Supervisor Gudang Cabang`** untuk konfigurasi layout bin rak pada gudang lokalnya (**MT-01**).
- Modul Master Data Produk Multi-UoM (**MT-02**) telah terpasang untuk integrasi bobot kotor pallet dan volume karton pada validasi daya tampung rak.

---

## User Journey
- `PPIC Planner` membuka menu `Master Data` pada sidebar kiri Aplikasi Web lalu memilih submenu `Daftar 38 Gudang` (`Frame 09 - uAnTk`).
- `PPIC Planner` melihat tabel daftar seluruh hub provinsi, persentase utilisasi kapasitas kubikasi (m3), kapasitas slot pallet terpakai, dan rata-rata durasi bongkar inbound.
- Pengguna mengklik salah satu baris gudang untuk membuka `Modal Detail Gudang` (`Frame 02 - haqnX`), meninjau rincian daya tampung, kontak PIC regional, daftar truk yang sedang dalam perjalanan menuju gudang tersebut, serta ringkasan kesehatan stok (DOI).
- `Supervisor Gudang` membuka menu `Layout & Bin Rak` pada konsol gudang lokalnya untuk mengelola denah lorong rak penyimpanan fisik.
- Untuk membuat lokasi rak baru secara cepat, Supervisor membuka modal `Bulk Bin Generator`, mengisi rentang lorong (misal: Aisle A sampai D), jumlah kolom (1 sampai 20), tingkat level vertikal (1 sampai 4), dan posisi bin (A dan B), lalu menekan tombol `Pratinjau & Simpan Seluruh Bin`.
- Sistem membuat ratusan kode lokasi rak secara instan dan menampilkan daftar lokasi pada tabel bin.
- Supervisor memilih lorong tertentu lalu menekan tombol `Cetak Label Barcode Rak` untuk mencetak stiker barcode fisik tahan gores guna ditempelkan pada balok rak baja di lantai gudang.
- Supervisor membuka tampilan `Denah 2D Rak Gudang`, memantau status okupansi rak berdasarkan kode warna (kosong, terisi normal, penuh, atau terkunci), serta dapat mengunci bin tertentu jika terjadi kerusakan fisik rak (*Maintenance Lock*).

---

## Acceptance Criteria:

**A. Halaman Daftar 38 Gudang Distribusi Provinsi (`Frame 09 - uAnTk`)**
1. Bagian toolbar atas halaman `List 38 Gudang` menampilkan:
   - Kolom pencarian `Cari Gudang...`: memfilter daftar gudang secara *case-insensitive* berdasarkan Kode Gudang, Nama Gudang, Kota, atau Nama PIC Regional.
   - Filter dropdown `Wilayah Regional`: menampilkan pilihan *"Semua Wilayah"*, *"Sumatera"*, *"Jawa"*, *"Bali-Nusa Tenggara"*, *"Kalimantan"*, *"Sulawesi"*, *"Maluku-Papua"*. By default menampilkan *"Semua Wilayah"*.
   - Filter dropdown `Status Kapasitas`: pilihan *"Semua Kapasitas"*, *"Normal (< 80%)"*, *"Hampir Penuh (80-89%)"*, *"Kritis Penuh (>= 90%)"*.
2. Struktur kolom tabel `List 38 Gudang` menampilkan:
   - `Kode Gudang`: kode unik 6 karakter (contoh: `WH-JKT`, `WH-SBY`, `WH-MKS`, `WH-JYP`).
   - `Nama Gudang Distribusi`: nama resmi cabang hub (contoh: *"DC Hub Surabaya Rungkut"*).
   - `Wilayah Regional`: label regional wilayah pulau.
   - `Utilisasi Kapasitas Kubikasi`: angka m3 terpakai vs total kapasitas maksimal dilengkapi bar progres visual (contoh: `4.200 / 5.000 m3 (84%)`).
   - `Utilisasi Slot Pallet`: jumlah pallet tersimpan vs total slot rak pallet (contoh: `1.680 / 2.000 Pallet`).
   - `SLA Bongkar Inbound`: rata-rata durasi unloading truk FTL (contoh: `1.8 Jam / FTL`).
   - `PIC Regional & Kontak`: nama penanggung jawab dan nomor telepon operasional.
   - `Status Operasional`: badge hijau *"Aktif Normal"*, kuning *"Kapasitas Padat"*, atau merah *"Kendala Operasional"*.
   - `Aksi`: tombol `Detail Gudang` dan `Buka Layout Rak`.

**B. Modal Detail Profil Gudang Provinsi (`Frame 02 - haqnX`)**
1. Saat baris gudang diklik, sistem membuka modal pop-up berukuran besar `Modal Detail Gudang`:
   - Header modal menampilkan nama gudang, kode gudang, alamat fisik lengkap, serta koordinat GPS (latitude dan longitude).
   - Kartu Rangkuman Metrik Utama di bagian atas modal:
     * `Total Nilai Persediaan`: angka nominal rupiah dari seluruh persediaan di gudang tersebut.
     * `Total SKU Aktif Tersimpan`: jumlah jenis produk unik yang memiliki saldo fisik.
     * `Persentase Utilisasi Ruang`: persentase kapasitas terpakai dengan indikator warna.
     * `Rata-rata Days of Inventory (DOI)`: angka ketahanan stok gudang dalam hari.
2. Tab Rincian Truk Dalam Perjalanan (In-Transit Inbound):
   - Menampilkan tabel armada truk FTL atau kontainer laut yang sedang menuju gudang ini: Nomor ASN, Nomor Polisi / Kontainer, Pabrik Pengirim, Muatan Pallet, dan Estimasi Tanggal Tiba (ETA).
3. Tombol Aksi di Sudut Bawah Modal:
   - Tombol sekunder `Tutup (X)`.
   - Tombol primer `Buka Tata Letak Rak (Layout)` dan `Lihat Saldo Stok Cabang`.

**C. Struktur Penamaan Kode Bin Rak Empat Segmen (`Aisle-Column-Level-Bin`)**
1. Format kode lokasi penyimpanan wajib mengikuti pola baku empat segmen:
   - Format: `[Aisle]-[Column]-[Level]-[BinPosition]` (contoh: `A-04-02-B`).
   - Segmen 1 - `Aisle (Lorong)`: 1 sampai 2 karakter huruf kapital (`A` sampai `Z` atau `AA` sampai `ZZ`), merepresentasikan deretan lorong rak.
   - Segmen 2 - `Column (Kolom Rak)`: 2 digit angka (`01` sampai `99`), merepresentasikan urutan tiang kolom dari depan lorong (01) hingga ujung belakang (nomor besar).
   - Segmen 3 - `Level (Tingkat Ketinggian Balok)`: 2 digit angka (`01` sampai `06`):
     * `Level 01`: lantai dasar (*floor level*).
     * `Level 02`: tingkat balok pertama setinggi pandangan mata operator (~180 cm).
     * `Level 03`: tingkat balok kedua (~360 cm, akses forklift).
     * `Level 04 - 06`: tingkat balok atas (*upper reserve rack*, akses reach truck).
   - Segmen 4 - `Bin Position (Posisi Slot)`: 1 karakter huruf (`A` untuk sisi kiri balok, `B` untuk sisi kanan balok).
2. Penegakan keunikan kode lokasi:
   - Sistem menolak pendaftaran lokasi baru jika kombinasi nama gudang dan kode bin rak sudah terdaftar di database.

**D. Klasifikasi Zonasi Rak & Penugasan Area Gudang**
1. Setiap bin rak wajib memiliki penugasan salah satu dari 7 zonasi area fungsional:
   - `Zone FAST (Golden Zone)`: ditempatkan pada Lorong A-B Level 01 dan Level 02 untuk produk perputaran cepat (*Fast-Moving*).
   - `Zone SLOW (Reserve Zone)`: ditempatkan pada Lorong C ke atas dan Level 03 ke atas untuk persediaan cadangan (*buffer stock*).
   - `Zone COLD (Temperature-Controlled)`: ruang berpendingin khusus produk rentan leleh (cokelat, mentega, wafer berlapis) bersuhu 18-22 C.
   - `Zone QUARANTINE (Area Karantina)`: lokasi khusus terisolasi dengan penomoran baku `BIN-QUARANTINE-01` sampai `BIN-QUARANTINE-05` untuk penampungan barang rusak atau selisih e-BAP.
   - `Zone STAGING_IN (Dermaga Bongkar)`: area lantai penerimaan sebelum barang di-putaway ke rak.
   - `Zone STAGING_OUT (Dermaga Muat)`: area lantai penyiapan pesanan sebelum dinaikkan ke truk.
   - `Zone CROSSDOCK (Fast-Track Dock)`: area transit pemindahan langsung dock-to-dock tanpa penyimpanan rak.
2. Validasi kesesuaian suhu produk saat penataan:
   - Sistem menolak instruksi penempatan (*putaway*) jika produk berkategori *Cold Storage* ditempatkan pada bin berzonasi *Ambient*.

**E. Validasi Batas Beban Berat Rak & Dimensi Fisik**
1. Setiap slot bin rak memiliki atribut spesifikasi kapasitas fisik:
   - `Panjang Bin (cm)`: default `120 cm` (mengikuti palet ISO).
   - `Lebar Bin (cm)`: default `100 cm`.
   - `Tinggi Bebas Balok / Clear Height (cm)`: default `160 cm`.
   - `Kapasitas Beban Maksimal (Max Weight Limit in kg) *`:
     * Tipe Rak Heavy-Duty Pallet: default **`1.200 kg`** per slot bin.
     * Tipe Rak Medium Shelving Karton: default **`250 kg`** per slot bin.
   - `Kapasitas Pallet Maksimum`: default `1 Pallet ISO`.
2. Validasi anti kelebihan beban (*Overload Prevention*):
   - Saat operator melakukan penempatan palet di modul Inbound (**MT-04**), sistem menghitung total bobot palet yang akan masuk.
   - Jika bobot palet melebihi kapasitas beban maksimal rak, sistem menolak instruksi putaway dan menampilkan pesan error merah pada scanner: *"Kapasitas Beban Terlampaui: Berat palet (X kg) melebihi batas aman rak (Y kg). Pilih lokasi alternatif."*

**F. Generator Massal Kode Bin (Modal Bulk Bin Generator)**
1. Form modal `Bulk Bin Generator` menyediakan input parameter massal:
   - Field `Awalan Lorong *`: huruf lorong awal dan akhir (contoh: Lorong `A` sampai `E`).
   - Field `Rentang Kolom *`: nomor kolom awal dan akhir (contoh: Kolom `1` sampai `24`).
   - Field `Rentang Level *`: tingkat vertikal awal dan akhir (contoh: Level `1` sampai `4`).
   - Pilihan checkbox `Posisi Bin per Level *`: pilihan `A`, `B`, atau `A`, `B`, `C`. By default tercentang `A` dan `B`.
   - Dropdown `Zonasi Default *`: pilihan zona area gudang.
   - Field `Batas Beban Maksimal (kg) *`: by default terisi `1200 kg`.
2. Pratinjau dan eksekusi penyimpanan:
   - Tombol `Pratinjau Hasil Generate`: menampilkan teks ringkasan kalkulasi (contoh: *"5 Lorong x 24 Kolom x 4 Level x 2 Posisi = 960 Slot Bin Baru"*).
   - Tombol primer `Simpan Seluruh Lokasi Rak`: memvalidasi dan menyimpan seluruh kombinasi koordinat lokasi secara instan dalam satu proses.

**G. Cetak Barcode Label Fisik Rak Gudang**
1. Fitur cetak label barcode stiker rak:
   - Pengguna menyaring daftar bin berdasarkan lorong atau zona lalu menekan tombol `Cetak Label Barcode Rak`.
   - Format cetak stiker termal berukuran 100 mm x 50 mm yang memuat:
     * Teks Header: Nama Gudang dan Zona Area (contoh: *"DC SBY - ZONE FAST"*).
     * Teks Human-Readable Koordinat Besar: teks tebal di tengah berukuran besar (contoh: **`A-04-02-B`**).
     * Barcode Simbologi `Code 128` atau `GS1 Data Matrix 2D` yang dapat dipindai dari jarak jauh.
     * Ikon Panah Tingkat Elevasi: panah ke atas `^` atau panah ke bawah `v` sebagai penunjuk balok rak.

**H. Denah Visualisasi 2D Okupansi Rak & Mekanisme Kunci Pemeliharaan (Maintenance Lock)**
1. Tampilan grafis grid lorong rak 2D:
   - Menampilkan denah tata letak lorong gudang dalam bentuk kotak-kotak sel rak interaktif.
   - Setiap kotak sel rak menampilkan warna semantik status okupansi:
     * Abu-abu muda: `Kosong (Empty 0%)` - siap menerima barang baru.
     * Hijau muda: `Terisi Normal (1% - 79%)`.
     * Oranye: `Terisi Hampir Penuh (80% - 99%)`.
     * Merah: `Penuh (Full 100%)`.
     * Biru bergaris: `Terkunci Opname (Locked Opname)` - sedang dalam sesi audit fisik (**MT-13**).
     * Kuning bergaris: `Pemeliharaan (Maintenance / Damaged)` - rak rusak atau diperbaiki.
2. Interaksi klik sel rak (Pop-over Rincian Bin):
   - Mengklik kotak sel rak membuka pop-over melayang yang menampilkan: Kode Bin, Zona, SKU dan Batch yang menempati, Kuantitas tersimpan, dan Tanggal penempatan.
   - Tombol aksi cepat: `Kunci Rak (Maintenance)` dan `Lihat Riwayat Mutasi Bin`.
3. Mekanisme Kunci Pemeliharaan (*Maintenance Lock*):
   - Jika balok rak bengkok atau rusak fisik, Supervisor mengklik tombol `Kunci Rak (Maintenance)`.
   - Supervisor wajib memilih alasan penguncian: *"Struktur Rak Bengkok / Rusak"*, *"Lantai Retak / Lembab"*, *"Penerangan Lorong Padam"*, *"Investigasi Khusus"*.
   - Saat terkunci, sistem memblokir lokasi bin tersebut dari instruksi putaway barang masuk maupun alokasi picking pesanan keluar hingga status dibuka kembali (*unlock*) oleh Supervisor.

---

## Catatan
- Lokasi `BIN-QUARANTINE-01` di setiap gudang wajib berstatus terisolasi permanen dan tidak dapat dihapus (*system-protected location*) untuk menampung barang rusak hasil e-BAP (**MT-05**) dan batch yang dibekukan (**MT-10**).
- Struktur nomor kolom rak dari 01 di depan hingga 24 di belakang lorong menjadi parameter acuan bagi algoritma pengurutan rute petik S-Shape pada **MT-06**.
