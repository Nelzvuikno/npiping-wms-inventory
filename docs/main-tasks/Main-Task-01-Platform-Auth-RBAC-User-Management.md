# Main Task 01: Aplikasi Web & Konsol Lantai - Autentikasi Pengguna, Manajemen Pengguna Terpusat, dan Otorisasi Peran (RBAC)

**Referensi Desain Kanvas:** [Gudang.pen](/home/npiping/.pencil/documents/165bde84-6e55-4c29-8135-ffcca90fb97a/Gudang.pen) (Komponen Header Topbar, Sidebar Navigasi PPIC & Lantai, Modal Profil Akun, Halaman Manajemen Pengguna, Modal Tambah Pengguna, Drawer Detail Pengguna)  
**Referensi Spesifikasi:** [PRD-Inventory-WMS-FMCG.md](../../PRD-Inventory-WMS-FMCG.md) (Bagian 2 F-17, Bagian 3.1 Epic 1 & 4, Bagian 3.2 Matriks RBAC)  

---

## Expected Result
Pengguna sistem dapat melakukan proses masuk (login) ke portal Npiping WMS sesuai perannya melalui antarmuka Web Portal PPIC (menggunakan email/username dan kata sandi) atau Konsol/Handheld Scanner Lantai Gudang (menggunakan NIK dan PIN numerik 6 digit atau pemindaian kartu ID badge). Pengguna dengan peran `SuperAdmin` dapat mengelola daftar akun personel, mengatur hak akses 8 peran RBAC (`Checker Inbound`, `Picker / Packer Outbound`, `Koordinator Dispatch`, `Supervisor Gudang Cabang`, `PPIC Logistics Planner`, `Quality Control (QC) Specialist`, `National Supply Chain Manager`, dan `SuperAdmin`), menetapkan gudang penugasan (*Assigned Warehouse*), serta melakukan reset kata sandi atau PIN secara terpusat. Pembatasan akses ini menjamin isolasi data persediaan antar-cabang provinsi dan menjaga keutuhan penelusuran identitas pada seluruh riwayat audit transaksi logistik.

---

## Prasyarat
- Database PostgreSQL berada dalam kondisi aktif dan tabel `User`, `Warehouse`, `DeviceTerminal`, serta `SecurityAuditLog` telah terpasang.
- Minimal 1 akun bawaan dengan peran **`SuperAdmin`** telah terdaftar di database untuk inisialisasi awal.
- Master data 38 gudang distribusi provinsi telah terdaftar dalam sistem untuk kebutuhan penugasan lokasi kerja personel.

---

## User Journey
- `Pengguna Web PPIC` mengakses tautan portal WMS melalui peramban web desktop, melihat halaman login, memasukkan username/email dan kata sandi, lalu menekan tombol `Masuk ke Portal PPIC`.
- Sistem memvalidasi kredensial pengguna; jika valid, sistem mengarahkan pengguna ke halaman awal sesuai hak akses perannya (PPIC Planner ke Peta 38 Gudang, QC Specialist ke Matriks FEFO, SCM Manager ke Dashboard Eksekutif).
- `Operator Lantai Gudang` (Checker, Picker, Dispatcher) mengaktifkan terminal handheld scanner atau konsol dermaga, memindai barcode kartu ID badge atau memasukkan NIK dan PIN 6 digit pada keypad virtual layar sentuh.
- Sistem memvalidasi kecocokan NIK, PIN, dan keterikatan perangkat scanner pada gudang fisik bersangkutan, lalu membuka stasiun kerja operasional lantai yang sesuai.
- `SuperAdmin` membuka menu `Konfigurasi Sistem -> Manajemen Pengguna` pada sidebar kiri Aplikasi Web untuk melihat daftar seluruh akun personel.
- `SuperAdmin` menggunakan kolom pencarian dan filter gudang/peran untuk menyaring daftar pengguna yang tampil pada tabel.
- Untuk mendaftarkan personel baru, `SuperAdmin` menekan tombol `+ Tambah Akun Baru`, mengisi formulir data personel, memilih peran RBAC, menentukan gudang penugasan, lalu menekan tombol `Simpan Akun Pengguna`.
- Sistem menyimpan akun baru dan menampilkan modal pop-up kredensial awal sekali pakai (Kata Sandi Sementara atau PIN 6 Digit) untuk diserahkan kepada personel bersangkutan.
- Untuk memeriksa informasi akun, `SuperAdmin` mengklik baris pengguna pada tabel untuk membuka panel geser kanan (*drawer*) `Detail Pengguna`.
- Dari panel `Detail Pengguna`, `SuperAdmin` dapat mengedit informasi personel atau menekan tombol `Reset Kredensial` untuk membatalkan akses lama dan menerbitkan kredensial sementara baru.

