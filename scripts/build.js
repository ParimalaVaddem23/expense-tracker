const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const REQUIRED = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];
const COPY = ['src', 'public', 'package.json', 'package-lock.json'];

const isExcluded = (name) =>
  name === 'node_modules' || name === 'tests' || name === 'dist' ||
  name === '.env' || name.startsWith('.env.') ||
  name.endsWith('.db') || name.endsWith('.bak') || name.includes('.bak.');

function fail(msg) { console.error(`BUILD FAILED: ${msg}`); process.exit(1); }

for (const f of REQUIRED) if (!fs.existsSync(path.join(root, f))) fail(`required file missing: ${f}`);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const item of COPY) {
  fs.cpSync(path.join(root, item), path.join(dist, item), {
    recursive: true,
    filter: (src) => !isExcluded(path.basename(src)),
  });
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? [e.name, ...walk(path.join(dir, e.name))] : [e.name]));
const leaked = walk(dist).filter(isExcluded);
if (leaked.length) fail(`excluded files found in dist/: ${leaked.join(', ')}`);
for (const f of REQUIRED) if (!fs.existsSync(path.join(dist, f))) fail(`required file missing in dist/: ${f}`);

console.log('Build OK -> dist/');
