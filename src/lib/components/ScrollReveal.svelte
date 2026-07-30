<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    class: className = "",
    threshold = 0.15,
    rootMargin = "0px 0px -40px 0px",
    children,
    ...rest
  }: {
    class?: string;
    threshold?: number;
    rootMargin?: string;
    children?: Snippet;
    [key: string]: any;
  } = $props();

  let visible = $state(false);

  function setup(node: HTMLElement) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          visible = true;
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }
</script>

<div use:setup class="reveal {visible ? 'in' : ''} {className}" {...rest}>
  {#if children}
    {@render children()}
  {/if}
</div>

<style>
  .reveal { opacity: 0; transform: translateY(22px); transition: opacity .8s ease, transform .8s ease; }
  .reveal.in { opacity: 1; transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) { .reveal { opacity: 1 !important; transform: none !important; transition: none !important; } }
</style>
