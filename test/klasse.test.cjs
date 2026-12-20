const assert = require('node:assert/strict');
const { test } = require('node:test');
const { collectTasks } = require('../docs/klasse.js');
const original = require('../docs/aufgaben.json');
const example = { number: 31, state:'open', created_at:'2026-12-20T08:30:00Z', user:{login:'beispiel'}, body:'Beispiel' };

test('Neue Aufgaben sind Teil der Liste und haben eine eigene Lösungszuordnung', () => {
  const data = collectTasks(original, [
    {...example, title:'[Fehlt] Beispielaufgabe', body:'### Aufgabe oder Datei\r\n\r\nBeschreibung'},
    {...example, number:32, title:'[K-31] Lösung · Beispielaufgabe', body:'### Lösung oder Datei\n\n[Datei](https://example.org/a.pdf)'}
  ]);
  const entry = data.find(t => t.id === 'K-31');
  assert.equal(entry.title, 'Beispielaufgabe');
  assert.equal(entry.note, 'Beschreibung');
  assert.equal(entry.solutions.length, 1);
  assert.equal(entry.solutions[0].text, '[Anhang auf GitHub]');
  assert.equal(data.find(t => t.id === 'LF-01').solutions.length, 0);
});

test('Hinweise, geschlossene Beiträge und Pull Requests gelten nicht als Lösungen', () => {
  const title = '[LF-10] Lösung · Handel';
  const t = collectTasks(original, [
    {...example, title},
    {...example, number:34, title, state:'closed'},
    {...example, number:35, title, pull_request:{}},
    {...example, number:36, title:'[LF-10] Hinweis'}
  ]).find(t => t.id === 'LF-10');
  assert.deepEqual(t.solutions.map(s => s.number), [31]);
  assert.deepEqual(t.proposals, [36]);
});

test('Nur die neueste offene Fassung des Eigentümers ändert die Anzeige', () => {
  const proposal = {...example, title:'[LF-10] Änderung · Teil 1', body:'### Neuer Text\n\nText einer anderen Person'};
  const owner = {...proposal, number:41, user:{login:'orim03'}, body:'### Neuer Text\n\nNeuer Text'};
  const t = collectTasks(original, [proposal, owner, {...owner, number:40,body:'Älter'}]).find(t => t.id === 'LF-10');
  assert.equal(t.steps[0][1], 'Neuer Text');
  assert.deepEqual(t.proposals,[31]);
  assert.deepEqual(t.revisions,[41]);
  assert.notEqual(original.find(x => x.id === t.id).steps[0][1], 'Neuer Text');
  assert.equal(collectTasks(original,[proposal]).find(x => x.id === t.id).steps[0][1],
    original.find(x => x.id === t.id).steps[0][1]);
});
