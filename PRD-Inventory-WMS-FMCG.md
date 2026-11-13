# Product Requirements Document
## Sistem Manajemen Inventaris & Pergudangan FMCG Nasional (Npiping WMS)
### Solusi Terpadu Multi-Echelon: PPIC Distribusi Nasional (38 Gudang Provinsi) & Operasional Lantai Gudang
**Referensi:** Standar Operasional Distribusi FMCG Nasional & Praktik Manajemen Rantai Pasok (Chopra & Meindl, 2016; Bowersox et al., 2013)  
**Studi Kasus:** PT. Multi Pangan Nusantara - Jaringan Distribusi Nasional 38 Hub Provinsi  
**Disusun oleh:** Npiping Supply Chain & WMS Engineering Team  
**Tanggal:** 6 November 2026 | **Versi:** 1.0  

---

## Pendahuluan

Dokumen ini mendefinisikan kebutuhan produk untuk membangun **Sistem Manajemen Inventaris & Pergudangan FMCG Nasional (Npiping WMS)** yang mengintegrasikan dua lapisan operasional kritis:
1. **PPIC Distribusi Nasional (Tingkat Makro):** Perencanaan alokasi stok, pemantauan kesehatan persediaan (Days of Inventory / DOI), transfer antar-gudang (STO) antarpulau, serta penegakan kontrol mutu First-Expired, First-Out (FEFO) lintas 38 hub provinsi di Indonesia.
2. **Operasional Lantai Gudang (Tingkat Mikro):** Eksekusi cepat penerimaan barang (inbound receiving), pencatatan selisih dan kerusakan digital (e-BAP), penataan lokasi (putaway), pengambilan barang berbasis rute (wave picking & bin routing), verifikasi pengepakan (packing QC), staging dispatch, serta jalur pintas cross-docking.

Sebelum sistem ini dirancang, operasional pergudangan mengandalkan rekapitulasi spreadsheet manual terdesentralisasi, komunikasi pesan instan untuk transfer stok, dan pencatatan kertas di area dermaga bongkar-muat. Akibatnya terjadi disparitas stok yang tajam antara Jawa dan Luar Jawa, kebocoran barang kedaluwarsa di saluran retail modern, serta keterlambatan penerimaan barang di dermaga inbound.

Sistem Npiping WMS hadir untuk **mendigitalisasi seluruh rantai pasok fisik dan aliran data inventaris**, menghilangkan stok siluman (phantom inventory), memangkas waktu proses dermaga (dock-to-stock), dan menjamin kepatuhan umur simpan produk hingga ke tangan konsumen akhir.

---

## Konteks Bisnis & Data Lapangan

### Baseline Kinerja Pergudangan (Periode Q1-Q3 2026)

| Metrik Kinerja | Kondisi Baseline (Eksisting) | Standar Industri FMCG | Gap Kinerja | Dampak Finansial / Operasional |
|---|---|---|---|---|
| **Inventory Record Accuracy (IRA)** | 88.40% | >= 99.00% | -10.60% | Selisih stok fisik vs sistem senilai Rp 840 juta / kuartal |
| **Disparitas Days of Inventory (DOI)** | Jawa: 11 hari / Papua: 74 hari | Rata-rata 21-28 hari | Gap 63 hari | Overstock di timur memicu kadaluwarsa; understock di barat memicu lost sales |
| **Kerugian Scrap / Expiry Write-Off** | Rp 1.48 Miliar / kuartal | < Rp 200 Juta / kuartal | +Rp 1.28 Miliar | Pelanggaran batas shelf life retail modern (minimum 75% sisa umur) |
| **Inbound Unloading & Putaway SLA** | 4.8 jam / truk FTL (24 Pallet) | <= 1.5 jam / truk FTL | +3.3 jam | Antrean dermaga bongkar muat dan biaya demurrage armada |
| **Akurasi Picking (Fulfillment)** | 94.20% | >= 99.80% | -5.60% | Retur pengiriman salah kirim SKU dan biaya kirim ganda |
| **Penyelesaian Klaim Selisih Inbound** | 5-7 hari kerja (form fisik) | < 24 jam (e-BAP real-time) | +4-6 hari | Pembayaran supplier tertahan dan ketidakjelasan status barang rusak |

### Distribusi Inefisiensi Pergudangan & Distribusi (Pareto Analysis)

Dari evaluasi 1.240 insiden operasional pergudangan sepanjang 9 bulan terakhir, teridentifikasi 5 akar masalah utama:

| Rank | Kategori Akar Masalah | Frekuensi Insiden | Estimasi Kerugian (Rp) | Persentase | Kumulatif |
|---|---|---|---|---|---|
| 1 | **Stok Siluman & Selisih Fisik (Phantom Inventory)** | 422 | 840.000.000 | 33.15% | 33.15% |
| 2 | **Pelanggaran FEFO & Expiry Write-Off** | 318 | 760.000.000 | 29.99% | 63.14% |
| 3 | **Keterlambatan Klaim Selisih & Rusak (BAP Kertas)** | 244 | 450.000.000 | 17.76% | 80.90% |
| 4 | **Ketidakefisienan Rute Picking Manual** | 156 | 280.000.000 | 11.05% | 91.95% |
| 5 | **Kemacetan Staging Dispatch & Salah Muat Armada** | 100 | 204.000.000 | 8.05% | 100.00% |

> **Insight Pareto:** Tiga masalah teratas (Phantom Inventory + Pelanggaran FEFO + Klaim Manual BAP) menyumbang **80.90% kumulatif** dari total kerugian operasional logistik nasional senilai Rp 2.53 Miliar. Sistem WMS wajib menuntaskan ketiga domain ini secara mendasar pada Fase 1 dan 2.

### Target Kinerja Pasca-Implementasi WMS

