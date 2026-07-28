<script lang="ts">
  import MapView from "$lib/components/MapView.svelte";
  import FilterBar from "$lib/components/FilterBar.svelte";
  import SiteList from "$lib/components/SiteList.svelte";
  import SiteDetail from "$lib/components/SiteDetail.svelte";
  import { MousePointer2 } from "@lucide/svelte";
</script>
<div class="flex h-[calc(100vh-56px)] overflow-hidden">
  <aside class="w-[340px] min-w-[300px] flex flex-col border-r border-border-main bg-surface">
    <FilterBar /><SiteList />
    <div class="py-3 px-4 text-center border-t border-border-main"><span class="text-xs text-text-faint flex items-center justify-center gap-1.5"><MousePointer2 size={12}/> Click a site or marker for details</span></div>
  </aside>
  <div class="flex-1 relative"><MapView /></div>
</div>
<SiteDetail />