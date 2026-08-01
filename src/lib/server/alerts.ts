import db from "./db";

function safeParse(value: string | null | undefined): any {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export interface AlertRecord {
  id: number;
  siteId: string;
  triggeredAt: string;
  alertType: string;
  severity: string;
  message: string;
  details: any;
  acknowledged: boolean;
  resolvedAt: string | null;
}

export function getActiveAlerts(siteId?: string): AlertRecord[] {
  const rows = siteId
    ? db.prepare("SELECT * FROM alerts WHERE site_id = ? AND acknowledged = 0 ORDER BY triggered_at DESC").all(siteId)
    : db.prepare("SELECT * FROM alerts WHERE acknowledged = 0 ORDER BY triggered_at DESC").all();
  return (rows as any[]).map(alertToRecord);
}

export function getAllAlerts(siteId?: string): AlertRecord[] {
  const rows = siteId
    ? db.prepare("SELECT * FROM alerts WHERE site_id = ? ORDER BY triggered_at DESC").all(siteId)
    : db.prepare("SELECT * FROM alerts ORDER BY triggered_at DESC").all();
  return (rows as any[]).map(alertToRecord);
}

export function acknowledgeAlert(id: number): AlertRecord | null {
  const existing = db.prepare("SELECT * FROM alerts WHERE id = ?").get(id) as any;
  if (!existing) return null;
  db.prepare("UPDATE alerts SET acknowledged = 1 WHERE id = ?").run(id);
  return alertToRecord({ ...existing, acknowledged: 1 });
}

function alertToRecord(row: any): AlertRecord {
  return {
    id: row.id,
    siteId: row.site_id,
    triggeredAt: row.triggered_at,
    alertType: row.alert_type,
    severity: row.severity,
    message: row.message,
    details: safeParse(row.details),
    acknowledged: row.acknowledged === 1,
    resolvedAt: row.resolved_at,
  };
}

function hasUnacknowledged(siteId: string, type: string): boolean {
  const row = db.prepare(
    "SELECT id FROM alerts WHERE site_id = ? AND alert_type = ? AND acknowledged = 0"
  ).get(siteId, type) as any;
  return !!row;
}

export interface CheckResult {
  created: number;
  alerts: AlertRecord[];
}

export function checkSite(siteId: string): CheckResult {
  const site = db.prepare("SELECT id, name, type, region FROM sites WHERE id = ?").get(siteId) as any;
  if (!site) return { created: 0, alerts: [] };

  const metrics = db.prepare("SELECT * FROM site_metrics WHERE site_id = ?").get(siteId) as any;
  const assessment = db.prepare("SELECT * FROM ai_assessments WHERE site_id = ?").get(siteId) as any;
  const ground = db.prepare(
    "SELECT date FROM ground_readings WHERE site_id = ? ORDER BY date DESC LIMIT 1"
  ).get(siteId) as any;

  const created: AlertRecord[] = [];
  const currentYear = new Date().getFullYear();

  const check = (type: string, severity: string, message: string, details?: any) => {
    if (hasUnacknowledged(siteId, type)) return;
    const info = db.prepare(`
      INSERT INTO alerts (site_id, alert_type, severity, message, details)
      VALUES (?, ?, ?, ?, ?)
    `).run(siteId, type, severity, message, details ? JSON.stringify(details) : null);
    created.push({
      id: info.lastInsertRowid as number,
      siteId,
      triggeredAt: new Date().toISOString(),
      alertType: type,
      severity,
      message,
      details: details ?? null,
      acknowledged: false,
      resolvedAt: null,
    });
  };

  if (metrics) {
    const trend = metrics.corrected_trend;
    const crossing = metrics.crossing_year;

    if (crossing && crossing <= currentYear + 5 && crossing > currentYear + 2) {
      check(
        "threshold_approaching",
        "warning",
        `${site.name} projected to cross Bortle threshold by ${crossing}`,
        { crossingYear: crossing, correctedTrend: trend }
      );
    }
    if (crossing && crossing <= currentYear + 2) {
      check(
        "threshold_critical",
        "critical",
        `${site.name} will cross Bortle threshold by ${crossing} — imminent`,
        { crossingYear: crossing, correctedTrend: trend }
      );
    }
    if (trend > 10) {
      check(
        "extreme_trend",
        "critical",
        `${site.name} has extreme corrected trend of ${trend}%/yr`,
        { correctedTrend: trend }
      );
    } else if (trend > 5) {
      check(
        "extreme_trend",
        "warning",
        `${site.name} has high corrected trend of ${trend}%/yr`,
        { correctedTrend: trend }
      );
    }
  }

  if (!ground) {
    check(
      "data_gap",
      "warning",
      `${site.name} has no ground truth reports`,
      {}
    );
  } else {
    const lastDate = new Date(ground.date);
    const yearsSinceLast = currentYear - lastDate.getFullYear();
    if (yearsSinceLast >= 2) {
      check(
        "data_gap",
        "warning",
        `${site.name} has no ground reports since ${lastDate.getFullYear()} (${yearsSinceLast} years)`,
        { lastReportYear: lastDate.getFullYear(), yearsSinceLast }
      );
    }
  }

  if (assessment && assessment.agreement_score != null && assessment.agreement_score < 0.3) {
    check(
      "disagreement",
      "info",
      `Satellite and ground data disagree for ${site.name} (agreement: ${assessment.agreement_score})`,
      { agreementScore: assessment.agreement_score }
    );
  }

  return { created: created.length, alerts: created };
}

export function checkAllSites(): CheckResult {
  const sites = db.prepare("SELECT id FROM sites").all() as Array<{ id: string }>;
  let total = 0;
  const allAlerts: AlertRecord[] = [];
  for (const s of sites) {
    const result = checkSite(s.id);
    total += result.created;
    allAlerts.push(...result.alerts);
  }
  return { created: total, alerts: allAlerts };
}
