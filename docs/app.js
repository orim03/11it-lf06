'use strict';
const repo = 'https://github.com/orim03/11it-lf06';
const key = '11it:lf06:2026:checked';
const $ = s => document.querySelector(s);
const filters = [...document.querySelectorAll('[data-filter]')];
const list = $('#list');
const search = $('#searchbox');
const group = $('#group');
let selection = 'all';
let tasks = [];
let checked = new Set();
const openRows = new Set();
const memoryWarning = () => $('#save').textContent = 'Speichern ist nicht verfügbar. Deine Häkchen gelten nur bis zum Neuladen.';
try {
  checked = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
} catch { memoryWarning(); }

function build(tag, text, cls) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (cls) item.className = cls;
  return item;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#' + name);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(use);
  return svg;
}

function link(text, path) {
  const a = build('a', text);
  a.href = repo + path;
  a.append(icon('arrow'));
  return a;
}

let original = [];
let synced = false;

function applyPosts() {
  const prev = group.value;
  tasks = withGuestPosts(collectTasks(original,githubIssues),posts);
  group.replaceChildren(new Option('Alle Themen', ''));
  for (const name of new Set(tasks.map(t => t.group))) group.add(new Option(name,name));
  if (tasks.some(t=>t.group===prev)) group.value=prev;
  render();
}

async function refresh() {
  const button = $('#refresh');
  if (button.disabled) return;
  button.disabled = true;
  $('#sync').textContent = 'Klassenbeiträge werden geladen …';
  const options = {credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store', signal:AbortSignal.timeout(15000)};
  try {
    const response = await fetch(endpoint,options);
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!Array.isArray(data)) throw Error();
    posts=data;
    synced=true;
    $('#sync').textContent='';
    const newTarget = location.hash.startsWith('#A-') && !document.getElementById(location.hash.slice(1));
    applyPosts();
    if (newTarget) jump();
  } catch {
    $('#sync').textContent = 'Klassenbeiträge konnten nicht geladen werden. Bitte erneut aktualisieren.';
  } finally { button.disabled = false; }
}

