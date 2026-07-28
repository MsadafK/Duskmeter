<script lang="ts">
  import "../app.css";
  import Header from "$lib/components/Header.svelte";
  let { children } = $props();
</script>
<svelte:head>
  <title>Noctera — Light Pollution Tracker</title>
  <meta name="description" content="Reconciling satellite and ground-truth data to track light pollution." />
</svelte:head>
<Header />
<main class="max-w-[1440px] mx-auto">{@render children()}</main>