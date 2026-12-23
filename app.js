const plans = {
 A:{name:"База и сила",items:[
 ["Жим гантелей лёжа","Грудь · трицепс","3 × 8–12",3,8,12],
 ["Тяга гантели одной рукой","Спина","3 × 10–15 на руку",3,10,15],
 ["Болгарские приседания","Ноги · ягодицы","3 × 10–12 на ногу",3,10,12],
 ["Жим гантелей сидя","Плечи · трицепс","2 × 8–12",2,8,12],
 ["Разведение гантелей в стороны","Средняя дельта","2 × 12–20",2,12,20],
 ["Планка","Корпус","3 × 30–60 сек.",3,30,60]
 ]},
 B:{name:"Объём и ноги",items:[
 ["Румынская тяга с гантелями","Задняя поверхность бедра · ягодицы","3 × 10–15",3,10,15],
 ["Жим гантелей на наклонной лавке","Грудь · трицепс","3 × 8–12",3,8,12],
 ["Тяга двух гантелей в наклоне","Спина","3 × 10–15",3,10,15],
 ["Выпады назад","Ноги · ягодицы","2 × 10–12 на ногу",2,10,12],
 ["Разведение гантелей в наклоне","Задняя дельта","2 × 12–20",2,12,20],
 ["Dead Bug","Корпус","3 × 10 на сторону",3,10,10]
 ]},
 C:{name:"Баланс и развитие",items:[
 ["Жим гантелей лёжа","Грудь · трицепс","3 × 10–12",3,10,12],
 ["Тяга гантели одной рукой","Спина","3 × 10–15 на руку",3,10,15],
 ["Приседания с гантелью","Ноги · ягодицы","3 × 12–15",3,12,15],
 ["Ягодичный мост с гантелью","Ягодицы","3 × 12–15",3,12,15],
 ["Сгибание рук с гантелями","Бицепс","2 × 10–15",2,10,15],
 ["Разгибание рук из-за головы","Трицепс","2 × 10–15",2,10,15]
 ]}
};
const titles={home:"Твой обзор",workout:"Тренировка",history:"История",progress:"Прогресс",coach:"Умный тренер",profile:"Профиль"};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let sessions=get("bodyup_sessions",get("iron_sessions",[])), weights=get("bodyup_weights",get("iron_weights",[{date:new Date().toISOString().slice(0,10),weight:75}]));
let currentPlan="A", timerInterval=null, timerRemaining=0, timerRunning=false;
const today=new Date().toISOString().slice(0,10);
document.getElementById("today").textContent=new Date().toLocaleDateString("ru-RU",{day:"numeric",month:"long",weekday:"long"});
document.getElementById("session-date").value=today;

function page(name){
 document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===name));
 document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===name));
 document.getElementById("page-title").textContent=titles[name];
 if(name==="history")renderHistory(); if(name==="progress")renderProgress(); if(name==="coach")renderCoach(); window.scrollTo(0,0);
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.go)));
document.querySelectorAll("[data-plan]").forEach(b=>b.addEventListener("click",()=>{document.getElementById("plan-select").value=b.dataset.plan;loadPlan(b.dataset.plan);page("workout")}));

