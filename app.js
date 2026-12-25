const plans = {
 A:{name:"Грудь · спина · плечи · ноги · руки",items:[
 ["Жим гантелей лёжа","Грудь · трицепс","3 × 8–12",3,8,12],
 ["Тяга гантелей в наклоне двумя руками","Широчайшие · середина спины","3 × 10–15",3,10,15],
 ["Болгарские приседания","Квадрицепсы · ягодицы","3 × 8–12 на ногу",3,8,12],
 ["Выпады назад","Квадрицепсы · ягодицы","2 × 10–12 на ногу",2,10,12],
 ["Разведение гантелей в стороны","Средняя дельта · ширина плеч","3 × 12–20",3,12,20],
 ["Сгибание гантелей стоя","Бицепс","2 × 10–15",2,10,15],
 ["Молотковые сгибания","Бицепс · плечевая мышца","2 × 10–15",2,10,15],
 ["Разгибание гантели из-за головы","Трицепс","2 × 10–15",2,10,15]
 ]},
 B:{name:"Верх груди · спина · задняя цепь · руки",items:[
 ["Жим гантелей на наклонной лавке","Верх груди · трицепс","3 × 8–12",3,8,12],
 ["Тяга гантелей с опорой грудью","Широчайшие · середина спины","3 × 10–15",3,10,15],
 ["Румынская тяга с гантелями","Задняя поверхность бедра · ягодицы","3 × 8–12",3,8,12],
 ["Выпады назад","Квадрицепсы · ягодицы","2 × 10–12 на ногу",2,10,12],
 ["Разведение гантелей в наклоне","Задняя дельта · верх спины","3 × 12–20",3,12,20],
 ["Сгибание гантелей на наклонной скамье","Бицепс","2 × 10–15",2,10,15],
 ["Французский жим гантелей лёжа","Трицепс","2 × 10–15",2,10,15],
 ["Разгибание одной гантели в наклоне","Трицепс","2 × 10–15 на руку",2,10,15]
 ]},
 C:{name:"Грудь · ширина спины · плечи · ноги · руки",items:[
 ["Жим гантелей на наклонной лавке","Верх груди · трицепс","3 × 10–12",3,10,12],
 ["Тяга гантели одной рукой","Широчайшие · середина спины","3 × 10–15 на руку",3,10,15],
 ["Тяга гантелей в наклоне двумя руками","Широчайшие · середина спины","2 × 10–15",2,10,15],
 ["Приседания с гантелью","Квадрицепсы · ягодицы","3 × 10–15",3,10,15],
 ["Пуловер с гантелью","Широчайшие · грудные","2 × 10–15",2,10,15],
 ["Разведение гантелей в стороны","Средняя дельта · ширина плеч","3 × 12–20",3,12,20],
 ["Ягодичный мост с гантелью","Ягодицы","2 × 12–15",2,12,15],
 ["Сгибание гантелей стоя","Бицепс","2 × 10–15",2,10,15],
 ["Разгибание гантели из-за головы","Трицепс","2 × 10–15",2,10,15],
 ["Подъёмы на носки стоя с гантелями","Икры","3 × 12–20",3,12,20]
 ]}
};
const titles={home:"Твой обзор",workout:"Тренировка",calendar:"Календарь",history:"История",progress:"Прогресс",coach:"Умный тренер",profile:"Профиль"};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){showToast("Не удалось сохранить данные: хранилище переполнено.");return false}};
let sessions=get("bodyup_sessions",get("iron_sessions",[])), weights=get("bodyup_weights",get("iron_weights",[])), measurements=get("bodyup_measurements",[]);
let profile=get("bodyup_profile",{age:"",height:"",startWeight:""});
let currentPlan="A", timerInterval=null, timerRemaining=0, timerRunning=false;
let timerSoundEnabled=get("bodyup_timer_sound",true), audioContext=null;
let timerDuration=get("bodyup_timer_duration",90);
let timerVoiceEnabled=get("bodyup_timer_voice",true), lastSpokenSecond=null;
let schedule=get("bodyup_schedule",{A:"mon",B:"wed",C:"fri"});
let overrides=get("bodyup_overrides",{});
let setOverrides=get("bodyup_set_overrides",{});
let calendarMonth=new Date();calendarMonth.setDate(1);
const WEEKDAYS={mon:"ПН",tue:"ВТ",wed:"СР",thu:"ЧТ",fri:"ПТ",sat:"СБ",sun:"ВС"};
const WEEKDAY_KEYS=["mon","tue","wed","thu","fri","sat","sun"];
const today=isoDate(new Date());
document.getElementById("today").textContent=new Date().toLocaleDateString("ru-RU",{day:"numeric",month:"long",weekday:"long"});
document.getElementById("session-date").value=today;
let historyFilter="all";
let historyRange="all";
let volumeRange="8";
const activeWorkoutEl=document.getElementById("active-workout");
const warmupItems=[
 {key:"w1",title:"Круг руками и плечами",detail:"10–12 вращений в каждую сторону, медленно, без рывков"},
 {key:"w2",title:"Наклоны корпуса и скручивания",detail:"8–10 плавных наклонов вперёд-назад и поворотов корпуса"},
 {key:"w3",title:"Приседания без веса",detail:"10–12 медленных приседаний до комфортной глубины"},
 {key:"w4",title:"Планка 20–30 секунд",detail:"Ровная линия тела, корпус напряжён, не провисай в пояснице"},
 {key:"w5",title:"Лёгкие вращения локтями и кистями",detail:"10 вращений в каждую сторону, разогрей предплечья"}
];
const cooldownByPlan={
 A:[
  {key:"c1",title:"Растяжка груди у стены",detail:"30 секунд на каждую сторону, дыши ровно"},
  {key:"c2",title:"Растяжка широчайших",detail:"Возьмись за опору, отведи таз назад, 30 секунд"},
  {key:"c3",title:"Растяжка квадрицепса стоя",detail:"30 секунд на каждую ногу, колени рядом"},
  {key:"c4",title:"Растяжка задней дельты",detail:"Рука поперёк груди, второй рукой прижми к себе, 30 секунд на сторону"},
  {key:"c5",title:"Дыхание 4–6",detail:"4 секунды вдох, 6 секунд выдох, 6–8 циклов"}
 ],
 B:[
  {key:"c1",title:"Растяжка верхней части груди",detail:"Рука на стене чуть выше плеча, корпус вперёд, 30 секунд на сторону"},
  {key:"c2",title:"Растяжка широчайших",detail:"Возьмись за опору, отведи таз назад, 30 секунд"},
  {key:"c3",title:"Растяжка задней поверхности бедра",detail:"Сидя или стоя, тянись к носку, 30 секунд на ногу"},
  {key:"c4",title:"Растяжка трицепса",detail:"Локоть за голову, второй рукой тяни вниз, 30 секунд на сторону"},
  {key:"c5",title:"Дыхание 4–6",detail:"4 секунды вдох, 6 секунд выдох, 6–8 циклов"}
 ],
 C:[
  {key:"c1",title:"Растяжка груди у стены",detail:"30 секунд на каждую сторону, дыши ровно"},
  {key:"c2",title:"Растяжка широчайших",detail:"Возьмись за опору, отведи таз назад, 30 секунд"},
  {key:"c3",title:"Растяжка квадрицепса стоя",detail:"30 секунд на каждую ногу, колени рядом"},
  {key:"c4",title:"Растяжка икр",detail:"Упрись руками в стену, одна нога сзади, 30 секунд на сторону"},
  {key:"c5",title:"Растяжка бицепса",detail:"Рука на опоре, ладонь наружу, корпус отводим назад, 30 секунд на сторону"},
  {key:"c6",title:"Дыхание 4–6",detail:"4 секунды вдох, 6 секунд выдох, 6–8 циклов"}
 ]
};
let warmupDone=get("bodyup_warmup_done",{});
let cooldownDone=get("bodyup_cooldown_done",{});
let warmupCollapsed=get("bodyup_warmup_collapsed",false);
let cooldownCollapsed=get("bodyup_cooldown_collapsed",false);

function showToast(msg){const t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(showToast._t);showToast._t=setTimeout(()=>t.classList.remove("show"),2200)}

function page(name){
 document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===name));
 document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===name));
 document.getElementById("page-title").textContent=titles[name];
 if(name==="history")renderHistory(); if(name==="progress")renderProgress(); if(name==="coach")renderCoach(); if(name==="calendar")renderCalendar(); window.scrollTo(0,0);
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.go)));
document.querySelectorAll("[data-plan]").forEach(b=>b.addEventListener("click",()=>{document.getElementById("plan-select").value=b.dataset.plan;loadPlan(b.dataset.plan);page("workout")}));

