<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    variant = "primary",
    href,
    class: className = "",
    children,
    ...rest
  }: {
    variant?: "primary" | "ghost" | "cta" | "secondary";
    href?: string;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  const v: Record<string, string> = {
    primary: [
      "font-mono text-sm tracking-wide",
      "px-6 py-3.5 rounded-full",
      "inline-flex items-center gap-2",
      "transition-all duration-200",
      "bg-page-sodium text-page-bg font-semibold",
      "border border-page-sodium",
      "hover:-translate-y-0.5 hover:shadow-lg",
      "active:scale-[0.97]",
      "no-underline",
    ].join(" "),
    ghost: [
      "font-mono text-sm tracking-wide",
      "px-6 py-3.5 rounded-full",
      "inline-flex items-center gap-2",
      "transition-all duration-200",
      "border border-page-line",
      "text-page-ink-dim",
      "hover:border-page-ink-dim hover:text-white hover:-translate-y-0.5 hover:shadow-md",
      "active:scale-[0.97]",
      "no-underline",
    ].join(" "),
    cta: [
      "font-mono text-sm",
      "px-4 py-2",
      "border border-page-led rounded-full",
      "text-page-led",
      "no-underline",
      "transition-all duration-200",
      "hover:bg-page-led hover:text-page-bg hover:-translate-y-0.5 hover:shadow-lg",
      "active:scale-[0.97]",
      "whitespace-nowrap",
    ].join(" "),
    secondary: [
      "font-mono text-sm font-semibold",
      "bg-page-sodium text-page-bg",
      "px-6 py-3.5 rounded-full",
      "cursor-pointer transition-all duration-200",
      "hover:-translate-y-0.5 hover:shadow-lg",
      "active:scale-[0.97]",
      "border-none",
    ].join(" "),
  };

  const cls = `${v[variant]} ${className}`;
</script>

{#if href}
  <a {href} class={cls} {...rest}>
    {#if children}{@render children()}{/if}
  </a>
{:else}
  <button class={cls} {...rest}>
    {#if children}{@render children()}{/if}
  </button>
{/if}
