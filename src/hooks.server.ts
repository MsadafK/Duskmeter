import type { Handle } from "@sveltejs/kit";
import { building } from "$app/environment";
import { scheduleInterval } from "$lib/server/scheduler";

let started = false;

function isServerless(): boolean {
  return process.env.VERCEL === "1" || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
}

export const handle: Handle = async ({ event, resolve }) => {
  if (!building && !started) {
    started = true;
    if (!isServerless()) {
      scheduleInterval();
    }
  }
  return resolve(event);
};
