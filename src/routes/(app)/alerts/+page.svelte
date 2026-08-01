<script lang="ts">
  import { allAlerts, acknowledgeAlert } from "$lib/stores/sites";
  import { Bell, AlertTriangle, CheckCircle } from "@lucide/svelte";
  import { SvelteSet } from "svelte/reactivity";

  const acking = new SvelteSet<number>();

  async function ack(id: number) {
    if (acking.has(id)) return;

    acking.add(id);
    try {
      await acknowledgeAlert(id);
    } finally {
      acking.delete(id);
    }
  }
</script>

<svelte:head><title>Alerts — Duskmeter</title></svelte:head>

<div class="p-6">
  <div class="mb-8">
    <h1 class="text-2xl font-semibold" style="font-family:var(--font-display)">Alerts</h1>
    <p class="text-sm text-text-dim mt-1.5">{$allAlerts.length} active alert{$allAlerts.length === 1 ? '' : 's'}</p>
  </div>

  {#if $allAlerts.length === 0}
    <div class="flex flex-col items-center justify-center py-20 gap-3">
      <Bell size={32} class="text-text-faint" />
      <span class="text-sm text-text-faint">No active alerts</span>
    </div>
  {:else}
    <div class="space-y-2">
      {#each $allAlerts as alert (alert.id)}
        <div class="flex items-start gap-4 rounded-2xl border p-4 transition-all duration-150" style="border-color:{alert.severity === 'critical' ? 'rgba(239,68,68,0.3)' : alert.severity === 'warning' ? 'rgba(251,191,36,0.3)' : 'rgba(99,102,241,0.3)'};background:{alert.severity === 'critical' ? 'rgba(239,68,68,0.04)' : alert.severity === 'warning' ? 'rgba(251,191,36,0.04)' : 'rgba(99,102,241,0.04)'}">
          <div class="shrink-0 mt-0.5">
            <AlertTriangle size={16} style="color:{alert.severity === 'critical' ? 'var(--critical)' : alert.severity === 'warning' ? 'var(--watch)' : 'var(--accent)'}" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-0.5">
              <span class="inline-flex items-center font-mono font-medium rounded-full text-[10px] leading-none px-2 py-0.5 uppercase tracking-wider" style="background:{alert.severity === 'critical' ? 'rgba(239,68,68,0.15)' : alert.severity === 'warning' ? 'rgba(251,191,36,0.15)' : 'rgba(99,102,241,0.15)'};color:{alert.severity === 'critical' ? 'var(--critical)' : alert.severity === 'warning' ? 'var(--watch)' : 'var(--accent)'}">{alert.severity}</span>
              <span class="text-xs text-text-faint">{alert.alertType.replace(/_/g, ' ')}</span>
            </div>
            <p class="text-sm text-text-main">{alert.message}</p>
          </div>
          <button
            onclick={() => ack(alert.id)}
            disabled={acking.has(alert.id)}
            aria-busy={acking.has(alert.id)}
            class="shrink-0 inline-flex min-w-28 items-center justify-center gap-1 px-3 h-7 text-xs font-medium rounded-lg border border-border-main text-text-dim hover:text-text-main hover:bg-elevated disabled:cursor-wait disabled:opacity-60 transition-all duration-150"
          >
            {#if acking.has(alert.id)}
              Acknowledging...
            {:else}
              <CheckCircle size={12} />
              Acknowledge
            {/if}
          </button>
        </div>
      {/each}
    </div>
  {/if}
</div>
