<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    class: className = "",
    threshold = 0.15,
    rootMargin = "0px 0px -30px 0px",
    delay = 0,
    children,
    ...rest
  }: {
    class?: string;
    threshold?: number;
    rootMargin?: string;
    delay?: number;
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

<div use:setup class="rv {visible ? 'in' : ''} {className}" style="transition-delay:{delay}ms" {...rest}>
  {#if children}
    {@render children()}
  {/if}
</div>

<style>
  .rv {
    opacity: 0;
    transform: translateY(16px);
    transition: opacity .6s ease-out, transform .6s ease-out;
  }
  .rv.in {
    opacity: 1;
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    .rv {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
  }
</style>
