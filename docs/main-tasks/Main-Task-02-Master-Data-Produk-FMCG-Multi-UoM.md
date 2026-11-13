# Main Task 02: Aplikasi Web - Master Data Produk FMCG, Registrasi Barcode GS1, dan Konfigurasi Multi-UoM

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 06 `Submenu Master Produk` [Node ID: `g5FyoP`], Frame 07 `Pop-up Tambah SKU Tanpa Variasi` [Node ID: `c3FBe`], Frame 08 `Pop-up SKU Dengan Variasi` [Node ID: `V6MpG`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 F-09 & F-10, Bagian 3.1 Epic 2, Bagian 3.3 Data Model `MasterSKU` & `UoMConversion`)  

---

## Expected Result
Pengguna dengan peran `PPIC Logistics Planner`, `National Supply Chain Manager`, atau `SuperAdmin` dapat mengelola katalog master produk FMCG secara terpusat melalui Web Portal PPIC, mendaftarkan kode SKU unik dan barcode resmi GS1 (EAN-13 untuk eaches/pack dan ITF-14 untuk karton), mengonfigurasi hierarki kemasan bertingkat 4 level Multi-UoM (Pallet -> Karton -> Pack -> Pcs) lengkap dengan dimensi fisik, bobot kotor, serta batas tumpukan karton, menetapkan ambang batas sisa masa simpan (*Remaining Shelf Life* / RSL %) untuk saluran Modern Trade (minimal 75%) dan General Trade (minimal 50%), serta mengatur SKU varian dan paket promosi bundling (*banded pack*). Konfigurasi ini menjadi acuan tunggal untuk seluruh validasi pemindaian barcode lantai gudang, kalkulasi alokasi kapasitas rak penyimpanan, serta konversi satuan otomatis pada transaksi inbound dan outbound.

---

## Prasyarat
- Pengguna telah berhasil login ke Web Portal PPIC menggunakan akun dengan peran **`PPIC Logistics Planner`**, **`National Supply Chain Manager`**, atau **`SuperAdmin`** (mengikuti aturan RBAC pada **Main Task 01**).
- Pengguna dengan peran lain (`Supervisor Gudang`, `QC Specialist`, `Checker`, `Picker/Packer`) hanya memiliki hak akses *Read-Only* pada katalog master produk.
- Data referensi kategori industri FMCG dan merek dagang resmi telah terdaftar dalam sistem.

---

## User Journey
- `PPIC Planner` membuka menu `Master Data` pada sidebar kiri Aplikasi Web lalu memilih submenu `Master Produk` (`Frame 06 - g5FyoP`).
- `PPIC Planner` melihat tabel katalog produk, menggunakan kolom pencarian untuk mencari produk berdasarkan kode SKU atau nama, atau menggunakan dropdown filter kategori dan merek untuk menyaring daftar.
- Untuk mendaftarkan produk tunggal, pengguna menekan tombol `+ Tambah Produk` lalu memilih opsi `SKU Standar (Tanpa Variasi)` sehingga modal `Tambah SKU Baru` terbuka (`Frame 07 - c3FBe`).
- Pengguna mengisi informasi dasar produk, barcode GS1 EAN-13, parameter masa simpan (Shelf Life Days dan batas minimal RSL %), rasio konversi 4 level Multi-UoM, dimensi fisik karton (panjang, lebar, tinggi), berat kotor, serta kondisi suhu simpan, lalu menekan tombol `Simpan SKU`.
- Sistem memvalidasi kelengkapan data dan keunikan barcode; jika valid, produk baru tersimpan dan muncul pada tabel katalog.
- Untuk mendaftarkan produk bervarian rasa/gramasi atau paket bundling promosi, pengguna menekan tombol `+ Tambah Produk` lalu memilih `SKU dengan Variasi / Promo Bundling` (`Frame 08 - V6MpG`).
- Pengguna mengisi identitas produk induk, mendefinisikan atribut variasi pada tabel matriks varian anak (beserta barcode EAN-13 individual dan bobot spesifik), atau menentukan komposisi komponen SKU untuk paket bundling promo, lalu menekan `Simpan Varian SKU`.
- Untuk memeriksa atau memperbarui data produk, pengguna mengklik baris produk pada tabel untuk membuka modal rincian produk lalu menekan `Edit Atribut`.

---

## Acceptance Criteria:

