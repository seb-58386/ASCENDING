const CATEGORIES = {
  Skincare:{emoji:"✧",color:"#a995ff",label:"Care for your skin"},
  Fitness:{emoji:"↗",color:"#77d8bd",label:"Move your body"},
  Reading:{emoji:"▤",color:"#f2c47c",label:"Learn something new"},
  Nutrition:{emoji:"◉",color:"#f28f91",label:"Fuel your day"},
  Sleep:{emoji:"☾",color:"#83b8f7",label:"Rest and recover"},
  Planning:{emoji:"⌁",color:"#e7a0d4",label:"Get organised"},
  Other:{emoji:"✦",color:"#a9adbd",label:"Everything else"}
};
const QUOTES = [
  ["The secret of getting ahead is getting started.","Mark Twain"],
  ["Great things are done by a series of small things brought together.","Vincent van Gogh"],
  ["It always seems impossible until it's done.","Nelson Mandela"],
  ["You do not rise to the level of your goals. You fall to the level of your systems.","James Clear"],
  ["The future depends on what you do today.","Mahatma Gandhi"],
  ["Well done is better than well said.","Benjamin Franklin"],
  ["Little by little, one travels far.","J. R. R. Tolkien"]
];
const DEFAULT_TASKS = [
  {name:"Morning skincare routine",category:"Skincare",time:"08:00"},
  {name:"Drink a glass of water",category:"Nutrition",time:"08:15"},
  {name:"Move your body",category:"Fitness",time:"16:00"},
  {name:"Read for 10 minutes",category:"Reading",time:"18:00"},
  {name:"Plan tomorrow",category:"Planning",time:"20:30"},
  {name:"Evening skincare routine",category:"Skincare",time:"21:00"}
];
const $ = id => document.getElementById(id);
const todayKey = dateKey(new Date());
let tasks = loadToday();
let activeFilter = "All";

