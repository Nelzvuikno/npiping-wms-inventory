# Main Task 12: Web PPIC - Mutasi Antar-Gudang (STO Antarpulau) dan Pelacakan Armada In-Transit Maritim

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 13 PPIC `Mutasi Antar Gudang (STO)` [Node ID: `806074`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 F-06, Bagian 3.1 Epic 3, Bagian 3.3 Data Model `StockTransferOrder`, `StockBalance`)  

---

## Expected Result
Tim PPIC Distribusi Nasional, Koordinator Logistik Antarpulau, serta Supervisor Gudang Pengirim dan Penerima dapat mengelola alur pemindahan stok antar-gudang (Stock Transfer Order / STO) guna menyeimbangkan stok antar-cabang provinsi secara efisien. Sistem memfasilitasi pembuatan dokumen STO, pemilihan moda logistik antarpulau (armada darat FTL Wingbox maupun kapal Tol Laut kontainer Pelni/Meratus), pelacakan status muatan dalam perjalanan (*In-Transit Shipment Tracking*), pemantauan deviasi keterlambatan estimasi kedatangan (ETA deviation > 24 jam), penguncian otomatis mutasi saldo persediaan bertingkat (`Available` -> `Allocated for STO` -> `In-Transit` -> `Available at Destination`), serta rekonsiliasi penerimaan di cabang tujuan. Modul ini menjamin keutuhan buku besar persediaan nasional selama pengiriman maritim yang memakan waktu hingga 21 hari kalender.

---

## Prasyarat
- Pengguna telah berhasil login ke Web Portal PPIC menggunakan akun dengan peran **`PPIC Logistics Planner`**, **`National Supply Chain Manager`**, atau **`SuperAdmin`** (**MT-01**).
- Master data 38 gudang distribusi provinsi telah terdaftar dan aktif (**MT-03**).
- Gudang asal (donor) memiliki saldo persediaan fisik berstatus `Available for Sale` dengan nomor batch valid dan masa simpan yang memenuhi syarat (**MT-02** & **MT-10**).
- Modul Stasiun Inbound (**MT-04**) dan e-BAP (**MT-05**) telah aktif di gudang penerima untuk penerimaan barang transfer.

---

## User Journey
- `PPIC Planner` membuka menu `Operasional PPIC` pada sidebar kiri Aplikasi Web lalu memilih `Mutasi Antar Gudang (STO)` (`Frame 13 - 806074`).
- Pengguna melihat 4 kartu KPI pemantauan STO aktif (Total STO Aktif, Muatan Kontainer Laut, Muatan Truk Darat, STO Terlambat / Deviasi ETA).
- Pengguna menekan tombol `+ Buat Permintaan STO Baru` untuk membuka formulir transfer antar-gudang.
- Pengguna memilih Gudang Asal (donor) dan Gudang Tujuan (penerima), menentukan Moda Transportasi (misal: Kontainer Laut 40ft Pelni), menginput Nomor Kontainer, Nama Ekspedisi Pelayaran, Tanggal Keberangkatan, dan Estimasi Tiba (ETA).
- Pengguna menambahkan daftar produk yang akan ditransfer (Kode SKU, Nomor Batch, Jumlah Pallet & Karton), lalu menekan tombol `Ajukan STO`.
- `National Supply Chain Manager` meninjau dan menyetujui dokumen STO yang bernilai logistik tinggi; status dokumen berubah menjadi `APPROVED`.
- Gudang pengirim menerima instruksi pemungutan barang outbound STO, memuat barang ke boks truk/kontainer, dan mengonfirmasi keberangkatan; status STO berubah menjadi `IN_TRANSIT` dan saldo stok di gudang pengirim berpindah status menjadi stok dalam perjalanan.
- Tim PPIC memantau pergerakan kapal kontainer pada tab `Sedang Dalam Perjalanan` dengan indikator hitung mundur ETA.
- Saat kapal tiba di pelabuhan tujuan dan kontainer ditarik ke dermaga gudang penerima, petugas gudang penerima melakukan proses pembongkaran (**MT-04**) dan konfirmasi penerimaan fisik.
- Dokumen STO ditutup dengan status `COMPLETED` dan saldo persediaan resmi berpindah ke buku besar gudang penerima.

---

## Acceptance Criteria:

**A. Halaman Submenu Mutasi Antar Gudang (`Frame 13 - 806074`)**
1. Bagian atas halaman menampilkan 4 kartu rangkuman KPI pemantauan mutasi:
   - **Kartu 1 - Total STO Aktif Berjalan:** akumulasi seluruh dokumen transfer stok yang sedang dalam proses persetujuan, persiapan, atau perjalanan (contoh: `14 STO Aktif`).
   - **Kartu 2 - Muatan In-Transit Maritim (Tol Laut):** jumlah kontainer laut yang sedang berlayar menggunakan kapal Pelni / Meratus (contoh: `8 Kontainer`).
   - **Kartu 3 - Muatan In-Transit Darat (FTL):** jumlah armada truk darat yang sedang melintas jalur antarkota/penyeberangan (contoh: `6 Truk FTL`).
   - **Kartu 4 - STO Terlambat (Deviasi ETA > 24 Jam):** jumlah pengiriman yang mengalami keterlambatan melebihi 24 jam dari jadwal ETA (contoh: `2 Pengiriman Terlambat`). Badge warna kuning oranye.
2. Tab navigasi antrean dokumen STO:
   - Tab `Permintaan Transfer (Draft / Pending)`: daftar STO baru yang menunggu persetujuan SCM Manager.
   - Tab `Sedang Dalam Perjalanan (In-Transit)`: daftar STO yang sedang berjalan di jalur laut atau darat.
   - Tab `Tiba di Gudang Tujuan (Arrived & Receiving)`: armada yang telah merapat di gudang penerima dan sedang dibongkar.
   - Tab `Selesai & Rekonsiliasi (Completed)`: histori STO yang telah selesai dibongkar tanpa selisih.
3. Tombol aksi primer `+ Buat Permintaan STO Baru` di sudut kanan atas tabel.

**B. Formulir Pembuatan Dokumen Stock Transfer Order (STO Form)**
1. Bagian header dokumen transfer:
   - `Nomor Dokumen STO`: terisi otomatis nomor unik berformat `STO-[YYYYMMDD]-[4 DIGIT URUT]` (contoh: `STO-20261110-0005`).
   - Dropdown `Gudang Asal (Pengirim / Donor) *`: pilihan dari 38 hub provinsi yang memiliki saldo stok mencukupi.
   - Dropdown `Gudang Tujuan (Penerima) *`: pilihan dari 38 hub provinsi yang mengalami kekurangan stok (tidak boleh sama dengan gudang asal).
   - Dropdown `Jenis Moda Transportasi *`:
     * *"Tol Laut Kontainer Pelni / Meratus (20ft = Kapasitas 10 Pallet)"*
     * *"Tol Laut Kontainer Pelni / Meratus (40ft = Kapasitas 21 Pallet)"*
     * *"Truk Wingbox FTL Darat (Kapasitas 24 Pallet / 45 m3)"*
     * *"Truk Tronton FTL Darat (Kapasitas 18 Pallet / 35 m3)"*
     * *"LTL Reguler (Muatan Parsial Eceran)"*
   - Field `Nomor Kontainer / Plat Nomor Truk *`: input teks alfanumerik identitas armada pengangkut (contoh: `MRKU-492019-1` atau `B-9021-UX`).
   - Field `Nama Perusahaan Ekspedisi *`: nama vendor pelayaran / ekspedisi 3PL.
   - Field `Jadwal Berangkat *` dan `Estimasi Tanggal Tiba (ETA) *`: pemilih tanggal dan waktu (format `YYYY-MM-DD HH:mm`).
2. Tabel rincian barang muatan transfer (Line Items):
   - Kolom pencarian `Pilih SKU *`: memilih produk yang tersedia di gudang asal.
   - Dropdown `Nomor Batch Wajib *`: memilih batch yang berstatus `RELEASED` dengan sisa masa simpan yang valid.
   - Field `Jumlah Pallet *` dan `Jumlah Karton *`: input kuantitas transfer.
   - Indikator peringatan kapasitas: sistem secara otomatis menjumlahkan total pallet dan membandingkannya dengan batas daya muat armada terpilih (misal: jika total muatan melebihi 21 pallet pada kontainer 40ft, tombol simpan dinonaktifkan dengan peringatan kapasitas).

**C. Alur Persetujuan Bertingkat (Approval Workflow STO)**
1. Ambang batas persetujuan finansial dokumen STO:
   - **Tier 1 (Biaya Estimasi Logistik < Rp 5.000.000):** disetujui secara otomatis atau cukup oleh **`PPIC Lead Planner`**.
   - **Tier 2 (Biaya Estimasi Logistik >= Rp 5.000.000 atau Nilai Barang > Rp 200 Juta):** mewajibkan otorisasi digital dari **`National Supply Chain Manager`**.