**A. Halaman Submenu Master Produk (`Frame 06 - g5FyoP`)**
1. Bagian toolbar atas halaman `Master Produk` menampilkan:
   - Kolom pencarian `Cari Produk...`: memfilter tabel secara *case-insensitive* berdasarkan Kode SKU, Nama Produk, Barcode EAN-13, atau Barcode Karton ITF-14.
   - Filter dropdown `Kategori`: menampilkan pilihan *"Semua Kategori"*, *"Food & Beverage"*, *"Personal Care"*, *"Home Care"*, *"Dry Groceries"*. By default menampilkan *"Semua Kategori"*.
   - Filter dropdown `Merek (Brand)`: menampilkan pilihan *"Semua Merek"* dan daftar merek terdaftar. By default menampilkan *"Semua Merek"*.
   - Filter dropdown `Status`: menampilkan pilihan *"Semua Status"*, *"Aktif"*, *"Nonaktif"*. By default menampilkan *"Aktif"*.
   - Tombol sekunder `Import Excel` dan `Export Data`.
   - Tombol primer dropdown `+ Tambah Produk` dengan pilihan submenu *"SKU Standar (Tanpa Variasi)"* dan *"SKU dengan Variasi / Promo"*.
2. Struktur kolom tabel `Master Produk` menampilkan informasi berikut secara berurutan:
   - `Kode SKU`: kode unik alfanumerik produk (contoh: `SKU-FMCG-001`, `SKU-FMCG-042`).
   - `Nama Produk`: nama lengkap resmi komersial produk.
   - `Kategori & Merek`: label kategori produk beserta nama brand di baris bawahnya.
   - `Barcode EAN-13`: nomor barcode 13 digit dilengkapi ikon barcode kecil.
   - `Konversi Multi-UoM`: ringkasan rasio kemasan (contoh: `1 Plt = 40 Ktn = 160 Pck = 960 Pcs`).
   - `Masa Simpan & RSL`: angka total hari masa simpan beserta badge persentase batas Modern Trade (contoh: `365 Hari (RSL Min. 75%)`).
   - `Bobot & Kubikasi`: berat kotor per karton dalam kg dan volume kubikasi dalam m3 (contoh: `12.5 kg / 0.045 m3`).
   - `Kondisi Simpan`: badge suhu ruang (*Ambient 25-30 C*) atau dingin (*Chilled 18-22 C*).
   - `Status`: badge hijau *"Aktif"* atau abu-abu *"Nonaktif"*.
   - `Aksi`: tombol menu vertikal tiga titik `⋮` yang memuat aksi: `Lihat Detail`, `Edit Atribut Produk`, dan `Nonaktifkan Produk`.
3. Paginasi tabel:
   - By default menampilkan **10 baris per halaman**, dengan pilihan 25, 50, dan 100 baris.
   - Kontrol paginasi di kanan bawah (`< Sebelumnya 1 2 3 ... N Selanjutnya >`) berfungsi untuk berpindah halaman.
   - Jika hasil pencarian kosong, tabel menampilkan *Empty State* dengan ilustrasi kardus dan tombol `Reset Filter`.

**B. Modal Tambah SKU Baru Tanpa Variasi (`Frame 07 - c3FBe`)**
1. Saat opsi `SKU Standar (Tanpa Variasi)` dipilih, sistem membuka modal dialog formulir berukuran besar dengan judul *"Tambah Master SKU Baru"*:
   - Field `Kode SKU *`: wajib diisi, minimal 4 karakter huruf besar dan angka tanpa spasi (contoh: `SKU-MYK-001`), wajib unik di database. Tersedia tombol `Generate Kode Otomatis`.
   - Field `Nama Resmi Produk *`: wajib diisi, minimal 5 karakter teks alfabet mencakup varian ukuran/kemasan (contoh: *"Minyak Goreng Pouch 2L"*).
   - Dropdown `Kategori Produk *`: wajib dipilih dari daftar kategori aktif.
   - Dropdown `Merek Dagang *`: wajib dipilih dari daftar brand aktif.
   - Field `Deskripsi & Petunjuk Simpan`: opsional, area teks untuk catatan logistik khusus atau izin edar BPOM.
2. Parameter Masa Simpan (Shelf Life) dan Saluran:
   - Field `Total Masa Simpan (Hari) *`: wajib diisi angka bulat positif lebih dari 0 (contoh: `365`).
   - Field `Ambang Batas Min. RSL Modern Trade (%) *`: by default terisi **`75%`**, menerima batas input angka antara 60% sampai 90%.
   - Field `Ambang Batas Min. RSL General Trade (%) *`: by default terisi **`50%`**, menerima batas input angka antara 30% sampai 70%.
   - Field `Peringatan Dini Kedaluwarsa (Hari) *`: by default terisi **`90 Hari`** sebelum tanggal expired tiba.