| Indikator Target | Target Fase 1 (Bulan ke-3) | Target Fase 2 (Bulan ke-6) | Standar Akhir (Fase 3-4) |
|---|---|---|---|
| Inventory Record Accuracy (IRA) | 96.00% | 98.50% | >= 99.50% |
| Waktu Dock-to-Stock (Truk 24 Pallet) | <= 2.5 jam | <= 1.5 jam | <= 45 menit (Cross-Docking) |
| Expiry Write-Off Rate | Turun 40% | Turun 70% | Turun 85% (< Rp 200 Juta/Q) |
| Disparitas DOI Antarpulau | Maksimum 35 hari | Maksimum 25 hari | Selaras lead time buffer (18-24 hari) |
| Penerbitan e-BAP Selisih/Rusak | < 2 jam sejak unloading | Real-time saat scan | Instan dengan foto bukti digital |

---

## Asumsi Kunci

1. **Jaringan Distribusi Nasional Multi-Echelon:**
   - 1 Central Distribution Hub Pabrik (Cikarang, Jawa Barat).
   - 38 Gudang Distribusi Provinsi (Hub Tingkat 1) mencakup Sumatera, Jawa, Bali-Nusa Tenggara, Kalimantan, Sulawesi, Maluku, dan Papua.
2. **Hirarki Kemasan Bertingkat (Multi-UoM):**
   - Satuan terkecil: `Pcs` (Eaches).
   - Satuan sekunder: `Pack` (Pack/Renceng, misal: 1 Pack = 6 Pcs).
   - Satuan tersier: `Karton` / `Dus` (Corrugated Box, misal: 1 Karton = 4 Pack = 24 Pcs).
   - Satuan logistik: `Pallet` (ISO Standard 1200 x 1000 mm, misal: 1 Pallet = 40 Karton = 960 Pcs, estimasi berat 480 kg).
3. **Karakteristik Produk FMCG:**
   - Produk Fast-Moving Consumer Goods memiliki masa simpan (Shelf Life) antara 6 hingga 24 bulan.
   - Aturan Modern Trade (Indomaret, Alfamart, Supermarket): Menolak produk dengan sisa masa simpan (Remaining Shelf Life / RSL) di bawah 75%.
   - Aturan General Trade (Grosir / Toko Kelontong): Menerima produk dengan sisa masa simpan minimum 50%.
4. **Logistik Armada & Lead Time Maritim:**
   - Pengiriman Darat Jawa-Bali: Truk Wingbox FTL (Full Truckload, 24 Pallet), lead time 1-3 hari.
   - Pengiriman Laut Antarpulau: Tol Laut / Kontainer Meratus/Pelni (20ft = 10 Pallet, 40ft = 21 Pallet), lead time:
     * Jawa ke Sumatera: 3-5 hari.
     * Jawa ke Kalimantan / Sulawesi: 7-10 hari.
     * Jawa ke Maluku / Papua: 14-21 hari.
5. **Perangkat Keras Operasional Lantai:**
   - Handheld Barcode Scanner Android Rugged (Zebra TC26 / Honeywell EDA52) beroperasi pada jaringan Wi-Fi gudang atau seluler 4G.
   - Terminal PC / Industrial Tablet di Stasiun Meja Inbound, Meja Outbound QC, dan Dermaga Dispatch.
   - Printer Barcode Thermal (Zebra ZT411) untuk cetak label pallet SSCC (Serial Shipping Container Code) dan label karton GS1-128.

---

## Bagian 1: Pemahaman Kebutuhan

### 1.1 Pain Point per Stakeholder

| Stakeholder | Kondisi Saat Ini (Tanpa Sistem Terintegrasi) | Solusi & Nilai Tambah Npiping WMS |
|---|---|---|
| **Checker & Operator Inbound** | Mencocokkan surat jalan fisik kertas dengan tumpukan karton secara visual. Karton rusak atau basah dicoret tangan, sering hilang sebelum diproses klaim ke vendor logistik. | Scan barcode pallet SSCC dan karton langsung dari handheld terminal. Sistem otomatis mendeteksi selisih kuantitas dan menerbitkan e-BAP digital berkamera dengan pemindahan otomatis ke bin karantina. |
| **Picker & Packer Outbound** | Menggunakan lembar kertas DO (Delivery Order), berjalan bolak-balik tanpa urutan lokasi rak (aisle zigzag). Terjadi salah ambil SKU yang mirip kemasannya. | Algoritma Wave Picking membagi order berdasarkan zona rak dengan rute optimal (S-Shape Routing). Packer wajib scan barcode 100% SKU sebelum cetak label resi ekspedisi. |
| **Supervisor Gudang Lantai** | Tidak tahu status kapasitas dermaga bongkar muat dan antrean picking secara real-time. Baru mengetahui keterlambatan saat armada komplain antre lebih dari 4 jam. | Dashboard SLA Operasional Lantai real-time menampilkan beban dermaga (inbound/outbound), throughput pick/pack per jam, alert SLA kritis, dan kapasitas okupansi rak gudang. |
| **PPIC Planner Distribusi** | Menghitung persediaan 38 gudang melalui unduhan Excel yang terlambat 24 jam. Tidak tahu ada stok yang menumpuk di gudang Papua sementara gudang Makassar kehabisan stok. | Peta Logistik Nasional interaktif menampilkan indikator warna kesehatan stok (DOI). Pembuatan Stock Transfer Order (STO) antarpulau berbasis rekomendasi otomatis run-rate penjualan. |
| **Quality Control (QC) & Compliance** | Mengawasi tanggal kedaluwarsa secara manual di atas kartu stok fisik. Sering terjadi karton baru terkirim mendahului karton lama (pelanggaran FIFO/FEFO). | Matriks FEFO otomatis mengunci batch terlama untuk picking pertama. Fitur Kill-Switch Batch Freeze membekukan seluruh batch produk yang terkontaminasi di 38 gudang seketika. |
| **Manager Supply Chain & Direksi** | Laporan rekonsiliasi stok dan selisih opname memakan waktu 2 minggu setelah penutupan bulan. Kerugian barang rusak tidak terlacak penyebabnya. | Rekonsiliasi Blind Stock Opname otomatis dengan persetujuan bertingkat (approval write-off). Laporan audit trail pergerakan stok real-time dari pabrik hingga serah terima kurir. |

