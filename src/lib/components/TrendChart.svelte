<script lang="ts">
  import { onMount } from "svelte";
  import type { SiteDetail, ChangePoint } from "$lib/stores/sites";
  let { site, theme = "dark", changePoints = [] }: { site: SiteDetail; theme?: string; changePoints?: ChangePoint[] } = $props();
  let canvas: HTMLCanvasElement;

  function draw() {
    if (!canvas || !site) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const dpr = window.devicePixelRatio || 1, rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr; canvas.height = rect.height * dpr; ctx.scale(dpr, dpr);
    const w = rect.width, h = rect.height, pad = { top: 24, right: 16, bottom: 36, left: 52 }, pw = w - pad.left - pad.right, ph = h - pad.top - pad.bottom;
    const nv = theme === "night-vision", dk = theme === "dark";
    const cols = {
      grid: nv ? "#1a0808" : dk ? "#1e2d3d" : "#e2e8f0",
      text: nv ? "#884444" : dk ? "#475569" : "#94a3b8",
      viirs: nv ? "#884444" : dk ? "#64748b" : "#94a3b8",
      corrected: nv ? "#dd5555" : "#22d3ee",
      fill: nv ? "rgba(200,60,60,0.08)" : "rgba(34,211,238,0.08)",
      fillGrad: nv ? "rgba(200,60,60,0.15)" : "rgba(34,211,238,0.15)"
    };
    ctx.clearRect(0, 0, w, h);
    const data = site.viirsReadings, years = data.map(d => d.year), viirsVals = data.map(d => d.avg_radiance), base = viirsVals[0];
    const corrVals = data.map((_, i) => Math.round(base * (1 + site.correctedTrend * i / 100) * 100) / 100);
    const all = [...viirsVals, ...corrVals], min = Math.min(...all) * 0.8, max = Math.max(...all) * 1.2;
    const logMin = Math.log10(min), logMax = Math.log10(max);
    function yp(v: number) { return pad.top + ph - ((Math.log10(v) - logMin) / (logMax - logMin)) * ph; }
    function xp(i: number) { return pad.left + (i / (data.length - 1)) * pw; }
    // Grid lines
    ctx.strokeStyle = cols.grid; ctx.lineWidth = 0.5;
    [0.1, 0.5, 1, 5, 10, 50, 100].forEach(v => {
      if (v < min || v > max) return;
      const y = yp(v); ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
    });
    // Vertical grid
    years.forEach((_, i) => {
      if (i % 2 !== 0 && i !== data.length - 1) return;
      const x = xp(i); ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, pad.top + ph); ctx.stroke();
    });
    // X labels
    ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.font = "10px JetBrains Mono, monospace";
    years.forEach((y, i) => {
      if (i % 2 !== 0 && i !== data.length - 1) return;
      ctx.fillStyle = cols.text; ctx.fillText(y.toString(), xp(i), h - pad.bottom + 8);
    });
    // Y axis label
    ctx.save(); ctx.translate(14, pad.top + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = cols.text; ctx.font = "9px JetBrains Mono, monospace";
    ctx.fillText("nW/cm\u00b2/sr (log)", 0, 0); ctx.restore();
    // Y tick labels
    ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.font = "10px JetBrains Mono, monospace";
    [0.1, 1, 10, 100].forEach(v => {
      if (v < min || v > max) return;
      ctx.fillStyle = cols.text; ctx.fillText(v.toString(), pad.left - 8, yp(v));
    });
    // Gradient fill under corrected line
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ph);
    grad.addColorStop(0, cols.fillGrad);
    grad.addColorStop(1, cols.fill);
    ctx.beginPath();
    corrVals.forEach((v, i) => { const x = xp(i), y = yp(v); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.lineTo(xp(data.length - 1), yp(min)); ctx.lineTo(pad.left, yp(min)); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    // Corrected line with glow
    ctx.shadowColor = cols.corrected; ctx.shadowBlur = 6;
    ctx.beginPath();
    corrVals.forEach((v, i) => { const x = xp(i), y = yp(v); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.strokeStyle = cols.corrected; ctx.lineWidth = 2.5; ctx.stroke(); ctx.shadowBlur = 0;
    // VIIRS line (dashed)
    ctx.beginPath();
    viirsVals.forEach((v, i) => { const x = xp(i), y = yp(v); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.strokeStyle = cols.viirs; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    // Change-point markers
    if (changePoints.length > 0) {
      changePoints.forEach((cp, ci) => {
        const idx = years.indexOf(cp.year);
        if (idx === -1) return;
        const x = xp(idx);
        ctx.strokeStyle = "rgba(251,191,36,0.6)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, pad.top + ph); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(251,191,36,0.8)";
        ctx.textAlign = "center"; ctx.textBaseline = "bottom";
        ctx.font = "9px JetBrains Mono, monospace";
        ctx.fillText("CP" + (ci + 1), x, pad.top - 1);
      });
    }
    // Corrected data points (diamonds)
    corrVals.forEach((v, i) => {
      const x = xp(i), y = yp(v);
      ctx.fillStyle = cols.corrected;
      ctx.beginPath(); ctx.moveTo(x, y - 4.5); ctx.lineTo(x + 3.5, y); ctx.lineTo(x, y + 4.5); ctx.lineTo(x - 3.5, y); ctx.closePath(); ctx.fill();
    });
    // VIIRS data points (circles)
    viirsVals.forEach((v, i) => {
      const x = xp(i), y = yp(v);
      ctx.fillStyle = cols.viirs;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    });
    // Legend box
    const lx = pad.left + 4, ly = pad.top + 2;
    ctx.fillStyle = nv ? "rgba(12,0,0,0.75)" : dk ? "rgba(17,24,39,0.75)" : "rgba(255,255,255,0.75)";
    ctx.beginPath(); ctx.roundRect(lx - 2, ly - 2, 220, 38, 6); ctx.fill();
    ctx.strokeStyle = cols.grid; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.roundRect(lx - 2, ly - 2, 220, 38, 6); ctx.stroke();
    const items = [
      { label: "Corrected (fused)", c: cols.corrected, d: false },
      { label: "VIIRS-only (satellite)", c: cols.viirs, d: true }
    ];
    items.forEach((item, i) => {
      const ix = lx + 4, iy = ly + 8 + i * 16;
      ctx.strokeStyle = item.c; ctx.lineWidth = 2;
      if (item.d) ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + 18, iy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = cols.text; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.font = "9px JetBrains Mono, monospace"; ctx.fillText(item.label, ix + 24, iy);
    });
  }
  onMount(() => {
    draw();
    const ro = new ResizeObserver(() => draw());
    ro.observe(canvas);
    return () => ro.disconnect();
  });
</script>

<div class="w-full h-[280px] relative animate-fade-in"><canvas bind:this={canvas} class="w-full h-full block"></canvas></div>