3. Parameter Fisik dan Suhu:
   - Dropdown `Kondisi Suhu Penyimpanan *`: pilihan *"Ambient (Suhu Ruang 25-30 C)"*, *"Chilled (Suhu Sejuk 18-22 C)"*, *"Cold Storage (2-8 C)"*. By default terpilih *"Ambient"*.
   - Field `Batas Maksimal Tumpukan Karton (Layer) *`: wajib diisi angka bulat positif (contoh: `5` tumpuk).
   - Checkbox `Wajib Pallet Plastik / Area Kering`: by default tidak tercentang.
4. Tombol aksi modal:
   - Tombol sekunder `Batal` dan tombol primer `Simpan SKU`.

**C. Konfigurasi Hierarki Multi-UoM (Tingkat Kemasan Bertingkat)**
1. Form konfigurasi Multi-UoM memuat input hierarki kemasan dari satuan terkecil hingga unit logistik terbesar:
   - **Level 1 (Base UoM):** satuan dasar terikat tetap pada **`Pcs`** (tidak dapat diubah).
   - **Level 2 (Secondary UoM / Pack):** dropdown nama satuan (`Pack`, `Renceng`, `Botol`, `Pouch`), beserta input rasio: `1 Pack = X Pcs` (contoh: `6 Pcs`).
   - **Level 3 (Tertiary UoM / Karton):** dropdown nama satuan (`Karton`, `Dus`, `Box`), beserta input rasio: `1 Karton = Y Pack` (contoh: `4 Pack`). Sistem secara otomatis menghitung dan menampilkan teks: *"Setara dengan (X * Y) = 24 Pcs per Karton"*.
   - **Level 4 (Logistics UoM / Pallet):** satuan logistik terikat pada **`Pallet`** standar ISO 1200 x 1000 mm, beserta input rasio: `1 Pallet = Z Karton` (contoh: `40 Karton`). Sistem secara otomatis menghitung dan menampilkan teks: *"Setara dengan 960 Pcs per Pallet"*.
2. Dimensi Fisik dan Bobot Karton:
   - Field `Panjang Karton (cm) *`, `Lebar Karton (cm) *`, `Tinggi Karton (cm) *`: menerima angka desimal positif hingga 2 digit di belakang koma.
   - Field `Volume Kubikasi Karton (m3)`: terhitung otomatis oleh sistem menggunakan rumus $(Panjang \times Lebar \times Tinggi) / 1.000.000$ (bersifat *read-only*).
   - Field `Berat Kotor per Karton (kg) *`: wajib diisi angka desimal positif (contoh: `12.50 kg`).
   - Field `Berat Bersih per Karton (kg) *`: wajib diisi angka desimal positif (contoh: `11.80 kg`).
   - Field `Estimasi Berat Total Pallet (kg)`: terhitung otomatis oleh sistem menggunakan rumus $(Jumlah Karton \times Berat Kotor Karton) + 20 kg (tara pallet)$ (bersifat *read-only*).

**D. Modal Tambah SKU dengan Variasi & Paket Promo Bundling (`Frame 08 - V6MpG`)**
1. Saat opsi `SKU dengan Variasi / Promo Bundling` dipilih, sistem membuka modal berukuran ekstra besar:
   - Header formulir memuat: `Kode SKU Induk *`, `Nama Produk Induk *`, `Kategori`, dan `Merek`.
   - Tombol pilihan tipe: Tab `Varian Produk (Rasa / Ukuran)` atau Tab `Paket Promo Bundling (Banded Pack)`.
2. Konfigurasi Tab Varian Produk:
   - Input pilihan atribut variasi: pilihan *"Varian Rasa / Aroma"*, *"Varian Gramasi Kemasan"*, atau *"Tipe Kemasan Fisik"*.
   - Tombol `+ Tambah Nilai Varian`: pengguna mengetikkan nama varian (contoh: Cokelat, Keju, Vanila).
   - Tabel Matriks Varian Anak yang ter-generate otomatis menampilkan baris per varian:
     * Kolom `Nama Varian`: terisi otomatis gabungan nama induk dan varian.
     * Kolom `Kode SKU Varian *`: wajib unik per baris.
     * Kolom `Barcode EAN-13 *`: wajib diisi 13 digit angka unik yang valid per varian.
     * Kolom `Berat Kotor (kg) *`: dapat disesuaikan per varian.
     * Kolom `Status`: toggle aktif/nonaktif per varian anak.
