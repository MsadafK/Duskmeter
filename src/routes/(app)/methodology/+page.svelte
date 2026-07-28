<script lang="ts">
  function observe(node: HTMLElement) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("animate-slide-up");
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }
</script>

<svelte:head><title>Methodology — Duskmeter</title></svelte:head>
<div class="max-w-[720px] mx-auto p-6 pb-16">
  <div class="mb-10"><h1 class="text-2xl font-semibold tracking-tight" style="font-family:var(--font-display)">Methodology</h1><p class="text-sm text-text-dim mt-1.5 animate-fade-in">How this tool works and why it exists</p></div>

  <div class="space-y-8">
    <section use:observe class="rounded-2xl border border-border-main bg-surface p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--accent)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--accent);opacity:0.06">01</span>
      <h2 class="text-base font-medium mb-3" style="font-family:var(--font-display)">What We Measure</h2>
      <p class="text-sm leading-relaxed text-text-dim leading-7">Duskmeter tracks light pollution at the world's most important dark-sky sites by reconciling two fundamentally different kinds of measurement: satellite radiance and citizen science star counts.</p>
    </section>

    <section use:observe class="rounded-2xl border border-border-main bg-surface p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--stable)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--stable);opacity:0.06">02</span>
      <h2 class="text-base font-medium mb-3" style="font-family:var(--font-display)">Satellite Data: VIIRS/DNB</h2>
      <p class="text-sm leading-relaxed text-text-dim mb-4 leading-7">The VIIRS Day/Night Band on the Suomi NPP satellite measures upwelling radiance at ~500m resolution globally. It produces a uniform picture of artificial light escaping upward.</p>
      <p class="text-sm leading-relaxed text-text-dim leading-7"><strong class="text-text-main">But it is spectrally blind to blue light</strong> below ~500nm. Since the global LED transition, this blind spot means satellite data alone systematically underestimates the true growth of light pollution.</p>
    </section>

    <section use:observe class="rounded-2xl border border-border-main bg-surface p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--watch)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--watch);opacity:0.06">03</span>
      <h2 class="text-base font-medium mb-3" style="font-family:var(--font-display)">Ground Truth: Globe at Night</h2>
      <p class="text-sm leading-relaxed text-text-dim leading-7">Citizen scientists report their naked-eye limiting magnitude — the faintest stars visible. This directly measures how the night sky appears to a human observer. The data is sparse and noisy, but it catches what the satellite misses.</p>
    </section>

    <section use:observe class="rounded-2xl border border-accent/30 bg-accent-glow p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--accent)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--accent);opacity:0.08">04</span>
      <h2 class="text-base font-medium mb-3 text-accent" style="font-family:var(--font-display)">The Divergence Is the Signal</h2>
      <p class="text-sm leading-relaxed text-text-dim mb-4 leading-7">When the corrected trend (VIIRS + ground truth fused) climbs faster than VIIRS alone, that gap is the signature of blue-light pollution.</p>
      <p class="text-sm leading-relaxed text-text-dim leading-7">A site at +1.5%/yr by satellite but +4%/yr corrected is getting worse nearly three times faster than the satellite suggests.</p>
    </section>

    <section use:observe class="rounded-2xl border border-border-main bg-surface p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--text-dim)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--text-dim);opacity:0.06">05</span>
      <h2 class="text-base font-medium mb-3" style="font-family:var(--font-display)">Alert Thresholds</h2>
      <ul class="space-y-4 text-sm text-text-dim">
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 rounded-full shrink-0 mt-1.5" style="background:var(--stable)"></span><span><strong class="text-text-main">Stable:</strong> Corrected trend ≤ 1.5%/yr and Bortle ≤ 6.</span></li>
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 rounded-full shrink-0 mt-1.5" style="background:var(--watch)"></span><span><strong class="text-text-main">Watch:</strong> Trend 1.5–3%/yr, or any positive trend at a naturally dark site (Bortle ≤ 2).</span></li>
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 rounded-full shrink-0 mt-1.5" style="background:var(--critical)"></span><span><strong class="text-text-main">Critical:</strong> Trend > 3%/yr, or Bortle ≥ 7 (already severely polluted).</span></li>
      </ul>
    </section>

    <section use:observe class="rounded-2xl border border-border-main bg-surface p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--accent-dim)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--accent-dim);opacity:0.06">06</span>
      <h2 class="text-base font-medium mb-3" style="font-family:var(--font-display)">Night Vision Mode</h2>
      <p class="text-sm leading-relaxed text-text-dim leading-7">Real astronomy tools use dim red UI to preserve dark-adapted vision. The NV mode shifts the entire palette to low-brightness reds — usable at a telescope or under the stars without ruining your night vision. It is not a cosmetic dark mode; it is a functional tool.</p>
    </section>

    <section use:observe class="rounded-2xl border border-border-main bg-surface p-6 relative overflow-hidden opacity-0" style="border-left:3px solid var(--text-faint)">
      <span class="absolute top-4 right-6 text-4xl font-bold font-mono" style="color:var(--text-faint);opacity:0.06">07</span>
      <h2 class="text-base font-medium mb-3" style="font-family:var(--font-display)">Data Sources</h2>
      <p class="text-sm leading-relaxed text-text-dim leading-7">Currently running on synthetic mock data that reproduces real-world ranges. A production version would ingest annual VIIRS composites from NASA LAADS DAAC and Globe at Night data from NOIRLab.</p>
    </section>
  </div>
</div>
