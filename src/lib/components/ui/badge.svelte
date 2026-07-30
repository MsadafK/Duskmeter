<script lang="ts">
  import type { Snippet } from "svelte";
  let { variant = "default", class: className = "", children, ...rest }: {
    variant?: "default" | "stable" | "watch" | "critical" | "outline" | "page-watch" | "page-exceeded" | "page-nominal";
    class?: string; children?: Snippet; [key: string]: any;
  } = $props();
  const v: Record<string,string> = {
    default: "bg-accent-glow text-accent",
    stable: "bg-stable/15 text-stable",
    watch: "bg-watch/15 text-watch",
    critical: "bg-critical/15 text-critical",
    outline: "bg-transparent text-text-dim border-border-main",
    "page-watch": "font-mono text-[11px] tracking-[0.05em] px-3 py-[6px] rounded-full uppercase",
    "page-exceeded": "font-mono text-[11px] tracking-[0.05em] px-3 py-[6px] rounded-full uppercase",
    "page-nominal": "font-mono text-[11px] tracking-[0.05em] px-3 py-[6px] rounded-full uppercase",
  };
  const styles: Record<string,string> = {
    "page-watch": "background:var(--page-led-soft);color:var(--page-led)",
    "page-exceeded": "background:var(--page-alert-soft);color:var(--page-alert)",
    "page-nominal": "background:rgba(95,207,154,0.12);color:var(--page-good)",
  };
</script>

<span class="inline-flex items-center font-mono font-medium rounded-full text-xs leading-none border {v[variant]} {className}" style={styles[variant] ?? ""} {...rest}>{#if children}{@render children()}{/if}</span>
