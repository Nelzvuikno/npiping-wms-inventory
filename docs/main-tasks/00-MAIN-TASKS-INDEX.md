# Index Daftar Main Task: Npiping WMS FMCG

**Sistem:** Sistem Manajemen Inventaris & Pergudangan FMCG Nasional (Npiping WMS)  
**Referensi PRD:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md)  
**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (20 Frame Interkoneksi)  
**Tanggal:** 6 November 2026 | **Versi:** 1.0  

---

## 1. Ringkasan Dekomposisi Pekerjaan (Breakdown Structure)

Seluruh cakupan fitur pada PRD dan 20 frame desain kanvas dipecah menjadi **14 Main Task** terstruktur yang mencakup 4 pilar arsitektur:
- **Pilar Fondasi & Master Data:** Autentikasi RBAC, Master SKU Multi-UoM, dan Master Layout Bin Rak 38 Hub.
- **Pilar Operasional Lantai Gudang (Mikro):** Inbound Bongkar Truk, e-BAP Karantina Digital, Wave Picking S-Shape, Packing QC, dan Staging Dispatch / Cross-Docking.
- **Pilar Kontrol Mutu & Integritas Stok:** FEFO Matrix & Kill-Switch Batch Freeze, Blind Stock Opname, serta Alokasi Stok Multi-Bin.
- **Pilar Perencanaan & Distribusi Nasional (PPIC Makro):** Peta Logistik 38 Provinsi, Early Warning System DOI, dan Mutasi Antar-Gudang (STO) Antarpulau.

---

## 2. Diagram Ketergantungan Alur Pengembangan (Dependency Flow)

```
[Main Task 01: Auth & RBAC]
       │
       ▼
[Main Task 02: Master SKU & Multi-UoM] ──┐
       │                                 │
       ▼                                 ▼
[Main Task 03: Master Bin Rak 38 Hub] ───┴──► [Main Task 14: Submenu Stok & Multi-Bin]
       │                                                    ▲
       ├──────────────────────────────┐                     │
       ▼                              ▼                     │
[Main Task 04: Inbound Receiving]  [Main Task 10: FEFO & Batch Freeze]
       │                              │                     │
       ├──────────────┐               │                     │
       ▼              ▼               ▼                     │
[Main Task 05: e-BAP] [Main Task 06: Wave Picking S-Shape]  │
       │              │                                     │
       │              ▼                                     │
       │       [Main Task 07: Packing QC & Cetak Resi]      │
       │              │                                     │
       │              ▼                                     │
       └─────► [Main Task 08: Dispatch & Cross-Docking]     │
                      │                                     │
                      ▼                                     │
               [Main Task 09: Dashboard SLA Lantai]         │
                                                            │
┌───────────────────────────────────────────────────────────┘
▼
[Main Task 11: Peta Logistik 38 Hub & Early Warning DOI]
       │
       ▼
[Main Task 12: Mutasi STO Antarpulau & Tracking Pelni]
       │
       ▼
[Main Task 13: Rekonsiliasi Blind Stock Opname & Write-Off]
```

---

## 3. Daftar Lengkap 14 Main Task

