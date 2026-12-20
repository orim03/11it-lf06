'use strict';
const endpoint = 'https://lf06-11it-beitraege.mysticstork64.chatgpt.site/api/board';
const names = {task:'Aufgabe ergänzen',solution:'Lösung teilen',comment:'Kommentieren',edit:'Aufgabe bearbeiten'};
let posts = [];
let githubIssues = [];
let sending = false;
function stamp(p) {
  return '#' + p.id + ' · ' + new Date(p.created).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'});
}
function download(p) {
  const a = build('a', p.ext.toUpperCase() + ' herunterladen · ' + Math.ceil(p.bytes/1024) + ' KB');
  a.href = endpoint + '/file/' + p.id;
  a.rel = 'noopener noreferrer';
  return a;
}
function showPost(p) {
  const box = build('div','', 'solution');
  box.append(build('small', stamp(p)));
  if (p.body) box.append(build('p',p.body));
  if (p.ext) box.append(download(p));
  return box;
}

function compose(kind,task) {
  const form=$('#send'), text=$('#entry'), file=$('#attachment'), picker=$('#field');
  form.reset();
  $('#writeTitle').textContent=names[kind];
  $('#context').textContent=task ? task.title : 'Gib der Aufgabe einen Titel und beschreibe sie oder füge eine Datei hinzu.';
  $('#taskTitle').hidden=kind!=='task';
  $('#name').required=kind==='task';
  $('#chooser').hidden=kind!=='edit';
  $('#attach').hidden=!['task','solution'].includes(kind);
  $('#textLabel').textContent=({task:'Aufgabe und Quelle',solution:'Dein Lösungsweg',comment:'Dein Kommentar',edit:'Neuer Text'})[kind];
  text.placeholder=({task:'Was soll bearbeitet werden? Woher stammt die Aufgabe?',solution:'Schreibe hier oder hänge unten eine Datei an.',comment:'Frage oder Ergänzung …',edit:''})[kind];
  text.maxLength=4000;
  text.required=$('#attach').hidden;
  $('#error').textContent='';
  picker.onchange=null;
  if (kind==='edit') {
    const fields=editableFields(task);
    picker.replaceChildren(...fields.map(([name,,label],i)=>new Option(label||name,i)));
    picker.value='1';
    picker.onchange=()=>{
      const [field,body]=fields[Number(picker.value)];
      text.maxLength=field==='Titel'?100:4000;
      text.value=body;
    };
    picker.onchange();
  }
  $('#publish').textContent=kind==='edit'?'Änderung veröffentlichen':'Veröffentlichen';
  form.onsubmit=async event=>{
    event.preventDefault();
    if (sending) return;
    const upload=file.files[0];
    const fail=msg=>$('#error').textContent=msg;
    if (!text.value.trim() && !upload) return fail('Bitte schreibe etwas oder wähle eine Datei aus.');
    if (upload && upload.size>8388608) return fail('Die Datei darf maximal 8 MB groß sein.');
    const data=new FormData();
    data.append('kind',kind);
    data.append('target',task?.id || '');
    data.append('body',text.value.trim());
    if (kind==='task') data.append('label',$('#name').value.trim());
    if (kind==='edit') {
      const [field,before]=editableFields(task)[Number(picker.value)];
      if (text.value.trim()===before) return fail('Der Text ist noch unverändert.');
      data.append('label',field);
    }
    if (upload) data.append('file',upload);
    const submit=$('#publish'), prev=submit.textContent;
    sending=true;
    submit.disabled=true;
    submit.textContent='Wird gespeichert …';
    fail('');
    try {
      const response=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:data,signal:AbortSignal.timeout(60000)});
      const result=await response.json();
      if (!response.ok || !result.id) return fail(result.error || 'Speichern fehlgeschlagen.');
      $('#write').close();
      const id=task?.id || 'A-'+result.id;
      const newPost={id:result.id,kind,target:task?.id||'',body:data.get('body'),label:data.get('label')||'',
        ext:upload?.name.split('.').pop().toLowerCase()||'',bytes:upload?.size||0,created:Date.now()};
      posts.push(newPost);
      selection='all';
      search.value=group.value='';
      openRows.add(id);
      applyPosts();
      history.replaceState(null,'','#'+id);
      jump();
      $('#notice').textContent='Beitrag #'+result.id+' veröffentlicht.';
      setTimeout(()=>$('#notice').textContent='',4500);
      refresh();
    } catch { fail('Keine Bestätigung erhalten. Prüfe vor einem erneuten Versuch die letzten Beiträge.'); }
    finally {sending=false;submit.disabled=false;submit.textContent=prev;}
  };
  $('#write').showModal();
}

function recent() {
  const root=$('#historyBody');
  root.replaceChildren();
  if (!posts.length) root.append(build('p','Noch keine offenen Beiträge geladen.'));
  for (const p of posts.slice().reverse()) {
    const id=p.kind==='task'?'A-'+p.id:p.target;
    const task=tasks.find(t=>t.id===id);
    if (!task) continue;
    const a=build('button',stamp(p)+' · '+({task:'Aufgabe',edit:'Änderung',comment:'Kommentar',solution:'Lösung'})[p.kind]+' · '+task.title);
    a.onclick=()=>{$('#history').close();history.replaceState(null,'','#'+id);jump();};
    root.append(a);
  }
  $('#history').showModal();
}
