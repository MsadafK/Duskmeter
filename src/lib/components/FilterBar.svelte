<script lang="ts">
  import { filterType, filterRegion, searchQuery, regions, siteTypes } from "$lib/stores/sites";
  import { Search } from "@lucide/svelte";
  let q = $state("");
</script>

<div class="flex flex-col gap-3 p-4 border-b border-border-main">
  <div class="flex items-center justify-between">
    <span class="text-[10px] font-semibold text-text-faint uppercase tracking-[0.1em]">Filters</span>
    <span class="text-[10px] text-text-faint">{$filterType === 'all' && $filterRegion === 'all' && !$searchQuery ? 'All sites' : 'Filtered'}</span>
  </div>
  <div class="relative">
    <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"><Search size={14} class="text-text-faint" /></div>
    <input type="search" placeholder="Search sites..." value={q} oninput={(e) => { q = e.currentTarget.value; searchQuery.set(q); }} class="input-field" aria-label="Search sites" />
  </div>
  <div class="flex gap-2">
    <select value={$filterType} onchange={(e) => filterType.set(e.currentTarget.value)} class="select-field" aria-label="Filter by type">
      <option value="all">All types</option>
      {#each $siteTypes as t}<option value={t}>{t.replace("_", " ")}</option>{/each}
    </select>
    <select value={$filterRegion} onchange={(e) => filterRegion.set(e.currentTarget.value)} class="select-field" aria-label="Filter by region">
      <option value="all">All regions</option>
      {#each $regions as r}<option value={r}>{r}</option>{/each}
    </select>
  </div>
</div>