| No | Kode Task | Judul Main Task | Lingkup Aplikasi | Prioritas | Dokumen Detail Spesifikasi |
|---|---|---|---|:---:|---|
| 01 | **MT-01** | **Fondasi Platform, Autentikasi Terpadu, & Matriks Otorisasi Peran (RBAC)** | Web PPIC & Lantai | P0 | [Main-Task-01](Main-Task-01-Platform-Auth-RBAC-User-Management.md) |
| 02 | **MT-02** | **Master Data Produk FMCG, Barcode GS1, & Hierarki Kemasan Multi-UoM** | Web PPIC | P0 | [Main-Task-02](Main-Task-02-Master-Data-Produk-FMCG-Multi-UoM.md) |
| 03 | **MT-03** | **Master Layout Fisik Gudang & Manajemen Bin Rak 38 Hub Provinsi** | Web PPIC & Lantai | P0 | [Main-Task-03](Main-Task-03-Master-Layout-Gudang-Bin-Rak-38-Hub.md) |
| 04 | **MT-04** | **Stasiun Inbound Bongkar Truk Pabrik & Putaway Pallet SSCC** | Konsol/HMI Lantai | P0 | [Main-Task-04](Main-Task-04-Stasiun-Inbound-Bongkar-Truk-Putaway-SSCC.md) |
| 05 | **MT-05** | **Protokol e-BAP Digital Selisih/Kerusakan Bongkar & Isolasi Karantina Otomatis** | Konsol/HMI Lantai | P0 | [Main-Task-05](Main-Task-05-Protokol-eBAP-Digital-Selisih-Karantina.md) |
| 06 | **MT-06** | **Stasiun Outbound Wave Picking & Optimasi Rute Lorong (S-Shape Routing)** | Konsol/HMI Lantai | P0 | [Main-Task-06](Main-Task-06-Stasiun-Outbound-Wave-Picking-S-Shape.md) |
| 07 | **MT-07** | **Stasiun Packing QC, Verifikasi Barcode 100%, & Cetak Resi Pengiriman** | Konsol/HMI Lantai | P0 | [Main-Task-07](Main-Task-07-Stasiun-Packing-QC-Cetak-Resi.md) |
| 08 | **MT-08** | **Stasiun Dispatch, Staging Muat Armada, & Jalur Pintas Fast-Track Cross-Docking** | Konsol/HMI Lantai | P0 | [Main-Task-08](Main-Task-08-Stasiun-Dispatch-Staging-Cross-Docking.md) |
| 09 | **MT-09** | **Dashboard SLA Operasional Lantai & Monitoring Utilisasi Dermaga Real-Time** | Web & HMI Lantai | P0 | [Main-Task-09](Main-Task-09-Dashboard-SLA-Lantai-Monitoring-Dermaga.md) |
| 10 | **MT-10** | **Kontrol Mutu FEFO Terpusat & Fitur Darurat Batch Freeze Kill-Switch** | Web PPIC | P0 | [Main-Task-10](Main-Task-10-Kontrol-Mutu-FEFO-Batch-Freeze-Kill-Switch.md) |
| 11 | **MT-11** | **Peta Logistik Nasional 38 Gudang Provinsi & Monitoring Early Warning DOI** | Web PPIC | P0 | [Main-Task-11](Main-Task-11-Peta-Logistik-38-Gudang-DOI-Alert.md) |
| 12 | **MT-12** | **Mutasi Antar-Gudang (STO Antarpulau) & Pelacakan Armada In-Transit Maritim** | Web PPIC | P0 | [Main-Task-12](Main-Task-12-Mutasi-Antar-Gudang-STO-Antarpulau.md) |
| 13 | **MT-13** | **Rekonsiliasi Blind Stock Opname & Alur Persetujuan Bertingkat Write-Off** | Web PPIC & Lantai | P1 | [Main-Task-13](Main-Task-13-Rekonsiliasi-Blind-Stock-Opname-Write-Off.md) |
| 14 | **MT-14** | **Submenu Manajemen Stok Terintegrasi (Multi-Bin Status Allocation & Audit Trail)** | Web PPIC | P0 | [Main-Task-14](Main-Task-14-Submenu-Stok-Multi-Bin-Audit-Trail.md) |

---

## 4. Rincian Ringkas Cakupan Setiap Main Task

### MT-01: Fondasi Platform, Autentikasi Terpadu, & Matriks Otorisasi Peran (RBAC)
- Autentikasi sesi JWT dengan masa aktif sesuai shift kerja.
- Penegakan matriks RBAC untuk 8 peran pengguna (Checker, Picker/Packer, Dispatcher, Spv Gudang, PPIC Planner, Tim Mutu QC, Manager SCM, SuperAdmin).
- Manajemen akun, penugasan lokasi gudang tugas, dan proteksi anti-lockout SuperAdmin.

### MT-02: Master Data Produk FMCG, Barcode GS1, & Hierarki Kemasan Multi-UoM
- Katalog master SKU produk jadi FMCG dengan kode barcode GS1 EAN-13.
- Konfigurasi konversi bertingkat 4 level: 1 Pallet = X Karton = Y Pack = Z Pcs (dengan batas berat dan tumpukan maksimum).
- Aturan ambang batas sisa umur simpan (min. 75% RSL Modern Trade vs min. 50% General Trade).

### MT-03: Master Layout Fisik Gudang & Manajemen Bin Rak 38 Hub Provinsi
- Konfigurasi profil 38 hub provinsi (kapasitas kubikasi m3, kapasitas pallet, alamat, dan penanggung jawab regional).
- Struktur koordinat penomoran rak terstandar: `Aisle-Column-Level-Bin` (contoh: `A-01-02-B`).
- Zonasi area rak: Fast Moving, Slow Moving, Cold Storage, Staging Area, Dock Bay, dan Bin Karantina Rusak.

### MT-04: Stasiun Inbound Bongkar Truk Pabrik & Putaway Pallet SSCC
- Pemilihan nomor Advance Shipping Notice (ASN) atau Surat Jalan Pabrik.
- Validasi barcode pallet tag SSCC-18 dan karton dengan toleransi latensi scan <= 300 ms.
- Algoritma rekomendasi penempatan rak (putaway) ke bin kosong terdekat yang kompatibel.

### MT-05: Protokol e-BAP Digital Selisih/Kerusakan Bongkar & Isolasi Karantina Otomatis
- Pencatatan kuantitas selisih (kurang kirim/lebih kirim) dan barang cacat fisik (basah/pecah/sobek) saat proses unloading.
- Kamera digital wajib minimal 1 foto bukti fisik kerusakan barang dan foto segel boks truk.
- Pemindahan otomatis kuantitas rusak ke `BIN-QUARANTINE-01` dan penerbitan berkas e-BAP PDF berformat legal dengan tanda tangan digital 3 pihak (Checker, Supir Truk, Supervisor).