let toastTimer;
const SKIN_DEFAULTS = {
  morning: [
    {id:"am1",name:"Gentle cleanse or rinse",detail:"Use what feels comfortable for your skin."},
    {id:"am2",name:"Moisturiser",detail:"A comfortable layer to help keep skin hydrated."},
    {id:"am3",name:"Sunscreen (SPF 30+)",detail:"Use as directed; reapply as the label recommends."}
  ],
  evening: [
    {id:"pm1",name:"Gentle cleanse",detail:"Wash away the day without scrubbing."},
    {id:"pm2",name:"Moisturiser",detail:"Finish with a moisturiser that suits your skin."}
  ]
};
const skinKey = "ascending-skincare-v1";
const skinDoneKey = "ascending-skincare-checks-";
let skinData = loadSkinData();
let skinChecks = loadSkinChecks();
function loadSkinData(){
  try{
    const saved=JSON.parse(localStorage.getItem(skinKey)||"null");
    if(saved && saved.routines) return saved;
  }catch(e){}
  return {routines:JSON.parse(JSON.stringify(SKIN_DEFAULTS)),products:[]};
}
function saveSkinData(){localStorage.setItem(skinKey,JSON.stringify(skinData));}
function loadSkinChecks(){
  try{return JSON.parse(localStorage.getItem(skinDoneKey+todayKey)||"{}");}catch(e){return {};}
}
function saveSkinChecks(){localStorage.setItem(skinDoneKey+todayKey,JSON.stringify(skinChecks));}
function renderSkincare(){
  $("skinToday").textContent=new Date().toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
  ["morning","evening"].forEach(period=>{
    const list=skinData.routines[period]||[],done=list.filter(s=>skinChecks[s.id]).length;
    const prefix=period==="morning"?"am":"pm";
    $(prefix+"Count").textContent=done+"/"+list.length;
    $(prefix+"Progress").style.width=(list.length?done/list.length*100:0)+"%";
    const host=$(prefix+"Steps");host.innerHTML="";
    if(!list.length){host.innerHTML=emptyHTML("No steps yet","Add a step to build this routine.");return;}
    list.forEach(step=>{
      const row=document.createElement("div");row.className="skin-step"+(skinChecks[step.id]?" completed":"");
      const check=document.createElement("button");check.className="skin-check";check.textContent=skinChecks[step.id]?"✓":"";check.setAttribute("aria-label","Toggle "+step.name);
      check.onclick=()=>{skinChecks[step.id]=!skinChecks[step.id];saveSkinChecks();renderSkincare();};
      const copy=document.createElement("div");copy.className="skin-step-copy";
      const title=document.createElement("strong");title.textContent=step.name;
      const detail=document.createElement("small");detail.textContent=step.detail||"Your personal routine step";
      copy.append(title,detail);
      const edit=document.createElement("button");edit.className="skin-step-edit";edit.textContent="···";edit.title="Edit or remove step";
      edit.onclick=()=>{const choice=prompt('Type "edit" to rename, "remove" to delete, or cancel.',"edit");if(choice===null)return;if(choice.toLowerCase()==="remove"){skinData.routines[period]=list.filter(x=>x.id!==step.id);delete skinChecks[step.id];saveSkinData();saveSkinChecks();renderSkincare();showToast("Step removed");}else if(choice.toLowerCase()==="edit"){const name=prompt("Step name:",step.name);if(name&&name.trim()){step.name=name.trim();const detailText=prompt("Short note (optional):",step.detail||"");if(detailText!==null)step.detail=detailText.trim();saveSkinData();renderSkincare();showToast("Step updated");}}};
      row.append(check,copy,edit);host.appendChild(row);
    });
  });
  const all=Object.values(skinData.routines).flat(),done=all.filter(s=>skinChecks[s.id]).length,p=all.length?Math.round(done/all.length*100):0;
  $("skinTotalProgress").style.width=p+"%";$("skinTotalLabel").textContent=p+"% completed today";
  $("skinCheckinTitle").textContent=p===100&&all.length?"Both routines checked off.":p>0?"Nice progress so far.":"Your routines are ready.";
  $("skinCheckinText").textContent=all.length?done+" of "+all.length+" routine steps completed today.":"Add a few steps to start tracking.";
  renderSkinProducts();
}
function addSkinStep(period){
  const name=prompt("What step would you like to add?");
  if(!name||!name.trim())return;
  const detail=prompt("Add a short note (optional):","")||"";
  skinData.routines[period].push({id:"skin"+Date.now(),name:name.trim(),detail:detail.trim()});
  saveSkinData();renderSkincare();showToast("Routine step added");
}
function addSkinProduct(){
  const name=prompt("Product name:");
  if(!name||!name.trim())return;
  const brand=prompt("Brand (optional):","")||"";
  const category=prompt("Type (e.g. cleanser, moisturiser, SPF):","")||"";
  const price=prompt("Price (optional, e.g. £12.99):","")||"";
  const started=prompt("Date you started using it (optional):",new Date().toLocaleDateString("en-GB"))||"";
  const notes=prompt("Your notes (optional):","")||"";
  skinData.products.unshift({id:"product"+Date.now(),name:name.trim(),brand:brand.trim(),category:category.trim(),price:price.trim(),started:started.trim(),notes:notes.trim()});
  saveSkinData();renderSkinProducts();showToast("Product saved");
}
function renderSkinProducts(){
  const host=$("skinProducts");host.innerHTML="";
  if(!skinData.products.length){host.innerHTML=emptyHTML("Your collection starts here","Add products you already own to keep their details together.");return;}
  skinData.products.forEach(product=>{
    const card=document.createElement("article");card.className="skin-product-card";
    const top=document.createElement("div");top.className="skin-product-top";
    const icon=document.createElement("span");icon.className="skin-product-icon";icon.textContent="✧";
    const remove=document.createElement("button");remove.className="skin-step-edit";remove.textContent="×";remove.title="Remove product";
    remove.onclick=()=>{if(confirm("Remove "+product.name+" from your collection?")){skinData.products=skinData.products.filter(p=>p.id!==product.id);saveSkinData();renderSkinProducts();showToast("Product removed");}};
    top.append(icon,remove);
    const title=document.createElement("strong");title.textContent=product.name;
    const brand=document.createElement("small");brand.textContent=[product.brand,product.category].filter(Boolean).join(" · ")||"Skincare product";
    const meta=document.createElement("div");meta.className="skin-product-meta";
    if(product.price){const price=document.createElement("span");price.textContent=product.price;meta.appendChild(price);}
    if(product.started){const started=document.createElement("span");started.textContent="Started "+product.started;meta.appendChild(started);}
    const notes=document.createElement("p");notes.textContent=product.notes||"No personal notes yet.";
    card.append(top,title,brand,meta,notes);host.appendChild(card);
  });
}