function draftKey(){return "bodyup_draft_"+currentPlan}
function draftKeyFor(code){return "bodyup_draft_"+code}
function collectDraft(){
 const cards=[...document.querySelectorAll(".exercise")];
 const noteEl=document.getElementById("session-note");
 return {plan:currentPlan,date:document.getElementById("session-date").value,note:noteEl?noteEl.value:"",exercises:cards.map(card=>({
  name:card.querySelector("h3").textContent.replace(/^\d+\.\s*/,""),
  sets:[...card.querySelectorAll(".sets:not(.head)")].map(row=>({weight:row.querySelectorAll("input")[0].value,reps:row.querySelectorAll("input")[1].value,done:row.querySelector(".check").checked}))
 }))};
}
function autosaveDraft(){
 if(!document.querySelector(".exercise"))return;
 put(draftKey(),collectDraft());
 const status=document.getElementById("save-status"); if(status)status.textContent="Черновик автоматически сохранён на этом устройстве.";
 updateWorkoutProgress();
}
function setOverrideKey(plan,exerciseName){return plan+":"+exerciseName}
function getSetCount(plan,item){
 const key=setOverrideKey(plan,item[0]);
 const ov=setOverrides[key];
 return Number.isInteger(ov)&&ov>=1&&ov<=10?ov:item[3];
}
function setSetCount(plan,item,count){
 const key=setOverrideKey(plan,item[0]);
 if(count===item[3])delete setOverrides[key];
 else setOverrides[key]=count;
 put("bodyup_set_overrides",setOverrides);
}
function loadPlan(code){
 currentPlan=code; const p=plans[code], draft=get(draftKey(),null);
 document.getElementById("workout-heading").textContent=`Тренировка ${code} · ${p.name}`;
 if(draft?.date)document.getElementById("session-date").value=draft.date;
 document.getElementById("exercise-list").innerHTML=p.items.map((e,i)=>{
  const saved=draft?.exercises?.find(x=>x.name===e[0])?.sets||[];
  const count=getSetCount(code,e);
  return `<article class="exercise" data-exercise="${i}"><div class="exercise-head"><h3>${i+1}. ${e[0]}</h3><div class="exercise-controls"><span class="target">${count} ${count===1?"подход":"подхода"}</span><button type="button" class="set-count-btn minus" data-set-minus="${i}" aria-label="Убрать подход" ${count<=1?"disabled":""}>−</button><button type="button" class="set-count-btn" data-set-plus="${i}" aria-label="Добавить подход" ${count>=10?"disabled":""}>+</button></div></div><p>${e[1]} · цель ${e[2]}</p><div class="sets head"><span>№</span><span>Вес, кг</span><span>Повторы</span><span>✓</span></div>${Array.from({length:count},(_,n)=>{const s=saved[n]||{};return `<div class="sets" data-set="${n}"><span class="set-no">${n+1}</span><input type="number" min="0" max="100" step="0.5" placeholder="—" aria-label="Вес, подход ${n+1}" value="${s.weight||""}"><input type="number" min="0" max="100" step="1" placeholder="${e[4]}–${e[5]}" aria-label="Повторы, подход ${n+1}" value="${s.reps||""}"><input class="check" type="checkbox" aria-label="Подход ${n+1} выполнен" ${s.done?"checked":""}></div>`}).join("")}</article>`;
 }).join("");
 document.getElementById("session-date").value=draft?.date||today;
 const noteEl=document.getElementById("session-note");
 if(noteEl){noteEl.value=draft?.note||"";noteEl.oninput=autosaveDraft;}
 document.querySelectorAll(".exercise input").forEach(inp=>{inp.addEventListener("input",autosaveDraft);inp.addEventListener("change",autosaveDraft)});
 renderActiveWorkout();
 renderCooldown();
}
document.getElementById("plan-select").addEventListener("change",e=>loadPlan(e.target.value));
document.getElementById("session-date").addEventListener("change",autosaveDraft);
document.getElementById("exercise-list").addEventListener("click",e=>{
 const plus=e.target.closest("[data-set-plus]");
 const minus=e.target.closest("[data-set-minus]");
 if(!plus&&!minus)return;
 const idx=Number((plus||minus).dataset[plus?"setPlus":"setMinus"]);
 const item=plans[currentPlan].items[idx];
 if(!item)return;
 const cur=getSetCount(currentPlan,item);
 let next=plus?cur+1:cur-1;
 if(next<1)next=1;
 if(next>10)next=10;
 if(next===cur)return;
 const draft=collectDraft();
 if(plus&&next>cur){draft.exercises[idx].sets.push({weight:"",reps:"",done:false})}
 else if(minus&&next<cur){draft.exercises[idx].sets=draft.exercises[idx].sets.slice(0,next)}
 setSetCount(currentPlan,item,next);
 put(draftKey(),draft);
 loadPlan(currentPlan);
});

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
 const videos=[
  {match:/жим гантелей лёжа|жим гантелей лежа/,id:'ZaDlbm8E8Tg',title:'Жим гантелей лёжа',source:'OPEX Fitness'},
  {match:/жим.*наклон/,id:'IP4oeKh1Sd4',title:'Жим гантелей на наклонной лавке',source:'Max Euceda'},
  {match:/тяга гантели одной рукой/,id:'ufhQhwyrx-4',title:'Тяга гантели одной рукой',source:'BarBend'},
  {match:/тяга двух гантелей|тяга гантелей в наклоне|тяга гантелей с опорой/,id:'ufhQhwyrx-4',title:'Тяга гантелей в наклоне',source:'BarBend'},
  {match:/жим гантелей сидя/,id:'MqvN10OF5fo',title:'Жим гантелей над головой',source:'CrossFit'},
  {match:/развед.*сторон/,id:'zpUTA5i16kA',title:'Разведение гантелей в стороны',source:'Seth Feroce'},
  {match:/dead bug/,id:'bxn9FBrt4-A',title:'Dead Bug',source:'NASM'},
  {match:/разгибан/,id:'T1EO7u2n7WU',title:'Разгибание гантели из-за головы',source:'FITTR'},
  {match:/румынская/,id:'aa57T45iFSE',title:'Румынская тяга с гантелями',source:'NASM'},
  {match:/болгарские/,id:'bE1lKvBmlnQ',title:'Болгарские приседания с гантелями',source:'Torokhtiy Weightlifting'},
  {match:/выпад/,id:'b_e7Hr8JpAU',title:'Выпады назад',source:'BarBend'},
  {match:/планка/,id:'kSNboUqHmhU',title:'Планка',source:'UPEI Staff Get Active'},
  {match:/приседания с гантелью/,id:'LZ04CPXKTko',title:'Приседания с гантелью',source:'Torokhtiy Weightlifting'},
  {match:/развед.*наклон/,id:'zlfisQZSxU0',title:'Разведение гантелей в наклоне',source:'BarBend'}
 ];
 const item=videos.find(v=>v.match.test(lower));
 let movement='ТЕХНИКА УПРАЖНЕНИЯ',tip='Выполняй движение плавно и контролируй возврат в исходное положение.';
 if(/жим гантелей лёжа|жим гантелей лежа/.test(lower)){movement='ЖИМ ЛЁЖА';tip='Опускай гантели к уровню груди, локти держи под контролем.'}
 else if(/жим.*наклон/.test(lower)){movement='ЖИМ НА НАКЛОННОЙ';tip='Сохраняй контакт спины с лавкой, не своди гантели ударом.'}
 else if(/тяга/.test(lower)){movement='ТЯГА ГАНТЕЛЕЙ';tip='Веди локти назад, не округляй спину и не разворачивай корпус.'}
 else if(/болгарские|присед|выпад/.test(lower)){movement='РАБОТА НОГ';tip='Держи стопу устойчиво, колено направляй по линии носка.'}
 else if(/румынская/.test(lower)){movement='РУМЫНСКАЯ ТЯГА';tip='Отводи таз назад, сохраняя нейтральное положение спины.'}
 else if(/мост/.test(lower)){movement='ЯГОДИЧНЫЙ МОСТ';tip='Поднимай таз за счёт ягодиц, не переразгибай поясницу.'}
 else if(/жим гантелей сидя/.test(lower)){movement='ЖИМ НАД ГОЛОВОЙ';tip='Не прогибай поясницу, выжимай гантели по контролируемой траектории.'}
 else if(/развед.*сторон/.test(lower)){movement='РАЗВЕДЕНИЕ В СТОРОНЫ';tip='Поднимай локти примерно до уровня плеч, не раскачивай корпус.'}
 else if(/развед.*наклон/.test(lower)){movement='ЗАДНЯЯ ДЕЛЬТА';tip='Наклони корпус и разводи руки в стороны без рывков.'}
 else if(/планка/.test(lower)){movement='ПЛАНКА';tip='Удерживай прямую линию тела и не провисай в пояснице.'}
 else if(/dead bug/.test(lower)){movement='DEAD BUG';tip='Опускай противоположные руку и ногу, удерживая поясницу прижатой.'}
 else if(/сгибан/.test(lower)){movement='СГИБАНИЕ РУК';tip='Держи локти у корпуса и не помогай себе раскачиванием.'}
 else if(/разгибан|французский жим/.test(lower)){movement='РАЗГИБАНИЕ НА ТРИЦЕПС';tip='Сохраняй плечи и локти стабильными, не разводи локти широко.'}
 else if(/молотков/.test(lower)){movement='МОЛОТКОВЫЕ СГИБАНИЯ';tip='Держи ладони обращёнными друг к другу, не раскачивай корпус.'}
 else if(/сгибание гантелей на наклонной/.test(lower)){movement='СГИБАНИЕ НА БИЦЕПС';tip='Прижми спину к наклонной скамье и не уводи локти вперёд.'}
 else if(/пуловер/.test(lower)){movement='ПУЛОВЕР';tip='Слегка согни локти, опускай гантель за голову только в комфортной амплитуде.'}
 else if(/подъёмы на носки|подъемы на носки/.test(lower)){movement='ПОДЪЁМЫ НА НОСКИ';tip='Опускай пятки подконтрольно и поднимайся высоко без пружинящих рывков.'}
 else if(/с опорой грудью/.test(lower)){movement='ТЯГА С ОПОРОЙ ГРУДЬЮ';tip='Упрись грудью в наклонную скамью, тяни локти назад и не отрывай корпус.'}
 const searchUrl='https://www.youtube.com/results?search_query='+encodeURIComponent(name+' dumbbell exercise proper form demonstration');
 const media=item?`<iframe class="demo-video-frame" src="https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&mute=1&loop=1&playlist=${item.id}&controls=1&playsinline=1&rel=0" title="${item.title}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`:`<div class="demo-video-missing"><div class="demo-play">▶</div><b>Видеодемонстрация</b><span>Открой подборку роликов для этого упражнения</span><a href="${searchUrl}" target="_blank" rel="noopener">Смотреть видео <span>↗</span></a></div>`;
 return `<section class="exercise-demo" aria-label="Демонстрация: ${name}"><div class="demo-video">${media}<div class="demo-corner"><span class="demo-live-dot"></span> ${item?'ВИДЕОУРОК':'БИБЛИОТЕКА УПРАЖНЕНИЙ'}</div></div><div class="demo-caption"><div><span class="demo-kicker">${item?`ИСТОЧНИК · ${item.source.toUpperCase()}`:'ТЕХНИКА ВЫПОЛНЕНИЯ'}</span><b>${movement}</b><small>${tip}</small></div><a href="${searchUrl}" target="_blank" rel="noopener" aria-label="Найти видео упражнения">↗</a></div><p class="demo-note">Видео загружается из интернета. Остальные функции BODYUP продолжают работать офлайн.</p></section>`;
}
function updateWorkoutProgress(){
 if(!activeWorkoutEl)return;
 const cards=[...document.querySelectorAll(".exercise")];
 const total=cards.reduce((n,c)=>n+c.querySelectorAll(".sets:not(.head)").length,0);
 const completed=cards.reduce((n,c)=>n+[...c.querySelectorAll(".sets:not(.head) .check")].filter(x=>x.checked).length,0);
 const progress=total?Math.round(completed/total*100):0;
 const progressSpan=activeWorkoutEl.querySelector(".progress-track span");
 const percentEl=activeWorkoutEl.querySelector(".progress-percent");
 const countEl=activeWorkoutEl.querySelector(".session-progress b");
 if(progressSpan)progressSpan.style.width=progress+"%";
 if(percentEl)percentEl.textContent=progress+"%";
 if(countEl)countEl.innerHTML=`${completed} <small>/ ${total} подходов</small>`;
 document.querySelectorAll(".exercise").forEach(c=>c.classList.remove("current"));
 const next=findNextSet();
 if(next)next.card.classList.add("current");
}
function renderActiveWorkout(){
 if(!activeWorkoutEl)return;
 const cards=[...document.querySelectorAll(".exercise")];
 const total=cards.reduce((n,c)=>n+c.querySelectorAll(".sets:not(.head)").length,0);
 const completed=cards.reduce((n,c)=>n+[...c.querySelectorAll(".sets:not(.head) .check")].filter(x=>x.checked).length,0);
 const next=findNextSet();
 if(!next){
  activeWorkoutEl.innerHTML=`<div class="active-done"><div class="done-mark">✓</div><span class="eyebrow">ТРЕНИРОВКА ЗАВЕРШЕНА</span><h3>Отличная работа!</h3><p>Все ${total} подходов выполнены. Сохрани тренировку, чтобы добавить её в историю.</p><div class="completion-track"><span style="width:100%"></span></div></div>`;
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
 const durationOptions=[60,90,120,180].map(d=>`<option value="${d}" ${d===timerDuration?"selected":""}>${d} сек</option>`).join("");
 activeWorkoutEl.innerHTML=`<div class="session-progress"><div><span class="eyebrow">ТВОЯ ТРЕНИРОВКА ${currentPlan}</span><b>${completed} <small>/ ${total} подходов</small></b></div><span class="progress-percent">${progress}%</span><div class="progress-track"><span style="width:${progress}%"></span></div></div>
 <div class="guided-exercise"><div class="guided-heading"><div><span class="eyebrow">УПРАЖНЕНИЕ ${next.exerciseIndex+1} ИЗ ${plans[currentPlan].items.length}</span><h3>${item[0]}</h3><p>${item[1]}</p></div><span class="exercise-count">${next.exerciseIndex+1}/${plans[currentPlan].items.length}</span></div>
 ${exerciseArt(item[0])}
 <div class="set-selector"><div><span class="eyebrow">ТЕКУЩИЙ ПОДХОД</span><b>Подход ${next.setIndex+1} <small>из ${rows.length}</small></b></div><div class="set-dots">${setDots}</div></div>
 <div class="target-line"><span>ЦЕЛЬ НА ПОДХОД</span><b>${item[4]}–${item[5]} ${/сек/.test(item[2])?'секунд':'повторений'}</b></div>
 <div class="guided-inputs"><label><span>ВЕС <small>КГ</small></span><div class="number-control"><button type="button" class="stepper" id="weight-minus" aria-label="Уменьшить вес">−</button><input id="active-weight" type="number" min="0" max="100" step="0.5" placeholder="0" value="${currentInputs[0].value||prevWeight}"><button type="button" class="stepper" id="weight-plus" aria-label="Увеличить вес">+</button></div></label><label><span>${/сек/.test(item[2])?'ВРЕМЯ':'ПОВТОРЕНИЯ'}</span><div class="number-control"><button type="button" class="stepper" id="reps-minus" aria-label="Уменьшить повторения">−</button><input id="active-reps" type="number" min="0" max="300" step="1" placeholder="${item[4]}" value="${currentInputs[1].value||prevReps}"><button type="button" class="stepper" id="reps-plus" aria-label="Увеличить повторения">+</button></div></label></div>
 <div class="guided-actions"><button class="primary complete-button" id="complete-set">Подход выполнен <span>✓</span></button><button class="secondary skip-button" id="jump-exercise">Список упражнений</button></div></div>
 <div class="rest-panel"><div class="rest-clock"><span class="eyebrow">ОТДЫХ МЕЖДУ ПОДХОДАМИ</span><strong id="timer-display">${formatTime(timerRemaining||timerDuration)}</strong></div><div class="timer-actions"><button class="secondary" id="timer-toggle">${timerRunning?"Пауза":"Старт"}</button><button class="secondary" id="timer-plus">+15 сек.</button><button class="secondary" id="timer-skip">Пропустить</button><select id="timer-duration" aria-label="Длительность отдыха">${durationOptions}</select></div><div class="timer-sound-row"><label><input id="timer-sound" type="checkbox" ${timerSoundEnabled?"checked":""}> Звуковой сигнал в конце отдыха</label><label><input id="timer-voice" type="checkbox" ${timerVoiceEnabled?"checked":""}> Голосовой отсчёт (3–2–1)</label><button class="secondary timer-test" id="timer-test" type="button">Проверить звук</button></div><p class="timer-hint">Когда таймер закончится, прозвучит сигнал — пора начинать следующий подход.</p></div>`;
 const bindStep=(id,inputId,delta,min=0)=>document.getElementById(id).addEventListener("click",()=>{const el=document.getElementById(inputId);el.value=String(Math.max(min,(Number(el.value)||0)+delta));el.dispatchEvent(new Event("input",{bubbles:true}));});
 bindStep("weight-minus","active-weight",-0.5);bindStep("weight-plus","active-weight",0.5);bindStep("reps-minus","active-reps",-1);bindStep("reps-plus","active-reps",1);
 document.getElementById("complete-set").addEventListener("click",()=>{
  const weight=document.getElementById("active-weight").value,reps=document.getElementById("active-reps").value;
  if(!reps){document.getElementById("active-reps").focus();return}
  currentInputs[0].value=weight;currentInputs[1].value=reps;currentRow.querySelector(".check").checked=true;
  autosaveDraft();
  renderActiveWorkout();
  startTimer(timerDuration);
 });
 document.getElementById("jump-exercise").addEventListener("click",()=>next.card.scrollIntoView({behavior:"smooth",block:"center"}));
 document.getElementById("timer-toggle").addEventListener("click",()=>timerRunning?pauseTimer():resumeTimer());
 document.getElementById("timer-sound").addEventListener("change",e=>{timerSoundEnabled=e.target.checked;put("bodyup_timer_sound",timerSoundEnabled);if(timerSoundEnabled)unlockTimerAudio()});
 document.getElementById("timer-voice").addEventListener("change",e=>{timerVoiceEnabled=e.target.checked;put("bodyup_timer_voice",timerVoiceEnabled);if(timerVoiceEnabled)speakTimerNumber(3)});
 document.getElementById("timer-test").addEventListener("click",()=>{unlockTimerAudio();playTimerChime();if(timerVoiceEnabled)speakTimerNumber(3)});
 document.getElementById("timer-plus").addEventListener("click",()=>{timerRemaining+=15;renderTimer()});
 document.getElementById("timer-skip").addEventListener("click",()=>{pauseTimer();timerRemaining=0;renderTimer()});
 document.getElementById("timer-duration").addEventListener("change",e=>{timerDuration=Number(e.target.value)||90;put("bodyup_timer_duration",timerDuration);if(!timerRunning){timerRemaining=timerDuration;renderTimer()}});
}
function formatTime(s){return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`}
function renderTimer(){const el=document.getElementById("timer-display");if(el)el.textContent=formatTime(timerRemaining)}
function unlockTimerAudio(){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)return;
 try{if(!audioContext)audioContext=new AudioCtx();if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});}catch(e){}
}
function playTimerChime(){
 if(!timerSoundEnabled)return;
 unlockTimerAudio();if(!audioContext)return;
 try{
  const ctx=audioContext,now=ctx.currentTime;
  [880,1174.66,1567.98].forEach((frequency,i)=>{
   const start=now+i*.22,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type="sine";osc.frequency.setValueAtTime(frequency,start);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.22,start+.025);gain.gain.exponentialRampToValueAtTime(.0001,start+.19);
   osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.2);
  });
 }catch(e){}
}
function speakTimerNumber(n){
 if(!timerVoiceEnabled)return;
 try{
  if(!("speechSynthesis" in window))return;
  const synth=window.speechSynthesis;
  try{synth.cancel()}catch(e){}
  const u=new SpeechSynthesisUtterance(String(n));
  u.lang="ru-RU";u.rate=0.95;u.pitch=1;u.volume=1;
  synth.speak(u);
 }catch(e){}
}
function tickTimer(){
 timerRemaining=Math.max(0,timerRemaining-1);
 renderTimer();
 if(timerRemaining>0&&timerRemaining<=3&&lastSpokenSecond!==timerRemaining){lastSpokenSecond=timerRemaining;setTimeout(()=>speakTimerNumber(timerRemaining),40)}
 if(timerRemaining===0){pauseTimer();playTimerChime();lastSpokenSecond=null}
}
function startTimer(seconds){pauseTimer();unlockTimerAudio();timerRemaining=seconds;timerRunning=true;lastSpokenSecond=null;renderTimer();timerInterval=setInterval(tickTimer,1000);const btn=document.getElementById("timer-toggle");if(btn)btn.textContent="Пауза"}
function pauseTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null;timerRunning=false;const btn=document.getElementById("timer-toggle");if(btn)btn.textContent="Продолжить"}
function resumeTimer(){unlockTimerAudio();if(timerRemaining<=0){startTimer(timerDuration);return}lastSpokenSecond=null;timerRunning=true;timerInterval=setInterval(tickTimer,1000);const btn=document.getElementById("timer-toggle");if(btn)btn.textContent="Пауза"}

document.getElementById("save-session").addEventListener("click",()=>{
 const draft=collectDraft(), exercises=draft.exercises.map(e=>({name:e.name,sets:e.sets.filter(s=>s.weight||s.reps||s.done)})).filter(e=>e.sets.length);
 if(!exercises.length){document.getElementById("save-status").textContent="Заполни хотя бы один подход перед сохранением.";return}
 sessions.unshift({date:draft.date,plan:currentPlan,name:plans[currentPlan].name,exercises,note:(draft.note||"").trim()});
 put("bodyup_sessions",sessions);localStorage.removeItem(draftKey());
 pauseTimer();timerRemaining=0;
 document.getElementById("sessions-stat").textContent=sessions.length;
 document.getElementById("save-status").textContent="Тренировка сохранена в историю.";
 renderHistory(); renderCoach(); renderProgress(); renderCalendar(); renderTodayBanner();
 const noteEl=document.getElementById("session-note"); if(noteEl)noteEl.value="";
 warmupDone={};cooldownDone={};
 put("bodyup_warmup_done",warmupDone);put("bodyup_cooldown_done",cooldownDone);
 renderWarmup();renderCooldown();
 showToast("Тренировка сохранена");
});
function renderHistory(){
 const el=document.getElementById("history-list");
 const clearButton=document.getElementById("clear-history");
 if(clearButton)clearButton.disabled=sessions.length===0;
 let filtered=historyFilter==="all"?sessions:sessions.filter(s=>s.plan===historyFilter);
 if(historyRange!=="all"){
  const now=new Date();
  const cutoff=new Date(now);
  if(historyRange==="month")cutoff.setMonth(cutoff.getMonth()-1);
  else if(historyRange==="3months")cutoff.setMonth(cutoff.getMonth()-3);
  const cutoffIso=isoDate(cutoff);
  filtered=filtered.filter(s=>s.date>=cutoffIso);
 }
 el.innerHTML=filtered.length?filtered.map(s=>{
  const idx=sessions.indexOf(s);
  const noteHtml=s.note?`<div class="history-note">${escSvg(s.note)}</div>`:"";
  return `<div class="history-item"><div class="history-info"><b>${escSvg(s.date)} · Тренировка ${escSvg(s.plan)}</b><small>${escSvg(s.name)} · ${s.exercises.length} упражнений</small><small>${s.exercises.reduce((a,e)=>a+e.sets.length,0)} подходов</small>${noteHtml}</div><div class="history-actions"><button class="secondary" type="button" data-repeat-session="${idx}" aria-label="Повторить тренировку ${escSvg(s.date)}">Повторить</button><button class="danger danger-small" type="button" data-delete-session="${idx}" aria-label="Удалить тренировку ${escSvg(s.date)}">Удалить</button></div></div>`;
 }).join(""):`<div class="panel history-empty">${historyFilter==="all"&&historyRange==="all"?"Пока нет сохранённых тренировок. Первая запись появится здесь.":"Нет тренировок по выбранным фильтрам."}</div>`;
}
function refreshSessionViews(){
 put("bodyup_sessions",sessions);
 document.getElementById("sessions-stat").textContent=sessions.length;
 renderHistory();renderProgress();renderCoach();renderCalendar();renderTodayBanner();
}
document.getElementById("history-list").addEventListener("click",e=>{
 const repeatBtn=e.target.closest("[data-repeat-session]");
 if(repeatBtn){
  const session=sessions[Number(repeatBtn.dataset.repeatSession)];
  if(!session)return;
  const draft={plan:session.plan,date:today,note:session.note||"",exercises:session.exercises.map(ex=>({name:ex.name,sets:ex.sets.map(s=>({weight:s.weight,reps:s.reps,done:false}))}))};
  put(draftKeyFor(session.plan),draft);
  document.getElementById("plan-select").value=session.plan;
  loadPlan(session.plan);
  page("workout");
  showToast("Тренировка подставлена в черновик");
  return;
 }
 const button=e.target.closest("[data-delete-session]");
 if(!button)return;
 const index=Number(button.dataset.deleteSession),session=sessions[index];
 if(!session)return;
 if(!confirm(`Удалить тренировку от ${session.date} (${session.plan})? Это действие нельзя отменить.`))return;
 sessions.splice(index,1);refreshSessionViews();showToast("Тренировка удалена");
});
document.getElementById("clear-history").addEventListener("click",()=>{
 if(!sessions.length)return;
 if(!confirm(`Удалить всю историю тренировок (${sessions.length} записей)? Данные веса тела, профиль и незавершённые тренировки сохранятся.`))return;
 sessions=[];refreshSessionViews();showToast("История очищена");
});
document.getElementById("history-filter-plan").addEventListener("change",e=>{historyFilter=e.target.value;renderHistory()});
document.getElementById("history-filter-range").addEventListener("change",e=>{historyRange=e.target.value;renderHistory()});
function escSvg(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let chartCounter=0;
function lineChart(data,opts={}){
 if(!data.length)return '<div class="chart-empty">Пока недостаточно данных для графика.</div>';
 const W=640,H=210,L=42,R=16,T=18,B=34,vals=data.map(d=>d.value);let min=Math.min(...vals),max=Math.max(...vals);if(min===max){min-=1;max+=1}
 const id="chartFill"+(++chartCounter);
 const x=i=>L+(data.length===1?(W-L-R)/2:i*(W-L-R)/(data.length-1)),y=v=>T+(max-v)*(H-T-B)/(max-min),pts=data.map((d,i)=>`${x(i)},${y(d.value)}`).join(' '),area=`${L},${H-B} ${pts} ${x(data.length-1)},${H-B}`;
 const ticks=[0,1,2,3].map(i=>{const v=min+(max-min)*i/3,yy=y(v);return `<line x1="${L}" y1="${yy}" x2="${W-R}" y2="${yy}" class="gridline"/><text x="${L-8}" y="${yy+4}" text-anchor="end" class="axis-label">${v.toFixed(opts.decimals??0)}</text>`}).join('');
 const dots=data.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d.value)}" r="4" class="chart-dot"><title>${escSvg(d.label)}: ${d.value}</title></circle>`).join(''),labels=data.map((d,i)=>`<text x="${x(i)}" y="${H-10}" text-anchor="middle" class="axis-label">${escSvg(d.short||d.label)}</text>`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escSvg(opts.label||'График')}"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c3f36b" stop-opacity=".25"/><stop offset="1" stop-color="#c3f36b" stop-opacity="0"/></linearGradient></defs>${ticks}<polygon points="${area}" fill="url(#${id})"/><polyline points="${pts}" class="chart-line"/>${dots}${labels}</svg>`;
}
function barChart(data){
 if(!data.length)return '<div class="chart-empty">Сохрани первую тренировку, чтобы увидеть объём.</div>';
 const W=640,H=210,L=42,R=16,T=18,B=36,max=Math.max(1,...data.map(d=>d.value)),gap=10,bw=Math.max(12,(W-L-R-gap*(data.length-1))/data.length);
 const step=Math.max(1,Math.ceil(data.length/10));
 const bars=data.map((d,i)=>{const h=(H-T-B)*d.value/max,xx=L+i*(bw+gap),yy=H-B-h;const showLabel=i%step===0;return `<rect x="${xx}" y="${yy}" width="${bw}" height="${h}" rx="5" class="chart-bar"><title>${escSvg(d.label)}: ${Math.round(d.value).toLocaleString('ru-RU')} кг</title></rect><text x="${xx+bw/2}" y="${Math.max(10,yy-4)}" text-anchor="middle" class="chart-bar-value">${Math.round(d.value)}</text>${showLabel?`<text x="${xx+bw/2}" y="${H-10}" text-anchor="middle" class="axis-label">${escSvg(d.short)}</text>`:""}`}).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Тренировочный объём">${[0,.5,1].map(f=>{let yy=H-B-(H-T-B)*f;return `<line x1="${L}" y1="${yy}" x2="${W-R}" y2="${yy}" class="gridline"/><text x="${L-8}" y="${yy+4}" text-anchor="end" class="axis-label">${Math.round(max*f)}</text>`}).join('')}${bars}</svg>`;
}
function getSessionVolume(s){return s.exercises.reduce((sum,e)=>sum+e.sets.reduce((n,set)=>n+(Number(set.weight)>0&&Number(set.reps)>0?Number(set.weight)*Number(set.reps):0),0),0)}
function e1rm(weight,reps){return weight*(1+reps/30)}
function getExerciseSeries(name){
 return sessions.slice().reverse().map(s=>{
  const ex=s.exercises.find(e=>e.name===name);if(!ex)return null;
  let best=0;
  ex.sets.forEach(x=>{const w=Number(x.weight)||0,r=Number(x.reps)||0;if(w>0&&r>0){const v=e1rm(w,r);if(v>best)best=v}});
  return best>0?{label:s.date,value:Math.round(best*10)/10,short:s.date.slice(5)}:null;
 }).filter(Boolean);
}
const measurementFields=[
 {key:"chest",label:"Грудь"},{key:"waist",label:"Талия"},{key:"shoulders",label:"Плечи"},
 {key:"arm",label:"Рука"},{key:"thigh",label:"Бедро"},{key:"calf",label:"Голень"}
];
function renderMeasurements(){
 const cards=document.getElementById("measurement-cards"),history=document.getElementById("measurement-history");
 if(!cards||!history)return;
 const sorted=measurements.slice().sort((a,b)=>a.date.localeCompare(b.date));
 cards.innerHTML=measurementFields.map(field=>{
  const points=sorted.filter(m=>Number(m[field.key])>0);
  const latest=points.at(-1),previous=points.at(-2),delta=latest&&previous?Number(latest[field.key])-Number(previous[field.key]):null;
  const change=delta===null?"Пока нет динамики":`${delta>0?"+":""}${delta.toFixed(1)} см к прошлому замеру`;
  const chart=points.length>1?lineChart(points.map(m=>({label:m.date,short:m.date.slice(5),value:Number(m[field.key])})),{decimals:1,label:`Изменение: ${field.label.toLowerCase()}`}):'<div class="chart-empty">Добавь ещё один замер для графика.</div>';
  return `<article class="panel measurement-card"><div class="measurement-card-head"><span>${field.label}</span><strong>${latest?`${Number(latest[field.key]).toFixed(1)} <small>см</small>`:"—"}</strong></div><p class="muted">${change}</p><div class="measurement-chart">${chart}</div></article>`;
 }).join("");
 history.innerHTML=sorted.length?sorted.slice().reverse().map(m=>{
  const values=measurementFields.filter(f=>Number(m[f.key])>0).map(f=>`${f.label}: ${Number(m[f.key]).toFixed(1)} см`).join(" · ");
  return `<div class="measurement-row"><div><b>${escSvg(m.date)}</b><small>${escSvg(values||"Нет значений")}</small></div><button class="danger danger-small" type="button" data-delete-measurement="${escSvg(m.date)}">Удалить</button></div>`;
 }).join(""):'<div class="chart-empty">Пока нет замеров. Добавь первую запись выше.</div>';
}
document.getElementById("measurement-date").value=today;
document.getElementById("save-measurements").addEventListener("click",()=>{
 const date=document.getElementById("measurement-date").value||today,record={date};
 const status=document.getElementById("measurement-status");
 for(const f of measurementFields){const raw=document.getElementById(`measure-${f.key}`).value;if(raw!==""){const n=Number(raw);if(!Number.isFinite(n)||n<=0){status.textContent=`Проверь значение поля «${f.label}».`;return}record[f.key]=n}}
 const values=measurementFields.filter(f=>record[f.key]>0);
 if(!values.length){status.textContent="Введи хотя бы один замер.";return}
 const index=measurements.findIndex(m=>m.date===date);
 if(index>=0)measurements[index]={...measurements[index],...record};else measurements.push(record);
 put("bodyup_measurements",measurements);
 measurementFields.forEach(f=>document.getElementById(`measure-${f.key}`).value="");
 status.textContent=`Замеры за ${date} сохранены.`;renderMeasurements();renderCoach();showToast("Замеры сохранены");
});
document.getElementById("measurement-history").addEventListener("click",e=>{
 const button=e.target.closest("[data-delete-measurement]");if(!button)return;
 const date=button.dataset.deleteMeasurement;
 if(!confirm(`Удалить замеры за ${date}?`))return;
 measurements=measurements.filter(m=>m.date!==date);put("bodyup_measurements",measurements);renderMeasurements();renderCoach();showToast("Замеры удалены");
});

