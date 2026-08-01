<svelte:head>
  <title>Duskmeter — Corrected Sky Brightness Estimates</title>
  <meta name="description" content="Duskmeter fuses VIIRS satellite radiance with ground-truth sky brightness observations from Globe at Night to produce corrected light pollution estimates for observatories, dark-sky parks, and researchers." />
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
  import Link from "$lib/components/ui/link.svelte";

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
  let activeSection = $state("");

  function handleSubmit(e: Event) {
    e.preventDefault();
    ctaMsg = "Thank you. We'll notify you when the platform opens.";
  }

  function handleScroll() {
    const body = document.body;
    scrollPct = window.scrollY / Math.max(1, body.scrollHeight - window.innerHeight);

    const sections = ["blindspot", "gap", "how", "who", "alerts"];
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 200 && rect.bottom > 200) {
          activeSection = id;
          break;
        }
      }
    }
  }

  onMount(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  });
</script>

<style>
  .chart-svg .chart-glow { opacity: 0; transition: opacity 1.5s ease 1s; }
  :global(.chart-svg.revealed .chart-glow) { opacity: 0.5; }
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
  :global(.chart-svg.revealed .gap-fill) { opacity: 0.06; }
  .gap-label { opacity: 0; transition: opacity .8s ease 1.9s; }
  :global(.chart-svg.revealed .gap-label) { opacity: 1; }

  .pl-node { fill: var(--page-panel); stroke: var(--page-line); }
  .pl-node.in-a { stroke: var(--page-sodium); }
  .pl-node.in-b { stroke: var(--page-led); }
  .pl-node.core { stroke: var(--page-ink-faint); fill: var(--page-panel); }
  .pl-label { font-family: var(--font-mono); font-size: 12.5px; fill: var(--page-ink); text-transform: uppercase; letter-spacing: 0.04em; }
  .pl-sub { font-family: var(--font-sans); font-size: 11px; fill: var(--page-ink-faint); }
  .pl-line { fill: none; stroke-width: 1.6; }
  .pl-line.a { stroke: var(--page-sodium); }
  .pl-line.b { stroke: var(--page-led); }
  .pl-line.out { stroke: var(--page-ink-faint); }

  .nav-link {
    position: relative;
    transition: color 0.2s ease;
  }
  .nav-link::after {
    content: '';
    position: absolute;
    bottom: -4px;
    left: 50%;
    width: 0;
    height: 2px;
    background: var(--page-led);
    transition: width 0.2s ease;
    transform: translateX(-50%);
  }
  .nav-link.active::after,
  .nav-link:hover::after {
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .line-sodium, .line-led, .gap-fill, .gap-label { transition: none !important; stroke-dashoffset: 0 !important; opacity: 1 !important; }
    [style*="animation:"] { animation: none !important; }
  }

  @keyframes scan-line {
    0% { top: -2px; opacity: 0; }
    10% { opacity: 0.2; }
    90% { opacity: 0.2; }
    100% { top: calc(100% + 2px); opacity: 0; }
  }

  @keyframes pulse-glow {
    0%, 100% { opacity: 0.12; }
    50% { opacity: 0.22; }
  }

  @keyframes float-up {
    0% { transform: translateY(0) translateX(0); opacity: 0; }
    10% { opacity: 0.4; }
    90% { opacity: 0.4; }
    100% { transform: translateY(-200px) translateX(20px); opacity: 0; }
  }

  @keyframes glow-fade-in {
    0% { opacity: 0; transform: scale(0.8); }
    100% { opacity: 0.15; transform: scale(1); }
  }
</style>