function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function loadToday(){try{const saved=localStorage.getItem("ascending-v2-"+todayKey);return saved?JSON.parse(saved):DEFAULT_TASKS.map((t,i)=>({...t,id:Date.now()+i,done:false}));}catch(e){return DEFAULT_TASKS.map((t,i)=>({...t,id:Date.now()+i,done:false}));}}
function saveToday(){localStorage.setItem("ascending-v2-"+todayKey,JSON.stringify(tasks));saveHistory();}
function saveHistory(){const history=getHistory();history[todayKey]={total:tasks.length,done:tasks.filter(t=>t.done).length};localStorage.setItem("ascending-history-v2",JSON.stringify(history));}
function getHistory(){try{return JSON.parse(localStorage.getItem("ascending-history-v2")||"{}");}catch(e){return {};}}
function startOfDay(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function lastDays(n){const out=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);out.push(d);}return out;}
function completionFor(key){if(key===todayKey)return {total:tasks.length,done:tasks.filter(t=>t.done).length};return getHistory()[key]||{total:0,done:0};}
function percent(done,total){return total?Math.round(done/total*100):0;}
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200);}
function render(){saveToday();renderDate();renderProgress();renderWeek();renderTasks();renderAreas();renderGoals();}
function renderDate(){const d=new Date();$("long-date").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();$("taskDate").textContent=d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});const h=d.getHours();$("greeting").innerHTML=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+"<span>.</span>";const q=QUOTES[Math.floor((Date.now()/86400000)%QUOTES.length)];$("dailyQuote").textContent=q[0];$("quoteAuthor").textContent="— "+q[1];}
function renderProgress(){const done=tasks.filter(t=>t.done).length,total=tasks.length,p=percent(done,total);$("progressPercent").textContent=p+"%";$("progressCircle").style.strokeDashoffset=308-(308*p/100);$("completedCount").textContent=done;$("remainingCount").textContent=total-done;$("totalCount").textContent=total;$("dailyScore").innerHTML=p+'<em>/100</em>';$("scoreFill").style.width=p+"%";$("momentumMessage").textContent=p===100&&total?"All done — amazing!":p>=50?"You're building momentum":p>0?"Nice start — keep going":"Let's get started";$("dashboardTasks").innerHTML="";const upcoming=[...tasks].sort((a,b)=>(a.time||"99:99").localeCompare(b.time||"99:99")).slice(0,4);if(!upcoming.length){$("dashboardTasks").innerHTML=emptyHTML("Your day is open","Add a task to get moving.");}upcoming.forEach(t=>$("dashboardTasks").appendChild(makeRoutineItem(t)));$("weeklyPercent").textContent=weeklyPercent()+"%";$("weeklySub").textContent=weeklyPercent()>=70?"You're showing up consistently": "Every completed task counts";const streak=calculateStreak();$("streakCount").textContent=streak;$("streakFill").style.width=Math.min(100,streak/14*100)+"%";}
function weeklyPercent(){const days=lastDays(7).map(d=>completionFor(dateKey(d))).filter(x=>x.total>0);if(!days.length)return 0;return percent(days.reduce((a,x)=>a+x.done,0),days.reduce((a,x)=>a+x.total,0));}
function calculateStreak(){let count=0;const h=getHistory();for(let i=0;i<365;i++){const d=new Date();d.setDate(d.getDate()-i);const key=dateKey(d);const x=key===todayKey?{total:tasks.length,done:tasks.filter(t=>t.done).length}:h[key];if(x&&x.done>0)count++;else if(i===0)continue;else break;}return count;}
function renderWeek(){const days=lastDays(7);$("weeklyBars").innerHTML="";days.forEach(d=>{const x=completionFor(dateKey(d));const p=percent(x.done,x.total);const bar=document.createElement("span");bar.style.height=Math.max(3,p*.23)+"px";bar.title=d.toLocaleDateString("en-GB",{weekday:"short"})+": "+p+"%";$("weeklyBars").appendChild(bar);});}
function makeRoutineItem(t){const row=document.createElement("div");row.className="routine-item"+(t.done?" done":"");const check=document.createElement("button");check.className="check-button";check.textContent=t.done?"✓":"";check.setAttribute("aria-label",t.done?"Mark incomplete":"Mark complete");check.onclick=()=>toggleTask(t.id);const copy=document.createElement("div");copy.className="task-copy";const strong=document.createElement("strong");strong.textContent=t.name;const small=document.createElement("small");small.textContent=t.category;copy.append(strong,small);const time=document.createElement("span");time.className="task-time";time.textContent=t.time||"";row.append(check,copy,time);return row;}
function renderTasks(){const container=$("allTasks");container.innerHTML="";let shown=tasks.filter(t=>activeFilter==="All"||(activeFilter==="Done"?t.done:!t.done)).sort((a,b)=>(a.time||"99:99").localeCompare(b.time||"99:99"));$("taskSummary").textContent=tasks.length+" TASK"+(tasks.length===1?"":"S");$("taskListTitle").textContent=activeFilter==="All"?"Everything for today":activeFilter==="Done"?"Completed tasks":"Tasks to do";if(!shown.length){container.innerHTML=emptyHTML(activeFilter==="Done"?"Nothing completed yet":activeFilter==="Pending"?"You're all caught up":"No tasks yet",activeFilter==="Pending"?"Enjoy the breathing room, or add something new.":"Add your first task to start shaping your day.");return;}shown.forEach(t=>{const row=document.createElement("div");row.className="full-task-row"+(t.done?" done":"");const check=document.createElement("button");check.className="check-button";check.textContent=t.done?"✓":"";check.onclick=()=>toggleTask(t.id);const copy=document.createElement("div");copy.className="task-copy";const strong=document.createElement("strong");strong.textContent=t.name;const small=document.createElement("small");small.textContent=(t.time?formatTime(t.time)+" · ":"")+ (t.done?"Completed":"In your routine");copy.append(strong,small);const pill=document.createElement("span");pill.className="category-pill";pill.textContent=t.category;const del=document.createElement("button");del.className="delete-task";del.textContent="×";del.title="Delete task";del.onclick=()=>deleteTask(t.id);row.append(check,copy,pill,del);container.appendChild(row);});}
function formatTime(t){const [h,m]=t.split(":");const d=new Date();d.setHours(+h,+m);return d.toLocaleTimeString("en-GB",{hour:"numeric",minute:"2-digit"});}
function renderAreas(){const names=["Skincare","Fitness","Reading","Nutrition","Sleep","Planning"];const emojis={Skincare:"✧",Fitness:"↗",Reading:"▤",Nutrition:"◉",Sleep:"☾",Planning:"⌁"};$("areaCards").innerHTML="";names.forEach(name=>{const list=tasks.filter(t=>t.category===name),done=list.filter(t=>t.done).length,p=percent(done,list.length),c=CATEGORIES[name].color;const card=document.createElement("button");card.className="area-card";card.innerHTML=`<div class="area-card-top"><span class="area-emoji" style="color:${c}">${emojis[name]}</span><small>${p}%</small></div><strong>${name}</strong><small>${list.length?done+" of "+list.length+" tasks":"Ready when you are"}</small><div class="area-progress"><span style="width:${p}%;background:${c}"></span></div>`;card.onclick=()=>{activeFilter="All";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="All"));showView("tasks");$("taskListTitle").textContent=name+" tasks";$("allTasks").innerHTML="";const matches=tasks.filter(t=>t.category===name);if(!matches.length)$("allTasks").innerHTML=emptyHTML("Nothing here yet","Add a task in this focus area.");matches.forEach(t=>{const row=makeFullRow(t);$("allTasks").appendChild(row);});};$("areaCards").appendChild(card);});}
function makeFullRow(t){const row=document.createElement("div");row.className="full-task-row";const check=document.createElement("button");check.className="check-button";check.textContent=t.done?"✓":"";check.onclick=()=>toggleTask(t.id);const copy=document.createElement("div");copy.className="task-copy";copy.innerHTML="<strong></strong><small></small>";copy.querySelector("strong").textContent=t.name;copy.querySelector("small").textContent=t.time||t.category;row.append(check,copy);return row;}
function renderGoals(){const p=percent(tasks.filter(t=>t.done).length,tasks.length),streak=calculateStreak();$("goalProgressBar").style.width=p+"%";$("goalProgressText").textContent="Today's progress: "+p+"%";$("goalStreak").textContent=streak;$("streakDots").innerHTML="";lastDays(7).forEach(d=>{const x=completionFor(dateKey(d));const dot=document.createElement("span");if(x.done>0)dot.className="on";dot.title=d.toLocaleDateString("en-GB");$("streakDots").appendChild(dot);});$("goalHeadline").textContent=p===100&&tasks.length?"You showed up for yourself today.":"Make today a 1% better day.";$("goalSub").textContent=streak?streak+" day"+(streak===1?"":"s")+" of consistency — keep it going.":"Small actions create lasting habits.";}
function emptyHTML(title,sub){return `<div class="empty-state"><span>✧</span><strong>${title}</strong><p>${sub}</p></div>`;}
function toggleTask(id){
  const target=tasks.find(t=>t.id===id);
  if(target&&!target.done&&!gameStats.awardedTaskIds.includes(String(id))){addXP(10);gameStats.tasksCompleted++;gameStats.awardedTaskIds.push(String(id));saveGameStats();checkAchievements();}
  tasks=tasks.map(t=>t.id===id?{...t,done:!t.done}:t);render();renderAchievements();showToast(target&&!target.done?"Task complete · +10 XP":"Progress updated");
}
function deleteTask(id){tasks=tasks.filter(t=>t.id!==id);render();showToast("Task removed");}
function openModal(prefill=""){ $("taskModal").classList.add("open");$("taskModal").setAttribute("aria-hidden","false");$("taskName").value=prefill;$("taskTime").value="";setTimeout(()=>$("taskName").focus(),80);}
function closeModal(){$("taskModal").classList.remove("open");$("taskModal").setAttribute("aria-hidden","true");}
function addTask(name,category,time){tasks.push({id:Date.now()+Math.floor(Math.random()*1000),name,category,time,done:false});render();closeModal();showToast("Added to your routine");}