function renderProgress(){
 renderMeasurements();
 const sortedWeights=weights.slice().sort((a,b)=>a.date.localeCompare(b.date));
 document.getElementById("weight-history").innerHTML=sortedWeights.slice().reverse().map(w=>`<span class="weight-chip">${w.date}: <b>${Number(w.weight).toFixed(1)} кг</b><button type="button" data-delete-weight="${escSvg(w.date)}" aria-label="Удалить запись веса за ${escSvg(w.date)}">✕</button></span>`).join('');
 document.getElementById("weight-chart").innerHTML=lineChart(sortedWeights.map(w=>({label:w.date,short:w.date.slice(5),value:Number(w.weight)})),{decimals:1,label:"Изменение веса тела"});
 const trend=sortedWeights.length>1?sortedWeights.at(-1).weight-sortedWeights[0].weight:0;document.getElementById("weight-trend").textContent=sortedWeights.length>1?`${trend>0?'+':''}${trend.toFixed(1)} кг`:"Старт";
 renderVolumeChart();
 const names=[...new Set(sessions.flatMap(s=>s.exercises.map(e=>e.name)))],sel=document.getElementById("strength-exercise"),prev=sel.value;sel.innerHTML=names.length?names.map(n=>`<option value="${escSvg(n)}">${escSvg(n)}</option>`).join(''):'<option value="">Нет данных</option>';if(names.includes(prev))sel.value=prev;
 const series=sel.value?getExerciseSeries(sel.value):[];document.getElementById("strength-chart").innerHTML=lineChart(series,{decimals:1,label:"Динамика оценки 1ПМ"});
 document.getElementById("strength-summary").textContent=series.length?`Последняя оценка 1ПМ: ${series.at(-1).value} кг. Всего точек: ${series.length}. Оценка по формуле Epley приблизительна и работает лучше всего при повторах до 10–12.`:"Запиши и сохрани подходы с весом и повторениями — здесь появится динамика.";
 renderWeightStat();
}
document.getElementById("strength-exercise").addEventListener("change",renderProgress);
document.getElementById("weight-history").addEventListener("click",e=>{
 const button=e.target.closest("[data-delete-weight]");if(!button)return;
 const date=button.dataset.deleteWeight;
 if(!confirm(`Удалить запись веса за ${date}?`))return;
 weights=weights.filter(w=>w.date!==date);
 put("bodyup_weights",weights);
 renderProgress();renderCoach();showToast("Запись веса удалена");
});

