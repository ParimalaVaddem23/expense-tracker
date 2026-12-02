const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

const EXCLUDED_NAMES = new Set(['tests', 'node_modules', 'dist', '.env']);
const isExcluded = (name) =>
  EXCLUDED_NAMES.has(name) || name.startsWith('.env.') || name.endsWith('.db') || /\.bak($|\.)/.test(name);

const REQUIRED = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];
const INCLUDED = ['src', 'public', 'package.json', 'package-lock.json'];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? [p, ...walk(p)] : [p];
  });
}

fs.rmSync(dist, { recursive: true, force: true });

for (const item of INCLUDED) {
  const from = path.join(root, item);
  if (!fs.existsSync(from)) continue;
  fs.cpSync(from, path.join(dist, item), {
    recursive: true,
    filter: (src) => !isExcluded(path.basename(src)),
  });
}

const missing = REQUIRED.filter((f) => !fs.existsSync(path.join(dist, f)));
const leaked = fs.existsSync(dist) ? walk(dist).filter((p) => isExcluded(path.basename(p))) : [];

if (missing.length || leaked.length) {
  if (missing.length) console.error(`Build failed. Missing required files: ${missing.join(', ')}`);
  if (leaked.length) console.error(`Build failed. Excluded files found in dist/: ${leaked.join(', ')}`);
  process.exit(1);
}

console.log(`Build OK: ${path.relative(root, dist)}/ (${REQUIRED.length} required files present, no excluded files)`);
