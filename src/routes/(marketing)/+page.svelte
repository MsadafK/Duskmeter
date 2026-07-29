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

  function reveal(node: Element) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("in");
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }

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
#landing-page{
  --bg:#0a0e17;
  --bg-panel:#121828;
  --bg-panel-2:#161d33;
  --ink:#edf0f7;
  --ink-dim:#8b93ab;
  --ink-faint:#5b6480;
  --line:#232b42;
  --sodium:#e8952e;
  --sodium-soft:rgba(232,149,46,0.14);
  --led:#4fb4e8;
  --led-soft:rgba(79,180,232,0.14);
  --alert:#e2503f;
  --alert-soft:rgba(226,80,63,0.14);
  --good:#5fcf9a;
  --radius:14px;
  --sans:'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --mono:'JetBrains Mono', 'SF Mono', Menlo, monospace;
}

*, *::before, *::after{box-sizing:border-box; margin:0; padding:0;}

#landing-page::before{
  content:"";
  position:fixed;
  inset:0;
  pointer-events:none;
  z-index:0;
  background-image:
    radial-gradient(1px 1px at 12% 18%, rgba(237,240,247,0.5), transparent),
    radial-gradient(1px 1px at 78% 42%, rgba(237,240,247,0.35), transparent),
    radial-gradient(1.5px 1.5px at 34% 68%, rgba(237,240,247,0.4), transparent),
    radial-gradient(1px 1px at 91% 12%, rgba(237,240,247,0.3), transparent),
    radial-gradient(1px 1px at 55% 88%, rgba(237,240,247,0.3), transparent),
    radial-gradient(1.5px 1.5px at 22% 92%, rgba(237,240,247,0.25), transparent),
    radial-gradient(1px 1px at 64% 6%, rgba(237,240,247,0.3), transparent),
    radial-gradient(1px 1px at 5% 45%, rgba(79,180,232,0.3), transparent),
    radial-gradient(1.5px 1.5px at 42% 8%, rgba(237,240,247,0.35), transparent),
    radial-gradient(1px 1px at 76% 72%, rgba(232,149,46,0.2), transparent),
    radial-gradient(1.2px 1.2px at 50% 50%, rgba(237,240,247,0.3), transparent),
    radial-gradient(1.5px 1.5px at 18% 55%, rgba(79,180,232,0.25), transparent),
    radial-gradient(1px 1px at 88% 58%, rgba(237,240,247,0.3), transparent),
    radial-gradient(1px 1px at 30% 82%, rgba(237,240,247,0.2), transparent);
  background-repeat:no-repeat;
  opacity:0.6;
  animation:twinkle 8s ease-in-out infinite alternate;
}

@keyframes twinkle {
  0%{opacity:0.4}
  100%{opacity:0.85}
}

.scroll-bar{
  position:fixed;
  top:0;left:0;right:0;
  height:2px;
  z-index:200;
  background:linear-gradient(90deg, var(--led), var(--sodium));
  transform-origin:0 50%;
  transition:transform .1s linear;
}

section::after{
  content:"";
  position:absolute;
  top:-1px;
  left:15%;
  right:15%;
  height:1px;
  background:linear-gradient(90deg, transparent, var(--sodium), transparent);
  opacity:0.15;
  pointer-events:none;
}

.hero::after{display:none;}

.hero h1 em{position:relative;}
.hero h1 em::after{
  content:"";
  position:absolute;
  bottom:2px;left:-4px;right:-4px;
  height:3px;
  background:var(--led);
  opacity:0.3;
  border-radius:2px;
}

.wrap{max-width:1180px; margin:0 auto; padding:0 32px; position:relative; z-index:1;}

a{color:inherit;}

.eyebrow{
  font-family:var(--mono);
  font-size:12.5px;
  letter-spacing:0.14em;
  text-transform:uppercase;
  color:var(--led);
  display:flex;
  align-items:center;
  gap:10px;
  margin-bottom:18px;
}
.eyebrow::before{
  content:"";
  width:16px;
  height:1px;
  background:var(--led);
  display:inline-block;
}
.eyebrow.amber{color:var(--sodium);}
.eyebrow.amber::before{background:var(--sodium);}

header{
  position:fixed;
  top:0; left:0; right:0;
  z-index:100;
  backdrop-filter:blur(14px);
  background:rgba(10,14,23,0.72);
  border-bottom:1px solid var(--line);
}
nav{
  max-width:1180px;
  margin:0 auto;
  padding:18px 32px;
  display:flex;
  align-items:center;
  justify-content:space-between;
}
.logo{
  font-family:var(--mono);
  font-weight:600;
  font-size:15px;
  letter-spacing:0.06em;
  display:flex;
  align-items:center;
  gap:9px;
}
.logo .dot{
  width:8px; height:8px;
  border-radius:50%;
  background:var(--led);
  box-shadow:0 0 10px 2px var(--led-soft);
}
.nav-links{
  display:flex;
  gap:34px;
  font-size:14px;
  color:var(--ink-dim);
}
.nav-links a{text-decoration:none; transition:color .2s;}
.nav-links a:hover{color:var(--ink);}
.nav-cta{
  font-family:var(--mono);
  font-size:13px;
  padding:9px 18px;
  border:1px solid var(--led);
  border-radius:999px;
  color:var(--led);
  text-decoration:none;
  transition:all .2s;
  white-space:nowrap;
}
.nav-cta:hover{opacity:0.8;}
:global(.cta-msg){font-family:var(--mono); font-size:12.5px; color:var(--good); min-height:18px;}

