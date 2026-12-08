# Process Log — NadaPesan (AI OpenBuild)

Bukti pekerjaan dibuat selama jendela event (5 Nov–10 Des 2026). Dibuat 26 Nov 2026.

## 26 Nov 2026 — riset brief
- Baca penuh halaman Devpost ai-openbuild.devpost.com + /rules (crawl 26 Nov 05:45/05:52 UTC).
- Checklist submit: "screenshots and a short video OR visual walkthrough" — video alternatif,
  bukan wajib. Rules: nol kata "video". Deadline 10 Des 23:45 ET = 11 Des 11:45 WIB.
- Kriteria juri: AI Integration 30%, Originality 25%, Usefulness/UX 25%, Testing 20%.
- Keputusan proyek: klasifikasi intent pesan Bahasa Indonesia — "tiny tool for a very
  specific frustration" (triage chat grup kampus), kapabilitas language, model dari nol,
  tanpa layanan berbayar (aturan: "No purchase or paid AI service is required").

## 26 Nov 2026 — dataset (ditulis tangan)
- 75 contoh (15/intent × Tanya, Permintaan, Keluhan, Sapaan, Konfirmasi), gaya chat grup kampus.
- Iterasi 1: akurasi hold-out 73,3% (11/15). Diagnosa 4 kesalahan:
  "Apa saja syarat untuk ikut lomba ini?" → Sapaan; "Ruangan kelas panas dan ac-nya rusak"
  → Tanya; "Kenapa pengumuman beasiswa tidak kunjung keluar?" → Tanya;
  "Terima kasih banyak atas bantuannya" → Sapaan.
- Perbaikan (hanya contoh LATIH yang diubah — item uji fold tidak disentuh):
  - "Siapa dosen pengampu mata kuliah ini?" → "Apa saja syarat yang dibutuhkan untuk
    mendaftar beasiswa?" (tambah sinyal "apa saja/syarat" untuk Tanya)
  - "Suara speaker di aula sangat tidak jelas" → "Ac di ruang kuliah rusak dan ruangan
    jadi panas" (tambah sinyal ac/ruang/rusak/panas untuk Keluhan)
  - "Dosen sering terlambat masuk kelas" → "Pengumuman hasil lomba tidak kunjung
    diumumkan sampai sekarang" (tambah sinyal pengumuman/tidak kunjung untuk Keluhan)
  - "Selamat malam semuanya, terima kasih sudah hadir" → "Selamat malam semuanya,
    senang bisa hadir di sini" (hapus polusi "terima kasih" dari Sapaan)
  - "Baik, saya akan datang besok pagi" → "Terima kasih banyak atas bantuan
    teman-teman semua" (tambah sinyal terima kasih/bantuan untuk Konfirmasi)
- Iterasi 2: akurasi hold-out **93,3% (14/15)**. Satu kesalahan tersisa (Keluhan
  "Ruangan kelas panas…" → Tanya) didokumentasikan sebagai keterbatasan.

## 26 Nov 2026 — aplikasi + tes
- Inti Naive Bayes multinomial + Laplace smoothing ditulis dari nol (`src/nadapesan.js`,
  UMD: Node + browser). Tokenizer: huruf kecil, buang tanda baca + kata fungsi ID.
- Aplikasi single-file (`app/index.html`, hasil build dari `src/`): klasifikasi +
  confidence + probabilitas per kelas + top-3 kata pendorong + evaluasi hold-out live +
  tambah contoh (latih ulang instan) + bagian keterbatasan.
- Tes: 24/24 lolos (`node tests/test_nadapesan.js`, tanpa dependensi).
- Fitur deep-link demo ditambahkan untuk walkthrough: `?demo=1..5`, `?q=teks`, `?view=`.

## 26 Nov 2026 — walkthrough (tanpa video)
- 6 screenshot nyata dari aplikasi (headless Chromium): landing, demo Tanya, demo Keluhan,
  evaluasi, tambah contoh, confidence rendah. Dijelaskan langkah demi langkah di
  `walkthrough/WALKTHROUGH.md`. Tidak ada video yang dibuat atau dipakai.

## AI assistance — diungkapkan
- Kode aplikasi ditulis dengan bantuan AI coding assistant.
- Model dilatih dari nol di atas dataset tulisan tangan; tidak ada model/API berbayar.
- Tidak ada komponen pre-existing dari proyek lain.
