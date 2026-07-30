<svelte:head>
  <title>Duskmeter — Ground truth for the night sky</title>
  <meta name="description" content="Satellites are blind to the light making our skies brighter fastest. Duskmeter fuses satellite radiance with ground-truth sky brightness reports into a corrected estimate for observatories, dark-sky parks, and researchers." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
</svelte:head>

<script lang="ts">
  import { onMount } from "svelte";
  import Globe from "$lib/components/Globe.svelte";
  import ScrollReveal from "$lib/components/ScrollReveal.svelte";
  import SectionHeading from "$lib/components/SectionHeading.svelte";
  import StatBlock from "$lib/components/StatBlock.svelte";
  import Logo from "$lib/components/ui/logo.svelte";
  import Button from "$lib/components/ui/button.svelte";
  import StepCard from "$lib/components/ui/step-card.svelte";
  import AudienceCard from "$lib/components/ui/audience-card.svelte";
  import Badge from "$lib/components/ui/badge.svelte";

  function revealSvg(node: Element) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("revealed");
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }

  let ctaMsg = $state("");
  let scrollPct = $state(0);

  function handleSubmit(e: Event) {
    e.preventDefault();
    ctaMsg = "Thanks! We'll be in touch soon.";
  }

  function handleScroll() {
    const body = document.body;
    scrollPct = window.scrollY / Math.max(1, body.scrollHeight - window.innerHeight);
  }

  onMount(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  });
</script>

<style>
  /* Chart SVG animations — can't be expressed in Tailwind */
  .chart-svg .chart-glow { opacity: 0; transition: opacity 1.5s ease 1s; }
  :global(.chart-svg.revealed .chart-glow) { opacity: 0.6; }
  .line-sodium {
    fill: none; stroke: var(--page-sodium); stroke-width: 2.5;
    stroke-linecap: round; stroke-linejoin: round;
    stroke-dasharray: 1; stroke-dashoffset: 1;
    transition: stroke-dashoffset 1.8s cubic-bezier(.22,.9,.3,1) .15s;
  }
  .line-led {
    fill: none; stroke: var(--page-led); stroke-width: 3;
    stroke-linecap: round; stroke-linejoin: round;
    stroke-dasharray: 1; stroke-dashoffset: 1;
    transition: stroke-dashoffset 2.1s cubic-bezier(.22,.9,.3,1) .5s;
  }
  :global(.chart-svg.revealed .line-sodium),
  :global(.chart-svg.revealed .line-led) { stroke-dashoffset: 0; }
  .gap-fill { fill: var(--page-led); opacity: 0; transition: opacity 1.4s ease 1.4s; }
  :global(.chart-svg.revealed .gap-fill) { opacity: 0.08; }
  .gap-label { opacity: 0; transition: opacity .8s ease 1.9s; }
  :global(.chart-svg.revealed .gap-label) { opacity: 1; }

  /* Pipeline SVG styles */
  .pl-node { fill: var(--page-panel-2); stroke: var(--page-line); }
  .pl-node.in-a { stroke: var(--page-sodium); }
  .pl-node.in-b { stroke: var(--page-led); }
  .pl-node.core { stroke: var(--page-ink-faint); fill: var(--page-panel); }
  .pl-label { font-family: var(--font-mono); font-size: 12.5px; fill: var(--page-ink); text-transform: uppercase; letter-spacing: 0.04em; }
  .pl-sub { font-family: var(--font-sans); font-size: 11px; fill: var(--page-ink-faint); }
  .pl-line { fill: none; stroke-width: 1.6; }
  .pl-line.a { stroke: var(--page-sodium); }
  .pl-line.b { stroke: var(--page-led); }
  .pl-line.out { stroke: var(--page-ink-faint); }

  @media (prefers-reduced-motion:reduce){
    .line-sodium,.line-led,.gap-fill,.gap-label{transition:none !important; stroke-dashoffset:0 !important; opacity:1 !important;}
  }
</style>

