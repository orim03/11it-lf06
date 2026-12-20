import { readFileSync, existsSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const tasks = JSON.parse(readFileSync('docs/aufgaben.json', 'utf8'));
const ids = new Set();
assert.ok(tasks.length > 0);
for (const t of tasks) {
  assert.match(t.id, /^LF-\d{2,3}$/);
  assert.ok(!ids.has(t.id), 'Doppelte ID ' + t.id);
  ids.add(t.id);
  assert.match(t.slug, /^[a-z0-9-]+$/);
  assert.match(t.date, /^\d{2}\.\d{2}\.\d{4}$/);
  assert.equal(typeof t.open, 'boolean');
  for (const key of ['group', 'title', 'note', 'kind', 'source']) assert.ok(typeof t[key] === 'string' && t[key].trim());
  const file = 'aufgaben/' + t.id + '-' + t.slug + '/README.md';
  assert.ok(existsSync(file), 'Ordner fehlt für ' + t.id);
  const markdown = readFileSync(file, 'utf8');
  for (const text of [t.title, t.source, t.note, ...(t.steps || []).flat()]) {
    assert.ok(markdown.includes(text), 'Text prüfen bei ' + t.id);
  }
  for (const row of t.table || []) {
    assert.equal(row.length, t.table[0].length);
    assert.ok(markdown.includes('| ' + row.join(' | ') + ' |'), 'Daten prüfen bei ' + t.id);
  }
}
console.log(ids.size + ' Einträge und Aufgabenordner geprüft.');