---

## Acceptance Criteria:

**A. Halaman Login Web Portal PPIC**
1. Halaman login Web Portal PPIC menampilkan komponen:
   - Kolom input `Username atau Email`: placeholder *"Masukkan username atau email resmi..."*, menerima format teks alfanumerik atau alamat email valid.
   - Kolom input `Kata Sandi`: tipe *password* dengan ikon mata di sisi kanan untuk menampilkan atau menyembunyikan teks kata sandi (*toggle visibility*).
   - Checkbox `Ingat Saya (Remember Me)`: secara *default* tidak tercentang (*unchecked*).
   - Tombol aksi primer `Masuk ke Portal PPIC`: berstatus *disabled* apabila salah satu kolom input masih kosong, dan berubah menjadi *enabled* saat kedua kolom telah terisi.
2. Perilaku validasi dan respon sistem saat tombol `Masuk ke Portal PPIC` ditekan:
   - Jika kombinasi username/email dan kata sandi tidak cocok, sistem menampilkan pesan peringatan merah: *"Kombinasi username/email dan kata sandi tidak valid."*
   - Jika akun berstatus `Nonaktif`, sistem menolak proses login dan menampilkan pesan: *"Akun Anda sedang dinonaktifkan. Silakan hubungi Administrator Sistem."*
   - Jika akun berstatus `Terkunci Sementara`, sistem menampilkan pesan: *"Akun terkunci sementara karena 5 kali percobaan gagal. Silakan coba kembali dalam 15 menit."*
   - Jika kredensial valid, sistem menerbitkan sesi aktif, menyimpan token autentikasi, dan mengarahkan pengguna ke halaman beranda sesuai peran aktifnya.

**B. Layar Login Konsol Stasiun & Handheld Scanner Lantai**
1. Antarmuka layar sentuh konsol lantai dan handheld scanner menampilkan:
   - Label penunjuk lokasi dermaga/gudang aktif di bagian atas (contoh: *"Terminal Lantai - DC Hub Surabaya Rungkut"*).
   - Kolom input `NIK / Barcode ID Badge`: dapat diisi manual dengan mengetik atau menerima input instan dari pemindaian barcode kartu identitas.
   - Kolom input `PIN Operator 6 Digit`: menerima tepat 6 karakter numerik (0-9) yang disamarkan dengan bulatan hitam (*masked*).
   - Komponen Keypad Virtual numerik angka 0 sampai 9, tombol `Hapus (Backspace)`, dan tombol `Konfirmasi Masuk (Enter)`.
2. Validasi otorisasi lokasi fisik perangkat:
   - Sistem memvalidasi apakah NIK pengguna terdaftar pada gudang yang sama dengan gudang yang terikat pada perangkat scanner tersebut.
   - Jika Checker yang terdaftar di Gudang Jakarta mencoba login pada scanner di Gudang Surabaya, sistem menolak login dan menampilkan pesan error pop-up: *"Otorisasi Ditolak: Anda tidak terdaftar sebagai operator di gudang ini."*
   - Jika PIN yang dimasukkan salah, sistem membunyikan nada alarm pendek dan mengosongkan kolom input PIN.

**C. Sidebar Navigasi & Kontrol Hak Akses Peran (RBAC)**
1. Visibilitas menu pada sidebar kiri Aplikasi Web diatur secara dinamis berdasarkan peran aktif pengguna:
   - Peran `SuperAdmin`: menampilkan seluruh menu konfigurasi sistem (`Manajemen Pengguna`, `Manajemen Perangkat`, `Master Data SKU`, `Layout Gudang`, `Peta 38 Gudang`, `Kontrol Mutu FEFO`).
   - Peran `PPIC Logistics Planner`: menampilkan menu `Peta 38 Gudang`, `List 38 Gudang`, `Submenu Stok`, `Request Inbound Pabrik`, `Mutasi STO Antarpulau`, dan `Stock Health DOI Alert`; menu administrasi pengguna disembunyikan.
   - Peran `Quality Control (QC) Specialist`: menampilkan menu `Kontrol Mutu FEFO`, `Submenu Stok`, dan `Riwayat e-BAP Karantina`; memiliki akses tombol darurat *Batch Freeze Kill-Switch*.
   - Peran `Supervisor Gudang Cabang`: menampilkan menu `Dashboard SLA Lantai`, `Stasiun Inbound`, `Stasiun Outbound`, `Stasiun Dispatch`, dan `Stock Opname Lokal`.
   - Peran `Checker`, `Picker/Packer`, dan `Koordinator Dispatch`: hanya memiliki akses ke stasiun kerja lantai masing-masing pada konsol/handheld scanner; ditolak dengan status HTTP `403 Forbidden` apabila mengakses URL Web Portal PPIC.
