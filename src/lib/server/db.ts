import { createRequire } from "module";
import path from "path";
import { dev } from "$app/environment";

/**
 * Serverless-safe database layer.
 *
 * On Vercel the project directory is read-only — only /tmp is writable — and
 * opening a file-backed SQLite at module import time crashes the whole
 * function. To stay atomic:
 *
 *   1. The DB is opened lazily on first use (never at import time).
 *   2. The file lives in a writable location (/tmp on serverless, project
 *      root in dev).
 *   3. If the file DB cannot be opened, we fall back to an in-memory DB so
 *      the function still serves (data is ephemeral, but nothing crashes).
 *   4. If the native better-sqlite3 module cannot be loaded at all, every
 *      db call throws a controlled Error that callers can catch, rather than
 *      throwing at module scope and killing the request before it starts.
 */

const require = createRequire(import.meta.url);

let db: any = null;
let initError: string | null = null;
let initialized = false;

function isServerless(): boolean {
  return process.env.VERCEL === "1" || !!process.env.AWS_LAMBDA_FUNCTION_NAME;
}

function fileCandidates(): string[] {
  if (isServerless()) {
    const tmp = process.env.TMPDIR || "/tmp";
    return [path.join(tmp, "duskmeter.sqlite")];
  }
  return [path.join(process.cwd(), dev ? "duskmeter-dev.sqlite" : "duskmeter.sqlite")];
}

function applySchema(instance: any) {
  instance.pragma("journal_mode = WAL");
  instance.pragma("foreign_keys = ON");
  instance.pragma("busy_timeout = 5000");

  instance.exec(`
    CREATE TABLE IF NOT EXISTS sites (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      type TEXT NOT NULL DEFAULT 'observatory',
      region TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS viirs_readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      site_id TEXT NOT NULL REFERENCES sites(id),
      year INTEGER NOT NULL,
      avg_radiance REAL NOT NULL,
      sample_count INTEGER NOT NULL DEFAULT 1,
      UNIQUE(site_id, year)
    );

    CREATE TABLE IF NOT EXISTS ground_readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      site_id TEXT NOT NULL REFERENCES sites(id),
      date TEXT NOT NULL,
      limiting_magnitude REAL,
      sqm REAL,
      cloud_cover REAL,
      moon_illumination REAL,
      source TEXT NOT NULL DEFAULT 'globe-at-night'
    );

    CREATE TABLE IF NOT EXISTS site_metrics (
      site_id TEXT PRIMARY KEY REFERENCES sites(id),
      viirs_trend REAL NOT NULL DEFAULT 0,
      corrected_trend REAL NOT NULL DEFAULT 0,
      bortle REAL NOT NULL DEFAULT 0,
      crossing_year INTEGER,
      ground_confidence TEXT NOT NULL DEFAULT 'low',
      computed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_assessments (
      site_id TEXT PRIMARY KEY REFERENCES sites(id),
      assessed_at TEXT NOT NULL DEFAULT (datetime('now')),
      posterior_mean REAL,
      posterior_std REAL,
      posterior_interval_95_lower REAL,
      posterior_interval_95_upper REAL,
      agreement_score REAL,
      data_quality_score REAL,
      ground_report_count INTEGER,
      viirs_year_count INTEGER,
      anomaly_flags TEXT,
      narrative TEXT,
      processing_time_ms INTEGER
    );

    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      site_id TEXT NOT NULL REFERENCES sites(id),
      triggered_at TEXT NOT NULL DEFAULT (datetime('now')),
      alert_type TEXT NOT NULL,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      details TEXT,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sync_state (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  try {
    instance.exec("ALTER TABLE ai_assessments ADD COLUMN change_points TEXT");
  } catch { /* column exists */ }
  try {
    instance.exec("ALTER TABLE ai_assessments ADD COLUMN quality_filtered_count INTEGER");
  } catch { /* column exists */ }
  try {
    instance.exec("ALTER TABLE ai_assessments ADD COLUMN quality_report TEXT");
  } catch { /* column exists */ }
}

function openCandidate(Database: any, candidate: string) {
  const instance = new Database(candidate, { fileMustExist: false });
  applySchema(instance);
  return instance;
}

function init() {
  if (initialized) return;
  initialized = true;

  let Database: any;
  try {
    Database = require("better-sqlite3");
  } catch (e: any) {
    initError = `better-sqlite3 unavailable: ${e?.message ?? e}`;
    console.error(`[db] ${initError}`);
    return;
  }

  for (const candidate of fileCandidates()) {
    try {
      db = openCandidate(Database, candidate);
      return;
    } catch (e: any) {
      console.warn(`[db] could not open ${candidate}: ${e?.message ?? e}`);
    }
  }

  // Last resort: fully in-memory DB. Works for the request lifecycle, data
  // resets between invocations but the function never crashes.
  try {
    db = openCandidate(Database, ":memory:");
  } catch (e: any) {
    initError = `could not open any database: ${e?.message ?? e}`;
    console.error(`[db] ${initError}`);
  }
}

function getDb(): any {
  if (!initialized) init();
  if (!db) {
    throw new Error(`Database unavailable: ${initError ?? "unknown error"}`);
  }
  return db;
}

function assertDbAvailable() {
  if (!initialized) init();
  if (!db) return false;
  return true;
}

export function getSyncState(key: string): string | null {
  if (!assertDbAvailable()) return null;
  try {
    const row = db.prepare("SELECT value FROM sync_state WHERE key = ?").get(key) as any;
    return row?.value ?? null;
  } catch {
    return null;
  }
}

export function setSyncState(key: string, value: string) {
  if (!assertDbAvailable()) return;
  try {
    db.prepare("INSERT OR REPLACE INTO sync_state (key, value) VALUES (?, ?)").run(key, value);
  } catch (e: any) {
    console.error(`[db] setSyncState failed: ${e?.message ?? e}`);
  }
}

/**
 * Proxy that lazily initializes the DB on first method call. Keeps the
 * `import db from "./db"; db.prepare(...)` interface working everywhere.
 */
const handler: ProxyHandler<object> = {
  get(_target, prop: string | symbol) {
    const instance = getDb();
    const value = instance[prop];
    return typeof value === "function" ? value.bind(instance) : value;
  },
};

export default new Proxy({}, handler) as any;