const fitnessKey="ascending-fitness-v1";
let fitnessEntries=loadFitness();
function loadFitness(){try{return JSON.parse(localStorage.getItem(fitnessKey)||"[]");}catch(e){return [];}}
function saveFitness(){localStorage.setItem(fitnessKey,JSON.stringify(fitnessEntries));}
function fitnessDateKey(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function fitnessStartOfWeek(d){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x;}
function renderFitness(){
  const now=new Date(),weekStart=fitnessStartOfWeek(now),weekEnd=new Date(weekStart);weekEnd.setDate(weekEnd.getDate()+7);
  const weekly=fitnessEntries.filter(e=>{const d=new Date(e.date+"T12:00:00");return d>=weekStart&&d<weekEnd;});
  const minutes=weekly.reduce((s,e)=>s+(Number(e.minutes)||0),0);
  $("fitnessWeekMinutes").innerHTML=minutes+' <em>min</em>';$("fitnessWeekSessions").textContent=weekly.length;$("fitnessAllSessions").textContent=fitnessEntries.length;
  const host=$("fitnessLogList");host.innerHTML="";
  const sorted=[...fitnessEntries].sort((a,b)=>b.date.localeCompare(a.date)||b.created-b.created);
  if(!sorted.length){host.innerHTML=emptyHTML("Your movement journal is ready","Log your first walk, sport, stretch or workout to see it here.");}
  sorted.slice(0,12).forEach(entry=>{
    const row=document.createElement("article");row.className="fitness-entry";
    const symbol=document.createElement("span");symbol.className="fitness-entry-symbol";symbol.textContent=entry.icon||"✦";
    const copy=document.createElement("div");copy.className="fitness-entry-copy";
    const title=document.createElement("strong");title.textContent=entry.activity;
    const meta=document.createElement("small");meta.textContent=new Date(entry.date+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})+" · "+entry.minutes+" min"+(entry.notes?" · "+entry.notes:"");
    copy.append(title,meta);
    const del=document.createElement("button");del.className="fitness-delete";del.textContent="×";del.title="Delete activity";
    del.onclick=()=>{if(confirm("Delete this activity entry?")){fitnessEntries=fitnessEntries.filter(x=>x.id!==entry.id);saveFitness();renderFitness();showToast("Activity removed");}};
    row.append(symbol,copy,del);host.appendChild(row);
  });
  const bars=$("fitnessWeekBars");bars.innerHTML="";
  const names=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  for(let i=0;i<7;i++){
    const d=new Date(weekStart);d.setDate(d.getDate()+i);const key=fitnessDateKey(d);
    const mins=fitnessEntries.filter(e=>e.date===key).reduce((s,e)=>s+(Number(e.minutes)||0),0);
    const col=document.createElement("div");col.className="fitness-day";
    const value=document.createElement("strong");value.textContent=mins?mins+"m":"—";
    const track=document.createElement("div");track.className="fitness-bar-track";
    const fill=document.createElement("span");fill.style.height=(mins?Math.min(100,Math.max(8,mins/60*100)):0)+"%";track.appendChild(fill);
    const day=document.createElement("small");day.textContent=names[i];
    col.append(value,track,day);bars.appendChild(col);
  }
}
function logFitness(activity){
  const minutesText=prompt("About how many minutes did you do?", "20");
  if(minutesText===null)return;
  const minutes=Number(minutesText);
  if(!Number.isFinite(minutes)||minutes<=0||minutes>1440){alert("Please enter a duration between 1 and 1440 minutes.");return;}
  const date=prompt("Date (YYYY-MM-DD):",fitnessDateKey(new Date()));
  if(date===null)return;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(new Date(date+"T12:00:00").getTime())){alert("Please use the date format YYYY-MM-DD.");return;}
  const notes=prompt("Any notes? (optional)","")||"";
  const icons={Walking:"🚶",Cycling:"🚲",Sports:"🏀",Workout:"💪",Stretching:"🧘",Other:"✧"};
  fitnessEntries.push({id:"fit"+Date.now(),activity:activity||"Movement",minutes,date,notes:notes.trim(),icon:icons[activity]||"✦",created:Date.now()});
  saveFitness();renderFitness();showToast("Activity logged");
}

