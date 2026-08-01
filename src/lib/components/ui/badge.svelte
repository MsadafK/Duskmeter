<script lang="ts">
  import type { Snippet } from "svelte";
  let { variant = "default", class: className = "", children, ...rest }: {
    variant?: "default" | "stable" | "watch" | "critical" | "outline" | "page-watch" | "page-exceeded" | "page-nominal";
    class?: string; children?: Snippet; [key: string]: any;
  } = $props();

  const v: Record<string, string> = {
    default: "bg-accent-glow text-accent",
    stable: "bg-stable/15 text-stable border-stable/20",
    watch: "bg-watch/15 text-watch border-watch/20",
    critical: "bg-critical/15 text-critical border-critical/20",
    outline: "bg-transparent text-text-dim border-border-main",
    "page-watch": "font-mono text-[11px] tracking-[0.05em] px-3 py-[6px] uppercase",
    "page-exceeded": "font-mono text-[11px] tracking-[0.05em] px-3 py-[6px] uppercase",
    "page-nominal": "font-mono text-[11px] tracking-[0.05em] px-3 py-[6px] uppercase",
  };

  const styles: Record<string, string> = {
    "page-watch": "background:var(--page-led-soft);color:var(--page-led);border:1px solid rgba(253,200,30,0.2)",
    "page-exceeded": "background:var(--page-alert-soft);color:var(--page-alert);border:1px solid rgba(226,80,63,0.2)",
    "page-nominal": "background:rgba(95,207,154,0.1);color:var(--page-good);border:1px solid rgba(95,207,154,0.2)",
  };
</script>

<span class="inline-flex items-center font-mono font-medium text-xs leading-none border {v[variant]} {className}" style={styles[variant] ?? ""} {...rest}>
  {#if children}{@render children()}{/if}
</span>
