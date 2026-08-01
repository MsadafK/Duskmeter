import type { BayesianResult } from "./data-sources/bayesian";

export interface LlmConfig {
  provider: "ollama" | "openai" | "anthropic";
  model: string;
  apiKey?: string;
  baseUrl?: string;
}

function getConfig(): LlmConfig {
  const provider = (process.env.LLM_PROVIDER || "ollama") as LlmConfig["provider"];
  return {
    provider,
    model: process.env.LLM_MODEL || (provider === "ollama" ? "llama3" : provider === "openai" ? "gpt-4o-mini" : "claude-3-haiku-20240307"),
    apiKey: process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY,
    baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  };
}

function buildPrompt(site: { name: string; type: string; region: string; lat: number; lon: number }, stats: BayesianResult, correctedTrend: number, bortle: number, crossingYear: number | null, viirsReadings: Array<{ year: number; avg_radiance: number }>, groundReadings: Array<{ date: string; limiting_magnitude: number | null; sqm: number | null; cloud_cover: number | null; moon_illumination: number | null }>): string {
  const latestViirs = viirsReadings.length > 0 ? viirsReadings[viirsReadings.length - 1] : null;
  const groundCount = groundReadings.length;
  const viirsYears = viirsReadings.length;
  const direction = stats.posteriorMean > 0 ? "increasing" : "decreasing";
  const flags = stats.anomalyFlags.map(f => f.replace(/_/g, " ")).join(", ");

  return `You are an astronomical data analyst. Assess light pollution at this site.

Site: ${site.name} (${site.lat}, ${site.lon})
Type: ${site.type}
Region: ${site.region}

Satellite Data (VIIRS DNB, ${viirsYears} years):
${latestViirs ? `- Latest radiance (${latestViirs.year}): ${latestViirs.avg_radiance.toFixed(4)} nW/cm²/sr` : ""}
- Corrected annual trend: ${correctedTrend.toFixed(1)}%/yr
- Bortle class: ${bortle}

Ground Truth Reports: ${groundCount} observations

Bayesian Statistical Assessment:
- Posterior mean trend: ${stats.posteriorMean.toFixed(1)}%/yr (${direction})
- 95% credible interval: [${stats.posteriorInterval95Lower.toFixed(1)}, ${stats.posteriorInterval95Upper.toFixed(1)}]%/yr
- Satellite-ground agreement: ${(stats.agreementScore * 100).toFixed(0)}%
- Data quality score: ${(stats.dataQualityScore * 100).toFixed(0)}%
${crossingYear ? `- Projected Bortle crossing: ${crossingYear}` : ""}
${flags ? `- Anomaly flags: ${flags}` : ""}

Provide a concise assessment (2-4 sentences) covering:
1. The trajectory — is light pollution getting worse, stable, or improving?
2. How confident you are in the data (consider report count, satellite-ground agreement)
3. Whether the site steward should be concerned

Respond with only the assessment text, no prefix or label.`;
}

async function callOllama(prompt: string, model: string, baseUrl: string): Promise<string> {
  const res = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, prompt, stream: false, options: { temperature: 0.3, num_predict: 300 } }),
  });
  if (!res.ok) throw new Error(`Ollama returned ${res.status}`);
  const data = await res.json();
  return (data.response || "").trim();
}

async function callOpenAi(prompt: string, model: string, apiKey: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are a precise scientific analyst. Respond concisely." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 300,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI returned ${res.status}`);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || "").trim();
}

async function callAnthropic(prompt: string, model: string, apiKey: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model,
      max_tokens: 300,
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic returned ${res.status}`);
  const data = await res.json();
  return (data.content?.[0]?.text || "").trim();
}

export async function generateNarrative(
  site: { name: string; type: string; region: string; lat: number; lon: number },
  stats: BayesianResult,
  correctedTrend: number,
  bortle: number,
  crossingYear: number | null,
  viirsReadings: Array<{ year: number; avg_radiance: number }>,
  groundReadings: Array<{ date: string; limiting_magnitude: number | null; sqm: number | null; cloud_cover: number | null; moon_illumination: number | null }>,
): Promise<string | null> {
  const config = getConfig();
  const prompt = buildPrompt(site, stats, correctedTrend, bortle, crossingYear, viirsReadings, groundReadings);

  try {
    if (config.provider === "ollama") {
      return await callOllama(prompt, config.model, config.baseUrl!);
    }
    if (config.provider === "openai") {
      if (!config.apiKey) return null;
      return await callOpenAi(prompt, config.model, config.apiKey);
    }
    if (config.provider === "anthropic") {
      if (!config.apiKey) return null;
      return await callAnthropic(prompt, config.model, config.apiKey);
    }
    return null;
  } catch (e: any) {
    console.error(`[llm] ${config.provider} call failed:`, e?.message ?? e);
    return null;
  }
}
