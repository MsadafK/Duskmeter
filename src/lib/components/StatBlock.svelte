<script lang="ts">
  let {
    value,
    label,
    sublabel,
    color = "var(--text)",
    class: className = "",
  }: {
    value: string;
    label: string;
    sublabel?: string;
    color?: string;
    class?: string;
  } = $props();
</script>

<div class="bg-[var(--page-panel)] px-9 py-10 {className}">
  <div class="font-mono text-[12.5px] text-[var(--page-ink-dim)] uppercase tracking-[0.06em] mb-[6px]">{label}</div>
  <div class="font-display font-semibold text-[clamp(48px,7vw,84px)] leading-none mb-[14px]" style="color:{color}">{value}</div>
  {#if sublabel}
    <div class="text-[13.5px] text-[var(--page-ink-faint)]">{sublabel}</div>
  {/if}
</div>
