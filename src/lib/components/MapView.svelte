<script lang="ts">
  import { onMount, tick } from "svelte";
  import { allSites, selectedSiteId } from "$lib/stores/sites";
  import "leaflet/dist/leaflet.css";
  import type { SiteSummary } from "$lib/stores/sites";
  let container: HTMLDivElement;
  let map: any = null;
  const c: Record<string,string> = { stable: "#34d399", watch: "#fbbf24", critical: "#f87171" };
  function sz(t: string) {
    if (t === "observatory") return 12;
    if (t === "city") return 14;
    if (t === "dark_sky_park") return 10;
    return 8;
  }
  function markerHtml(s: SiteSummary) {
    const d = sz(s.type);
    const ring = s.status === "critical"
      ? `<div style="position:absolute;inset:-8px;border-radius:50%;border:2px solid ${c.critical};animation:pulse-ring 2s ease-out infinite;pointer-events:none"></div>`
      : "";
    return `<div style="position:relative;width:${d}px;height:${d}px">${ring}<div class="map-marker-dot" style="width:100%;height:100%;background:${c[s.status]||"#888"};border-radius:50%;border:2px solid rgba(255,255,255,0.85);box-shadow:0 2px 8px rgba(0,0,0,0.5)${s.status==="critical"?",0 0 12px rgba(248,113,113,0.6)":""};cursor:pointer"></div></div>`;
  }

  let unsub: (() => void) | null = null;

  onMount(async () => {
    await tick();
    const L = await import("leaflet");

    try {
      map = L.map(container, {
        center: [-20, 30],
        zoom: 1.8,
        zoomControl: true,
        attributionControl: true
      });
    } catch (e) {
      return;
    }

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://openstreetmap.org">OSM</a>',
      subdomains: "abcd",
      maxZoom: 19
    }).addTo(map);

    const currentSites = $allSites;
    currentSites.forEach((s) => {
      const m = L.marker([s.lat, s.lon], {
        icon: L.divIcon({
          html: markerHtml(s),
          className: "",
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        })
      }).addTo(map);
      m.on("click", () => selectedSiteId.set(s.id));
    });

    unsub = allSites.subscribe((list) => {
      if (!map) return;
      map.eachLayer((layer: any) => {
        if (layer._icon || layer._divIcon) map.removeLayer(layer);
      });
      list.forEach((s) => {
        const m = L.marker([s.lat, s.lon], {
          icon: L.divIcon({ html: markerHtml(s), className: "", iconSize: [0, 0], iconAnchor: [0, 0] })
        }).addTo(map);
        m.on("click", () => selectedSiteId.set(s.id));
      });
    });

    return () => { unsub?.(); map?.remove(); };
  });
</script>

<div class="relative z-0 w-full h-full">
  <div class="absolute inset-0 overflow-hidden"><div bind:this={container} class="w-full h-full"></div></div>
  <div class="absolute top-3 left-3 w-7 h-7" style="border-top:2px solid var(--accent);border-left:2px solid var(--accent);opacity:0.6;pointer-events:none"></div>
  <div class="absolute top-3 right-3 w-7 h-7" style="border-top:2px solid var(--accent);border-right:2px solid var(--accent);opacity:0.6;pointer-events:none"></div>
  <div class="absolute bottom-3 left-3 w-7 h-7" style="border-bottom:2px solid var(--accent);border-left:2px solid var(--accent);opacity:0.6;pointer-events:none"></div>
  <div class="absolute bottom-3 right-3 w-7 h-7" style="border-bottom:2px solid var(--accent);border-right:2px solid var(--accent);opacity:0.6;pointer-events:none"></div>
</div>

<style>
  :global(.leaflet-control-attribution) { font-size: 9px !important; background: rgba(10,15,26,0.7) !important; color: #64748b !important; padding: 2px 8px !important; border-radius: 8px !important; }
  :global(.leaflet-control-attribution a) { color: #94a3b8 !important; }
  :global(.leaflet-control-zoom) { border: 1px solid rgba(255,255,255,0.1) !important; background: rgba(10,15,26,0.85) !important; border-radius: 8px !important; overflow: hidden; }
  :global(.leaflet-control-zoom a) { background: transparent !important; color: #cbd5e1 !important; border-bottom: 1px solid rgba(255,255,255,0.05) !important; }
  :global(.leaflet-control-zoom a:hover) { background: rgba(255,255,255,0.08) !important; color: #fff !important; }
  :global(.leaflet-container) { background: #0a0f1a; }
  :global(.leaflet-popup-content-wrapper) { background: rgba(15,23,42,0.95) !important; color: #e2e8f0 !important; border: 1px solid rgba(255,255,255,0.1) !important; border-radius: 12px !important; }
  :global(.leaflet-popup-tip) { background: rgba(15,23,42,0.95) !important; }
  :global(.leaflet-popup-close-button) { color: #64748b !important; }
  @media (prefers-reduced-motion: reduce) { :global(*) { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
</style>
