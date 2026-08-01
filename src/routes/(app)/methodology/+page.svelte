<script lang="ts">
  function observe(node: HTMLElement) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("animate-slide-up");
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }
</script>

<svelte:head><title>Methodology — Duskmeter</title></svelte:head>
<div class="max-w-[760px] mx-auto p-6 pb-16">
  <div class="mb-10">
    <h1 class="text-2xl font-semibold tracking-tight" style="font-family:var(--font-sans)">Methodology</h1>
    <p class="text-sm text-text-dim mt-1.5 animate-fade-in">How Duskmeter computes corrected light pollution estimates</p>
  </div>

  <div class="space-y-6">
    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--accent)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--accent)">01</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">What We Measure</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim">Duskmeter tracks light pollution at dark-sky sites and observatories by reconciling two fundamentally different measurement types: satellite radiance and citizen-science star counts. The divergence between them is the signal of modern LED light pollution — which the satellite alone cannot detect.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--stable)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--stable)">02</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Satellite Data: VIIRS/DNB</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">The VIIRS Day/Night Band on the Suomi NPP satellite measures upwelling radiance at approximately 500m resolution globally. It produces a uniform picture of artificial light escaping upward.</p>
      <p class="text-sm leading-relaxed text-text-dim">However, the sensor is spectrally blind to light below approximately 500nm. Since the global LED transition, this blind spot means satellite-only estimates systematically underestimate the true growth of light pollution.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--watch)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--watch)">03</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Ground Truth: Globe at Night</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim">Citizen scientists report their naked-eye limiting magnitude — the faintest stars visible. This directly measures how the night sky appears to a human observer. The data is sparse and noisy, but it captures what the satellite misses: blue-light pollution visible to the eye.</p>
    </section>

    <section use:observe class="border border-accent/30 bg-accent-glow p-6 opacity-0" style="border-left:2px solid var(--accent)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--accent)">04</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans);color:var(--accent)">The Divergence Is the Signal</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">When the corrected trend (VIIRS + ground truth fused) climbs faster than VIIRS alone, that gap is the signature of blue-light pollution the satellite cannot detect.</p>
      <p class="text-sm leading-relaxed text-text-dim">A site showing +1.5%/yr by satellite but +4%/yr corrected is degrading nearly three times faster than the satellite suggests.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--text-dim)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--text-dim)">05</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Alert Thresholds</h2>
      </div>
      <ul class="space-y-4 text-sm text-text-dim">
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 shrink-0 mt-1" style="background:var(--stable)"></span><span><strong class="text-text-main">Stable:</strong> Corrected trend &le; 1.5%/yr and Bortle &le; 6.</span></li>
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 shrink-0 mt-1" style="background:var(--watch)"></span><span><strong class="text-text-main">Watch:</strong> Trend 1.5&ndash;3%/yr, or any positive trend at a naturally dark site (Bortle &le; 2).</span></li>
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 shrink-0 mt-1" style="background:var(--critical)"></span><span><strong class="text-text-main">Critical:</strong> Trend &gt; 3%/yr, or Bortle &ge; 7 (already severely polluted).</span></li>
      </ul>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--accent-dim)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--accent-dim)">06</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Night Vision Mode</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim">Real astronomy tools use dim red UI to preserve dark-adapted vision. Night Vision mode shifts the entire palette to low-brightness reds — usable at a telescope or under the stars. It is a functional tool, not a cosmetic theme.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--text-faint)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--text-faint)">07</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Data Sources</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim">Currently running on synthetic mock data that reproduces real-world ranges. A production deployment would ingest annual VIIRS composites from NASA LAADS DAAC and Globe at Night data from NOIRLab.</p>
    </section>
  </div>
</div>
