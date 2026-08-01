<script lang="ts">
  import { selectedSiteId, selectedSite, selectedSiteData, selectedSiteAssessment, selectedSiteAlerts, fetchSiteDetail, assessSite, assessing } from "$lib/stores/sites";
  import { theme } from "$lib/stores/theme";
  import TrendChart from "./TrendChart.svelte";
  import Badge from "$lib/components/ui/badge.svelte";
  import { fade, scale } from "svelte/transition";
  import { X, AlertTriangle, Crosshair, Zap, Star, Activity, TrendingUp, Shield, BrainCircuit, Bell, Download } from "@lucide/svelte";

  function close() { selectedSiteId.set(null); }

  function exportSite(format: "csv" | "json") {
    const id = $selectedSiteId;
    if (!id) return;
    window.open(`/api/sites/${id}/export?format=${format}`, "_blank");
  }

  function confStyle(c: string): string {
    if (c === "high") return "color:var(--stable)";
    if (c === "medium") return "color:var(--watch)";
    return "color:var(--critical)";
  }

  $effect(() => {
    const id = $selectedSiteId;
    if (id) fetchSiteDetail(id);
  });

  let latestRadiance = $derived($selectedSiteData?.viirsReadings?.at(-1)?.avg_radiance ?? null);
  let latestLimitingMag = $derived($selectedSiteData?.groundReadings?.at(-1)?.limiting_magnitude ?? null);

  let assessed = $state(false);
  $effect(() => {
    if ($selectedSiteData && !assessed) {
      assessed = true;
      assessSite($selectedSiteData.id);
    }
  });

  let scoreColor = $derived((v: number) => v > 0.6 ? "var(--stable)" : v > 0.3 ? "var(--watch)" : "var(--critical)");
  let trendColor = $derived((v: number) => v > 5 ? "var(--critical)" : v > 2 ? "var(--watch)" : "var(--stable)");
  let flagLabel = $derived((f: string) => ({
    satellite_ground_disagreement: "Satellite and ground data disagree significantly",
    diverging_trends: "Satellite and ground-truth trends are moving in opposite directions",
    extreme_trend: "Extreme rate of brightness change detected",
    no_ground_data: "No ground-truth observations available for this site",
    no_viirs_data: "No satellite radiance data available for this site",
    insufficient_data: "Insufficient data to produce a reliable assessment",
  }[f] ?? f));

  let changePoints = $derived($selectedSiteAssessment?.changePoints?.changePoints ?? []);
  let segments = $derived($selectedSiteAssessment?.changePoints?.segments ?? []);
  let hasShift = $derived($selectedSiteAssessment?.changePoints?.hasSignificantShift ?? false);
  let qualityReport = $derived($selectedSiteAssessment?.qualityReport ?? null);
  let pct = $derived((v: number) => (Math.exp(v) - 1) * 100);
</script>

