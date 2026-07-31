import { json } from "@sveltejs/kit";
import db from "$lib/server/db";

export function GET({ params }) {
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
    anomalyFlags: assessment.anomaly_flags ? JSON.parse(assessment.anomaly_flags) : [],
    narrative: assessment.narrative,
    processingTimeMs: assessment.processing_time_ms,
  });
}
