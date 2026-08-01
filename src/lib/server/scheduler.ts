import { assessAllSites } from "./assess";
import { checkAllSites } from "./alerts";

let timer: NodeJS.Timeout | null = null;
let running = false;

export function scheduleInterval() {
  if (timer) return;

  const minutes = (() => {
    const raw = process.env.ASSESS_INTERVAL_MINUTES;
    const n = raw ? parseInt(raw, 10) : 360;
    return Number.isFinite(n) && n > 0 ? n : 360;
  })();

  timer = setInterval(runScheduledTasks, minutes * 60 * 1000);
  timer.unref?.();
  console.log(`[scheduler] assessment every ${minutes} minutes`);
}

async function runScheduledTasks() {
  if (running) return;
  running = true;
  try {
    console.log("[scheduler] running scheduled assessment + alert check");
    await assessAllSites(false);
    checkAllSites();
  } catch (e: any) {
    console.error("[scheduler] failed:", e);
  } finally {
    running = false;
  }
}
