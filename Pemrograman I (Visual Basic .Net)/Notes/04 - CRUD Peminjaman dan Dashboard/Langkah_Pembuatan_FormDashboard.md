# Langkah Membuat Form Dashboard (FormDashboard)

Dokumen ini memandu pembuatan form dashboard (`FormDashboard`) pada aplikasi perpustakaan VB.NET + MySQL.

## 1. Prasyarat
- Database `db_perpustakaan` sudah ada dengan tabel `anggota`, `buku`, dan `peminjaman`.
- Modul `ConfigDB.vb` sudah berisi fungsi `GetConnection()` (koneksi MySQL memakai `MySql.Data.MySqlClient`).
- Referensi project sudah menambahkan `MySql.Data`.
- Form dipanggil dari `FormMain` melalui `PanelContent` (method `LoadForm`).

## 2. Buat Form
1. Klik **Project > Add Windows Form...**
2. Isi nama: `FormDashboard.vb`, lalu klik **Add**.

## 3. Desain Form
Susun komponen seperti gambar berikut:

![Desain Form Dashboard](gambar/04-desain-form-dashboard.png)

### 3.1 Komponen Kartu Ringkasan
Buat 3 kartu menggunakan `Panel`. Setiap kartu berisi 1 `PictureBox` (ikon), 1 `Label` judul, dan 1 `Label` angka.

| Komponen | Name | Properti penting |
|---|---|---|
| Panel | `pnlBuku` | BackColor: `46, 204, 113` (hijau), Size: `320, 130` |
| PictureBox | `picBuku` | Image: `Resources/_02_Buku`, Size: `36, 36`, SizeMode: `Zoom`, BackColor: `Transparent` |
| Label | `lblJudulBuku` | Text: `Total Buku`, Font: Segoe UI 12 Bold, ForeColor: White |
| Label | `lblJumlahBuku` | Text: `0`, Font: Segoe UI 28 Bold, ForeColor: White, TextAlign: `MiddleRight` |
| Panel | `pnlAnggota` | BackColor: `52, 152, 219` (biru), Size: `320, 130` |
| PictureBox | `picAnggota` | Image: `Resources/_03_Anggota`, Size: `36, 36`, SizeMode: `Zoom`, BackColor: `Transparent` |
| Label | `lblJudulAnggota` | Text: `Total Anggota`, Font: Segoe UI 12 Bold, ForeColor: White |
| Label | `lblJumlahAnggota` | Text: `0`, Font: Segoe UI 28 Bold, ForeColor: White, TextAlign: `MiddleRight` |
| Panel | `pnlPinjam` | BackColor: `230, 126, 34` (oranye), Size: `320, 130` |
| PictureBox | `picPinjam` | Image: `Resources/_04_Peminjaman`, Size: `36, 36`, SizeMode: `Zoom`, BackColor: `Transparent` |
| Label | `lblJudulPinjam` | Text: `Sedang Dipinjam`, Font: Segoe UI 12 Bold, ForeColor: White |
| Label | `lblJumlahPinjam` | Text: `0`, Font: Segoe UI 28 Bold, ForeColor: White, TextAlign: `MiddleRight` |

> Catatan: pisahkan ikon (`PictureBox`) dan teks (`Label`) agar tidak menumpuk. Letakkan ikon di kiri, lalu label judul di sebelah kanannya.

### 3.2 Komponen Tabel
Tambahkan `Label` judul tabel dan `DataGridView`.

| Komponen | Name | Properti penting |
|---|---|---|
| Label | `lblJudulTabel` | Text: `Buku Belum Kembali`, Font: Segoe UI 10.8 Bold |
| DataGridView | `dgvPeminjaman` | `ReadOnly=True`, `AllowUserToAddRows=False`, `AllowUserToDeleteRows=False`, `SelectionMode=FullRowSelect`, `MultiSelect=False`, `RowHeadersVisible=False`, `AutoSizeColumnsMode=Fill`, `Anchor=Top, Bottom, Left, Right` |

Tambahkan kolom `dgvPeminjaman` (nilai `DataPropertyName` harus sama dengan nama kolom/alias query):

| Name | HeaderText | DataPropertyName |
|---|---|---|
| `nama_anggota` | Nama Anggota | `nama_anggota` |
| `judul_buku` | Judul Buku | `judul_buku` |
| `tanggal_pinjam` | Tgl Pinjam | `tanggal_pinjam` |

## 4. Kode Program

### 4.1 Buka Code Editor
1. Klik kanan `FormDashboard.vb` di *Solution Explorer*, lalu pilih **View Code**.
2. Pastikan baris paling atas berisi import berikut:

   ```vb
   Imports MySql.Data.MySqlClient

   Public Class FormDashboard
   ```