function volumeDataForRange(range){
 if(range==="8"){
  return sessions.slice(0,8).reverse().map(s=>({label:`${s.date} · ${s.plan}`,short:s.date.slice(5),value:getSessionVolume(s)}));
 }
 if(range==="week"){
  const map=new Map();
  sessions.forEach(s=>{
   const d=parseISODate(s.date);if(!d)return;
   const monday=new Date(d);const dow=(monday.getDay()+6)%7;monday.setDate(monday.getDate()-dow);monday.setHours(0,0,0,0);
   const key=isoDate(monday);
   map.set(key,(map.get(key)||0)+getSessionVolume(s));
  });
  const sorted=[...map.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
  return sorted.map(([key,value])=>({label:`Неделя с ${key}`,short:key.slice(8)+"."+key.slice(5,7),value}));
 }
 if(range==="month"){
  const map=new Map();
  sessions.forEach(s=>{
   const d=parseISODate(s.date);if(!d)return;
   const key=s.date.slice(0,7);
   map.set(key,(map.get(key)||0)+getSessionVolume(s));
  });
  const sorted=[...map.entries()].sort((a,b)=>a[0].localeCompare(b[0]));
  return sorted.map(([key,value])=>{const [y,m]=key.split("-");const label=new Date(Number(y),Number(m)-1,1).toLocaleDateString("ru-RU",{month:"short",year:"numeric"});return {label,short:label,value}});
 }
 return [];
}
function renderVolumeChart(){
 const range=volumeRange;
 const data=volumeDataForRange(range);
 const chartEl=document.getElementById("volume-chart");
 const totalEl=document.getElementById("volume-total");
 const subEl=document.getElementById("volume-subtitle");
 if(chartEl)chartEl.innerHTML=barChart(data);
 const total=data.reduce((n,d)=>n+d.value,0);
 if(totalEl)totalEl.textContent=`${Math.round(total).toLocaleString('ru-RU')} кг`;
 if(subEl){
  if(range==="8")subEl.textContent="Сумма вес × повторения за последние 8 тренировок";
  else if(range==="week")subEl.textContent="Сумма по неделям (ПН–ВС)";
  else subEl.textContent="Сумма по месяцам";
 }
 document.querySelectorAll("[data-volume-range]").forEach(b=>{
  const active=b.dataset.volumeRange===range;
  b.classList.toggle("active",active);
  b.setAttribute("aria-selected",active?"true":"false");
 });
}
document.querySelectorAll("[data-volume-range]").forEach(b=>b.addEventListener("click",()=>{volumeRange=b.dataset.volumeRange;renderVolumeChart()}));

function isoDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function weekdayKey(d){return WEEKDAY_KEYS[(d.getDay()+6)%7]}
function planForDate(dateObj){
 const iso=isoDate(dateObj);
 if(Object.prototype.hasOwnProperty.call(overrides,iso))return overrides[iso];
 const wd=weekdayKey(dateObj);
 for(const code of ["A","B","C"])if(schedule[code]===wd)return code;
 return null;
}
function sessionOnDate(iso){return sessions.find(s=>s.date===iso)}
function renderCalendar(){
 const grid=document.getElementById("calendar-grid");if(!grid)return;
 const y=calendarMonth.getFullYear(),m=calendarMonth.getMonth();
 document.getElementById("cal-month").textContent=calendarMonth.toLocaleDateString("ru-RU",{month:"long",year:"numeric"});
 const first=new Date(y,m,1),startOffset=(first.getDay()+6)%7,daysInMonth=new Date(y,m+1,0).getDate();
 const cells=[];
 for(let i=0;i<startOffset;i++)cells.push(null);
 for(let d=1;d<=daysInMonth;d++)cells.push(new Date(y,m,d));
 while(cells.length%7)cells.push(null);
 const todayIso=isoDate(new Date());
 let planned=0,done=0,missed=0;
 grid.innerHTML=cells.map((dateObj)=>{
  if(!dateObj)return `<div class="cal-day other-month" aria-hidden="true"></div>`;
  const iso=isoDate(dateObj),plan=planForDate(dateObj),session=sessionOnDate(iso);
  const isPast=iso<todayIso,isToday=iso===todayIso;
  let cls="cal-day";
  if(isToday)cls+=" today";
  if(session&&plan){cls+=" done";done++;planned++}
  else if(plan&&isPast){cls+=" missed";missed++;planned++}
  else if(plan){cls+=" planned";planned++}
  const hasOverride=Object.prototype.hasOwnProperty.call(overrides,iso);
  const planBadge=plan?`<span class="cal-plan ${plan}">${plan}</span>`:"";
  const transferBadge=hasOverride?`<span class="cal-transfer-badge">перенос</span>`:"";
  return `<button type="button" class="${cls}" data-cal-date="${iso}" data-cal-plan="${plan||""}" aria-label="${dateObj.getDate()} ${dateObj.toLocaleDateString("ru-RU",{month:"long"})}${plan?", тренировка "+plan:""}"><span class="cal-num">${dateObj.getDate()}</span>${planBadge}${transferBadge}<span class="cal-more" data-cal-more="${iso}" role="button" aria-label="Действия с днём ${iso}">⋯</span></button>`;
 }).join("");
 const pct=planned?Math.round(done/planned*100):0;
 document.getElementById("calendar-stats").innerHTML=`<div class="cal-stat"><span>ВЫПОЛНЕНО</span><strong>${done}</strong></div><div class="cal-stat"><span>ЗАПЛАНИРОВАНО</span><strong>${planned}</strong></div><div class="cal-stat"><span>ПРОПУЩЕНО</span><strong>${missed}</strong></div><div class="cal-stat"><span>ПЛАН, %</span><strong>${pct}%</strong></div>`;
}
document.getElementById("calendar-grid").addEventListener("click",e=>{
 const more=e.target.closest("[data-cal-more]");
 if(more){openDaySheet(more.dataset.calMore);return}
 const btn=e.target.closest("[data-cal-date]");if(!btn)return;
 const date=btn.dataset.calDate,plan=btn.dataset.calPlan;
 if(!plan)return;
 document.getElementById("plan-select").value=plan;
 document.getElementById("session-date").value=date;
 loadPlan(plan);
 document.getElementById("session-date").value=date;
 page("workout");
});
document.getElementById("cal-prev").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar()});
document.getElementById("cal-next").addEventListener("click",()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar()});
document.getElementById("cal-transfer-reset").addEventListener("click",()=>{
 if(!Object.keys(overrides).length){showToast("Переносов нет");return}
 if(!confirm("Сбросить все переносы и вернуться к расписанию по дням недели?"))return;
 overrides={};
 put("bodyup_overrides",overrides);
 renderCalendar();renderTodayBanner();
 showToast("Переносы сброшены");
});
function initScheduleSelects(){
 for(const code of ["A","B","C"]){
  const sel=document.getElementById("sched-"+code);
  sel.innerHTML=WEEKDAY_KEYS.map(k=>`<option value="${k}" ${schedule[code]===k?"selected":""}>${WEEKDAYS[k]}</option>`).join("");
 }
}
document.querySelectorAll("[data-schedule]").forEach(sel=>sel.addEventListener("change",e=>{
 const code=e.target.dataset.schedule,val=e.target.value;
 for(const other of ["A","B","C"])if(other!==code&&schedule[other]===val){schedule[other]=schedule[code]}
 schedule[code]=val;
 put("bodyup_schedule",schedule);
 initScheduleSelects();
 renderCalendar();
}));
initScheduleSelects();

