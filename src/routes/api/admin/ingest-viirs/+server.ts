import { json } from "@sveltejs/kit";
import db from "$lib/server/db";
import { ensureDecompressed, parseTiffMeta, readPixel } from "$lib/server/data-sources/viirs";
import path from "path";
import { unlink } from "fs/promises";

const VIIRS_DIR = path.join(process.cwd(), "data", "viirs");

export async function POST() {
  const log: string[] = [];
  const errors: string[] = [];
  const startTime = Date.now();

  function info(msg: string) { log.push(`[${((Date.now() - startTime) / 1000).toFixed(1)}s] ${msg}`); }

  try {
    const sites = db.prepare("SELECT id, name, lat, lon, type FROM sites").all() as {
      id: string; name: string; lat: number; lon: number; type: string;
    }[];

    if (sites.length === 0) {
      return json({ success: false, error: "No sites in database. Run seed or sync first." }, { status: 400 });
    }

    info(`Found ${sites.length} sites in database`);

    const { readdir } = await import("fs/promises");
    const files = await readdir(VIIRS_DIR);
    const averageFiles = files.filter((f) => /VNL_npp_\d{4}_.*\.average\.dat\.tif\.gz$/i.test(f));

    if (averageFiles.length === 0) {
      return json({ success: false, error: "No VIIRS average.tif.gz files found in data/viirs/" }, { status: 400 });
    }

    info(`Found ${averageFiles.length} VIIRS file(s): ${averageFiles.join(", ")}`);

    const inserted: { site: string; year: number; radiance: number }[] = [];
    const insertStmt = db.prepare(
      "INSERT OR REPLACE INTO viirs_readings (site_id, year, avg_radiance, sample_count) VALUES (?, ?, ?, 1)"
    );

    for (const file of averageFiles) {
      const yearMatch = file.match(/VNL_npp_(\d{4})_/);
      if (!yearMatch) continue;
      const year = parseInt(yearMatch[1], 10);
      const filePath = path.join(VIIRS_DIR, file);

      info(`Processing ${file} (year ${year})...`);

      let tifPath: string;
      try {
        tifPath = await ensureDecompressed(filePath);
        info(`  Decompressed TIFF ready`);
      } catch (e: any) {
        errors.push(`${file}: decompression failed: ${e.message}`);
        continue;
      }

      let meta: Awaited<ReturnType<typeof parseTiffMeta>>;
      try {
        meta = await parseTiffMeta(tifPath);
        info(`  TIFF: ${meta.width}×${meta.height}, ${meta.bitsPerSample}-bit, ${meta.pixelScaleX}°/px`);
      } catch (e: any) {
        errors.push(`${file}: metadata parse failed: ${e.message}`);
        try { await unlink(tifPath); } catch {}
        continue;
      }

      let siteCount = 0;
      for (const site of sites) {
        try {
          const radiance = await readPixel(tifPath, site.lat, site.lon, meta);

          if (radiance == null || !Number.isFinite(radiance) || radiance <= 0) {
            errors.push(`${site.name}: no valid radiance at (${site.lat}, ${site.lon})`);
            continue;
          }

          const rounded = Math.round(radiance * 10000) / 10000;
          insertStmt.run(site.id, year, rounded);

          inserted.push({ site: site.name, year, radiance: rounded });
          siteCount++;
        } catch (e: any) {
          errors.push(`${site.name}: read failed: ${e.message}`);
        }
      }

      info(`  Inserted ${siteCount}/${sites.length} site readings`);

      try { await unlink(tifPath); info(`  Cleaned up temp TIFF`); } catch {}
    }

    const insertSync = db.prepare(
      "INSERT OR REPLACE INTO sync_state (key, value) VALUES (?, ?)"
    );
    insertSync.run("viirs_ingested_year", String(new Date().getFullYear()));
    insertSync.run("viirs_ingested_at", new Date().toISOString());

    info(`Done. Inserted ${inserted.length} readings from ${averageFiles.length} file(s).`);

    return json({
      success: true,
      message: `Ingested ${inserted.length} readings for ${sites.length} sites`,
      inserted,
      errors: errors.length > 0 ? errors : undefined,
      log,
      duration: `${((Date.now() - startTime) / 1000).toFixed(1)}s`,
    });
  } catch (e: any) {
    return json({
      success: false,
      error: e instanceof Error ? e.message : String(e),
      log,
      errors,
    }, { status: 500 });
  }
}
