import { json } from "@sveltejs/kit";
import { getActiveAlerts } from "$lib/server/alerts";

export function GET({ params }) {
  return json(getActiveAlerts(params.id));
}
