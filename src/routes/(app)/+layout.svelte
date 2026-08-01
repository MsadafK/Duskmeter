<script lang="ts">
  import { onMount } from "svelte";
  import "../../app.css";
  import Header from "$lib/components/Header.svelte";
  import { page } from "$app/stores";
  import { fade } from "svelte/transition";
  import { fetchSites, fetchAlerts, refreshData, errorMessage, clearError } from "$lib/stores/sites";
  let { children } = $props();

  onMount(async () => {
    await fetchSites();
    fetchAlerts();
    await refreshData(false);
    fetchAlerts();
  });
</script>
<svelte:head>
  <title>Duskmeter — Light Pollution Tracker</title>
  <meta name="description" content="Reconciling satellite and ground-truth data to track light pollution." />
</svelte:head>
<Header />
{#if $errorMessage}
  <div class="max-w-[1440px] mx-auto px-6 pt-3">
    <div class="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200" role="alert">
      <span class="font-mono text-[10px] pt-0.5">WARN</span>
      <span class="flex-1">{$errorMessage}</span>
      <button onclick={clearError} class="text-red-300 hover:text-red-100 transition-colors" aria-label="Dismiss">✕</button>
    </div>
  </div>
{/if}
<main class="max-w-[1440px] mx-auto">
{#key $page.url.pathname}
  <div transition:fade={{ duration: 150 }}>
    {@render children()}
  </div>
{/key}
</main>