.hero{
  padding:144px 0 100px;
  position:relative;
}
.hero-grid{
  display:grid;
  grid-template-columns:1fr 1.1fr;
  gap:60px;
  align-items:center;
}
.hero-text{min-width:0;}
.hero h1{
  font-family:var(--font-display);
  font-weight:600;
  font-size:clamp(36px, 5.4vw, 64px);
  line-height:1.08;
  letter-spacing:-0.01em;
  margin-bottom:26px;
}
.hero h1 em{
  font-style:italic;
  color:var(--led);
}
.hero p.lede{
  font-size:18px;
  color:var(--ink-dim);
  max-width:640px;
  margin-bottom:38px;
}
.hero p.lede b{color:var(--ink); font-weight:500;}

.btn-row{display:flex; gap:16px; flex-wrap:wrap; margin-bottom:20px;}

.hero-globe{
  min-width:0;
  position:relative;
  display:flex;
  align-items:center;
  justify-content:center;
}
.hero-globe::before{
  content:"";
  position:absolute;
  width:100%;
  padding-bottom:100%;
  max-width:520px;
  border-radius:50%;
  background:radial-gradient(circle, rgba(79,180,232,0.15) 0%, rgba(232,149,46,0.04) 40%, transparent 70%);
  pointer-events:none;
  z-index:-1;
}
.hero-globe{
  width:100%;
  aspect-ratio:1;
}
.hero-globe :global(.globe-container){width:100%;height:100%;}
.globe-legend{
  position:absolute;
  bottom:24px;
  right:32px;
  z-index:10;
  display:flex;
  flex-direction:column;
  align-items:flex-end;
  gap:6px;
  pointer-events:none;
}
.gl-legend-item{
  display:flex;
  align-items:center;
  gap:8px;
  font-family:var(--mono);
  font-size:10px;
  color:var(--ink-faint);
  line-height:1;
  letter-spacing:0.03em;
  text-shadow:0 1px 6px rgba(0,0,0,0.8);
}