// XP and achievement progress is stored separately from daily task lists.
const gameKey="ascending-game-v1", waterKey="ascending-water-"+todayKey, waterGoalKey="ascending-water-goal-v1";
let gameStats=loadGameStats();
let waterEntries=loadWaterEntries();
let waterGoal=Number(localStorage.getItem(waterGoalKey))||2000;
function loadGameStats(){try{const saved=JSON.parse(localStorage.getItem(gameKey)||"null")||{};return {xp:0,tasksCompleted:0,totalWaterMl:0,waterEntries:0,unlocked:[],awardedTaskIds:[],...saved,awardedTaskIds:saved.awardedTaskIds||[],unlocked:saved.unlocked||[]};}catch(e){return {xp:0,tasksCompleted:0,totalWaterMl:0,waterEntries:0,unlocked:[],awardedTaskIds:[]};}}
function saveGameStats(){localStorage.setItem(gameKey,JSON.stringify(gameStats));}
function loadWaterEntries(){try{return JSON.parse(localStorage.getItem(waterKey))||[];}catch(e){return [];}}
function saveWaterEntries(){localStorage.setItem(waterKey,JSON.stringify(waterEntries));}
function addXP(amount){gameStats.xp=(Number(gameStats.xp)||0)+amount;saveGameStats();}
const ACHIEVEMENTS=[
{id:"first-task",icon:"🌱",name:"First Step",desc:"Complete your first routine task.",xp:20,check:()=>gameStats.tasksCompleted>=1},
{id:"ten-tasks",icon:"⚡",name:"Momentum",desc:"Complete 10 routine tasks.",xp:35,check:()=>gameStats.tasksCompleted>=10},
{id:"fifty-tasks",icon:"🏆",name:"Consistency",desc:"Complete 50 routine tasks.",xp:75,check:()=>gameStats.tasksCompleted>=50},
{id:"first-water",icon:"💧",name:"Hydration Begins",desc:"Log your first drink of water.",xp:15,check:()=>gameStats.waterEntries>=1},
{id:"litre-water",icon:"🫧",name:"One Litre",desc:"Log 1,000 ml of water in a day.",xp:25,check:()=>waterEntries.reduce((s,e)=>s+e.ml,0)>=1000},
{id:"water-goal",icon:"🌊",name:"Hydration Goal",desc:"Reach your personal water goal for a day.",xp:40,check:()=>waterEntries.reduce((s,e)=>s+e.ml,0)>=waterGoal}
];
function checkAchievements(){const newly=[];ACHIEVEMENTS.forEach(a=>{if(!gameStats.unlocked.includes(a.id)&&a.check()){gameStats.unlocked.push(a.id);gameStats.xp+=a.xp;newly.push(a);}});saveGameStats();newly.forEach(a=>showToast("Achievement unlocked: "+a.name+" · +"+a.xp+" XP"));}
function renderAchievements(){checkAchievements();const xp=Math.max(0,Number(gameStats.xp)||0),level=Math.floor(xp/100)+1,within=xp%100;$("xpLevel").textContent="Level "+level;$("xpTitle").textContent=level>=10?"Ascendant":level>=5?"Momentum Builder":level>=3?"Rising Star":"Rising";$("xpTotal").textContent=xp+" XP";$("xpProgress").style.width=within+"%";$("xpNext").textContent=within+" / 100 XP to next level";$("achievementCount").textContent=gameStats.unlocked.length;$("achievementTasks").textContent=gameStats.tasksCompleted;$("achievementWater").textContent=waterEntries.reduce((s,e)=>s+e.ml,0).toLocaleString()+" ml";$("achievementProgressLabel").textContent=gameStats.unlocked.length+" / "+ACHIEVEMENTS.length+" UNLOCKED";const grid=$("achievementGrid");grid.innerHTML="";ACHIEVEMENTS.forEach(a=>{const unlocked=gameStats.unlocked.includes(a.id),card=document.createElement("article");card.className="achievement-card"+(unlocked?"":" locked");const icon=document.createElement("span");icon.textContent=unlocked?a.icon:"🔒";const title=document.createElement("strong");title.textContent=a.name;const desc=document.createElement("small");desc.textContent=a.desc;const reward=document.createElement("em");reward.textContent=unlocked?"UNLOCKED · +"+a.xp+" XP":"Reward · "+a.xp+" XP";card.append(icon,title,desc,reward);grid.append(card);});}
function renderWater(){const total=waterEntries.reduce((s,e)=>s+e.ml,0),pct=Math.min(100,Math.round(total/waterGoal*100));$("waterTotal").textContent=total.toLocaleString()+" ml";$("waterGoalLabel").textContent="of "+waterGoal.toLocaleString()+" ml goal";$("waterPercent").textContent=pct+"% complete";$("waterProgress").style.width=pct+"%";$("waterFill").style.height=pct+"%";$("waterGoalInput").value=waterGoal;$("waterEntryCount").textContent=waterEntries.length+" drink"+(waterEntries.length===1?"":"s")+" logged";const host=$("waterEntries");host.innerHTML="";if(!waterEntries.length)host.innerHTML=emptyHTML("No drinks logged yet","Add your first glass to start your daily log.");[...waterEntries].reverse().forEach(e=>{const row=document.createElement("div");row.className="water-entry";const icon=document.createElement("span");icon.textContent="💧";const time=document.createElement("small");time.textContent=new Date(e.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});const amount=document.createElement("strong");amount.textContent=e.ml+" ml";row.append(icon,time,amount);host.append(row);});}

