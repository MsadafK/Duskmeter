import { json } from "@sveltejs/kit";
import { assessAllSites } from "$lib/server/assess";

export async function POST({ url }) {
  try {
    const runLlm = url.searchParams.get("llm") === "true";
    const results = await assessAllSites(runLlm);
    return json({ assessed: results.length, results });
  } catch (e: any) {
    console.error(`[api/assess-all] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