---

### 1.2 Formula Kunci yang Diimplementasikan

Sistem WMS menanamkan kalkulasi otomatis pada tingkat engine basis data:

#### 1. Inventory Record Accuracy (IRA)
Tingkat kesesuaian antara kuantitas fisik hasil hitung opname dengan kuantitas tercatat di sistem:

$$\text{IRA} = \left( \frac{\text{Jumlah Bin/SKU Sesuai}}{\text{Total Bin/SKU yang Dihitung}} \right) \times 100\%$$

Ambang batas kelulusan audit stok: **>= 99.0%**. Jika IRA < 95.0%, sistem mewajibkan penghitungan ulang sekunder (Second Count).

#### 2. Days of Inventory (DOI) & Buffer Alert
Ketahanan stok dalam satuan hari berdasarkan rata-rata laju konsumsi/penjualan 30 hari terakhir:

$$\text{DOI} = \frac{\text{Total Stok Fisik Tersedia (Pcs)}}{\text{Rata-rata Run-Rate Penjualan Harian (Pcs/Hari)}}$$

Klasifikasi Indikator Kesehatan Stok:
- **Kritis / Understock (Merah):** $\text{DOI} < \text{Lead Time Pengiriman} + 3\text{ hari}$ (Contoh: Papua dengan lead time 14 hari, DOI < 17 hari = Merah).
- **Aman / Optimal (Hijau):** $\text{Lead Time} + 4\text{ hari} \le \text{DOI} \le \text{Lead Time} + 21\text{ hari}$.
- **Overstock / Risiko Expiry (Kuning/Oranye):** $\text{DOI} > \text{Lead Time} + 30\text{ hari}$ (Buffer berlebih, memicu pembekuan pengiriman baru dari pabrik).

#### 3. Remaining Shelf Life (RSL %) untuk Matriks FEFO
Persentase sisa masa simpan produk dari tanggal penerimaan atau pengiriman terhadap total masa simpan:

$$\text{RSL (\%)} = \left( \frac{\text{Expired Date} - \text{Tanggal Transaksi}}{\text{Expired Date} - \text{Manufacturing Date}} \right) \times 100\%$$

Kebijakan Alokasi Otomatis:
- $\text{RSL} \ge 75\%$: Memenuhi syarat kirim ke channel **Modern Trade (MT)**.
- $50\% \le \text{RSL} < 75\%$: Dibatasi hanya untuk channel **General Trade (GT)** atau promosi cuci gudang.
- $\text{RSL} < 50\%$: Peringatan otomatis near-expiry, dilarang dialokasikan untuk order keluar, wajib persetujuan tertulis Manager PPIC.
- $\text{RSL} \le 0\%$: Batch kedaluwarsa, otomatis berpindah status ke **Karantina Scrap**.

#### 4. Discrepancy & Damage Rate (e-BAP Inbound)
Rasio selisih dan kerusakan fisik saat penerimaan truk terhadap dokumen Surat Jalan / Advance Shipping Notice (ASN):

$$\text{Variance Rate (\%)} = \left( \frac{|\text{Qty Diterima} - \text{Qty Surat Jalan}|}{\text{Qty Surat Jalan}} \right) \times 100\%$$

$$\text{Damage Rate (\%)} = \left( \frac{\text{Qty Fisik Rusak/Bocor/Cacat}}{\text{Qty Diterima}} \right) \times 100\%$$

Setiap insiden dengan $\text{Variance Rate} > 0\%$ atau $\text{Damage Rate} > 0\%$ wajib menerbitkan nomor e-BAP unik dengan lampiran foto bukti segel/kondisi fisik barang.

---

## Bagian 2: Identifikasi Fitur

### 2.1 Modul Web PPIC (Pusat Distribusi & Supply Chain Makro)

