<script lang="ts">
  let {
    dotColor = "var(--page-led)",
    glowColor = "var(--page-led-soft)",
    size = "md",
    class: className = "",
    href,
  }: {
    dotColor?: string;
    glowColor?: string;
    size?: "sm" | "md" | "lg";
    class?: string;
    href?: string;
  } = $props();

  const sizes = {
    sm: { dot: "w-1.5 h-1.5", text: "text-[13px] font-semibold tracking-[0.06em]" },
    md: { dot: "w-2 h-2", text: "text-[15px] font-semibold tracking-[0.06em]" },
    lg: { dot: "w-3 h-3", text: "text-xl font-bold tracking-tight" },
  };
  const s = sizes[size];
</script>

{#snippet content()}
  <div class="font-mono flex items-center gap-[9px] {s.text} {className}">
    <span class="{s.dot} rounded-full" style="background:{dotColor};box-shadow:0 0 10px 2px {glowColor}"></span>
    DUSKMETER
  </div>
{/snippet}

{#if href}
  <a {href} class="no-underline hover:no-underline block opacity-80 hover:opacity-100 transition-opacity duration-150">{@render content()}</a>
{:else}
  {@render content()}
{/if}
