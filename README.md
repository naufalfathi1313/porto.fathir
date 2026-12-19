# Website Portofolio Fathir (edisi 2027)

Buka `index.html` di browser buat lihat hasilnya. Semua file harus tetap di folder yang sama.

## Urutan section

Hero → 01 Thinking proses (Konten ≠ Publikasi + 1,45M) → 02 Weekly rhythm (kalender + priority) → 03 Work (Kredensial Mikro Guru, link-in-bio, Network build, Imigrasi, proyek kecil) → 04 Experience (Work, Organization, Education) → 05 Skills (+ Decision Support) → Penutup + Hit me up.

## Isi folder

| File | Isinya |
|---|---|
| `index.html` | Semua teks dan urutan section |
| `css/porto-2027.css` | Semua tampilan: warna, font, layout, animasi (satu file) |
| `js/main.js` | Reveal sekali jalan, angka ngitung naik, nav, kalender, priority, video, layar HP link-in-bio, timeline, kursor iPad |
| `assets/fonts/` | Uncut Sans (utama), Caveat (coretan tangan), Anton (label diagram topologi) |
| `assets/img/` | Foto, logo, kalender, screenshot link-in-bio |
| `assets/video/` | Video 10 detik buat kartu Konten dan Publikasi |
| `assets/icons/` | Ikon Tools & Data dan AI |

## Yang paling sering diedit

- **Ganti teks:** buka `index.html`, cari kalimatnya (Ctrl/Cmd + F), terus ganti.
- **Ganti warna:** di `css/porto-2027.css` bagian `:root`: `--bg` = latar (#0B0B0C), `--mint` = aksen (#40FFA7), `--blue` = biru brand (#0B0BF0), `--indigo` (#14105C), `--lav` = lavender (#9C9AFF).
- **Ganti foto:** timpa `assets/img/foto-fathir.jpg` (dan `foto-fathir-2.jpg`) pakai foto baru dengan nama yang sama.
- **Tambah entri timeline:** di section Experience, copy satu `<li class="row">…</li>`. Mau tampil tanpa dibuka? Pakai `class="row hl"`.
- **Tambah proyek kecil:** di "Juga saya pegang", copy satu `<li>` dan ganti nomornya.
- **Angka yang ngitung naik:** atur lewat atribut `data-count` (misalnya `data-count="350"`).

## Upload ke internet

Upload isi folder ini apa adanya ke hosting statis (Vercel). `index.html` otomatis jadi halaman utama.