.gl-swatch{
  width:7px;height:7px;
  border-radius:50%;
  flex-shrink:0;
  order:1;
}
.gl-swatch.bortle-9{background:rgb(255,50,10);box-shadow:0 0 8px rgb(255,50,10);}
.gl-swatch.bortle-7{background:rgb(230,150,30);box-shadow:0 0 6px rgb(230,150,30);}
.gl-swatch.bortle-5{background:rgb(180,200,40);box-shadow:0 0 5px rgb(180,200,40);}
.gl-swatch.bortle-3{background:rgb(30,130,160);box-shadow:0 0 5px rgb(30,130,160);}
.gl-swatch.bortle-1{background:rgb(10,50,100);box-shadow:0 0 5px rgb(10,50,100);}
.btn{
  font-family:var(--mono);
  font-size:13.5px;
  letter-spacing:0.02em;
  padding:14px 24px;
  border-radius:999px;
  text-decoration:none;
  display:inline-flex;
  align-items:center;
  gap:8px;
  transition:all .2s;
}
.btn-primary{
  background:var(--led);
  color:#06111c;
  font-weight:600;
  border:1px solid var(--led);
}
.btn-primary:hover{background:#6ec3ee; transform:translateY(-1px);}
.btn-ghost{
  border:1px solid var(--line);
  color:var(--ink-dim);
}
.btn-ghost:hover{border-color:var(--ink-faint); color:var(--ink);}

.chart-card{
  background:var(--bg-panel);
  border:1px solid var(--line);
  border-radius:var(--radius);
  padding:36px 36px 20px;
}
.chart-top{
  display:flex;
  justify-content:space-between;
  align-items:flex-start;
  flex-wrap:wrap;
  gap:20px;
  margin-bottom:8px;
}
.chart-title{
  font-family:var(--mono);
  font-size:12.5px;
  color:var(--ink-faint);
  text-transform:uppercase;
  letter-spacing:0.1em;
}
.chart-legend{
  display:flex;
  gap:24px;
  font-family:var(--mono);
  font-size:12.5px;
}
.legend-item{display:flex; align-items:center; gap:8px; color:var(--ink-dim);}
.legend-swatch{width:14px; height:2px; border-radius:2px;}
.legend-swatch.led{background:var(--led);}
.legend-swatch.sodium{background:var(--sodium); }

.chart-svg{width:100%; height:auto; display:block;}
.chart-svg .chart-glow{opacity:0; transition:opacity 1.5s ease 1s;}
:global(.chart-svg.revealed .chart-glow){opacity:0.6;}
.line-sodium{
  fill:none; stroke:var(--sodium); stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round;
  stroke-dasharray:1; stroke-dashoffset:1;
  transition:stroke-dashoffset 1.8s cubic-bezier(.22,.9,.3,1) .15s;
}
.line-led{
  fill:none; stroke:var(--led); stroke-width:3; stroke-linecap:round; stroke-linejoin:round;
  stroke-dasharray:1; stroke-dashoffset:1;
  transition:stroke-dashoffset 2.1s cubic-bezier(.22,.9,.3,1) .5s;
}
:global(.chart-svg.revealed .line-sodium), :global(.chart-svg.revealed .line-led){stroke-dashoffset:0;}
.gap-fill{fill:var(--led); opacity:0; transition:opacity 1.4s ease 1.4s;}
:global(.chart-svg.revealed .gap-fill){opacity:0.08;}
.gap-label{opacity:0; transition:opacity .8s ease 1.9s;}
:global(.chart-svg.revealed .gap-label){opacity:1;}
.axis-text{font-family:var(--mono); font-size:11px; fill:var(--ink-faint);}
.chart-annot{font-family:var(--mono); font-size:12px; fill:var(--ink-dim);}
.chart-annot.led-a{fill:var(--led);}
.chart-annot.sodium-a{fill:var(--sodium);}
.gridline{stroke:var(--line); stroke-width:1;}

.chart-foot{
  display:flex;
  justify-content:space-between;
  font-family:var(--mono);
  font-size:11.5px;
  color:var(--ink-faint);
  padding:14px 2px 10px;
  border-top:1px solid var(--line);
  margin-top:6px;
  flex-wrap:wrap;
  gap:8px;
}

section{
  padding:110px 0;
  border-top:1px solid var(--line);
  position:relative;
}
.sec-head{max-width:640px; margin-bottom:56px;}
.sec-head h2{
  font-family:var(--font-display);
  font-weight:600;
  font-size:clamp(28px, 3.4vw, 42px);
  line-height:1.15;
  margin-bottom:20px;
}
.sec-head p{color:var(--ink-dim); font-size:16.5px; max-width:560px;}

.reveal{opacity:0; transform:translateY(22px); transition:opacity .8s ease, transform .8s ease;}
.reveal.in{opacity:1; transform:translateY(0);}

.spectrum-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:64px;
  align-items:center;
}
.spectrum-copy p{color:var(--ink-dim); margin-bottom:18px; font-size:15.5px;}
.spectrum-copy p b{color:var(--ink); font-weight:500;}
.spectrum-visual{
  background:var(--bg-panel);
  border:1px solid var(--line);
  border-radius:var(--radius);
  padding:30px 26px 26px;
}
.spec-bar-wrap{position:relative; margin:44px 4px 30px;}
.spec-bar{
  height:34px;
  border-radius:6px;
  background:linear-gradient(90deg,
    #6a1fd6 0%, #4b3dea 12%, #2f7fe8 24%, #26b0e0 36%,
    #2fcf9e 50%, #7fd94a 62%, #d6d34a 74%, #e89a2e 86%, #d64d33 100%);
}
.spec-window{
  position:absolute;
  top:-8px; bottom:-8px;
  left:37.5%; right:0;
  border:1px dashed rgba(237,240,247,0.4);
  border-left:1px dashed rgba(237,240,247,0.4);
  background:repeating-linear-gradient(115deg, rgba(237,240,247,0.05) 0 8px, rgba(237,240,247,0.1) 8px 16px);
  border-radius:0 6px 6px 0;
}
.spec-marker{position:absolute; top:-30px; bottom:-16px; width:0; border-left:2px solid var(--ink);}
.spec-marker.sodium{border-color:var(--sodium); left:65.3%;}
.spec-marker.led{border-color:var(--led); left:21.9%;}
.spec-marker .lbl{
  position:absolute; top:-28px; left:0; transform:translateX(-50%);
  font-family:var(--mono); font-size:10.5px; white-space:nowrap; color:var(--ink-dim);
}
.spec-marker.sodium .lbl{color:var(--sodium);}
.spec-marker.led .lbl{color:var(--led);}
.spec-caption{
  display:flex; justify-content:space-between;
  font-family:var(--mono); font-size:10.5px; color:var(--ink-faint); margin-top:8px;
}
.spec-note{
  margin-top:26px; padding-top:20px; border-top:1px solid var(--line);
  font-family:var(--mono); font-size:12px; color:var(--ink-faint); line-height:1.7;
}

.gap-stats{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:1px;
  background:var(--line);
  border:1px solid var(--line);
  border-radius:var(--radius);
  overflow:hidden;
  margin-bottom:44px;
}
.stat-block{background:var(--bg-panel); padding:40px 36px;}
.stat-block .num{
  font-family:var(--font-display);
  font-weight:600;
  font-size:clamp(48px,7vw,84px);
  line-height:1;
  margin-bottom:14px;
}
.stat-block.led .num{color:var(--led);}
.stat-block.sodium .num{color:var(--sodium); opacity:0.85;}
.stat-block .stat-label{
  font-family:var(--mono); font-size:12.5px; color:var(--ink-dim);
  text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;
}
.stat-block .stat-sub{font-size:13.5px; color:var(--ink-faint);}
.gap-note{
  font-size:15.5px; color:var(--ink-dim); max-width:640px; line-height:1.75;
}
.gap-note b{color:var(--ink); font-weight:500;}
.cite{font-family:var(--mono); font-size:12px; color:var(--ink-faint); margin-top:22px;}
:global(.cite a){color:var(--ink-faint); text-decoration:underline; text-underline-offset:3px;}

.pipeline-svg{width:100%; height:auto; margin:20px 0 8px;}
.pl-node{fill:var(--bg-panel-2); stroke:var(--line);}
.pl-node.in-a{stroke:var(--sodium);}
.pl-node.in-b{stroke:var(--led);}
.pl-node.core{stroke:var(--ink-faint); fill:var(--bg-panel);}
.pl-label{font-family:var(--mono); font-size:12.5px; fill:var(--ink); text-transform:uppercase; letter-spacing:0.04em;}
.pl-sub{font-family:var(--sans); font-size:11px; fill:var(--ink-faint);}
.pl-line{fill:none; stroke-width:1.6;}
.pl-line.a{stroke:var(--sodium);}
.pl-line.b{stroke:var(--led);}
.pl-line.out{stroke:var(--ink-faint);}

.step-list{
  display:grid;
  grid-template-columns:repeat(3, 1fr);
  gap:28px;
  margin-top:52px;
}
.step{border-top:1px solid var(--line); padding-top:18px;}
.step .step-n{font-family:var(--mono); font-size:12px; color:var(--ink-faint); margin-bottom:12px; display:flex; align-items:center; gap:8px;}
.step .step-n::before{content:""; width:5px; height:5px; border-radius:50%; display:inline-block;}
.step:nth-child(1) .step-n::before{background:var(--led);box-shadow:0 0 6px var(--led);}
.step:nth-child(2) .step-n::before{background:var(--sodium);box-shadow:0 0 6px var(--sodium);}
.step:nth-child(3) .step-n::before{background:var(--led);box-shadow:0 0 6px var(--led);}
.step h3{font-family:var(--sans); font-weight:600; font-size:16px; margin-bottom:10px;}
.step p{font-size:14.5px; color:var(--ink-dim);}

.audience-grid{
  display:grid;
  grid-template-columns:repeat(3, 1fr);
  gap:1px;
  background:var(--line);
  border:1px solid var(--line);
  border-radius:var(--radius);
  overflow:hidden;
}
.aud-card{
  background:var(--bg-panel);
  padding:38px 30px;
  transition:all .3s ease;
  position:relative;
}
.aud-card:hover{
  background:var(--bg-panel-2);
  transform:translateY(-4px);
  box-shadow:0 8px 32px rgba(0,0,0,0.3);
}
.aud-mark{
  width:34px; height:34px;
  border-radius:8px;
  display:flex; align-items:center; justify-content:center;
  margin-bottom:22px;
  font-family:var(--font-display); font-weight:600; font-size:19px; font-style:italic;
  border:1px solid var(--line);
  transition:all .3s ease;
}
.aud-card:nth-child(2) .aud-mark{color:var(--sodium);}
.aud-card .aud-mark{
  color:var(--led);
}
.aud-card:hover .aud-mark{
  border-color:var(--led);
  box-shadow:0 0 20px var(--led-soft);
  background:var(--led-soft);
}
.aud-card:nth-child(2):hover .aud-mark{
  border-color:var(--sodium);
  box-shadow:0 0 20px var(--sodium-soft);
  background:var(--sodium-soft);
}
.aud-card h3{font-size:17px; font-weight:600; margin-bottom:12px;}
.aud-card p{font-size:14.5px; color:var(--ink-dim);}

.site-cards{display:flex; flex-direction:column; gap:14px; margin-top:48px;}
.site-card{
  background:var(--bg-panel);
  border:1px solid var(--line);
  border-radius:12px;
  padding:22px 26px;
  display:grid;
  grid-template-columns:1.4fr 0.9fr 1fr 1.2fr auto;
  align-items:center;
  gap:24px;
  transition:all .3s ease;
}
.site-card:hover{
  border-color:var(--ink-faint);
  transform:translateX(3px);
  box-shadow:0 4px 20px rgba(0,0,0,0.2);
}
.site-name{font-weight:600; font-size:15px; margin-bottom:4px;}
.site-loc{font-family:var(--mono); font-size:11.5px; color:var(--ink-faint);}
.site-metric .m-label{font-family:var(--mono); font-size:10.5px; color:var(--ink-faint); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:4px;}
.site-metric .m-val{font-family:var(--mono); font-size:14px;}
.spark{display:block;}
.badge{
  font-family:var(--mono); font-size:11px; letter-spacing:0.05em;
  padding:6px 12px; border-radius:999px; text-transform:uppercase;
  justify-self:end; white-space:nowrap;
}
.badge.nominal{background:rgba(95,207,154,0.12); color:var(--good);}
.badge.watch{background:var(--sodium-soft); color:var(--sodium);}
.badge.exceeded{background:var(--alert-soft); color:var(--alert);}

.cta-section{
  padding:120px 0 60px;
  text-align:center;
  border-top:1px solid var(--line);
}
.cta-section h2{
  font-family:var(--font-display); font-weight:600;
  font-size:clamp(30px,4.4vw,50px);
  max-width:680px; margin:0 auto 20px;
  line-height:1.15;
}
.cta-section p{color:var(--ink-dim); max-width:480px; margin:0 auto 40px;}
.cta-form{
  display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-bottom:18px;
}
.cta-form input{
  background:var(--bg-panel);
  border:1px solid var(--line);
  color:var(--ink);
  font-family:var(--sans);
  font-size:14.5px;
  padding:14px 18px;
  border-radius:999px;
  width:300px;
  max-width:70vw;
}
.cta-form input:focus{outline:2px solid var(--led); outline-offset:2px; border-color:var(--led);}
.cta-form button{
  font-family:var(--mono); font-size:13.5px; font-weight:600;
  background:var(--sodium); color:#0a0e17; border:none;
  padding:14px 26px; border-radius:999px; cursor:pointer; transition:background .2s;
}
.cta-form button:hover{background:#f0b050;}

footer{
  border-top:1px solid var(--line);
  padding:36px 0 50px;
}
.foot-row{
  display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;
}
.foot-links{display:flex; gap:26px; font-size:13.5px; color:var(--ink-dim);}
.foot-links a{text-decoration:none;}
.foot-links a:hover{color:var(--sodium);}
.foot-fine{font-family:var(--mono); font-size:11px; color:var(--ink-faint); margin-top:24px; line-height:1.8;}

@media (max-width:1000px){
  .hero-grid{grid-template-columns:1fr; gap:40px;}
  .hero-globe{max-width:420px; max-height:420px; margin:0 auto;}
}

@media (max-width:860px){
  .nav-links{display:none;}
  .spectrum-grid{grid-template-columns:1fr; gap:36px;}
  .gap-stats{grid-template-columns:1fr;}
  .step-list{grid-template-columns:1fr;}
  .audience-grid{grid-template-columns:1fr;}
  .site-card{grid-template-columns:1fr 1fr; row-gap:14px;}
  .site-card .spark-cell{display:none;}
  .badge{justify-self:start;}
}

@media (prefers-reduced-motion:reduce){
  .reveal{opacity:1 !important; transform:none !important; transition:none !important;}
  .line-sodium,.line-led,.gap-fill,.gap-label{transition:none !important; stroke-dashoffset:0 !important; opacity:1 !important;}
}
</style>

<div id="landing-page">
<div class="scroll-bar" style="transform:scaleX({scrollPct})"></div>
<header>
  <nav>
    <div class="logo"><span class="dot"></span>DUSKMETER</div>
    <div class="nav-links">
      <a href="#blindspot">The Blind Spot</a>
      <a href="#gap">The Gap</a>
      <a href="#how">How It Works</a>
      <a href="#who">Who It's For</a>
      <a href="#alerts">Alerts</a>
    </div>
    <a class="nav-cta" href="/dashboard">Explore Dashboard →</a>
  </nav>
</header>

<main>

  <!-- HERO -->
  <section class="hero" style="border-top:none; padding-top:144px;">
    <div class="wrap">
      <div class="hero-grid">
        <div class="hero-text reveal in">
          <div class="eyebrow">GROUND-TRUTH LIGHT POLLUTION MAPPING</div>
          <h1>The satellite says your sky is dark. <em>It's wrong.</em></h1>
          <p class="lede">Public light pollution maps rely on a sensor calibrated for old orange sodium lamps — not for modern LEDs. Duskmeter corrects that blind spot by combining satellite data with on-the-ground observations to calculate <b>the actual brightness</b> of your night sky.</p>
          <div class="btn-row">
            <a class="btn btn-primary" href="/dashboard">Explore Dashboard →</a>
            <a class="btn btn-ghost" href="#blindspot">Read the science</a>
          </div>
        </div>

        <div class="hero-globe reveal in">
          <Globe />
        </div>
      </div>

      <div class="chart-card reveal in" style="margin-top:60px;">
        <div class="chart-top">
          <div class="chart-title">Sky brightness index · 2011 baseline = 100</div>
          <div class="chart-legend">
            <div class="legend-item"><span class="legend-swatch sodium"></span>Satellite-reported</div>
            <div class="legend-item"><span class="legend-swatch led"></span>Ground-truth (Kyba et al., 2023)</div>
          </div>
        </div>

        <svg class="chart-svg" use:revealSvg viewBox="0 0 900 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chart showing sky brightness rising 9.6 percent per year according to ground observations, versus about 2 percent per year according to satellite data, from 2011 to 2022.">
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

          <line class="gridline" x1="60" y1="360" x2="860" y2="360"></line>
          <line class="gridline" x1="60" y1="270" x2="860" y2="270"></line>
          <line class="gridline" x1="60" y1="180" x2="860" y2="180"></line>
          <line class="gridline" x1="60" y1="90" x2="860" y2="90"></line>

          <path class="gap-fill" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38
                  L860,314.7 L787.3,319.3 L714.5,323.7 L641.8,328.1 L569.1,332.3 L496.4,336.5 L423.6,340.6 L350.9,344.7 L278.2,348.6 L205.5,352.5 L132.7,356.3 L60,360 Z"></path>

          <path class="line-sodium" pathLength="1" d="M60,360 L132.7,356.3 L205.5,352.5 L278.2,348.6 L350.9,344.7 L423.6,340.6 L496.4,336.5 L569.1,332.3 L641.8,328.1 L714.5,323.7 L787.3,319.3 L860,314.7" filter="url(#glow-sodium)"></path>

          <path class="line-led" pathLength="1" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38" filter="url(#glow-led)"></path>

          <path class="chart-glow" d="M60,360 L132.7,342.1 L205.5,322.6 L278.2,301.1 L350.9,277.6 L423.6,251.8 L496.4,223.6 L569.1,192.6 L641.8,158.6 L714.5,121.4 L787.3,80.4 L860,38" fill="none" stroke="var(--led)" stroke-width="12" stroke-linecap="round" filter="url(#glow-led)"></path>

          <circle cx="860" cy="314.7" r="4" fill="#0a0e17" stroke="var(--sodium)" stroke-width="2">
            <animate attributeName="r" values="4;6;4" dur="3s" repeatCount="indefinite" begin="2s"/>
          </circle>
          <circle cx="860" cy="38" r="4.5" fill="#0a0e17" stroke="var(--led)" stroke-width="2.5">
            <animate attributeName="r" values="4.5;7;4.5" dur="3s" repeatCount="indefinite" begin="2s"/>
          </circle>

          <text class="chart-annot sodium-a" x="855" y="296" text-anchor="end">~2%/yr — satellite estimate</text>
          <text class="chart-annot led-a" x="560" y="150">9.6%/yr — ground truth</text>
          <text class="gap-label chart-annot" x="300" y="310" fill="var(--ink-dim)">THE GAP →</text>
          <text class="gap-label chart-annot led-a" x="300" y="295" font-size="9">light the satellite misses</text>

          <text class="axis-text" x="60" y="382">2011</text>
          <text class="axis-text" x="278" y="382">2014</text>
          <text class="axis-text" x="496" y="382">2017</text>
          <text class="axis-text" x="714" y="382">2020</text>
          <text class="axis-text" x="838" y="382">2022</text>
        </svg>

        <div class="chart-foot">
          <span>Illustrative curve built from published annual growth rates</span>
          <span>Source: Kyba, Altıntaş, Walker &amp; Newhouse, <i>Science</i> (2023)</span>
        </div>
      </div>
    </div>
    <div class="globe-legend">
      <span class="gl-legend-item"><span class="gl-swatch bortle-9"></span>Bortle&nbsp;9&nbsp;— severely polluted</span>
      <span class="gl-legend-item"><span class="gl-swatch bortle-7"></span>Bortle&nbsp;7&nbsp;— suburban glow</span>
      <span class="gl-legend-item"><span class="gl-swatch bortle-5"></span>Bortle&nbsp;5&nbsp;— suburban transition</span>
      <span class="gl-legend-item"><span class="gl-swatch bortle-3"></span>Bortle&nbsp;3&nbsp;— rural sky</span>
      <span class="gl-legend-item"><span class="gl-swatch bortle-1"></span>Bortle&nbsp;1&nbsp;— pristine dark</span>
    </div>
  </section>

  <!-- BLIND SPOT -->
  <section id="blindspot">
    <div class="wrap">
      <div class="sec-head reveal" use:reveal>
        <div class="eyebrow">THE BLIND SPOT</div>
        <h2>VIIRS was built to see light. Not this light.</h2>
      </div>

      <div class="spectrum-grid reveal" use:reveal>
        <div class="spectrum-copy">
          <p>The VIIRS Day/Night Band — the sensor behind nearly every light pollution map in circulation, including NOAA's — reads brightness most reliably between roughly <b>500 and 900 nanometers</b>.</p>
          <p>Old high-pressure sodium streetlights emit almost all of their output right inside that window, centered near 589nm. The satellite sees them clearly. But the white, blue-rich LEDs that have replaced sodium across most of the world push a large share of their output <b>below 500nm</b> — largely outside what the sensor registers at all.</p>
          <p>Blue light doesn't just go uncounted, either: it scatters through the atmosphere far more efficiently than sodium's amber ever did. The wavelength doing the most to actually brighten the sky is the one the satellite is worst at measuring.</p>
        </div>

        <div class="spectrum-visual">
          <div class="spec-bar-wrap">
            <div class="spec-marker led"><span class="lbl">LED peak · ~450nm<br>outside window</span></div>
            <div class="spec-marker sodium"><span class="lbl">Sodium · 589nm<br>inside window</span></div>
            <div class="spec-bar"></div>
            <div class="spec-window"></div>
          </div>
          <div class="spec-caption"><span>380nm</span><span>visible spectrum</span><span>700nm</span></div>
          <div class="spec-note">SATELLITE SENSITIVITY WINDOW ≈ 500–900NM — shaded region continues past visible red into near-infrared, but stops short of most LED blue emission entirely.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- THE GAP -->
  <section id="gap">
    <div class="wrap">
      <div class="sec-head reveal" use:reveal>
        <div class="eyebrow amber">THE GAP, MEASURED</div>
        <h2>9.6% a year, not 2%.</h2>
      </div>

      <div class="gap-stats reveal" use:reveal>
        <div class="stat-block led">
          <div class="stat-label">Ground-truth trend</div>
          <div class="num">9.6%</div>
          <div class="stat-sub">per year, 2011–2022 · Kyba et al., 2023</div>
        </div>
        <div class="stat-block sodium">
          <div class="stat-label">Satellite-only trend</div>
          <div class="num">~2%</div>
          <div class="stat-sub">per year, same period · prior remote-sensing estimates</div>
        </div>
      </div>

      <p class="gap-note reveal" use:reveal>In 2023, Christopher Kyba and colleagues published a study in <i>Science</i> built from more than 51,000 citizen-scientist star counts, collected worldwide from 2011 to 2022. Converted into a global trend, the loss of visible stars they recorded works out to a <b>9.6% annual increase in sky brightness</b> — nearly five times the roughly 2% yearly growth that satellite-only estimates had shown for the same stretch. At that rate, a child who could count 250 stars the night they were born would grow up seeing fewer than 100, from the same spot, by their eighteenth birthday.</p>
      <p class="gap-note reveal" style="margin-top:16px;" use:reveal>That's the distance between what the satellite reports and what people are actually losing. Duskmeter exists to close it — site by site, not just globally.</p>

      <div class="cite reveal" use:reveal>Kyba, C.C.M., Altıntaş, Y.Ö., Walker, C.E. &amp; Newhouse, M. "Citizen scientists report global rapid reductions in the visibility of stars from 2011 to 2022." <i>Science</i> 379, 265–268 (2023). DOI: 10.1126/science.abq7781</div>
    </div>
  </section>

  <!-- HOW IT WORKS -->
  <section id="how">
    <div class="wrap">
      <div class="sec-head reveal" use:reveal>
        <div class="eyebrow">HOW IT WORKS</div>
        <h2>Two inputs. One corrected number.</h2>
        <p>Duskmeter doesn't replace either data source — it holds both against each other, per site, and refuses to let them quietly disagree.</p>
      </div>

      <svg class="pipeline-svg reveal" use:reveal viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram showing satellite radiance and ground-truth reports feeding into a fusion engine, which outputs a corrected estimate and threshold alerts.">
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--ink-faint)"></path></marker>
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

        <rect class="pl-node in-a" x="650" y="28" width="215" height="60" rx="10" style="stroke:var(--led);"></rect>
        <text class="pl-label" x="670" y="54">Corrected estimate</text>
        <text class="pl-sub" x="670" y="72">Per site, gap-adjusted</text>

        <rect class="pl-node in-b" x="650" y="212" width="215" height="60" rx="10" style="stroke:var(--alert);"></rect>
        <text class="pl-label" x="670" y="238">Threshold alerts</text>
        <text class="pl-sub" x="670" y="256">When a site nears its limit</text>
      </svg>

      <div class="step-list">
        <div class="step reveal" use:reveal>
          <div class="step-n">01</div>
          <h3>Track satellite radiance</h3>
          <p>The same VIIRS baseline everyone already uses, logged per site over time — the record that's currently taken at face value.</p>
        </div>
        <div class="step reveal" use:reveal>
          <div class="step-n">02</div>
          <h3>Track ground-truth reports</h3>
          <p>Sky quality meter readings, citizen star counts, and steward logs, tied to the same sites over the same time window.</p>
        </div>
        <div class="step reveal" use:reveal>
          <div class="step-n">03</div>
          <h3>Fuse into a corrected estimate</h3>
          <p>Where the two disagree, Duskmeter doesn't average quietly. It weights toward ground truth as it accumulates, flags the divergence, and alerts sites nearing a meaningful threshold.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- WHO IT'S FOR -->
  <section id="who">
    <div class="wrap">
      <div class="sec-head reveal" use:reveal>
        <div class="eyebrow">WHO IT'S FOR</div>
        <h2>Built for people who already know not to trust the satellite alone.</h2>
      </div>

      <div class="audience-grid reveal" use:reveal>
        <div class="aud-card">
          <div class="aud-mark">A</div>
          <h3>Astronomers &amp; observatories</h3>
          <p>See corrected sky brightness at your own site, so you know when ambient skyglow — not just weather — is what's degrading a night's data.</p>
        </div>
        <div class="aud-card">
          <div class="aud-mark">D</div>
          <h3>Dark-sky park stewards</h3>
          <p>Defensible, ground-truthed brightness trends for certification and re-certification, without hand-correcting satellite numbers yourself.</p>
        </div>
        <div class="aud-card">
          <div class="aud-mark">R</div>
          <h3>Researchers</h3>
          <p>Skip the manual step of caveating VIIRS data against a citizen-science cross-reference — every site here already carries both.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ALERTS -->
  <section id="alerts">
    <div class="wrap">
      <div class="sec-head reveal" use:reveal>
        <div class="eyebrow amber">MONITORING</div>
        <h2>Know before the threshold, not after.</h2>
        <p>Every tracked site carries a live status. When the corrected trend closes in on a meaningful brightness limit, the alert goes out before it's crossed — not in next year's satellite pass.</p>
      </div>

      <div class="site-cards reveal" use:reveal>
        <div class="site-card">
          <div>
            <div class="site-name">Site 014 — Alpine Ridge Observatory</div>
            <div class="site-loc">39.4°N · elev. 2,340m</div>
          </div>
          <div class="site-metric"><div class="m-label">Satellite trend</div><div class="m-val" style="color:var(--sodium);">+1.8%/yr</div></div>
          <div class="site-metric"><div class="m-label">Corrected trend</div><div class="m-val" style="color:var(--led);">+6.4%/yr</div></div>
          <div class="spark-cell">
            <svg class="spark" width="120" height="30" viewBox="0 0 120 30"><polyline points="0,26 20,22 40,20 60,15 80,11 100,6 120,3" fill="none" stroke="var(--led)" stroke-width="2"></polyline></svg>
          </div>
          <div class="badge watch">Watch</div>
        </div>

        <div class="site-card">
          <div>
            <div class="site-name">Site 027 — Cinder Hollow Dark-Sky Park</div>
            <div class="site-loc">41.1°N · certified 2019</div>
          </div>
          <div class="site-metric"><div class="m-label">Satellite trend</div><div class="m-val" style="color:var(--sodium);">+2.1%/yr</div></div>
          <div class="site-metric"><div class="m-label">Corrected trend</div><div class="m-val" style="color:var(--alert);">+11.2%/yr</div></div>
          <div class="spark-cell">
            <svg class="spark" width="120" height="30" viewBox="0 0 120 30"><polyline points="0,27 20,24 40,19 60,16 80,9 100,4 120,1" fill="none" stroke="var(--alert)" stroke-width="2"></polyline></svg>
          </div>
          <div class="badge exceeded">Threshold exceeded</div>
        </div>

        <div class="site-card">
          <div>
            <div class="site-name">Site 041 — Mesa Verde Research Station</div>
            <div class="site-loc">37.2°N · long-baseline</div>
          </div>
          <div class="site-metric"><div class="m-label">Satellite trend</div><div class="m-val" style="color:var(--sodium);">+1.4%/yr</div></div>
          <div class="site-metric"><div class="m-label">Corrected trend</div><div class="m-val" style="color:var(--good);">+2.0%/yr</div></div>
          <div class="spark-cell">
            <svg class="spark" width="120" height="30" viewBox="0 0 120 30"><polyline points="0,20 20,19 40,20 60,18 80,17 100,16 120,15" fill="none" stroke="var(--good)" stroke-width="2"></polyline></svg>
          </div>
          <div class="badge nominal">Nominal</div>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section id="access" class="cta-section">
    <div class="wrap">
      <h2 class="reveal" use:reveal>The gap isn't closing on its own.</h2>
      <p class="reveal" use:reveal>Duskmeter is in early build. Sign up and we'll reach out when the first sites go live — no spam, just launch updates.</p>
      <form class="cta-form reveal" use:reveal onsubmit={handleSubmit}>
        <input type="email" required placeholder="you@observatory.org" aria-label="Email address" />
        <button type="submit">Request Early Access</button>
      </form>
      {#if ctaMsg}
        <div class="cta-msg">{ctaMsg}</div>
      {/if}
    </div>
  </section>

</main>

<footer>
  <div class="wrap">
    <div class="foot-row">
      <div class="logo"><span class="dot"></span>DUSKMETER</div>
      <div class="foot-links">
        <a href="#blindspot">The Blind Spot</a>
        <a href="#how">How It Works</a>
        <a role="link" aria-disabled="true">GitHub</a>
        <a role="link" aria-disabled="true">Contact</a>
      </div>
    </div>
    <div class="foot-fine">GROUND-TRUTH TREND CITED FROM: KYBA ET AL., "CITIZEN SCIENTISTS REPORT GLOBAL RAPID REDUCTIONS IN THE VISIBILITY OF STARS FROM 2011 TO 2022," SCIENCE 379, 265–268 (2023). SATELLITE SENSITIVITY FIGURES REFER TO THE SUOMI NPP / NOAA-20 VIIRS DAY/NIGHT BAND. SITE DATA SHOWN IN THE MONITORING SECTION IS ILLUSTRATIVE.</div>
  </div>
</footer>
</div>
