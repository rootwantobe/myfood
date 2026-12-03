export const nutrients = [
  {key:"kcal", name:"Calories", unit:"kcal", goal:2000, color:"#dc642e", tint:"#fff0e5"},
  {key:"protein", name:"Protein", unit:"g", goal:120, color:"#588665", tint:"#eaf4eb"},
  {key:"carbs", name:"Carbs", unit:"g", goal:250, color:"#bb912a", tint:"#fff5d8"},
  {key:"fat", name:"Fat", unit:"g", goal:65, color:"#9474ae", tint:"#f4eefa"},
  {key:"fiber", name:"Fiber", unit:"g", goal:28, color:"#338c87", tint:"#e9f5f3"}
];
export const initialGoals = Object.fromEntries(nutrients.map(n => [n.key, n.goal]));
export const mealTypes = ["Breakfast","Lunch","Dinner","Snack"];

export function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
export const parseDay = day => new Date(day + "T12:00:00");
export function dayOffset(day, offset) {
  const d = parseDay(day);
  d.setDate(d.getDate()+offset);
  return localDay(d);
}
export function weekEnding(day) {
  return Array.from({length:7}, (_, i) => dayOffset(day, i-6));
}
export function totals(entries, recipes) {
  const result = Object.fromEntries(nutrients.map(n => [n.key, 0]));
  for (const entry of entries) {
    const r = recipes.find(r => r.id === entry.recipe);
    if (r && Number.isFinite(entry.servings) && entry.servings > 0) {
      for (const n of nutrients) result[n.key] += r[n.key] * entry.servings;
    }
  }
  return result;
}
export function demoDiary(day) {
  const days = [
    ["oats","quinoa","pasta","toast"], ["oats","chicken","pizza","caprese"],
    ["oats","caprese","salmon","toast"], ["oats","quinoa","shrimp","toast"],
    ["oats","chicken","pasta","toast"], ["oats","quinoa","stirfry","caprese"],
    ["oats","chicken","salmon"]
  ];
  return days.flatMap((ids,i) => ids.map((recipe,j) => ({
    id:"sample-"+i+"-"+j, recipe, date:dayOffset(day,i-6), meal:mealTypes[j], servings:1,
  })));
}
