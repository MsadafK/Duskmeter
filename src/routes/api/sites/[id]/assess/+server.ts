import { json } from "@sveltejs/kit";
import { assessSite } from "$lib/server/assess";
import { checkSite } from "$lib/server/alerts";

export async function POST({ params, url }) {
  try {
    const runLlm = url.searchParams.get("llm") === "true";
    const result = await assessSite(params.id, runLlm);
    if (!result) {
      return json({ error: "Site not found" }, { status: 404 });
    }
    const alerts = checkSite(params.id);
    return json({ ...result, alertsCreated: alerts.created, alerts: alerts.alerts });
  } catch (e: any) {
    console.error(`[api/sites/${params.id}/assess] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
