const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const copies = ['src', 'public', 'package.json', 'package-lock.json'];
const required = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];

function isExcluded(name) {
  return (
    name === 'tests' ||
    name === 'node_modules' ||
    name === 'dist' ||
    name === '.env' ||
    name.startsWith('.env.') ||
    name.endsWith('.db') ||
    name.endsWith('.bak') ||
    name.includes('.bak.')
  );
}

function findExcluded(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (isExcluded(entry.name)) found.push(path.join(dir, entry.name));
    else if (entry.isDirectory()) findExcluded(path.join(dir, entry.name), found);
  }
  return found;
}

function fail(message) {
  console.error(`build failed: ${message}`);
  process.exit(1);
}

for (const rel of required) {
  if (!fs.existsSync(path.join(root, rel))) fail(`required file missing: ${rel}`);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

const filter = (src) => !isExcluded(path.basename(src));
for (const rel of copies) {
  fs.cpSync(path.join(root, rel), path.join(dist, rel), { recursive: true, filter });
}

const leaked = findExcluded(dist);
if (leaked.length > 0) fail(`excluded files found in dist/: ${leaked.join(', ')}`);

console.log(`build ok: ${path.relative(root, dist)}`);