2. Tombol `Setujui Dokumen STO`:
   - Mengubah status dokumen dari `PENDING_APPROVAL` menjadi `APPROVED`.
   - Menerbitkan perintah pemungutan barang transfer (*Outbound STO Pick Task*) ke konsol dermaga gudang pengirim.

**D. Siklus Perubahan Status Saldo Stok Buku Besar (Multi-Echelon State)**
1. Sistem memberlakukan alur mutasi status saldo persediaan secara transaksional:
   - **Tahap 1 (Saat STO Disetujui):** Saldo stok di gudang pengirim berpindah status dari `Available for Sale` menjadi `Allocated for STO`. Stok ini terkunci dan tidak dapat dijual ke pesanan lokal.
   - **Tahap 2 (Saat Barang Selesai Dimuat ke Truk/Kontainer):** Status saldo stok di gudang pengirim dikeluarkan dari gudang fisik dan dicatat berstatus `In-Transit`.
   - **Tahap 3 (Selama Perjalanan Antarpulau):** Stok `In-Transit` tetap tercatat dalam buku besar inventaris konsolidasi nasional perusahaan (*National Balance Sheet*), namun tidak dialokasikan ke gudang fisik manapun.
   - **Tahap 4 (Saat Tiba & Putaway di Gudang Penerima):** Saldo stok resmi masuk ke gudang penerima dengan status `Available for Sale` pada bin rak yang ditentukan.

**E. Pelacakan Status Muatan In-Transit & Deteksi Deviasi ETA**
1. Tampilan kartu pelacakan perjalanan pada Tab `In-Transit`:
   - Menampilkan kartu identitas pengiriman: Nomor STO, Rute Pengiriman (contoh: *"DC Cikarang ke DC Jayapura"*), Nomor Kontainer, Nama Kapal Pelni, Tanggal Berangkat, dan Tanggal Target ETA.
   - Countdown Timer Sisa Waktu Perjalanan (contoh: *Sisa 4 Hari 12 Jam Menuju ETA*).
2. Deteksi otomatis deviasi keterlambatan (ETA Delay Alert):
   - Sistem membandingkan waktu saat ini terhadap tanggal target ETA:
     * Jika waktu saat ini telah melewati batas ETA lebih dari 24 jam dan armada belum tercatat check-in di gudang tujuan:
       - Baris STO diberikan highlight kuning oranye dengan penanda teks: *"TERLAMBAT: Deviasi [X] Jam dari Target ETA"*.
       - Memicu notifikasi email ke Tim Logistik PPIC untuk melakukan konfirmasi posisi kapal ke agen pelayaran.

**F. Konfirmasi Penerimaan di Gudang Tujuan & Penutupan STO**
1. Proses check-in dan pembongkaran di gudang penerima:
   - Saat kontainer tiba di dermaga gudang penerima, petugas Checker memilih nomor STO dari stasiun inbound (**MT-04**).
   - Petugas memindai barcode pallet tag SSCC dan karton produk untuk memvalidasi kesesuaian fisik.
2. Penanganan kondisi selisih barang transfer:
   - Jika jumlah fisik barang yang diterima sesuai 100% dengan dokumen STO:
     * Petugas menekan tombol `Konfirmasi Penerimaan STO Selesai`.
     * Dokumen STO ditutup dengan status `COMPLETED`.
   - Jika terdapat barang yang rusak selama pelayaran atau kuantitas kurang:
     * Petugas menekan tombol `Terbitkan e-BAP Selisih STO` (**MT-05**).
     * Barang rusak dialihkan ke `BIN-QUARANTINE-01` dan nilai selisih dicatat sebagai klaim asuransi kargo maritim.

---

## Catatan
- Seluruh dokumen STO yang melibatkan pengiriman jalur laut antarpulau wajib mencantumkan nomor segel kontainer pelayaran (*Shipping Container Seal Number*) pada manifes keberangkatan.
- Jika terjadi perubahan rute darurat (misal pelabuhan tujuan ditutup karena cuaca buruk), SCM Manager dapat menggunakan fitur `Re-route STO` untuk mengalihkan tujuan kontainer ke gudang pelabuhan alternatif terdekat dengan pencatatan alasan wajib ke audit log.
