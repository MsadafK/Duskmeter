import { writable, derived, get } from "svelte/store";
import { buildSites } from "$lib/data/mock";

export interface SiteSummary {
  id: string; name: string; lat: number; lon: number;
  type: string; region: string;
  viirsTrend: number; correctedTrend: number;
  bortle: number; crossingYear: number | null;
  confidence: string; status: string;
}

export interface SiteDetail extends SiteSummary {
  viirsReadings: Array<{ year: number; avg_radiance: number; sample_count: number }>;
  groundReadings: Array<{ id: number; date: string; limiting_magnitude: number | null; sqm: number | null; cloud_cover: number | null; moon_illumination: number | null; source: string }>;
}

export interface SiteAlert {
  id: number;
  alertType: string;
  severity: string;
  message: string;
  details: any;
  triggeredAt: string;
}

export interface PerReportQuality {
  readingId: number;
  qualityScore: number;
  moonPenalty: number;
  cloudPenalty: number;
  dualReport: boolean;
  keep: boolean;
}

export interface QualityReport {
  totalCount: number;
  filteredCount: number;
  perReportScores: PerReportQuality[];
  avgQualityScore: number;
  rejectionReason: string | null;
}

export interface ChangePoint {
  year: number;
  beforeSlope: number;
  afterSlope: number;
  confidence: number;
}

export interface TrendSegment {
  startYear: number;
  endYear: number;
  slope: number;
  slopeStd: number;
  years: number;
}

export interface ChangePointResult {
  changePoints: ChangePoint[];
  segments: TrendSegment[];
  overallSlope: number;
  hasSignificantShift: boolean;
}

export interface SiteAssessment {
  assessedAt: string;
  posteriorMean: number;
  posteriorStd: number;
  posteriorInterval95Lower: number;
  posteriorInterval95Upper: number;
  agreementScore: number;
  dataQualityScore: number;
  groundReportCount: number;
  viirsYearCount: number;
  anomalyFlags: string[];
  processingTimeMs: number;
  narrative?: string | null;
  qualityFilteredCount?: number | null;
  qualityReport?: QualityReport | null;
  changePoints?: ChangePointResult | null;
}

export const allSites = writable<SiteSummary[]>([]);
export const selectedSiteId = writable<string | null>(null);
export const selectedSiteData = writable<SiteDetail | null>(null);
export const selectedSiteAssessment = writable<SiteAssessment | null>(null);
export const selectedSiteAlerts = writable<SiteAlert[]>([]);
export const allAlerts = writable<SiteAlert[]>([]);
export const assessing = writable(false);
export const loading = writable(true);
export const refreshing = writable(false);
export const errorMessage = writable<string | null>(null);
export const syncInfo = writable<SyncInfo | null>(null);

export interface SyncInfo {
  synced: number;
  total: number;
  startedAt: string;
  sources: string[];
  errors: string[];
}

export function reportError(context: string, e: unknown, fallback?: string) {
  const msg = e instanceof Error ? e.message : String(e);
  const full = `${context}: ${msg}`;
  console.error(`[duskmeter] ${full}`, e);
  errorMessage.set(fallback ?? full);
}

export function clearError() {
  errorMessage.set(null);
}

export const selectedSite = derived(
  [allSites, selectedSiteId],
  ([$all, $id]) => $id ? $all.find(s => s.id === $id) ?? null : null
);

export const filterType = writable<string>("all");
export const filterRegion = writable<string>("all");
export const searchQuery = writable<string>("");

export const filteredSites = derived(
  [allSites, filterType, filterRegion, searchQuery],
  ([$all, $t, $r, $q]) => $all.filter(s =>
    ($t === "all" || s.type === $t) &&
    ($r === "all" || s.region === $r) &&
    (!$q || s.name.toLowerCase().includes($q.toLowerCase()))
  )
);

export const regions = derived(allSites, ($all) =>
  [...new Set($all.map(s => s.region))].sort()
);

