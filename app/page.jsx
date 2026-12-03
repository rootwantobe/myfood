"use client";
import { Fragment, useEffect, useState } from "react";
import { LayoutDashboard, BookOpen, CalendarDays, ChartNoAxesCombined, Utensils, Plus, Bookmark, Search, ChevronDown, SlidersHorizontal, Check, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import recipes from "../lib/recipes.json";
import { nutrients, initialGoals, localDay, parseDay, dayOffset, weekEnding, totals, demoDiary, mealTypes } from "../lib/nutrition.mjs";
import { Metrics, Trend, Diary, RecipeCard, fmt, icons } from "../components/Dashboard";
import { MealDialog, GoalsDialog } from "../components/MealDialog";

const sections=[["overview","Overview",LayoutDashboard],["recipes","Recipes",BookOpen],["planner","Meal planner",CalendarDays],["nutrition","Nutrition",ChartNoAxesCombined]];
const storageKey="my-food:journal:v1";
const makeJournal=day=>({logs:demoDiary(day),plans:[],saved:[],goals:{...initialGoals}});
const displayDate=(day,options)=>parseDay(day).toLocaleDateString("en-US",options);

export default function Home(){
  const [day,setDay]=useState("2026-12-03"),[journal,setJournal]=useState(()=>makeJournal("2026-12-03"));
  const [ready,setReady]=useState(false),[view,setView]=useState("overview"),[modal,setModal]=useState(null);
  const [search,setSearch]=useState(""),[filter,setFilter]=useState("All"),[onlySaved,setOnlySaved]=useState(false),[period,setPeriod]=useState("Day"),[notice,setNotice]=useState("");
  useEffect(()=>{
    const today=localDay();
    let state=makeJournal(today);
    try {
      const raw=JSON.parse(localStorage.getItem(storageKey));
      if(raw && Array.isArray(raw.logs) && Array.isArray(raw.plans) && Array.isArray(raw.saved) && nutrients.every(n=>Number.isFinite(raw.goals?.[n.key]) && raw.goals[n.key]>0))state=raw;
    } catch {}
    setDay(today);setJournal(state);setReady(true);
    const sync=()=>{const id=window.location.hash.slice(1);setView(sections.some(s=>s[0]===id)?id:"overview");};
    sync();window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  useEffect(()=>{if(ready){try{localStorage.setItem(storageKey,JSON.stringify(journal));}catch{setNotice("Browser storage is unavailable. Changes last for this visit.");}}},[journal,ready]);
  useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(""),3500);return ()=>clearTimeout(id);},[notice]);
  const navigate=id=>{window.location.hash=id;setView(id);setModal(null);window.scrollTo(0,0);};
  const open=r=>setModal({mode:"detail",recipe:r});
  const save=id=>setJournal(j=>({...j,saved:j.saved.includes(id)?j.saved.filter(v=>v!==id):[...j.saved,id]}));
  const log=()=>setModal({mode:"log"});
  const remove=(key,id)=>{setJournal(j=>({...j,[key]:j[key].filter(e=>e.id!==id)}));setNotice("Entry removed");};
  const moveToDiary=id=>{
    setJournal(j=>{const entry=j.plans.find(p=>p.id===id);return entry?{...j,plans:j.plans.filter(p=>p.id!==id),logs:[...j.logs,entry]}:j;});
    setNotice("Cooked meal added to your food diary");
  };
  const record=(mode,entry)=>{
    const key=mode==="plan"?"plans":"logs";
    setJournal(j=>({...j,[key]:[...j[key],entry]}));setDay(entry.date);setModal(null);
    setNotice(mode==="plan"?"Meal added to your plan":"Meal added to your food diary");
  };
  const entries=journal.logs.filter(e=>e.date===day), daily=totals(entries,recipes);
  const weekly=weekEnding(day), isWeek=period==="Week", nutritionValues=isWeek?totals(journal.logs.filter(e=>weekly.includes(e.date)),recipes):daily;
  const plannerDays=Array.from({length:7},(_,i)=>dayOffset(day,i));
  const filtered=recipes.filter(r=>(filter==="All"||r.meal===filter)&&(!onlySaved||journal.saved.includes(r.id))&&(r.name+" "+r.ingredients.join(" ")).toLowerCase().includes(search.toLowerCase()));
  const cards=list=><div className="recipe-grid">{list.map(r=><RecipeCard key={r.id} r={r} saved={journal.saved.includes(r.id)} onSave={save} onOpen={open}/>)}</div>;
  const dateControl=<label className="date-control"><CalendarDays size={17}/><span>{displayDate(day,{month:"short",day:"numeric",year:"numeric"})}</span><ChevronDown size={14}/><input aria-label="Selected date" type="date" value={day} onChange={e=>{if(e.target.value)setDay(e.target.value);}}/></label>;
  const title={overview:"Daily overview",recipes:"Recipe library",planner:"Meal planner",nutrition:"Nutrition overview"}[view];
  const subtitle={overview:"Your meals and nutrition at a glance.",recipes:"Find something good to cook, and see what goes into every serving.",planner:"Plan the week ahead and log meals as you cook them.",nutrition:"See how your logged meals add up against your targets."}[view];
  return <><header><div className="shell head-inner"><a className="brand" href="#overview" onClick={()=>navigate("overview")}><span className="brand-mark"><Utensils size={23}/></span>My Food</a>
    <nav aria-label="Main navigation">
      {sections.map(([id, name, Icon]) => (
        <Fragment key={id}>
          {id === "planner" && (
            <button type="button" className="nav-log" onClick={log}>
              <span><Plus size={22} aria-hidden="true" /></span>Log meal
            </button>
          )}
          <a href={"#" + id} className={view === id ? "active" : ""}
             aria-current={view === id ? "page" : undefined}
             onClick={() => { setOnlySaved(false); navigate(id); }}>
            <Icon size={17} aria-hidden="true" />{name}
          </a>
        </Fragment>
      ))}
    </nav>
    <button className="header-save" aria-label="Open saved recipes" onClick={()=>{setOnlySaved(true);setFilter("All");setSearch("");navigate("recipes");}}><Bookmark size={20}/></button></div></header>
    <main className="shell"><section className={"page-head head-" + view}><div><h1>{title}</h1><p>{subtitle}</p></div>
    <div className="actions">{view!=="recipes"&&dateControl}
    {view==="nutrition"?<button className="primary" onClick={()=>setModal({mode:"goals"})}><SlidersHorizontal/>Edit targets</button>:view==="planner"?<button className="primary" onClick={()=>setModal({mode:"plan"})}><Plus/>Plan meal</button>:<button className="primary page-log" onClick={log}><Plus/>Log meal</button>}</div></section>
    {view==="overview"&&<><Metrics values={daily} goals={journal.goals}/>
      <div className="overview-grid"><Trend logs={journal.logs} day={day} goals={journal.goals}/><Diary entries={entries} onOpen={open} onRemove={id=>remove("logs",id)} onLog={log}/></div>
      <section><div className="section-heading"><div><h2>Recipe inspiration</h2><p>Fresh ideas for your next meal.</p></div><button className="smallbtn" onClick={()=>{setOnlySaved(false);setFilter("All");setSearch("");navigate("recipes");}}><BookOpen size={16}/>View all recipes</button></div>{cards(recipes.slice(0,3))}</section></>}
    {view==="recipes"&&<><div className="library-tools"><div className="search"><Search size={18}/><input aria-label="Search recipes" placeholder="Search recipes or ingredients" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    <button className={"smallbtn "+(onlySaved?"selected":"")} aria-pressed={onlySaved} onClick={()=>setOnlySaved(s=>!s)}><Bookmark size={16}/>Saved ({journal.saved.length})</button></div>
    <div className="filters">{["All",...mealTypes].map(t=><button key={t} aria-pressed={filter===t} className={filter===t?"selected":""} onClick={()=>setFilter(t)}>{t}</button>)}</div>
    {filtered.length?cards(filtered):<div className="card empty"><BookOpen/><h2>No matching recipes</h2><p>Try another search or clear your filters.</p><button className="smallbtn" onClick={()=>{setSearch("");setFilter("All");setOnlySaved(false);}}>Show all recipes</button></div>}</>}
    {view==="planner"&&<section className="card plan"><div className="panel-top"><div><h2>Your meal plan</h2><p>{displayDate(day,{month:"short",day:"numeric"})} – {displayDate(plannerDays[6],{month:"short",day:"numeric",year:"numeric"})}</p></div><div className="actions"><button aria-label="Previous week" className="round" onClick={()=>setDay(dayOffset(day,-7))}><ChevronLeft/></button><button aria-label="Next week" className="round" onClick={()=>setDay(dayOffset(day,7))}><ChevronRight/></button></div></div>
    {plannerDays.map(d=>{const plans=journal.plans.filter(e=>e.date===d);return <div className="plan-day" key={d}><div className="plan-head"><div><strong>{displayDate(d,{weekday:"long"})}</strong><small>{displayDate(d,{month:"short",day:"numeric"})}</small></div><button className="smallbtn" onClick={()=>setModal({mode:"plan",day:d})}><Plus size={15}/>Add meal</button></div>
    {!plans.length&&<p className="muted">No meals planned</p>}{plans.map(e=>{const r=recipes.find(r=>r.id===e.recipe);return <div key={e.id} className="planned-row"><button className="row-open" onClick={()=>open(r)}><img src={r.thumbnail} alt=""/><span><small>{e.meal} · {fmt(e.servings)} serving{e.servings===1?"":"s"}</small><strong>{r.name}</strong></span></button><button className="smallbtn" onClick={()=>moveToDiary(e.id)}><Check size={15}/>Mark cooked</button><button className="remove" aria-label={"Remove planned "+r.name} onClick={()=>remove("plans",e.id)}><Trash2 size={16}/></button></div>;})}</div>;})}</section>}
    {view==="nutrition"&&<div className="nutrition-grid"><article className="card targets"><div className="panel-top"><div><h2>Target progress</h2><p>{isWeek?"7 days ending ":"Daily totals for "}{displayDate(day,{month:"short",day:"numeric"})}</p></div><div className="segment">{["Day","Week"].map(v=><button key={v} aria-pressed={period===v} className={period===v?"selected":""} onClick={()=>setPeriod(v)}>{v}</button>)}</div></div>
    {nutrients.map(n=>{const value=nutritionValues[n.key],target=journal.goals[n.key]*(isWeek?7:1),delta=target-value,Icon=icons[n.key];return <div className="target" key={n.key} style={{"--tone":n.color,"--tint":n.tint}}><div className="target-top"><span className="tile"><Icon size={17}/></span><strong>{n.name}</strong><span>{fmt(value)} / {fmt(target)} {n.unit}</span></div><div className="track"><i style={{width:Math.min(value/target*100,100)+"%"}}/></div><small>{delta>0?fmt(delta)+" "+n.unit+" remaining":delta<0?fmt(-delta)+" "+n.unit+" above target":"Target reached"}</small></div>;})}
    <p className="estimate">Recipe nutrition is estimated per serving. Targets are editable sample values.</p></article><Trend logs={journal.logs} day={day} goals={journal.goals}/></div>}
    </main>{modal?.mode==="goals"?<GoalsDialog goals={journal.goals} close={()=>setModal(null)} onSave={goals=>{setJournal(j=>({...j,goals}));setModal(null);setNotice("Daily targets saved");}}/>:modal&&<MealDialog initialMode={modal.mode} initialRecipe={modal.recipe} day={modal.day||day} close={()=>setModal(null)} submit={record}/>}
    {notice&&<div className="toast" role="status"><Check size={16}/>{notice}</div>}</>;
}
