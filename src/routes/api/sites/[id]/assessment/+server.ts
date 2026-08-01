import { json } from "@sveltejs/kit";
import db from "$lib/server/db";

function safeParse(value: string | null | undefined): any {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function GET({ params }) {
  try {
    const assessment = db.prepare(
      "SELECT * FROM ai_assessments WHERE site_id = ?"
    ).get(params.id) as any;

    if (!assessment) {
      return json({ error: "No assessment found. Run POST /api/sites/[id]/assess first." }, { status: 404 });
    }

    return json({
      siteId: assessment.site_id,
      assessedAt: assessment.assessed_at,
      posteriorMean: assessment.posterior_mean,
      posteriorStd: assessment.posterior_std,
      posteriorInterval95Lower: assessment.posterior_interval_95_lower,
      posteriorInterval95Upper: assessment.posterior_interval_95_upper,
      agreementScore: assessment.agreement_score,
      dataQualityScore: assessment.data_quality_score,
      groundReportCount: assessment.ground_report_count,
      viirsYearCount: assessment.viirs_year_count,
      anomalyFlags: assessment.anomaly_flags ? safeParse(assessment.anomaly_flags) : [],
      narrative: assessment.narrative,
      processingTimeMs: assessment.processing_time_ms,
    });
  } catch (e: any) {
    console.error(`[api/sites/${params.id}/assessment] failed: ${e?.message ?? e}`);
    return json({ error: "Internal error" }, { status: 500 });
  }
}