### MT-06: Stasiun Outbound Wave Picking & Optimasi Rute Lorong (S-Shape Routing)
- Konsolidasi sejumlah Delivery Order (DO) ke dalam satu batch Picking Wave.
- Pembuatan daftar petik digital pada handheld scanner dengan urutan rak teroptimasi pola huruf S (S-Shape Routing).
- Validasi pemindaian ganda: Scan Barcode Bin Rak -> Scan Barcode SKU sebelum item diverifikasi terambil, serta alur penanganan Short-Pick.

### MT-07: Stasiun Packing QC, Verifikasi Barcode 100%, & Cetak Resi Pengiriman
- Pemeriksaan meja stasiun packing dengan pemindaian 100% item fisik terhadap pesanan penjualan.
- Integrasi timbangan digital untuk verifikasi bobot koli terhadap estimasi master data berat.
- Pembukaan otomatis tombol cetak label resi kurir pengiriman dan Surat Jalan setelah verifikasi sukses.

### MT-08: Stasiun Dispatch, Staging Muat Armada, & Jalur Pintas Fast-Track Cross-Docking
- Manajemen dermaga muat (Dock Bay Outbound 1-6) dan staging area per rute ekspedisi.
- Scan validasi muat boks kendaraan untuk mencegah salah muat koli ke armada berbeda.
- Jalur pintas Fast-Track Cross-Docking: pengalihan pallet dari dermaga inbound langsung ke outbound untuk order prioritas tinggi tanpa masuk rak penyimpanan.
- Penerbitan manifes serah terima muatan kendaraan dengan tanda tangan supir.

### MT-09: Dashboard SLA Operasional Lantai & Monitoring Utilisasi Dermaga Real-Time
- Visualisasi beban kerja dermaga inbound dan outbound, status antrean truk, dan waktu tunggu dermaga.
- Pemantauan throughput kecepatan pemenuhan (koli/jam) staf gudang per shift.
- Indikator peringatan dini keterlambatan SLA (merah saat antrean mendekati ambang batas demurrage armada).
- Penanganan visual multi-state (Empty State, Loading Skeleton, Error State, Offline Notification).

### MT-10: Kontrol Mutu FEFO Terpusat & Fitur Darurat Batch Freeze Kill-Switch
- Matriks alokasi FEFO otomatis berbasis tanggal kedaluwarsa terdekat (`Expired Date`).
- Validasi otomatis sisa masa simpan (RSL) saat reservasi stok pesanan.
- Tombol Darurat Batch Freeze Kill-Switch: pembekuan serentak nomor batch tercemar di 38 gudang provinsi dalam waktu <= 5 detik, mengunci batch dari proses pick/pack/mutasi.

### MT-11: Peta Logistik Nasional 38 Gudang Provinsi & Monitoring Early Warning DOI
- Peta sebaran spasial Indonesia dengan indikator visual kesehatan stok: Merah (DOI < Lead Time + 3 hari), Hijau (Optimal), Kuning (Overstock).
- Modal profil komprehensif gudang cabang (kapasitas m3, nilai aset persediaan, total SKU, antrean armada).
- Algoritma proyeksi tanggal kehabisan stok (Stockout Date Projection) berbasis konsumsi harian 30 hari terakhir.

### MT-12: Mutasi Antar-Gudang (STO Antarpulau) & Pelacakan Armada In-Transit Maritim
- Pembuatan dokumen STO untuk penyeimbangan stok overstock ke cabang yang kritis.
- Alur mutasi status saldo stok: `Available` -> `Allocated for Transfer` -> `In-Transit` -> `Received`.
- Pelacakan armada laut (Tol Laut Kontainer Pelni/Meratus) dan darat FTL dengan alert deviasi keterlambatan ETA > 24 jam.

### MT-13: Rekonsiliasi Blind Stock Opname & Alur Persetujuan Bertingkat Write-Off
- Penjadwalan sesi opname Cycle Count berkala atau opname Wall-to-Wall tahunan.
- Layar pemindaian Blind Count: petugas lapangan hanya melihat bin dan nama produk tanpa angka sistem untuk mencegah manipulasi.
- Penguncian bin sementara (`Opname Locked`) selama proses audit berjalan.
- Alur persetujuan selisih stok (Write-Off / Write-On) berjenjang: Supervisor (< Rp 500rb), Branch Manager (Rp 500rb - 5jt), Direktur SCM (> Rp 5jt).

### MT-14: Submenu Manajemen Stok Terintegrasi (Multi-Bin Status Allocation & Audit Trail)
- Buku besar pergerakan inventaris per bin rak: Available, Allocated, In-Transit, On-Hold, Quarantine.
- Penelusuran silsilah batch secara menyeluruh (asal kedatangan pabrik, histori pergerakan bin, hingga nomor faktur penjualan).
- Fasilitas penyesuaian status manual terotorisasi dengan pencatatan alasan wajib dan jejak audit permanen.

---

*Langkah berikutnya: Memilih salah satu Main Task dari daftar di atas untuk disusun secara mendalam dalam format terperinci (Expected Result, Prasyarat, User Journey, dan Acceptance Criteria terperinci per area UI).*

