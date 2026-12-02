const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const INCLUDE = ['src', 'public', 'package.json', 'package-lock.json'];
const REQUIRED = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];

function isExcluded(name) {
  return (
    name === 'node_modules' ||
    name === 'dist' ||
    name === 'tests' ||
    name === '.env' ||
    name.startsWith('.env.') ||
    name.endsWith('.db') ||
    name.endsWith('.bak') ||
    name.includes('.bak.')
  );
}

function fail(msg) {
  console.error(`Build failed: ${msg}`);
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

for (const rel of REQUIRED) {
  if (!fs.existsSync(path.join(root, rel))) fail(`required file missing: ${rel}`);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const rel of INCLUDE) {
  fs.cpSync(path.join(root, rel), path.join(dist, rel), {
    recursive: true,
    filter: (src) => !isExcluded(path.basename(src)),
  });
}

for (const rel of REQUIRED) {
  if (!fs.existsSync(path.join(dist, rel))) fail(`required file missing from dist: ${rel}`);
}

const leaked = findExcluded(dist);
if (leaked.length) fail(`excluded files found in dist: ${leaked.map((f) => path.relative(root, f)).join(', ')}`);

console.log('Build OK: dist/ created');
