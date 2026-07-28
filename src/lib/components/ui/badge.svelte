<script lang="ts">
  import type { Snippet } from "svelte";
  let { variant = "default", class: className = "", children, ...rest }: {
    variant?: "default" | "stable" | "watch" | "critical" | "outline";
    class?: string; children?: Snippet; [key: string]: any;
  } = $props();
  const v: Record<string,string> = {
    default: "bg-accent-glow text-accent border-accent/20",
    stable: "bg-stable/15 text-stable border-stable/20",
    watch: "bg-watch/15 text-watch border-watch/20",
    critical: "bg-critical/15 text-critical border-critical/20",
    outline: "bg-transparent text-text-dim border-border-main"
  };
</script>

<span class="inline-flex items-center font-mono font-medium rounded-full text-xs leading-none px-3 py-1 border {v[variant]} {className}" {...rest}>{#if children}{@render children()}{/if}</span>
