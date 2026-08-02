<script lang="ts">
  import { allSites, selectedSiteId, getGlobalStats } from "$lib/stores/sites";
  import { Shield, AlertTriangle, TrendingUp, Crosshair, Calendar, Activity } from "@lucide/svelte";
  let stats = $derived(getGlobalStats());
</script>

<svelte:head><title>Global Overview — Duskmeter</title></svelte:head>
<div class="p-6">
  <div class="mb-8">
    <h1 class="text-2xl font-semibold" style="font-family:var(--font-sans)">Global Overview</h1>
    <p class="text-sm text-text-dim mt-1.5">All {stats.total} currently tracked sites worldwide</p>
  </div>

  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10 stagger-enter">
    <div class="border border-border-main bg-surface p-5 text-center hover:bg-elevated transition-colors duration-150" style="border-top:2px solid var(--stable)">
      <Shield size={18} class="mx-auto mb-2" style="color:var(--stable)"/>
      <span class="block text-2xl font-bold font-mono">{stats.stable}</span>
      <span class="block text-[11px] text-text-faint uppercase tracking-[0.06em] mt-1">Stable</span>
    </div>
    <div class="border border-border-main bg-surface p-5 text-center hover:bg-elevated transition-colors duration-150" style="border-top:2px solid var(--watch)">
      <AlertTriangle size={18} class="mx-auto mb-2" style="color:var(--watch)"/>
      <span class="block text-2xl font-bold font-mono" style="color:var(--watch)">{stats.watch}</span>
      <span class="block text-[11px] text-text-faint uppercase tracking-[0.06em] mt-1">Watch</span>
    </div>
    <div class="border border-border-main bg-surface p-5 text-center hover:bg-elevated transition-colors duration-150" style="border-top:2px solid var(--critical)">
      <Activity size={18} class="mx-auto mb-2" style="color:var(--critical)"/>
      <span class="block text-2xl font-bold font-mono" style="color:var(--critical)">{stats.critical}</span>
      <span class="block text-[11px] text-text-faint uppercase tracking-[0.06em] mt-1">Critical</span>
    </div>
    <div class="border border-border-main bg-surface p-5 text-center hover:bg-elevated transition-colors duration-150" style="border-top:2px solid var(--accent)">
      <TrendingUp size={18} class="mx-auto mb-2 text-accent"/>
      <span class="block text-2xl font-bold font-mono text-accent">{stats.avgTrend}%</span>
      <span class="block text-[11px] text-text-faint uppercase tracking-[0.06em] mt-1">Average Trend</span>
    </div>
    <div class="border border-border-main bg-surface p-5 text-center hover:bg-elevated transition-colors duration-150">
      <Crosshair size={18} class="mx-auto mb-2 text-text-dim"/>
      <span class="block text-2xl font-bold font-mono">{stats.avgBortle}</span>
      <span class="block text-[11px] text-text-faint uppercase tracking-[0.06em] mt-1">Average Bortle</span>
    </div>
    <div class="border border-border-main bg-surface p-5 text-center hover:bg-elevated transition-colors duration-150">
      <Calendar size={18} class="mx-auto mb-2 text-text-dim"/>
      <span class="block text-2xl font-bold font-mono">{stats.avgCrossing ?? "—"}</span>
      <span class="block text-[11px] text-text-faint uppercase tracking-[0.06em] mt-1">Avg. Crossing Year</span>
    </div>
  </div>

  <div class="border border-border-main bg-surface overflow-hidden animate-slide-up-lg">
    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-border-main">
            <th class="text-left py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">Site</th>
            <th class="text-left py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">Region</th>
            <th class="text-left py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">Status</th>
            <th class="text-left py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">Bortle</th>
            <th class="text-right py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">VIIRS</th>
            <th class="text-right py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">Corrected</th>
            <th class="text-right py-3 px-5 text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em]">Crossing</th>
          </tr>
        </thead>
        <tbody>
          {#each $allSites as site (site.id)}
            <tr class="border-b border-border-main/50 cursor-pointer transition-colors duration-100 hover:bg-elevated" tabindex="0" onclick={() => selectedSiteId.set(site.id)} onkeydown={(e) => e.key === "Enter" && selectedSiteId.set(site.id)} style="background:{site.status === 'stable' ? '' : site.status === 'watch' ? 'rgba(251,191,36,0.02)' : 'rgba(248,113,113,0.02)'}">
              <td class="py-3 px-5 font-medium">{site.name}</td>
              <td class="py-3 px-5 text-text-dim text-[12px]">{site.region}</td>
              <td class="py-3 px-5">
                <span class="inline-flex items-center font-mono text-[11px] font-medium px-2 py-0.5 border {site.status === 'stable' ? 'bg-stable/15 text-stable border-stable/20' : site.status === 'watch' ? 'bg-watch/15 text-watch border-watch/20' : 'bg-critical/15 text-critical border-critical/20'}">{site.status}</span>
              </td>
              <td class="py-3 px-5 font-mono text-[12px]">B{site.bortle}</td>
              <td class="py-3 px-5 font-mono text-[12px] text-right text-text-dim">+{site.viirsTrend}%</td>
              <td class="py-3 px-5 font-mono text-[12px] text-right text-accent font-medium">+{site.correctedTrend}%</td>
              <td class="py-3 px-5 font-mono text-[12px] text-right">{site.crossingYear ?? "—"}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>
