# Main Task 07: Konsol Lantai - Stasiun Packing QC, Verifikasi Barcode 100%, dan Cetak Resi Pengiriman

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Frame 02 Lantai `Stasiun Outbound: Pick & Pack` [Node ID: `v1VlzV`], area Meja Stasiun Packing QC, Verifikasi Pemindaian Item, dan Pencetakan Resi/Surat Jalan)  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 H-02, Bagian 3.1 Epic 5, Bagian 3.3 Data Model `OutboundWave`, `DeliveryOrder`, `ShippingLabel`)  

---

## Expected Result
Petugas Pengemas (Packer QC) di Stasiun Kerja Meja Packing dapat memverifikasi keakuratan fisik barang hasil petik terhadap dokumen Delivery Order (DO) dengan pemindaian barcode 100% per unit kemasan (*100% Item-Level Barcode Verification*), mengintegrasikan timbangan digital otomatis (*Digital Scale Integration*) untuk memvalidasi bobot aktual koli terhadap batas toleransi deviasi estimasi berat master produk (+/- 3.0%), mendeteksi salah ambil barang atau kelebihan/kekurangan item secara seketika, mengemas produk ke dalam kardus pengiriman berstandar logistik FMCG, serta secara otomatis mencetak Label Resi Ekspedisi (Shipping Label ber-barcode kurir) dan Surat Jalan Pengiriman (Delivery Note) tanpa dialog peramban (*Silent Thermal Printing*). Sistem ini mengeliminasi tingkat kesalahan pengiriman (*shipping error rate*) dari baseline 5.8% menjadi di bawah 0.2% dan mencegah penolakan paket akibat perbedaan berat oleh kurir ekspedisi 3PL.

---

## Prasyarat
- Pengguna telah berhasil login ke sistem menggunakan akun dengan peran **`Picker / Packer Outbound`** untuk eksekusi stasiun meja packing (**MT-01**).
- Modul Master Produk Multi-UoM (**MT-02**) telah mendefinisikan barcode GS1 EAN-13, barcode karton ITF-14, bobot bersih, dan bobot kotor per satuan kemasan.
- Dokumen Picking Wave (**MT-06**) telah selesai dipetik dan diserahterimakan ke meja stasiun packing dengan status `READY_FOR_QC_PACKING`.
- Perangkat keras stasiun meja packing aktif: PC Touchscreen, Hands-Free Barcode Scanner Zebra DS9308, Timbangan Digital USB/Serial, dan Thermal Label Printer Zebra ZD421/ZT411 (stiker 100 x 150 mm).

---

## User Journey
- `Packer QC` login pada terminal PC Meja Packing QC (`Frame 02 - v1VlzV`), sistem secara otomatis mengaitkan sesi kerja dengan stasiun meja terkait (misal: `Meja Stasiun Packing QC 02`).
- Packer memindai barcode stiker troli wave yang diserahkan oleh picker, atau memilih nomor Delivery Order (DO) dari daftar antrean meja kerja.
- Layar konsol menampilkan daftar pesanan penjualan: Nama Pelanggan / Toko Penerima, Kurir Ekspedisi Pengangkut, Daftar SKU, Nomor Batch, Jumlah Target, dan Kolom Kuantitas Terverifikasi (`0 / Target`).
- Packer mengambil karton/pack produk satu per satu dari troli lalu melewatkannya di depan pemindai *hands-free barcode scanner*.
- Setiap barcode yang terbaca valid membunyikan nada bip konfirmasi (*Success Beep*), angka kuantitas terverifikasi bertambah, dan bar progres hijau naik secara instan (< 250 ms).
- Jika Packer memindai SKU yang tidak ada dalam pesanan atau memindai barang melebihi kuantitas target, sistem membunyikan alarm nada rendah (*Error Alarm*) dan menampilkan pop-up modal merah penolakan.
- Setelah seluruh item untuk satu kardus selesai dimasukkan, Packer menempatkan kardus boks di atas timbangan digital meja.
- Timbangan digital secara otomatis mengirimkan angka berat aktual (misal: `14.85 kg`) ke aplikasi WMS; sistem memvalidasi apakah berat berada dalam batas toleransi aman (+/- 3.0%).
- Jika berat valid, tombol cetak label aktif; Packer menekan tombol cetak (atau menginjak pedal kaki *foot switch*).
- Printer termal meja secara instan mencetak Label Resi Ekspedisi dan Label Koli; Packer menempelkan label resi pada kardus dan menyegel sambungan kardus menggunakan lakban pengaman.
- Setelah seluruh koli dari DO selesai dikemas, sistem mencetak dokumen Surat Jalan Pengiriman (Delivery Note) rangkap 3 pada printer laser dan memperbarui status DO menjadi `PACKED_READY_FOR_DISPATCH`.