function draftKey(){return "bodyup_draft_"+currentPlan}
function collectDraft(){
 const cards=[...document.querySelectorAll(".exercise")];
 return {plan:currentPlan,date:document.getElementById("session-date").value,exercises:cards.map(card=>({
  name:card.querySelector("h3").textContent.replace(/^\d+\.\s*/,""),
  sets:[...card.querySelectorAll(".sets:not(.head)")].map(row=>({weight:row.querySelectorAll("input")[0].value,reps:row.querySelectorAll("input")[1].value,done:row.querySelector(".check").checked}))
 }))};
}
function autosaveDraft(){
 if(!document.querySelector(".exercise"))return;
 put(draftKey(),collectDraft());
 const status=document.getElementById("save-status"); if(status)status.textContent="Черновик автоматически сохранён на этом устройстве.";
 updateActiveWorkout();
}
function loadPlan(code){
 currentPlan=code; const p=plans[code], draft=get(draftKey(),null);
 document.getElementById("workout-heading").textContent=`Тренировка ${code} · ${p.name}`;
 if(draft?.date)document.getElementById("session-date").value=draft.date;
 document.getElementById("exercise-list").innerHTML=p.items.map((e,i)=>{
  const saved=draft?.exercises?.[i]?.sets||[];
  return `<article class="exercise" data-exercise="${i}"><div class="exercise-head"><h3>${i+1}. ${e[0]}</h3><span class="target">${e[3]} подхода</span></div><p>${e[1]} · цель ${e[2]}</p><div class="sets head"><span>№</span><span>Вес, кг</span><span>Повторы</span><span>✓</span></div>${Array.from({length:e[3]},(_,n)=>{const s=saved[n]||{};return `<div class="sets" data-set="${n}"><span class="set-no">${n+1}</span><input type="number" min="0" max="100" step="0.5" placeholder="—" aria-label="Вес" value="${s.weight||""}"><input type="number" min="0" max="100" step="1" placeholder="${e[4]}–${e[5]}" aria-label="Повторения" value="${s.reps||""}"><input class="check" type="checkbox" aria-label="Подход выполнен" ${s.done?"checked":""}></div>`}).join("")}</article>`;
 }).join("");
 document.getElementById("session-date").value=draft?.date||today;
 document.querySelectorAll(".exercise input").forEach(inp=>{inp.addEventListener("input",autosaveDraft);inp.addEventListener("change",autosaveDraft)});
 updateActiveWorkout();
}
document.getElementById("plan-select").addEventListener("change",e=>loadPlan(e.target.value));
document.getElementById("session-date").addEventListener("change",autosaveDraft);

