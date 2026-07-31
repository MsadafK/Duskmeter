import { json } from "@sveltejs/kit";
import { assessAllSites } from "$lib/server/assess";

export async function POST({ url }) {
  const runLlm = url.searchParams.get("llm") === "true";
  const results = await assessAllSites(runLlm);
  return json({ assessed: results.length, results });
}
