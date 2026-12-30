'use strict';
// Packs dist/ (made by `npx expo export --platform web`) into web-dist.zip for the GitHub Release:
// index.html sits at the root of the zip, as GitKarya asks. Run both steps with `npm run build:web`.
// Before packing it checks what would make the preview fail: a missing page or bundle, or an address of
// someone's own computer left in the code. No extra package: a zip is a list of deflated files plus an index.

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const target = path.join(root, 'web-dist.zip');

function fail(message) {
  console.error(`Gagal: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(path.join(dist, 'index.html'))) fail('dist/index.html tidak ada. Jalankan dulu: npx expo export --platform web');

// Static hosts (npx serve, GitHub Pages) answer an unknown address with 404.html: the app opens instead
if (fs.existsSync(path.join(dist, '+not-found.html'))) fs.copyFileSync(path.join(dist, '+not-found.html'), path.join(dist, '404.html'));

const files = fs
  .readdirSync(dist, { recursive: true })
  .map((file) => String(file).split(path.sep).join('/'))
  .filter((file) => fs.statSync(path.join(dist, file)).isFile() && path.basename(file) !== '.DS_Store')
  .sort();

if (!files.some((file) => /^_expo\/static\/js\/web\/.+\.js$/.test(file))) fail('bundle JavaScript tidak ada di dist/_expo.');
// A page without its script shows only the background: the "layar putih" GitKarya warns about
if (!/<script[^>]+src="[^"]+\.js"/.test(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'))) {
  fail('dist/index.html tidak memuat JavaScript aplikasi (periksa src/app/+html.tsx).');
}

// An address only this computer can reach: https?://localhost, 127.0.0.1, 10.0.2.2, 192.168.x.x
const LOCAL_ADDRESS = /https?:\/\/(?:localhost|127\.0\.0\.1|10\.0\.2\.2|192\.168\.\d+\.\d+):\d+/;
for (const file of files.filter((f) => /\.(js|html|json)$/.test(f))) {
  const found = fs.readFileSync(path.join(dist, file), 'utf8').match(LOCAL_ADDRESS);
  if (found) fail(`alamat lokal ${found[0]} masih ada di ${file}.`);
}

/** Date and time as a zip file stores them */
function dosTime(date) {
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    date: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

const now = dosTime(new Date());
const parts = [];
const index = [];
let offset = 0;

for (const file of files) {
  const name = Buffer.from(file, 'utf8');
  const data = fs.readFileSync(path.join(dist, file));
  const packed = zlib.deflateRawSync(data, { level: 9 });
  const crc = zlib.crc32(data);

  // Fields shared by the file's own header and its line in the index. 0x0800: the name is UTF-8.
  const fields = Buffer.alloc(26);
  fields.writeUInt16LE(20, 0); // version needed: 2.0
  fields.writeUInt16LE(0x0800, 2);
  fields.writeUInt16LE(8, 4); // deflate
  fields.writeUInt16LE(now.time, 6);
  fields.writeUInt16LE(now.date, 8);
  fields.writeUInt32LE(crc, 10);
  fields.writeUInt32LE(packed.length, 14);
  fields.writeUInt32LE(data.length, 18);
  fields.writeUInt16LE(name.length, 22);

  parts.push(Buffer.from('PK\x03\x04', 'latin1'), fields, name, packed);

  const rest = Buffer.alloc(14);
  rest.writeUInt32LE((0o100644 << 16) >>> 0, 6); // ordinary file, readable by everyone
  rest.writeUInt32LE(offset, 10);
  index.push(Buffer.from('PK\x01\x02', 'latin1'), Buffer.from([20, 3]), fields, rest, name);
  offset += 4 + fields.length + name.length + packed.length;
}

const directory = Buffer.concat(index);
const end = Buffer.alloc(22);
end.write('PK\x05\x06', 0, 'latin1');
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(directory.length, 12);
end.writeUInt32LE(offset, 16);

fs.writeFileSync(target, Buffer.concat([...parts, directory, end]));
console.log(`web-dist.zip siap: ${files.length} file, ${(fs.statSync(target).size / 1024 / 1024).toFixed(1)} MB (index.html di root zip)`);