function findNextSet(){
 const cards=[...document.querySelectorAll(".exercise")];
 for(let i=0;i<cards.length;i++){
  const rows=[...cards[i].querySelectorAll(".sets:not(.head)")];
  for(let j=0;j<rows.length;j++)if(!rows[j].querySelector(".check").checked)return {card:cards[i],row:rows[j],exerciseIndex:i,setIndex:j};
 }
 return null;
}
function getSuggestedWeight(exerciseName){
 const logs=latestExerciseLogs(exerciseName);
 if(!logs.length)return "";
 const sets=logs[0].exercise.sets.filter(x=>x.done&&Number(x.weight)>0);
 return sets.length?String(Math.max(...sets.map(x=>Number(x.weight)))):"";
}
function exerciseArt(name){
 const lower=name.toLowerCase();
 let symbol="DUMBBELL", movement="СИЛОВОЕ УПРАЖНЕНИЕ";
 if(/жим/.test(lower)){symbol="PRESS";movement="ЖИМ ГАНТЕЛЕЙ"}
 else if(/тяга/.test(lower)){symbol="ROW";movement="ТЯГА ГАНТЕЛИ"}
 else if(/присед|выпад/.test(lower)){symbol="SQUAT";movement="РАБОТА НОГ"}
 else if(/румынская|мост/.test(lower)){symbol="HINGE";movement="РАБОТА ЗАДНЕЙ ЦЕПИ"}
 else if(/планка|dead bug/.test(lower)){symbol="CORE";movement="КОНТРОЛЬ КОРПУСА"}
 else if(/развед/.test(lower)){symbol="FLY";movement="ИЗОЛИРУЮЩЕЕ ДВИЖЕНИЕ"}
 else if(/сгибан|разгибан/.test(lower)){symbol="ARMS";movement="РАБОТА РУК"}
 return `<div class="exercise-art" aria-label="Иллюстрация силового упражнения"><div class="art-glow"></div><svg viewBox="0 0 320 190" role="img" aria-hidden="true"><defs><linearGradient id="artLine" x1="0" x2="1"><stop stop-color="#b9ec61"/><stop offset="1" stop-color="#e4ffad"/></linearGradient></defs><path class="art-floor" d="M26 160H294"/><circle class="art-head" cx="158" cy="42" r="13"/><path class="art-body" d="M158 58L151 105L128 139M151 105L179 139M153 73L111 91L91 75M153 73L197 91L218 74"/><path class="art-limb" d="M128 139L115 158M179 139L192 158"/><path class="art-weight" d="M78 63V87M70 67V83M86 67V83M210 62V86M202 66V82M218 66V82"/><path class="art-bench" d="M105 124H211M119 124L111 151M197 124L205 151"/><circle class="art-joint" cx="151" cy="105" r="4"/><circle class="art-joint" cx="153" cy="73" r="4"/></svg><div class="art-caption"><span>${symbol}</span><b>${movement}</b></div></div>`;
}
function updateActiveWorkout(){
 const box=document.getElementById("active-workout"); if(!box)return;
 const cards=[...document.querySelectorAll(".exercise")];
 const total=cards.reduce((n,c)=>n+c.querySelectorAll(".sets:not(.head)").length,0);
 const completed=cards.reduce((n,c)=>n+[...c.querySelectorAll(".sets:not(.head) .check")].filter(x=>x.checked).length,0);
 const next=findNextSet();
 if(!next){
  box.innerHTML=`<div class="active-done"><div class="done-mark">✓</div><span class="eyebrow">ТРЕНИРОВКА ЗАВЕРШЕНА</span><h3>Отличная работа!</h3><p>Все ${total} подходов выполнены. Сохрани тренировку, чтобы добавить её в историю.</p><div class="completion-track"><span style="width:100%"></span></div></div>`;
  return;
 }
 const item=plans[currentPlan].items[next.exerciseIndex];
 const rows=[...next.card.querySelectorAll(".sets:not(.head)")];
 const currentRow=rows[next.setIndex];
 const currentInputs=currentRow.querySelectorAll("input");
 const previous=next.setIndex>0?rows[next.setIndex-1]:null;
 const prevWeight=previous?.querySelectorAll("input")[0].value||getSuggestedWeight(item[0]);
 const prevReps=previous?.querySelectorAll("input")[1].value||"";
 const progress=total?Math.round(completed/total*100):0;
 const setDots=rows.map((row,i)=>`<span class="set-dot ${row.querySelector('.check').checked?'done':i===next.setIndex?'current':''}">${i+1}</span>`).join("");
 box.innerHTML=`<div class="session-progress"><div><span class="eyebrow">ТВОЯ ТРЕНИРОВКА ${currentPlan}</span><b>${completed} <small>/ ${total} подходов</small></b></div><span class="progress-percent">${progress}%</span><div class="progress-track"><span style="width:${progress}%"></span></div></div>
 <div class="guided-exercise"><div class="guided-heading"><div><span class="eyebrow">УПРАЖНЕНИЕ ${next.exerciseIndex+1} ИЗ ${plans[currentPlan].items.length}</span><h3>${item[0]}</h3><p>${item[1]}</p></div><span class="exercise-count">${next.exerciseIndex+1}/${plans[currentPlan].items.length}</span></div>
 ${exerciseArt(item[0])}
 <div class="set-selector"><div><span class="eyebrow">ТЕКУЩИЙ ПОДХОД</span><b>Подход ${next.setIndex+1} <small>из ${item[3]}</small></b></div><div class="set-dots">${setDots}</div></div>
 <div class="target-line"><span>ЦЕЛЬ НА ПОДХОД</span><b>${item[4]}–${item[5]} ${/сек/.test(item[2])?'секунд':'повторений'}</b></div>
 <div class="guided-inputs"><label><span>ВЕС <small>КГ</small></span><div class="number-control"><button type="button" class="stepper" id="weight-minus" aria-label="Уменьшить вес">−</button><input id="active-weight" type="number" min="0" max="100" step="0.5" placeholder="0" value="${currentInputs[0].value||prevWeight}"><button type="button" class="stepper" id="weight-plus" aria-label="Увеличить вес">+</button></div></label><label><span>${/сек/.test(item[2])?'ВРЕМЯ':'ПОВТОРЕНИЯ'}</span><div class="number-control"><button type="button" class="stepper" id="reps-minus" aria-label="Уменьшить повторения">−</button><input id="active-reps" type="number" min="0" max="300" step="1" placeholder="${item[4]}" value="${currentInputs[1].value||prevReps}"><button type="button" class="stepper" id="reps-plus" aria-label="Увеличить повторения">+</button></div></label></div>
 <div class="guided-actions"><button class="primary complete-button" id="complete-set">Подход выполнен <span>✓</span></button><button class="secondary skip-button" id="jump-exercise">Список упражнений</button></div></div>
 <div class="rest-panel"><div class="rest-clock"><span class="eyebrow">ОТДЫХ МЕЖДУ ПОДХОДАМИ</span><strong id="timer-display">${formatTime(timerRemaining||90)}</strong></div><div class="timer-actions"><button class="secondary" id="timer-toggle">${timerRunning?"Пауза":"Старт"}</button><button class="secondary" id="timer-plus">+15 сек.</button><button class="secondary" id="timer-skip">Пропустить</button></div></div>`;
 const bindStep=(id,inputId,delta,min=0)=>document.getElementById(id).addEventListener("click",()=>{const el=document.getElementById(inputId);el.value=String(Math.max(min,(Number(el.value)||0)+delta));el.dispatchEvent(new Event("input",{bubbles:true}));});
 bindStep("weight-minus","active-weight",-0.5);bindStep("weight-plus","active-weight",0.5);bindStep("reps-minus","active-reps",-1);bindStep("reps-plus","active-reps",1);
 document.getElementById("complete-set").addEventListener("click",()=>{
  const weight=document.getElementById("active-weight").value,reps=document.getElementById("active-reps").value;
  if(!reps){document.getElementById("active-reps").focus();return}
  currentInputs[0].value=weight;currentInputs[1].value=reps;currentRow.querySelector(".check").checked=true;
  autosaveDraft();startTimer(90);
 });
 document.getElementById("jump-exercise").addEventListener("click",()=>next.card.scrollIntoView({behavior:"smooth",block:"center"}));
 document.getElementById("timer-toggle").addEventListener("click",()=>timerRunning?pauseTimer():resumeTimer());
 document.getElementById("timer-plus").addEventListener("click",()=>{timerRemaining+=15;renderTimer()});
 document.getElementById("timer-skip").addEventListener("click",()=>{pauseTimer();timerRemaining=0;renderTimer()});
}
function formatTime(s){return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`}
function renderTimer(){const el=document.getElementById("timer-display");if(el)el.textContent=formatTime(timerRemaining)}
function startTimer(seconds){pauseTimer();timerRemaining=seconds;timerRunning=true;renderTimer();timerInterval=setInterval(()=>{timerRemaining=Math.max(0,timerRemaining-1);renderTimer();if(timerRemaining===0)pauseTimer()},1000);const btn=document.getElementById("timer-toggle");if(btn)btn.textContent="Пауза"}
function pauseTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null;timerRunning=false;const btn=document.getElementById("timer-toggle");if(btn)btn.textContent="Продолжить"}
function resumeTimer(){if(timerRemaining<=0){startTimer(90);return}timerRunning=true;timerInterval=setInterval(()=>{timerRemaining=Math.max(0,timerRemaining-1);renderTimer();if(timerRemaining===0)pauseTimer()},1000);const btn=document.getElementById("timer-toggle");if(btn)btn.textContent="Пауза"}

document.getElementById("save-session").addEventListener("click",()=>{
 const draft=collectDraft(), exercises=draft.exercises.map(e=>({name:e.name,sets:e.sets.filter(s=>s.weight||s.reps||s.done)})).filter(e=>e.sets.length);
 if(!exercises.length){document.getElementById("save-status").textContent="Заполни хотя бы один подход перед сохранением.";return}
 sessions.unshift({date:draft.date,plan:currentPlan,name:plans[currentPlan].name,exercises});
 put("bodyup_sessions",sessions);localStorage.removeItem(draftKey());
 

document.getElementById("sessions-stat").textContent=sessions.length;
 document.getElementById("save-status").textContent="Тренировка сохранена в историю.";
 document.getElementById("sessions-stat").textContent=sessions.length;
 renderHistory(); renderCoach();
});
function renderHistory(){
 const el=document.getElementById("history-list");
 el.innerHTML=sessions.length?sessions.map(s=>`<div class="history-item"><div><b>${s.date} · Тренировка ${s.plan}</b><small>${s.name} · ${s.exercises.length} упражнений</small></div><small>${s.exercises.reduce((a,e)=>a+e.sets.length,0)} подходов</small></div>`).join(""):'<div class="panel" style="padding:22px;color:var(--muted)">Пока нет сохранённых тренировок. Первая запись появится здесь.</div>';
}
function escSvg(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function lineChart(data,opts={}){
 if(!data.length)return '<div class="chart-empty">Пока недостаточно данных для графика.</div>';
 const W=640,H=210,L=42,R=16,T=18,B=34,vals=data.map(d=>d.value);let min=Math.min(...vals),max=Math.max(...vals);if(min===max){min-=1;max+=1}
 const x=i=>L+(data.length===1?(W-L-R)/2:i*(W-L-R)/(data.length-1)),y=v=>T+(max-v)*(H-T-B)/(max-min),pts=data.map((d,i)=>`${x(i)},${y(d.value)}`).join(' '),area=`${L},${H-B} ${pts} ${x(data.length-1)},${H-B}`;
 const ticks=[0,1,2,3].map(i=>{const v=min+(max-min)*i/3,yy=y(v);return `<line x1="${L}" y1="${yy}" x2="${W-R}" y2="${yy}" class="gridline"/><text x="${L-8}" y="${yy+4}" text-anchor="end" class="axis-label">${v.toFixed(opts.decimals??0)}</text>`}).join('');
 const dots=data.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.value)}" r="4" class="chart-dot"><title>${escSvg(d.label)}: ${d.value}</title></circle>`).join(''),labels=data.map((d,i)=>`<text x="${x(i)}" y="${H-10}" text-anchor="middle" class="axis-label">${escSvg(d.short||d.label)}</text>`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escSvg(opts.label||'График')}"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c3f36b" stop-opacity=".25"/><stop offset="1" stop-color="#c3f36b" stop-opacity="0"/></linearGradient></defs>${ticks}<polygon points="${area}" fill="url(#chartFill)"/><polyline points="${pts}" class="chart-line"/>${dots}${labels}</svg>`;
}
function barChart(data){
 if(!data.length)return '<div class="chart-empty">Сохрани первую тренировку, чтобы увидеть объём.</div>';
 const W=640,H=210,L=42,R=16,T=18,B=36,max=Math.max(1,...data.map(d=>d.value)),gap=10,bw=Math.max(12,(W-L-R-gap*(data.length-1))/data.length);
 const bars=data.map((d,i)=>{const h=(H-T-B)*d.value/max,xx=L+i*(bw+gap),yy=H-B-h;return `<rect x="${xx}" y="${yy}" width="${bw}" height="${h}" rx="5" class="chart-bar"><title>${escSvg(d.label)}: ${Math.round(d.value).toLocaleString('ru-RU')} кг</title></rect><text x="${xx+bw/2}" y="${H-10}" text-anchor="middle" class="axis-label">${escSvg(d.short)}</text>`}).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Тренировочный объём">${[0,.5,1].map(f=>{let yy=H-B-(H-T-B)*f;return `<line x1="${L}" y1="${yy}" x2="${W-R}" y2="${yy}" class="gridline"/><text x="${L-8}" y="${yy+4}" text-anchor="end" class="axis-label">${Math.round(max*f)}</text>`}).join('')}${bars}</svg>`;
}
function getSessionVolume(s){return s.exercises.reduce((sum,e)=>sum+e.sets.reduce((n,set)=>n+(Number(set.weight)>0&&Number(set.reps)>0?Number(set.weight)*Number(set.reps):0),0),0)}
function getExerciseSeries(name){return sessions.slice().reverse().map(s=>{const ex=s.exercises.find(e=>e.name===name);if(!ex)return null;const vals=ex.sets.map(x=>Number(x.weight)||0).filter(x=>x>0);return vals.length?{label:s.date,value:Math.max(...vals),short:s.date.slice(5)}:null}).filter(Boolean)}
function renderProgress(){
 const sortedWeights=weights.slice().sort((a,b)=>a.date.localeCompare(b.date));
 document.getElementById("weight-history").innerHTML=sortedWeights.slice().reverse().map(w=>`<span class="weight-chip">${w.date}: <b>${Number(w.weight).toFixed(1)} кг</b></span>`).join('');
 document.getElementById("weight-chart").innerHTML=lineChart(sortedWeights.map(w=>({label:w.date,short:w.date.slice(5),value:Number(w.weight)})),{decimals:1,label:"Изменение веса тела"});
 const trend=sortedWeights.length>1?sortedWeights.at(-1).weight-sortedWeights[0].weight:0;document.getElementById("weight-trend").textContent=sortedWeights.length>1?`${trend>0?'+':''}${trend.toFixed(1)} кг`:"Старт";
 const vd=sessions.slice(0,8).reverse().map(s=>({label:`${s.date} · ${s.plan}`,short:s.date.slice(5),value:getSessionVolume(s)}));document.getElementById("volume-chart").innerHTML=barChart(vd);
 const total=sessions.reduce((n,s)=>n+getSessionVolume(s),0);document.getElementById("volume-total").textContent=`${Math.round(total).toLocaleString('ru-RU')} кг`;
 const names=[...new Set(sessions.flatMap(s=>s.exercises.map(e=>e.name)))],sel=document.getElementById("strength-exercise"),prev=sel.value;sel.innerHTML=names.map(n=>`<option value="${escSvg(n)}">${escSvg(n)}</option>`).join('');if(names.includes(prev))sel.value=prev;
 const series=sel.value?getExerciseSeries(sel.value):[];document.getElementById("strength-chart").innerHTML=lineChart(series,{decimals:1,label:"Динамика рабочего веса"});
 document.getElementById("strength-summary").textContent=series.length?`Последний зафиксированный максимум: ${series.at(-1).value} кг. Всего точек: ${series.length}. Сравнивай результаты при одинаковой технике и амплитуде.`:"Запиши и сохрани подходы с весом и повторениями — здесь появится динамика.";
}
document.getElementById("strength-exercise").addEventListener("change",renderProgress);