const sheetBackdrop=document.getElementById("sheet-backdrop");
const sheetEl=document.getElementById("sheet");
function openSheet(html){
 sheetEl.innerHTML=html;
 sheetEl.hidden=false;sheetBackdrop.hidden=false;
 requestAnimationFrame(()=>{sheetBackdrop.classList.add("show");sheetEl.classList.add("show")});
}
function closeSheet(){
 sheetBackdrop.classList.remove("show");sheetEl.classList.remove("show");
 setTimeout(()=>{sheetEl.hidden=true;sheetBackdrop.hidden=true;sheetEl.innerHTML=""},260);
}
sheetBackdrop.addEventListener("click",closeSheet);
function formatDateLong(iso){const d=parseISODate(iso);return d?d.toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"}):iso}
function planLabel(plan){return plan?`Тренировка ${plan}`:"Нет тренировки"}
function openDaySheet(iso){
 const plan=planForDate(parseISODate(iso));
 const hasOverride=Object.prototype.hasOwnProperty.call(overrides,iso);
 const session=sessionOnDate(iso);
 const actions=[];
 if(plan)actions.push(`<button type="button" data-sheet-action="open">Открыть тренировку ${plan}</button>`);
 if(plan)actions.push(`<button type="button" data-sheet-action="transfer">Перенести на другой день…</button>`);
 if(plan)actions.push(`<button type="button" class="sheet-danger" data-sheet-action="remove">Убрать тренировку в этот день</button>`);
 if(hasOverride)actions.push(`<button type="button" data-sheet-action="reset">Вернуть по расписанию</button>`);
 actions.push(`<button type="button" class="sheet-close" data-sheet-action="cancel">Отмена</button>`);
 openSheet(`<div class="sheet-handle"></div><h3 class="sheet-title" id="sheet-title">${escSvg(formatDateLong(iso))}</h3><p class="sheet-sub">${plan?escSvg(planLabel(plan)):session?"Тренировка выполнена":"Нет тренировки"}${hasOverride?" · перенос":""}</p><div class="sheet-actions">${actions.join("")}</div>`);
 sheetEl.querySelectorAll("[data-sheet-action]").forEach(btn=>btn.addEventListener("click",()=>{
  const action=btn.dataset.sheetAction;
  if(action==="open"){closeSheet();document.getElementById("plan-select").value=plan;document.getElementById("session-date").value=iso;loadPlan(plan);document.getElementById("session-date").value=iso;page("workout")}
  else if(action==="transfer"){openTransferSheet(iso,plan)}
  else if(action==="remove"){overrides[iso]=null;put("bodyup_overrides",overrides);closeSheet();renderCalendar();renderTodayBanner();showToast("Тренировка убрана из этого дня")}
  else if(action==="reset"){delete overrides[iso];put("bodyup_overrides",overrides);closeSheet();renderCalendar();renderTodayBanner();showToast("День возвращён к расписанию")}
  else closeSheet();
 }));
}
function openTransferSheet(srcIso,plan){
 const todayDate=new Date();todayDate.setHours(0,0,0,0);
 const days=[];
 for(let i=0;i<21;i++){
  const d=new Date(todayDate);d.setDate(d.getDate()+i);
  const iso=isoDate(d);
  if(iso===srcIso)continue;
  const p=planForDate(d);
  days.push({iso,d,p});
 }
 const grid=days.map(({iso,d,p})=>`<button type="button" class="sheet-date" data-transfer-to="${iso}"><b>${d.toLocaleDateString("ru-RU",{weekday:"short",day:"numeric",month:"short"})}</b><span class="sheet-date-plan ${p||'none'}">${p?`Тренировка ${p}`:"—"}</span></button>`).join("");
 openSheet(`<div class="sheet-handle"></div><h3 class="sheet-title" id="sheet-title">Куда перенести тренировку ${plan}?</h3><p class="sheet-sub">Выбери день. На исходный день встанет «нет тренировки».</p><div class="sheet-date-grid">${grid}</div><div class="sheet-actions"><button type="button" class="sheet-close" data-sheet-action="cancel">Отмена</button></div>`);
 sheetEl.querySelectorAll("[data-transfer-to]").forEach(btn=>btn.addEventListener("click",()=>{
  const dst=btn.dataset.transferTo;
  overrides[srcIso]=null;
  overrides[dst]=plan;
  put("bodyup_overrides",overrides);
  closeSheet();
  renderCalendar();renderTodayBanner();
  showToast(`Тренировка ${plan} перенесена на ${dst}`);
 }));
 const cancel=sheetEl.querySelector('[data-sheet-action="cancel"]');
 if(cancel)cancel.addEventListener("click",closeSheet);
}

function renderWarmup(){
 const list=document.getElementById("warmup-list");if(!list)return;
 const panel=document.getElementById("warmup-panel");
 const btn=document.getElementById("warmup-toggle");
 if(panel)panel.classList.toggle("collapsed",warmupCollapsed);
 if(btn)btn.textContent=warmupCollapsed?"Развернуть":"Свернуть";
 list.innerHTML=warmupItems.map(it=>`<label class="warmup-item ${warmupDone[it.key]?"done":""}"><input type="checkbox" data-warmup="${it.key}" ${warmupDone[it.key]?"checked":""}><span class="warmup-text"><b>${escSvg(it.title)}</b><small>${escSvg(it.detail)}</small></span></label>`).join("");
 list.querySelectorAll("[data-warmup]").forEach(inp=>inp.addEventListener("change",e=>{
  warmupDone[e.target.dataset.warmup]=e.target.checked;
  put("bodyup_warmup_done",warmupDone);
  renderWarmup();
 }));
}
function renderCooldown(){
 const list=document.getElementById("cooldown-list");if(!list)return;
 const panel=document.getElementById("cooldown-panel");
 const btn=document.getElementById("cooldown-toggle");
 if(panel)panel.classList.toggle("collapsed",cooldownCollapsed);
 if(btn)btn.textContent=cooldownCollapsed?"Развернуть":"Свернуть";
 const items=cooldownByPlan[currentPlan]||cooldownByPlan.A;
 list.innerHTML=items.map(it=>{
  const key=currentPlan+":"+it.key;
  const done=!!cooldownDone[key];
  return `<label class="warmup-item ${done?"done":""}"><input type="checkbox" data-cooldown="${key}" ${done?"checked":""}><span class="warmup-text"><b>${escSvg(it.title)}</b><small>${escSvg(it.detail)}</small></span></label>`;
 }).join("");
 list.querySelectorAll("[data-cooldown]").forEach(inp=>inp.addEventListener("change",e=>{
  cooldownDone[e.target.dataset.cooldown]=e.target.checked;
  put("bodyup_cooldown_done",cooldownDone);
  renderCooldown();
 }));
}
document.getElementById("warmup-toggle").addEventListener("click",()=>{warmupCollapsed=!warmupCollapsed;put("bodyup_warmup_collapsed",warmupCollapsed);renderWarmup()});
document.getElementById("cooldown-toggle").addEventListener("click",()=>{cooldownCollapsed=!cooldownCollapsed;put("bodyup_cooldown_collapsed",cooldownCollapsed);renderCooldown()});

const PAGES_ORDER=["home","workout","calendar","history","progress","coach","profile"];
let touchStartX=null,touchStartY=null,touchStartTime=0;
const swipeIndicator=document.createElement("div");
swipeIndicator.className="page-swipe-indicator";
document.body.appendChild(swipeIndicator);
function currentPageName(){
 const active=document.querySelector(".page.active");
 return active?active.id:"home";
}
function showSwipeIndicator(text){
 swipeIndicator.textContent=text;
 swipeIndicator.classList.add("show");
 clearTimeout(showSwipeIndicator._t);
 showSwipeIndicator._t=setTimeout(()=>swipeIndicator.classList.remove("show"),900);
}
document.addEventListener("touchstart",e=>{
 if(e.touches.length!==1)return;
 const t=e.touches[0];
 if(e.target.closest("input,textarea,select,button,.sheet,.sheet-backdrop")){touchStartX=null;return}
 touchStartX=t.clientX;touchStartY=t.clientY;touchStartTime=Date.now();
},{passive:true});
document.addEventListener("touchend",e=>{
 if(touchStartX===null)return;
 const t=e.changedTouches[0];
 const dx=t.clientX-touchStartX,dy=t.clientY-touchStartY,dt=Date.now()-touchStartTime;
 touchStartX=null;
 if(dt>600)return;
 if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;
 const current=currentPageName();
 const idx=PAGES_ORDER.indexOf(current);
 if(idx<0)return;
 const nextIdx=dx<0?idx+1:idx-1;
 if(nextIdx<0||nextIdx>=PAGES_ORDER.length)return;
 page(PAGES_ORDER[nextIdx]);
 showSwipeIndicator(titles[PAGES_ORDER[nextIdx]]);
},{passive:true});

function renderWeightStat(){
 const statEl=document.getElementById("weight-stat");
 const startEl=document.getElementById("weight-start");
 const deltaEl=document.getElementById("weight-delta");
 const noteEl=document.getElementById("weight-note");
 if(!statEl)return;
 const sorted=weights.slice().sort((a,b)=>a.date.localeCompare(b.date));
 const current=sorted.at(-1);
 const startVal=Number(profile.startWeight)||0;
 const currentVal=current?Number(current.weight):0;
 statEl.innerHTML=current?`${currentVal.toFixed(1)} <small>кг</small>`:"— <small>кг</small>";
 if(startEl)startEl.textContent=startVal?`Старт: ${startVal.toFixed(1)} кг`:"Старт: —";
 if(deltaEl){
  if(startVal&&currentVal){
   const d=currentVal-startVal;
   deltaEl.textContent=`${d>0?"+":""}${d.toFixed(1)} кг`;
   deltaEl.className="weight-delta "+(d>0.05?"up":d<-0.05?"down":"flat");
  }else{deltaEl.textContent="";deltaEl.className="weight-delta"}
 }
 if(noteEl)noteEl.textContent=current?`Последняя запись: ${current.date}`:"Добавь вес в разделе «Прогресс»";
}

function todayPlan(){
 return planForDate(new Date());
}
function startTodayWorkout(){
 const plan=todayPlan();
 if(!plan){showToast("Сегодня по расписанию тренировки нет");return}
 document.getElementById("plan-select").value=plan;
 document.getElementById("session-date").value=today;
 loadPlan(plan);
 document.getElementById("session-date").value=today;
 page("workout");
}
document.getElementById("quick-start").addEventListener("click",startTodayWorkout);
function renderTodayBanner(){
 const box=document.getElementById("today-banner");
 if(!box)return;
 const plan=todayPlan();
 const todaySession=sessions.find(s=>s.date===today);
 if(todaySession){
  box.hidden=false;
  box.className="today-banner";
  box.innerHTML=`<div><b>Сегодня тренировка ${escSvg(todaySession.plan)} уже выполнена</b><small>${escSvg(todaySession.name)} · ${todaySession.exercises.reduce((a,e)=>a+e.sets.length,0)} подходов</small></div><div class="today-banner-actions"><button class="secondary" type="button" data-go="progress">Открыть прогресс</button></div>`;
  box.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.go)));
  return;
 }
 if(!plan){
  box.hidden=false;
  box.className="today-banner rest";
  box.innerHTML=`<div><b>Сегодня день отдыха</b><small>По расписанию тренировок нет. Можно восстановиться или повторить лёгкую сессию.</small></div><div class="today-banner-actions"><button class="secondary" type="button" data-go="calendar">Календарь</button></div>`;
  box.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.go)));
  return;
 }
 box.hidden=false;
 box.className="today-banner";
 box.innerHTML=`<div><b>Сегодня по плану: тренировка ${plan}</b><small>${escSvg(plans[plan].name)}</small></div><div class="today-banner-actions"><button class="primary" type="button" id="banner-start">Начать <span>→</span></button><button class="secondary" type="button" data-go="calendar">Календарь</button></div>`;
 const startBtn=document.getElementById("banner-start");
 if(startBtn)startBtn.addEventListener("click",startTodayWorkout);
 box.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.go)));
}

