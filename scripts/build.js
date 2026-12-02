const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const include = ['src', 'public', 'package.json', 'package-lock.json'];
const required = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];

const isExcluded = (name) =>
  name === 'tests' || name === 'node_modules' || name === 'dist' ||
  name === '.env' || name.startsWith('.env.') ||
  name.endsWith('.db') || name.endsWith('.bak') || name.includes('.bak.');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? [p, ...walk(p)] : [p];
  });
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const item of include) {
  const from = path.join(root, item);
  if (!fs.existsSync(from)) continue;
  fs.cpSync(from, path.join(dist, item), {
    recursive: true,
    filter: (src) => !isExcluded(path.basename(src)),
  });
}

const missing = required.filter((f) => !fs.existsSync(path.join(dist, f)));
const leaked = walk(dist).filter((p) => isExcluded(path.basename(p)));
if (missing.length || leaked.length) {
  if (missing.length) console.error('Missing required files in dist/:', missing.join(', '));
  if (leaked.length) console.error('Excluded files found in dist/:', leaked.join(', '));
  process.exit(1);
}
console.log('Build OK: dist/ created with', include.filter((i) => fs.existsSync(path.join(dist, i))).join(', '));
