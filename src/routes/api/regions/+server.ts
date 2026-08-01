import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { seedDatabase } from "$lib/server/seed";

export function GET() {
  try {
    seedDatabase();
    const rows = db.prepare("SELECT DISTINCT region FROM sites ORDER BY region").all() as Array<{ region: string }>;
    return json(rows.map(r => r.region));
  } catch (e: any) {
    console.error(`[api/regions] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
