<script lang="ts">
  import { onMount } from "svelte";
  import "../../app.css";
  import Header from "$lib/components/Header.svelte";
  import { page } from "$app/stores";
  import { fade } from "svelte/transition";
  import { fetchSites, fetchAlerts } from "$lib/stores/sites";
  let { children } = $props();

  onMount(async () => {
    await fetchSites();
    fetchAlerts();
  });
</script>
<svelte:head>
  <title>Duskmeter — Light Pollution Tracker</title>
  <meta name="description" content="Reconciling satellite and ground-truth data to track light pollution." />
</svelte:head>
<Header />
<main class="max-w-[1440px] mx-auto">
{#key $page.url.pathname}
  <div transition:fade={{ duration: 150 }}>
    {@render children()}
  </div>
{/key}
</main>
