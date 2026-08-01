import { json } from "@sveltejs/kit";
import { acknowledgeAlert } from "$lib/server/alerts";

export function POST({ params }) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) return json({ error: "Invalid id" }, { status: 400 });
    const result = acknowledgeAlert(id);
    if (!result) return json({ error: "Alert not found" }, { status: 404 });
    return json(result);
  } catch (e: any) {
    console.error(`[api/alerts/${params.id}/acknowledge] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
