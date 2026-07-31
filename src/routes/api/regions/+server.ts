import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { seedDatabase } from "$lib/server/seed";

export function GET() {
  seedDatabase();
  const rows = db.prepare("SELECT DISTINCT region FROM sites ORDER BY region").all() as Array<{ region: string }>;
  return json(rows.map(r => r.region));
}
