import { useEffect, useRef, useState } from "react";
import { X, Minus, Search, Flame, Clock3, Utensils, CalendarDays, Plus } from "lucide-react";
import recipes from "../lib/recipes.json";
import { nutrients, mealTypes } from "../lib/nutrition.mjs";
import { fmt } from "./Dashboard";

function Dialog({title,close,children}) {
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current;
    el.showModal();
    const old=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{el.close();document.body.style.overflow=old;};
  },[]);
  useEffect(() => {
    ref.current.scrollTop = 0;
  }, [title]);
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close();}}>
    <div className="dialog-content">
      <div className="dialog-toolbar">
        <button className="dialog-close round" onClick={close} aria-label="Close dialog"><X size={18}/></button>
      </div>
      {children}
    </div>
  </dialog>;
}
export function GoalsDialog({goals,close,onSave}) {
  return <Dialog title="Edit daily targets" close={close}><div className="pad"><h2>Daily targets</h2><p className="muted">Set the values you want to track each day.</p>
    <form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);onSave(Object.fromEntries(nutrients.map(n=>[n.key,Number(data.get(n.key))])));}}>
    {nutrients.map(n=><label className="goal-field" key={n.key}>{n.name} ({n.unit})<input required type="number" min="1" max="99999" name={n.key} defaultValue={goals[n.key]}/></label>)}
    <button className="primary wide">Save targets</button></form></div></Dialog>;
}
export function MealDialog({initialRecipe,initialMode,day,close,submit}) {
  const [recipe,setRecipe]=useState(initialRecipe),[mode,setMode]=useState(initialMode);
  const [query,setQuery]=useState(""),[servings,setServings]=useState("1"),[date,setDate]=useState(day),[meal,setMeal]=useState(initialRecipe?.meal||"Lunch");
  const choose=r=>{setRecipe(r);setMeal(r.meal);};
  const title=mode==="detail"?recipe?.name:mode==="plan"?"Plan a meal":"Log a meal";
  return <Dialog close={close} title={title}>{!recipe?<div className="pad"><h2>{title}</h2><p className="muted">Choose a recipe from your kitchen.</p>
    <div className="search"><Search size={18}/><input aria-label="Find recipe" placeholder="Find a recipe…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
    <div className="picker">{recipes.filter(r=>r.name.toLowerCase().includes(query.toLowerCase())).map(r=><button key={r.id} onClick={()=>choose(r)}><img src={r.thumbnail} alt=""/><span><strong>{r.name}</strong><small>{r.meal} · {r.kcal} kcal per serving</small></span><Plus size={17}/></button>)}
    {!recipes.some(r=>r.name.toLowerCase().includes(query.toLowerCase()))&&<p className="muted">No recipes match this search.</p>}</div></div>:<>
    <img className={mode === "detail" ? "detail-photo" : "detail-photo portion-photo"} src={recipe.img} alt={recipe.name}/>
    <div className="pad"><span className="inline-tag">{recipe.tag}</span><h2>{recipe.name}</h2><p className="muted">{recipe.description}</p>
    <div className="recipe-meta"><span><Clock3/>{recipe.time}</span><span><Flame/>{recipe.kcal} kcal</span><span><Utensils/>1 serving</span></div>
    {mode==="detail"?<><h3>Nutrition per serving</h3><div className="nutri-strip">{nutrients.map(n=><div key={n.key}><small>{n.name}</small><strong>{fmt(recipe[n.key])} {n.unit}</strong></div>)}</div>
    <h3>Ingredients</h3><ul className="ingredients">{recipe.ingredients.map(i=><li key={i}>{i}</li>)}</ul><h3>Method</h3><ol className="method">{recipe.steps.map(s=><li key={s}>{s}</li>)}</ol>
    <div className="dialog-actions"><button className="secondary" onClick={()=>setMode("plan")}><CalendarDays/>Plan meal</button><button className="primary" onClick={()=>setMode("log")}><Plus/>Log meal</button></div></>:
    <form onSubmit={e=>{e.preventDefault();submit(mode,{id:crypto.randomUUID(),recipe:recipe.id,meal,date,servings:Number(servings)});}}>
      <h3>{title}</h3><div className="form-row"><label>Date<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
      <label>Meal<select value={meal} onChange={e=>setMeal(e.target.value)}>{mealTypes.map(t=><option key={t}>{t}</option>)}</select></label></div>
      <div className="goal-field">
        <label htmlFor="servings">Servings</label>
        <div className="portion-control">
          <button type="button" className="portion-step" aria-label="Decrease servings"
            disabled={Number(servings) <= 0.25}
            onClick={() => setServings(String(Math.max(0.25, Math.ceil(Number(servings) * 4 - 1) / 4)))}>
            <Minus size={18} />
          </button>
          <input id="servings" required type="number" inputMode="decimal" min="0.25" max="100" step="0.25"
            value={servings} onChange={e => setServings(e.target.value)} />
          <button type="button" className="portion-step" aria-label="Increase servings"
            disabled={Number(servings) >= 100}
            onClick={() => setServings(String(Math.min(100, Math.floor(Number(servings) * 4 + 1) / 4)))}>
            <Plus size={18} />
          </button>
        </div>
      </div>
      <div className="nutri-strip">{nutrients.map(n=><div key={n.key}><small>{n.name}</small><strong>{fmt(recipe[n.key]*Number(servings))} {n.unit}</strong></div>)}</div>
      <button className="primary wide">{mode==="plan"?"Add to meal plan":"Add to food diary"}</button></form>}
    </div></>}</Dialog>;
}
