import { writable, derived } from "svelte/store";
import { sites, type SiteWithData } from "$lib/data/mock";

export const selectedSiteId = writable<string | null>(null);
export const selectedSite = derived(selectedSiteId, ($id) => $id ? sites.find(s => s.id === $id) ?? null : null);

export const filterType = writable<string>("all");
export const filterRegion = writable<string>("all");
export const searchQuery = writable<string>("");

export const filteredSites = derived(
  [filterType, filterRegion, searchQuery],
  ([$t, $r, $q]) => sites.filter(s =>
    ($t === "all" || s.type === $t) &&
    ($r === "all" || s.region === $r) &&
    (!$q || s.name.toLowerCase().includes($q.toLowerCase()))
  )
);