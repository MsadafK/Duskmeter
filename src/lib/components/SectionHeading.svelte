<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    label,
    accent = "var(--page-led)",
    class: className = "",
    children,
    headingClass = "",
    ...rest
  }: {
    label: string;
    accent?: string;
    class?: string;
    children?: Snippet;
    headingClass?: string;
    [key: string]: any;
  } = $props();
</script>

<div class="max-w-[640px] mb-14 {className}" {...rest}>
  <div class="font-mono text-[12.5px] tracking-[0.14em] uppercase flex items-center gap-[10px] mb-[18px]" style="color:{accent}">
    <span class="w-4 h-px inline-block shrink-0" style="background:{accent}"></span>
    {label}
  </div>
  {#if children}
    {@render children()}
  {/if}
</div>
