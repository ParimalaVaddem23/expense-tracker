const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const entries = ['src', 'public', 'package.json', 'package-lock.json'];
const required = ['src/server.js', 'public/index.html', 'package.json', 'package-lock.json'];

const excludedName = (name) =>
  name === 'node_modules' || name === 'tests' || name === 'dist' ||
  name === '.env' || name.startsWith('.env.') ||
  name.endsWith('.db') || name.endsWith('.bak') || name.includes('.bak.');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    out.push(p);
    if (e.isDirectory()) walk(p, out);
  }
  return out;
}

function fail(msg) {
  console.error(`BUILD FAILED: ${msg}`);
  process.exit(1);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const entry of entries) {
  const from = path.join(root, entry);
  if (!fs.existsSync(from)) fail(`missing required input: ${entry}`);
  fs.cpSync(from, path.join(dist, entry), {
    recursive: true,
    filter: (src) => !excludedName(path.basename(src)),
  });
}

for (const rel of required) {
  if (!fs.existsSync(path.join(dist, rel))) fail(`missing in dist: ${rel}`);
}

const leaked = walk(dist).filter((p) => excludedName(path.basename(p)));
if (leaked.length) fail(`excluded files found in dist: ${leaked.map((p) => path.relative(dist, p)).join(', ')}`);

console.log(`Build OK: ${walk(dist).filter((p) => fs.statSync(p).isFile()).length} files in dist/`);
