# Main Task 06: Konsol Lantai & Handheld Scanner - Stasiun Outbound Wave Picking dan Optimasi Rute Lorong (S-Shape Routing)

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 02 Lantai `Stasiun Outbound: Pick & Pack` [Node ID: `v1VlzV`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 H-02, Bagian 3.1 Epic 5, Bagian 3.3 Data Model `OutboundWave`, `PickTask`, `StockBalance`)  

---

## Expected Result
Petugas Pemungut Barang (Picker) dan Supervisor Gudang Outbound dapat mengonsolidasikan pesanan pengiriman (Delivery Order / DO) ke dalam kelompok petik (*Picking Wave*), menghasilkan daftar petik digital pada terminal pemindai genggam (*handheld terminal*) dengan urutan lorong rak teroptimasi pola huruf S (*S-Shape Routing*), mengeksekusi validasi pemindaian ganda (Scan Barcode Lokasi Rak -> Scan Barcode SKU), menangani ketidaksesuaian stok fisik di rak (*Short-Pick Handling*), serta mengantarkan kumpulan barang petik ke Meja Stasiun Packing QC secara tepat waktu. Algoritma rute petik S-Shape ini memangkas jarak tempuh jalan kaki operator di lorong gudang hingga 40% dan menekan siklus waktu pemenuhan pesanan (*order picking cycle time*) dari baseline 42 menit menjadi di bawah 18 menit per DO.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Supervisor Gudang Cabang`** untuk pembuatan kelompok wave, atau **`Picker / Packer Outbound`** untuk eksekusi pemindaian tugas pemungutan barang di lorong rak (**MT-01**).
- Modul Master Produk Multi-UoM (**MT-02**) telah mendefinisikan barcode EAN-13 / ITF-14 dan data berat kemasan.
- Modul Master Layout Bin Rak (**MT-03**) telah memetakan koordinat nomor kolom 01 sampai 24 dalam lorong rak untuk algoritma S-Shape.
- Modul Kontrol Mutu FEFO (**MT-10**) telah mengalokasikan batch terlama yang berstatus `RELEASED` dan memenuhi syarat masa simpan RSL saluran pembeli.
- Terdapat dokumen Delivery Order (DO) berstatus `READY_TO_PICK` yang telah dialokasikan oleh sistem.

---

## User Journey
- `Supervisor Gudang` membuka konsol outbound (`Frame 02 Lantai - v1VlzV`) pada PC meja kerja dermaga.
- Supervisor meninjau daftar DO yang siap dikirim, menyaring pesanan berdasarkan rute ekspedisi atau jadwal cut-off kurir, memilih kumpulan DO, lalu menekan tombol `Buat Picking Wave Baru`.
- Sistem membuat batch wave berformat `WAV-[GUDANG]-[YYYYMMDD]-[XXXX]`, mengunci alokasi persediaan di rak, menjalankan algoritma pengurutan rute *S-Shape Routing*, dan menugaskan wave tersebut kepada operator picker yang aktif.
- `Operator Picker` membuka aplikasi WMS pada handheld scanner, memilih tugas wave yang ditugaskan kepadanya dari daftar tugas baru, menyiapkan troli petik (*Picking Cart*), lalu menekan tombol `Mulai Picking`.
- Sistem menyalakan timer durasi petik dan menampilkan instruksi titik lokasi rak pertama sesuai urutan rute terpendek (contoh: *Item 1/24: Bin A-02-01-A*).
- Picker berjalan ke lokasi rak `A-02-01-A` dan memindai barcode stiker fisik pada balok rak; sistem memvalidasi kesesuaian lokasi dalam waktu `<= 300 ms`.
- Setelah lokasi cocok, layar scanner membuka rincian barang: Nama SKU, Nomor Batch, Tanggal Expired, dan Jumlah Karton yang wajib diambil.
- Picker memindai barcode salah satu karton fisik produk (EAN-13 atau ITF-14), memindahkan barang ke atas troli, lalu menekan tombol `Konfirmasi Ambil & Lanjut`.
- Sistem memandu pergerakan picker menyusuri lorong ganjil secara maju dan lorong genap secara mundur (pola S-Shape) hingga seluruh titik rak selesai disinggahi.
- Jika ada stok fisik yang kurang dari permintaan sistem di rak, picker menekan tombol `Lapor Stok Kurang (Short-Pick)` untuk mencatat pengambilan parsial dan memicu notifikasi ke Supervisor.
- Setelah seluruh item selesai dipetik, picker mendorong troli ke area Meja Packing QC (**MT-07**) dan memindai barcode meja tujuan (`STATION-QC-01`) untuk menyelesaikan tugas wave.

---

## Acceptance Criteria:

**A. Konsol Manajemen Outbound Wave (`Frame 02 - v1VlzV`)**
1. Bagian atas konsol menampilkan 4 tab antrean pesanan keluar:
   - Tab `Menunggu Wave (Pending DO)`: daftar DO berstatus `READY_TO_PICK` yang siap dikelompokkan ke dalam wave.
   - Tab `Dalam Proses Petik (Picking Active)`: daftar wave yang sedang dikerjakan picker di lorong rak beserta persentase progres dan durasi berjalan.
   - Tab `Menunggu Packing QC`: daftar wave yang telah selesai dipetik dan sedang mengantre di meja packing.
   - Tab `Selesai Hari Ini`: histori wave yang telah selesai dikemas dan siap di-staging dispatch.
2. Filter daftar pesanan keluar:
   - Filter dropdown `Kurir Ekspedisi`: memfilter berdasarkan mitra logistik (contoh: Npiping Fleet, J&T Cargo).
   - Filter dropdown `Saluran Penjualan`: memisahkan pesanan Modern Trade (karton utuh) dan General Trade.
   - Kolom pencarian instan: mencari berdasarkan nomor DO, nama outlet toko, atau kota tujuan.

**B. Modal Pembuatan Wave Baru (Create Wave Modal)**
1. Form modal pembuatan wave memuat parameter pengelompokan:
   - Pilihan checklist DO dari daftar antrean *Pending DO*.
   - Input `Batas Maksimal Karton`: default terisi `40 Karton` per troli.
   - Input `Batas Maksimal Beban (kg)`: default terisi `500 kg` per wave.
   - Dropdown `Tugaskan ke Picker *`: menampilkan daftar operator picker yang sedang online di gudang bersangkutan.
2. Penerbitan nomor registrasi wave otomatis:
   - Sistem menerbitkan kode unik berformat: `WAV-[KODE_GUDANG]-[YYYYMMDD]-[4 DIGIT URUT]` (contoh: `WAV-SBY-20261110-0012`).
   - Tombol primer `Rilis Picking Wave`: mengunci alokasi stok di database dan mengirimkan tugas ke perangkat scanner picker terkait.

**C. Algoritma Pengurutan Rute Lorong S-Shape (S-Shape Routing)**
1. Logika pengurutan rute petik terpendek:
   - **Urutan Lorong Rak:** mengurutkan lorong dari terdepan ke terbelakang (Lorong A -> B -> C -> D).
   - **Lorong Ganjil (A, C, E):** urutan petik bergerak maju dari tiang kolom nomor terkecil menuju nomor terbesar (`Kolom 01 -> Kolom 24`).
   - **Lorong Genap (B, D, F):** urutan petik bergerak mundur dari tiang kolom nomor terbesar menuju nomor terkecil (`Kolom 24 -> Kolom 01`).
   - **Lewati Lorong Kosong (*Aisle Skipping*):** jika suatu lorong tidak memiliki item pesanan dalam wave tersebut, algoritma mengarahkan rute melintasi gang utama tanpa memasuki lorong kosong.
2. Estimasi target waktu petik:
   - Header tugas menampilkan estimasi jarak tempuh total (meter) dan estimasi target durasi waktu petik standar (menit).

**D. Antarmuka Pemindaian Handheld Scanner Picker (Pick Card UI)**
1. Tampilan kartu instruksi pemungutan langkah per langkah:
   - Header: nomor wave aktif, nomor urut langkah aktif (contoh: *Item 05 dari 20*), dan bar progres visual persentase karton terambil.
   - **Kartu Koordinat Lokasi Target:** ditampilkan dalam ukuran font 28 pt tebal berwarna magenta (contoh: **`A-06-01-B`**), dilengkapi label penunjuk teks: *"Lorong A, Kolom 06, Rak Lantai Dasar, Sisi Kanan"*.
   - Informasi Produk: Kode SKU, Nama Lengkap Produk, Nomor Batch Wajib, Tanggal Kedaluwarsa, dan Foto Miniatur Kemasan Karton.
   - Target Kuantitas: angka besar tebal yang menunjukkan jumlah karton yang wajib diambil (contoh: **`8 KARTON`** / setara 192 Pcs).
2. Tata letak layar ramah sarung tangan gudang:
   - Seluruh tombol aksi utama berukuran minimal 56 x 56 px dengan kontras warna tinggi.

**E. Validasi Pemindaian Dua Arah (Two-Step Scan Verification)**
1. **Tahap 1 - Validasi Barcode Rak Bin Fisik:**
   - Operator wajib memindai barcode stiker balok rak sebelum menyentuh produk.
   - Jika barcode cocok: terminal scanner membunyikan nada tinggi (*Success Chime*), layar menampilkan centang hijau, dan form membuka tahap pemindaian produk.
   - Jika barcode salah: terminal membunyikan alarm nada rendah (*Error Beep*), layar menampilkan kotak merah, dan sistem menolak melanjutkan ke tahap berikutnya.
2. **Tahap 2 - Validasi Barcode Produk & Penegakan FEFO:**
   - Operator memindai salah satu barcode karton fisik produk (EAN-13 atau ITF-14).
   - Sistem memvalidasi kesesuaian SKU dan Nomor Batch terhadap alokasi FEFO:
     * Jika produk dan batch cocok: kuantitas karton terverifikasi masuk ke troli petik.
     * Jika operator memindai batch lain yang masa simpannya lebih baru daripada batch teralokasi, sistem menolak keras dengan pesan error: *"Pelanggaran FEFO: Dilarang mengambil batch ini. Batch teralokasi wajib diambil terlebih dahulu!"*
3. Kecepatan respon validasi scan barcode wajib **<= 300 ms** per scan.

**F. Protokol Penanganan Selisih Fisik di Rak (Short-Pick Protocol)**
1. Pemicu tombol lapor selisih:
   - Jika kuantitas fisik karton di rak kurang dari instruksi sistem, operator menekan tombol `Lapor Stok Kurang / Rusak di Rak`.
   - Sistem membuka dialog pelaporan:
     * Kolom input `Kuantitas Fisik yang Berhasil Diambil *` (misal diminta 10, fisik hanya ada 7).
     * Dropdown `Alasan Selisih *`: pilihan *"Fisik Kurang / Hilang dari Rak"*, *"Karton di Rak Rusak / Basah"*, *"Kemasan Terbuka / Pecah"*.
2. Tindakan sistem otomatis:
   - Sistem mengonfirmasi pengambilan parsial untuk kuantitas yang tersedia dan mencatat deviasi kekurangan ke Supervisor.
   - Sistem secara instan memeriksa apakah ada bin rak lain yang memiliki SKU dan Batch yang sama untuk menambahkan langkah petik cadangan.
   - Bin asal yang mengalami selisih secara otomatis ditandai `DISCREPANCY_FLAG` dan dijadwalkan untuk audit sesi Stock Opname khusus (**MT-13**).

**G. Serah Terima Troli Muatan ke Meja Stasiun Packing QC (`STATION-QC`)**
1. Penyelesaian seluruh titik petik:
   - Saat seluruh item pada langkah terakhir berhasil dipindai, layar scanner menampilkan ringkasan: status *Picking Wave Selesai (100% Item Terambil)*, total koli terambil, dan total durasi waktu tempuh.
   - Layar menampilkan instruksi teks penyerahan: *"Bawa troli muatan ke Meja Stasiun Packing QC 01"*.
2. Pemindaian barcode meja packing:
   - Operator picker mendorong troli ke stasiun packing dan memindai barcode stiker meja QC tujuan (contoh: barcode `STATION-QC-01`).
   - Sistem mencatat timestamp penyerahan, mematikan timer picking, mengubah status wave menjadi `READY_FOR_QC_PACKING`, dan menghitung throughput kecepatan pemungutan operator (karton/jam) untuk dikirimkan ke Dashboard SLA Lantai (**MT-09**).

---

## Catatan
- Jika terjadi eksekusi darurat *Batch Freeze Kill-Switch* (**MT-10**) pada salah satu nomor batch yang sedang diambil di lorong, sistem secara instan menampilkan layar peringatan merah berkedip di scanner picker: *"PERINGATAN DARURAT: Batch [Nomor Batch] telah dibekukan. Segera batalkan pemungutan dan kembalikan barang ke rak asal!"*
- Pemindaian barcode stiker meja QC menjadi batas serah terima tanggung jawab resmi antara operator pemungut barang (Picker) dan operator pemeriksa pengemasan (Packer QC).
