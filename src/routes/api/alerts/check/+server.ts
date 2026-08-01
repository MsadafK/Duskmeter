import { json } from "@sveltejs/kit";
import { checkAllSites } from "$lib/server/alerts";

export function POST() {
  try {
    const result = checkAllSites();
    return json(result);
  } catch (e: any) {
    console.error(`[api/alerts/check] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
