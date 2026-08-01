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

<div class="bg-[var(--page-panel)] px-10 py-12 {className}">
  <div class="font-mono text-[11.5px] text-[var(--page-ink-dim)] uppercase tracking-[0.06em] mb-[8px]">{label}</div>
  <div class="font-mono font-semibold text-[clamp(48px,6.5vw,80px)] leading-none mb-[14px]" style="color:{color}">{value}</div>
  {#if sublabel}
    <div class="text-[13px] text-[var(--page-ink-faint)] leading-[1.6]">{sublabel}</div>
  {/if}
</div>
