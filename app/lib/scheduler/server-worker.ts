import { evaluateAndTriggerScheduler } from "./cron-scheduler";
import { processNextJob } from "../queue/job-queue";

let isStarted = false;

/**
 * Autonomous in-process background worker for Next.js Node server
 * Runs every 60 seconds to evaluate the schedule and execute pending generation batches
 */
export function startAutonomousCronWorker() {
  if (isStarted) return;
  isStarted = true;

  console.log("[ReelScale Autonomous Engine] Server-side scheduler worker initialized.");

  const runTick = async () => {
    try {
      const res = await evaluateAndTriggerScheduler();
      if (res.triggered) {
        console.log(`[ReelScale Autonomous Engine] Schedule triggered: ${res.message}`);
      }
      // Always drain any pending or recovered jobs in the queue
      await processNextJob();
    } catch (err: any) {
      console.warn("[ReelScale Autonomous Engine] Schedule tick warning:", err?.message);
    }
  };

  // Initial check after 5 seconds
  setTimeout(runTick, 5000);

  // Periodic check every 60 seconds
  setInterval(runTick, 60000);
}
