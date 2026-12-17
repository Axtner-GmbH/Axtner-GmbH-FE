import { parsePlan, type Plan } from "./schema";

/** Plans kept in this browser: the last one, the one before it, and a copy of every plan saved under a code. */
const LAST = "axtner-planner-last";
const BEFORE = "axtner-plan-vorige";
const byCode = (code: string) => `axtner-plan-${code}`;

function read(key: string): Plan | null {
  try {
    return parsePlan(JSON.parse(localStorage.getItem(key) ?? "null"));
  } catch {
    return null;
  }
}
/** False when the storage is full or switched off; the plan then only lives in the open tab. */
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export const readLast = () => read(LAST);
export const readBefore = () => read(BEFORE);
export const readByCode = (code: string) => read(byCode(code));

/** Keeps the open plan. When another plan was open before, that one moves to "vorige" instead of being lost. */
export function keepPlan(plan: Plan, code: string | null) {
  const old = readLast();
  // only opened, nothing drawn yet: the plan from last time stays the last one
  if (old && old.id !== plan.id && !plan.rooms.length) return true;
  if (old && old.id !== plan.id && old.rooms.length) write(BEFORE, JSON.stringify(old));
  const json = JSON.stringify(plan);
  if (code) write(byCode(code), json);
  return write(LAST, json);
}
