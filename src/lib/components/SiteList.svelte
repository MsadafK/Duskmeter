<script lang="ts">
  import { selectedSiteId, filteredSites } from "$lib/stores/sites";
  import { Telescope, TreePine, Building2, MapPin, TrendingUp, SearchX } from "@lucide/svelte";
  import { slide } from "svelte/transition";
  import { flip } from "svelte/animate";

  function statusColor(s: string): string {
    if (s === "stable") return "var(--stable)";
    if (s === "watch") return "var(--watch)";
    return "var(--critical)";
  }
</script>

<div class="flex-1 overflow-y-auto px-3 py-3 space-y-1">
  {#each $filteredSites as site (site.id)}
    <button
      animate:flip={{ duration: 300 }}
      transition:slide={{ duration: 200 }}
      onclick={() => selectedSiteId.set(site.id)}
      class="w-full flex items-center gap-3 pl-3 pr-4 py-3 rounded-xl text-left transition-all duration-150 border cursor-pointer relative overflow-hidden {$selectedSiteId === site.id ? 'bg-elevated border-border-main' : 'bg-transparent border-transparent hover:bg-elevated hover:border-border-main'} focus-visible:outline-2 focus-visible:outline-accent"
      role="option" aria-selected={$selectedSiteId === site.id}
      style="{$selectedSiteId === site.id ? `box-shadow:inset 3px 0 0 0 ${statusColor(site.status)}` : ''}"
    >
      <div class="absolute left-0 top-2 bottom-2 w-0.5 rounded-full transition-opacity duration-200 opacity-0 group-hover:opacity-50" style="background:{statusColor(site.status)};opacity:{$selectedSiteId === site.id ? 0.5 : 0}"></div>
      <div class="flex flex-col items-center gap-1.5 shrink-0">
        <span class="status-dot status-dot-{site.status}"></span>
          {#if site.type === "observatory"}<Telescope size={11} class="text-text-faint" />
          {:else if site.type === "dark_sky_park"}<TreePine size={11} class="text-text-faint" />
          {:else if site.type === "city"}<Building2 size={11} class="text-text-faint" />
          {:else}<MapPin size={11} class="text-text-faint" />
          {/if}
      </div>
      <div class="flex-1 min-w-0">
        <div class="font-medium text-sm truncate" style="color:{$selectedSiteId === site.id ? 'var(--accent)' : 'var(--text)'}">{site.name}</div>
        <div class="text-xs text-text-dim truncate">{site.region}</div>
      </div>
      <div class="flex flex-col items-end gap-1 shrink-0">
        <span class="inline-flex items-center font-mono font-medium rounded-md text-xs leading-none px-1.5 py-0.5" style="background:{statusColor(site.status)}15;color:{statusColor(site.status)};border:1px solid {statusColor(site.status)}20">B{site.metrics.bortle_class_estimate}</span>
        <span class="flex items-center gap-0.5 font-mono text-xs" style="color:{site.metrics.corrected_brightness_trend_pct_per_year > 0 ? 'var(--critical)' : 'var(--text-dim)'}"><TrendingUp size={10} />+{site.metrics.corrected_brightness_trend_pct_per_year}%</span>
      </div>
    </button>
  {:else}
    <div class="py-12 text-center flex flex-col items-center gap-2">
      <SearchX size={20} class="text-text-faint" />
      <span class="text-sm text-text-faint">No sites match your filters.</span>
    </div>
  {/each}
</div>
