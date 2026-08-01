import { json } from "@sveltejs/kit";
import { getActiveAlerts } from "$lib/server/alerts";

export function GET({ params }) {
  try {
    return json(getActiveAlerts(params.id));
  } catch (e: any) {
    console.error(`[api/sites/${params.id}/alerts] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
