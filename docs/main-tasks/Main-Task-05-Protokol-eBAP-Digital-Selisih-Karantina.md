# Main Task 05: Konsol Lantai - Protokol e-BAP Digital Selisih/Kerusakan Bongkar dan Isolasi Karantina Otomatis

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 12 Lantai `Stasiun Inbound: e-BAP Selisih/Rusak` [Node ID: `QKSv0`] dengan kontainer `EBAPUpper` [Node ID: `u6Bt1`] dan `EBAPLower` [Node ID: `EkkoJ`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 1.2 Formula 4 Variance & Damage Rate, Bagian 2 H-05, Bagian 3.1 Epic 4, Bagian 3.3 Data Model `DiscrepancyEBAP`)  

---

## Expected Result
Petugas Checker Inbound, Supervisor Gudang, Tim Mutu (QC), serta Supir Ekspedisi Armada dapat mencatat, memvalidasi, dan menyelesaikan insiden ketidaksesuaian barang masuk (selisih kuantitas kurang/lebih kirim, kemasan karton basah/penyok, botol pecah/bocor, dan kerusakan segel boks truk) secara digital seketika saat proses pembongkaran berlangsung (*Real-Time Digital Incident Logging*). Sistem mewajibkan pengunggahan minimal satu foto bukti fisik langsung dari kamera perangkat terminal scanner/tablet, merekam tanda tangan digital tiga pihak (Checker, Supir Truk, dan Supervisor Gudang), secara otomatis memindahkan saldo kuantitas rusak ke lokasi rak isolasi khusus `BIN-QUARANTINE-01` guna mencegah risiko salah petik komersial, serta menerbitkan dokumen Berita Acara Pemeriksaan (e-BAP) digital berformat PDF legal ber-barcode. Sistem ini memangkas siklus penyelesaian klaim ganti rugi ekspedisi/supplier dari 5-7 hari kerja menjadi kurang dari 24 jam.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Checker Inbound`** untuk pencatatan insiden atau **`Supervisor Gudang Cabang`** untuk persetujuan berita acara (**MT-01**).
- Dokumen Advance Shipping Notice (ASN) terkait berstatus `UNLOADING` dan teridentifikasi memiliki selisih kuantitas fisik atau kerusakan kemasan saat pembongkaran di Stasiun Inbound (**MT-04**).
- Perangkat terminal scanner atau tablet dermaga memiliki modul kamera aktif dan izin akses peramban telah diberikan.
- Lokasi rak penampungan isolasi `BIN-QUARANTINE-01` telah terdaftar dan aktif di gudang bersangkutan (**MT-03**).

---

## User Journey
- Saat proses pembongkaran truk di Stasiun Inbound (`Frame 03 - PdyRo`), `Checker Inbound` menemukan adanya karton yang basah/rusak atau kuantitas fisik tidak cocok dengan dokumen surat jalan pabrik.
- Checker menekan tombol merah `Terbitkan e-BAP Selisih/Rusak`; sistem mengalihkan layar ke modul e-BAP (`Frame 12 - QKSv0`) dengan data nomor ASN, gudang tujuan, nomor polisi truk, dan nama supir yang terisi otomatis (*pre-filled*).
- Checker meninjau kartu ringkasan insiden di bagian atas (`EBAPUpper - u6Bt1`), melihat total selisih karton dan estimasi nilai klaim rupiah yang dihitung secara dinamis oleh sistem.
- Checker memilih SKU dan Nomor Batch bermasalah dari daftar muatan ASN, memilih kategori masalah, serta menginput kuantitas fisik yang bermasalah dalam satuan Karton dan Pcs.
- Checker menekan tombol `Ambil Foto Bukti (Kamera)` untuk mengambil foto fisik karton rusak, detail nomor batch, serta nomor segel truk; sistem secara otomatis membubuhkan stempel air (*watermark*) permanen pada foto.
- Checker mengetikkan catatan kronologis penyebab kerusakan pada kolom deskripsi lapangan.
- Checker menandatangani formulir pada kanvas tanda tangan sentuh, lalu menyerahkan terminal kepada Supir Truk Ekspedisi untuk memeriksa rincian selisih dan membubuhkan tanda tangan persetujuan beserta nomor SIM/KTP.
- Checker menekan tombol `Kirim untuk Approval Supervisor`; status dokumen berubah menjadi `NEED_APPROVAL`.
- `Supervisor Gudang` membuka dokumen e-BAP melalui dashboard, memeriksa foto bukti dan rincian klaim, lalu menekan tombol `Setujui e-BAP & Eksekusi Karantina`.
- Sistem memindahkan kuantitas barang rusak ke `BIN-QUARANTINE-01`, mengunci stok berstatus karantina, menerbitkan berkas PDF e-BAP resmi ber-QR Code legal, dan mengirimkan salinan PDF ke tim PPIC pabrik dan vendor ekspedisi via email.

---

## Acceptance Criteria:

**A. Header & Kartu Metrik Insiden e-BAP (`Frame 12 - EBAPUpper`)**
1. Informasi header dokumen menampilkan:
   - `Nomor e-BAP`: terisi otomatis nomor registrasi unik berformat `BAP-INB-[KODE_GUDANG]-[YYYYMMDD]-[4 DIGIT URUT]` (contoh: `BAP-INB-SBY-20261110-0003`).
   - Informasi Pengiriman Terkait: Nomor Dokumen ASN Asal, Nomor Surat Jalan Pabrik, Pabrik Manufaktur Pengirim, Nomor Polisi Truk, Nama Ekspedisi 3PL, Nomor Segel Pengaman, dan Nama Checker Bertugas.
2. Tiga Kartu Metrik Insiden (KPI Discrepancy Cards) di bagian atas formulir:
   - **Kartu 1 - Kuantitas Selisih (Variance):** menampilkan total selisih kurang atau lebih dalam Karton dan Pcs beserta persentase *Variance Rate*:
     * Rumus: $\text{Variance Rate (\%)} = (|\text{Qty Fisik} - \text{Qty ASN}| / \text{Qty ASN}) \times 100\%$.
   - **Kartu 2 - Kuantitas Cacat Fisik (Damage):** menampilkan total barang fisik rusak dalam Karton dan Pcs beserta persentase *Damage Rate*:
     * Rumus: $\text{Damage Rate (\%)} = (\text{Qty Rusak} / \text{Qty Fisik Diterima}) \times 100\%$.
   - **Kartu 3 - Estimasi Nilai Klaim (IDR):** menampilkan total akumulasi nilai nominal kerugian finansial yang wajib diganti oleh pihak ekspedisi atau pabrik:
     * Rumus: $\sum (\text{Qty Rusak/Kurang (Pcs)} \times \text{HPP Satuan SKU})$.

**B. Formulir Rincian Ketidaksesuaian Barang (Line-Item Form)**
1. Pemilihan produk bermasalah:
   - Dropdown `Pilih SKU *`: difilter hanya menampilkan produk-produk yang terdaftar pada dokumen ASN terkait.
   - Dropdown `Nomor Batch *`: menampilkan batch yang sesuai dengan surat jalan pengiriman pabrik.
2. Dropdown `Kategori Masalah *` mewajibkan pemilihan salah satu dari 5 opsi insiden baku:
   - `SHORT_DELIVERY (Kurang Kirim)`: jumlah fisik barang yang diturunkan lebih sedikit daripada angka surat jalan.
   - `OVER_DELIVERY (Lebih Kirim)`: jumlah fisik barang yang diturunkan melebihi angka surat jalan (memerlukan persetujuan penerimaan).
   - `DAMAGED_CARTON (Karton Penyok / Robek)`: kemasan karton luar cacat namun kemasan primer di dalamnya masih utuh.
   - `LEAKED_BROKEN (Pecah / Bocor / Remuk)`: kemasan primer rusak, cairan tumpah, atau biskuit remuk (kategori scrap total).
   - `BROKEN_SEAL (Segel Pengaman Boks Rusak / Terbuka)`: nomor segel boks truk tidak cocok atau segel terputus saat merapat di dermaga.
3. Input kuantitas bermasalah:
   - Field `Jumlah Karton Rusak / Selisih *`: wajib diisi angka bulat positif.
   - Field `Jumlah Pcs Ekstra`: angka bulat positif untuk karton yang rusak sebagian.
   - Kolom subtotal nilai kerugian rupiah terhitung dan tampil secara instan di samping kolom kuantitas.

**C. Modul Pengambilan Foto Bukti Kamera Digital & Watermark**
1. Integrasi kamera perangkat:
   - Tombol `Ambil Foto Bukti (Kamera)` membuka modul antarmuka kamera perangkat secara langsung melalui API peramban (*browser camera interface*).
   - Fitur unggah dari galeri file lokal dinonaktifkan secara default untuk mencegah penggunaan foto lama yang tidak valid (*anti-fraud verification*).
2. Ketentuan jumlah dan kompresi berkas foto:
   - Minimal **1 foto bukti** wajib diambil untuk setiap baris barang yang dilaporkan rusak (tombol kirim dinonaktifkan jika belum ada foto terambil).
   - Maksimal **5 foto bukti** per baris masalah (contoh: Foto tumpukan di dalam truk, foto detail karton basah, foto label batch produk, foto segel kontainer).
   - Setiap foto otomatis dikompresi di sisi perangkat menjadi resolusi maksimal 1920 x 1080 px dengan ukuran berkas maksimal 1.0 MB per foto berformat JPEG/WebP.
3. Stempel Air Digital Otomatis (Watermark):
   - Setiap foto yang berhasil diambil secara otomatis dibubuhi teks stempel air permanen pada sudut kanan bawah:
     * Baris 1: `NOMOR e-BAP: [Nomor e-BAP]`
     * Baris 2: `WAKTU: [YYYY-MM-DD HH:mm:ss WIB/WITA]`
     * Baris 3: `LOKASI: [Nama Gudang Cabang] ([Latitude], [Longitude])`
     * Baris 4: `CHECKER: [Nama Petugas] ([NIK])`

**D. Kanvas Tanda Tangan Digital Tiga Pihak & Protokol Penolakan Supir**
1. Komponen kanvas tanda tangan sentuh (HTML5 Signature Pad):
   - Menyediakan 3 kotak kanvas tanda tangan sentuh terpisah:
     * **Kanvas 1: Tanda Tangan Checker Inbound (`*` Wajib)**
     * **Kanvas 2: Tanda Tangan Supir Armada Ekspedisi (`*` Wajib)**
     * **Kanvas 3: Tanda Tangan Supervisor Gudang Cabang (`*` Wajib saat persetujuan)**
   - Setiap kanvas dilengkapi tombol `Bersihkan (Clear)` untuk mengulang goresan jika terjadi kesalahan tanda tangan.
2. Kelengkapan identitas supir:
   - Di bawah kanvas tanda tangan supir, sistem mewajibkan pengisian:
     * Field `Nama Terang Supir *`: minimal 3 karakter alfabet.
     * Field `Nomor KTP / SIM *`: minimal 10 digit angka numerik.
     * Field `Nomor Telepon Seluler Supir *`: nomor kontak aktif supir.
3. Protokol jika supir menolak menandatangani:
   - Jika supir ekspedisi menolak menandatangani e-BAP karena membantah kerusakan di perjalanan:
     * Checker dapat mencentang kotak opsi: *"Supir Menolak Menandatangani Berita Acara"*.
     * Sistem membuka kolom input teks wajib untuk mencatat alasan penolakan supir.
     * Sistem mewajibkan pengambilan minimal 1 foto saksi: foto supir armada berdiri di samping barang rusak bersama Petugas Keamanan (Satpam) gerbang gudang.

**E. Alur Persetujuan Bertingkat (Approval Workflow) & Isolasi ke Karantina**
1. Tingkat otorisasi persetujuan berdasarkan nilai kerugian finansial:
   - **Tier 1 (Nilai Klaim < Rp 2.000.000):** Cukup disetujui secara tunggal oleh **`Supervisor Gudang Cabang`**.
   - **Tier 2 (Nilai Klaim Rp 2.000.000 sampai Rp 10.000.000):** Membutuhkan persetujuan bertingkat dari **`Supervisor Gudang`** dan **`Branch Logistics Manager`**.
   - **Tier 3 (Nilai Klaim > Rp 10.000.000):** Membutuhkan persetujuan final dari **`National Supply Chain Director`** dan sistem secara otomatis mengirimkan tiket klaim darurat ke Departemen Asuransi Korporat.
2. Mekanisme pemindahan stok ke `BIN-QUARANTINE-01`:
   - Saat tombol `Setujui e-BAP & Eksekusi Karantina` ditekan oleh pejabat berwenang:
     * Sistem secara mutlak menolak barang rusak tersebut masuk ke rak penyimpanan reguler (*Zero Regular Putaway*).
     * Sistem menerbitkan instruksi tugas pemindahan (*Move Task*) yang mengarahkan operator forklift membawa pallet/karton rusak ke lokasi rak isolasi: **`BIN-QUARANTINE-01`**.
     * Status saldo stok pada bin karantina dicatat berstatus `QUARANTINE_HOLD` dan terkunci mutlak dari seluruh alokasi pesanan penjualan komersial (*Zero Commercial Allocation*).

**F. Tabel Riwayat Dokumen e-BAP & Cetak PDF Resmi (`Frame 12 - EBAPLower`)**
1. Tabel riwayat berkas e-BAP menampilkan:
   - Kolom: `Nomor e-BAP`, `Tanggal Terbit`, `No Dokumen ASN`, `No Polisi Truk`, `Kategori Cacat`, `Total Qty Rusak / Selisih`, `Estimasi Nilai Klaim (Rp)`, `Status Dokumen`, dan `Aksi`.
   - Status dokumen ditampilkan dalam badge semantik:
     * Kuning: `NEED_APPROVAL` (Menunggu persetujuan Supervisor/Manager).
     * Hijau: `APPROVED / IN_QUARANTINE` (Disetujui dan barang telah diisolasi).
     * Biru: `SETTLED` (Klaim ganti rugi telah diselesaikan pihak ekspedisi/supplier).
     * Abu-abu: `REJECTED` (Klaim ditolak setelah investigasi).
   - Kolom aksi menyediakan tombol `Lihat Rincian`, `Unduh PDF Resmi`, dan `Kirim Salinan Email`.
2. Generator berkas PDF resmi:
   - Menghasilkan berkas dokumen berformat A4 PDF standar hukum yang memuat kop surat resmi perusahaan, nomor e-BAP, tabel rincian selisih, lampiran foto bukti kerusakan beserta stempel airnya, tanda tangan 3 pihak, serta kode batang QR Code verifikasi integritas dokumen.

**G. Penyesuaian Saldo Penerimaan Bersih (Good Received Settlement)**
1. Sistem secara otomatis memotong kuantitas barang baik (*Good Received*) pada dokumen ASN terkait:
   - Rumus: $\text{Kuantitas Good Received} = \text{Kuantitas Manifes ASN} - \text{Kuantitas e-BAP (Kurang + Rusak Total)}$.
2. Data kuantitas bersih *Good Received* dikirimkan ke sistem ERP Finance/Accounting sebagai dasar pelunasan tagihan ekspedisi dan pembayaran faktur supplier pabrik.

---

## Catatan
- Batas waktu penerbitan dan penandatanganan dokumen e-BAP maksimal **1 x 24 jam** sejak armada truk merapat di dermaga gudang; melewati batas tersebut, hak klaim ganti rugi ekspedisi gugur secara hukum sesuai SLA kontrak logistik.
- Seluruh barang yang ditempatkan di `BIN-QUARANTINE-01` hanya dapat dikeluarkan melalui prosedur resmi Retur Pabrik (*Return to Vendor / RTV*) atau pemusnahan resmi dengan Berita Acara Pemusnahan (*Scrap BAP*) yang disaksikan oleh Tim Mutu QC.
