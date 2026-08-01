import type { Handle } from "@sveltejs/kit";
import { building } from "$app/environment";
import { scheduleInterval } from "$lib/server/scheduler";

let started = false;

export const handle: Handle = async ({ event, resolve }) => {
  if (!building && !started) {
    started = true;
    scheduleInterval();
  }
  return resolve(event);
};