---

## Acceptance Criteria:

**A. Antarmuka Konsol Meja Stasiun Packing QC (`Frame 02 - v1VlzV`)**
1. Header stasiun kerja menampilkan:
   - Identitas Meja: Nama Meja Packing (contoh: `STATION-QC-02`).
   - Identitas Petugas: Nama Packer dan NIK bertugas.
   - Identitas Pesanan Aktif: Nomor DO, Nama Pelanggan / Outlet Penerima, Kota Tujuan, dan Nama Ekspedisi 3PL Pengangkut.
2. Tabel verifikasi item pesanan:
   - Kolom `Foto Produk`: gambar miniatur visual produk kemasan.
   - Kolom `Kode SKU & Nama Produk`: teks lengkap SKU beserta varian kemasannya.
   - Kolom `Nomor Batch Wajib`: nomor batch alokasi FEFO yang wajib dipindai.
   - Kolom `Target Kuantitas`: angka jumlah karton/pack yang harus dipenuhi.
   - Kolom `Kuantitas Terverifikasi`: angka terhitung scan real-time berukuran font besar (contoh: `8 / 8 Ktn`).
   - Kolom `Status Item`: badge warna kuning *"Menunggu Scan"* berubah menjadi hijau dengan ikon centang *"Selesai 100%"*.
3. Bar progres pemenuhan pesanan di bagian atas tabel menampilkan akumulasi persentase koli terverifikasi terhadap total pesanan (contoh: `24 / 24 Item (100%)`).

**B. Validasi Pemindaian Barcode 100% Item Fisik (Zero-Tolerance Scan)**
1. Pemindaian satuan kemasan fisik:
   - Operator memindai barcode kemasan karton luar (ITF-14 / GS1-128) atau barcode kemasan eceran pack (GS1 EAN-13).
   - Sistem memvalidasi kecocokan kode barcode, nomor batch, dan tanggal kedaluwarsa secara instan.
2. Pencegahan pemindaian berlebih (*Over-Scanning Prevention*):
   - Jika suatu SKU telah terpenuhi 100% (misal target 5 karton dan telah terpindai 5 karton), pemindaian karton ke-6 pada SKU yang sama ditolak keras oleh sistem:
     * Terminal membunyikan alarm error nada rendah.
     * Layar menampilkan pop-up modal merah: *"Kuantitas Berlebih: Item [Nama SKU] sudah lengkap (5/5). Jangan masukkan barang lagi!"*
3. Waktu respons validasi pemindaian barcode dari scanner ke layar konsol wajib **<= 250 ms** per scan.

**C. Integrasi Timbangan Digital & Toleransi Deviasi Bobot Koli**
1. Pembacaan data timbangan:
   - Aplikasi membaca data bobot timbangan digital meja secara berkelanjutan (*continuous live-weight stream*) melalui koneksi USB Virtual COM / Serial.
   - Kartu timbangan pada layar menampilkan:
     * `Berat Terbaca Timbangan`: angka berat aktual dalam kilogram hingga 2 digit desimal (contoh: `14.85 kg`).
     * `Estimasi Berat Standar`: angka teoritis terhitung dari berat master SKU ditambah berat tara kardus kosong (0.35 kg).
2. Batas toleransi deviasi berat:
   - Sistem menerapkan batas toleransi deviasi maksimal **+/- 3.0%**:
     * Batas Bawah Bobot: $\text{Estimasi Berat} \times 0.97$.
     * Batas Atas Bobot: $\text{Estimasi Berat} \times 1.03$.
   - **Kondisi Lolos Toleransi:** jika berat aktual berada dalam rentang batas bawah sampai batas atas, layar menampilkan badge hijau *"BOBOT VALID"* dan tombol cetak label menjadi aktif (*enabled*).
   - **Kondisi Gagal Toleransi:** jika berat aktual lebih ringan atau lebih berat dari batas toleransi, layar menampilkan badge merah berkedip *"DEVIASI BERAT TERDETEKSI"* dan tombol cetak label terkunci otomatis (*disabled*).

