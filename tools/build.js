// Build NadaPesan: gabungkan template + inti klasifikasi + dataset menjadi
// satu file app/index.html (tanpa dependensi eksternal, bisa dibuka langsung).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'src', 'app.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'src', 'nadapesan.js'), 'utf8');
const data = fs.readFileSync(path.join(root, 'src', 'training.json'), 'utf8');

if (html.includes('http://') || html.includes('https://')) {
  throw new Error('template mengandung URL eksternal — tidak boleh');
}
const out = html
  .replace('//<!--INLINE_JS-->', () => js)
  .replace('//<!--INLINE_DATA-->', () => data);

const outPath = path.join(root, 'app', 'index.html');
fs.writeFileSync(outPath, out);
console.log('build OK: ' + outPath + ' (' + Buffer.byteLength(out) + ' bytes)');
