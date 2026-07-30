<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    class: className = "",
    children,
    accent,
    ...rest
  }: {
    class?: string;
    children?: Snippet;
    accent?: string;
    [key: string]: any;
  } = $props();
</script>

<div
  class="border border-[var(--page-line)] rounded-[14px] {accent ? '' : 'bg-[var(--page-panel)]'} {className}"
  style={accent ? `border-color:${accent};background:${accent.replace(')', ',0.04)')}` : ''}
  {...rest}
>
  {#if children}
    {@render children()}
  {/if}
</div>