3. Konfigurasi Tab Paket Promo Bundling (Banded SKU):
   - Tabel komposisi komponen *Bill of Materials*:
     * Tombol `+ Tambah Komponen SKU`: membuka dropdown pencarian SKU tunggal aktif.
     * Kolom input `Kuantitas Komponen *`: jumlah pcs yang membentuk 1 paket promo (contoh: Komponen A x 2 pcs, Komponen B x 1 pcs).
   - Field `Barcode Paket Bundling (EAN-13) *`: wajib diisi barcode stiker khusus paket promo (tidak boleh menggunakan barcode individual produk di dalamnya).
   - Pilihan tipe bundling: radio button *"Fisik Pabrik (Pre-packed from Plant)"* atau *"Kitting Gudang (Virtual Bundling)"*.

**E. Validasi Barcode GS1 EAN-13 & Anti-Duplikasi**
1. Aturan validasi input barcode produk (EAN-13):
   - Kolom hanya menerima input angka numerik tepat 13 digit. Karakter spasi, huruf, atau tanda baca otomatis dibersihkan oleh sistem.
   - Sistem memvalidasi digit ke-13 menggunakan rumus algoritma *GS1 Checksum Modulo-10*.
   - Jika digit pemeriksa salah, sistem menandai field dengan garis batas merah dan memunculkan pesan validasi: *"Barcode GS1 EAN-13 tidak valid: digit checksum tidak cocok."*
2. Pengecekan keunikan barcode secara real-time:
   - Saat pengguna selesai mengisi kolom barcode (*onBlur*), sistem mengecek ketersediaan nomor barcode di database.
   - Jika barcode tersebut sudah digunakan oleh produk lain yang aktif, sistem menampilkan pesan error: *"Barcode [Nomor Barcode] sudah terdaftar pada SKU [Nama Produk Lain]."* dan tombol simpan dinonaktifkan.

**F. Modal Import & Export Data Produk Massal (Excel)**
1. Alur import berkas Excel:
   - Saat tombol `Import Excel` ditekan, sistem membuka modal pop-up yang menyertakan tombol `Unduh Template Excel (.xlsx)`.
   - Area unggah berkas (*drag-and-drop zone*) menerima berkas berekstensi `.xlsx` atau `.csv` dengan ukuran maksimal 5 MB.
   - Setelah berkas diunggah, sistem menampilkan pratinjau verifikasi tabel:
     * Menampilkan jumlah total baris yang terbaca.
     * Menampilkan baris valid (ikon centang hijau) dan baris bermasalah (ikon silang merah).
     * Menampilkan deskripsi pesan error spesifik per baris jika ada sel kosong, barcode salah checksum, atau kode SKU duplikat.
   - Tombol `Proses Import Data` hanya berstatus *enabled* jika seluruh baris telah valid atau pengguna mencentang opsi *"Lewati baris bermasalah dan import baris valid saja"*.
2. Alur export berkas:
   - Menekan tombol `Export Data` menghasilkan berkas unduhan spreadsheet `.xlsx` yang memuat seluruh katalog produk sesuai kondisi filter yang sedang aktif di layar.

**G. Penguncian Rasio Konversi UoM pada SKU Aktif**
1. Jika suatu kode SKU telah memiliki saldo stok fisik (> 0) atau telah memiliki riwayat mutasi transaksi (Inbound ASN, Outbound DO, STO, atau Opname) di salah satu gudang:
   - Seluruh kolom input rasio konversi UoM (Pcs per Pack, Pack per Karton, Karton per Pallet) pada formulir edit produk dikunci secara otomatis (*read-only*).
   - Di samping field rasio yang terkunci ditampilkan ikon gembok beserta teks bantuan: *"Rasio konversi satuan terkunci permanen karena produk ini telah memiliki riwayat mutasi stok. Untuk mengubah spesifikasi kemasan baru pabrik, daftarkan kode SKU baru."*
   - Field non-rasio (Nama Produk, Deskripsi, Foto Produk, Batas Minimal RSL) tetap dapat diedit dan disimpan secara normal.

---

## Catatan
- Produk bentuk cairan (liter / ml) atau bubuk (gram / kg) tetap menggunakan satuan dasar inventaris terhitung **`Pcs`** (eaches kemasan fisik), sedangkan volume isi bersih dicatat pada deskripsi spesifikasi produk.
- Parameter total umur simpan (*shelf life days*) pada master produk ini menjadi dasar perhitungan otomatis tanggal kedaluwarsa produk pada saat penerimaan truk pabrik di modul Stasiun Inbound (**MT-04**) dan Kontrol Mutu FEFO (**MT-10**).
