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
  class="bg-[var(--page-panel)] px-[30px] py-[38px] relative transition-all duration-300 hover:bg-[var(--page-panel-2)] hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.3)] {className}"
  onmouseenter={() => hovered = true}
  onmouseleave={() => hovered = false}
  {...rest}
>
  <div
    class="w-[34px] h-[34px] rounded-[8px] flex items-center justify-center mb-[22px] font-display font-semibold text-[19px] italic border transition-all duration-300"
    style="color:{color};background:{hovered ? softColor : 'transparent'};border-color:{hovered ? color : 'var(--page-line)'};box-shadow:{hovered ? `0 0 20px ${softColor}` : 'none'}"
  >
    {letter}
  </div>
  {#if children}{@render children()}{/if}
</div>