export const siteTypes = derived(allSites, ($all) =>
  [...new Set($all.map(s => s.type))]
);

export async function fetchSites() {
  loading.set(true);
  try {
    const res = await fetch("/api/sites");
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    allSites.set(data);
  } catch (e) {
    reportError("Could not load site list", e, "API offline — showing cached preview data");
    const mock = buildSites();
    allSites.set(mock.map(s => ({
      id: s.id, name: s.name, lat: s.lat, lon: s.lon,
      type: s.type, region: s.region,
      viirsTrend: s.metrics.viirs_only_trend_pct_per_year,
      correctedTrend: s.metrics.corrected_brightness_trend_pct_per_year,
      bortle: s.metrics.bortle_class_estimate,
      crossingYear: s.metrics.projected_threshold_crossing_year,
      confidence: s.metrics.confidence,
      status: s.status,
    })));
  }
  loading.set(false);
}

export async function fetchSiteDetail(id: string) {
  try {
    const res = await fetch(`/api/sites/${id}`);
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const raw = await res.json();
    const mapped: SiteDetail = {
      id: raw.id, name: raw.name, lat: raw.lat, lon: raw.lon,
      type: raw.type, region: raw.region,
      viirsTrend: raw.metrics?.viirsTrend ?? 0,
      correctedTrend: raw.metrics?.correctedTrend ?? 0,
      bortle: raw.metrics?.bortle ?? 1,
      crossingYear: raw.metrics?.crossingYear ?? null,
      confidence: raw.metrics?.confidence ?? "low",
      status: raw.status,
      viirsReadings: raw.viirsReadings ?? [],
      groundReadings: raw.groundReadings ?? [],
    };
    const mappedAssessment: SiteAssessment | null = raw.assessment ? {
      assessedAt: raw.assessment.assessedAt,
      posteriorMean: raw.assessment.posteriorMean,
      posteriorStd: raw.assessment.posteriorStd,
      posteriorInterval95Lower: raw.assessment.posteriorInterval95Lower,
      posteriorInterval95Upper: raw.assessment.posteriorInterval95Upper,
      agreementScore: raw.assessment.agreementScore,
      dataQualityScore: raw.assessment.dataQualityScore,
      groundReportCount: raw.assessment.groundReportCount,
      viirsYearCount: raw.assessment.viirsYearCount,
      anomalyFlags: raw.assessment.anomalyFlags ?? [],
      processingTimeMs: raw.assessment.processingTimeMs,
      narrative: raw.assessment.narrative ?? null,
      qualityFilteredCount: raw.assessment.qualityFilteredCount ?? null,
      qualityReport: raw.assessment.qualityReport ?? null,
      changePoints: raw.assessment.changePoints ?? null,
    } : null;
    const mappedAlerts: SiteAlert[] = (raw.alerts ?? []).map((a: any) => ({
      id: a.id,
      alertType: a.alertType,
      severity: a.severity,
      message: a.message,
      details: a.details,
      triggeredAt: a.triggeredAt,
    }));
    selectedSiteData.set(mapped);
    selectedSiteAssessment.set(mappedAssessment);
    selectedSiteAlerts.set(mappedAlerts);
    return mapped;
  } catch (e) {
    reportError(`Could not load detail for site ${id}`, e, `Showing preview data for ${id}`);
    const mock = buildSites().find(s => s.id === id);
    if (mock) {
      selectedSiteData.set({
        id: mock.id, name: mock.name, lat: mock.lat, lon: mock.lon,
        type: mock.type, region: mock.region,
        viirsTrend: mock.metrics.viirs_only_trend_pct_per_year,
        correctedTrend: mock.metrics.corrected_brightness_trend_pct_per_year,
        bortle: mock.metrics.bortle_class_estimate,
        crossingYear: mock.metrics.projected_threshold_crossing_year,
        confidence: mock.metrics.confidence,
        status: mock.status,
        viirsReadings: mock.viirs_readings.map(r => ({ year: r.year, avg_radiance: r.avg_radiance, sample_count: r.sample_pixel_count })),
        groundReadings: mock.ground_readings.map(r => ({ id: 0, date: r.date, limiting_magnitude: r.limiting_magnitude, sqm: null, cloud_cover: r.cloud_cover_pct, moon_illumination: r.moon_illumination_pct, source: "mock" })),
      });
    }
    return null;
  }
}