2. Isolasi Data Wilayah (Data Scoping):
   - Seluruh data pesanan, stok rak, dan antrean dermaga yang tampil pada pengguna staf lantai dan Supervisor Gudang Cabang secara otomatis terfilter hanya untuk gudang penugasan mereka (*Assigned Warehouse*).
   - Pengguna dengan peran nasional (`PPIC Planner`, `SCM Manager`, `SuperAdmin`) memiliki dropdown pemilih gudang (*Warehouse Switcher*) pada header atas untuk beralih antar 38 cabang provinsi atau melihat agregasi nasional.

**D. Halaman Manajemen Pengguna (`User Management`)**
1. Bagian toolbar atas halaman `User Management` menampilkan:
   - Kolom pencarian `Cari Pengguna...`: memfilter tabel secara *case-insensitive* berdasarkan NIK, Nama Lengkap, Username, atau Email.
   - Filter dropdown `Gudang Penugasan`: menampilkan pilihan *"Semua Gudang (Nasional)"* dan 38 nama hub provinsi. By default menampilkan *"Semua Gudang (Nasional)"*.
   - Filter dropdown `Peran RBAC`: menampilkan pilihan *"Semua Peran"* dan 8 peran resmi. By default menampilkan *"Semua Peran"*.
   - Filter dropdown `Status Akun`: menampilkan pilihan *"Semua Status"*, *"Aktif"*, *"Nonaktif"*, *"Terkunci"*. By default menampilkan *"Aktif"*.
   - Tombol aksi primer `+ Tambah Akun Baru` di sudut kanan atas.
2. Struktur kolom tabel daftar pengguna menampilkan:
   - `NIK / ID Personel`: kode unik karyawan (contoh: `CK-SBY-004`, `PPC-PST-001`, `ADM-JKT-001`).
   - `Nama Lengkap`: nama resmi personel.
   - `Username`: username unik untuk login akun.
   - `Peran RBAC`: badge berwarna penanda peran (SuperAdmin: merah; PPIC: biru; QC: hijau; Supervisor: oranye; Checker/Picker/Dispatch: abu-abu netral).
   - `Gudang Penugasan`: nama hub gudang provinsi yang ditugaskan (contoh: *"DC Hub Surabaya Rungkut"* atau *"Akses Nasional (38 Gudang)"*).
   - `Tipe Akses`: badge bertuliskan *"Web Portal"*, *"Handheld Scanner"*, atau *"Akses Ganda (Web + Scanner)"*.
   - `Status`: badge hijau *"Aktif"*, abu-abu *"Nonaktif"*, atau kuning *"Terkunci"*.
   - `Aksi`: tombol menu vertikal tiga titik `⋮` yang memuat pilihan aksi baris: `Lihat Detail`, `Edit Akun`, `Reset Kredensial`, `Kunci / Buka Kunci Akun`, dan `Nonaktifkan Akun`.
3. Aturan paginasi tabel:
   - By default menampilkan **10 baris per halaman**, dengan opsi pilihan 25, 50, dan 100 baris per halaman.
   - Kontrol paginasi di kanan bawah (`< Sebelumnya 1 2 3 ... N Selanjutnya >`) berfungsi untuk berpindah halaman.
   - Tombol `< Sebelumnya` berada dalam kondisi *disabled* saat berada pada halaman 1.
   - Jika hasil pencarian tidak menemukan data yang cocok, tabel menampilkan *Empty State* berupa ilustrasi pengguna tidak ditemukan beserta tombol `Reset Filter`.