// Personal profile: stored locally on this device.
const profileKey="ascending-profile-v1";
function loadProfile(){try{return {name:"Your space",bio:"",photo:"",joined:new Date().toISOString(),...JSON.parse(localStorage.getItem(profileKey)||"{}")};}catch(e){return {name:"Your space",bio:"",photo:"",joined:new Date().toISOString()};}}
let profileData=loadProfile();
if(!localStorage.getItem(profileKey))localStorage.setItem(profileKey,JSON.stringify(profileData));
function saveProfileData(){localStorage.setItem(profileKey,JSON.stringify(profileData));}
function profileInitial(){return (profileData.name||"A").trim().charAt(0).toUpperCase()||"A";}
function applyAvatar(el){if(!el)return;el.innerHTML="";if(profileData.photo){const img=document.createElement("img");img.src=profileData.photo;img.alt="Profile picture";el.appendChild(img);}else el.textContent=profileInitial();}
function renderProfile(){const xp=Math.max(0,Number(gameStats.xp)||0),level=Math.floor(xp/100)+1,within=xp%100,rank=level>=10?"Ascendant":level>=5?"Momentum Builder":level>=3?"Rising Star":"Rising";$("profileDisplayName").textContent=profileData.name||"Your space";$("profileHandle").textContent="@"+(profileData.name||"yourspace").toLowerCase().replace(/[^a-z0-9]+/g,"").slice(0,18);$("profileAbout").textContent=profileData.bio||"Your journey starts here.";$("profileRank").textContent="✦ "+rank+" · Level "+level;$("profileXP").textContent=xp.toLocaleString()+" XP";$("profileXPBar").style.width=within+"%";$("profileXPNext").textContent=within+" / 100 XP to next level";$("profileLevel").textContent=level;$("profileAchievements").textContent=gameStats.unlocked.length;$("profileTasks").textContent=gameStats.tasksCompleted;$("profileStreak").textContent=calculateStreak();$("profileWater").textContent=waterEntries.reduce((sum,e)=>sum+e.ml,0).toLocaleString()+" ml";$("profileJoined").textContent=new Date(profileData.joined).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});$("profileNameInput").value=profileData.name||"";$("profileBioInput").value=profileData.bio||"";["profileAvatar","sidebarAvatar","topAvatar"].forEach(id=>applyAvatar($(id)));$("sidebarUsername").textContent=profileData.name||"Your space";$("sidebarLevel").textContent="Level "+level+" · "+rank;}
$("saveProfile").addEventListener("click",()=>{const name=$("profileNameInput").value.trim();if(!name){alert("Please enter a display name.");return;}profileData.name=name.slice(0,24);profileData.bio=$("profileBioInput").value.trim().slice(0,120);saveProfileData();renderProfile();showToast("Profile saved");});
$("profilePhotoInput").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){alert("Please choose an image file.");return;}if(file.size>3*1024*1024){alert("Please choose an image under 3 MB.");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>{profileData.photo=reader.result;saveProfileData();renderProfile();showToast("Profile picture updated");};reader.readAsDataURL(file);});