async function legacy() {
  try {
    const res = await fetch('https://api.github.com/repos/orim03/11it-lf06/issues?state=open&per_page=100&sort=updated',
      {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
    if (!res.ok) return;
    githubIssues=(await res.json()).filter(i=>!i.pull_request && /^\[(Fehlt|LF-|K-)/.test(i.title));
    if(githubIssues.length) applyPosts();
    if(location.hash.startsWith('#K-')) jump();
  } catch { /* Older GitHub posts are optional. */ }
}

function sourcePanel(t) {
  const source = build('div', '', 'source');
  if (t.guest) {
    source.append(build('strong','Aus der Klasse · ' + stamp(t.guest)));
    if (t.guest.ext) source.append(download(t.guest));
  } else if (t.issue) {
    source.append(link('Originalbeitrag auf GitHub', '/issues/' + t.issue),
      build('small', 'Eingestellt am ' + t.date + ' · Aus der Klasse, noch ungeprüft.'));
  } else {
    const a = build('a', 'Kursmappe öffnen');
    a.href = 'https://start.schulportal.hessen.de/meinunterricht.php?a=sus_view&id=4105';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.append(icon('arrow'));
    source.append(build('strong', 'Quelle · ' + t.date + ' · KI-Zusammenfassung'),
      build('p', t.source), a,
      build('small', 'Zuerst im Schulportal anmelden. Dann „mein Unterricht“ → Lernfeld 06 → Historie → ' + t.date + '.'));
  }
  for (const number of t.revisions) source.append(link('Änderung #' + number, '/issues/' + number));
  if (t.changes.length) {
    const history=build('details');
    history.append(build('summary','Bisherige Fassungen ('+t.changes.length+')'));
    for (const item of t.changes) {
      history.append(build('small',item.label + ' vor Änderung ' + stamp(item)), build('p',item.before));
    }
    source.append(history);
  }
  return source;
}

function solutionPanel(t) {
  const panel = build('section', '', 'solutions');
  panel.append(build('strong', 'Lösungen der Klasse'));
  if (!t.solutions.length) panel.append(build('small', synced ?
    'Noch keine Lösung geteilt.' : 'Beiträge werden abgerufen.'));
  for (const item of t.solutions) {
    if (item.guest) {panel.append(showPost(item.guest)); continue;}
    const post = build('div', '', 'solution');
    post.append(link('Lösung #' + item.number + ' · Dateien und Kommentare', '/issues/' + item.number));
    if (item.text) post.append(build('p', item.text));
    panel.append(post);
  }
  for (const number of t.proposals) panel.append(link('Vorschlag #' + number, '/issues/' + number));
  const add=build('button','Kommentieren');
  add.onclick=()=>compose('comment',t);
  panel.append(add);
  if(t.comments.length) panel.append(build('strong','Kommentare'), ...t.comments.map(showPost));
  return panel;
}

function row(t) {
  const el = build('article');
  el.id = t.id;
  const box = build('input');
  box.type = 'checkbox';
  box.checked = checked.has(t.id);
  box.setAttribute('aria-label', t.title + ' erledigt');
  const toggle = build('button', '', 'toggle');
  const title = build('span', t.title, 'title');
  const info = build('span', t.date.slice(0, 6) + ' · ' + t.kind, 'info');
  toggle.append(build('span', t.id, 'code'), title, info);
  if (t.open) toggle.append(build('span', 'Zu klären', 'badge'));
  toggle.append(icon('down'));
  const detail = build('div', '', 'detail');
  detail.id = 'text-' + t.id;
  toggle.setAttribute('aria-controls', detail.id);
  function expand(on) {
    detail.hidden = !on;
    toggle.setAttribute('aria-expanded', String(on));
    if (on) openRows.add(t.id);
    else openRows.delete(t.id);
  }
  expand(openRows.has(t.id));
  toggle.onclick = () => expand(detail.hidden);
  box.onchange = () => {
    if (box.checked) checked.add(t.id);
    else checked.delete(t.id);
    try { localStorage.setItem(key, JSON.stringify([...checked])); }
    catch { memoryWarning(); }
    const index = [...list.querySelectorAll('input')].indexOf(box);
    render();
    const boxes = list.querySelectorAll('input');
    (boxes[index] || boxes[index - 1] || $('[aria-pressed=true]')).focus({preventScroll:true});
  };
  const actions = build('div', '', 'actions');
  const results = solutionPanel(t);
  const number = t.solutions.length;
  const count = build('button', synced ? number + (number === 1 ? ' Lösung' : ' Lösungen') : 'Lösungen', number ? 'available' : 'empty');
  count.onclick = () => {
    expand(true);
    results.scrollIntoView({block:'nearest'});
  };
  const edit = build('button', 'Bearbeiten');
  edit.onclick = () => compose('edit', t);
  const submit = build('button','Lösung teilen');
  submit.onclick=()=>compose('solution',t);
  submit.className = 'contribute';
  submit.setAttribute('aria-label', 'Lösung teilen für ' + t.id);
  actions.append(count, submit, edit);
  detail.append(results, sourcePanel(t), build('p', t.id + ' · ' + t.note));
  if (t.steps) {
    const steps = build('ul');
    for (const [label, body] of t.steps) {
      const step = build('li');
      step.append(build('strong', label), document.createTextNode(body));
      steps.append(step);
    }
    detail.append(steps);
  }
  if (t.table) {
    const table = build('table');
    table.append(build('caption', 'Ausgangsdaten'));
    for (const [i, values] of t.table.entries()) {
      const tr = build('tr');
      for (const value of values) tr.append(build(i ? 'td' : 'th', value));
      table.append(tr);
    }
    detail.append(table);
  }
  if (!t.guest && !t.issue) detail.append(link('Aufgabenordner', '/tree/main/aufgaben/' + t.id + '-' + t.slug));
  el.append(box, toggle, actions, detail);
  return el;
}

function render() {
  const done = t => checked.has(t.id);
  const count = tasks.filter(done).length;
  $('#score').textContent = count + ' von ' + tasks.length + ' erledigt';
  $('#percent').textContent = Math.round(count / tasks.length * 100) + ' %';
  $('progress').max = tasks.length;
  $('progress').value = count;
  const tests = {all: () => true, solved: t => t.solutions.length > 0, todo: t => !done(t), done, question: t => t.open};
  const query = search.value.toLowerCase().trim().split(/\s+/);
  const result = tasks.filter(t => (!group.value || group.value === t.group) &&
    query.every(q => [t.title, t.note, t.source, t.kind, t.date, t.group, t.id,
      ...(t.steps || []).flat(), ...(t.table || []).flat()].join(' ').toLowerCase().includes(q)));
  for (const btn of filters) {
    btn.setAttribute('aria-pressed', String(btn.dataset.filter === selection));
    btn.querySelector('b').textContent = result.filter(tests[btn.dataset.filter]).length;
  }
  list.replaceChildren();
  if (selection === 'question') list.append(build('p', 'Hier ist noch unklar, ob es einen eigenen Arbeitsauftrag gab oder welche Teile bearbeitet wurden.', 'help'));
  for (const name of new Set(tasks.map(t => t.group))) {
    const rows = result.filter(t => t.group === name && tests[selection](t));
    if (!rows.length) continue;
    const section = build('section', '', 'block');
    const heading = build('h2');
    heading.append(icon('folder'), document.createTextNode(name),
      build('span', rows.filter(done).length + ' / ' + rows.length));
    section.append(heading, ...rows.map(row));
    list.append(section);
  }
  if (!list.querySelector('article')) {
    const reset = build('button', 'Alle anzeigen');
    reset.onclick = () => {selection = 'all'; group.value = ''; search.value = ''; render();};
    list.append(build('p', selection === 'solved' ? 'Für diese Auswahl gibt es noch keine geteilte Lösung.' : 'Keine passenden Einträge.', 'help'), reset);
  }
  $('#printBtn').disabled = !list.querySelector('article');
  $('[data-filter=solved]').disabled = !synced;
}

function jump() {
  const t = tasks.find(t => '#' + t.id === location.hash);
  if (!t) return;
  selection = 'all';
  search.value = group.value = '';
  openRows.add(t.id);
  render();
  document.getElementById(t.id).scrollIntoView({block:'start'});
}

async function start() {
  const res = await fetch('aufgaben.json?v=5', {cache: 'no-cache'});
  if (!res.ok) throw Error('Daten fehlen');
  original = await res.json();
  tasks = withGuestPosts(collectTasks(original, []), []);
  for(const a of document.querySelectorAll('.newTask')) a.onclick=()=>compose('task');
  for(const d of document.querySelectorAll('dialog')) d.querySelector('.close').onclick=()=>{if(!sending)d.close();};
  $('#write').oncancel=e=>{if(sending)e.preventDefault();};
  $('#recent').onclick=recent;
  $('#refresh').onclick = refresh;
  for (const name of new Set(tasks.map(t => t.group))) group.add(new Option(name, name));
  search.oninput = group.onchange = render;
  for (const btn of filters) btn.onclick = () => {selection = btn.dataset.filter; render();};
  $('#printBtn').onclick = () => window.print();
  window.addEventListener('hashchange', jump);
  render();
  jump();
  refresh();
  legacy();
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
}
start().catch(() => list.replaceChildren(build('p', 'Die Liste konnte nicht geladen werden.'),
  link('Aufgaben auf GitHub ansehen', '/tree/main/aufgaben')));
