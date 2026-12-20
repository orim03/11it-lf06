'use strict';

// Issue titles carry a stable task key. Only the repository owner's open
// corrections can replace displayed text. The original course data stays intact.
function editableFields(task) {
  return [
    ['Titel', task.title],
    ['Beschreibung', task.note],
    ...(task.steps || []).map(([label, text], index) => ['Teil ' + (index + 1), text, label])
  ];
}

function formText(issue) {
  return (issue.body || '').replace(/^### [^\n]+\r?\n+/, '').trim();
}

function previewText(text) {
  return text.replace(/!?\[[^\]]*\]\(https?:\/\/[^)]+\)/gi, '[Anhang auf GitHub]')
    .replace(/<[^>]*>|https?:\/\/\S+/gi, '[Link auf GitHub]').slice(0, 1800);
}

function collectTasks(original, issues) {
  const valid = issues.filter(i => !i.pull_request && Number.isSafeInteger(i.number) &&
    typeof i.title === 'string' && i.state === 'open');
  const tasks = structuredClone(original);
  for (const i of valid) {
    if (!/^\[Fehlt\]/i.test(i.title)) continue;
    const name = i.title.slice(7).trim();
    tasks.push({
      id: 'K-' + i.number, issue: i.number, group: 'Aus der Klasse',
      title: previewText(name || 'Neue Aufgabe').slice(0, 100),
      date: i.created_at.slice(0, 10).split('-').reverse().join('.'),
      note: previewText(formText(i)) || 'Öffne den Beitrag auf GitHub.',
      kind: 'Vorschlag', open: true
    });
  }
  for (const t of tasks) {
    t.solutions = [];
    t.proposals = [];
    t.revisions = [];
    const seen = new Set();
    for (const i of valid) {
      if (!i.title.startsWith('[' + t.id + ']')) continue;
      const label = i.title.slice(t.id.length + 2).trim();
      if (/^Lösung\b/iu.test(label) || /^### Lösung oder Datei/m.test(i.body || '')) {
        t.solutions.push({number:i.number, text:previewText(formText(i))});
        continue;
      }
      const change = /^Änderung · (Titel|Beschreibung|Teil [1-9]\d*)$/.exec(label);
      const value = formText(i);
      if (!change || !value || i.user?.login !== 'orim03' ||
          !editableFields(t).some(([field]) => field === change[1])) {
        t.proposals.push(i.number);
        continue;
      }
      const field = change[1];
      if (seen.has(field)) continue;
      seen.add(field);
      if (field === 'Titel') t.title = value.slice(0, 120);
      else if (field === 'Beschreibung') t.note = value.slice(0, 1800);
      else t.steps[Number(field.split(' ')[1])-1][1] = value.slice(0, 1800);
      t.revisions.push(i.number);
    }
  }
  return tasks;
}

if (typeof module !== 'undefined') module.exports = { collectTasks, editableFields };
