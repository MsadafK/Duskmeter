<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    href = "",
    variant = "default",
    class: className = "",
    children,
    external,
    ...rest
  }: {
    variant?: "default" | "accent";
    class?: string;
    children?: Snippet;
    external?: boolean;
    [key: string]: any;
    href: string;
  } = $props();
  const v: Record<string, string> = {
    default: "",
    accent: "bg-accent-glow text-accent",
  };
</script>

<a
  {href}
  class="no-underline transition-colors duration-200 hover:text-text-main {v[variant]} {className}"
  target={external ? "_blank" : "_self"}
  rel={external ? "noopener" : undefined}
  {...rest}
  >{#if children}{@render children()}{/if}</a
>
