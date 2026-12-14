# To-Do List Tugas Kuliah

Aplikasi web sederhana untuk mencatat dan mengelola tugas kuliah. Dibuat dengan **HTML5, CSS3, dan JavaScript murni (Vanilla JS)** tanpa framework. Proyek ini adalah hasil akhir misi belajar Day 1 sampai Day 5.

Semua data tersimpan otomatis di browser menggunakan **localStorage**, jadi tugas tidak hilang walaupun halaman di-refresh atau ditutup.

## Fitur Utama

- **Tambah tugas lengkap**: nama tugas, mata kuliah, tingkat prioritas (Tinggi / Sedang / Rendah), dan deadline (tanggal & jam).
- **Validasi input**: nama tugas wajib diisi. Input kosong atau hanya berisi spasi ditolak (`.trim()`) dan muncul pesan peringatan.
- **Tandai selesai**: klik checkbox atau klik teks tugas. Teks akan tercoret (`line-through`) dengan animasi halus.
- **Edit & hapus**: setiap kartu punya tombol Edit dan Hapus. Kartu yang dihapus keluar dengan animasi.
- **Filter**: tampilkan tugas *Semua*, *Aktif*, atau *Selesai*, lalu bersihkan semua tugas selesai dengan tombol **Hapus yang selesai**.
- **Counter otomatis**: jumlah tugas tersisa dan tugas selesai, ditambah progress bar.
- **Status deadline**: badge berubah warna jika deadline kurang dari 24 jam atau sudah terlambat.
- **Dark mode / light mode**: tombol **Ganti Tema** memakai `classList.toggle()`. Pilihan tema ikut tersimpan.
- **Responsif**: tampilan tetap rapi di HP maupun laptop.
- **Data contoh**: 2 tugas contoh muncul hanya saat aplikasi pertama kali dibuka.

## Struktur Folder

```
todo-kuliah/
├── index.html      → Struktur halaman (wajib di root agar tidak 404 di Vercel)
├── css/
│   └── style.css   → Tampilan, Box Model, Flexbox, animasi, tema
├── js/
│   └── script.js   → Logika DOM, event, filter, dan localStorage
└── README.md
```

## Cara Menggunakan

1. Buka `index.html` di browser (atau buka link Vercel).
2. Isi **Nama Tugas**. Mata Kuliah, Prioritas, dan Deadline boleh diisi sesuai kebutuhan.
3. Klik **Tambah Tugas**. Tugas baru muncul paling atas.
4. Klik checkbox atau teks tugas untuk menandainya selesai. Klik sekali lagi untuk membatalkan.
5. Klik **Edit** untuk mengubah tugas, lalu **Simpan Perubahan**. Klik **Hapus** untuk menghapusnya.
6. Gunakan filter **Semua / Aktif / Selesai** untuk menyaring daftar.
7. Klik **Mode Gelap / Mode Terang** di header untuk mengganti tema.

## Menjalankan Secara Lokal

Tidak perlu instalasi apa pun. Cukup klik dua kali `index.html`, atau gunakan ekstensi **Live Server** di VS Code.

## Upload ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: Aplikasi To-Do List Tugas Kuliah"
git branch -M main
git remote add origin https://github.com/username/todo-kuliah.git
git push -u origin main
```

## Deploy ke Vercel

1. Login ke [vercel.com](https://vercel.com) memakai akun GitHub.
2. Klik **Add New… → Project**, lalu pilih repository `todo-kuliah` dan klik **Import**.
3. Biarkan **Framework Preset: Other** dan **Root Directory: `./`**.
4. Klik **Deploy**. Setelah statusnya **Ready**, buka link `.vercel.app` milikmu.

Setiap kali kamu menjalankan `git push`, Vercel akan men-deploy ulang secara otomatis.

## Teknologi

- HTML5 (semantik & aksesibel)
- CSS3 (Custom Properties, Flexbox, Transitions, Keyframes, Media Queries)
- JavaScript ES6 (DOM API, Event Listener, localStorage, Intl.DateTimeFormat)
