# Visual Walkthrough — NadaPesan (AI OpenBuild)

**Pengganti video.** Sesuai checklist resmi AI OpenBuild — *"include screenshots and a
short video **or** visual walkthrough"* — proyek ini didemonstrasikan dengan 6 screenshot
nyata dari aplikasi yang berjalan + penjelasan langkah demi langkah di bawah. **Tidak ada
video yang dibuat atau dipakai.** Semua screenshot diambil 26 Nov 2026 dari
`app/index.html` (Chromium headless, 1280px) dan tidak diedit kecuali pemotongan
(shot 05 dipotong dari tangkapan halaman penuh).

## Langkah 1 — Buka aplikasi
![01](01-landing.png)
Halaman utama NadaPesan. Satu kolom input, tombol **Klasifikasikan**, dan 5 chip contoh
(satu per intent). Di bawahnya langsung terlihat evaluasi hold-out: **93,3%**.
Tidak ada login, tidak ada loading data dari server — semua sudah di dalam file.

## Langkah 2 — Klasifikasikan pertanyaan
![02](02-demo-tanya.png)
Ketik (atau klik chip): *"Apakah ada dispensasi untuk mahasiswa yang sakit saat ujian?"*
→ **Tanya, confidence 60,6%**. Di bawahnya: probabilitas kelima intent sebagai bar
(Keluhan 6,7% · Konfirmasi 10,3% · Permintaan 13,2% · Sapaan 9,3% · Tanya 60,6%)
dan kata pendorongnya: **apakah (+1.41), ada (+0.72), dispensasi (+0.02)**.
Kalimat ini BUKAN dari data latih — model menggeneralisasi ke kalimat baru.

## Langkah 3 — Klasifikasikan keluhan
![03](03-demo-keluhan.png)
*"Aplikasi kampus error lagi, tidak bisa login"* → **Keluhan, confidence 76,9%**.
Kata pendorong: **tidak (+1.10), aplikasi (+0.70), error (+0.70)**. Inilah penjelasan
modelnya: bukan sekadar label, tapi alasan yang bisa diperiksa.

## Langkah 4 — Periksa akurasinya (bukan klaim, tapi hitungan)
![04](04-evaluasi.png)
Bagian evaluasi menghitung hold-out deterministik langsung di browser: dari 75 contoh,
tiap contoh ke-5 per intent disisihkan sebagai data uji (60 latih / 15 uji).
Hasil: **93,3% (14 benar dari 15)**, lengkap dengan precision/recall per intent
(Keluhan 100%/66,7% · Tanya 75%/100% · sisanya 100%/100%). Angka ini dihitung ulang
setiap kali halaman dimuat — bukan angka yang ditempel.

## Langkah 5 — Tambah contoh, model belajar ulang
![05](05-tambah-contoh.png)
Bagian 3: tulis satu pesan + pilih intent yang benar → **Tambah & latih ulang**.
Model dilatih ulang seketika dan akurasi hold-out di atas dihitung ulang. Di bawahnya
bagian 4 mencantumkan keterbatasan yang diuji: sarkasme, intent campuran, pesan sangat
pendek, kata baru — termasuk satu kesalahan hold-out yang tersisa (Keluhan
"Ruangan kelas panas dan ac-nya rusak" terprediksi Tanya).

## Langkah 6 — Lihat saat model TIDAK yakin
![06](06-confidence-rendah.png)
Ketik *"ok"* saja → **Konfirmasi, confidence 20,9%** — nyaris seri dengan keempat intent
lain (19–21%). Aplikasi menampilkan peringatan kuning: *"Confidence rendah. Pesan ini
ambigu atau terlalu pendek — hasilnya belum bisa diandalkan."* Model yang jujur soal
ketidakpastiannya lebih berguna daripada model yang sok yakin.

## Cara mereproduksi
1. Buka `app/index.html` di browser apa pun (file tunggal, tanpa server/internet).
2. Klik chip contoh, atau ketik pesan sendiri lalu **Klasifikasikan**.
3. Gulir ke bagian 2 untuk evaluasi, bagian 3 untuk menambah contoh.
4. Tes otomatis: `node tests/test_nadapesan.js` — 24/24 lolos.