function parseISODate(value){const [y,m,d]=String(value||"").split("-").map(Number);return y&&m&&d?new Date(y,m-1,d):null}
function daysAgo(date,days){const d=new Date(date);d.setDate(d.getDate()-days);d.setHours(0,0,0,0);return d}
function latestExerciseLogs(name){
 return sessions.filter(s=>s.exercises.some(e=>e.name===name)).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2).map(s=>({session:s,exercise:s.exercises.find(e=>e.name===name)}));
}
function coachAdvice(item,planCode){
 const [name,muscle,range,defaultSets,min,max]=item,logs=latestExerciseLogs(name);
 const sets=planCode?getSetCount(planCode,item):defaultSets;
 if(!logs.length)return {kind:"start",title:"Собери исходные данные",body:`В первой тренировке подбери вес, с которым выполняешь ${min}–${max} повторений технично и оставляешь 1–3 повтора в запасе.`};
 const last=logs[0], valid=last.exercise.sets.filter(s=>(s.done||Number(s.reps)>0)&&(Number(s.weight)>=0||Number(s.reps)>0));
 if(!valid.length)return {kind:"start",title:"Заполни дневник",body:"Сохрани вес и повторы хотя бы в одном рабочем подходе — тогда можно оценить прогресс."};
 const workingSets=valid.filter(s=>Number(s.reps)>0);
 const topWeight=Math.max(...workingSets.map(s=>Number(s.weight)||0),0);
 const allAtTop=workingSets.length>=sets && workingSets.every(s=>Number(s.reps)>=max);
 const atLimit=topWeight>=16;
 const bodyweightOnly=["Планка","Dead Bug"].includes(name);
 if(allAtTop&&bodyweightOnly)return {kind:"hold",title:"Усложняй контроль, а не спеши с нагрузкой",body:"Достиг верхней границы? Увеличь время под напряжением или замедли движение, сохраняя стабильное положение корпуса. Не добавляй вес, если теряется контроль техники."};
 if(allAtTop&&!atLimit)return {kind:"up",title:"Можно немного повысить нагрузку",body:`В прошлой записи все ${workingSets.length} подхода достигли верхней границы (${max} повторений). На следующей тренировке попробуй прибавить 0,5–1 кг на гантель и вернуться к нижней части диапазона. Не повышай вес, если техника ухудшается.`};
 if(allAtTop&&atLimit)return {kind:"limit",title:"Достигнут предел гантелей",body:"Оставь 16 кг и усложни вариант: добавь паузу в сложной точке, медленное опускание на 3 секунды или одностороннее выполнение, если оно безопасно для этого упражнения."};
 const avg=workingSets.reduce((n,s)=>n+Number(s.reps),0)/Math.max(1,workingSets.length);
 if(avg<min)return {kind:"hold",title:"Сначала закрепи текущую нагрузку",body:`Среднее число повторений в последней записи ниже целевого диапазона. Не увеличивай вес; проверь отдых, амплитуду и технику. При необходимости немного снизь нагрузку.`};
 return {kind:"hold",title:"Сохрани вес и добавляй повторы",body:`Последняя запись: ${topWeight} кг, в среднем ${avg.toFixed(1)} повтора. Оставь вес прежним и постепенно добавляй повторения, пока все подходы не достигнут ${max}.`};
}
function trendValue(records,key){
 const cutoff=daysAgo(new Date(),30),list=records.filter(x=>parseISODate(x.date)&&parseISODate(x.date)>=cutoff&&Number(x[key])>0).slice().sort((a,b)=>a.date.localeCompare(b.date));
 if(list.length<2)return null;
 const first=Number(list[0][key]),last=Number(list.at(-1)[key]);
 return {delta:last-first,from:list[0].date,to:list.at(-1).date,count:list.length,last};
}
function trendLabel(result,unit){return result?`${result.delta>0?"+":""}${result.delta.toFixed(1)} ${unit}`:"Недостаточно данных"}
function renderCoachBodyTrend(){
 const box=document.getElementById("coach-body-trend");if(!box)return;
 const w=trendValue(weights,"weight"),waist=trendValue(measurements,"waist"),chest=trendValue(measurements,"chest");
 const metric=(label,value,detail)=>`<div class="body-trend-metric"><span>${label}</span><strong>${value}</strong><small>${detail}</small></div>`;
 const detail=x=>x?`${x.from} → ${x.to}`:"Нужно минимум 2 записи за 30 дней";
 let note="Записывай вес и замеры регулярно, желательно в одинаковых условиях. По двум цифрам нельзя точно определить, сколько набрано мышц или жира.";
 if(w&&waist){
  if(w.delta>0.2&&waist.delta<=0)note="Вес растёт, а талия пока не увеличилась. Это может быть обнадёживающим сочетанием, но не доказывает прирост мышц: продолжай наблюдать за трендом и силовыми показателями.";
  else if(w.delta>0.2&&waist.delta>0.5)note="Вес и талия растут. Не спеши увеличивать калорийность: проверь средний тренд ещё 2–3 недели и оцени питание, восстановление и силовые результаты.";
  else if(w.delta<-.2)note="Вес снижается. Если цель — набор мышечной массы, проверь, хватает ли питания и восстановления, особенно если падают рабочие веса.";
 }
 box.innerHTML=`<div class="coach-panel-head"><div><span class="eyebrow">ДИНАМИКА ФОРМЫ · 30 ДНЕЙ</span><h3>Вес и замеры тела</h3></div><span class="coach-pill">Тренд, не диагноз</span></div><div class="body-trend-grid">${metric("ВЕС",trendLabel(w,"кг"),detail(w))}${metric("ТАЛИЯ",trendLabel(waist,"см"),detail(waist))}${metric("ГРУДЬ",trendLabel(chest,"см"),detail(chest))}</div><p class="body-trend-note">${note}</p>`;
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
  const a=coachAdvice(item,code),tone=a.kind==="up"?"coach-up":a.kind==="limit"?"coach-limit":a.kind==="hold"?"coach-hold":"coach-start";
  return `<article class="recommendation ${tone}"><div class="recommendation-top"><span>${code} · ${escSvg(item[0])}</span><b>${a.kind==="up"?"ПРОГРЕСС":a.kind==="limit"?"ЛИМИТ ВЕСА":a.kind==="hold"?"ЗАКРЕПЛЕНИЕ":"СТАРТ"}</b></div><strong>${a.title}</strong><p>${a.body}</p></article>`;
 }).join("");
 document.getElementById("coach-recommendations").innerHTML=cards;
 renderCoachBodyTrend();
}