**D. Fitur Otorisasi Override Selisih Berat oleh Supervisor**
1. Tombol `Override Selisih Berat (Supervisor)`:
   - Ditampilkan hanya jika berat koli gagal lolos toleransi.
   - Menekan tombol membuka dialog otorisasi PIN: Supervisor Gudang memasukkan PIN 6 digit dan memilih alasan deviasi (contoh: *"Kelembaban Karton Musim Hujan"*, *"Penyisipan Brosur Promosi Resmi"*).
   - Setelah PIN valid, sistem membuka kunci tombol cetak resi dan mencatat tindakan override ke dalam audit log.

**E. Pencetakan Otomatis Label Resi Ekspedisi & Label Koli (Direct Thermal Print)**
1. Format stiker label resi pengiriman (ukuran 100 x 150 mm) memuat:
   - Barcode Nomor Resi Pengiriman (Code 128 / GS1-128 / PDF417 kurir 3PL).
   - Logo Perusahaan Ekspedisi (Npiping Logistics Fleet, J&T Cargo, dll.).
   - Data Pengirim (Hub Cabang Gudang) dan Data Penerima (Nama Toko / Outlet, Alamat, Kota, Nomor Telepon).
   - Nomor Delivery Order dan Nomor Surat Jalan.
   - Nomor Koli Bertingkat (contoh: *Koli 1 dari 2*, *Koli 2 dari 2*).
   - Berat Aktual Terverifikasi Timbangan (contoh: *14.85 kg*).
2. Perintah cetak dikirimkan langsung ke printer Zebra ZD421/ZT411 via protokol cetak nirkabel (*Direct Raw Socket ZPL*) tanpa memunculkan dialog print browser.
3. Tombol `Cetak Ulang Label Terakhir`:
   - Mewajibkan pemilihan alasan cetak ulang: *"Kertas Macet (Paper Jam)"*, *"Pita Ribbon Pudar"*, *"Label Sobek"*.
   - Sistem membubuhkan teks penanda kecil `[SALINAN / REPRINT]` pada label baru.

**F. Penanganan Pesanan Multi-Koli (Split Box / Multi-Package Shipment)**
1. Tombol `Tutup Box 1 & Lanjut Box Berikutnya`:
   - Digunakan untuk pesanan bervolume besar yang membutuhkan lebih dari 1 kardus pengiriman.
   - Menekan tombol mencetak label untuk `Koli 1 dari [N]` dan membuka kontainer virtual `Box 2`.
   - Packer melanjutkan pemindaian sisa barang pesanan ke dalam boks kedua.
2. Setiap boks memiliki label nomor resi master yang sama dengan sub-nomor koli berurutan (contoh: `RESI-98401-K01`, `RESI-98401-K02`).

**G. Pencetakan Surat Jalan (Delivery Note) & Pembaruan Status Saldo**
1. Setelah koli terakhir selesai dicetak:
   - Sistem secara otomatis mencetak dokumen Surat Jalan resmi rangkap 3 berformat A4 pada printer laser meja: Lembar 1 untuk Toko Penerima, Lembar 2 untuk Ekspedisi, Lembar 3 untuk Arsip Gudang.
2. Status dokumen Delivery Order (DO) otomatis berubah menjadi `PACKED_READY_FOR_DISPATCH`.
3. Status persediaan di tabel database berubah dari `Allocated` menjadi `Packed in Staging`.
4. Kecepatan kerja pengemasan operator (koli/jam) dicatat dan dikirimkan ke Dashboard SLA Lantai (**MT-09**).

---

## Catatan
- Jika saat pengemasan ditemukan produk bocor, retak, atau karton robek, Packer menekan tombol `Lapor Barang Rusak di Packing`; sistem membatalkan item tersebut dari DO, memicu tugas pengambilan pengganti darurat (*Urgent Replenishment*) dari rak gudang, dan memindahkan produk rusak ke area karantina.
- Setiap kardus yang telah berstiker resi wajib disegel lakban pengaman (*security packing tape*) pola huruf H (tengah dan kedua sisi samping kardus) sebelum dipindahkan ke area Staging Dispatch (**MT-08**).
