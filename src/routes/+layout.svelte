<script lang="ts">
  import "./../app.css";
  import Starfield from "$lib/components/Starfield.svelte";
  let { children } = $props();
</script>

<Starfield />
{@render children()}
