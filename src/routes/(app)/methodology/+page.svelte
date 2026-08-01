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

<svelte:head><title>Methodology: Duskmeter</title></svelte:head>
<div class="max-w-[760px] mx-auto p-6 pb-16">
  <div class="mb-10">
    <h1 class="text-2xl font-semibold tracking-tight" style="font-family:var(--font-sans)">Methodology</h1>
    <p class="text-sm text-text-dim mt-1.5 animate-fade-in">How Duskmeter computes corrected light pollution estimates and why the approach matters.</p>
  </div>

  <div class="space-y-6">
    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--accent)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--accent)">01</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">What We Measure</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">Duskmeter tracks light pollution at dark-sky sites, observatories, and urban areas by reconciling two fundamentally different types of measurement: satellite radiance data and citizen-science star counts. Each data source captures a different aspect of the night sky, and neither one alone tells the full story.</p>
      <p class="text-sm leading-relaxed text-text-dim">The satellite sees the light that escapes upward from the ground, but it is blind to the blue wavelengths that modern LEDs emit in large quantities. Citizen scientists see the sky as it actually appears to the human eye, but their observations are sparse and variable. The divergence between these two measurements is itself the signal of modern LED light pollution, which the satellite alone cannot detect.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--stable)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--stable)">02</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Satellite Data: VIIRS/DNB</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">The Visible Infrared Imaging Radiometer Suite (VIIRS) Day/Night Band is a sensor aboard the Suomi NPP and NOAA-20 satellites. It measures upwelling radiance at approximately 500-meter resolution across the entire globe, producing a uniform picture of artificial light escaping upward into the atmosphere.</p>
      <p class="text-sm leading-relaxed text-text-dim mb-3">The sensor is most sensitive to wavelengths between approximately 500 and 900 nanometers. This range was well-suited to the high-pressure sodium streetlamps that dominated outdoor lighting for decades, since those lamps emit almost all of their light at 589nm, right in the middle of the detection window.</p>
      <p class="text-sm leading-relaxed text-text-dim">However, the sensor is spectrally blind to light below approximately 500nm. Since the global transition to white LED streetlights began in the early 2010s, a large share of outdoor lighting now emits strongly in the blue part of the spectrum, around 450nm. This blue light scatters through the atmosphere far more efficiently than amber sodium light, making the sky brighter, but the satellite simply does not see it. As a result, satellite-only estimates systematically underestimate the true growth of light pollution in the LED era.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--watch)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--watch)">03</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Ground Truth: Globe at Night</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">Globe at Night is an international citizen-science campaign run by NOIRLab. Participants report their naked-eye limiting magnitude, which is the faintest star they can see in a specific constellation on a given night. This measurement directly captures how the night sky appears to a human observer, including the effects of all wavelengths of light pollution, even the blue light that the satellite misses.</p>
      <p class="text-sm leading-relaxed text-text-dim mb-3">The data is inherently sparse and noisy. Observations depend on weather, moon phase, observer experience, and local conditions. A single report from a single location on a single night carries significant uncertainty. However, when thousands of reports are aggregated over time and across many observers, the statistical signal becomes clear.</p>
      <p class="text-sm leading-relaxed text-text-dim">Between 2011 and 2022, Globe at Night collected more than 51,000 observations from citizen scientists around the world. Kyba and colleagues analyzed this dataset and published their findings in <i>Science</i> in 2023, reporting a 9.6% annual increase in sky brightness over that period.</p>
    </section>

    <section use:observe class="border border-accent/30 bg-accent-glow p-6 opacity-0" style="border-left:2px solid var(--accent)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--accent)">04</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans);color:var(--accent)">The Divergence Is the Signal</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">Duskmeter does not simply average the satellite and ground-truth data together. Instead, it treats the divergence between them as a meaningful signal. When the corrected trend (computed by fusing VIIRS and ground truth) climbs faster than the VIIRS-only trend, that gap represents the blue-light pollution that the satellite cannot detect.</p>
      <p class="text-sm leading-relaxed text-text-dim mb-3">For example, a site showing +1.5% per year by satellite but +4% per year in the corrected estimate is degrading nearly three times faster than the satellite suggests. The difference is the signature of LED light pollution.</p>
      <p class="text-sm leading-relaxed text-text-dim">The fusion engine weights ground-truth observations more heavily as they accumulate for a given site, since they directly measure what matters: how bright the sky actually appears. The satellite data provides continuous temporal coverage and a stable baseline, while the ground truth corrects for the spectral blind spot.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--text-dim)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--text-dim)">05</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Alert Thresholds</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-4">Every site in Duskmeter is assigned a status based on its corrected brightness trend and its current Bortle class. The Bortle scale is a nine-level measure of the night sky's brightness, from Bortle 1 (pristine dark sky) to Bortle 9 (inner-city sky where only the brightest stars are visible).</p>
      <ul class="space-y-4 text-sm text-text-dim">
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 shrink-0 mt-1" style="background:var(--stable)"></span><span><strong class="text-text-main">Stable:</strong> The corrected trend is at or below 1.5% per year and the site is at Bortle 6 or darker. The site is not currently at risk of crossing into a brighter Bortle class within the next decade.</span></li>
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 shrink-0 mt-1" style="background:var(--watch)"></span><span><strong class="text-text-main">Watch:</strong> The corrected trend is between 1.5% and 3% per year, or the site shows any positive trend at a naturally dark location (Bortle 2 or darker). The site warrants monitoring because it may approach a brightness threshold within the next 10 to 20 years.</span></li>
        <li class="flex items-start gap-3"><span class="inline-block w-2.5 h-2.5 shrink-0 mt-1" style="background:var(--critical)"></span><span><strong class="text-text-main">Critical:</strong> The corrected trend exceeds 3% per year, or the site is already at Bortle 7 or brighter (severely polluted). The site is either degrading rapidly or has already crossed into a brightness class where astronomical observation is significantly impaired.</span></li>
      </ul>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--accent-dim)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--accent-dim)">06</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Night Vision Mode</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">Professional astronomy software and observatory control systems use dim red interfaces to preserve the observer's dark-adapted vision. The human eye takes 20 to 30 minutes to fully adapt to darkness, and even a brief exposure to white or blue light can reset that adaptation.</p>
      <p class="text-sm leading-relaxed text-text-dim">Night Vision mode in Duskmeter shifts the entire interface palette to low-brightness reds and dark backgrounds. It is designed to be usable at a telescope eyepiece or under a dark sky without compromising your night vision. This is a functional tool for observers in the field, not a cosmetic dark theme.</p>
    </section>

    <section use:observe class="border border-border-main bg-surface p-6 opacity-0" style="border-left:2px solid var(--text-faint)">
      <div class="flex items-center gap-3 mb-2">
        <span class="font-mono text-sm font-bold" style="color:var(--text-faint)">07</span>
        <h2 class="text-base font-medium" style="font-family:var(--font-sans)">Data Sources</h2>
      </div>
      <p class="text-sm leading-relaxed text-text-dim mb-3">Duskmeter currently runs on synthetic mock data that reproduces the statistical ranges and trends observed in real-world measurements. This allows the tool to be developed and tested without depending on live data pipelines.</p>
      <p class="text-sm leading-relaxed text-text-dim mb-3">A production deployment would ingest two primary data sources:</p>
      <ul class="space-y-2 text-sm text-text-dim list-disc list-inside">
        <li><strong class="text-text-main">VIIRS annual composites</strong> from the Earth Observation Group (EOG) at the Colorado School of Mines, distributed through NASA's LAADS DAAC. These provide cloud-free, stray-light-corrected radiance measurements at approximately 500-meter resolution.</li>
        <li><strong class="text-text-main">Globe at Night observations</strong> from NOIRLab's Community Science and Data Lab. These provide naked-eye limiting magnitude reports from citizen scientists worldwide, along with metadata about observing conditions.</li>
      </ul>
      <p class="text-sm leading-relaxed text-text-dim mt-3">Both datasets are publicly available and are updated annually. The VIIRS composites are released each spring for the previous calendar year, and Globe at Night accepts observations on a rolling basis.</p>
    </section>
  </div>
</div>
