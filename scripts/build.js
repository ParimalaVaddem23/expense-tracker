const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const entries = ['src', 'public', 'package.json', 'package-lock.json'];
const required = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];
const excludedName = /^\.env(\..+)?$|\.db$|\.bak(\..+)?$/;
const excludedDir = new Set(['tests', 'node_modules', 'dist']);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

const filter = (src) => {
  const rel = path.relative(root, src).split(path.sep).join('/');
  const parts = rel.split('/');
  if (parts.some((p) => excludedDir.has(p))) return false;
  if (excludedName.test(path.basename(src))) return false;
  return true;
};

for (const entry of entries) {
  fs.cpSync(path.join(root, entry), path.join(dist, entry), { recursive: true, filter });
}

const missing = required.filter((f) => !fs.existsSync(path.join(dist, f)));
const leaked = [];
const scan = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) scan(full);
    if (excludedName.test(name) || excludedDir.has(name)) leaked.push(path.relative(dist, full));
  }
};
scan(dist);

if (missing.length || leaked.length) {
  if (missing.length) console.error(`Missing in dist: ${missing.join(', ')}`);
  if (leaked.length) console.error(`Excluded files found in dist: ${leaked.join(', ')}`);
  process.exit(1);
}

console.log(`Built dist/ with ${entries.join(', ')}`);