{#if $selectedSite}
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
  <div
    transition:fade={{ duration: 150 }}
    class="fixed inset-0 z-200 cursor-pointer" style="background:var(--overlay)" onclick={close} role="presentation"
  ></div>
  <div class="fixed inset-0 z-201 flex items-center justify-center p-4 pointer-events-none">
    <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
    <div
      transition:scale={{ duration: 200, start: 0.95 }}
      class="pointer-events-auto w-full max-w-[680px] max-h-[90vh] overflow-y-auto rounded-2xl border border-border-main bg-surface shadow-2xl p-6 panel" onclick={(e)=>e.stopPropagation()} role="document" style="border-top:2px solid var(--accent);box-shadow:var(--panel-shadow)">
      <div class="flex items-start justify-between mb-6">
        <div>
          <div class="flex items-center gap-2.5 mb-1">
            <h2 class="text-xl font-semibold" style="font-family:var(--font-display)">{$selectedSite.name}</h2>
            <Badge variant={$selectedSite.status}>{$selectedSite.status}</Badge>
          </div>
          <span class="text-sm text-text-dim">{$selectedSite.region} &middot; {$selectedSite.type.replace("_"," ")}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="flex items-center rounded-lg border border-border-main bg-elevated p-0.5" role="group" aria-label="Export site data">
            <button onclick={() => exportSite("csv")} class="flex items-center gap-1 h-7 px-2 text-[11px] text-text-dim hover:text-text-main transition-colors" title="Export CSV"><Download size={12} /> CSV</button>
            <button onclick={() => exportSite("json")} class="flex items-center gap-1 h-7 px-2 text-[11px] text-text-dim hover:text-text-main transition-colors" title="Export JSON"><Download size={12} /> JSON</button>
          </div>
          <button onclick={close} class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-text-dim hover:text-text-main hover:bg-elevated border border-transparent hover:border-border-main transition-all duration-200" aria-label="Close"><X size={18} /></button>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Crosshair size={13}/> Bortle</span>
          <span class="block text-2xl font-bold font-mono text-text-main">{$selectedSite?.bortle ?? '—'}</span>
          <span class="block text-xs text-text-faint mt-1">Class</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Zap size={13}/> Radiance</span>
          <span class="block text-2xl font-bold font-mono text-text-main">{latestRadiance?.toFixed(1) ?? '—'}</span>
          <span class="block text-xs text-text-faint mt-1">nW/cm<sup>2</sup>/sr</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Star size={13}/> Limiting</span>
          <span class="block text-2xl font-bold font-mono text-text-main">{latestLimitingMag?.toFixed(1) ?? '—'}</span>
          <span class="block text-xs text-text-faint mt-1">Limiting magnitude</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Activity size={13}/> VIIRS</span>
          <span class="block text-2xl font-bold font-mono text-text-dim">+{$selectedSite.viirsTrend}%</span>
          <span class="block text-xs text-text-faint mt-1">per year (satellite)</span>
        </div>
        <div class="rounded-xl border border-accent/30 bg-accent-glow p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1 text-accent"><TrendingUp size={13}/> Corrected</span>
          <span class="block text-2xl font-bold font-mono text-accent">+{$selectedSite.correctedTrend}%</span>
          <span class="block text-xs text-text-faint mt-1">per year (corrected)</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Shield size={13}/> Confidence</span>
          <span class="block text-2xl font-bold font-mono" style={confStyle($selectedSite.confidence)}>{$selectedSite.confidence}</span>
          <span class="block text-xs text-text-faint mt-1">Data quality</span>
        </div>
      </div>
      {#if $selectedSite.crossingYear}
        <div class="flex items-center gap-3 rounded-xl px-4 py-3 mb-5 text-sm font-medium border-l-4" style="background:rgba(251,191,36,0.08);border-color:var(--watch);color:var(--watch)">
          <AlertTriangle size={16} class="shrink-0" />
          <span>At the current rate, this site is projected to cross into the next Bortle class by <strong class="font-mono">{$selectedSite.crossingYear}</strong>.</span>
        </div>
      {/if}
      {#if $selectedSiteAlerts.length > 0}
        <div class="mb-5 space-y-2">
          {#each $selectedSiteAlerts as alert (alert.id)}
            <div class="flex items-start gap-3 rounded-xl px-4 py-3 text-sm border-l-4" style="background:{alert.severity === 'critical' ? 'rgba(239,68,68,0.08)' : alert.severity === 'warning' ? 'rgba(251,191,36,0.08)' : 'rgba(99,102,241,0.08)'};border-color:{alert.severity === 'critical' ? 'var(--critical)' : alert.severity === 'warning' ? 'var(--watch)' : 'var(--accent)'};color:{alert.severity === 'critical' ? 'var(--critical)' : alert.severity === 'warning' ? 'var(--watch)' : 'var(--text-main)'}">
              <Bell size={14} class="shrink-0 mt-0.5" />
              <span>{alert.message}</span>
            </div>
          {/each}
        </div>
      {/if}
      <div>
        <div class="flex items-center gap-3 mb-3">
          <span class="text-sm font-medium" style="font-family:var(--font-display)">Brightness Trend Over Time</span>
          <div class="h-px flex-1 glow-line"></div>
        </div>
        <p class="text-xs text-text-dim mb-4">The vertical gap between the two trend lines represents the blue-light pollution that the satellite sensor does not register.</p>
        {#if $selectedSiteData}
          <TrendChart site={$selectedSiteData} theme={$theme} changePoints={changePoints}/>
        {/if}
      </div>
      {#if $assessing}
        <div class="flex items-center gap-2 mt-4 mb-1 text-xs text-text-faint">
          <BrainCircuit size={14} class="animate-pulse" /> Running Bayesian assessment…
        </div>
      {:else if $selectedSiteAssessment}
        <div class="border-t border-border-main mt-5 pt-5">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2 text-sm font-medium" style="font-family:var(--font-display)"><BrainCircuit size={15} /> Bayesian Assessment</div>
            <button onclick={() => assessSite($selectedSiteData!.id)} class="text-[11px] text-text-dim hover:text-text-main transition-colors">Refresh</button>
          </div>
          <div class="grid grid-cols-3 gap-3 mb-3">
            <div class="rounded-lg border border-border-main bg-elevated p-3 text-center">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1">Estimated Trend</span>
              <span class="block text-lg font-bold font-mono" style="color:{trendColor($selectedSiteAssessment.posteriorMean)}">{$selectedSiteAssessment.posteriorMean > 0 ? '+' : ''}{$selectedSiteAssessment.posteriorMean}%</span>
              <span class="block text-[10px] text-text-faint">&plusmn;{$selectedSiteAssessment.posteriorStd}%/yr</span>
            </div>
            <div class="rounded-lg border border-border-main bg-elevated p-3 text-center">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1">95% Credible Interval</span>
              <span class="block text-lg font-bold font-mono text-text-main">[{$selectedSiteAssessment.posteriorInterval95Lower}, {$selectedSiteAssessment.posteriorInterval95Upper}]</span>
              <span class="block text-[10px] text-text-faint">%/yr</span>
            </div>
            <div class="rounded-lg border border-border-main bg-elevated p-3 text-center">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1">Agreement</span>
              <span class="block text-lg font-bold font-mono" style="color:{scoreColor($selectedSiteAssessment.agreementScore)}">{$selectedSiteAssessment.agreementScore}</span>
              <span class="block text-[10px] text-text-faint">Satellite vs. ground</span>
            </div>
            <div class="rounded-lg border border-border-main bg-elevated p-3 text-center">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1">Data Quality</span>
              <span class="block text-lg font-bold font-mono" style="color:{scoreColor($selectedSiteAssessment.dataQualityScore)}">{$selectedSiteAssessment.dataQualityScore}</span>
              <span class="block text-[10px] text-text-faint">0 to 1 scale</span>
            </div>
            <div class="rounded-lg border border-border-main bg-elevated p-3 text-center">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1">Ground Reports</span>
              <span class="block text-lg font-bold font-mono text-text-main">{$selectedSiteAssessment.groundReportCount}</span>
              <span class="block text-[10px] text-text-faint">reports</span>
            </div>
            <div class="rounded-lg border border-border-main bg-elevated p-3 text-center">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1">VIIRS Years</span>
              <span class="block text-lg font-bold font-mono text-text-main">{$selectedSiteAssessment.viirsYearCount}</span>
              <span class="block text-[10px] text-text-faint">years</span>
            </div>
          </div>
          {#if $selectedSiteAssessment.anomalyFlags.length > 0}
            <div class="flex flex-wrap gap-2 mt-2">
              {#each $selectedSiteAssessment.anomalyFlags as flag}
                <span class="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium" style="background:rgba(251,191,36,0.1);color:var(--watch);border:1px solid rgba(251,191,36,0.2)"><AlertTriangle size={11} />{flagLabel(flag)}</span>
              {/each}
            </div>
          {/if}
          {#if qualityReport && qualityReport.totalCount > 0}
            <div class="mt-3 rounded-lg border border-border-main bg-elevated p-3">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1.5">Data Quality Filtering</span>
              <div class="flex items-center gap-4 text-xs">
                <span>{qualityReport.filteredCount}/{qualityReport.totalCount} reports passed</span>
                <span class="font-mono" style="color:{qualityReport.avgQualityScore > 0.6 ? 'var(--stable)' : qualityReport.avgQualityScore > 0.3 ? 'var(--watch)' : 'var(--critical)'}">avg {qualityReport.avgQualityScore}</span>
                {#if qualityReport.rejectionReason}
                  <span class="text-text-dim italic">{qualityReport.rejectionReason}</span>
                {/if}
              </div>
            </div>
          {/if}
          {#if hasShift && segments.length > 1}
            <div class="mt-3 rounded-lg border border-border-main bg-elevated p-3">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-1.5">Trend Shift Detected</span>
              <div class="space-y-1.5 text-xs">
                {#each segments as seg}
                  <div class="flex items-center gap-3">
                    <span class="text-text-dim">{seg.startYear}&ndash;{seg.endYear}</span>
                    <span class="font-mono" style="color:{pct(seg.slope) > 5 ? 'var(--critical)' : pct(seg.slope) > 2 ? 'var(--watch)' : 'var(--stable)'}">{pct(seg.slope) > 0 ? '+' : ''}{pct(seg.slope).toFixed(1)}%/yr</span>
                    <span class="text-text-faint">&plusmn;{pct(seg.slopeStd).toFixed(1)}</span>
                  </div>
                {/each}
              </div>
            </div>
          {/if}
          {#if $selectedSiteAssessment.narrative}
            <div class="mt-4 rounded-xl border border-border-main bg-elevated p-4">
              <span class="block text-[10px] font-medium text-text-faint uppercase tracking-wider mb-2">LLM Assessment</span>
              <p class="text-sm text-text-main leading-relaxed">{$selectedSiteAssessment.narrative}</p>
            </div>
          {:else}
            <div class="mt-4 flex items-center justify-between rounded-xl border border-border-main bg-elevated p-3">
              <span class="text-xs text-text-dim">No narrative assessment available. Append <code class="font-mono text-text-faint">?llm=true</code> to generate one.</span>
              <button onclick={() => assessSite($selectedSiteData!.id, true)} class="text-[11px] px-3 py-1 rounded-md bg-accent-glow text-accent hover:bg-accent/20 transition-colors">Generate</button>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>
{/if}
