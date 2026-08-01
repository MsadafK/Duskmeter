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
      "px-6 py-3",
      "inline-flex items-center gap-2",
      "transition-colors duration-200",
      "bg-page-sodium text-page-bg font-medium",
      "border border-page-sodium",
      "hover:brightness-110",
      "active:brightness-95",
      "no-underline",
    ].join(" "),
    ghost: [
      "font-mono text-sm tracking-wide",
      "px-6 py-3",
      "inline-flex items-center gap-2",
      "transition-colors duration-200",
      "border border-page-line",
      "text-page-ink-dim",
      "hover:border-page-ink-faint hover:text-page-ink",
      "active:brightness-95",
      "no-underline",
    ].join(" "),
    cta: [
      "font-mono text-sm",
      "px-5 py-2",
      "border border-page-led",
      "text-page-led",
      "no-underline",
      "transition-colors duration-200",
      "hover:bg-page-led hover:text-page-bg",
      "active:brightness-95",
      "whitespace-nowrap",
    ].join(" "),
    secondary: [
      "font-mono text-sm font-medium",
      "bg-page-sodium text-page-bg",
      "px-6 py-3",
      "cursor-pointer transition-colors duration-200",
      "hover:brightness-110",
      "active:brightness-95",
      "border border-page-sodium",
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