### 4.2 Menampilkan Jumlah Data ke Kartu
1. Buat prosedur `TampilJumlah` untuk menjalankan query `COUNT` dan menampilkan hasilnya ke `Label` angka.

   ```vb
   Private Sub TampilJumlah(query As String, lbl As Label)
       Try
           Using conn As MySqlConnection = GetConnection()
               conn.Open()
               Using cmd As New MySqlCommand(query, conn)
                   Dim total As Object = cmd.ExecuteScalar()
                   lbl.Text = If(total IsNot Nothing AndAlso Not IsDBNull(total), total.ToString(), "0")
               End Using
           End Using
       Catch ex As Exception
           MsgBox(ex.Message)
       End Try
   End Sub
   ```

### 4.3 Menampilkan Buku yang Belum Kembali
1. Buat prosedur `LoadData()` untuk menampilkan data peminjaman yang belum dikembalikan (`tanggal_kembali IS NULL`).

   ```vb
   Private Sub LoadData()
       Try
           Using conn As MySqlConnection = GetConnection()
               Dim query As String = "SELECT anggota.nama_anggota, buku.judul_buku, peminjaman.tanggal_pinjam " &
                   "FROM peminjaman " &
                   "JOIN anggota ON peminjaman.id_anggota = anggota.id_anggota " &
                   "JOIN buku ON peminjaman.kode_buku = buku.kode_buku " &
                   "WHERE peminjaman.tanggal_kembali IS NULL " &
                   "ORDER BY peminjaman.id_pinjam DESC"
               Using adapter As New MySqlDataAdapter(query, conn)
                   Dim dt As New DataTable()
                   adapter.Fill(dt)
                   dgvPeminjaman.DataSource = dt
               End Using
           End Using
       Catch ex As Exception
           MsgBox(ex.Message)
       End Try
   End Sub
   ```

### 4.4 Memuat Seluruh Data Dashboard
1. Buat prosedur `loadDashboard()` untuk mengisi ketiga kartu dan tabel.

   ```vb
   Private Sub loadDashboard()
       TampilJumlah("SELECT COUNT(*) FROM buku", lblJumlahBuku)
       TampilJumlah("SELECT COUNT(*) FROM anggota", lblJumlahAnggota)
       TampilJumlah("SELECT COUNT(*) FROM peminjaman WHERE tanggal_kembali IS NULL", lblJumlahPinjam)
       LoadData()
   End Sub
   ```

### 4.5 Menjalankan Saat Form Dibuka
1. Kembali ke Designer, double-klik area kosong `FormDashboard` untuk membuat event `Form_Load`.
2. Isi dengan pemanggilan `loadDashboard()`:

   ```vb
   Private Sub FormDashboard_Load(sender As Object, e As EventArgs) Handles MyBase.Load
       loadDashboard()
   End Sub
   ```

### 4.6 Menghubungkan Menu Dashboard di FormMain
1. Buka `FormMain.vb`.
2. Double-klik tombol/menu **Dashboard** (`Button1`) pada `FormMain`, lalu isi event-nya:

   ```vb
   Private Sub Button1_Click(sender As Object, e As EventArgs) Handles Button1.Click
       LoadForm(New FormDashboard())
   End Sub
   ```

   ![Menu Dashboard pada FormMain](gambar/06-menu-dashboard-formmain.png)

## 5. Penjelasan Singkat Alur
- `TampilJumlah()` menjalankan query `COUNT(*)` dengan `ExecuteScalar()` lalu menampilkan hasilnya ke label angka kartu.
- `LoadData()` menampilkan daftar peminjaman yang masih aktif (`tanggal_kembali IS NULL`) dengan `JOIN` ke tabel `anggota` dan `buku`.
- `loadDashboard()` memuat ketiga kartu ringkasan dan tabel sekaligus saat form dibuka.
- `FormMain` menampilkan `FormDashboard` di dalam `PanelContent` melalui method `LoadForm()`.

## 6. Uji Coba
1. Jalankan aplikasi lalu buka menu **Dashboard**.

   ![Tampilan Dashboard](gambar/05-tampilan-dashboard.png)

2. Pastikan kartu menampilkan jumlah buku, jumlah anggota, dan jumlah peminjaman yang belum kembali.
3. Pastikan tabel hanya menampilkan data peminjaman dengan status belum kembali.
4. Coba kembalikan satu peminjaman di Form Peminjaman, lalu buka kembali Dashboard dan pastikan angka/jumlah baris tabel berkurang.