| No | Kode | Fitur | Prioritas | Referensi Desain Canvas | Dasar Operasional & Kebutuhan Bisnis |
|---|---|---|---|---|---|
| 1 | F-01 | **Peta Logistik Nasional & Buffer Monitoring** | P0 | Frame 01 (`ZUxmJ`) | Menampilkan 38 hub provinsi dengan kode warna status DOI (Merah/Hijau/Kuning) dan filter pulau. |
| 2 | F-02 | **Modal Detail Gudang Provinsi** | P0 | Frame 02 (`haqnX`) | Rincian kapasitas m3, total SKU, breakdown stok aman vs kritis, dan antrean truk in-transit. |
| 3 | F-03 | **Factory Inbound Request & ASN Generator** | P0 | Frame 05 (`DfOFa`) | Pembuatan permintaan kirim pabrik ke gudang hub dengan penjadwalan armada FTL dan nomor ASN. |
| 4 | F-04 | **Global SKU Stock & Batch Traceability** | P0 | Frame 07 (`c3FBe`) | Pemeriksaan stok terpusat per SKU, alokasi per gudang, dan penelusuran batch number asal pabrik. |
| 5 | F-05 | **Daftar 38 Gudang Provinsi & Kapasitas** | P0 | Frame 09 (`uAnTk`) | Tabel matriks 38 gudang: utilitas rak (%), total stok (Pallet), SLA inbound, dan PIC logistik regional. |
| 6 | F-06 | **Mutasi Antar-Gudang (STO Antarpulau)** | P0 | Frame 13 (`806074`) | Permintaan transfer stok antar-cabang untuk rebalancing stok overstock ke understock via armada laut/darat. |
| 7 | F-07 | **Submenu Stok & Multi-Bin Allocation** | P0 | Frame 03 (`cwOH9`) | Manajemen stok tingkat rak/bin: Available, Allocated, In-Transit, On-Hold, dan Quarantine. |
| 8 | F-08 | **Stock Opname Reconciliation & Write-Off** | P1 | Frame 04 (`TUhWL`) | Modul opname berkala (Cycle Count) dengan rekonsiliasi selisih dan alur approval write-off bertingkat. |
| 9 | F-09 | **Master Data Produk & Packaging Hierarchy** | P0 | Frame 06 (`g5FyoP`) | Manajemen SKU induk, barcode GS1, dimensi kemasan, berat, dan aturan penyimpanan (suhu/tinggi tumpukan). |
| 10 | F-10 | **SKU Variation & Multi-Pack Conversion** | P1 | Frame 08 (`V6MpG`) | Aturan konversi otomatis Multi-UoM (1 Pallet = X Karton = Y Pack = Z Pcs) dan variasi kemasan promo. |
| 11 | F-11 | **Kontrol Mutu FEFO & Batch Freeze Kill-Switch** | P0 | Frame 11 (`d0c0d2`) | Matriks umur simpan per batch dengan tombol darurat pemblokiran alokasi batch terkontaminasi secara nasional. |
| 12 | F-12 | **Stock Health & Early Warning DOI Alert** | P0 | Frame 14 (`z8F5J`) | Notifikasi proaktif sebelum stockout berdasarkan perbandingan DOI harian terhadap estimasi lead time armada. |

### 2.2 Modul Web/Console Admin & Operasional Lantai Gudang

| No | Kode | Fitur | Prioritas | Referensi Desain Canvas | Dasar Operasional & Kebutuhan Bisnis |
|---|---|---|---|---|---|
| 13 | H-01 | **Dashboard SLA Operasional Lantai** | P0 | Frame 01 Lantai (`h7q5cf`) | Ringkasan throughput harian, antrean dermaga inbound/outbound, utilisasi dermaga, dan alert keterlambatan SLA. |
| 14 | H-02 | **Stasiun Outbound Wave Picking & Route** | P0 | Frame 02 Lantai (`v1VlzV`) | Pengelompokan order pengiriman (wave), rute pemungutan optimal per aisle rak, dan checklist pick list. |
| 15 | H-03 | **Stasiun Inbound Bongkar Truk & Putaway** | P0 | Frame 03 Lantai (`PdyRo`) | Validasi barcode ASN, cetak label SSCC pallet, dan rekomendasi penempatan rak kosong otomatis (putaway rule). |
| 16 | H-04 | **UI States Handler (Empty, Loading, Error)** | P1 | Frame 10 (`K2AQS`) | Penanganan visual saat jaringan offline, data kosong, atau server sedang sinkronisasi data lapangan. |
| 17 | H-05 | **Inbound e-BAP Selisih/Rusak & Karantina** | P0 | Frame 12 Lantai (`QKSv0`) | Form pencatatan barang rusak/kurang saat unloading dengan unggah foto bukti dan pemindahan ke bin karantina. |
| 18 | H-06 | **Stasiun Dispatch & Cross-Docking Fast-Track** | P0 | Frame 15 Lantai (`aB8f7`) | Jalur pintas inbound langsung ke outbound staging tanpa simpan di rak untuk order prioritas, serta cetak manifes serah terima kurir. |
| 19 | H-07 | **Rapid-Scan Mode Handheld Barcode** | P0 | Komponen Scanner | Mode pemindaian cepat tanpa jeda interaksi pada handheld terminal untuk verifikasi 100% barcode karton. |
| 20 | H-08 | **Staging Bay & Fleet Handover Manifest** | P0 | Staging Bay UI | Verifikasi pemuatan barang ke dalam armada ekspedisi dengan tanda tangan digital supir dan serah terima manifes. |

---

## Bagian 3: PRD Detail

### 3.1 User Story & Acceptance Criteria

---

#### Epic 1: Visibilitas Stok 38 Gudang Nasional & Monitoring DOI Lead Time

> *Sebagai PPIC Distribution Planner, saya ingin memantau persebaran stok di 38 gudang provinsi secara real-time melalui peta interaktif dan indikator DOI, agar saya dapat mengantisipasi kelangkaan barang di pulau terpencil tanpa menunggu laporan manual mingguan.*

- [P0] Dashboard menampilkan peta Indonesia interaktif dengan penanda 38 gudang provinsi yang diberi warna status DOI: Merah (< Lead Time + 3 hari), Hijau (Optimal), Kuning (Overstock > 30 hari).
- [P0] Klik pada pin gudang membuka modal detail gudang yang menampilkan: Nama Gudang, Kapasitas Terpakai (m3 dan %), Total SKU Aktif, Nilai Persediaan (Rp), dan Daftar Truk yang sedang dalam perjalanan menuju gudang tersebut.
- [P0] Filter global mencakup: Wilayah Regional (Sumatera, Jawa, Kalimantan, Sulawesi, Bali-Nusa Tenggara, Maluku-Papua), Kategori Produk, dan Status Kesehatan Stok (All / Kritis / Aman / Overstock).
- [P0] Engine menghitung DOI harian secara otomatis setiap pukul 00:00 WIB menggunakan formula: $\text{Total Stok Fisik} / \text{Run-Rate Penjualan 30 Hari}$.
- [P1] Tersedia tabel daftar 38 gudang (Frame 09) dengan fitur pengurutan (sorting) berdasarkan DOI terendah untuk prioritas pengiriman darurat.
- [P1] Proyeksi kehabisan stok (Stockout Date) dihitung dan ditampilkan dalam format tanggal estimasi jika tidak ada jadwal replenishment yang tiba.
- [P2] Rekomendasi otomatis: sistem memberikan saran kuantitas pengiriman mingguan berdasarkan safety stock target masing-masing hub provinsi.

