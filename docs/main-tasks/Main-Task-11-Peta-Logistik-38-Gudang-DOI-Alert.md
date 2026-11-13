# Main Task 11: Web PPIC - Peta Logistik Nasional 38 Gudang Provinsi dan Sistem Peringatan Dini Days of Inventory (DOI)

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 01 PPIC `Overview 38 Gudang & Peta` [Node ID: `ZUxmJ`], Frame 02 `Modal Detail Gudang` [Node ID: `haqnX`], Frame 14 `Stock Health & DOI Alert` [Node ID: `z8F5J`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 1.2 Formula 2 DOI & Buffer Alert, Bagian 2 F-01, F-02, F-12, Bagian 3.1 Epic 1)  

---

## Expected Result
Tim PPIC Distribusi Nasional, Manajer Logistik, serta Pimpinan SCM dapat memantau sebaran spasial dan status kesehatan stok barang jadi FMCG di seluruh 38 gudang provinsi melalui Peta Logistik Nasional interaktif, mengevaluasi angka Days of Inventory (DOI) harian terhadap estimasi lead time pengiriman maritim dan darat antarpulau, mendeteksi secara proaktif risiko kehabisan stok (*Stockout Risk*) atau kelebihan persediaan (*Overstock Risk*), menyaring kondisi stok berdasarkan wilayah kepulauan (Sumatera, Jawa, Bali-Nusra, Kalimantan, Sulawesi, Maluku-Papua), serta membuka profil performa gudang cabang untuk menginisiasi tindakan penyeimbangan stok (*Stock Rebalancing*) secara cepat. Modul ini memangkas disparitas DOI antarpulau dari gap 63 hari (Jawa 11 hari vs Papua 74 hari) menjadi selaras dalam koridor aman buffer persediaan (18 sampai 28 hari).

---

## Prasyarat
- Pengguna telah berhasil login ke Web Portal PPIC menggunakan akun dengan peran **`PPIC Logistics Planner`**, **`National Supply Chain Manager`**, atau **`SuperAdmin`** (**MT-01**).
- Modul Master Layout Gudang (**MT-03**) telah mendaftarkan 38 hub provinsi lengkap dengan data koordinat GPS (latitude dan longitude) serta data kapasitas maksimal rak.
- Modul Master Produk Multi-UoM (**MT-02**) dan Inbound/Outbound (**MT-04** s/d **MT-08**) telah mencatat saldo stok fisik aktif.
- Data rata-rata laju penjualan harian (*Daily Sales Run-Rate*) 30 hari terakhir per SKU dan per gudang telah terintegrasi dari modul penjualan/ERP.

---

## User Journey
- `PPIC Planner` membuka menu `Monitoring Distribusi` pada sidebar kiri Web Portal PPIC lalu memilih `Peta Logistik 38 Gudang` (`Frame 01 - ZUxmJ`).
- Pengguna melihat peta spasial kepulauan Indonesia dengan 38 pin marker lokasi gudang yang diwarnai berdasarkan status kesehatan DOI: Merah (Kritis / Understock), Hijau (Optimal / Aman), dan Kuning (Overstock).
- Pengguna menggunakan dropdown filter pulau untuk mempersempit tampilan ke area tertentu (misal: wilayah Maluku dan Papua), atau memfilter berdasarkan kategori produk FMCG.
- Pengguna mengklik salah satu pin marker gudang (misal: DC Hub Jayapura) sehingga modal pop-up ringkasan terbuka (`Frame 02 - haqnX`), menampilkan angka DOI terkini, total nilai persediaan, dan armada kontainer yang sedang berlayar menuju hub tersebut.
- Untuk melihat analisis mendalam seluruh SKU yang bermasalah, pengguna beralih ke tab menu `Stock Health & DOI Alert` (`Frame 14 - z8F5J`).
- Pengguna meninjau tabel daftar alert untuk produk-produk yang diproyeksikan habis sebelum jadwal pengiriman replenishment tiba.
- Pengguna menekan tombol aksi cepat `Buat STO Rebalancing` pada baris SKU yang kritis untuk langsung diarahkan ke formulir pembuatan transfer stok antar-gudang (**MT-12**) dengan data yang terisi otomatis.

---

## Acceptance Criteria:

**A. Peta Interaktif Sebaran 38 Gudang Provinsi (`Frame 01 - ZUxmJ`)**
1. Komponen peta spasial vektor kepulauan Indonesia:
   - Menampilkan peta wilayah Indonesia secara utuh dari Sabang sampai Merauke dilengkapi kontrol navigasi: tombol perbesar (`+`), tombol perkecil (`-`), dan tombol atur ulang tampilan (*Reset View*).
   - Mendukung interaksi geser peta (*click and drag pan*) dan gulir roda tetikus (*scroll zoom*).
