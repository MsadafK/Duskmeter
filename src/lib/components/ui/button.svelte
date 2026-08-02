<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    variant = "primary",
    href,
    class: className = "",
    disabled = false,
    children,
    onclick,
    ...rest
  }: {
    variant?: "primary" | "ghost" | "cta" | "secondary";
    href?: string;
    class?: string;
    disabled?: boolean;
    children?: Snippet;
    onclick?: (event: MouseEvent) => void;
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

  // Add disabled styles (opacity and pointer-events)
  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : "";
  const cls = `${v[variant]} ${disabledClasses} ${className}`.trim();

  // Intercept click events to completely block them when disabled
  function handleClick(e: MouseEvent) {
    if (disabled) {
      e.preventDefault();
      return;
    }
    if (onclick) {
      onclick(e);
    }
  }
</script>

{#if href}
  <a 
    {href} 
    class={cls} 
    aria-disabled={disabled ? "true" : undefined}
    tabindex={disabled ? -1 : undefined}
    onclick={handleClick}
    {...rest}
  >
    {#if children}{@render children()}{/if}
  </a>
{:else}
  <button 
    class={cls} 
    {disabled}
    aria-disabled={disabled ? "true" : undefined}
    onclick={handleClick}
    {...rest}
  >
    {#if children}{@render children()}{/if}
  </button>
{/if}