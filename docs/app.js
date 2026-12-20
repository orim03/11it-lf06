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

// Only link to GitHub issue numbers. Never embed unreviewed content or attachments.
let contributions = [];
function showContributions() {
  const proposals = contributions.filter(i => i.title.startsWith('[Fehlt]') && i.state === 'open');
  $('#proposals').textContent = 'Neue Aufgaben' + (proposals.length ? ' (' + proposals.length + ')' : '');
  for (const container of list.querySelectorAll('[data-posts]')) {
    const matches = contributions.filter(i => i.title.startsWith('[' + container.dataset.posts + ']'));
    container.replaceChildren(...matches.slice(0, 5).map(i =>
      link('Beitrag #' + i.number, '/issues/' + i.number)));
  }
}

async function loadContributions() {
  const response = await fetch('https://api.github.com/repos/orim03/11it-lf06/issues?state=all&sort=updated&per_page=100',
    {credentials: 'omit', referrerPolicy: 'no-referrer'});
  if (!response.ok) return;
  const data = await response.json();
  contributions = data.filter(i => !i.pull_request && Number.isSafeInteger(i.number) && typeof i.title === 'string');
  showContributions();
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
  const share = build('div', '', 'share');
  const submit = link('Lösung teilen', '/issues/new?template=loesung.yml&title=' +
    encodeURIComponent('[' + t.id + '] Lösung · ' + t.title));
  submit.className = 'contribute';
  const posts = build('div', '', 'posts');
  posts.dataset.posts = t.id;
  share.append(submit,
    link('Beiträge ansehen', '/issues?q=is%3Aissue+%22' + t.id + '%22+in%3Atitle'),
    build('small', 'Mit GitHub-Konto schreiben oder eine Datei anhängen. Alles ist öffentlich. Bitte vorher Namen und persönliche Daten entfernen.'),
    posts);
  detail.append(share, build('p', t.id + ' · ' + t.note));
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
  detail.append(
    link('Aufgabenordner', '/tree/main/aufgaben/' + t.id + '-' + t.slug),
    link('Hinweis geben', '/issues/new?template=hinweis.yml&title=%5B' + t.id + '%5D%20Hinweis'));
  el.append(box, toggle, detail);
  return el;
}

function render() {
  const done = t => checked.has(t.id);
  const count = tasks.filter(done).length;
  $('#score').textContent = count + ' von ' + tasks.length + ' erledigt';
  $('#percent').textContent = Math.round(count / tasks.length * 100) + ' %';
  $('progress').max = tasks.length;
  $('progress').value = count;
  const tests = {all: () => true, todo: t => !done(t), done, question: t => t.open};
  const query = search.value.toLowerCase().trim().split(/\s+/);
  const result = tasks.filter(t => (!group.value || group.value === t.group) &&
    query.every(q => [t.title, t.note, t.kind, t.date, t.group, t.id,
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
    list.append(build('p', 'Keine passenden Einträge.', 'help'), reset);
  }
  $('#printBtn').disabled = !list.querySelector('article');
  showContributions();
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
  const res = await fetch('aufgaben.json?v=2', {cache: 'no-cache'});
  if (!res.ok) throw Error('Daten fehlen');
  tasks = await res.json();
  for (const name of new Set(tasks.map(t => t.group))) group.add(new Option(name, name));
  search.oninput = group.onchange = render;
  for (const btn of filters) btn.onclick = () => {selection = btn.dataset.filter; render();};
  $('#printBtn').onclick = () => window.print();
  window.addEventListener('hashchange', jump);
  render();
  jump();
  // The checklist and direct GitHub links work even if the public API is unavailable.
  loadContributions().catch(() => {});
  window.addEventListener('pageshow', event => {
    if (event.persisted) loadContributions().catch(() => {});
  });
}
start().catch(() => list.replaceChildren(build('p', 'Die Liste konnte nicht geladen werden.'),
  link('Aufgaben auf GitHub ansehen', '/tree/main/aufgaben')));