---

#### Epic 2: Kontrol Mutu FEFO, Karantina Batch, & Konversi Multi-UoM

> *Sebagai Quality Control Specialist & PPIC Admin, saya ingin memastikan produk yang dialokasikan ke pelanggan mematuhi urutan kedaluwarsa terdekat (FEFO) dan aturan sisa umur simpan retail modern, serta mampu membekukan batch bermasalah secara seketika jika terjadi cacat produksi massal.*

- [P0] Sistem wajib memprioritaskan alokasi pengambilan barang keluar berdasarkan `Expired Date` paling awal (FEFO) dari batch yang berstatus `Released`.
- [P0] Validasi Remaining Shelf Life (RSL): Order dengan channel "Modern Trade" secara otomatis memblokir batch dengan $\text{RSL} < 75\%$. Order dengan channel "General Trade" dapat menggunakan batch dengan $\text{RSL} \ge 50\%$.
- [P0] Fitur **Batch Freeze Kill-Switch**: Tombol darurat di halaman Kontrol Mutu (Frame 11) yang dapat mengubah status suatu nomor batch dari `Released` menjadi `Quarantined/Frozen` di seluruh 38 gudang provinsi dalam waktu <= 5 detik.
- [P0] Batch yang berstatus `Frozen` otomatis tidak dapat dipilih pada proses picking, packing, maupun mutasi antar-gudang, dengan penanda visual warna merah di seluruh terminal lantai gudang.
- [P0] Konversi Multi-UoM tertanam: Input kuantitas dalam Pallet, Karton, atau Pack secara instan terkonversi ke satuan dasar (Pcs) sesuai rasio kemasan pada Master Produk.
- [P1] Alert Near-Expiry: Sistem mengirimkan notifikasi harian untuk SKU dengan sisa umur simpan mendekati batas kritis (misal: H-90 hari sebelum kedaluwarsa).
- [P2] Riwayat investigasi mutu: Form digital untuk mencatat hasil uji laboratorium sampel batch yang di-freeze beserta dokumen lampiran izin edar BPOM.

---

#### Epic 3: Mutasi Antar-Gudang (STO Antarpulau) & Pelacakan Armada In-Transit

> *Sebagai Tim Logistik PPIC, saya ingin membuat permintaan transfer stok antar-gudang (Stock Transfer Order / STO) dan melacak posisi armada in-transit, agar gudang yang mengalami overstock dapat menopang gudang tetangga yang kritis secara efisien.*

- [P0] PPIC dapat membuat dokumen STO dengan menentukan Gudang Asal, Gudang Tujuan, Jenis Moda Transportasi (Darat FTL / Kontainer Laut Pelni / LTL), Nomor Polisi / Nomor Kontainer, dan Estimasi Tanggal Tiba (ETA).
- [P0] Saat STO disetujui, stok di Gudang Asal berpindah status dari `Available` menjadi `Allocated for Transfer`, dan setelah muat truk menjadi `In-Transit`.
- [P0] Stok `In-Transit` tetap tercatat dalam buku besar persediaan nasional namun tidak dapat dialokasikan untuk order penjualan lokal hingga tiba di gudang tujuan.
- [P1] Peringatan deviasi ETA: Jika armada terlambat tiba melebihi 24 jam dari ETA yang dijadwalkan, sistem memberikan highlight visual oranye pada daftar STO aktif.
- [P1] Tombol konfirmasi penerimaan di gudang tujuan otomatis mencocokkan kuantitas fisik yang tiba dengan dokumen STO, dan memicu workflow e-BAP jika terjadi ketidaksesuaian saat unloading.
- [P2] Rekomendasi rute transfer pintar: Sistem menyarankan gudang donor terdekat yang memiliki kelebihan DOI untuk memenuhi kebutuhan gudang kritis dengan biaya logistik minimal.

---

#### Epic 4: Inbound Receiving Truk Pabrik & Protokol e-BAP Selisih/Rusak

> *Sebagai Checker Inbound Lantai Gudang, saya ingin memindai surat jalan ASN dan pallet saat truk tiba, serta mencatat barang rusak atau selisih kuantitas secara digital langsung dengan foto bukti, agar berita acara klaim dapat diterbitkan seketika ke pihak ekspedisi dan pabrik.*

- [P0] Checker memilih nomor dokumen ASN / Surat Jalan Pabrik yang dijadwalkan tiba di dermaga inbound (Frame 03 Lantai).
- [P0] Sistem menampilkan daftar SKU, Nomor Batch, Expired Date, dan target kuantitas (Pallet/Karton).
- [P0] Checker memindai barcode label pallet (SSCC) atau karton. Sistem memvalidasi kesesuaian SKU dan Batch terhadap dokumen ASN secara real-time (< 300 ms per scan).
- [P0] Jika fisik barang rusak (pecah, basah, sobek) atau kuantitas kurang/lebih, Checker menginput kuantitas selisih pada modul **e-BAP Selisih/Rusak** (Frame 12 Lantai).
- [P0] Form e-BAP mewajibkan input: Kategori Masalah (`Kurang Kirim`, `Lebih Kirim`, `Karton Rusak/Basah`, `Segel Terbuka`), Jumlah Rusak (Karton/Pcs), Catatan Penyebab, dan Minimal 1 Foto Bukti Fisik menggunakan kamera handheld/tablet.
- [P0] Stok rusak otomatis dialokasikan ke lokasi rak penampungan khusus: `BIN-QUARANTINE-01` dan tidak dapat di-putaway ke rak reguler.
- [P0] Dokumen e-BAP terbit otomatis berformat PDF standar legal dengan tanda tangan digital Checker, Supir Truk, dan Supervisor Gudang.
- [P1] Rekomendasi Putaway Otomatis: Untuk pallet barang baik (Good Stock), sistem menyarankan koordinat rak kosong (Aisle-Rack-Level-Bin) yang sesuai dengan karakteristik berat dan perputaran SKU (Fast/Slow Moving).

