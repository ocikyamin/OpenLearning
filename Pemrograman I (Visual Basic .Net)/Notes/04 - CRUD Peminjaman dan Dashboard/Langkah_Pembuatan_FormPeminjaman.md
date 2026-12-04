# Langkah Membuat Form Peminjaman (FormPeminjaman)

Dokumen ini memandu pembuatan form transaksi peminjaman buku (`FormPeminjaman`) pada aplikasi perpustakaan VB.NET + MySQL.

## 1. Prasyarat
- Database `db_perpustakaan` sudah ada dengan tabel `anggota`, `buku`, dan `peminjaman`.
- Struktur tabel `peminjaman`:
  ```sql
  CREATE TABLE peminjaman (
    id_pinjam INT AUTO_INCREMENT PRIMARY KEY,
    id_anggota INT NOT NULL,
    kode_buku VARCHAR(20) NOT NULL,
    tanggal_pinjam DATE NOT NULL,
    tanggal_kembali DATE NULL
  );
  ```
- Modul `ConfigDB.vb` sudah berisi fungsi `GetConnection()` (koneksi MySQL memakai `MySql.Data.MySqlClient`).
- Referensi project sudah menambahkan `MySql.Data`.

## 2. Buat Form
1. Klik **Project > Add Windows Form...**

   ![Menu Add Windows Form](gambar/01-menu-add-windows-form.png)

2. Isi nama: `FormPeminjaman.vb`, lalu klik **Add**.

   ![Penamaan FormPeminjaman](gambar/02-penamaan-form-peminjaman.png)

## 3. Desain Form
Susun komponen seperti gambar berikut:

![Desain Form Peminjaman](gambar/03-desain-form-peminjaman.png)

### 3.1 Komponen Input

| Komponen | Name | Properti penting |
|---|---|---|
| GroupBox | `GroupBox1` | Text: `Transaksi Peminjaman` |
| Label | `Label1` | Text: `Buku` |
| Label | `Label2` | Text: `Anggota` |
| Label | `Label3` | Text: `Tanggal Pinjam` |
| Label | `Label4` | Text: `Tanggal Kembali` |
| ComboBox | `cmbBuku` | Menampilkan daftar judul buku |
| ComboBox | `cmbAnggota` | Menampilkan daftar nama anggota |
| DateTimePicker | `tglPinjam` | Tanggal peminjaman |
| DateTimePicker | `tglKembali` | Tanggal pengembalian |
| Button | `btnPinjam` | Text: `Pinjam` |
| Button | `btnKembali` | Text: `Kembalikan` |
| Button | `btnReset` | Text: `Bersihkan` |

### 3.2 Komponen DataGridView

Tambahkan `DataGridView` dengan `Name = dgvPeminjaman`, lalu atur properti:

| Properti | Nilai |
|---|---|
| `ReadOnly` | `True` |
| `AllowUserToAddRows` | `False` |
| `AllowUserToDeleteRows` | `False` |
| `SelectionMode` | `FullRowSelect` |
| `MultiSelect` | `False` |
| `RowHeadersVisible` | `False` |
| `AutoSizeColumnsMode` | `Fill` |

Tambahkan kolom berikut (nilai `DataPropertyName` harus sama dengan alias/nama kolom pada query):

| Name | HeaderText | DataPropertyName |
|---|---|---|
| `id_pinjam` | ID | `id_pinjam` |
| `nama_anggota` | Nama Anggota | `nama_anggota` |
| `judul_buku` | Judul Buku | `judul_buku` |
| `pengarang` | Pengarang | `pengarang` |
| `tanggal_pinjam` | Tgl Pinjam | `tanggal_pinjam` |
| `tanggal_kembali` | Status | `status` |

> Catatan: kolom `tanggal_kembali` menampilkan nilai alias `status` (`Belum Kembali` / `Dikembalikan`) dari query, bukan tanggal kembali mentah.

## 4. Kode Program

### 4.1 Buka Code Editor
1. Klik kanan `FormPeminjaman.vb` di *Solution Explorer*, lalu pilih **View Code**.
2. Pastikan baris paling atas berisi import dan variabel berikut:

   ```vb
   Imports MySql.Data.MySqlClient

   Public Class FormPeminjaman
       Private selectedIdPinjam As String = ""
   ```