2. Penanda pin lokasi 38 gudang cabang (Pin Markers):
   - Setiap pin ditempatkan presisi berdasarkan koordinat latitude dan longitude master gudang (**MT-03**).
   - Pewarnaan semantik pin marker berdasarkan nilai Days of Inventory (DOI):
     * **Pin Merah Berkedip:** Kondisi Kritis / Understock ($\text{DOI} < \text{Lead Time} + 3\text{ hari}$).
     * **Pin Hijau:** Kondisi Optimal / Aman ($\text{Lead Time} + 4\text{ hari} \le \text{DOI} \le \text{Lead Time} + 21\text{ hari}$).
     * **Pin Kuning:** Kondisi Overstock / Risiko Kedaluwarsa ($\text{DOI} > \text{Lead Time} + 30\text{ hari}$).
   - Saat kursor diarahkan ke pin marker (*hover state*), sistem menampilkan kartu melayang mini (*mini hover card*) yang memuat: Nama Hub Gudang, Nilai DOI Rata-rata, Jumlah SKU Kritis, dan Status Buffer.

**B. Toolbar Penyaringan & Filter Wilayah Kepulauan**
1. Bilah filter di bagian atas peta menampilkan:
   - Dropdown `Wilayah Pulau`: pilihan *"Seluruh Indonesia (38 Gudang)"*, *"Sumatera"*, *"Jawa"*, *"Bali & Nusa Tenggara"*, *"Kalimantan"*, *"Sulawesi"*, *"Maluku & Papua"*. By default menampilkan *"Seluruh Indonesia"*.
     * Memilih salah satu wilayah secara halus memfokuskan kamera peta (*smooth fly-to animation*) ke gugusan pulau terpilih.
   - Dropdown `Kategori Produk`: pilihan *"Semua Kategori"*, *"Food & Beverage"*, *"Personal Care"*, *"Home Care"*. By default menampilkan *"Semua Kategori"*.
   - Filter radio button `Status Kesehatan Stok`:
     * Pilihan *"Semua Status"* (menampilkan seluruh pin).
     * Pilihan *"Kritis / Understock Saja"* (hanya menampilkan pin merah).
     * Pilihan *"Overstock Saja"* (hanya menampilkan pin kuning).
     * Pilihan *"Optimal Saja"* (hanya menampilkan pin hijau).

**C. Modal Pop-up Ringkasan Gudang Cabang (`Frame 02 - haqnX`)**
1. Saat pin marker gudang diklik, sistem membuka modal pop-up `Detail Ringkasan Gudang`:
   - Header modal: Nama Gudang, Kode Gudang, Kota, dan Nama PIC Regional bersangkutan.
   - Kartu Metrik Utama:
     * `Nilai DOI Rata-rata Gudang`: angka hari dilengkapi label status warna (contoh: *14 Hari - Merah Kritis*).
     * `Total Nilai Persediaan (IDR)`: estimasi nilai persediaan barang di gudang tersebut.
     * `Utilisasi Kapasitas Rak`: persentase kubikasi terpakai (contoh: *84%*).
     * `Jumlah SKU Kritis Understock`: jumlah produk yang stoknya menipis di bawah ambang batas lead time.
   - Daftar Armada Dalam Perjalanan (In-Transit Replenishment):
     * Tabel singkat armada truk/kontainer yang sedang menuju hub ini: Nomor Polisi/Kontainer, Muatan Pallet, dan Estimasi Tanggal Tiba (ETA).
   - Tombol Aksi:
     * Tombol sekunder `Tutup (X)`.
     * Tombol primer `Buka Rincian Stok Gudang` (mengarah ke **MT-14**).
     * Tombol primer `Buat STO Rebalancing ke Gudang Ini` (mengarah ke **MT-12**).

**D. Halaman Analisis Kesehatan Stok & Peringatan Dini DOI (`Frame 14 - z8F5J`)**
1. Bagian atas halaman menampilkan 4 kartu rangkuman KPI kesehatan stok nasional:
   - **Kartu 1 - Gudang Kritis Understock:** jumlah hub yang memiliki status DOI merah (contoh: `6 Gudang Kritis`).
   - **Kartu 2 - Gudang Kondisi Optimal:** jumlah hub yang berada dalam rentang buffer aman (contoh: `24 Gudang Optimal`).
   - **Kartu 3 - Gudang Overstock:** jumlah hub dengan buffer berlebih yang berisiko kedaluwarsa (contoh: `8 Gudang Overstock`).
   - **Kartu 4 - Estimasi Risiko Lost Sales:** estimasi potensi nilai penjualan yang hilang akibat kehabisan stok jika tidak segera dikirim replenishment.