function parseISODate(value){const [y,m,d]=String(value||"").split("-").map(Number);return y&&m&&d?new Date(y,m-1,d):null}
function daysAgo(date,days){const d=new Date(date);d.setDate(d.getDate()-days);d.setHours(0,0,0,0);return d}
function latestExerciseLogs(name){
 return sessions.filter(s=>s.exercises.some(e=>e.name===name)).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2).map(s=>({session:s,exercise:s.exercises.find(e=>e.name===name)}));
}
function coachAdvice(item){
 const [name,muscle,range,sets,min,max]=item,logs=latestExerciseLogs(name);
 if(!logs.length)return {kind:"start",title:"Собери исходные данные",body:`В первой тренировке подбери вес, с которым выполняешь ${min}–${max} повторений технично и оставляешь 1–3 повтора в запасе.`};
 const last=logs[0], valid=last.exercise.sets.filter(s=>s.done&&Number(s.reps)>0&&Number(s.weight)>=0);
 if(!valid.length)return {kind:"start",title:"Заполни дневник",body:"Сохрани вес и повторы хотя бы в одном рабочем подходе — тогда можно оценить прогресс."};
 const topWeight=Math.max(...valid.map(s=>Number(s.weight)||0));
 const allAtTop=valid.length>=sets && valid.every(s=>Number(s.reps)>=max);
 const atLimit=topWeight>=16;
 const bodyweightOnly=["Планка","Dead Bug"].includes(name);
 if(allAtTop&&bodyweightOnly)return {kind:"hold",title:"Усложняй контроль, а не спеши с нагрузкой",body:"Достиг верхней границы? Увеличь время под напряжением или замедли движение, сохраняя стабильное положение корпуса. Не добавляй вес, если теряется контроль техники."};
 if(allAtTop&&!atLimit)return {kind:"up",title:"Можно немного повысить нагрузку",body:`В прошлой записи все ${valid.length} подхода достигли верхней границы (${max} повторений). На следующей тренировке попробуй прибавить 0,5–1 кг на гантель и вернуться к нижней части диапазона. Не повышай вес, если техника ухудшается.`};
 if(allAtTop&&atLimit)return {kind:"limit",title:"Достигнут предел гантелей",body:"Оставь 16 кг и усложни вариант: добавь паузу в сложной точке, медленное опускание на 3 секунды или одностороннее выполнение, если оно безопасно для этого упражнения."};
 const avg=valid.reduce((n,s)=>n+Number(s.reps),0)/valid.length;
 if(avg<min)return {kind:"hold",title:"Сначала закрепи текущую нагрузку",body:`Среднее число повторений в последней записи ниже целевого диапазона. Не увеличивай вес; проверь отдых, амплитуду и технику. При необходимости немного снизь нагрузку.`};
 return {kind:"hold",title:"Сохрани вес и добавляй повторы",body:`Последняя запись: ${topWeight} кг, в среднем ${avg.toFixed(1)} повтора. Оставь вес прежним и постепенно добавляй повторения, пока все подходы не достигнут ${max}.`};
}
function renderCoach(){
 const now=new Date(),start=daysAgo(now,6);let week=sessions.filter(s=>{const d=parseISODate(s.date);return d&&d>=start&&d<=now}).length;
 const wc=document.getElementById("week-count");if(!wc)return;
 wc.textContent=`${week} / 3`;
 document.getElementById("week-message").textContent=week>=3?"Цель недели выполнена — сохрани восстановление.":`До недельной цели осталось ${3-week}. Двигайся в комфортном темпе.`;
 const order=["A","B","C"],last=sessions.slice().sort((a,b)=>b.date.localeCompare(a.date))[0],next=last?order[(order.indexOf(last.plan)+1)%3]:"A";
 document.getElementById("next-plan").textContent=`${next} · ${plans[next].name}`;
 document.getElementById("next-plan-note").textContent=last?`После последней записи от ${last.date}.`:`Начни с тренировки ${next}.`;
 const cards=order.flatMap(code=>plans[code].items.map(item=>({code,item}))).map(({code,item})=>{
  const a=coachAdvice(item),tone=a.kind==="up"?"coach-up":a.kind==="limit"?"coach-limit":a.kind==="hold"?"coach-hold":"coach-start";
  return `<article class="recommendation ${tone}"><div class="recommendation-top"><span>${code} · ${escSvg(item[0])}</span><b>${a.kind==="up"?"ПРОГРЕСС":a.kind==="limit"?"ЛИМИТ ВЕСА":a.kind==="hold"?"ЗАКРЕПЛЕНИЕ":"СТАРТ"}</b></div><strong>${a.title}</strong><p>${a.body}</p></article>`;
 }).join("");
 document.getElementById("coach-recommendations").innerHTML=cards;
}

