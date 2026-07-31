import { json } from "@sveltejs/kit";
import { checkAllSites } from "$lib/server/alerts";

export function POST() {
  const result = checkAllSites();
  return json(result);
}
