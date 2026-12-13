const $=s=>document.querySelector(s);
const read=(key)=>{try{return JSON.parse(localStorage.getItem(key)||"[]")}catch{return []}};
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
let tasks=read("j_tasks"),notes=read("j_notes"),events=read("j_events");
const today=new Date();$("#today").textContent=today.toLocaleDateString("ko-KR",{year:"numeric",month:"long",day:"numeric",weekday:"long"});
$("#eventDate").value=today.toISOString().slice(0,10);
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
function go(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===name));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
function empty(el,msg){el.innerHTML=`<div class="empty">${msg}</div>`}
function render(){
  $("#taskCount").textContent=tasks.filter(x=>!x.done).length;$("#noteCount").textContent=notes.length;$("#eventCount").textContent=events.filter(x=>x.date===today.toISOString().slice(0,10)).length;
  $("#assistantMessage").textContent=tasks.length||events.length?`현재 미완료 할 일 ${tasks.filter(x=>!x.done).length}개와 오늘 일정 ${events.filter(x=>x.date===today.toISOString().slice(0,10)).length}개가 있습니다. 우선순위를 정해 하나씩 진행해 보세요.`:"할 일과 일정을 등록하면 이곳에서 한눈에 확인할 수 있습니다.";
  const tl=$("#taskList");tl.innerHTML="";if(!tasks.length)empty(tl,"등록된 할 일이 없습니다.");
  tasks.forEach(x=>{const d=document.createElement("div");d.className="item"+(x.done?" done":"");d.innerHTML=`<input class="check" type="checkbox" ${x.done?"checked":""} aria-label="완료"><div class="item-main"><div class="item-title"></div><div class="item-meta">${new Date(x.created).toLocaleDateString("ko-KR")} 등록</div></div><button class="delete">삭제</button>`;d.querySelector(".item-title").textContent=x.text;d.querySelector(".check").onchange=e=>{x.done=e.target.checked;save("j_tasks",tasks);render()};d.querySelector(".delete").onclick=()=>{tasks=tasks.filter(y=>y.id!==x.id);save("j_tasks",tasks);render();toast("할 일을 삭제했습니다.")};tl.append(d)});
  const nl=$("#noteList");nl.innerHTML="";if(!notes.length)empty(nl,"저장된 메모가 없습니다.");
  notes.forEach(x=>{const d=document.createElement("div");d.className="item";const main=document.createElement("div");main.className="item-main";const title=document.createElement("div");title.className="item-title";title.textContent=x.title;const body=document.createElement("div");body.className="item-meta";body.style.whiteSpace="pre-wrap";body.textContent=x.body;main.append(title,body);const del=document.createElement("button");del.className="delete";del.textContent="삭제";del.onclick=()=>{notes=notes.filter(y=>y.id!==x.id);save("j_notes",notes);render();toast("메모를 삭제했습니다.")};d.append(main,del);nl.append(d)});
  const el=$("#eventList");el.innerHTML="";if(!events.length)empty(el,"등록된 일정이 없습니다.");
  events.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(x=>{const d=document.createElement("div");d.className="item";const main=document.createElement("div");main.className="item-main";const title=document.createElement("div");title.className="item-title";title.textContent=x.title;const meta=document.createElement("div");meta.className="item-meta";meta.textContent=x.date+" · "+(x.time||"시간 미정");main.append(title,meta);const del=document.createElement("button");del.className="delete";del.textContent="삭제";del.onclick=()=>{events=events.filter(y=>y.id!==x.id);save("j_events",events);render();toast("일정을 삭제했습니다.")};d.append(main,del);el.append(d)});
}
$("#taskForm").onsubmit=e=>{e.preventDefault();const text=$("#taskInput").value.trim();if(!text)return;tasks.unshift({id:crypto.randomUUID(),text,done:false,created:Date.now()});save("j_tasks",tasks);e.target.reset();render();toast("할 일을 등록했습니다.")};
$("#noteForm").onsubmit=e=>{e.preventDefault();notes.unshift({id:crypto.randomUUID(),title:$("#noteTitle").value.trim(),body:$("#noteBody").value.trim(),created:Date.now()});save("j_notes",notes);e.target.reset();render();toast("메모를 저장했습니다.")};
$("#eventForm").onsubmit=e=>{e.preventDefault();events.push({id:crypto.randomUUID(),title:$("#eventTitle").value.trim(),date:$("#eventDate").value,time:$("#eventTime").value});save("j_events",events);e.target.reset();$("#eventDate").value=today.toISOString().slice(0,10);render();toast("일정을 등록했습니다.")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();