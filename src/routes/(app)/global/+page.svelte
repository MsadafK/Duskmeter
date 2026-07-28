<script lang="ts">
  import { sites, getGlobalStats } from "$lib/data/mock";
  import { selectedSiteId } from "$lib/stores/sites";
  import { Shield, AlertTriangle, TrendingUp, Crosshair, Calendar, Activity } from "@lucide/svelte";
  let stats = $derived(getGlobalStats());
</script>

<svelte:head><title>Global Summary — Duskmeter</title></svelte:head>
<div class="p-6">
  <div class="mb-8"><h1 class="text-2xl font-semibold" style="font-family:var(--font-display)">Global Summary</h1><p class="text-sm text-text-dim mt-1.5">All {stats.total} tracked sites across {sites.length} regions</p></div>

  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10 stagger-enter">
    <div class="rounded-2xl border border-border-main bg-surface p-5 text-center corner-accent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg will-change-transform" style="border-top:2px solid var(--stable)"><Shield size={18} class="mx-auto mb-2" style="color:var(--stable)"/><span class="block text-2xl font-bold font-mono">{stats.stable}</span><span class="block text-xs text-text-dim uppercase tracking-wider mt-1">Stable</span></div>
    <div class="rounded-2xl border border-border-main bg-surface p-5 text-center corner-accent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg will-change-transform" style="border-top:2px solid var(--watch)"><AlertTriangle size={18} class="mx-auto mb-2" style="color:var(--watch)"/><span class="block text-2xl font-bold font-mono" style="color:var(--watch)">{stats.watch}</span><span class="block text-xs text-text-dim uppercase tracking-wider mt-1">Watch</span></div>
    <div class="rounded-2xl border border-border-main bg-surface p-5 text-center corner-accent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg will-change-transform" style="border-top:2px solid var(--critical)"><Activity size={18} class="mx-auto mb-2" style="color:var(--critical)"/><span class="block text-2xl font-bold font-mono" style="color:var(--critical)">{stats.critical}</span><span class="block text-xs text-text-dim uppercase tracking-wider mt-1">Critical</span></div>
    <div class="rounded-2xl border border-border-main bg-surface p-5 text-center corner-accent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg will-change-transform" style="border-top:2px solid var(--accent)"><TrendingUp size={18} class="mx-auto mb-2 text-accent"/><span class="block text-2xl font-bold font-mono text-accent">{stats.avgTrend}%</span><span class="block text-xs text-text-dim uppercase tracking-wider mt-1">Avg Trend/yr</span></div>
    <div class="rounded-2xl border border-border-main bg-surface p-5 text-center corner-accent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg will-change-transform"><Crosshair size={18} class="mx-auto mb-2 text-text-dim"/><span class="block text-2xl font-bold font-mono">{stats.avgBortle}</span><span class="block text-xs text-text-dim uppercase tracking-wider mt-1">Avg Bortle</span></div>
    <div class="rounded-2xl border border-border-main bg-surface p-5 text-center corner-accent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg will-change-transform"><Calendar size={18} class="mx-auto mb-2 text-text-dim"/><span class="block text-2xl font-bold font-mono">{stats.avgCrossing ?? "—"}</span><span class="block text-xs text-text-dim uppercase tracking-wider mt-1">Avg Crossing</span></div>
  </div>

  <div class="rounded-2xl border border-border-main bg-surface overflow-hidden panel animate-slide-up-lg">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead><tr style="background:linear-gradient(180deg, var(--bg-elevated) 0%, var(--bg-surface) 100%)"><th class="text-left py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">Site</th><th class="text-left py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">Region</th><th class="text-left py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">Status</th><th class="text-left py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">Bortle</th><th class="text-right py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">VIIRS</th><th class="text-right py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">Corrected</th><th class="text-right py-3.5 px-5 text-xs font-medium text-text-dim uppercase tracking-wider">Crossing</th></tr></thead>
        <tbody>{#each sites as site (site.id)}
          <tr class="border-b border-border-main/50 cursor-pointer transition-all duration-150 hover:bg-elevated active:scale-[0.995]" tabindex="0" onclick={() => selectedSiteId.set(site.id)} onkeydown={(e) => e.key === "Enter" && selectedSiteId.set(site.id)} style="background:{site.status === 'stable' ? 'var(--bg-surface)' : site.status === 'watch' ? 'rgba(251,191,36,0.02)' : 'rgba(248,113,113,0.02)'}">
            <td class="py-3 px-5 font-medium">{site.name}</td>
            <td class="py-3 px-5 text-text-dim text-xs">{site.region}</td>
            <td class="py-3 px-5"><span class="inline-flex items-center font-mono font-medium rounded-full text-xs leading-none px-2.5 py-1 border transition-all duration-150 {site.status === 'stable' ? 'bg-stable/15 text-stable border-stable/20' : site.status === 'watch' ? 'bg-watch/15 text-watch border-watch/20' : 'bg-critical/15 text-critical border-critical/20'}">{site.status}</span></td>
            <td class="py-3 px-5 font-mono">B{site.metrics.bortle_class_estimate}</td>
            <td class="py-3 px-5 font-mono text-right text-text-dim">+{site.metrics.viirs_only_trend_pct_per_year}%</td>
            <td class="py-3 px-5 font-mono text-right text-accent font-semibold">+{site.metrics.corrected_brightness_trend_pct_per_year}%</td>
            <td class="py-3 px-5 font-mono text-right">{site.metrics.projected_threshold_crossing_year ?? "—"}</td>
          </tr>
        {/each}</tbody>
      </table>
    </div>
  </div>
</div>