function addWater(ml){ml=Number(ml);if(!Number.isFinite(ml)||ml<1||ml>2000){alert("Please enter an amount between 1 and 2,000 ml.");return;}waterEntries.push({id:"water"+Date.now(),ml,at:new Date().toISOString()});gameStats.waterEntries++;gameStats.totalWaterMl+=ml;addXP(2);saveWaterEntries();saveGameStats();checkAchievements();renderWater();renderAchievements();showToast("Water logged · +2 XP");}
$("waterCustom").addEventListener("click",()=>{const value=prompt("How much water did you drink? (ml)","300");if(value!==null)addWater(value);});
document.querySelectorAll("[data-water-add]").forEach(b=>b.addEventListener("click",()=>addWater(b.dataset.waterAdd)));
$("saveWaterGoal").addEventListener("click",()=>{const value=Number($("waterGoalInput").value);if(!Number.isFinite(value)||value<250||value>6000){alert("Choose a goal between 250 and 6,000 ml.");return;}waterGoal=value;localStorage.setItem(waterGoalKey,String(value));checkAchievements();renderWater();renderAchievements();showToast("Daily water goal saved");});
$("undoWater").addEventListener("click",()=>{if(!waterEntries.length){showToast("Nothing to undo yet");return;}const last=waterEntries.pop();gameStats.waterEntries=Math.max(0,gameStats.waterEntries-1);gameStats.totalWaterMl=Math.max(0,gameStats.totalWaterMl-last.ml);gameStats.xp=Math.max(0,gameStats.xp-2);saveWaterEntries();saveGameStats();renderWater();renderAchievements();showToast("Last water entry removed");});

