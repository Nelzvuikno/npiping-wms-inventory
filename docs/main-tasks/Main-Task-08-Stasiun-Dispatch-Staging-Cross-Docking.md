# Main Task 08: Konsol Lantai - Stasiun Dispatch, Staging Muat Armada, dan Jalur Pintas Fast-Track Cross-Docking

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 15 Lantai `Stasiun Dispatch: Handover Ekspedisi, Manifest Massal & Cross-Docking` [Node ID: `aB8f7`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 H-06 & H-08, Bagian 3.1 Epic 6, Bagian 3.3 Data Model `OutboundWave`, `DispatchManifest`, `CrossDockRecord`)  

---

## Expected Result
Koordinator Dispatch, Staf Pemuatan (Loader), serta Supir Ekspedisi 3PL dapat mengelola dermaga muat keberangkatan (*Outbound Dock Bays 01-06*), mengelompokkan koli paket di area lantai transit (*Staging Bay Lane*), memvalidasi pemindaian barcode setiap koli saat dinaikkan ke boks truk (*Truck Loading Scan*) guna mencegah risiko salah muat armada atau salah rute (*zero misload*), menerbitkan Manifes Serah Terima Pengiriman Massal digital (*Digital Shipping Manifest*) ber-barcode lengkap dengan tanda tangan digital supir dan checker, pelepasan tiket keluar gerbang (*Gate Pass*), serta mengeksekusi alur pintas *Fast-Track Cross-Docking* (pemindahan langsung pallet dari dermaga bongkar inbound ke dermaga muat outbound tanpa proses putaway dan penyimpanan rak untuk pesanan retail prioritas). Sistem ini mengeliminasi kesalahan salah muat armada hingga 0%, memangkas waktu tunggu armada ekspedisi (*truck turnaround time*) menjadi kurang dari 45 menit, dan meniadakan biaya penyimpanan rak untuk barang transit cepat.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Koordinator Dispatch`** untuk manajemen dermaga muat dan penerbitan manifes, atau **`Supervisor Gudang Cabang`** untuk otorisasi pembatalan muat dan persetujuan jalur cross-docking (**MT-01**).
- Paket pesanan telah selesai dikemas di Meja Packing QC (**MT-07**) dengan status `PACKED_READY_FOR_DISPATCH` dan memiliki label resi barcode terverifikasi.
- Untuk skenario Fast-Track Cross-Docking: Truk pengiriman dari pabrik (**MT-04**) telah tiba di dermaga inbound dengan membawa pesanan bertanda `CROSS_DOCK_PRIORITY`.
- Handheld Barcode Scanner Rugged aktif di area dermaga muat outbound dan terhubung secara nirkabel dengan konsol stasiun dispatch.

---

## User Journey
- `Koordinator Dispatch` membuka konsol dispatch (`Frame 15 Lantai - aB8f7`) pada terminal dermaga outbound.
- Koordinator meninjau jadwal penjemputan armada ekspedisi 3PL dan armada internal (Npiping Logistics Fleet).
- Saat truk ekspedisi merapat di gerbang, Koordinator menetapkan pintu dermaga muat: misal menempatkan Truk Wingbox FTL rute Surabaya-Malang di `Dock Outbound 03`, dan Truk CDD rute Surabaya-Jember di `Dock Outbound 04`.
- Sistem menginisiasi sesi pemuatan armada (*Loading Session*) untuk nomor polisi kendaraan dan nama supir bersangkutan.
- `Staf Loader` mengambil kardus koli dari area Staging Bay rute terkait dan memindahkannya ke dalam bak truk.
- Loader memindai barcode resi pengiriman pada setiap kardus menggunakan handheld scanner sebelum dimasukkan ke dalam boks truk.
- Sistem memvalidasi kesesuaian nomor koli terhadap manifes armada tersebut dalam waktu `<= 300 ms`; jika salah rute atau salah truk, scanner membunyikan alarm keras merah dan memblokir pencatatan.
- Untuk pesanan ritel prioritas tinggi bertanda cross-docking, sistem mengirimkan tugas pemindahan langsung pallet dari `Dock Inbound 02` ke `Dock Outbound 03` tanpa melalui penyimpanan rak (**MT-04** putaway dilewati).
- Setelah seluruh koli yang dialokasikan ke armada selesai dimuat (misal 200/200 koli), Koordinator Dispatch menekan tombol `Tutup Sesi Pemuatan & Buat Manifes`.
- Koordinator Dispatch dan Supir Ekspedisi menandatangani lembar serah terima pada kanvas sentuh digital.
- Sistem menerbitkan berkas resmi **Manifes Pengiriman Ekspedisi** ber-QR Code legal, mencetak tiket digital *Gate Pass* untuk satpam gerbang keluar, dan memperbarui status seluruh DO menjadi `DISPATCHED_IN_TRANSIT`.

---

## Acceptance Criteria:

**A. Konsol Dermaga Dispatch & Staging Outbound (`Frame 15 Lantai - aB8f7`)**
1. Header konsol dispatch menampilkan kartu metrik operasional harian:
   - `Total Koli Siap Muat`: jumlah akumulasi koli yang telah berada di area Staging Bay menunggu penjemputan.
   - `Total Koli Dimuat Hari Ini`: jumlah koli yang telah berhasil masuk ke bak armada (contoh: `1.480 Koli`).
   - `Tingkat Akurasi Pemuatan (Loading Accuracy)`: persentase pemindaian valid tanpa salah muat (target: `>= 99.8%`, baseline: `98.2%`).
   - `Armada Aktif di Dermaga`: jumlah truk yang saat ini sedang melakukan pemuatan di dermaga outbound.
2. Filter daftar koli staging:
   - Filter dropdown `Vendor Ekspedisi`: memfilter berdasarkan mitra logistik pengangkut (Npiping Fleet, J&T Cargo, dll.).
   - Filter dropdown `Kota / Rute Tujuan`: menyaring berdasarkan rute distribusi armada.

**B. Penugasan Pintu Dermaga Muat (Dock Bay Assignment 01 s/d 06)**
1. Antarmuka penugasan dermaga menampilkan status visual setiap pintu muat:
   - Badge Hijau: `KOSONG (Tersedia)` - siap menerima armada penjemput baru.
   - Badge Kuning: `MEMUAT (Loading In Progress)` - proses pemuatan koli sedang berjalan.
   - Badge Biru: `SELESAI (Menunggu Berangkat)` - pemuatan tuntas, menunggu penandatanganan manifes.
2. Form inisiasi sesi muat armada (*Start Loading Session*):
   - Input `Pilih Pintu Dermaga *`: dropdown Dock Outbound 01 sampai 06.
   - Input `Nomor Polisi Truk *`: input teks plat nomor kendaraan pengangkut.
   - Dropdown `Vendor Ekspedisi 3PL *`: nama perusahaan ekspedisi resmi.
   - Input `Nama Supir *` dan `Nomor Telepon Supir *`.
   - Tombol primer `Buka Sesi Pemuatan`: mengaktifkan sesi pemindaian boks truk pada dermaga bersangkutan.

**C. Pemindaian Validasi Pemuatan Truk Anti-Salah Muat (Truck Loading Scan)**
1. Aturan pemindaian barcode koli:
   - Setiap kardus boks atau palet yang dinaikkan ke bak truk wajib dipindai barcode resinya (GS1-128 / Code 128) menggunakan handheld scanner.
   - Sistem mencocokkan nomor resi koli terhadap daftar pesanan yang dialokasikan pada sesi pemuatan nomor polisi truk aktif.
2. Penolakan keras salah muat (*Anti-Misload Prevention*):
   - Jika operator memindai paket yang bukan milik rute atau armada bersangkutan:
     * Terminal scanner mengeluarkan bunyi alarm nada rendah berkekuatan tinggi (*Error Siren*).
     * Terminal scanner menghasilkan getaran haptik berulang.
     * Layar scanner menampilkan kotak merah berkedip dengan teks peringatan: *"SALAH ARMADA! Paket ini untuk rute Jember (Truk B-9122-XYZ). Dilarang memasukkan ke truk ini!"*
     * Sistem menolak mencatat koli tersebut ke dalam manifes truk aktif.
3. Waktu respons validasi pemindaian dari scanner ke backend wajib **<= 300 ms** per scan.

**D. Jalur Cepat Fast-Track Cross-Docking (Dock-to-Dock Transfer)**
1. Pemicu alur pintas cross-docking:
   - Sistem secara otomatis mencocokkan pesanan ritel keluar bertanda `CROSS_DOCK_PRIORITY` dengan jadwal kedatangan truk inbound pabrik (**MT-04**) pada tanggal yang sama.
   - Kriteria kelayakan: kesamaan SKU, nomor batch, dan kuantitas pallet utuh tanpa perlu repacking eceran.
2. Pemanduan tugas pemindahan dock-to-dock:
   - Sistem menerbitkan instruksi tugas pergerakan langsung ke operator forklift:
     * Titik Asal: `Dock Inbound 02` (langsung dari bak truk pabrik).
     * Titik Tujuan: `Dock Outbound 03` (langsung ke bak truk toko retail).
     * Lokasi Transit: `ZONE-CROSSDOCK` (koridor lantai transit tanpa rak).
3. Pencatatan transaksi stok cross-docking:
   - Kuantitas pallet tidak dialokasikan ke slot bin rak penyimpanan reguler (**MT-04** putaway ke rak dilewati).
   - Saldo stok dicatat sebagai `Cross-Dock Transit` di database.
   - Saat barcode SSCC dipindai di pintu dermaga outbound, status stok langsung berubah menjadi `DISPATCHED`.

**E. Monitoring Keterisian Kubikasi Boks Truk (FTL Volume Meter)**
1. Indikator visual bar meter keterisian bak kendaraan:
   - Menampilkan persentase keterisian volume kubikasi boks truk berdasarkan data master produk (**MT-02**):
     * Merah / Kurang Muat (< 70%): kapasitas muat belum optimal.
     * Hijau / Optimal (70% - 95%): kapasitas muat efisien dan aman untuk perjalanan darat.
     * Kuning / Kapasitas Penuh (> 95%): bak kendaraan telah terisi padat.

**F. Penerbitan Manifes Serah Terima Ekspedisi Digital (Shipping Manifest)**
1. Penutupan sesi pemuatan truk:
   - Tombol `Tutup Pemuatan & Terbitkan Manifes` menjadi aktif saat seluruh koli yang dialokasikan ke armada bersangkutan telah selesai dipindai 100%.
   - Jika masih ada koli yang tertinggal di staging (*Left-Behind Parcel*), sistem menampilkan dialog konfirmasi pilihan: melanjutkan pencarian sisa koli fisik, atau menghapus koli tersebut dari manifes truk hari ini untuk jadwal pengiriman berikutnya.
2. Kanvas tanda tangan digital dua pihak:
   - Menyediakan 2 kotak kanvas tanda tangan sentuh: `Tanda Tangan Koordinator Dispatch WMS *` dan `Tanda Tangan Supir Ekspedisi Pengangkut *`.
   - Field identitas supir: Nama Terang, Nomor SIM/KTP, dan Nomor Telepon.
3. Dokumen resmi manifes pengiriman (A4 PDF Legal):
   - Menerbitkan nomor manifes unik: `MNF-[KODE_GUDANG]-[YYYYMMDD]-[4 DIGIT URUT]`.
   - Dokumen memuat: Kop Surat Resmi, Nomor Polisi Truk, Nama Ekspedisi 3PL, Tabel Rincian DO, Total Koli, Total Berat (kg), Tanda Tangan 2 Pihak, serta Barcode QR Code Verifikasi Legalitas.
   - Dicetak 2 rangkap (Lembar 1 untuk supir ekspedisi, Lembar 2 untuk arsip gudang).

**G. Pelepasan Tiket Izin Keluar Gerbang (Gate Pass Release)**
1. Tiket digital Gate Pass:
   - Setelah berkas manifes ditandatangani, sistem secara otomatis menerbitkan tiket digital *Gate Pass* yang terhubung ke modul pos satpam gerbang utama (*Main Gate Security*).
   - Petugas satpam gerbang memindai kode batang pada tiket *Gate Pass* supir; sistem memvalidasi bahwa seluruh koli di dalam bak truk telah tercantum dalam manifes resmi yang sah sebelum membuka palang pintu keluar.
2. Pembaruan status transaksional persediaan:
   - Status seluruh Delivery Order (DO) di dalam manifes otomatis berubah menjadi `DISPATCHED_IN_TRANSIT`.
   - Saldo stok barang di database secara resmi dikurangi dari buku besar gudang persediaan (*Stock Relieved*).
   - Waktu keberangkatan truk dicatat (*Actual Departure Timestamp*) dan timer durasi tunggu armada dihentikan.

---

## Catatan
- Fitur pembatalan darurat muatan (*Emergency Unload*): Jika truk mengalami kerusakan mesin mendadak di dermaga setelah manifes terbit, Supervisor Gudang dapat mengaktifkan fitur pembatalan manifes untuk mengembalikan status paket ke `PACKED_READY_FOR_DISPATCH` dengan pencatatan alasan wajib ke audit log.
- Penyusunan pallet pada armada truk Wingbox FTL 24 pallet wajib menggunakan pola 2 baris sejajar (2 x 12 pallet) dengan pengikatan sabuk kargo (*cargo lashing strap*) untuk mencegah pergeseran pallet selama perjalanan antarkota/antarpulau.
