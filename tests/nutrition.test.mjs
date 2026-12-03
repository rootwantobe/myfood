import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { totals, demoDiary, weekEnding, dayOffset } from "../lib/nutrition.mjs";
const recipes = JSON.parse(readFileSync(new URL("../lib/recipes.json", import.meta.url)));
test("the demo diary and recipe cards use the same serving values", () => {
  const day = "2026-01-02";
  const logs = demoDiary(day);
  assert.deepEqual(totals(logs.filter(l=>l.date===day),recipes), {kcal:1414,protein:95,carbs:145,fat:50,fiber:19});
  assert.ok(logs.every(l=>weekEnding(day).includes(l.date)));
});
test("fractional portions scale each nutrient", () => {
  const dish = recipes[0];
  for (const [key,value] of Object.entries(totals([{recipe:dish.id,servings:1.5}],recipes))) assert.equal(value,dish[key]*1.5);
});
test("week calculations cross year boundaries", () => {
  assert.equal(dayOffset("2026-01-01",-1),"2025-12-31");
  assert.equal(weekEnding("2026-01-02")[0],"2025-12-27");
});
