<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    letter,
    color = "var(--page-led)",
    softColor = "var(--page-led-soft)",
    class: className = "",
    children,
    ...rest
  }: {
    letter: string;
    color?: string;
    softColor?: string;
    class?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  let hovered = $state(false);
</script>

<div
  class="bg-[var(--page-panel)] px-[32px] py-[40px] transition-colors duration-200 hover:bg-[var(--page-panel-2)] {className}"
  onmouseenter={() => hovered = true}
  onmouseleave={() => hovered = false}
  {...rest}
>
  <div
    class="w-[36px] h-[36px] flex items-center justify-center mb-[24px] font-mono font-semibold text-[18px] border transition-colors duration-200"
    style="color:{color};background:{hovered ? softColor : 'transparent'};border-color:{hovered ? color : 'var(--page-line)'}"
  >
    {letter}
  </div>
  {#if children}{@render children()}{/if}
</div>
