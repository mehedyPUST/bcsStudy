import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const TARGET_DIRS = [
  path.resolve(process.cwd(), 'public/data'),
  path.resolve(process.cwd(), 'public/assets/aistudio'),
];

function collectJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(fullPath);
    }
  }
  return files;
}

const jsonFiles = TARGET_DIRS.flatMap(collectJsonFiles);

if (jsonFiles.length === 0) {
  console.log('No uncompressed .json datasets found in public/data or public/assets/aistudio.');
  process.exit(0);
}

let totalBefore = 0;
let totalAfter = 0;

for (const filePath of jsonFiles) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const minified = Buffer.from(JSON.stringify(parsed), 'utf8');
  const gz = zlib.gzipSync(minified, { level: 9 });

  const gzPath = `${filePath}.gz`;
  fs.writeFileSync(gzPath, gz);
  fs.unlinkSync(filePath);

  totalBefore += Buffer.byteLength(raw, 'utf8');
  totalAfter += gz.length;

  const rel = path.relative(process.cwd(), gzPath);
  console.log(
    `${rel}: ${(Buffer.byteLength(raw, 'utf8') / 1024).toFixed(1)} KB -> ${(gz.length / 1024).toFixed(1)} KB`
  );
}

console.log(
  `\nCompressed ${jsonFiles.length} datasets: ${(totalBefore / 1024 / 1024).toFixed(2)} MB -> ${(totalAfter / 1024 / 1024).toFixed(2)} MB`
);
