import { today } from "./today.js";

const MINUTE = 60 * 1000;

// Counts uses per visitor (IP address) and in total. In memory only.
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

  // Clears the IP addresses just after midnight, even if nobody visits the site.
  setInterval(startNewDayIfNeeded, MINUTE).unref();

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