export async function assessSite(id: string, runLlm: boolean = false) {
  assessing.set(true);
  try {
    const res = await fetch(`/api/sites/${id}/assess${runLlm ? '?llm=true' : ''}`, { method: "POST" });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    selectedSiteAssessment.set({
      assessedAt: new Date().toISOString(),
      posteriorMean: data.posteriorMean,
      posteriorStd: data.posteriorStd,
      posteriorInterval95Lower: data.posteriorInterval95Lower,
      posteriorInterval95Upper: data.posteriorInterval95Upper,
      agreementScore: data.agreementScore,
      dataQualityScore: data.dataQualityScore,
      groundReportCount: data.groundReportCount,
      viirsYearCount: data.viirsYearCount,
      anomalyFlags: data.anomalyFlags ?? [],
      processingTimeMs: data.processingTimeMs,
      narrative: data.narrative ?? null,
      qualityFilteredCount: data.qualityReport?.filteredCount ?? null,
      qualityReport: data.qualityReport ?? null,
      changePoints: data.changePoints ?? null,
    });
  } catch (e) {
    reportError(`Assessment failed for site ${id}`, e, `Assessment for ${id} failed`);
  }
  assessing.set(false);
}

export async function fetchAlerts() {
  try {
    const res = await fetch("/api/alerts");
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    allAlerts.set(data);
  } catch (e) {
    reportError("Could not load alerts", e, "Alert list unavailable");
  }
}

export async function acknowledgeAlert(id: number) {
  try {
    const res = await fetch(`/api/alerts/${id}/acknowledge`, { method: "POST" });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    await fetchAlerts();
  } catch (e) {
    reportError(`Could not acknowledge alert ${id}`, e, "Alert acknowledgment failed");
  }
}

export async function refreshData(force: boolean = false) {
  refreshing.set(true);
  clearError();
  const collectedErrors: string[] = [];
  try {
    const res = await fetch(`/api/sync${force ? "?force=true" : ""}`, { method: "POST" });
    if (!res.ok) throw new Error(`API returned ${res.status}`);
    const data = await res.json();
    const sources = new Set<string>();
    for (const r of data.results ?? []) {
      sources.add(r.viirsSource ?? "unknown");
      for (const e of r.errors ?? []) collectedErrors.push(`${r.name}: ${e}`);
    }
    syncInfo.set({
      synced: data.synced ?? 0,
      total: data.total ?? 0,
      startedAt: data.startedAt,
      sources: [...sources],
      errors: collectedErrors,
    });
  } catch (e) {
    reportError("Full refresh failed", e, "Background refresh failed");
  }
  try {
    await fetch("/api/assess-all", { method: "POST" });
  } catch (e) {
    reportError("Bulk assessment failed", e, "Scheduled assessment failed");
  }
  await fetchSites();
  refreshing.set(false);
}
export function getGlobalStats() {
  const list = get(allSites);
  const total = list.length || 1;
  return {
    total,
    stable: list.filter(s => s.status === "stable").length,
    watch: list.filter(s => s.status === "watch").length,
    critical: list.filter(s => s.status === "critical").length,
    avgTrend: Math.round(list.reduce((a, s) => a + s.correctedTrend, 0) / total * 10) / 10,
    avgBortle: Math.round(list.reduce((a, s) => a + s.bortle, 0) / total * 10) / 10,
    avgCrossing: (() => {
      const c = list.filter(s => s.crossingYear != null).map(s => s.crossingYear!);
      return c.length ? Math.round(c.reduce((a, y) => a + y, 0) / c.length) : null;
    })(),
  };
}
