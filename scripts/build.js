const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const SOURCES = ['src', 'public', 'package.json', 'package-lock.json'];
const REQUIRED = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];

const isExcluded = (name) =>
  name === 'tests' ||
  name === 'node_modules' ||
  name === 'dist' ||
  name === '.env' ||
  name.startsWith('.env.') ||
  name.endsWith('.db') ||
  name.endsWith('.bak') ||
  name.includes('.bak.');

function fail(message) {
  console.error(`Build failed: ${message}`);
  process.exit(1);
}

function findExcluded(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (isExcluded(entry.name)) found.push(full);
    else if (entry.isDirectory()) found.push(...findExcluded(full));
  }
  return found;
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const item of SOURCES) {
  const from = path.join(root, item);
  if (!fs.existsSync(from)) fail(`missing source: ${item}`);
  fs.cpSync(from, path.join(dist, item), {
    recursive: true,
    filter: (src) => !isExcluded(path.basename(src)),
  });
}

for (const file of REQUIRED) {
  if (!fs.existsSync(path.join(dist, file))) fail(`required file missing in dist/: ${file}`);
}

const leaked = findExcluded(dist);
if (leaked.length > 0) fail(`excluded files found in dist/: ${leaked.map((f) => path.relative(dist, f)).join(', ')}`);

console.log('Build OK: dist/ created');
