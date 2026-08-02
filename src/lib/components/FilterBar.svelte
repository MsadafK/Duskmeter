<script lang="ts">
  import {
    filterType,
    filterRegion,
    searchQuery,
    regions,
    siteTypes,
  } from "$lib/stores/sites";
  import { Search } from "@lucide/svelte";
  let q = $state("");

  function clearFilters() {
    $filterType = "all";
    $filterRegion = "all";
    q = "";
    $searchQuery = "";
  }
</script>

<div class="flex flex-col gap-3 p-4 border-b border-border-main">
  <div class="flex items-center justify-between">
    <span
      class="text-[10px] font-semibold text-text-faint uppercase tracking-[0.1em]"
      >Filters</span
    >
    {#if $filterType === "all" && $filterRegion === "all" && !$searchQuery}
      <span class="text-[10px] text-text-faint">All sites</span>
    {:else}
      <button
        class="font-semibold text-[10px] tracking-wide px-2 py-2 transition-colors duration-200 border border-page-line text-page-ink-dim hover:border-page-ink-faint hover:text-page-ink active:brightness-95 no-underline"
        onclick={clearFilters}>Clear filters</button
      >
    {/if}
  </div>
  <div class="relative">
    <div class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
      <Search size={14} class="text-text-faint" />
    </div>
    <input
      type="search"
      placeholder="Search sites..."
      value={q}
      oninput={(e) => {
        q = e.currentTarget.value;
        searchQuery.set(q);
      }}
      class="input-field"
      aria-label="Search sites"
    />
  </div>
  <div class="flex gap-2">
    <select
      value={$filterType}
      onchange={(e) => filterType.set(e.currentTarget.value)}
      class="select-field"
      aria-label="Filter by type"
    >
      <option value="all">All types</option>
      {#each $siteTypes as t}<option value={t}>{t.replace("_", " ")}</option
        >{/each}
    </select>
    <select
      value={$filterRegion}
      onchange={(e) => filterRegion.set(e.currentTarget.value)}
      class="select-field"
      aria-label="Filter by region"
    >
      <option value="all">All regions</option>
      {#each $regions as r}<option value={r}>{r}</option>{/each}
    </select>
  </div>
</div>
