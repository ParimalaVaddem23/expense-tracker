const Database = require('better-sqlite3');
const db = new Database('./data/expenses.db', { readonly: true });
console.log('--- Tables, indexes and their SQL ---');
for (const row of db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'").all()) {
  console.log(`\n[${row.type}] ${row.name}\n${row.sql}`);
}

console.log('\n--- Columns of expenses ---');
console.table(db.prepare("PRAGMA table_info(expenses)").all());

console.log('\n--- Row count ---');
console.log(db.prepare("SELECT COUNT(*) AS count FROM expenses").get());