document.getElementById("add-weight").addEventListener("click",()=>{
 const input=document.getElementById("body-weight"),v=Number(input.value);
 if(!Number.isFinite(v)||v<30||v>300){showToast("Введи вес от 30 до 300 кг");return}
 const existing=weights.findIndex(w=>w.date===today);
 if(existing>=0)weights[existing]={...weights[existing],weight:v};
 else weights.push({date:today,weight:v});
 if(!put("bodyup_weights",weights))return;
 input.value="";
 renderProgress();renderCoach();renderWeightStat();
 showToast(existing>=0?"Вес за сегодня обновлён":"Вес записан");
});
function loadProfileInputs(){
 document.getElementById("profile-age").value=profile.age??"";
 document.getElementById("profile-height").value=profile.height??"";
 document.getElementById("profile-start-weight").value=profile.startWeight??"";
}
document.getElementById("save-profile").addEventListener("click",()=>{
 const status=document.getElementById("profile-status");
 const age=Number(document.getElementById("profile-age").value);
 const height=Number(document.getElementById("profile-height").value);
 const startWeight=Number(document.getElementById("profile-start-weight").value);
 const errors=[];
 if(age&&(age<10||age>100))errors.push("возраст (10–100)");
 if(height&&(height<100||height>250))errors.push("рост (100–250)");
 if(startWeight&&(startWeight<30||startWeight>300))errors.push("вес (30–300)");
 if(errors.length){status.textContent="Проверь значения: "+errors.join(", ")+".";return}
 profile={age:age||"",height:height||"",startWeight:startWeight||""};
 put("bodyup_profile",profile);
 status.textContent="Профиль сохранён.";showToast("Профиль сохранён");
 if(profile.startWeight&&weights.length===0){
  weights.push({date:today,weight:Number(profile.startWeight)});
  put("bodyup_weights",weights);
  renderProgress();
 }
 renderWeightStat();
});