### 4.2 Menampilkan Data Peminjaman ke DataGridView
1. Di dalam `Class FormPeminjaman`, buat prosedur `loadData()` untuk menampilkan data peminjaman. Query menggunakan `JOIN` agar nama anggota dan judul buku tampil (bukan hanya ID-nya).

   ```vb
   ' Tampil Data Peminjaman
   Private Sub loadData()
       Try
           Using conn As MySqlConnection = GetConnection()
               Dim query As String = "SELECT peminjaman.id_pinjam, anggota.nama_anggota, buku.judul_buku, buku.pengarang, peminjaman.tanggal_pinjam, " &
                   "IF(peminjaman.tanggal_kembali IS NULL, 'Belum Kembali', 'Dikembalikan') AS status " &
                   "FROM peminjaman " &
                   "JOIN anggota ON peminjaman.id_anggota = anggota.id_anggota " &
                   "JOIN buku ON peminjaman.kode_buku = buku.kode_buku " &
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

### 4.3 Menampilkan Data Buku ke ComboBox
1. Buat prosedur `TampilBuku()` untuk mengisi `cmbBuku`. `DisplayMember` adalah data yang tampil, `ValueMember` adalah nilai yang disimpan ke database.

   ```vb
   ' Tampil Buku
   Private Sub TampilBuku()
       Try
           Using conn As MySqlConnection = GetConnection()
               Dim query As String = "SELECT kode_buku, judul_buku FROM buku ORDER BY kode_buku ASC"
               Using adapter As New MySqlDataAdapter(query, conn)
                   Dim dt As New DataTable()
                   adapter.Fill(dt)
                   cmbBuku.DataSource = dt
                   cmbBuku.DisplayMember = "judul_buku"
                   cmbBuku.ValueMember = "kode_buku"
                   cmbBuku.SelectedIndex = -1
               End Using
           End Using
       Catch ex As Exception
           MsgBox(ex.Message)
       End Try
   End Sub
   ```

### 4.4 Menampilkan Data Anggota ke ComboBox
1. Buat prosedur `TampilAnggota()` dengan pola yang sama.

   ```vb
   ' Tampil Anggota
   Private Sub TampilAnggota()
       Try
           Using conn As MySqlConnection = GetConnection()
               Dim query As String = "SELECT id_anggota, nama_anggota FROM anggota ORDER BY id_anggota ASC"
               Using adapter As New MySqlDataAdapter(query, conn)
                   Dim dt As New DataTable()
                   adapter.Fill(dt)
                   cmbAnggota.DataSource = dt
                   cmbAnggota.DisplayMember = "nama_anggota"
                   cmbAnggota.ValueMember = "id_anggota"
                   cmbAnggota.SelectedIndex = -1
               End Using
           End Using
       Catch ex As Exception
           MsgBox(ex.Message)
       End Try
   End Sub
   ```

### 4.5 Membersihkan Form
1. Buat prosedur `ResetForm()` untuk mengembalikan form ke kondisi awal (mode pinjam baru).

   ```vb
   ' CLEAR (Bersihkan Form)
   Sub ResetForm()
       cmbBuku.SelectedIndex = -1
       cmbAnggota.SelectedIndex = -1
       tglPinjam.Value = DateTime.Now
       tglKembali.Value = DateTime.Now
       tglPinjam.Enabled = True
       tglKembali.Enabled = False
       btnPinjam.Enabled = True
       btnKembali.Enabled = False
       selectedIdPinjam = ""
       cmbBuku.Focus()
   End Sub
   ```

### 4.6 Menjalankan Saat Form Dibuka
1. Kembali ke Designer, double-klik area kosong `FormPeminjaman` untuk membuat event `Form_Load`.
2. Isi dengan pemanggilan prosedur yang sudah dibuat:

   ```vb
   Private Sub FormPeminjaman_Load(sender As Object, e As EventArgs) Handles MyBase.Load
       loadData()
       TampilBuku()
       TampilAnggota()
       ResetForm()
   End Sub
   ```

### 4.7 Menyimpan Data Peminjaman (Tombol Pinjam)
1. Double-klik tombol **Pinjam** (`btnPinjam`) untuk membuat event `btnPinjam_Click`.
2. Isi kode berikut:

   ```vb
   Private Sub btnPinjam_Click(sender As Object, e As EventArgs) Handles btnPinjam.Click
       ' -- CREATE (Simpan Data)
       If cmbBuku.SelectedIndex = -1 Or cmbAnggota.SelectedIndex = -1 Then
           MessageBox.Show("Buku dan Anggota wajib di isi.", "Validasi", MessageBoxButtons.OK, MessageBoxIcon.Warning)
           Return
       End If

       Try
           Using conn As MySqlConnection = GetConnection()
               conn.Open()
               Dim query As String =
                   "INSERT INTO peminjaman (id_anggota, kode_buku, tanggal_pinjam) VALUES (@anggota, @buku, @tgl_pinjam)"
               Using cmd As New MySqlCommand(query, conn)
                   cmd.Parameters.AddWithValue("@anggota", cmbAnggota.SelectedValue)
                   cmd.Parameters.AddWithValue("@buku", cmbBuku.SelectedValue)
                   cmd.Parameters.AddWithValue("@tgl_pinjam", tglPinjam.Value.ToString("yyyy-MM-dd"))
                   cmd.ExecuteNonQuery()
               End Using
               MessageBox.Show("Buku Berhasil dipinjam.", "Sukses", MessageBoxButtons.OK, MessageBoxIcon.Information)
               ResetForm()
               loadData()
           End Using

       Catch ex As Exception
           MessageBox.Show(ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Error)
       End Try
   End Sub
   ```

### 4.8 Memilih Data dari Tabel
1. Buka Designer, pilih `dgvPeminjaman`, lalu pada jendela *Properties* klik ikon petir (*Events*), double-klik event **CellClick**.
2. Isi kode berikut untuk mengambil data baris yang dipilih dan mengaktifkan mode pengembalian:

   ```vb
   Private Sub dgvPeminjaman_CellClick(sender As Object, e As DataGridViewCellEventArgs) Handles dgvPeminjaman.CellClick
       If e.RowIndex < 0 Then Return
       Dim row As DataGridViewRow = dgvPeminjaman.Rows(e.RowIndex)

       ' Simpan ID Pinjam untuk proses UPDATE nanti
       selectedIdPinjam = row.Cells("id_pinjam").Value.ToString()

       cmbBuku.Text = row.Cells("judul_buku").Value.ToString()
       cmbAnggota.Text = row.Cells("nama_anggota").Value.ToString()
       tglPinjam.Value = Convert.ToDateTime(row.Cells("tanggal_pinjam").Value)
       tglPinjam.Enabled = False
       tglKembali.Enabled = True
       btnPinjam.Enabled = False
       btnKembali.Enabled = True
   End Sub
   ```

### 4.9 Proses Pengembalian (Tombol Kembalikan)
1. Double-klik tombol **Kembalikan** (`btnKembali`).
2. Isi kode berikut untuk menyimpan tanggal kembali berdasarkan `id_pinjam` yang dipilih:

   ```vb
   Private Sub btnKembali_Click(sender As Object, e As EventArgs) Handles btnKembali.Click
       ' Pastikan user sudah memilih baris data terlebih dahulu
       If String.IsNullOrEmpty(selectedIdPinjam) Then
           MessageBox.Show("Silakan pilih data peminjaman pada tabel terlebih dahulu!", "Pilih Data", MessageBoxButtons.OK, MessageBoxIcon.Warning)
           Return
       End If

       Try
           Using conn As MySqlConnection = GetConnection()
               conn.Open()
               Dim query As String = "UPDATE peminjaman SET tanggal_kembali = @tglKembali WHERE id_pinjam = @idPinjam"
               Using cmd As New MySqlCommand(query, conn)
                   cmd.Parameters.AddWithValue("@tglKembali", tglKembali.Value.ToString("yyyy-MM-dd"))
                   cmd.Parameters.AddWithValue("@idPinjam", selectedIdPinjam)
                   cmd.ExecuteNonQuery()
               End Using
           End Using

           MessageBox.Show("Data peminjaman berhasil diperbarui.", "Sukses", MessageBoxButtons.OK, MessageBoxIcon.Information)
           loadData()
           ResetForm()

       Catch ex As Exception
           MessageBox.Show("Gagal update data: " & ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Error)
       End Try
   End Sub
   ```

### 4.10 Tombol Bersihkan
1. Double-klik tombol **Bersihkan** (`btnReset`).
2. Isi kode berikut:

   ```vb
   Private Sub btnReset_Click(sender As Object, e As EventArgs) Handles btnReset.Click
       ResetForm()
   End Sub
   ```

## 5. Penjelasan Singkat Alur
- `loadData()` menampilkan data peminjaman dengan `JOIN` ke tabel `anggota` dan `buku`, lalu menghitung kolom `status`.
- `TampilBuku()` dan `TampilAnggota()` mengisi ComboBox. Nilai yang disimpan adalah `SelectedValue` (`kode_buku` / `id_anggota`), sedangkan yang tampil adalah `DisplayMember`.
- `btnPinjam_Click` menyimpan data peminjaman baru (`INSERT`) dengan parameterized query.
- `dgvPeminjaman_CellClick` mengambil `id_pinjam` baris yang dipilih lalu mengaktifkan mode pengembalian.
- `btnKembali_Click` mengisi `tanggal_kembali` (`UPDATE`) berdasarkan `id_pinjam` yang dipilih.
- `ResetForm()` mengembalikan form ke kondisi awal.

## 6. Uji Coba
1. Jalankan aplikasi lalu buka Form Peminjaman. Pastikan ComboBox buku/anggota terisi dan tabel tampil.

   ![Hasil Form Peminjaman](gambar/07-hasil-form-peminjaman.png)

2. Pilih buku dan anggota, lalu klik **Pinjam**. Data baru muncul dengan status `Belum Kembali`.
3. Klik salah satu baris pada tabel. Form terisi otomatis, tombol **Pinjam** nonaktif, tombol **Kembalikan** aktif.
4. Isi tanggal kembali, lalu klik **Kembalikan**. Status berubah menjadi `Dikembalikan`.
5. Klik **Bersihkan** untuk mengembalikan form ke kondisi awal.
