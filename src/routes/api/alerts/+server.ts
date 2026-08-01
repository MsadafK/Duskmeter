import { json } from "@sveltejs/kit";
import { getActiveAlerts, getAllAlerts } from "$lib/server/alerts";

export function GET({ url }) {
  try {
    const siteId = url.searchParams.get("site_id");
    const activeOnly = url.searchParams.get("active") !== "false";
    if (activeOnly) return json(getActiveAlerts(siteId || undefined));
    return json(getAllAlerts(siteId || undefined));
  } catch (e: any) {
    console.error(`[api/alerts] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
