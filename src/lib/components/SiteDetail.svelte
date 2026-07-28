<script lang="ts">
  import { selectedSiteId, selectedSite } from "$lib/stores/sites";
  import { theme } from "$lib/stores/theme";
  import TrendChart from "./TrendChart.svelte";
  import Badge from "$lib/components/ui/badge.svelte";
  import { fade, scale } from "svelte/transition";
  import { X, AlertTriangle, Crosshair, Zap, Star, Activity, TrendingUp, Shield } from "@lucide/svelte";

  function close() { selectedSiteId.set(null); }

  function confStyle(c: string): string {
    if (c === "high") return "color:var(--stable)";
    if (c === "medium") return "color:var(--watch)";
    return "color:var(--critical)";
  }
</script>

{#if $selectedSite}
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
  <div
    transition:fade={{ duration: 150 }}
    class="fixed inset-0 z-200" style="background:var(--overlay)" onclick={close} role="presentation"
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
        <button onclick={close} class="inline-flex items-center justify-center h-9 w-9 rounded-lg text-text-dim hover:text-text-main hover:bg-elevated border border-transparent hover:border-border-main transition-all duration-200" aria-label="Close"><X size={18} /></button>
      </div>
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Crosshair size={13}/> Bortle</span>
          <span class="block text-2xl font-bold font-mono text-text-main">{$selectedSite.metrics.bortle_class_estimate}</span>
          <span class="block text-xs text-text-faint mt-1">Class</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Zap size={13}/> Radiance</span>
          <span class="block text-2xl font-bold font-mono text-text-main">{$selectedSite.avg_radiance_2024.toFixed(1)}</span>
          <span class="block text-xs text-text-faint mt-1">nW/cm<sup>2</sup>/sr</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Star size={13}/> Limiting</span>
          <span class="block text-2xl font-bold font-mono text-text-main">{$selectedSite.ground_readings.length>0?$selectedSite.ground_readings[$selectedSite.ground_readings.length-1].limiting_magnitude.toFixed(1):"—"}</span>
          <span class="block text-xs text-text-faint mt-1">Naked-eye mag</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Activity size={13}/> VIIRS</span>
          <span class="block text-2xl font-bold font-mono text-text-dim">+{$selectedSite.metrics.viirs_only_trend_pct_per_year}%</span>
          <span class="block text-xs text-text-faint mt-1">/yr (satellite)</span>
        </div>
        <div class="rounded-xl border border-accent/30 bg-accent-glow p-4 text-center relative" style="border-top:2px solid var(--accent)">
          <span class="block text-xs font-medium uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1 text-accent"><TrendingUp size={13}/> Corrected</span>
          <span class="block text-2xl font-bold font-mono text-accent">+{$selectedSite.metrics.corrected_brightness_trend_pct_per_year}%</span>
          <span class="block text-xs text-text-faint mt-1">/yr (fused)</span>
        </div>
        <div class="rounded-xl border border-border-main bg-elevated p-4 text-center">
          <span class="block text-xs font-medium text-text-dim uppercase tracking-wider mb-1.5 flex items-center justify-center gap-1"><Shield size={13}/> Confidence</span>
          <span class="block text-2xl font-bold font-mono" style={confStyle($selectedSite.metrics.confidence)}>{$selectedSite.metrics.confidence}</span>
          <span class="block text-xs text-text-faint mt-1">Data quality</span>
        </div>
      </div>
      {#if $selectedSite.metrics.projected_threshold_crossing_year}
        <div class="flex items-center gap-3 rounded-xl px-4 py-3 mb-5 text-sm font-medium border-l-4" style="background:rgba(251,191,36,0.08);border-color:var(--watch);color:var(--watch)">
          <AlertTriangle size={16} class="shrink-0" />
          <span>Projected to cross next Bortle threshold by <strong class="font-mono">{$selectedSite.metrics.projected_threshold_crossing_year}</strong></span>
        </div>
      {/if}
      <div>
        <div class="flex items-center gap-3 mb-3">
          <span class="text-sm font-medium" style="font-family:var(--font-display)">Brightness Over Time</span>
          <div class="h-px flex-1 glow-line"></div>
        </div>
        <p class="text-xs text-text-dim mb-4">The gap between lines = blue-light pollution the satellite misses.</p>
        <TrendChart site={$selectedSite} theme={$theme}/>
      </div>
    </div>
  </div>
{/if}