<div class="text-[var(--page-ink)] font-sans antialiased min-h-screen relative z-1">
<div class="fixed top-0 left-0 right-0 h-[2px] z-200 pointer-events-none" style="background:linear-gradient(90deg, var(--page-led), var(--page-sodium));transform-origin:0 50%;transition:transform .1s linear;transform:scaleX({scrollPct})"></div>

<!-- HEADER -->
<header class="fixed top-0 left-0 right-0 z-100" style="backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);background:rgba(10,14,23,0.72);border-bottom:1px solid var(--page-line)">
  <nav class="max-w-[1180px] mx-auto px-8 py-[18px] flex items-center justify-between">
    <Logo />
    <div class="flex gap-[34px] text-[14px] text-[var(--page-ink-dim)] max-[860px]:hidden">
      <a href="#blindspot" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">The Blind Spot</a>
      <a href="#gap" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">The Gap</a>
      <a href="#how" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">How It Works</a>
      <a href="#who" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">Who It's For</a>
      <a href="#alerts" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">Alerts</a>
    </div>
    <Button variant="cta" href="/dashboard">Explore Dashboard →</Button>
  </nav>
</header>

<main>

  <!-- HERO -->
  <section class="pt-[144px] pb-[100px] relative" style="border-top:none">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <div class="grid grid-cols-[1fr_1.1fr] gap-[60px] items-center max-[1000px]:grid-cols-1 max-[1000px]:gap-10">
        <div class="min-w-0">
          <ScrollReveal>
            <div class="font-mono text-[12.5px] tracking-[0.14em] uppercase text-[var(--page-led)] flex items-center gap-[10px] mb-[18px]">
              <span class="w-4 h-px bg-[var(--page-led)] inline-block shrink-0"></span>
              GROUND-TRUTH LIGHT POLLUTION MAPPING
            </div>
            <h1 class="font-display font-semibold text-[clamp(36px,5.4vw,64px)] leading-[1.08] tracking-[-0.01em] mb-[26px]">
              The satellite says your sky is dark. <em class="italic text-[var(--page-led)] not-italic" style="position:relative">It's wrong.<span class="absolute bottom-[2px] left-[-4px] right-[-4px] h-[3px] bg-[var(--page-led)] opacity-30 rounded-[2px]"></span></em>
            </h1>
            <p class="text-[18px] text-[var(--page-ink-dim)] max-w-[640px] mb-[38px]">
              Public light pollution maps rely on a sensor calibrated for old orange sodium lamps — not for modern LEDs. Duskmeter corrects that blind spot by combining satellite data with on-the-ground observations to calculate <b class="text-[var(--page-ink)] font-medium">the actual brightness</b> of your night sky.
            </p>
            <div class="flex gap-4 flex-wrap mb-5">
              <Button variant="primary" href="/dashboard">Explore Dashboard →</Button>
              <Button variant="ghost" href="#blindspot">Read the science</Button>
            </div>
          </ScrollReveal>
        </div>

        <div class="min-w-0 relative flex items-center justify-center w-full aspect-square max-[1000px]:max-w-[420px] max-[1000px]:max-h-[420px] max-[1000px]:mx-auto" style="position:relative">
          <div class="absolute w-full h-full max-w-[520px] rounded-full pointer-events-none z-[-1]" style="background:radial-gradient(circle, rgba(79,180,232,0.15) 0%, rgba(253,200,30,0.04) 40%, transparent 70%);padding-bottom:100%"></div>
          <Globe />
        </div>
      </div>

      <ScrollReveal>
        <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[14px] px-9 py-5 mt-[60px]">
          <div class="flex justify-between items-start flex-wrap gap-5 mb-2">
            <div class="font-mono text-[12.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.1em]">Sky brightness index · 2011 baseline = 100</div>
            <div class="flex gap-6 font-mono text-[12.5px]">
              <div class="flex items-center gap-2 text-[var(--page-ink-dim)]"><span class="w-[14px] h-[2px] rounded-[2px] bg-[var(--page-sodium)]"></span>Satellite-reported</div>
              <div class="flex items-center gap-2 text-[var(--page-ink-dim)]"><span class="w-[14px] h-[2px] rounded-[2px] bg-[var(--page-led)]"></span>Ground-truth (Kyba et al., 2023)</div>
            </div>
          </div>

          <svg class="chart-svg w-full h-auto block" use:revealSvg viewBox="0 0 900 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chart showing sky brightness rising 9.6 percent per year according to ground observations, versus about 2 percent per year according to satellite data, from 2011 to 2022.">
            <defs>
              <filter id="glow-led">
                <feGaussianBlur stdDeviation="4" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
              <filter id="glow-sodium">
                <feGaussianBlur stdDeviation="2" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            <line class="gridline" x1="60" y1="360" x2="860" y2="360" stroke="var(--page-line)" stroke-width="1"></line>
            <line class="gridline" x1="60" y1="270" x2="860" y2="270" stroke="var(--page-line)" stroke-width="1"></line>
            <line class="gridline" x1="60" y1="180" x2="860" y2="180" stroke="var(--page-line)" stroke-width="1"></line>
            <line class="gridline" x1="60" y1="90" x2="860" y2="90" stroke="var(--page-line)" stroke-width="1"></line>

            <path class="gap-fill" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38
                    L860,314.7 L787.3,319.3 L714.5,323.7 L641.8,328.1 L569.1,332.3 L496.4,336.5 L423.6,340.6 L350.9,344.7 L278.2,348.6 L205.5,352.5 L132.7,356.3 L60,360 Z"></path>

            <path class="line-sodium" pathLength="1" d="M60,360 L132.7,356.3 L205.5,352.5 L278.2,348.6 L350.9,344.7 L423.6,340.6 L496.4,336.5 L569.1,332.3 L641.8,328.1 L714.5,323.7 L787.3,319.3 L860,314.7" filter="url(#glow-sodium)"></path>

            <path class="line-led" pathLength="1" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38" filter="url(#glow-led)"></path>

            <path class="chart-glow" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38" fill="none" stroke="var(--page-led)" stroke-width="12" stroke-linecap="round" filter="url(#glow-led)"></path>

            <circle cx="860" cy="314.7" r="4" fill="var(--page-bg)" stroke="var(--page-sodium)" stroke-width="2">
              <animate attributeName="r" values="4;6;4" dur="3s" repeatCount="indefinite" begin="2s"/>
            </circle>
            <circle cx="860" cy="38" r="4.5" fill="var(--page-bg)" stroke="var(--page-led)" stroke-width="2.5">
              <animate attributeName="r" values="4.5;7;4.5" dur="3s" repeatCount="indefinite" begin="2s"/>
            </circle>

            <text class="chart-annot font-mono text-[12px]" x="855" y="296" text-anchor="end" fill="var(--page-sodium)">~2%/yr — satellite estimate</text>
            <text class="chart-annot font-mono text-[12px]" x="460" y="150" fill="var(--page-led)">9.6%/yr — ground truth</text>
            <text class="gap-label chart-annot font-mono text-[12px]" x="400" y="310" fill="var(--page-ink-dim)">THE GAP →</text>
            <text class="gap-label chart-annot font-mono text-[9px]" x="400" y="295" fill="var(--page-led)">light the satellite misses</text>

            <text class="axis-text" x="60" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2011</text>
            <text class="axis-text" x="278" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2014</text>
            <text class="axis-text" x="496" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2017</text>
            <text class="axis-text" x="714" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2020</text>
            <text class="axis-text" x="838" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2022</text>
          </svg>

          <div class="flex justify-between font-mono text-[11.5px] text-[var(--page-ink-faint)] px-[2px] py-[10px] pt-[14px] border-t border-[var(--page-line)] mt-[6px] flex-wrap gap-2">
            <span>Illustrative curve built from published annual growth rates</span>
            <span>Source: Kyba, Altıntaş, Walker &amp; Newhouse, <i>Science</i> (2023)</span>
          </div>
        </div>
      </ScrollReveal>
    </div>

    <div class="absolute bottom-6 right-8 z-10 flex flex-col items-end gap-[6px] pointer-events-none" style="text-shadow:0 1px 6px rgba(0,0,0,0.8)">
      <span class="flex items-center gap-2 font-mono text-[10px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[7px] h-[7px] rounded-full shrink-0 order-1" style="background:rgb(255,50,10);box-shadow:0 0 8px rgb(255,50,10)"></span>Bortle&nbsp;9&nbsp;— severely polluted</span>
      <span class="flex items-center gap-2 font-mono text-[10px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[7px] h-[7px] rounded-full shrink-0 order-1" style="background:rgb(230,150,30);box-shadow:0 0 6px rgb(230,150,30)"></span>Bortle&nbsp;7&nbsp;— suburban glow</span>
      <span class="flex items-center gap-2 font-mono text-[10px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[7px] h-[7px] rounded-full shrink-0 order-1" style="background:rgb(180,200,40);box-shadow:0 0 5px rgb(180,200,40)"></span>Bortle&nbsp;5&nbsp;— suburban transition</span>
      <span class="flex items-center gap-2 font-mono text-[10px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[7px] h-[7px] rounded-full shrink-0 order-1" style="background:rgb(30,130,160);box-shadow:0 0 5px rgb(30,130,160)"></span>Bortle&nbsp;3&nbsp;— rural sky</span>
      <span class="flex items-center gap-2 font-mono text-[10px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[7px] h-[7px] rounded-full shrink-0 order-1" style="background:rgb(10,50,100);box-shadow:0 0 5px rgb(10,50,100)"></span>Bortle&nbsp;1&nbsp;— pristine dark</span>
    </div>
  </section>

  <!-- BLIND SPOT -->
  <section id="blindspot" class="py-[110px] border-t border-[var(--page-line)] relative max-[860px]:py-20">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <SectionHeading label="THE BLIND SPOT">
        <h2 class="font-display font-semibold text-[clamp(28px,3.4vw,42px)] leading-[1.15]">VIIRS was built to see light. Not this light.</h2>
      </SectionHeading>

      <div class="grid grid-cols-2 gap-16 items-center max-[860px]:grid-cols-1 max-[860px]:gap-9">
        <ScrollReveal>
          <div class="text-[15.5px] text-[var(--page-ink-dim)] space-y-[18px]">
            <p>The VIIRS Day/Night Band — the sensor behind nearly every light pollution map in circulation, including NOAA's — reads brightness most reliably between roughly <b class="text-[var(--page-ink)] font-medium">500 and 900 nanometers</b>.</p>
            <p>Old high-pressure sodium streetlights emit almost all of their output right inside that window, centered near 589nm. The satellite sees them clearly. But the white, blue-rich LEDs that have replaced sodium across most of the world push a large share of their output <b class="text-[var(--page-ink)] font-medium">below 500nm</b> — largely outside what the sensor registers at all.</p>
            <p>Blue light doesn't just go uncounted, either: it scatters through the atmosphere far more efficiently than sodium's amber ever did. The wavelength doing the most to actually brighten the sky is the one the satellite is worst at measuring.</p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[14px] px-[26px] py-[30px] pb-[26px]">
            <div class="relative mx-[4px] my-[44px] mb-[30px]">
              <div style="position:absolute;top:-30px;bottom:-16px;width:0;border-left:2px solid var(--page-led);left:21.9%"><span style="position:absolute;top:-28px;left:0;transform:translateX(-50%);font-family:var(--font-mono);font-size:10.5px;white-space:nowrap;color:var(--page-led)">LED peak · ~450nm<br>outside window</span></div>
              <div style="position:absolute;top:-30px;bottom:-16px;width:0;border-left:2px solid var(--page-sodium);left:65.3%"><span style="position:absolute;top:-28px;left:0;transform:translateX(-50%);font-family:var(--font-mono);font-size:10.5px;white-space:nowrap;color:var(--page-sodium)">Sodium · 589nm<br>inside window</span></div>
              <div class="h-[34px] rounded-[6px]" style="background:linear-gradient(90deg,#6a1fd6 0%,#4b3dea 12%,#2f7fe8 24%,#26b0e0 36%,#2fcf9e 50%,#7fd94a 62%,#d6d34a 74%,#e89a2e 86%,#d64d33 100%)"></div>
              <div class="absolute top-[-8px] bottom-[-8px] left-[37.5%] right-0 border border-dashed border-[rgba(237,240,247,0.4)] border-l-[rgba(237,240,247,0.4)] rounded-r-[6px]" style="background:repeating-linear-gradient(115deg, rgba(237,240,247,0.05) 0 8px, rgba(237,240,247,0.1) 8px 16px);"></div>
            </div>
            <div class="flex justify-between font-mono text-[10.5px] text-[var(--page-ink-faint)] mt-2">
              <span>380nm</span>
              <span>visible spectrum</span>
              <span>700nm</span>
            </div>
            <div class="mt-6 pt-5 border-t border-[var(--page-line)] font-mono text-xs text-[var(--page-ink-faint)] leading-[1.7]">SATELLITE SENSITIVITY WINDOW ≈ 500–900NM — shaded region continues past visible red into near-infrared, but stops short of most LED blue emission entirely.</div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  </section>

  <!-- THE GAP -->
  <section id="gap" class="py-[110px] border-t border-[var(--page-line)] relative max-[860px]:py-20">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <SectionHeading label="THE GAP, MEASURED" accent="var(--page-sodium)">
        <h2 class="font-display font-semibold text-[clamp(28px,3.4vw,42px)] leading-[1.15]">9.6% a year, not 2%.</h2>
      </SectionHeading>

      <ScrollReveal>
        <div class="grid grid-cols-2 gap-px bg-[var(--page-line)] border border-[var(--page-line)] rounded-[14px] overflow-hidden mb-[44px] max-[860px]:grid-cols-1">
          <StatBlock value="9.6%" label="Ground-truth trend" sublabel="per year, 2011–2022 · Kyba et al., 2023" color="var(--page-led)" />
          <StatBlock value="~2%" label="Satellite-only trend" sublabel="per year, same period · prior remote-sensing estimates" color="var(--page-sodium)" class="!opacity-85" />
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <p class="text-[15.5px] text-[var(--page-ink-dim)] max-w-[640px] leading-[1.75]">In 2023, Christopher Kyba and colleagues published a study in <i>Science</i> built from more than 51,000 citizen-scientist star counts, collected worldwide from 2011 to 2022. Converted into a global trend, the loss of visible stars they recorded works out to a <b class="text-[var(--page-ink)] font-medium">9.6% annual increase in sky brightness</b> — nearly five times the roughly 2% yearly growth that satellite-only estimates had shown for the same stretch. At that rate, a child who could count 250 stars the night they were born would grow up seeing fewer than 100, from the same spot, by their eighteenth birthday.</p>
      </ScrollReveal>
      <ScrollReveal>
        <p class="text-[15.5px] text-[var(--page-ink-dim)] max-w-[640px] leading-[1.75] mt-4">That's the distance between what the satellite reports and what people are actually losing. Duskmeter exists to close it — site by site, not just globally.</p>
      </ScrollReveal>

      <ScrollReveal>
        <div class="font-mono text-xs text-[var(--page-ink-faint)] mt-6" style="line-height:1.8">Kyba, C.C.M., Altıntaş, Y.Ö., Walker, C.E. &amp; Newhouse, M. "Citizen scientists report global rapid reductions in the visibility of stars from 2011 to 2022." <i>Science</i> 379, 265–268 (2023). DOI: 10.1126/science.abq7781</div>
      </ScrollReveal>
    </div>
  </section>

  <!-- HOW IT WORKS -->
  <section id="how" class="py-[110px] border-t border-[var(--page-line)] relative max-[860px]:py-20">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <SectionHeading label="HOW IT WORKS">
        <h2 class="font-display font-semibold text-[clamp(28px,3.4vw,42px)] leading-[1.15] mb-5">Two inputs. One corrected number.</h2>
        <p class="text-[16.5px] text-[var(--page-ink-dim)] max-w-[560px]">Duskmeter doesn't replace either data source — it holds both against each other, per site, and refuses to let them quietly disagree.</p>
      </SectionHeading>

      <ScrollReveal>
        <svg class="w-full h-auto my-5 mb-2" use:revealSvg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram showing satellite radiance and ground-truth reports feeding into a fusion engine, which outputs a corrected estimate and threshold alerts.">
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--page-ink-faint)"></path></marker>
          </defs>

          <path class="pl-line a" d="M255,58 C300,58 300,140 355,145" marker-end="url(#arrow)"></path>
          <path class="pl-line b" d="M255,242 C300,242 300,160 355,155" marker-end="url(#arrow)"></path>
          <path class="pl-line out" d="M555,135 C610,120 610,68 650,58" marker-end="url(#arrow)"></path>
          <path class="pl-line out" d="M555,165 C610,180 610,232 650,242" marker-end="url(#arrow)"></path>

          <rect class="pl-node in-a" x="40" y="28" width="215" height="60" rx="10"></rect>
          <text class="pl-label" x="60" y="54">Satellite radiance</text>
          <text class="pl-sub" x="60" y="72">VIIRS DNB, per site</text>

          <rect class="pl-node in-b" x="40" y="212" width="215" height="60" rx="10"></rect>
          <text class="pl-label" x="60" y="238">Ground-truth reports</text>
          <text class="pl-sub" x="60" y="256">SQM &amp; star counts, per site</text>

          <rect class="pl-node core" x="355" y="115" width="200" height="70" rx="10"></rect>
          <text class="pl-label" x="375" y="145">Fusion engine</text>
          <text class="pl-sub" x="375" y="163">Weights &amp; flags gaps</text>

          <rect class="pl-node in-a" x="650" y="28" width="215" height="60" rx="10" stroke="var(--page-led)"></rect>
          <text class="pl-label" x="670" y="54">Corrected estimate</text>
          <text class="pl-sub" x="670" y="72">Per site, gap-adjusted</text>

          <rect class="pl-node in-b" x="650" y="212" width="215" height="60" rx="10" stroke="var(--page-alert)"></rect>
          <text class="pl-label" x="670" y="238">Threshold alerts</text>
          <text class="pl-sub" x="670" y="256">When a site nears its limit</text>
        </svg>
      </ScrollReveal>

      <div class="grid grid-cols-3 gap-7 mt-[52px] max-[860px]:grid-cols-1">
        <ScrollReveal>
          <StepCard number="01" dotColor="var(--page-led)" glow="var(--page-led)">
            <h3 class="font-sans font-semibold text-[16px] mb-[10px]">Track satellite radiance</h3>
            <p class="text-[14.5px] text-[var(--page-ink-dim)]">The same VIIRS baseline everyone already uses, logged per site over time — the record that's currently taken at face value.</p>
          </StepCard>
        </ScrollReveal>
        <ScrollReveal>
          <StepCard number="02" dotColor="var(--page-sodium)" glow="var(--page-sodium)">
            <h3 class="font-sans font-semibold text-[16px] mb-[10px]">Track ground-truth reports</h3>
            <p class="text-[14.5px] text-[var(--page-ink-dim)]">Sky quality meter readings, citizen star counts, and steward logs, tied to the same sites over the same time window.</p>
          </StepCard>
        </ScrollReveal>
        <ScrollReveal>
          <StepCard number="03" dotColor="var(--page-led)" glow="var(--page-led)">
            <h3 class="font-sans font-semibold text-[16px] mb-[10px]">Fuse into a corrected estimate</h3>
            <p class="text-[14.5px] text-[var(--page-ink-dim)]">Where the two disagree, Duskmeter doesn't average quietly. It weights toward ground truth as it accumulates, flags the divergence, and alerts sites nearing a meaningful threshold.</p>
          </StepCard>
        </ScrollReveal>
      </div>
    </div>
  </section>

  <!-- WHO IT'S FOR -->
  <section id="who" class="py-[110px] border-t border-[var(--page-line)] relative max-[860px]:py-20">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <SectionHeading label="WHO IT'S FOR">
        <h2 class="font-display font-semibold text-[clamp(28px,3.4vw,42px)] leading-[1.15]">Built for people who already know not to trust the satellite alone.</h2>
      </SectionHeading>

      <ScrollReveal>
        <div class="grid grid-cols-3 gap-px bg-[var(--page-line)] border border-[var(--page-line)] rounded-[14px] overflow-hidden max-[860px]:grid-cols-1">
          <AudienceCard letter="A" color="var(--page-led)" softColor="var(--page-led-soft)">
            <h3 class="text-[17px] font-semibold mb-3">Astronomers &amp; observatories</h3>
            <p class="text-[14.5px] text-[var(--page-ink-dim)]">See corrected sky brightness at your own site, so you know when ambient skyglow — not just weather — is what's degrading a night's data.</p>
          </AudienceCard>
          <AudienceCard letter="D" color="var(--page-sodium)" softColor="var(--page-sodium-soft)">
            <h3 class="text-[17px] font-semibold mb-3">Dark-sky park stewards</h3>
            <p class="text-[14.5px] text-[var(--page-ink-dim)]">Defensible, ground-truthed brightness trends for certification and re-certification, without hand-correcting satellite numbers yourself.</p>
          </AudienceCard>
          <AudienceCard letter="R" color="var(--page-led)" softColor="var(--page-led-soft)">
            <h3 class="text-[17px] font-semibold mb-3">Researchers</h3>
            <p class="text-[14.5px] text-[var(--page-ink-dim)]">Skip the manual step of caveating VIIRS data against a citizen-science cross-reference — every site here already carries both.</p>
          </AudienceCard>
        </div>
      </ScrollReveal>
    </div>
  </section>

  <!-- ALERTS -->
  <section id="alerts" class="py-[110px] border-t border-[var(--page-line)] relative max-[860px]:py-20">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <SectionHeading label="MONITORING" accent="var(--page-sodium)">
        <h2 class="font-display font-semibold text-[clamp(28px,3.4vw,42px)] leading-[1.15] mb-5">Know before the threshold, not after.</h2>
        <p class="text-[16.5px] text-[var(--page-ink-dim)] max-w-[560px]">Every tracked site carries a live status. When the corrected trend closes in on a meaningful brightness limit, the alert goes out before it's crossed — not in next year's satellite pass.</p>
      </SectionHeading>

      <ScrollReveal>
        <div class="flex flex-col gap-[14px] mt-12">
          <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-xl px-[26px] py-[22px] grid grid-cols-[1.4fr_0.9fr_1fr_1.2fr_auto] items-center gap-6 transition-all duration-300 hover:border-[var(--page-ink-faint)] hover:translate-x-[3px] hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)] max-[860px]:grid-cols-2 max-[860px]:gap-x-6 max-[860px]:gap-y-[14px]">
            <div>
              <div class="font-semibold text-[15px] mb-1">Site 014 — Alpine Ridge Observatory</div>
              <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)]">39.4°N · elev. 2,340m</div>
            </div>
            <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Satellite trend</div><div class="font-mono text-[14px] text-[var(--page-sodium)]">+1.8%/yr</div></div>
            <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Corrected trend</div><div class="font-mono text-[14px] text-[var(--page-led)]">+6.4%/yr</div></div>
            <div class="max-[860px]:hidden">
              <svg class="block" width="120" height="30" viewBox="0 0 120 30"><polyline points="0,26 20,22 40,20 60,15 80,11 100,6 120,3" fill="none" stroke="var(--page-led)" stroke-width="2"></polyline></svg>
            </div>
            <Badge variant="page-watch">Watch</Badge>
          </div>

          <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-xl px-[26px] py-[22px] grid grid-cols-[1.4fr_0.9fr_1fr_1.2fr_auto] items-center gap-6 transition-all duration-300 hover:border-[var(--page-ink-faint)] hover:translate-x-[3px] hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)] max-[860px]:grid-cols-2 max-[860px]:gap-x-6 max-[860px]:gap-y-[14px]">
            <div>
              <div class="font-semibold text-[15px] mb-1">Site 027 — Cinder Hollow Dark-Sky Park</div>
              <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)]">41.1°N · certified 2019</div>
            </div>
            <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Satellite trend</div><div class="font-mono text-[14px] text-[var(--page-sodium)]">+2.1%/yr</div></div>
            <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Corrected trend</div><div class="font-mono text-[14px] text-[var(--page-alert)]">+11.2%/yr</div></div>
            <div class="max-[860px]:hidden">
              <svg class="block" width="120" height="30" viewBox="0 0 120 30"><polyline points="0,27 20,24 40,19 60,16 80,9 100,4 120,1" fill="none" stroke="var(--page-alert)" stroke-width="2"></polyline></svg>
            </div>
            <Badge variant="page-exceeded">Threshold exceeded</Badge>
          </div>

          <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-xl px-[26px] py-[22px] grid grid-cols-[1.4fr_0.9fr_1fr_1.2fr_auto] items-center gap-6 transition-all duration-300 hover:border-[var(--page-ink-faint)] hover:translate-x-[3px] hover:shadow-[0_4px_20px_rgba(0,0,0,0.2)] max-[860px]:grid-cols-2 max-[860px]:gap-x-6 max-[860px]:gap-y-[14px]">
            <div>
              <div class="font-semibold text-[15px] mb-1">Site 041 — Mesa Verde Research Station</div>
              <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)]">37.2°N · long-baseline</div>
            </div>
            <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Satellite trend</div><div class="font-mono text-[14px] text-[var(--page-sodium)]">+1.4%/yr</div></div>
            <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Corrected trend</div><div class="font-mono text-[14px] text-[var(--page-good)]">+2.0%/yr</div></div>
            <div class="max-[860px]:hidden">
              <svg class="block" width="120" height="30" viewBox="0 0 120 30"><polyline points="0,20 20,19 40,20 60,18 80,17 100,16 120,15" fill="none" stroke="var(--page-good)" stroke-width="2"></polyline></svg>
            </div>
            <Badge variant="page-nominal">Nominal</Badge>
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>

  <!-- CTA -->
  <section class="py-[120px] pb-[60px] text-center border-t border-[var(--page-line)] relative">
    <div class="max-w-[1180px] mx-auto px-8 relative z-1">
      <h2 class="font-display font-semibold text-[clamp(30px,4.4vw,50px)] max-w-[680px] mx-auto mb-5 leading-[1.15]"><ScrollReveal>The gap isn't closing on its own.</ScrollReveal></h2>
      <ScrollReveal><p class="text-[var(--page-ink-dim)] max-w-[480px] mx-auto mb-10">Duskmeter is in early build. Sign up and we'll reach out when the first sites go live — no spam, just launch updates.</p></ScrollReveal>
      <ScrollReveal>
        <form class="flex justify-center gap-[10px] flex-wrap mb-[18px]" onsubmit={handleSubmit}>
          <input type="email" required placeholder="you@observatory.org" aria-label="Email address" class="bg-[var(--page-panel)] border border-[var(--page-line)] text-[var(--page-ink)] font-sans text-[14.5px] px-[18px] py-[14px] rounded-full w-[300px] max-w-[70vw] outline-none transition-all duration-200 hover:border-[var(--page-ink-faint)] focus:outline-2 focus:outline-[var(--page-led)] focus:outline-offset-2 focus:border-[var(--page-led)]" />
          <Button variant="secondary" type="submit">Request Early Access</Button>
        </form>
      </ScrollReveal>
      {#if ctaMsg}
        <div class="font-mono text-[12.5px] text-[var(--page-good)] min-h-[18px]">{ctaMsg}</div>
      {/if}
    </div>
  </section>

</main>

<footer class="border-t border-[var(--page-line)] py-9 pb-[50px]">
  <div class="max-w-[1180px] mx-auto px-8 relative z-1">
    <div class="flex justify-between items-center flex-wrap gap-4">
      <Logo />
      <div class="flex gap-[26px] text-[13.5px] text-[var(--page-ink-dim)]">
        <a href="#blindspot" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">The Blind Spot</a>
        <a href="#how" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px">How It Works</a>
        <a href="https://github.com/thelinuxguy-ssh/duskmeter" class="no-underline transition-all duration-200 hover:text-white hover:-translate-y-px" target="_blank" rel="noopener">GitHub</a>
      </div>
    </div>
    <div class="font-mono text-[11px] text-[var(--page-ink-faint)] mt-6 leading-[1.8]">By TheLinuxGuy</div>
  </div>
</footer>
</div>