**E. Formulir Tambah Pengguna Baru (`Modal Add User`)**
1. Saat tombol `+ Tambah Akun Baru` ditekan, sistem menampilkan modal dialog formulir berukuran sedang dengan judul *"Tambah Akun Personel Baru"*:
   - Field `NIK / ID Personel *`: wajib diisi, minimal 4 karakter alfanumerik, wajib unik di seluruh database.
   - Field `Nama Lengkap *`: wajib diisi, minimal 3 karakter alfabet.
   - Field `Username *`: wajib diisi, minimal 4 karakter huruf kecil dan angka tanpa spasi, wajib unik.
   - Field `Email Resmi`: wajib diisi jika peran yang dipilih memiliki akses Web Portal; opsional jika peran yang dipilih hanya operator scanner lantai.
   - Field `Nomor Telepon / WhatsApp *`: wajib diisi, format nomor telepon valid minimal 10 digit angka.
   - Dropdown `Peran RBAC *`: wajib dipilih dari 8 pilihan peran standar.
   - Dropdown `Gudang Penugasan *`:
     - Jika peran yang dipilih adalah operator lantai (`Checker`, `Picker`, `Dispatcher`, `Supervisor`), dropdown hanya mengizinkan pemilihan 1 gudang fisik.
     - Jika peran yang dipilih adalah peran manajemen (`PPIC`, `QC`, `SCM`, `SuperAdmin`), sistem menyediakan pilihan checkbox *"Akses Nasional (38 Gudang)"* atau pemilihan beberapa gudang regional.
   - Tombol sekunder `Batal` dan tombol primer `Simpan Akun Pengguna`.
2. Validasi dan alur penerbitan kredensial saat tombol `Simpan Akun Pengguna` ditekan:
   - Jika ada field wajib bertanda `*` yang belum terisi, sistem menandai field tersebut dengan garis batas merah dan memunculkan pesan validasi di bawah field.
   - Jika NIK, Username, atau Email sudah terdaftar pada akun lain, sistem menampilkan pesan error: *"NIK / Username / Email sudah digunakan oleh akun lain."*
   - Jika seluruh data valid, sistem menyimpan akun baru dan menampilkan modal pop-up ringkasan kredensial awal:
     - Menampilkan username, kata sandi sementara (untuk akun Web), dan PIN 6 digit sementara (untuk akun Scanner).
     - Tombol `Salin Kredensial` untuk menyalin rincian akun ke papan klip (*clipboard*).
     - Teks peringatan: *"Kredensial ini hanya ditampilkan satu kali. Pengguna diwajibkan mengganti kata sandi atau PIN pada saat pertama kali login."*

**F. Drawer Detail Pengguna & Atur Ulang Kredensial (Reset Password / PIN)**
1. Saat pengguna mengklik baris pada tabel atau memilih `Lihat Detail` pada menu aksi `⋮`, sistem membuka panel geser kanan (*slide-over drawer*) `Detail Pengguna`:
   - Menampilkan ringkasan profil personel: foto avatar, NIK, nama lengkap, jabatan, peran RBAC, gudang penugasan, tanggal pendaftaran akun, dan timestamp login terakhir.
   - Tombol aksi: `Edit Profil`, `Reset Kredensial`, dan `Tutup (X)`.
2. Alur atur ulang kredensial (Reset Kredensial):
   - Saat tombol `Reset Kredensial` ditekan, sistem menampilkan modal konfirmasi: *"Apakah Anda yakin ingin mengatur ulang kata sandi / PIN untuk pengguna ini? Sesi aktif pengguna akan dihentikan secara otomatis."*
   - Untuk akun Web: Sistem menerbitkan kata sandi sementara baru atau mengirimkan tautan reset kata sandi ke alamat email terdaftar, serta menandai akun wajib ganti kata sandi pada login berikutnya (*must change password flag*).
   - Untuk akun Scanner Lantai: Sistem memunculkan kolom input untuk memasukkan PIN 6 digit baru atau tombol `Generate PIN Acak`, lalu menyimpan PIN baru tersebut.
   - Sesi pengguna yang bersangkutan di seluruh perangkat langsung diputus (*session terminated*) seketika.

**G. Proteksi Anti-Lockout SuperAdmin & Keamanan Akun**
1. Sistem menolak tindakan penonaktifan akun, penguncian akun, atau penurunan peran (*demotion*) apabila target tindakan adalah akun `SuperAdmin` yang sedang login sendiri (*self-demotion*).
2. Sistem menolak penonaktifan akun `SuperAdmin` apabila akun tersebut merupakan satu-satunya akun `SuperAdmin` aktif yang tersisa di dalam sistem, dengan memunculkan pesan peringatan: *"Tindakan Ditolak: Sistem wajib memiliki minimal 1 akun SuperAdmin yang aktif."*
3. Seluruh aktivitas pembuatan akun, pengubahan peran, reset kata sandi/PIN, dan pemblokiran akun dicatat secara otomatis ke dalam riwayat *Audit Log* yang bersifat permanen dan tidak dapat dihapus.

---

## Catatan
- Format barcode kartu identitas badge operator lantai menggunakan simbologi `Code 128` yang memuat teks NIK personel bersangkutan.
- Pilihan gudang penugasan pada formulir tambah pengguna mengambil data daftar gudang berstatus aktif dari master data gudang (**MT-03**).
