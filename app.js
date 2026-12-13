const $=id=>document.getElementById(id);
const load=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
let tasks=load('jarvis_tasks'),notes=load('jarvis_notes'),events=load('jarvis_events');
const pad=n=>String(n).padStart(2,'0');
const localDate=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(){
 $('taskCount').textContent=tasks.filter(x=>!x.done).length;$('noteCount').textContent=notes.length;$('eventCount').textContent=events.length;
 $('taskList').innerHTML=tasks.map((x,i)=>`<li><span>${x.done?'✓ ':''}${escapeHtml(x.text)}</span><span><button data-task="${i}">${x.done?'취소':'완료'}</button> <button data-del-task="${i}">삭제</button></span></li>`).join('');
 $('noteList').innerHTML=notes.map((x,i)=>`<li><span><b>${escapeHtml(x.title)}</b><br>${escapeHtml(x.body)}</span><button data-del-note="${i}">삭제</button></li>`).join('');
 const sorted=[...events].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 $('eventList').innerHTML=sorted.map(x=>({...x,_i:events.indexOf(x)})).map(x=>`<li><span>${escapeHtml(x.title)}<br><small>${x.date} ${x.time||''}</small></span><button data-del-event="${x._i}">삭제</button></li>`).join('');
}
function openTab(id){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.target===id));document.querySelectorAll('section[id]').forEach(s=>s.classList.toggle('hidden',s.id!==id));}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>openTab(b.dataset.target));
$('addTask').onclick=()=>{const v=$('taskInput').value.trim();if(v){tasks.push({text:v,done:false});save('jarvis_tasks',tasks);$('taskInput').value='';render();}};
$('saveNote').onclick=()=>{const title=$('noteTitle').value.trim(),body=$('noteBody').value.trim();if(title||body){notes.push({title:title||'메모',body});save('jarvis_notes',notes);$('noteTitle').value='';$('noteBody').value='';render();}};
$('addEvent').onclick=()=>{const title=$('eventTitle').value.trim(),date=$('eventDate').value,time=$('eventTime').value;if(title&&date){events.push({title,date,time});save('jarvis_events',events);$('eventTitle').value='';render();}};
document.addEventListener('click',e=>{const t=e.target;if(t.dataset.task!==undefined){tasks[+t.dataset.task].done=!tasks[+t.dataset.task].done;save('jarvis_tasks',tasks);render();}if(t.dataset.delTask!==undefined){tasks.splice(+t.dataset.delTask,1);save('jarvis_tasks',tasks);render();}if(t.dataset.delNote!==undefined){notes.splice(+t.dataset.delNote,1);save('jarvis_notes',notes);render();}if(t.dataset.delEvent!==undefined){events.splice(+t.dataset.delEvent,1);save('jarvis_events',events);render();}});
function speak(message){$('reply').textContent=message;if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang='ko-KR';u.rate=1;speechSynthesis.speak(u);}}
function findDate(q){const now=new Date();if(q.includes('모레')){now.setDate(now.getDate()+2);return localDate(now);}if(q.includes('내일')){now.setDate(now.getDate()+1);return localDate(now);}if(q.includes('오늘'))return localDate(now);const m=q.match(/(\d{1,2})월\s*(\d{1,2})일/);if(m)return `${now.getFullYear()}-${pad(+m[1])}-${pad(+m[2])}`;return null;}
function addSchedule(q){const date=findDate(q);if(!date)return '일정 날짜를 잘 이해하지 못했어요. 날짜와 시간을 포함해 다시 말해 주세요.';let time='';const tm=q.match(/(오전|오후)?\s*(\d{1,2})시(?:\s*(\d{1,2})분)?/);if(tm){let h=+tm[2];if(tm[1]==='오후'&&h<12)h+=12;if(tm[1]==='오전'&&h===12)h=0;time=`${pad(h)}:${pad(+(tm[3]||0))}`;}let title=q.replace(/(일정|추가해 ?줘|등록해 ?줘|넣어 ?줘|추가|등록|일정으로)/g,' ').replace(/(오늘|내일|모레|오전|오후)?\s*\d{1,2}월\s*\d{1,2}일/g,' ').replace(/(오전|오후)?\s*\d{1,2}시(?:\s*\d{1,2}분)?/g,' ').replace(/\s+/g,' ').trim();title=title.replace(/^(에|은|는|을|를)\s*/,'').trim()||'새 일정';events.push({title,date,time});save('jarvis_events',events);render();return `${date} ${time||'시간 미정'}에 ${title} 일정을 등록했어요.`;}
function handleCommand(raw){const q=raw.trim();if(!q)return; $('transcript').textContent=q;const n=q.replace(/\s/g,'');let answer='아직 이해하지 못한 명령이에요. 일정 추가나 할 일 추가 또는 메모 저장이라고 말해 주세요.';
 if(/안녕|반가워/.test(n))answer='안녕하세요. 무엇을 도와드릴까요?';
 else if(/날짜|며칠|오늘몇일/.test(n)){const d=new Date();answer=`오늘은 ${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일입니다.`;}
 else if(/일정.*(추가|등록)|일정추가|일정등록/.test(n)){answer=addSchedule(q);}
 else if(/일정/.test(n)||/뭐있어|뭐있지/.test(n)){const date=findDate(q)||localDate(new Date());const list=events.filter(x=>x.date===date).sort((a,b)=>(a.time||'').localeCompare(b.time||''));answer=list.length?`${date} 일정은 ${list.map(x=>`${x.time||'시간 미정'} ${x.title}`).join(', ')}입니다.`:`${date}에는 등록된 일정이 없어요.`;openTab('schedule');}
 else if(/할일|할것/.test(n)&&/(추가|등록|만들)/.test(n)){let title=q.replace(/(할 일|할일|추가해 ?줘|추가|등록해 ?줘|등록|만들어 ?줘)/g,' ').trim();title=title.replace(/^(에|을|를)\s*/,'').trim();if(title){tasks.push({text:title,done:false});save('jarvis_tasks',tasks);render();answer=`할 일에 ${title}을(를) 추가했어요.`;}else answer='추가할 할 일을 말해 주세요.';openTab('tasks');}
 else if(/할일|할것/.test(n)){const list=tasks.filter(x=>!x.done);answer=list.length?`남은 할 일은 ${list.map(x=>x.text).join(', ')}입니다.`:'남은 할 일이 없어요.';openTab('tasks');}
 else if(/메모/.test(n)&&/(저장|추가|기록)/.test(n)){let body=q.replace(/메모(를)?|저장해 ?줘|추가해 ?줘|기록해 ?줘/g,'').trim();if(body){notes.push({title:'빠른 메모',body});save('jarvis_notes',notes);render();answer='메모를 저장했어요.';}else answer='저장할 메모 내용을 말해 주세요.';openTab('notes');}
 else if(/메모/.test(n)){answer=notes.length?`저장된 메모가 ${notes.length}개 있어요.`:'저장된 메모가 없어요.';openTab('notes');}
 else if(/고마워/.test(n))answer='도움이 되어 기쁩니다.';
 speak(answer);}
$('sendCommand').onclick=()=>{handleCommand($('commandInput').value);$('commandInput').value='';};$('commandInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('sendCommand').click();});
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let recognition=null;if(SR){recognition=new SR();recognition.lang='ko-KR';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{$('voiceState').textContent='듣고 있습니다…';$('micButton').disabled=true;};recognition.onend=()=>{$('voiceState').textContent='대기 중';$('micButton').disabled=false;};recognition.onerror=e=>{$('voiceState').textContent=e.error==='not-allowed'?'마이크 권한을 허용해 주세요.':'음성 인식 오류: '+e.error;};recognition.onresult=e=>handleCommand(e.results[0][0].transcript);}
$('micButton').onclick=()=>{if(!recognition){$('voiceState').textContent='이 브라우저는 음성 인식을 지원하지 않습니다. Chrome에서 다시 시도해 주세요.';return;}try{recognition.start();}catch{$('voiceState').textContent='잠시 후 다시 눌러 주세요.';}};
$('stopSpeech').onclick=()=>{if(recognition)recognition.stop();if('speechSynthesis'in window)speechSynthesis.cancel();$('voiceState').textContent='음성을 중지했습니다.';};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));render();
