<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    number,
    dotColor = "var(--page-led)",
    glow = "var(--page-led)",
    class: className = "",
    children,
    ...rest
  }: {
    number: string;
    dotColor?: string;
    glow?: string;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();
</script>

<div class="border-t border-[var(--page-line)] pt-[18px] {className}" {...rest}>
  <div class="font-mono text-xs text-[var(--page-ink-faint)] mb-3 flex items-center gap-2">
    <span class="w-[5px] h-[5px] rounded-full inline-block" style="background:{dotColor};box-shadow:0 0 6px {glow}"></span>
    {number}
  </div>
  {#if children}{@render children()}{/if}
</div>
