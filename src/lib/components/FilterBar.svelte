<script lang="ts">
  import { filterType, filterRegion, searchQuery } from "$lib/stores/sites";
  import { getRegions, getSiteTypes } from "$lib/data/mock";
  import { Search } from "@lucide/svelte";
  let regions = $derived(getRegions());
  let types = $derived(getSiteTypes());
  let q = $state("");
</script>

<div class="flex flex-col gap-3 p-4 border-b border-border-main">
  <span class="text-[10px] font-semibold text-text-faint uppercase tracking-widest">Filters</span>
  <div class="relative">
    <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-opacity duration-200" class:opacity-0={!q}><Search size={14} class="text-text-faint" /></div>
    <input type="search" placeholder="Search sites..." value={q} oninput={(e) => { q = e.currentTarget.value; searchQuery.set(q); }} class="input-field" aria-label="Search sites" />
  </div>
  <div class="flex gap-2">
    <select value={$filterType} onchange={(e) => filterType.set(e.currentTarget.value)} class="select-field" aria-label="Filter by type">
      <option value="all">All types</option>
      {#each types as t}<option value={t}>{t.replace("_", " ")}</option>{/each}
    </select>
    <select value={$filterRegion} onchange={(e) => filterRegion.set(e.currentTarget.value)} class="select-field" aria-label="Filter by region">
      <option value="all">All regions</option>
      {#each regions as r}<option value={r}>{r}</option>{/each}
    </select>
  </div>
</div>