document.getElementById("add-weight").addEventListener("click",()=>{
 const v=Number(document.getElementById("body-weight").value);if(v<30||v>300)return;
 weights.push({date:today,weight:v});put("bodyup_weights",weights);document.getElementById("weight-stat").innerHTML=`${v.toFixed(1)} <small>кг</small>`;document.getElementById("body-weight").value="";renderProgress();
});
document.getElementById("export-data").addEventListener("click",()=>{
 const data={app:"BODYUP",version:"0.7",exportedAt:new Date().toISOString(),sessions,weights,drafts:{A:get("bodyup_draft_A",get("iron_draft_A",null)),B:get("bodyup_draft_B",get("iron_draft_B",null)),C:get("bodyup_draft_C",get("iron_draft_C",null))}};
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download="bodyup-backup.json";a.click();URL.revokeObjectURL(a.href);
});
document.getElementById("import-data").addEventListener("click",()=>document.getElementById("import-file").click());
document.getElementById("import-file").addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 const status=document.getElementById("backup-status");
 try{
  const data=JSON.parse(await file.text());
  if(!["BODYUP","IRON"].includes(data.app)||!Array.isArray(data.sessions)||!Array.isArray(data.weights))throw new Error("Файл не похож на резервную копию BODYUP.");
  if(!confirm(`Заменить текущие данные? В копии: ${data.sessions.length} тренировок и ${data.weights.length} измерений веса.`))return;
  sessions=data.sessions;weights=data.weights;put("bodyup_sessions",sessions);put("bodyup_weights",weights);
  ["A","B","C"].forEach(code=>{const draft=data.drafts?.[code];if(draft)put(`bodyup_draft_${code}`,draft);else localStorage.removeItem(`bodyup_draft_${code}`)});
  document.getElementById("sessions-stat").textContent=sessions.length;
  document.getElementById("weight-stat").innerHTML=`${weights.at(-1)?.weight?.toFixed?.(1)||"75.0"} <small>кг</small>`;
  renderHistory();renderProgress();renderCoach();loadPlan(currentPlan);
  status.textContent="Резервная копия успешно восстановлена на этом устройстве.";
 }catch(err){status.textContent=err.message||"Не удалось прочитать файл резервной копии."}
 finally{e.target.value=""}
});

document.getElementById("sessions-stat").textContent=sessions.length;
document.getElementById("weight-stat").innerHTML=`${weights.at(-1)?.weight.toFixed(1)||"75.0"} <small>кг</small>`;
loadPlan("A");renderHistory();renderCoach();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
