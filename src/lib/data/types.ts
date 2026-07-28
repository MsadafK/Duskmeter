export type SiteType = "observatory" | "dark_sky_park" | "city" | "user_submitted";
export type AlertStatus = "stable" | "watch" | "critical";
export type Confidence = "high" | "medium" | "low";
export type ThemeMode = "light" | "dark" | "night-vision";

export interface Site {
  id: string; name: string; lat: number; lon: number;
  type: SiteType; region: string;
}

export interface ViirsReading {
  site_id: string; year: number;
  avg_radiance: number; sample_pixel_count: number;
}

export interface GroundTruthReading {
  site_id: string; date: string;
  limiting_magnitude: number; cloud_cover_pct: number; moon_illumination_pct: number;
}

export interface DerivedMetrics {
  site_id: string;
  corrected_brightness_trend_pct_per_year: number;
  viirs_only_trend_pct_per_year: number;
  bortle_class_estimate: number;
  projected_threshold_crossing_year: number | null;
  confidence: Confidence;
}

export interface SiteWithData extends Site {
  viirs_readings: ViirsReading[];
  ground_readings: GroundTruthReading[];
  metrics: DerivedMetrics;
  avg_radiance_2024: number;
  status: AlertStatus;
}