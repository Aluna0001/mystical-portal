import { today } from "./today.js";

// Counts uses per visitor and in total. In memory only, and cleared every day.
export function createDailyLimit(perVisitor, total, getDay = today) {
  let day = getDay();
  let used = 0;
  let visitors = new Map();

  function startNewDayIfNeeded() {
    if (day === getDay()) return;
    day = getDay();
    used = 0;
    visitors = new Map();
  }

  function isReached(visitor) {
    startNewDayIfNeeded();
    return used >= total || (visitors.get(visitor) ?? 0) >= perVisitor;
  }

  function tryUse(visitor) {
    if (isReached(visitor)) return false;
    used += 1;
    visitors.set(visitor, (visitors.get(visitor) ?? 0) + 1);
    return true;
  }

  function usage() {
    startNewDayIfNeeded();
    return { used, total };
  }

  return { isReached, tryUse, usage };
}
