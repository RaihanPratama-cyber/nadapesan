# NadaPesan — Klasifikasi Intent Pesan Bahasa Indonesia

**AI OpenBuild 2026 (Devpost) · tracker No. 80 · tutup 11 Des 2026 11:45 WIB**

## Ide
Grup chat kampus/organisasi mahasiswa dibanjiri pesan. Admin grup atau dosen butuh
memilah cepat: mana pertanyaan, mana permintaan, mana keluhan, mana sapaan, mana
konfirmasi. **NadaPesan** mengklasifikasikan satu pesan Bahasa Indonesia ke salah satu
dari 5 intent — lengkap dengan confidence, probabilitas tiap kelas, dan kata-kata yang
paling mendorong prediksi itu — semuanya berjalan lokal di browser.

## AI-nya (30% bobot juri: AI Integration & Technical Execution)
- **Metode: Naive Bayes multinomial + Laplace smoothing (α = 1), ditulis dari nol**
  (`src/nadapesan.js`, tanpa library, tanpa model/API berbayar, tanpa server).
- **Dataset: 75 contoh pesan Bahasa Indonesia (15 per intent), ditulis tangan**
  selama event (`src/training.json`). Intent: Tanya, Permintaan, Keluhan, Sapaan, Konfirmasi.
- **Explainability:** tiap prediksi menampilkan top-3 kata pendorong (selisih
  log-likelihood kata itu antara kelas pemenang dan runner-up) + probabilitas semua kelas.
- **Evaluasi jujur:** hold-out deterministik (tiap contoh ke-5 per intent jadi data uji:
  60 latih / 15 uji) dihitung langsung di aplikasi — **akurasi 93,3% (14/15)**.
  Per-class: Precision/Recall ditampilkan. Satu kesalahan tersisa (Keluhan "Ruangan kelas
  panas dan ac-nya rusak" terprediksi Tanya) didokumentasikan di aplikasi sebagai
  keterbatasan, bukan disembunyikan.
- **Belajar interaktif:** pengguna bisa menambah contoh berlabel; model dilatih ulang
  seketika dan akurasi hold-out dihitung ulang.

## Cara menjalankan
Buka `app/index.html` di browser (file tunggal, tanpa server, tanpa internet).
Atau: `sh app/build.sh` — membangun ulang `app/index.html` dari `src/` lalu menjalankan tes.
Deep-link demo: `?demo=1..5` (5 contoh preset), `?q=teks` (klasifikasikan teks apa pun),
`?view=eval|tambah` (gulir ke bagian evaluasi/tambah contoh).

## Tes (24/24 lolos — `node tests/test_nadapesan.js`)
Tokenizer (huruf kecil, buang tanda baca + kata fungsi, "OK" dipertahankan), dataset utuh
(75 contoh, 15/intent), prediksi 5 contoh latih, generalisasi 5 kalimat BARU (preset demo),
hold-out ≥ 80% (aktual 93,3%), probabilitas berjumlah 1, determinisme, kata pendorong,
kasus tepi (input kosong → null, kata tak dikenal, "ok" → Konfirmasi confidence rendah),
tambah contoh → model berubah, artefak build (single file, tanpa URL eksternal, tanpa eval()).

## Keterbatasan (diuji, tercantum di aplikasi + walkthrough)
1. **Sarkasme** — "Wah, wifi-nya cepat sekali" dibaca sebagai pujian.
2. **Intent campuran** — satu pesan berisi sapaan + permintaan hanya dapat satu label.
3. **Pesan sangat pendek** — "ok" memberi confidence < 60%; aplikasi menampilkan peringatan.
4. **Kata baru** — slang/istilah di luar 75 contoh tidak punya bobot; dataset kecil.

## Kredit & AI assistance
- Kode aplikasi ditulis dengan bantuan AI coding assistant; model Naive Bayes ditulis
  dari nol di atas dataset tulisan tangan; tidak ada model/API berbayar yang dipakai.
- Tidak ada komponen pre-existing dari proyek lain — semua pekerjaan dibuat selama event
  (5–10 Des 2026 jendela build; dibuat 26 Nov 2026, dalam jendela).
- Tidak ada API key, kredensial, atau data pribadi di repo.

## Struktur
- `src/nadapesan.js` — inti klasifikasi (UMD: Node + browser)
- `src/training.json` — dataset 75 contoh
- `src/app.html` — template aplikasi
- `tools/build.js` — build single-file `app/index.html`
- `app/index.html` — aplikasi jadi (file tunggal, 0 referensi eksternal)
- `tests/test_nadapesan.js` — 24 tes (node, tanpa dependensi)
- `walkthrough/` — 6 screenshot nyata + `WALKTHROUGH.md` (tanpa video)
- `description.txt` — draf deskripsi Devpost
- `evidence/process-log.md` — log desain + iterasi (bukti dibuat selama event)

## Status submit
- Proyek SELESAI dan teruji (24/24). Visual walkthrough (screenshot dan teks) siap.
- Repo publik: https://github.com/RaihanPratama-cyber/nadapesan
- Aplikasi demo: buka `app/index.html` di browser, satu file tanpa server.
