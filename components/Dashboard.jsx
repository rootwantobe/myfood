import { Beef, ChevronDown, Droplet, Flame, Leaf, Utensils, Wheat, Clock3, Bookmark, Plus, Trash2 } from "lucide-react";
import { nutrients, parseDay, weekEnding, totals } from "../lib/nutrition.mjs";
import recipes from "../lib/recipes.json";
import { useState } from "react";

export const icons = {kcal: Flame, protein: Beef, carbs: Wheat, fat: Droplet, fiber: Leaf};
export const fmt = value => new Intl.NumberFormat("en-US", {maximumFractionDigits:1}).format(value);
export function Metrics({values, goals}) {
  return <div className="metrics">{nutrients.slice(0,4).map(n=>{
    const Icon=icons[n.key], pct=Math.round(values[n.key]/goals[n.key]*100);
    return <article className={"card metric metric-" + n.key} key={n.key} style={{"--progress":Math.min(100,pct)+"%","--tone":n.color,"--tint":n.tint}}>
      <div className="metric-top"><span className="tile"><Icon size={19}/></span><h2>{n.name}</h2></div>
      <p className="reading">{fmt(values[n.key])}<span> {n.unit}</span></p>
      <div className="track"><i style={{width:Math.min(100,pct)+"%"}}/></div>
      <div className="metric-foot"><span>of {fmt(goals[n.key])} {n.unit}</span><strong>{pct}%</strong></div>
    </article>;
  })}</div>;
}
export function Trend({logs, day, goals}) {
  const [key,setKey]=useState("kcal");
  const n=nutrients.find(n=>n.key===key), days=weekEnding(day);
  const points=days.map(d=>totals(logs.filter(l=>l.date===d),recipes)[key]);
  const step=key==="kcal"?100: key==="carbs"?50:key==="fiber"?10:25;
  const max=Math.max(step*4,Math.ceil(Math.max(goals[key]*1.12,...points)/(4*step))*(4*step));
  const coords=points.map((v,i)=>[i*100,135-v/max*125]);
  const path=coords.reduce((p,[x,y],i)=>{
    if(i===0)return "M 0 "+y;
    const [px,py]=coords[i-1], mid=(px+x)/2;
    return p+" C "+mid+" "+py+" "+mid+" "+y+" "+x+" "+y;
  },"");
  return <article className="card trend">
    <div className="panel-top"><div><h2>Nutrition trend</h2><p>Intake over the last 7 days</p></div>
    <label className="select-wrap"><select aria-label="Trend nutrient" value={key} onChange={e=>setKey(e.target.value)}>{nutrients.map(n=><option key={n.key} value={n.key}>{n.name}</option>)}</select><ChevronDown size={14}/></label></div>
    <div className="legend"><span><i className="legend-line" style={{background:n.color}}/>{n.name} ({n.unit})</span><span><i className="legend-goal"/>Daily target</span></div>
    <div className="chart"><div className="chart-y">{[4,3,2,1,0].map(i=><span key={i}>{fmt(i*max/4)}</span>)}</div><div className="plot">
    <svg viewBox="0 0 600 145" preserveAspectRatio="none" role="img" aria-label={days.map((d,i)=>d+": "+fmt(points[i])+" "+n.unit).join(", ")}>
    <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={n.color} stopOpacity=".19"/><stop offset="100%" stopColor={n.color} stopOpacity=".015"/></linearGradient></defs>
    {[0,1,2,3,4].map(i=><line key={i} x1="0" x2="600" y1={135-i*125/4} y2={135-i*125/4} stroke="#ecebe6" vectorEffect="non-scaling-stroke"/>)}
    <path d={path+" L 600 135 L 0 135 Z"} fill="url(#fill)"/>
    <line x1="0" x2="600" y1={135-goals[key]/max*125} y2={135-goals[key]/max*125} stroke="#a1a29b" strokeDasharray="5 5" vectorEffect="non-scaling-stroke"/>
    <path d={path} stroke={n.color} strokeWidth="2.8" vectorEffect="non-scaling-stroke" fill="none"/>
    {coords.map(([x,y],i)=><circle key={days[i]} cx={x} cy={y} r="3.4" fill="white" stroke={n.color} strokeWidth="2"><title>{[days[i], "·", fmt(points[i]), n.unit].join(" ")}</title></circle>)}
    </svg><div className="chart-x">{days.map(d=><span key={d}>{parseDay(d).toLocaleDateString("en-US",{weekday:"short"})}</span>)}</div></div></div>
  </article>;
}
export function RecipeCard({r,saved,onSave,onOpen}) {
  return <article className="card recipe-card"><div className="photo">
    <button className="image-button" onClick={()=>onOpen(r)} aria-label={"Open "+r.name}><img src={r.img} alt={r.name} loading="lazy"/></button>
    <span className="tag">{r.tag}</span>
    <button className={"save "+(saved?"saved":"")} aria-pressed={saved} aria-label={(saved?"Unsave ":"Save ")+r.name} onClick={()=>onSave(r.id)}><Bookmark size={17} fill={saved?"currentColor":"none"}/></button></div>
    <div className="recipe-body"><button className="title-button" onClick={()=>onOpen(r)}>{r.name}</button>
    <div className="recipe-meta"><span><Clock3/>{r.time}</span><span><Flame/>{r.kcal} kcal</span><span><Utensils/>{r.meal}</span></div></div></article>;
}
export function Diary({entries,onOpen,onRemove,onLog}) {
  return <article className="card diary"><div className="panel-top"><div><h2>Food diary</h2><p>{entries.length} {entries.length===1?"meal":"meals"} logged</p></div><button className="round" onClick={onLog} aria-label="Add food diary entry"><Plus size={18}/></button></div>
    <div className="diary-list">{entries.length===0?<div className="empty"><Utensils/><p>Your diary is empty for this day.</p><button className="smallbtn" onClick={onLog}>Log a meal</button></div>:entries.map(e=>{
      const r=recipes.find(r=>r.id===e.recipe);
      if(!r)return null;
      return <div className="diary-row" key={e.id}><button className="row-open" onClick={()=>onOpen(r)}><img src={r.thumbnail} alt=""/><span><small>{e.meal}</small><strong>{r.name}</strong><small>{fmt(e.servings)} {e.servings===1?"serving":"servings"}</small></span></button><span className="diary-kcal">{fmt(r.kcal*e.servings)} <small>kcal</small></span><button className="remove" aria-label={"Remove "+r.name+" from diary"} onClick={()=>onRemove(e.id)}><Trash2 size={14}/></button></div>;
    })}</div></article>;
}
