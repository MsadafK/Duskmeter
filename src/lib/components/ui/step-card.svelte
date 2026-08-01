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

<div class="bg-[var(--page-panel)] border border-[var(--page-line)] rounded-[4px] px-[28px] py-[30px] transition-colors duration-150 hover:border-[var(--page-ink-faint)] {className}" {...rest}>
  <div class="font-mono text-[11px] text-[var(--page-ink-faint)] mb-4 flex items-center gap-2">
    <span class="w-[5px] h-[5px] inline-block" style="background:{dotColor};box-shadow:0 0 6px {glow}"></span>
    {number}
  </div>
  {#if children}{@render children()}{/if}
</div>
