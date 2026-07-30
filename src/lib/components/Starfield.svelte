<script lang="ts">
  import { onMount } from "svelte";

  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;

  interface Star {
    x: number; y: number; r: number;
    baseAlpha: number;
    twinkleSpeed: number; twinklePhase: number;
    color: string;
    glow: boolean;
  }

  let stars: Star[] = [];
  let w: number, h: number, scale: number;
  let animId = 0;

  function init() {
    scale = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * scale;
    canvas.height = h * scale;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx = canvas.getContext("2d")!;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const colors = [
      "rgba(237,240,247,",     // white
      "rgba(200,215,250,",     // blue-white
      "rgba(255,240,200,",     // warm white
      "rgba(79,180,232,",      // sodium blue
      "rgba(253,200,30,",      // led yellow
    ];

    stars = [];
    const count = Math.min(360, Math.round(w * h / 4000));

    for (let i = 0; i < count; i++) {
      const r = Math.random() < 0.65
        ? 0.7 + Math.random() * 1.0
        : 1.3 + Math.random() * 1.7;
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r,
        baseAlpha: 0.25 + Math.random() * 0.65,
        twinkleSpeed: 0.4 + Math.random() * 2.5,
        twinklePhase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        glow: r > 1.7 && Math.random() > 0.3,
      });
    }
  }

  function draw(time: number) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * s.twinkleSpeed * 0.001 + s.twinklePhase));
      const a = s.baseAlpha * pulse;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + Math.min(1, a) + ")";
      ctx.fill();

      if (s.glow && a > 0.35) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = s.color + (a * 0.12) + ")";
        ctx.fill();
      }
    }

    animId = requestAnimationFrame(draw);
  }

  function resize() {
    if (animId) cancelAnimationFrame(animId);
    init();
    animId = requestAnimationFrame(draw);
  }

  onMount(() => {
    init();
    animId = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  });
</script>

<canvas bind:this={canvas} class="fixed inset-0 pointer-events-none z-0 opacity-35" style="background:radial-gradient(ellipse 70% 55% at 25% 20%, rgba(79,180,232,0.06) 0%, transparent 65%),radial-gradient(ellipse 50% 50% at 75% 80%, rgba(253,200,30,0.04) 0%, transparent 55%)" role="presentation"></canvas>