---

#### Epic 5: Stasiun Outbound Lantai (Wave Picking, Bin Routing, & QC Packing Scan)

> *Sebagai Staf Gudang Outbound, saya ingin menerima instruksi pemungutan barang dalam bentuk batch wave terpadu dengan panduan rute rak terpendek dan verifikasi pemindaian barcode saat packing, agar proses pemenuhan order berjalan cepat tanpa risiko salah ambil produk.*

- [P0] Supervisor Gudang dapat menggabungkan sejumlah Delivery Order (DO) menjadi satu **Picking Wave** berdasarkan kesamaan zona area rak atau jadwal keberangkatan armada (Frame 02 Lantai).
- [P0] Sistem menghasilkan daftar petik (Pick List) digital pada handheld terminal operator dengan urutan lokasi rak teroptimasi (S-Shape Routing) dari depan ke belakang lorong untuk meminimalkan jarak jalan operator.
- [P0] Operator wajib memindai barcode lokasi bin rak asal sebelum memindai barcode fisik SKU. Jika salah rak atau salah SKU, terminal mengeluarkan suara alert peringatan dan menolak konfirmasi pengambilan.
- [P0] Pada Meja Stasiun Packing QC: Staf packing memindai barcode pada setiap karton/pack yang terkumpul. Sistem mencocokkan 100% item terhadap pesanan penjualan.
- [P0] Setelah seluruh item terverifikasi cocok, sistem membuka akses cetak Label Resi Pengiriman dan Surat Jalan Ekspedisi.
- [P1] Penanganan kekurangan barang saat picking (Short Pick): Jika stok di rak fisik ternyata kurang dari instruksi, operator dapat mengklik tombol "Short Pick", sistem otomatis memotong kuantitas dan memicu notifikasi investigasi ke Supervisor.
- [P2] Estimasi berat paket: Sistem menghitung estimasi berat total berdasarkan master data berat SKU untuk mendeteksi potensi selisih berat saat timbang akhir di meja packing.

---

#### Epic 6: Stasiun Dispatch, Fast-Track Cross-Docking, & Manifest Serah Terima

> *Sebagai Dispatch Coordinator, saya ingin mengatur staging pengiriman ke armada kurir dan menjalankan proses cross-docking langsung dari truk inbound ke truk outbound untuk order mendesak, agar waktu inap barang di gudang dapat dipangkas seminimal mungkin.*

- [P0] Modul Stasiun Dispatch (Frame 15 Lantai) menampilkan antrean armada penjemputan, status pemuatan per dermaga (Dock Bay 1-6), dan daftar paket yang sudah siap di Staging Area.
- [P0] Fitur **Fast-Track Cross-Docking**: Untuk pesanan bertanda "Prioritas Darurat" yang kebetulan memiliki jadwal inbound pada hari yang sama, sistem memungkinkan transfer pallet langsung dari dermaga bongkar inbound ke dermaga muat outbound tanpa proses putaway ke rak penyimpanan.
- [P0] Validasi Muat Armada: Operator dispatch memindai barcode label koli/pallet saat dimasukkan ke dalam boks truk ekspedisi. Sistem menolak pemuatan jika nomor koli tidak sesuai dengan manifes kendaraan tersebut.
- [P0] Manifes Serah Terima: Sistem menerbitkan dokumen manifes pengiriman digital berisi daftar koli, total koli, total berat (kg), nama kurir, nomor polisi kendaraan, dan tanda tangan digital petugas dispatch serta pengemudi armada.
- [P1] Visualisasi utilisasi volume truk: Sistem menampilkan indikator persentase keterisian kapasitas kubikasi (m3) armada untuk memastikan efisiensi muatan kendaraan (FTL Optimization).

---

#### Epic 7: Rekonsiliasi Blind Stock Opname & Approval Write-Off

> *Sebagai Supervisor Gudang & National Inventory Controller, saya ingin melakukan stock opname berkala secara blind count dengan alur persetujuan selisih bertingkat, agar angka persediaan di sistem selalu dapat dipertanggungjawabkan kepada auditor keuangan.*

- [P0] Supervisor dapat menjadwalkan sesi Stock Opname (Frame 04) per zona lokasi rak, per kategori SKU, atau opname menyeluruh (Wall-to-Wall).
- [P0] Modul **Blind Count**: Layar handheld petugas penghitung fisik di lapangan HANYA menampilkan kode bin rak dan nama SKU, TANPA menampilkan angka kuantitas yang tercatat di sistem (mencegah bias penghitungan).
- [P0] Petugas menginput jumlah fisik yang dihitung. Jika terdapat selisih (variance) antara fisik dan sistem:
  * Selisih nilai < Rp 500.000: Membutuhkan persetujuan (approval) Supervisor Gudang Cabang.
  * Selisih nilai Rp 500.000 - Rp 5.000.000: Membutuhkan persetujuan Branch Logistics Manager.
  * Selisih nilai > Rp 5.000.000: Membutuhkan persetujuan National Supply Chain Director.