function showView(view){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===view+"-view"));document.querySelectorAll("[data-view]").forEach(b=>{const active=b.dataset.view===view;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});$("breadcrumb-name").textContent=view==="overview"?"Overview":view==="tasks"?"My routine":view==="skincare"?"Skincare":view==="fitness"?"Fitness":view==="water"?"Water tracker":view==="achievements"?"Achievements & XP":view==="profile"?"My profile":"Goals & habits";if(view==="skincare")renderSkincare();if(view==="fitness")renderFitness();if(view==="achievements")renderAchievements();if(view==="water")renderWater();if(view==="profile"){renderAchievements();renderProfile();}window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-open-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.openView)));
document.querySelectorAll(".area-link").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.openView){showView(b.dataset.openView);return;}const cat=b.dataset.category;showView("tasks");activeFilter="All";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter==="All"));$("taskListTitle").textContent=cat+" tasks";$("allTasks").innerHTML="";const matches=tasks.filter(t=>t.category===cat);if(!matches.length)$("allTasks").innerHTML=emptyHTML("Nothing here yet","Add a task in this focus area.");matches.forEach(t=>$("allTasks").appendChild(makeFullRow(t)));}));
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderTasks();}));
["addTaskTop","addTaskInline","addTaskPage"].forEach(id=>$(id).addEventListener("click",()=>openModal()));
$("closeModal").addEventListener("click",closeModal);$("taskModal").addEventListener("click",e=>{if(e.target===$("taskModal"))closeModal();});
$("taskForm").addEventListener("submit",e=>{e.preventDefault();const name=$("taskName").value.trim();if(name)addTask(name,$("taskCategory").value,$("taskTime").value);});
document.querySelectorAll("[data-quick]").forEach(b=>b.addEventListener("click",()=>{const name=b.dataset.quick;if(name==="Water"){showView("water");return;}const category=name==="Workout"?"Fitness":name==="Read 10 pages"?"Reading":"Planning";addTask(name,category,"");}));
$("themeHint").addEventListener("click",()=>showToast("Keep your focus on one step at a time."));
document.querySelectorAll("[data-add-step]").forEach(b=>b.addEventListener("click",()=>addSkinStep(b.dataset.addStep)));
["addProductTop","addProductInline"].forEach(id=>$(id).addEventListener("click",addSkinProduct));
["addWorkoutTop","addWorkoutInline"].forEach(id=>$(id).addEventListener("click",()=>logFitness("Movement")));
document.querySelectorAll("[data-quick-workout]").forEach(b=>b.addEventListener("click",()=>logFitness(b.dataset.quickWorkout)));
render();
renderAchievements();
renderWater();
renderProfile();

// Keyboard-friendly modal dismissal.
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("taskModal").classList.contains("open"))closeModal();});
