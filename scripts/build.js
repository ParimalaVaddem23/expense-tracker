const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const include = ['src', 'public', 'package.json', 'package-lock.json'];
const required = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];

const isExcluded = (name) =>
  name === 'node_modules' || name === 'tests' || name === 'dist' ||
  name === '.env' || name.startsWith('.env.') ||
  name.endsWith('.db') || name.endsWith('.bak') || name.includes('.bak.');

function fail(msg) { console.error(`build failed: ${msg}`); process.exit(1); }

function findExcluded(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (isExcluded(entry.name)) found.push(path.join(dir, entry.name));
    else if (entry.isDirectory()) findExcluded(path.join(dir, entry.name), found);
  }
  return found;
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const item of include) {
  const src = path.join(root, item);
  if (!fs.existsSync(src)) fail(`missing required input: ${item}`);
  fs.cpSync(src, path.join(dist, item), {
    recursive: true,
    filter: (p) => !isExcluded(path.basename(p)),
  });
}

for (const f of required) {
  if (!fs.existsSync(path.join(dist, f))) fail(`required file missing in dist: ${f}`);
}
const leaked = findExcluded(dist);
if (leaked.length) fail(`excluded files found in dist:\n${leaked.join('\n')}`);

console.log(`build ok: ${dist}`);