- [P0] Sebelum approval disetujui, stok di bin bersangkutan dibekukan sementara (`Opname Locked`) agar tidak terambil oleh proses picking outbound.
- [P0] Setelah disetujui, sistem otomatis membuat jurnal penyesuaian stok (Inventory Adjustment Write-off / Write-on) beserta rekaman audit trail identitas pemberi approval.
- [P1] Fitur Recount Otomatis: Sistem secara otomatis menugaskan petugas kedua yang berbeda untuk melakukan hitung ulang pada bin yang memiliki deviasi selisih > 2%.

---

### 3.2 Role & Permission Matrix (RBAC)

| Modul & Tindakan Sistem | Checker Inbound | Staf Pick/Pack | Koordinator Dispatch | Supervisor Gudang | PPIC Planner | Tim Mutu QC | Supply Chain Manager | Super Admin |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Dashboard Peta 38 Gudang (Web)** | - | - | - | Lihat | Lihat | Lihat | Lihat | Penuh |
| **Bongkar Truk & Scan ASN Inbound** | Eksekusi | - | - | Approval | Lihat | - | Lihat | Penuh |
| **Input e-BAP Selisih/Rusak** | Input | - | - | Approval | Lihat | Lihat | Lihat | Penuh |
| **Putaway ke Rak Gudang** | Eksekusi | - | - | Verifikasi | - | - | Lihat | Penuh |
| **Eksekusi Wave Picking (Handheld)** | - | Eksekusi | - | Monitor | - | - | Lihat | Penuh |
| **Packing QC & Scan Barcode Koli** | - | Eksekusi | - | Monitor | - | - | Lihat | Penuh |
| **Staging & Dispatch Armada Ekspedisi**| - | - | Eksekusi | Approval | - | - | Lihat | Penuh |
| **Jalur Pintas Cross-Docking** | Eksekusi | Eksekusi | Eksekusi | Otorisasi | Lihat | - | Lihat | Penuh |
| **Buat Permintaan STO Antarpulau** | - | - | - | Request | Eksekusi | - | Approval | Penuh |
| **Batch Freeze Kill-Switch (FEFO)** | - | - | - | - | - | Otorisasi | Otorisasi | Penuh |
| **Jadwal & Approval Stock Opname** | Hitung | Hitung | - | Rilis & Hitung | Monitor | - | Approval Akhir | Penuh |
| **Approval Write-Off Selisih Stok** | - | - | - | < Rp 500rb | - | - | > Rp 500rb | Penuh |
| **Kelola Master Data SKU & UoM** | - | - | - | - | Kelola | - | Kelola | Penuh |
| **User & Device Management** | - | - | - | - | - | - | - | Penuh |

---

### 3.3 Data Model (Ringkasan Entity Utama)

| Entity | Deskripsi Fungsi | Field Utama & Tipe Data |
|---|---|---|
| **Warehouse** | Master data 38 gudang distribusi provinsi | `id` (UUID), `code` (VARCHAR), `name`, `island_region` (ENUM), `city`, `address`, `capacity_cbm` (FLOAT), `pallet_capacity` (INT), `pic_name`, `pic_phone`, `is_active` (BOOL) |
| **StorageBin** | Koordinat lokasi fisik rak penyimpanan gudang | `id` (UUID), `warehouse_id`, `aisle` (VARCHAR), `rack_column` (VARCHAR), `level` (INT), `bin_code` (VARCHAR unique), `zone_type` (Fast/Slow/Quarantine/Staging/Dock), `max_weight_kg`, `current_status` (Empty/Occupied/Locked/Maintenance) |
| **MasterSKU** | Katalog produk barang jadi FMCG | `id` (UUID), `sku_code` (VARCHAR unique), `name`, `category`, `barcode_ean13`, `shelf_life_days` (INT), `min_rsl_modern_trade_pct` (INT default 75), `storage_temp` (ENUM), `gross_weight_kg`, `cbm_volume` |
| **UoMConversion** | Hierarki satuan kemasan bertingkat | `id` (UUID), `sku_id`, `base_uom` (Pcs), `level_2_uom` (Pack), `ratio_level_2` (INT), `level_3_uom` (Karton), `ratio_level_3` (INT), `pallet_uom` (Pallet), `cartons_per_pallet` (INT) |
| **InventoryBatch** | Entitas kontrol mutu FEFO per tanggal kadaluwarsa | `id` (UUID), `sku_id`, `batch_number` (VARCHAR), `manufacture_date` (DATE), `expired_date` (DATE), `qc_status` (Released/Quarantined/Frozen/Scrap), `frozen_reason`, `frozen_by`, `frozen_at` (TIMESTAMP) |
| **PalletTag** | Label identifikasi wadah pallet (SSCC-18) | `id` (UUID), `sscc_code` (VARCHAR unique), `warehouse_id`, `current_bin_id`, `sku_id`, `batch_id`, `qty_cartons`, `qty_pcs`, `last_scanned_at`, `scanned_by` |
| **StockBalance** | Saldo kuantitas persediaan per lokasi bin & batch | `id` (UUID), `warehouse_id`, `bin_id`, `sku_id`, `batch_id`, `qty_available`, `qty_allocated`, `qty_on_hold`, `qty_quarantine`, `updated_at` |
| **InboundShipment** | Dokumen kedatangan truk pabrik / ASN | `id` (UUID), `asn_number` (VARCHAR unique), `origin_plant`, `dest_warehouse_id`, `scheduled_arrival`, `actual_arrival`, `truck_plate`, `driver_name`, `status` (Scheduled/Unloading/Putaway/Completed) |
| **DiscrepancyEBAP** | Berita acara digital selisih & kerusakan bongkar | `id` (UUID), `inbound_id`, `bap_number` (VARCHAR unique), `sku_id`, `batch_id`, `issue_type` (Short/Over/Damaged/Broken_Seal), `qty_damaged_pcs`, `qty_short_pcs`, `photo_urls` (JSON array), `signed_driver_url`, `signed_checker_url`, `status` (Draft/Approved/Settled) |
| **StockTransferOrder** | Dokumen mutasi persediaan antarpulau (STO) | `id` (UUID), `sto_number` (VARCHAR unique), `source_warehouse_id`, `dest_warehouse_id`, `transport_mode` (Sea_Pelni/Land_FTL), `container_number`, `departure_date`, `eta_date`, `status` (Draft/Approved/In_Transit/Received/Completed) |
| **OutboundWave** | Pengelompokan order pengeluaran gudang | `id` (UUID), `wave_number` (VARCHAR unique), `warehouse_id`, `total_do_count`, `priority_level` (Normal/Urgent/CrossDock), `assigned_picker_id`, `status` (Created/Picking/QC_Packing/Staging/Dispatched) |
| **OpnameSession** | Sesi audit penghitungan fisik persediaan | `id` (UUID), `session_code` (VARCHAR unique), `warehouse_id`, `opname_type` (CycleCount/WallToWall), `zone_scope`, `blind_count` (BOOL true), `status` (Open/Counting/Reconciliation/Approved/Closed) |
| **OpnameRecord** | Detail hasil pencatatan fisik per bin opname | `id` (UUID), `session_id`, `bin_id`, `sku_id`, `batch_id`, `qty_system`, `qty_count_first`, `qty_count_recheck`, `variance_pcs`, `variance_value_idr`, `approval_status`, `approved_by` |

