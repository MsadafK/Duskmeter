import Database from "better-sqlite3";
import { dev } from "$app/environment";

const db = new Database(dev ? "duskmeter-dev.sqlite" : "duskmeter.sqlite", {
  fileMustExist: false,
});

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function addColumn(table: string, column: string, def: string) {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
  } catch {
    // column already exists
  }
}

db.exec(`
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

addColumn("ai_assessments", "change_points", "TEXT");
addColumn("ai_assessments", "quality_filtered_count", "INTEGER");
addColumn("ai_assessments", "quality_report", "TEXT");

export function getSyncState(key: string): string | null {
  const row = db.prepare("SELECT value FROM sync_state WHERE key = ?").get(key) as any;
  return row?.value ?? null;
}

export function setSyncState(key: string, value: string) {
  db.prepare("INSERT OR REPLACE INTO sync_state (key, value) VALUES (?, ?)").run(key, value);
}

export default db;
