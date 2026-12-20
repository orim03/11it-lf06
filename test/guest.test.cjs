const assert = require('node:assert/strict');
const { test } = require('node:test');
const { collectTasks, withGuestPosts } = require('../docs/klasse.js');
const original = require('../docs/aufgaben.json');
test('Offene Beiträge, Dateianhang, Kommentar und frühere Fassungen', () => {
  const posts = [
    {id:1,kind:'task',label:'Beispiel',body:'Notiz',created:Date.now()},
    {id:2,kind:'solution',target:'A-1',ext:'pdf',body:''},
    {id:3,kind:'comment',target:'A-1',body:'Frage'},
    {id:4,kind:'edit',target:'A-1',label:'Beschreibung',body:'Neue Notiz'},
    {id:5,kind:'edit',target:'LF-10',label:'Teil 1',body:'Geändert'},
    {id:6,kind:'edit',target:'LF-10',label:'Teil 1',body:'Geändert 2'}
  ];
  const tasks=withGuestPosts(collectTasks(original,[]),posts);
  assert.equal(tasks[0].note, 'Neue Notiz');
  assert.equal(tasks[0].solutions[0].guest.ext,'pdf');
  assert.equal(tasks[0].comments[0].body,'Frage');
  const item=tasks.find(t=>t.id==='LF-10');
  assert.equal(item.steps[0][1],'Geändert 2');
  assert.equal(item.changes[0].before,'Geändert');
  assert.equal(item.changes[1].before,original.find(t=>t.id===item.id).steps[0][1]);
});