---

### 3.4 Non-Functional Requirements

| Kategori | Spesifikasi Teknis & Batasan Arsitektur |
|---|---|
| **Respon Scanner Barcode** | Waktu respon validasi pemindaian barcode pada Handheld Terminal Android wajib **<= 300 ms** per scan untuk mencegah jeda fisik bagi operator di ban berjalan / dock bongkar. |
| **Konektivitas & Offline Tolerant** | Aplikasi terminal gudang lantai wajib memiliki mekanisme **Local SQLite Caching**. Jika jaringan Wi-Fi dermaga putus, operator tetap dapat melakukan pemindaian hingga 200 scan, dan sistem akan melakukan sinkronisasi otomatis (*background auto-sync*) saat koneksi pulih tanpa menimbulkan data ganda (*idempotent API*). |
| **Performa & Throughput Database** | Dashboard Peta PPIC 38 Gudang wajib memuat data nasional dalam waktu **<= 2.5 detik**. Query inventaris multi-bin mampu melayani transaksi konkurensi hingga 500 transaksi scan per detik secara nasional. |
| **Integritas Transaksi & Concurrency Lock** | Alokasi stok picking wajib menerapkan **Pessimistic Row Locking** pada tingkat `StockBalance` per bin untuk mencegah fenomena alokasi ganda (*double booking / phantom allocation*) pada satu batch SKU yang sama. |
| **Ketahanan Perangkat Fisik (Hardware)** | Seluruh antarmuka operasional lantai dioptimalkan untuk perangkat berstandar industri minimum **IP65** (tahan debu gudang dan percikan air), ukuran tombol sentuh minimum 48x48 px, serta kontras warna tinggi untuk visibilitas di bawah lampu dermaga malam hari. |
| **Audit Trail & Keamanan Data** | Setiap pergerakan stok (Inbound, Putaway, Pick, Move, Adjustment) wajib mencatat histori permanen tanpa opsi *hard delete*: mencakup Timestamp, User ID, Perangkat ID, Bin Asal, Bin Tujuan, dan Referensi Dokumen Transaksi. Autentikasi menggunakan JSON Web Token (JWT) dengan sesi otomatis kedaluwarsa setelah 12 jam shift berakhir. |

---

### 3.5 Phasing & Rencana Peluncuran

```
Fase 1: Fondasi Lantai Gudang & Visibilitas Stok (Bulan 1-2)
- Master Data SKU, Multi-UoM, dan Pemetaan Bin Rak Gudang
- Inbound Receiving Truk Pabrik dengan Scan Barcode SSCC Pallet
- Outbound Picking & QC Packing Dasar
- Dashboard Stok Cabang Lokal

Fase 2: Integritas Mutu FEFO & Digitalisasi Klaim e-BAP (Bulan 3-4)
- Matriks FEFO & Validasi Sisa Umur Simpan (RSL 75% Modern Trade)
- Modul e-BAP Selisih/Rusak Digital dengan Foto Bukti & Karantina Otomatis
- Fitur Batch Freeze Kill-Switch Nasional
- Rekonsiliasi Blind Stock Opname & Approval Write-Off Bertingkat

Fase 3: Jaringan Distribusi Makro & STO Antarpulau (Bulan 5-6)
- Dashboard Peta Interaktif 38 Hub Provinsi & Indikator Kesehatan DOI
- Modul Transfer Stok Antar-Gudang (STO) Antarpulau & Pelacakan Armada In-Transit
- Algoritma Early Warning Stockout berdasarkan Lead Time Pengiriman
- Wave Picking Berbasis Rute Optimal (S-Shape Routing)

Fase 4: Optimasi Lanjutan & Ekosistem Terpadu (Bulan 7+)
- Jalur Pintas Cross-Docking Otomatis (Inbound-to-Outbound Dock)
- Integrasi GPS Armada Logistik & API Pelni/Meratus untuk Pelacakan Kontainer Laut
- Algoritma Rekomendasi Putaway Cerdas Berbasis Dimensi Rak & ABC Product Velocity
```

---

*Dokumen ini merupakan spesifikasi kebutuhan produk resmi yang menjadi acuan tunggal bagi Tim Pengembang Front-End, Back-End, QA, Desainer UI/UX, serta Tim Implementasi Logistik Lapangan PT. Multi Pangan Nusantara.*