2. Struktur kolom tabel matriks `Stock Health & DOI Alert`:
   - `Nama Gudang & Wilayah`: identitas hub cabang.
   - `Kode SKU & Nama Produk`: identitas produk yang mengalami anomali buffer.
   - `Stok Fisik Tersedia`: kuantitas karton dan pcs yang berstatus *Available*.
   - `Run-Rate Penjualan Harian`: rata-rata pcs terjual per hari dalam 30 hari terakhir.
   - `Angka DOI (Hari)`: ketahanan stok terhitung dalam satuan hari.
   - `Lead Time Armada`: durasi hari pengiriman dari pabrik atau hub donor terdekat.
   - `Status Buffer`: badge semantik *"Kritis Understock"*, *"Optimal"*, *"Overstock"*.
   - `Proyeksi Tanggal Kehabisan Stok`: tanggal estimasi stok fisik menjadi nol.
   - `Aksi`: tombol aksi cepat `Buat Permintaan STO`.

**E. Logika Perhitungan Matematis DOI & Lead Time Buffer Alert**
1. Rumus Days of Inventory (DOI) terhitung:
   $$\text{DOI (Hari)} = \frac{\text{Total Stok Fisik Tersedia (Pcs)}}{\text{Rata-rata Run-Rate Penjualan Harian 30 Hari (Pcs/Hari)}}$$
2. Klasifikasi Status Kesehatan Berdasarkan Lead Time Wilayah:
   - **Wilayah Jawa dan Bali (Lead Time Armada Darat FTL 2 sampai 3 Hari):**
     * Kritis Understock (Merah): $\text{DOI} < 6\text{ Hari}$.
     * Optimal (Hijau): $6\text{ Hari} \le \text{DOI} \le 21\text{ Hari}$.
     * Overstock (Kuning): $\text{DOI} > 30\text{ Hari}$.
   - **Wilayah Sumatera (Lead Time Armada Penyeberangan 4 sampai 6 Hari):**
     * Kritis Understock (Merah): $\text{DOI} < 9\text{ Hari}$.
     * Optimal (Hijau): $9\text{ Hari} \le \text{DOI} \le 25\text{ Hari}$.
     * Overstock (Kuning): $\text{DOI} > 35\text{ Hari}$.
   - **Wilayah Kalimantan dan Sulawesi (Lead Time Maritim Reguler 7 sampai 10 Hari):**
     * Kritis Understock (Merah): $\text{DOI} < 13\text{ Hari}$.
     * Optimal (Hijau): $13\text{ Hari} \le \text{DOI} \le 28\text{ Hari}$.
     * Overstock (Kuning): $\text{DOI} > 40\text{ Hari}$.
   - **Wilayah Maluku dan Papua (Lead Time Kontainer Tol Laut Pelni 14 sampai 21 Hari):**
     * Kritis Understock (Merah): $\text{DOI} < 24\text{ Hari}$.
     * Optimal (Hijau): $24\text{ Hari} \le \text{DOI} \le 35\text{ Hari}$.
     * Overstock (Kuning): $\text{DOI} > 45\text{ Hari}$.

**F. Proyeksi Tanggal Kehabisan Stok (Stockout Date Projection)**
1. Algoritma penghitungan tanggal kehabisan stok:
   $$\text{Tanggal Stockout} = \text{Tanggal Hari Ini} + \text{Nilai DOI (Hari)}$$
2. Peringatan Dini Ketiadaan Jadwal Pengiriman (Uncovered Stockout Alert):
   - Sistem membandingkan Tanggal Stockout terhadap jadwal tiba armada replenishment yang sedang berlayar/berjalan.
   - Jika Tanggal Stockout lebih cepat daripada jadwal tiba armada terdekat atau tidak ada jadwal replenishment yang aktif, sistem menampilkan badge peringatan merah berkedip: *"PERINGATAN STOCKOUT TINGGI"*.

**G. Tombol Tindakan Cepat Pembuatan STO Rebalancing**
1. Tombol `Buat Permintaan STO` pada baris alert tabel:
   - Menekan tombol membuka antarmuka pembuatan dokumen Stock Transfer Order (**MT-12**).
   - Formulir STO secara otomatis terisi (*pre-filled*): Gudang Tujuan (gudang yang kritis), Kode SKU, dan Rekomendasi Kuantitas Transfer untuk mengembalikan DOI ke batas optimal 21 hari.
2. Rekomendasi Gudang Donor Otomatis:
   - Sistem menganalisis seluruh 38 gudang dan menampilkan daftar rekomendasi gudang terdekat yang saat ini memiliki status *Overstock* pada SKU bersangkutan, sehingga biaya pengiriman transfer dapat diminimalkan.

---

## Catatan
- Lead time pengiriman Tol Laut kontainer Pelni / Meratus untuk kawasan Maluku dan Papua telah memperhitungkan toleransi cuaca buruk musim ombak barat/timur (+ 3 sampai 5 hari kalender).
- Perhitungan DOI dijalankan secara terjadwal setiap malam pukul 00:00 WIB dan dapat dihitung ulang secara manual (*On-Demand Recalculate*) oleh SCM Manager melalui tombol `Refresh Angka DOI` di header halaman.