document.getElementById("export-data").addEventListener("click",()=>{
 const data={app:"BODYUP",version:"1.7",exportedAt:new Date().toISOString(),sessions,weights,measurements,profile,schedule,overrides,setOverrides,preferences:{timerSoundEnabled,timerVoiceEnabled,timerDuration,warmupCollapsed,cooldownCollapsed,warmupDone,cooldownDone},drafts:{A:get("bodyup_draft_A",get("iron_draft_A",null)),B:get("bodyup_draft_B",get("iron_draft_B",null)),C:get("bodyup_draft_C",get("iron_draft_C",null))}};
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download="bodyup-backup.json";a.click();URL.revokeObjectURL(a.href);
});
document.getElementById("import-data").addEventListener("click",()=>document.getElementById("import-file").click());
document.getElementById("import-file").addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 const status=document.getElementById("backup-status");
 try{
  const data=JSON.parse(await file.text());
  if(!["BODYUP","IRON"].includes(data.app)||!Array.isArray(data.sessions)||!Array.isArray(data.weights))throw new Error("Файл не похож на резервную копию BODYUP.");
  if(!confirm(`Заменить текущие данные? В копии: ${data.sessions.length} тренировок, ${data.weights.length} записей веса и ${(data.measurements||[]).length} записей замеров тела.`))return;
  const nextSessions=data.sessions;
  const nextWeights=data.weights.map(w=>({date:String(w.date||""),weight:Number(w.weight)})).filter(w=>w.date&&Number.isFinite(w.weight));
  const nextMeasurements=Array.isArray(data.measurements)?data.measurements.filter(m=>m&&m.date).map(m=>({...m})):[];
  const nextProfile=data.profile&&typeof data.profile==="object"?{age:data.profile.age??"",height:data.profile.height??"",startWeight:data.profile.startWeight??""}:{age:"",height:"",startWeight:""};
  const nextSchedule=data.schedule&&typeof data.schedule==="object"?{A:data.schedule.A||"mon",B:data.schedule.B||"wed",C:data.schedule.C||"fri"}:{A:"mon",B:"wed",C:"fri"};
  const nextOverrides=data.overrides&&typeof data.overrides==="object"?{...data.overrides}:{};
  const nextSetOverrides=data.setOverrides&&typeof data.setOverrides==="object"?{...data.setOverrides}:{};
  const nextPrefs={timerSoundEnabled,timerVoiceEnabled,timerDuration,warmupCollapsed,cooldownCollapsed,warmupDone,cooldownDone};
  const storageUpdates={
   bodyup_sessions:nextSessions,bodyup_weights:nextWeights,bodyup_measurements:nextMeasurements,
   bodyup_profile:nextProfile,bodyup_schedule:nextSchedule,bodyup_overrides:nextOverrides,
   bodyup_set_overrides:nextSetOverrides
  };
  const prefs=data.preferences&&typeof data.preferences==="object"?data.preferences:null;
  if(prefs){
   if(typeof prefs.timerSoundEnabled==="boolean")nextPrefs.timerSoundEnabled=prefs.timerSoundEnabled;
   if(typeof prefs.timerVoiceEnabled==="boolean")nextPrefs.timerVoiceEnabled=prefs.timerVoiceEnabled;
   if([60,90,120,180].includes(Number(prefs.timerDuration)))nextPrefs.timerDuration=Number(prefs.timerDuration);
   if(typeof prefs.warmupCollapsed==="boolean")nextPrefs.warmupCollapsed=prefs.warmupCollapsed;
   if(typeof prefs.cooldownCollapsed==="boolean")nextPrefs.cooldownCollapsed=prefs.cooldownCollapsed;
   if(prefs.warmupDone&&typeof prefs.warmupDone==="object"&&!Array.isArray(prefs.warmupDone))nextPrefs.warmupDone={...prefs.warmupDone};
   if(prefs.cooldownDone&&typeof prefs.cooldownDone==="object"&&!Array.isArray(prefs.cooldownDone))nextPrefs.cooldownDone={...prefs.cooldownDone};
   storageUpdates.bodyup_timer_sound=nextPrefs.timerSoundEnabled;
   storageUpdates.bodyup_timer_voice=nextPrefs.timerVoiceEnabled;
   storageUpdates.bodyup_timer_duration=nextPrefs.timerDuration;
   storageUpdates.bodyup_warmup_collapsed=nextPrefs.warmupCollapsed;
   storageUpdates.bodyup_cooldown_collapsed=nextPrefs.cooldownCollapsed;
   storageUpdates.bodyup_warmup_done=nextPrefs.warmupDone;
   storageUpdates.bodyup_cooldown_done=nextPrefs.cooldownDone;
  }
  const hasDrafts=data.drafts&&typeof data.drafts==="object";
  if(hasDrafts)["A","B","C"].forEach(code=>{
   const key=`bodyup_draft_${code}`;
   storageUpdates[key]=Object.prototype.hasOwnProperty.call(data.drafts,code)&&data.drafts[code]?data.drafts[code]:null;
  });
  const previous=new Map();
  try{
   Object.keys(storageUpdates).forEach(key=>previous.set(key,localStorage.getItem(key)));
   Object.entries(storageUpdates).forEach(([key,value])=>{
    if(value===null)localStorage.removeItem(key);
    else localStorage.setItem(key,JSON.stringify(value));
   });
  }catch(storageError){
   previous.forEach((value,key)=>{
    try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch(rollbackError){}
   });
   throw new Error("Не удалось полностью восстановить копию. Прежние данные сохранены; проверь свободное место на устройстве.");
  }
  sessions=nextSessions;weights=nextWeights;measurements=nextMeasurements;
  profile=nextProfile;schedule=nextSchedule;overrides=nextOverrides;setOverrides=nextSetOverrides;
  timerSoundEnabled=nextPrefs.timerSoundEnabled;timerVoiceEnabled=nextPrefs.timerVoiceEnabled;
  timerDuration=nextPrefs.timerDuration;warmupCollapsed=nextPrefs.warmupCollapsed;
  cooldownCollapsed=nextPrefs.cooldownCollapsed;warmupDone=nextPrefs.warmupDone;cooldownDone=nextPrefs.cooldownDone;
  document.getElementById("sessions-stat").textContent=sessions.length;
  document.getElementById("plan-select").value=currentPlan;
  loadProfileInputs();initScheduleSelects();
  renderHistory();renderProgress();renderCoach();renderCalendar();renderTodayBanner();loadPlan(currentPlan);renderWarmup();renderCooldown();
  renderWeightStat();
  status.textContent="Резервная копия успешно восстановлена на этом устройстве.";showToast("Данные восстановлены");
 }catch(err){status.textContent=err.message||"Не удалось прочитать файл резервной копии."}
 finally{e.target.value=""}
});

document.getElementById("sessions-stat").textContent=sessions.length;
renderWeightStat();
loadProfileInputs();
loadPlan("A");renderHistory();renderCoach();renderCalendar();renderTodayBanner();renderWarmup();renderCooldown();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
