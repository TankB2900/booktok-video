// Báo cáo dung lượng từng cuốn sách trong repo, để nhắc người dùng dọn dẹp.
// Chạy được trên macOS và Windows:  node scripts/storage.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATES = ['can-duyen-tien-dinh', 'doi-gio-hu']; // AGENTS.md dùng làm mẫu — không được xoá

const size = (p) => {
  if (!fs.existsSync(p)) return 0;
  const st = fs.statSync(p);
  if (!st.isDirectory()) return st.size;
  return fs.readdirSync(p).reduce((s, f) => s + size(path.join(p, f)), 0);
};
const mb = (b) => (b / 1048576).toFixed(1).padStart(7) + ' MB';
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

const outDir = path.join(ROOT, 'out');
const outFiles = fs.existsSync(outDir) ? fs.readdirSync(outDir) : [];
const claimed = new Set();

const books = fs.readdirSync(path.join(ROOT, 'books')).filter((d) => fs.statSync(path.join(ROOT, 'books', d)).isDirectory());
const rows = books.map((slug) => {
  const dir = path.join(ROOT, 'books', slug);
  // book.json (tuỳ chọn) cho cuốn cũ không theo quy ước: {"public": [...], "out": ["tiền-tố"]}
  const meta = fs.existsSync(path.join(dir, 'book.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'book.json'), 'utf8')) : {};
  let pub = meta.public ?? [];
  if (!meta.public && fs.existsSync(path.join(dir, 'lines.json'))) {
    const out = JSON.parse(fs.readFileSync(path.join(dir, 'lines.json'), 'utf8')).out; // public/<code>/vo
    pub = [path.dirname(out)];
  }
  const prefixes = meta.out ?? [slug];
  const outs = outFiles.filter((f) => prefixes.some((p) => f.startsWith(p)) && f.endsWith('.mp4'));
  outs.forEach((f) => claimed.add(f));
  const finals = outs.filter((f) => f.endsWith('-tiktok.mp4'));
  const parts = {
    'books/': size(dir),
    'public/': pub.reduce((s, p) => s + size(path.join(ROOT, p)), 0),
    'out/ (bản cuối)': finals.reduce((s, f) => s + size(path.join(outDir, f)), 0),
    'out/ (bản trung gian)': outs.filter((f) => !finals.includes(f)).reduce((s, f) => s + size(path.join(outDir, f)), 0),
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return {slug, pub, finals, outs, parts, total, template: TEMPLATES.includes(slug)};
});

console.log('DUNG LƯỢNG TỪNG CUỐN SÁCH (không tính node_modules)\n');
for (const r of rows.sort((a, b) => b.total - a.total)) {
  const tag = r.template ? '  [MẪU — giữ lại]' : '';
  console.log(`${mb(r.total)}  ${r.slug}${tag}  — video xong: ${r.finals.length ? r.finals.join(', ') : 'chưa có'}`);
  for (const [k, v] of Object.entries(r.parts)) if (v) console.log(`           ${mb(v)}  ${k}`);
  if (r.pub.length) console.log(`           (thư mục media: ${r.pub.join(', ')})`);
}

// Những thứ xoá được ngay, không ảnh hưởng gì
const safe = [];
for (const f of outFiles) {
  const p = path.join(outDir, f);
  const isIntermediate = f.endsWith('.mp4') && !f.endsWith('-tiktok.mp4') && outFiles.includes(f.replace(/\.mp4$/, '-tiktok.mp4'));
  if (isIntermediate || f.startsWith('stills') || f.startsWith('test')) safe.push(p);
}
for (const d of ['flow-test']) if (fs.existsSync(path.join(ROOT, d))) safe.push(path.join(ROOT, d));
const other = outFiles.filter((f) => f.endsWith('.mp4') && !claimed.has(f));

console.log('\nXOÁ ĐƯỢC NGAY (bản trung gian, ảnh kiểm tra, thư mục thử nghiệm):');
if (!safe.length) console.log('  (không có)');
for (const p of safe) console.log(`  ${mb(size(p))}  ${rel(p)}`);
console.log(`  ${mb(safe.reduce((s, p) => s + size(p), 0))}  TỔNG`);
if (other.length) console.log('\nVideo trong out/ không thuộc cuốn nào: ' + other.join(', '));

const all = ['books', 'public', 'out', 'flow-test', 'src', 'scripts'].reduce((s, d) => s + size(path.join(ROOT, d)), 0);
console.log(`\nTỔNG REPO (trừ node_modules): ${mb(all).trim()}`);
