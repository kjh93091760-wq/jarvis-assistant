const $ = id => document.getElementById(id);
const load = (key, fallback=[]) => { try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback} };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let tasks=load("jarvis_tasks"), notes=load("jarvis_notes"), events=load("jarvis_events");

function render(){
  $("taskCount").textContent=tasks.filter(x=>!x.done).length;
  $("noteCount").textContent=notes.length;$("eventCount").textContent=events.length;
  $("taskList").innerHTML=tasks.map((x,i)=>`<li><span>${x.done?"✓ ":""}${escapeHtml(x.text)}</span><button data-task="${i}">${x.done?"취소":"완료"}</button><button data-del-task="${i}">삭제</button></li>`).join("");
  $("noteList").innerHTML=notes.map((x,i)=>`<li><span><b>${escapeHtml(x.title)}</b><br>${escapeHtml(x.body)}</span><button data-del-note="${i}">삭제</button></li>`).join("");
  $("eventList").innerHTML=events.map((x,i)=>`<li><span>${escapeHtml(x.title)}<br><small>${x.date} ${x.time}</small></span><button data-del-event="${i}">삭제</button></li>`).join("");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll("section[id]").forEach(x=>x.classList.add("hidden"));$(b.dataset.target).classList.remove("hidden");});
$("addTask").onclick=()=>{let v=$("taskInput").value.trim();if(v){tasks.push({text:v,done:false});save("jarvis_tasks",tasks);$("taskInput").value="";render();}};
$("saveNote").onclick=()=>{let title=$("noteTitle").value.trim(),body=$("noteBody").value.trim();if(title||body){notes.push({title:title||"메모",body});save("jarvis_notes",notes);$("noteTitle").value="";$("noteBody").value="";render();}};
$("addEvent").onclick=()=>{let title=$("eventTitle").value.trim();if(title&&$("eventDate").value){events.push({title,date:$("eventDate").value,time:$("eventTime").value});save("jarvis_events",events);$("eventTitle").value="";render();}};
document.addEventListener("click",e=>{let t=e.target;if(t.dataset.task!==undefined){tasks[+t.dataset.task].done=!tasks[+t.dataset.task].done;save("jarvis_tasks",tasks);render()}if(t.dataset.delTask!==undefined){tasks.splice(+t.dataset.delTask,1);save("jarvis_tasks",tasks);render()}if(t.dataset.delNote!==undefined){notes.splice(+t.dataset.delNote,1);save("jarvis_notes",notes);render()}if(t.dataset.delEvent!==undefined){events.splice(+t.dataset.delEvent,1);save("jarvis_events",events);render()}});

function speak(text){$("reply").textContent=text;if(!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="ko-KR";u.rate=1;window.speechSynthesis.speak(u);}
function handleVoice(text){
  $("transcript").textContent=text;
  const q=text.replace(/\s/g,"").toLowerCase();
  if(q.includes("안녕")) speak("안녕하세요. 자비스 음성 인터페이스가 준비되었습니다.");
  else if(q.includes("날짜")||q.includes("며칠")){const d=new Date();speak(`오늘은 ${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일입니다.`);}
  else if(q.includes("할일")||q.includes("할일관리")){document.querySelector('[data-target="tasks"]').click();speak("할 일 관리 화면을 열었습니다.");}
  else if(q.includes("메모")){document.querySelector('[data-target="notes"]').click();speak("메모 화면을 열었습니다.");}
  else if(q.includes("일정")){document.querySelector('[data-target="schedule"]').click();speak("일정 화면을 열었습니다.");}
  else if(q.includes("고마워")) speak("도움이 되어 기쁩니다.");
  else speak("말씀을 인식했습니다. 현재는 음성 인식과 기본 명령 테스트 버전이라 자유로운 AI 답변은 아직 연결되지 않았습니다.");
}
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition=null;
if(SpeechRecognition){recognition=new SpeechRecognition();recognition.lang="ko-KR";recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{$("voiceState").textContent="듣고 있습니다…";$("micButton").disabled=true;};recognition.onend=()=>{$("voiceState").textContent="대기 중";$("micButton").disabled=false;};recognition.onerror=e=>{$("voiceState").textContent=e.error==="not-allowed"?"마이크 권한을 허용해 주세요.":"음성 인식 오류: "+e.error;};recognition.onresult=e=>handleVoice(e.results[0][0].transcript);}
$("micButton").onclick=()=>{if(!recognition){$("voiceState").textContent="이 브라우저는 음성 인식을 지원하지 않습니다. Chrome 최신 버전에서 다시 시도해 주세요.";return;}try{recognition.start();}catch(e){$("voiceState").textContent="잠시 후 다시 눌러 주세요.";}}
$("stopSpeech").onclick=()=>{if(recognition)recognition.stop();if("speechSynthesis"in window)window.speechSynthesis.cancel();$("voiceState").textContent="음성을 중지했습니다.";};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();