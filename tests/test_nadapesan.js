// Tes NadaPesan — tanpa dependensi. Jalankan: node tests/test_nadapesan.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const NadaPesan = require(path.join(root, 'src', 'nadapesan.js'));
const training = JSON.parse(fs.readFileSync(path.join(root, 'src', 'training.json'), 'utf8'));

let passed = 0, failed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log('  ok - ' + name); }
  catch (e) { failed++; console.error('  FAIL - ' + name + ': ' + e.message); }
}

// 1. Tokenizer
check('tokenizer: huruf kecil + buang tanda baca', () => {
  assert.deepStrictEqual(NadaPesan.tokenize('Selamat Pagi, Semuanya!'), ['selamat', 'pagi', 'semuanya']);
});
check('tokenizer: buang kata fungsi (yang/di/saya)', () => {
  assert.deepStrictEqual(NadaPesan.tokenize('Saya yang di kampus'), ['kampus']);
});
check('tokenizer: "OK" dipertahankan sebagai token', () => {
  assert.deepStrictEqual(NadaPesan.tokenize('OK'), ['ok']);
});
check('tokenizer: teks kosong -> []', () => {
  assert.deepStrictEqual(NadaPesan.tokenize(''), []);
  assert.deepStrictEqual(NadaPesan.tokenize('   '), []);
});

// 2. Dataset utuh
check('dataset: 75 contoh, 15 per intent', () => {
  assert.strictEqual(training.examples.length, 75);
  const counts = {};
  training.examples.forEach(e => { counts[e.label] = (counts[e.label] || 0) + 1; });
  assert.deepStrictEqual(counts, { Tanya: 15, Permintaan: 15, Keluhan: 15, Sapaan: 15, Konfirmasi: 15 });
});

// 3. Prediksi contoh latih (harus benar — model menghafal data latihnya)
const model = NadaPesan.train(training.examples);
check('prediksi: contoh Tanya dikenali', () => {
  assert.strictEqual(NadaPesan.predict(model, 'Apakah jadwal kuliah besok sudah keluar?').label, 'Tanya');
});
check('prediksi: contoh Permintaan dikenali', () => {
  assert.strictEqual(NadaPesan.predict(model, 'Tolong kirimkan file modul pertemuan kemarin').label, 'Permintaan');
});
check('prediksi: contoh Keluhan dikenali', () => {
  assert.strictEqual(NadaPesan.predict(model, 'Wifi kampus sangat lambat hari ini').label, 'Keluhan');
});
check('prediksi: contoh Sapaan dikenali', () => {
  assert.strictEqual(NadaPesan.predict(model, 'Selamat pagi semuanya').label, 'Sapaan');
});
check('prediksi: contoh Konfirmasi dikenali', () => {
  assert.strictEqual(NadaPesan.predict(model, 'Baik, saya sudah menerima jadwalnya').label, 'Konfirmasi');
});

// 4. Generalisasi: 5 preset demo (kalimat BARU, bukan dari data latih)
const PRESETS = [
  ['Tanya', 'Apakah ada dispensasi untuk mahasiswa yang sakit saat ujian?'],
  ['Permintaan', 'Tolong kirimkan daftar hadir pertemuan minggu lalu'],
  ['Keluhan', 'Aplikasi kampus error lagi, tidak bisa login'],
  ['Sapaan', 'Selamat pagi, salam kenal semuanya'],
  ['Konfirmasi', 'Baik, saya sudah mengisi formulirnya'],
];
PRESETS.forEach(([label, text]) => {
  check('generalisasi preset demo: "' + text.slice(0, 40) + '…" -> ' + label, () => {
    const p = NadaPesan.predict(model, text);
    assert.ok(p, 'prediksi null');
    assert.strictEqual(p.label, label, 'dapat ' + p.label + ' (' + (p.confidence * 100).toFixed(1) + '%)');
  });
});

// 5. Hold-out accuracy
check('evaluasi hold-out: akurasi >= 80% (12/15)', () => {
  const ev = NadaPesan.evaluate(training.examples);
  assert.strictEqual(ev.trainSize, 60);
  assert.strictEqual(ev.testSize, 15);
  assert.ok(ev.accuracy >= 0.8, 'akurasi ' + (ev.accuracy * 100).toFixed(1) + '%');
  console.log('      akurasi hold-out: ' + (ev.accuracy * 100).toFixed(1) + '% (' + ev.correct + '/' + ev.total + ')');
});

// 6. Probabilitas & determinisme
check('probabilitas tiap kelas berjumlah ~1', () => {
  const p = NadaPesan.predict(model, 'Apakah jadwal kuliah besok sudah keluar?');
  const sum = Object.values(p.probs).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9, 'jumlah ' + sum);
});
check('deterministik: prediksi sama bila diulang', () => {
  const a = NadaPesan.predict(model, 'Wifi kampus sangat lambat hari ini');
  const b = NadaPesan.predict(model, 'Wifi kampus sangat lambat hari ini');
  assert.strictEqual(a.label, b.label);
  assert.strictEqual(a.confidence, b.confidence);
});
check('kata pendorong: ada + bobot positif untuk prediksi', () => {
  const p = NadaPesan.predict(model, 'Apakah jadwal kuliah besok sudah keluar?');
  assert.ok(p.topWords.length > 0);
  assert.ok(p.topWords[0].weight > 0);
});

// 7. Kasus tepi
check('input kosong -> null (tidak crash)', () => {
  assert.strictEqual(NadaPesan.predict(model, ''), null);
  assert.strictEqual(NadaPesan.predict(model, '   '), null);
});
check('kata yang belum pernah dilihat -> tetap ada prediksi', () => {
  const p = NadaPesan.predict(model, 'Zebra kuantum melayang di atas pelangi');
  assert.ok(p && p.label);
});
check('pesan sangat pendek "ok" -> Konfirmasi dengan confidence rendah', () => {
  const p = NadaPesan.predict(model, 'ok');
  assert.strictEqual(p.label, 'Konfirmasi');
  assert.ok(p.confidence < 0.75, 'confidence ' + p.confidence);
});
check('tambah contoh lalu latih ulang mengubah model', () => {
  const extra = training.examples.concat([
    { label: 'Keluhan', text: 'Proyektor di ruang tiga kosong satu mati total dari pagi' },
    { label: 'Keluhan', text: 'Proyektor kelas mati dan tidak bisa menyala' },
  ]);
  const m2 = NadaPesan.train(extra);
  const p = NadaPesan.predict(m2, 'Proyektor di ruang kuliah mati total');
  assert.strictEqual(p.label, 'Keluhan');
});

// 8. Artefak build: single file tanpa referensi eksternal
check('app/index.html: ada, tanpa http/https eksternal, tanpa eval()', () => {
  const built = fs.readFileSync(path.join(root, 'app', 'index.html'), 'utf8');
  assert.ok(built.length > 10000, 'file terlalu kecil: ' + built.length);
  assert.ok(!/https?:\/\//.test(built), 'masih ada URL http(s)');
  assert.ok(!/eval\s*\(/.test(built), 'mengandung eval()');
  assert.ok(built.includes('NadaPesan'), 'inti klasifikasi tidak ter-inline');
  assert.ok(built.includes('Apakah jadwal kuliah besok sudah keluar?'), 'dataset tidak ter-inline');
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
if (failed) process.exit(1);
