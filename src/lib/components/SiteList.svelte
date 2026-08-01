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

  function statusBg(s: string): string {
    if (s === "stable") return "rgba(52,211,153,0.08)";
    if (s === "watch") return "rgba(251,191,36,0.08)";
    return "rgba(248,113,113,0.08)";
  }
</script>

<div class="flex-1 overflow-y-auto px-4 py-2">
  <div class="w-full text-sm">
    <div class="px-4 py-2.5 border-b border-border-main flex items-center text-[10.5px] font-medium text-text-faint uppercase tracking-[0.08em] sticky top-0 bg-surface z-10">
      <span class="w-[30px] shrink-0"></span>
      <span class="flex-1 min-w-0">Site</span>
      <span class="w-[60px] shrink-0 text-center">Bortle</span>
      <span class="w-[70px] shrink-0 text-right">VIIRS</span>
      <span class="w-[80px] shrink-0 text-right">Corrected</span>
      <span class="w-[16px] shrink-0 ml-1"></span>
    </div>

    {#each $filteredSites as site (site.id)}
      <button
        animate:flip={{ duration: 250 }}
        transition:slide={{ duration: 150 }}
        onclick={() => selectedSiteId.set(site.id)}
        class="w-full flex items-center gap-0 px-4 py-2.5 text-left transition-colors duration-100 cursor-pointer relative {$selectedSiteId === site.id ? 'bg-elevated' : 'hover:bg-elevated/50'} focus-visible:outline-2 focus-visible:outline-accent"
        role="option" aria-selected={$selectedSiteId === site.id}
        style="background:{site.status === 'critical' && $selectedSiteId !== site.id ? statusBg(site.status) : ($selectedSiteId === site.id ? '' : '')}"
      >
        <div class="w-[30px] shrink-0 flex flex-col items-center gap-1">
          <span class="status-dot status-dot-{site.status}"></span>
          {#if site.type === "observatory"}<Telescope size={10} class="text-text-faint" />
          {:else if site.type === "dark_sky_park"}<TreePine size={10} class="text-text-faint" />
          {:else if site.type === "city"}<Building2 size={10} class="text-text-faint" />
          {:else}<MapPin size={10} class="text-text-faint" />
          {/if}
        </div>
        <div class="flex-1 min-w-0 pr-2">
          <div class="text-[13px] font-medium truncate" style="color:{$selectedSiteId === site.id ? 'var(--accent)' : 'var(--text)'}">{site.name}</div>
          <div class="text-[11px] text-text-faint truncate">{site.region}</div>
        </div>
        <span class="w-[60px] shrink-0 text-center font-mono text-[12px] font-medium" style="color:{site.bortle >= 7 ? 'var(--critical)' : site.bortle >= 4 ? 'var(--watch)' : 'var(--text-dim)'}">B{site.bortle}</span>
        <span class="w-[70px] shrink-0 text-right font-mono text-[12px] text-text-dim">+{site.viirsTrend}%</span>
        <span class="w-[80px] shrink-0 text-right font-mono text-[12px] font-medium" style="color:{site.correctedTrend > 3 ? 'var(--critical)' : site.correctedTrend > 1.5 ? 'var(--watch)' : 'var(--text-dim)'}">+{site.correctedTrend}%</span>
        <span class="w-[16px] shrink-0 ml-1 flex justify-center">
          {#if site.correctedTrend > site.viirsTrend * 1.5}
            <TrendingUp size={11} style="color:{statusColor(site.status)}" />
          {/if}
        </span>
      </button>
    {:else}
      <div class="py-16 text-center flex flex-col items-center gap-2">
        <SearchX size={20} class="text-text-faint" />
        <span class="text-[13px] text-text-faint">No sites match your filters.</span>
      </div>
    {/each}
  </div>
</div>
