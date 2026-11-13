# Main Task 09: Konsol Lantai & Web PPIC - Dashboard SLA Operasional Lantai dan Monitoring Utilisasi Dermaga Real-Time

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 01 Lantai `Dashboard Lantai & Antrean SLA` [Node ID: `h7q5cf`] & Frame 10 `UI States: Empty, Loading, Error` [Node ID: `K2AQS`])  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 H-01 & H-04, Bagian 3.1 Epic 4 & Epic 5, Bagian 3.4 Non-Functional Requirements)  

---

## Expected Result
Supervisor Gudang Cabang, Koordinator Dermaga Inbound/Outbound, serta Pimpinan Logistik dapat memantau seluruh aktivitas operasional fisik lantai gudang secara real-time melalui layar dashboard visual terpadu (*Operations Control Tower*). Dashboard ini menyajikan performa pencapaian SLA bongkar-muat (*Dock-to-Stock SLA* <= 90 menit per truk FTL 24 Pallet), pemantauan okupansi pintu dermaga (*Live Dock Bay Matrix 01-06*), deteksi dini risiko denda keterlambatan armada truk (*Demurrage Early Warning Alert*), throughput pemungutan dan pengemasan per stasiun kerja (*Hourly Picking & Packing Throughput*), serta panel peringatan deviasi kritis (antrean mendekati batas waktu cut-off kurir atau dokumen e-BAP yang tertahan). Seluruh antarmuka dilengkapi mekanisme penanganan visual multi-state (*Empty State*, *Skeleton Loading*, *Network Error*, dan *Local Offline Banner*) guna menjamin keandalan visual di lingkungan operasional dermaga yang bergerak cepat.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Supervisor Gudang Cabang`** untuk akses dashboard lokal cabangnya, atau **`National Supply Chain Manager`** dan **`SuperAdmin`** untuk akses pemantauan lintas cabang (**MT-01**).
- Modul eksekusi operasional lantai gudang telah aktif mengirimkan event transaksi: Inbound Receiving (**MT-04**), e-BAP Karantina (**MT-05**), Wave Picking (**MT-06**), Packing QC (**MT-07**), dan Dispatch Handover (**MT-08**).
- Layanan pengiriman telemetri langsung (*live streaming*) aktif pada server backend untuk memperbarui tampilan tanpa memuat ulang peramban.
- Layar monitor TV dinding beresolusi minimal Full HD (1920 x 1080) terpasang di pos pengawas dermaga gudang.

---

## User Journey
- `Supervisor Gudang` membuka `Dashboard Lantai` (`Frame 01 Lantai - h7q5cf`) pada PC pengawas atau monitor dinding sentral dermaga.
- Sistem memuat data telemetri real-time: menampilkan 4 kartu KPI utama (Persentase Kepatuhan SLA Bongkar Inbound, Throughput Petik/Packing Rata-rata, Tingkat Keterisian Dermaga, dan Total Truk Antre).
- Supervisor melihat visualisasi 6 pintu dermaga inbound dan 4 pintu dermaga outbound dengan status warna dinamis (Hijau = Normal, Kuning = Peringatan > 60 menit, Merah = Deviasi Melebihi 90 Menit).
- Saat proses bongkar truk FTL di `Dock Inbound 02` telah berjalan selama 78 menit (mendekati batas maksimal 90 menit), indikator dermaga berubah menjadi oranye berkedip dan panel deviasi memunculkan alert darurat: *"PERINGATAN DEMURRAGE: Dock Inbound 02 berpotensi terlambat! Segera alokasikan operator forklift tambahan."*
- Supervisor menekan tombol `Alokasikan Bantuan` untuk mengarahkan forklift cadangan mempercepat pembongkaran.
- Supervisor meninjau tabel produktivitas stasiun kerja: memantau kecepatan koli per jam dari Meja Packing QC 01 sampai 08 dan picker aktif di lorong rak.
- Jika terjadi gangguan jaringan Wi-Fi lokal gudang, antarmuka secara halus menampilkan `Offline State Banner` (`Frame 10 - K2AQS`) di bagian atas layar tanpa membekukan tampilan (*no blank screen crash*), dan otomatis menyinkronkan data kembali saat koneksi pulih.

---

## Acceptance Criteria:

**A. Kartu Metrik Utama Operasional Lantai (`Frame 01 Lantai - h7q5cf`)**
1. Bagian atas dashboard menampilkan 4 kartu rangkuman KPI utama:
   - **Kartu 1 - SLA Inbound Dock-to-Stock Compliance (%):**
     * Menampilkan persentase armada truk inbound yang selesai dibongkar dan di-putaway dalam batas waktu standar `<= 90 menit`.
     * Target: `>= 95.0%`.
     * Pewarnaan badge: Hijau (`>= 95%`), Kuning (`85% - 94.9%`), Merah (`< 85%`).
   - **Kartu 2 - SLA Outbound Fulfillment Compliance (%):**
     * Menampilkan persentase Delivery Order yang berhasil dikemas dan dimuat sebelum batas waktu cut-off armada penjemput.
     * Target: `>= 99.0%`.
   - **Kartu 3 - Rata-rata Throughput Pick & Pack:**
     * Menampilkan teks angka besar akumulasi koli yang berhasil diproses per jam kerja berjalan (contoh: `420 Koli/Jam`).
     * Dilengkapi grafik garis mini (*sparkline*) tren fluktuasi per jam per shift.
   - **Kartu 4 - Utilisasi Pintu Dermaga (Dock Utilization Rate):**
     * Menampilkan rasio pintu dermaga yang sedang terisi terhadap total pintu fisik tersedia (contoh: `7 / 10 Dock Terpakai (70%)`).

**B. Matriks Status Dermaga Real-Time (Live Dock Bay Matrix 01 s/d 06)**
1. Grid Dermaga Inbound (Dock 01 sampai Dock 06):
   - Menampilkan Nomor Pintu Dermaga (contoh: `DOCK INBOUND 02`).
   - Nomor Polisi Truk, Nama Supir Armada, dan Jenis Armada (Wingbox / Tronton / CDD).
   - Timer Durasi Berjalan Real-Time (format `HH:mm:ss`).
   - Pewarnaan Batas Waktu Bongkar:
     * **Hijau:** Durasi berjalan `< 60 Menit` (Kondisi Ideal).
     * **Kuning:** Durasi berjalan `60 - 89 Menit` (Peringatan Kritis Keterlambatan).
     * **Merah Berkedip:** Durasi berjalan `>= 90 Menit` (Pelanggaran Batas SLA & Risiko Denda Demurrage).
   - Progress bar horizontal kuantitas palet terbongkar (contoh: `16 / 24 Pallet - 67%`).
2. Grid Dermaga Outbound (Dock 01 sampai Dock 04):
   - Menampilkan Nomor Pintu Dermaga Outbound.
   - Nama Vendor Ekspedisi 3PL Pengangkut (Npiping Fleet, J&T Cargo, dll.).
   - Jadwal Batas Cut-Off Keberangkatan Kurir (contoh: *Cut-Off 15:30 WIB*).
   - Countdown Timer hitung mundur menuju batas cut-off.
   - Progress bar jumlah koli dimuat vs total koli manifes (contoh: `180 / 200 Koli`).

**C. Tabel Produktivitas Stasiun Kerja (Workstation Live Throughput)**
1. Monitoring Meja Stasiun Packing QC:
   - Menampilkan daftar meja packing aktif (`STATION-QC-01` sampai `STATION-QC-08`):
     * Kolom: Nomor Meja, Nama Packer (NIK), Status Stasiun (`AKTIF`, `ISTIRAHAT`, `OFFLINE`), Jumlah Koli Selesai, dan Kecepatan Rata-rata (*Koli/Jam*).
     * Baris stasiun dengan throughput tertinggi diberikan highlight bintang hijau (*Top Performer*), sedangkan stasiun dengan kecepatan < 40 koli/jam diberikan highlight kuning evaluasi.
2. Monitoring Pemungutan Lorong Rak (Wave Picking Floor Status):
   - Menampilkan daftar batch wave yang sedang berjalan di lorong rak:
     * Kolom: Nomor Wave, Nama Picker, Lorong Rak Terkini (misal: *Aisle C*), Sisa Titik Bin Petik, dan Estimasi Selesai.

**D. Panel Peringatan Deviasi & Antrean Tertahan (Bottleneck Alert Feed)**
1. Kotak notifikasi kartu peringatan otomatis di sisi kanan dashboard memunculkan:
   - `ALERT DEMURRAGE RISK`: proses pembongkaran truk inbound telah melampaui 75 menit dan progres belum mencapai 80%.
   - `ALERT e-BAP PENDING`: terdapat Berita Acara Kerusakan/Selisih Inbound (**MT-05**) yang belum disetujui Supervisor lebih dari 30 menit.
   - `ALERT STAGING BOTTLENECK`: area lantai Staging Outbound melebihi kapasitas okupansi 80%.
   - `ALERT CUT-OFF RISK`: pesanan prioritas belum selesai dikemas sementara waktu cut-off armada kurir tersisa kurang dari 45 menit.
2. Setiap kartu peringatan memiliki tombol aksi cepat:
   - Tombol `Alokasikan Bantuan`: membuka modal penugasan operator forklift atau picker tambahan.
   - Tombol `Buka Dokumen`: langsung membuka dokumen e-BAP atau DO terkait untuk tindakan persetujuan.

**E. Layar Status Data Kosong (Empty State - `Frame 10 - K2AQS`)**
1. Ditampilkan saat pergantian shift atau ketika belum ada jadwal kedatangan truk dan pesanan aktif:
   - Menampilkan ilustrasi grafis dermaga bersih dan tenang.
   - Judul Teks: *"Belum Ada Aktivitas Dermaga"*.
   - Deskripsi Teks: *"Seluruh pintu dermaga inbound dan outbound saat ini berada dalam kondisi kosong dan siap menerima armada baru."*
   - Tombol aksi: `Lihat Jadwal Inbound Hari Ini` dan `Buat Picking Wave Baru`.

**F. Layar Status Memuat Data Animasi Shimmer (Skeleton Loading State)**
1. Ditampilkan saat komponen halaman pertama kali dibuka atau saat kalkulasi ulang:
   - Seluruh kartu KPI, kotak sel dock, dan baris tabel menampilkan blok abu-abu beranimasi redup berkedip (*shimmering skeleton animation*).
   - Ukuran kerangka skeleton persis mengikuti dimensi komponen akhir untuk mencegah pergeseran tata letak visual (*Zero Layout Shift*).
   - Dilarang keras memunculkan layar putih kosong (*blank screen*).

**G. Layar Status Gagal Jaringan Server (Error State dengan Retry)**
1. Ditampilkan jika layanan backend telemetri mengalami kegagalan respons (HTTP 500 / 503):
   - Menampilkan ilustrasi grafis kabel jaringan terputus.
   - Pesan Error Manusiawi: *"Gagal Memuat Data Telemetri Dermaga: Server sedang mengalami kendala jaringan atau pemeliharaan."*
   - Tombol aksi primer `Coba Hubungkan Ulang (Retry)` dan tombol sekunder `Laporkan Kendala ke Tim IT`.

**H. Banner Peringatan Jaringan Terputus Melayang (Offline State Banner)**
1. Muncul sebagai pita peringatan melayang (*floating alert bar*) berwarna oranye di sisi paling atas layar:
   - Teks Pesan: *"Perhatian: Koneksi Jaringan Gudang Terputus. Menampilkan data cache lokal terakhir pukul [HH:mm:ss]. Sistem akan otomatis memperbarui tampilan saat koneksi pulih kembali."*
   - Layar tetap menampilkan data terakhir yang berhasil diterima (*stale data*) tanpa menghentikan tampilan jam operasional.

---

## Catatan
- Dashboard dilengkapi tombol pintas *Toggle Full-Screen (F11)* yang menyembunyikan sidebar navigasi dan header peramban agar optimal ditampilkan pada monitor TV dinding dermaga (*Wall Display Kiosk Mode*).
- Untuk monitor TV industri yang menyala terus menerus 24 jam, sistem menyertakan fitur mikro-pergeseran elemen (*pixel shifting*) sebesar 1-2 pixel setiap 10 menit guna mencegah kerusakan panel monitor (*screen burn-in*).
