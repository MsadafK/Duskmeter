<script lang="ts">
  import MapView from "$lib/components/MapView.svelte";
  import FilterBar from "$lib/components/FilterBar.svelte";
  import SiteList from "$lib/components/SiteList.svelte";
  import SiteDetail from "$lib/components/SiteDetail.svelte";
  import { MousePointer2, Download } from "@lucide/svelte";
</script>
<div class="flex h-[calc(100vh-60px)] overflow-hidden">
  <aside class="w-[340px] min-w-[300px] flex flex-col border-r border-border-main bg-surface">
    <FilterBar /><SiteList />
    <div class="py-3 px-4 border-t border-border-main flex items-center justify-between gap-2">
      <span class="text-xs text-text-faint flex items-center gap-1.5"><MousePointer2 size={12}/> Select a site in the list or click a marker on the map to view detailed data</span>
      <a href="/api/export?format=csv" class="flex items-center gap-1 text-[11px] text-text-dim hover:text-accent transition-colors no-underline hover:no-underline" title="Export all sites"><Download size={12} /> Export</a>
    </div>
  </aside>
  <div class="flex-1 relative"><MapView /></div>
</div>
<SiteDetail />