<div class="text-[var(--page-ink)] font-sans antialiased min-h-screen relative bg-[var(--page-bg)]">
  <div class="fixed top-0 left-0 right-0 h-px z-100 pointer-events-none" style="background:linear-gradient(90deg, var(--page-led), var(--page-sodium));transform-origin:0 50%;transition:transform .1s linear;transform:scaleX({scrollPct})"></div>

  <header class="fixed top-0 left-0 right-0 z-50" style="background:var(--page-bg);border-bottom:1px solid var(--page-line)">
    <nav class=" max-w-[1440px] mx-auto px-8 h-[60px] flex items-center justify-between">
      <a href="/" class="shrink-0 no-underline hover:no-underline opacity-80 hover:opacity-100 transition-opacity duration-150">
      <Logo dotColor="var(--accent)" glowColor="var(--accent-glow)" size="lg" class="!text-accent" />
    </a>
      <div class="flex gap-8 text-[13.5px] text-[var(--page-ink-dim)] max-[860px]:hidden">
      <a href="#blindspot" class="nav-link no-underline hover:text-[var(--page-ink)] transition-colors duration-200 {activeSection === 'blindspot' ? 'active text-[var(--page-ink)]' : ''}">The Blind Spot</a>
      <a href="#gap" class="nav-link no-underline hover:text-[var(--page-ink)] transition-colors duration-200 {activeSection === 'gap' ? 'active text-[var(--page-ink)]' : ''}">The Gap</a>
      <a href="#how" class="nav-link no-underline hover:text-[var(--page-ink)] transition-colors duration-200 {activeSection === 'how' ? 'active text-[var(--page-ink)]' : ''}">How It Works</a>
      <a href="#who" class="nav-link no-underline hover:text-[var(--page-ink)] transition-colors duration-200 {activeSection === 'who' ? 'active text-[var(--page-ink)]' : ''}">Who It's For</a>
      <a href="#alerts" class="nav-link no-underline hover:text-[var(--page-ink)] transition-colors duration-200 {activeSection === 'alerts' ? 'active text-[var(--page-ink)]' : ''}">Alerts</a>
      </div>
      <Button variant="cta" class="hover:!text-black" href="/dashboard">Open Dashboard</Button>
    </nav>
  </header>

  <main>
    <section class="pt-[120px] pb-[100px] relative overflow-hidden">
      <!-- Scientific ambient effects - positioned to avoid content -->
      <div class="absolute inset-0 pointer-events-none">
        <!-- Subtle grid pattern - very faint -->
        <div class="absolute inset-0 opacity-[0.04]" style="background-image: linear-gradient(rgba(148,163,184,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.5) 1px, transparent 1px); background-size: 60px 60px;"></div>
        
        <!-- Subtle vignette to frame content -->
        <div class="absolute inset-0" style="background: radial-gradient(ellipse at center, transparent 40%, rgba(10,14,23,0.3) 100%);"></div>
        
        <!-- Floating data particles - subtle -->
        <div class="absolute inset-0 overflow-hidden">
          <div class="absolute w-1 h-1 rounded-full bg-[var(--page-sodium)]" style="right: 20%; top: 30%; opacity: 0.3; animation: float-up 12s linear infinite;"></div>
          <div class="absolute w-1 h-1 rounded-full bg-[var(--page-led)]" style="right: 30%; top: 60%; opacity: 0.25; animation: float-up 15s linear infinite 3s;"></div>
          <div class="absolute w-1 h-1 rounded-full bg-[var(--page-sodium)]" style="right: 40%; top: 80%; opacity: 0.3; animation: float-up 10s linear infinite 1s;"></div>
          <div class="absolute w-1 h-1 rounded-full bg-[var(--page-led)]" style="right: 15%; top: 45%; opacity: 0.2; animation: float-up 14s linear infinite 5s;"></div>
          <div class="absolute w-1 h-1 rounded-full bg-[var(--page-sodium)]" style="right: 35%; top: 70%; opacity: 0.25; animation: float-up 11s linear infinite 2s;"></div>
          <div class="absolute w-1 h-1 rounded-full bg-[var(--page-led)]" style="right: 25%; top: 25%; opacity: 0.3; animation: float-up 13s linear infinite 4s;"></div>
        </div>
        
        <!-- Animated scan line - very subtle -->
        <div class="absolute left-0 right-0 h-px opacity-10" style="background: linear-gradient(90deg, transparent 0%, var(--page-sodium) 20%, var(--page-led) 80%, transparent 100%); animation: scan-line 8s linear infinite;"></div>
        
        <!-- Technical corner markers -->
        <div class="absolute top-8 left-8 w-16 h-16 border-l-2 border-t-2 border-[var(--page-line)] opacity-50"></div>
        <div class="absolute top-8 right-8 w-16 h-16 border-r-2 border-t-2 border-[var(--page-line)] opacity-50"></div>
        <div class="absolute bottom-8 left-8 w-16 h-16 border-l-2 border-b-2 border-[var(--page-line)] opacity-50"></div>
        <div class="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-[var(--page-line)] opacity-50"></div>
        
        <!-- Faint coordinate labels - positioned in corners -->
        <div class="absolute top-16 left-16 font-mono text-[9px] text-[var(--page-ink-faint)] opacity-40 tracking-wider">N 40.7°</div>
        <div class="absolute top-16 right-16 font-mono text-[9px] text-[var(--page-ink-faint)] opacity-40 tracking-wider">E 74.0°</div>
        <div class="absolute bottom-16 left-16 font-mono text-[9px] text-[var(--page-ink-faint)] opacity-40 tracking-wider">VIIRS/DNB</div>
        <div class="absolute bottom-16 right-16 font-mono text-[9px] text-[var(--page-ink-faint)] opacity-40 tracking-wider">λ 500-900nm</div>
      </div>
      
      <div class="max-w-[90%] mx-auto px-8 relative z-1">
        <div class="flex justify-center items-center gap-[60px] max-[1000px]:flex-col max-[1000px]:gap-10">
          <div class="w-full max-w-[580px] max-[1000px]:max-w-full">
            <ScrollReveal>
              <div class="font-mono text-[11.5px] tracking-[0.16em] uppercase text-[var(--page-sodium)] mb-[24px]">
                VIIRS · GLOBE AT NIGHT · SQM
              </div>
              <h1 class="font-sans font-semibold text-[clamp(32px,4.4vw,56px)] leading-[1.1] tracking-[-0.02em] mb-[28px] text-[var(--page-ink)]">
                Reconciling satellite data with ground-truth sky brightness
              </h1>
              <p class="text-[16px] text-[var(--page-ink-dim)] max-w-[560px] mb-[40px] leading-[1.7]">
                The VIIRS Day/Night Band is the sensor behind every public light pollution map in use today. It was calibrated for the warm amber wavelengths of sodium streetlamps. As white and blue-rich LEDs replace sodium lighting across the world, satellite-only estimates systematically underreport how bright the night sky has become. Duskmeter fuses VIIRS data with citizen-science observations to produce corrected, site-by-site brightness estimates.
              </p>
              <div class="flex gap-4 flex-wrap">
                <Button variant="primary" href="/dashboard">View Dashboard</Button>
                <Button variant="ghost" href="#how">Read methodology</Button>
              </div>
            </ScrollReveal>
          </div>

          <div class="relative w-full max-w-[580px] h-[580px] max-[1000px]:max-w-[480px] max-[1000px]:max-h-[420px] max-[1000px]:mx-auto max-[640px]:h-[320px] max-[640px]:max-w-full">
            <!-- Cyan glow behind globe -->
            <div class="absolute inset-0 -z-10 flex items-center justify-center">
              <div class="w-[600px] h-[600px] rounded-full opacity-0" style="background: radial-gradient(circle, var(--page-sodium) 0%, transparent 70%); animation: glow-fade-in 2s ease-out 1s forwards; mix-blend-mode: screen;"></div>
            </div>
            <Globe />
          </div>
        </div>

        <ScrollReveal>
          <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[4px] px-10 py-6 mt-[80px]">
            <div class="flex justify-between items-start flex-wrap gap-5 mb-2">
              <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.1em]">Sky brightness index · 2011 baseline = 100</div>
              <div class="flex gap-6 font-mono text-[11.5px]">
                <div class="flex items-center gap-2 text-[var(--page-ink-dim)]"><span class="w-[14px] h-[2px] bg-[var(--page-sodium)]"></span>VIIRS satellite estimate</div>
                <div class="flex items-center gap-2 text-[var(--page-ink-dim)]"><span class="w-[14px] h-[2px] bg-[var(--page-led)]"></span>Ground-truth (Kyba et al., 2023)</div>
              </div>
            </div>

            <svg class="chart-svg w-full h-auto block" use:revealSvg viewBox="0 0 900 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chart showing sky brightness rising 9.6 percent per year according to ground observations, versus approximately 2 percent per year according to satellite data, from 2011 to 2022.">
              <defs>
                <filter id="glow-led">
                  <feGaussianBlur stdDeviation="3" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
                <filter id="glow-sodium">
                  <feGaussianBlur stdDeviation="2" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              <line x1="60" y1="360" x2="860" y2="360" stroke="var(--page-line)" stroke-width="1"></line>
              <line x1="60" y1="270" x2="860" y2="270" stroke="var(--page-line)" stroke-width="1"></line>
              <line x1="60" y1="180" x2="860" y2="180" stroke="var(--page-line)" stroke-width="1"></line>
              <line x1="60" y1="90" x2="860" y2="90" stroke="var(--page-line)" stroke-width="1"></line>

              <path class="gap-fill" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38 L860,314.7 L787.3,319.3 L714.5,323.7 L641.8,328.1 L569.1,332.3 L496.4,336.5 L423.6,340.6 L350.9,344.7 L278.2,348.6 L205.5,352.5 L132.7,356.3 L60,360 Z"></path>

              <path class="line-sodium" pathLength="1" d="M60,360 L132.7,356.3 L205.5,352.5 L278.2,348.6 L350.9,344.7 L423.6,340.6 L496.4,336.5 L569.1,332.3 L641.8,328.1 L714.5,323.7 L787.3,319.3 L860,314.7" filter="url(#glow-sodium)"></path>

              <path class="line-led" pathLength="1" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38" filter="url(#glow-led)"></path>

              <path class="chart-glow" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38" fill="none" stroke="var(--page-led)" stroke-width="10" stroke-linecap="round" filter="url(#glow-led)"></path>

              <circle cx="860" cy="314.7" r="3.5" fill="var(--page-bg)" stroke="var(--page-sodium)" stroke-width="2">
                <animate attributeName="r" values="3.5;5.5;3.5" dur="3s" repeatCount="indefinite" begin="2s"/>
              </circle>
              <circle cx="860" cy="38" r="4" fill="var(--page-bg)" stroke="var(--page-led)" stroke-width="2.5">
                <animate attributeName="r" values="4;6;4" dur="3s" repeatCount="indefinite" begin="2s"/>
              </circle>

              <text x="855" y="296" text-anchor="end" font-family="var(--font-mono)" font-size="11px" fill="var(--page-sodium)">~2%/yr (VIIRS estimate)</text>
              <text x="460" y="150" font-family="var(--font-mono)" font-size="11px" fill="var(--page-led)">9.6%/yr (ground truth)</text>
              <text class="gap-label" x="380" y="310" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-dim)">THE DIVERGENCE</text>
              <text class="gap-label" x="380" y="295" font-family="var(--font-mono)" font-size="9px" fill="var(--page-led)">Blue light the sensor does not register</text>

              <text x="60" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2011</text>
              <text x="278" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2014</text>
              <text x="496" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2017</text>
              <text x="714" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2020</text>
              <text x="838" y="382" font-family="var(--font-mono)" font-size="11px" fill="var(--page-ink-faint)">2022</text>
            </svg>

            <div class="flex justify-between font-mono text-[11px] text-[var(--page-ink-faint)] px-[2px] py-[10px] pt-[14px] border-t border-[var(--page-line)] mt-[6px] flex-wrap gap-2">
              <span>Illustrative curve from published annual growth rates</span>
              <span>Source: Kyba, Altıntaş, Walker &amp; Newhouse, <i>Science</i> (2023)</span>
            </div>
          </div>
        </ScrollReveal>
      </div>

      <div class="absolute bottom-6 right-8 z-10 flex flex-col items-end gap-[5px] pointer-events-none" style="text-shadow:0 1px 4px rgba(0,0,0,0.9)">
        <span class="flex items-center gap-2 font-mono text-[9.5px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[6px] h-[6px] rounded-full shrink-0 order-1" style="background:rgb(220,40,10);box-shadow:0 0 6px rgb(220,40,10)"></span>Bortle 9: severely polluted</span>
        <span class="flex items-center gap-2 font-mono text-[9.5px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[6px] h-[6px] rounded-full shrink-0 order-1" style="background:rgb(200,130,25);box-shadow:0 0 5px rgb(200,130,25)"></span>Bortle 7: suburban glow</span>
        <span class="flex items-center gap-2 font-mono text-[9.5px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[6px] h-[6px] rounded-full shrink-0 order-1" style="background:rgb(25,120,150);box-shadow:0 0 4px rgb(25,120,150)"></span>Bortle 3: rural sky</span>
        <span class="flex items-center gap-2 font-mono text-[9.5px] text-[var(--page-ink-faint)] leading-none tracking-[0.03em]"><span class="w-[6px] h-[6px] rounded-full shrink-0 order-1" style="background:rgb(8,40,80);box-shadow:0 0 4px rgb(8,40,80)"></span>Bortle 1: pristine dark</span>
      </div>
    </section>

    <section id="blindspot" class="py-[100px] border-t border-[var(--page-line)] max-[860px]:py-[70px] px-[5%]">
      <div class=" max-w-[1440px] mx-auto px-8">
        <SectionHeading label="THE BLIND SPOT">
          <h2 class="font-sans font-semibold text-[clamp(26px,3vw,40px)] leading-[1.2]">VIIRS was designed to see light, but not this light.</h2>
        </SectionHeading>

        <div class="grid grid-cols-2 gap-16 items-start max-[860px]:grid-cols-1 max-[860px]:gap-9">
          <ScrollReveal>
            <div class="text-[15px] text-[var(--page-ink-dim)] space-y-[18px] leading-[1.75]">
              <p>The VIIRS Day/Night Band is the sensor behind nearly every light pollution map in circulation, including the ones published by NOAA. It reads brightness most reliably between approximately <span class="font-medium text-[var(--page-ink)]">500 and 900 nanometers</span>.</p>
              <p>Old high-pressure sodium streetlights emit almost all of their output at 589nm, well inside that detection window. The satellite sees them clearly. However, the white and blue-rich LEDs that have replaced sodium across most of the world push a large share of their output <span class="font-medium text-[var(--page-ink)]">below 500nm</span>, which falls largely outside what the sensor registers at all.</p>
              <p>Blue light scatters through the atmosphere far more efficiently than the amber glow of sodium ever did. The wavelength doing the most to brighten the sky is the one the satellite is worst at measuring.</p>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[4px] px-[28px] py-[32px] pb-[28px]">
              <div class="relative mx-[4px] my-[44px] mb-[30px]">
                <div style="position:absolute;top:-30px;bottom:-16px;width:0;border-left:2px solid var(--page-led);left:21.9%">
                  <span style="position:absolute;top:-28px;left:0;transform:translateX(-50%);font-family:var(--font-mono);font-size:10.5px;white-space:nowrap;color:var(--page-led)">LED peak<br>~450nm</span>
                </div>
                <div style="position:absolute;top:-30px;bottom:-16px;width:0;border-left:2px solid var(--page-sodium);left:65.3%">
                  <span style="position:absolute;top:-28px;left:0;transform:translateX(-50%);font-family:var(--font-mono);font-size:10.5px;white-space:nowrap;color:var(--page-sodium)">Sodium<br>589nm</span>
                </div>
                <div class="h-[34px]" style="background:linear-gradient(90deg,#6a1fd6 0%,#4b3dea 12%,#2f7fe8 24%,#26b0e0 36%,#2fcf9e 50%,#7fd94a 62%,#d6d34a 74%,#e89a2e 86%,#d64d33 100%)"></div>
                <div class="absolute top-[-8px] bottom-[-8px] left-[37.5%] right-0 border border-dashed border-[rgba(237,240,247,0.3)] border-l-[rgba(237,240,247,0.3)]" style="background:repeating-linear-gradient(115deg, rgba(237,240,247,0.04) 0 8px, rgba(237,240,247,0.08) 8px 16px)"></div>
              </div>
              <div class="flex justify-between font-mono text-[10.5px] text-[var(--page-ink-faint)] mt-2">
                <span>380nm</span>
                <span>visible spectrum</span>
                <span>700nm</span>
              </div>
              <div class="mt-6 pt-5 border-t border-[var(--page-line)] font-mono text-[11px] text-[var(--page-ink-faint)] leading-[1.7]">
                VIIRS SENSITIVITY WINDOW: approximately 500 to 900nm. The shaded region extends into near-infrared but stops short of LED blue emission.
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>

    <section id="gap" class="py-[100px] border-t border-[var(--page-line)] max-[860px]:py-[70px] px-[5%]">
      <div class=" max-w-[1440px] mx-auto px-8">
        <SectionHeading label="THE GAP, MEASURED" accent="var(--page-sodium)">
          <h2 class="font-sans font-semibold text-[clamp(26px,3vw,40px)] leading-[1.2]">9.6% per year, not 2%.</h2>
        </SectionHeading>

        <ScrollReveal>
          <div class="grid grid-cols-2 gap-px bg-[var(--page-line)] border border-[var(--page-line)] rounded-[4px] overflow-hidden mb-[40px] max-[860px]:grid-cols-1">
            <StatBlock value="9.6%" label="Ground-truth trend" sublabel="Per year from 2011 to 2022, as measured by Kyba et al. (2023)" color="var(--page-led)" />
            <StatBlock value="~2%" label="Satellite-only trend" sublabel="Per year over the same period, from prior remote-sensing estimates" color="var(--page-sodium)" />
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <p class="text-[15px] text-[var(--page-ink-dim)] max-w-[640px] leading-[1.75]">In 2023, Kyba and colleagues analyzed more than 51,000 citizen-scientist star counts collected worldwide between 2011 and 2022. The results, published in <i>Science</i>, describe a <span class="font-medium text-[var(--page-ink)]">9.6% annual increase in sky brightness</span>. That is nearly five times the roughly 2% growth that satellite-only estimates had shown for the same period.</p>
        </ScrollReveal>
        <ScrollReveal>
          <p class="text-[15px] text-[var(--page-ink-dim)] max-w-[640px] leading-[1.75] mt-4">At that rate, a child who could count 250 stars on the night they were born would see fewer than 100 from the same location by their eighteenth birthday. The distance between what the satellite reports and what people actually observe is the gap that Duskmeter exists to close, one site at a time.</p>
        </ScrollReveal>

        <ScrollReveal>
          <div class="font-mono text-[11px] text-[var(--page-ink-faint)] mt-7" style="line-height:1.8">
            Kyba, C.C.M., Altıntaş, Y.Ö., Walker, C.E. &amp; Newhouse, M. (2023). <i>Science</i> 379, 265 to 268. DOI: 10.1126/science.abq7781
          </div>
        </ScrollReveal>
      </div>
    </section>

    <section id="how" class="py-[100px] border-t border-[var(--page-line)] max-[860px]:py-[70px] px-[5%]">
      <div class=" max-w-[1440px] mx-auto px-8">
        <SectionHeading label="HOW IT WORKS">
          <h2 class="font-sans font-semibold text-[clamp(26px,3vw,40px)] leading-[1.2] mb-5">Two inputs. One corrected estimate.</h2>
          <p class="text-[15px] text-[var(--page-ink-dim)] max-w-[560px]">Duskmeter does not replace either data source. It holds both against each other for every tracked site and flags any disagreement between them.</p>
        </SectionHeading>

        <ScrollReveal>
          <svg class="w-full h-auto my-5 mb-2" use:revealSvg viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pipeline diagram showing satellite radiance and ground-truth reports feeding into a fusion engine.">
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--page-ink-faint)"></path></marker>
            </defs>

            <path class="pl-line a" d="M255,58 C300,58 300,140 355,145" marker-end="url(#arrow)"></path>
            <path class="pl-line b" d="M255,242 C300,242 300,160 355,155" marker-end="url(#arrow)"></path>
            <path class="pl-line out" d="M555,135 C610,120 610,68 650,58" marker-end="url(#arrow)"></path>
            <path class="pl-line out" d="M555,165 C610,180 610,232 650,242" marker-end="url(#arrow)"></path>

            <rect class="pl-node in-a" x="40" y="28" width="215" height="60" rx="4"></rect>
            <text class="pl-label" x="60" y="54">Satellite radiance</text>
            <text class="pl-sub" x="60" y="72">VIIRS DNB, per site</text>

            <rect class="pl-node in-b" x="40" y="212" width="215" height="60" rx="4"></rect>
            <text class="pl-label" x="60" y="238">Ground-truth reports</text>
            <text class="pl-sub" x="60" y="256">SQM &amp; star counts, per site</text>

            <rect class="pl-node core" x="355" y="115" width="200" height="70" rx="4"></rect>
            <text class="pl-label" x="375" y="145">Fusion engine</text>
            <text class="pl-sub" x="375" y="163">Weights &amp; flags gaps</text>

            <rect class="pl-node in-a" x="650" y="28" width="215" height="60" rx="4" stroke="var(--page-led)"></rect>
            <text class="pl-label" x="670" y="54">Corrected estimate</text>
            <text class="pl-sub" x="670" y="72">Per site, gap-adjusted</text>

            <rect class="pl-node in-b" x="650" y="212" width="215" height="60" rx="4" stroke="var(--page-alert)"></rect>
            <text class="pl-label" x="670" y="238">Threshold alerts</text>
            <text class="pl-sub" x="670" y="256">When a site nears its limit</text>
          </svg>
        </ScrollReveal>

        <div class="grid grid-cols-3 gap-7 mt-[52px] max-[860px]:grid-cols-1">
          <ScrollReveal>
            <StepCard number="01" dotColor="var(--page-led)" glow="var(--page-led)">
              <h3 class="font-sans font-semibold text-[16px] mb-[10px]">Track satellite radiance</h3>
              <p class="text-[14px] text-[var(--page-ink-dim)]">The same VIIRS baseline that every other light pollution map uses, logged per site over time. This is the record that is currently taken at face value by researchers and policymakers.</p>
            </StepCard>
          </ScrollReveal>
          <ScrollReveal>
            <StepCard number="02" dotColor="var(--page-sodium)" glow="var(--page-sodium)">
              <h3 class="font-sans font-semibold text-[16px] mb-[10px]">Track ground-truth reports</h3>
              <p class="text-[14px] text-[var(--page-ink-dim)]">Sky quality meter readings, citizen star counts from Globe at Night, and dark-sky park steward logs. All tied to the same sites and the same time window as the satellite data.</p>
            </StepCard>
          </ScrollReveal>
          <ScrollReveal>
            <StepCard number="03" dotColor="var(--page-led)" glow="var(--page-led)">
              <h3 class="font-sans font-semibold text-[16px] mb-[10px]">Fuse into a corrected estimate</h3>
              <p class="text-[14px] text-[var(--page-ink-dim)]">Where the two data sources disagree, the tool weights toward ground truth as more observations accumulate. It flags the divergence and alerts sites that are approaching a meaningful brightness threshold.</p>
            </StepCard>
          </ScrollReveal>
        </div>
      </div>
    </section>

    <section id="who" class="py-[100px] border-t border-[var(--page-line)] max-[860px]:py-[70px] px-[5%]">
      <div class=" max-w-[1440px] mx-auto px-8">
        <SectionHeading label="WHO IT'S FOR">
          <h2 class="font-sans font-semibold text-[clamp(26px,3vw,40px)] leading-[1.2]">Built for people who already know the satellite has a blind spot.</h2>
        </SectionHeading>

        <ScrollReveal>
          <div class="grid grid-cols-3 gap-px bg-[var(--page-line)] border border-[var(--page-line)] rounded-[4px] overflow-hidden max-[860px]:grid-cols-1">
            <AudienceCard letter="A" color="var(--page-led)" softColor="var(--page-led-soft)">
              <h3 class="text-[16px] font-semibold mb-3">Astronomers &amp; observatories</h3>
              <p class="text-[14px] text-[var(--page-ink-dim)]">See corrected sky brightness at your own site over time, so you can distinguish ambient skyglow from weather when reviewing your data quality reports.</p>
            </AudienceCard>
            <AudienceCard letter="D" color="var(--page-sodium)" softColor="var(--page-sodium-soft)">
              <h3 class="text-[16px] font-semibold mb-3">Dark-sky park stewards</h3>
              <p class="text-[14px] text-[var(--page-ink-dim)]">Defensible, ground-truthed brightness trends for certification and recertification applications, without having to manually correct satellite numbers yourself.</p>
            </AudienceCard>
            <AudienceCard letter="R" color="var(--page-led)" softColor="var(--page-led-soft)">
              <h3 class="text-[16px] font-semibold mb-3">Researchers</h3>
              <p class="text-[14px] text-[var(--page-ink-dim)]">Skip the manual step of caveating VIIRS data against a citizen-science cross-reference. Every site in Duskmeter already carries both data sources side by side.</p>
            </AudienceCard>
          </div>
        </ScrollReveal>
      </div>
    </section>

    <section id="alerts" class="py-[100px] border-t border-[var(--page-line)] max-[860px]:py-[70px] px-[5%]">
      <div class=" max-w-[1440px] mx-auto px-8">
        <SectionHeading label="MONITORING" accent="var(--page-sodium)">
          <h2 class="font-sans font-semibold text-[clamp(26px,3vw,40px)] leading-[1.2] mb-5">Detect threshold crossings before they happen.</h2>
          <p class="text-[15px] text-[var(--page-ink-dim)] max-w-[560px]">Every tracked site carries a live status. When the corrected trend approaches a meaningful brightness threshold, the system alerts you before the threshold is crossed, not after the next satellite pass.</p>
        </SectionHeading>

        <ScrollReveal>
          <div class="flex flex-col gap-3 mt-12">
            <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[4px] px-[28px] py-[22px] grid grid-cols-[1.4fr_0.9fr_1fr_1.2fr_auto] items-center gap-6 transition-colors duration-200 hover:border-[var(--page-ink-faint)] max-[860px]:grid-cols-2 max-[860px]:gap-x-6 max-[860px]:gap-y-[14px]">
              <div>
                <div class="font-semibold text-[15px] mb-1">Site 014: Alpine Ridge Observatory</div>
                <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)]">39.4°N · elev. 2,340 m</div>
              </div>
              <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Satellite trend</div><div class="font-mono text-[14px] text-[var(--page-sodium)]">+1.8%/yr</div></div>
              <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Corrected trend</div><div class="font-mono text-[14px] text-[var(--page-led)]">+6.4%/yr</div></div>
              <div class="max-[860px]:hidden">
                <svg width="120" height="30" viewBox="0 0 120 30"><polyline points="0,26 20,22 40,20 60,15 80,11 100,6 120,3" fill="none" stroke="var(--page-led)" stroke-width="2"></polyline></svg>
              </div>
              <Badge variant="page-watch">Watch</Badge>
            </div>

            <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[4px] px-[28px] py-[22px] grid grid-cols-[1.4fr_0.9fr_1fr_1.2fr_auto] items-center gap-6 transition-colors duration-200 hover:border-[var(--page-ink-faint)] max-[860px]:grid-cols-2 max-[860px]:gap-x-6 max-[860px]:gap-y-[14px]">
              <div>
                <div class="font-semibold text-[15px] mb-1">Site 027: Cinder Hollow Dark-Sky Park</div>
                <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)]">41.1°N · certified 2019</div>
              </div>
              <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Satellite trend</div><div class="font-mono text-[14px] text-[var(--page-sodium)]">+2.1%/yr</div></div>
              <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Corrected trend</div><div class="font-mono text-[14px] text-[var(--page-alert)]">+11.2%/yr</div></div>
              <div class="max-[860px]:hidden">
                <svg width="120" height="30" viewBox="0 0 120 30"><polyline points="0,27 20,24 40,19 60,16 80,9 100,4 120,1" fill="none" stroke="var(--page-alert)" stroke-width="2"></polyline></svg>
              </div>
              <Badge variant="page-exceeded">Threshold exceeded</Badge>
            </div>

            <div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[4px] px-[28px] py-[22px] grid grid-cols-[1.4fr_0.9fr_1fr_1.2fr_auto] items-center gap-6 transition-colors duration-200 hover:border-[var(--page-ink-faint)] max-[860px]:grid-cols-2 max-[860px]:gap-x-6 max-[860px]:gap-y-[14px]">
              <div>
                <div class="font-semibold text-[15px] mb-1">Site 041: Mesa Verde Research Station</div>
                <div class="font-mono text-[11.5px] text-[var(--page-ink-faint)]">37.2°N · long-baseline</div>
              </div>
              <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Satellite trend</div><div class="font-mono text-[14px] text-[var(--page-sodium)]">+1.4%/yr</div></div>
              <div><div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] uppercase tracking-[0.05em] mb-1">Corrected trend</div><div class="font-mono text-[14px] text-[var(--page-good)]">+2.0%/yr</div></div>
              <div class="max-[860px]:hidden">
                <svg width="120" height="30" viewBox="0 0 120 30"><polyline points="0,20 20,19 40,20 60,18 80,17 100,16 120,15" fill="none" stroke="var(--page-good)" stroke-width="2"></polyline></svg>
              </div>
              <Badge variant="page-nominal">Nominal</Badge>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>

    <section class="py-[120px] pb-[80px] border-t border-[var(--page-line)]">
      <div class=" max-w-[1440px] mx-auto px-8 text-center">
        <h2 class="font-sans font-semibold text-[clamp(28px,4vw,48px)] max-w-[680px] mx-auto mb-6 leading-[1.15]"><ScrollReveal>The divergence is not closing on its own.</ScrollReveal></h2>
        <ScrollReveal><p class="text-[15px] text-[var(--page-ink-dim)] max-w-[480px] mx-auto mb-11 leading-[1.7]">Duskmeter is in active development. Register to receive launch notifications. No marketing emails, only release notes.</p></ScrollReveal>
        <ScrollReveal>
          <form class="flex justify-center gap-[10px] flex-wrap mb-[18px]" onsubmit={handleSubmit}>
            <input type="email" required placeholder="you@observatory.org" aria-label="Email address" class="bg-[var(--page-panel)] border border-[var(--page-line)] text-[var(--page-ink)] font-sans text-[14px] px-[20px] py-[14px] w-[300px] max-w-[70vw] outline-none transition-colors duration-200 hover:border-[var(--page-ink-faint)] focus:outline-2 focus:outline-[var(--page-led)] focus:outline-offset-2 focus:border-[var(--page-led)]" />
            <Button variant="secondary" type="submit">Request Early Access</Button>
          </form>
        </ScrollReveal>
        {#if ctaMsg}
          <div class="font-mono text-[12px] text-[var(--page-good)] min-h-[18px]">{ctaMsg}</div>
        {/if}
      </div>
    </section>
  </main>

  <footer class="border-t border-[var(--page-line)] py-9 pb-[50px]">
    <div class=" max-w-[1440px] mx-auto px-8">
      <div class="flex justify-between items-center flex-wrap gap-4">
        <Logo />
        <div class="flex gap-[26px] text-[13px] text-[var(--page-ink-dim)]">
          <a href="#blindspot" class="no-underline hover:text-[var(--page-ink)] transition-colors duration-200">The Blind Spot</a>
          <a href="#how" class="no-underline hover:text-[var(--page-ink)] transition-colors duration-200">How It Works</a>
          <a href="https://github.com/thelinuxguy-ssh/duskmeter" class="no-underline hover:text-[var(--page-ink)] transition-colors duration-200" target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
      <div class="font-mono text-[10.5px] text-[var(--page-ink-faint)] mt-6 leading-[1.8]">By <Link href="https://github.com/thelinuxguy-ssh" class="!text-white" external>TheLinuxGuy</Link>. Data sources: EOG VIIRS/DNB and Globe at Night (CC BY 4.0).</div>
    </div>
  </footer>
</div>
