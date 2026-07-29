<script lang="ts">
  import { theme } from "$lib/stores/theme";
  import { page } from "$app/stores";
  import { slide } from "svelte/transition";
  import { Satellite, Globe, BookOpen, Moon, Sun, Monitor } from "@lucide/svelte";

  let mobileOpen = $state(false);
  const links = [
    { href: "/dashboard", label: "Dashboard", icon: Satellite },
    { href: "/global", label: "Global", icon: Globe },
    { href: "/methodology", label: "Methodology", icon: BookOpen },
  ];

  function cycleTheme() {
    theme.update(t => t === "light" ? "dark" : t === "dark" ? "night-vision" : "light");
  }
</script>

<header class="sticky top-0 z-100" style="background:var(--nav-bg);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)">
  <div class="max-w-[1440px] mx-auto flex items-center gap-6 px-6 h-[60px]">
    <a href="/" class="flex items-center gap-2.5 shrink-0 no-underline hover:no-underline group">
      <div class="w-3 h-3 rounded-full bg-accent" style="box-shadow:0 0 10px var(--accent);animation:pulse-dot 3s ease-in-out infinite"></div>
      <span class="text-xl font-bold tracking-tight text-accent no-underline" style="font-family:var(--font-display)">Duskmeter</span>
    </a>
    <nav class="hidden sm:flex items-center gap-1 flex-1">
      {#each links as link}
        <a
          href={link.href}
          class="flex items-center gap-1.5 px-3 h-8 text-sm font-medium rounded-lg transition-all duration-200 no-underline hover:no-underline relative {$page.url.pathname === link.href ? 'text-accent' : 'text-text-dim hover:text-text-main hover:bg-elevated'}"
        >
          <link.icon size={14} />
          {link.label}
          {#if $page.url.pathname === link.href}
            <span class="absolute bottom-[-2px] left-2 right-2 h-[2px] rounded-full bg-accent animate-fade-in" style="box-shadow:0 0 6px var(--accent)"></span>
          {/if}
        </a>
      {/each}
    </nav>
    <div class="flex items-center gap-2 ml-auto">
      <div class="hidden sm:inline-flex items-center rounded-lg border border-border-main bg-bg p-0.5">
        <button onclick={() => theme.set("light")} class="flex items-center gap-1 h-7 px-2.5 text-xs font-medium rounded-md transition-all duration-200 {$theme === 'light' ? 'bg-elevated text-text-main shadow-sm' : 'text-text-dim hover:text-text-main'}" aria-label="Light theme"><Sun size={13} /><span class="font-mono text-[10px]"></span></button>
        <button onclick={() => theme.set("dark")} class="flex items-center gap-1 h-7 px-2.5 text-xs font-medium rounded-md transition-all duration-200 {$theme === 'dark' ? 'bg-elevated text-text-main shadow-sm' : 'text-text-dim hover:text-text-main'}" aria-label="Dark theme"><Moon size={13} /><span class="font-mono text-[10px]"></span></button>
        <button onclick={() => theme.set("night-vision")} class="flex items-center gap-1 h-7 px-2.5 text-xs font-medium rounded-md transition-all duration-200 {$theme === 'night-vision' ? 'bg-elevated text-text-main shadow-sm' : 'text-text-dim hover:text-text-main'}" aria-label="Night vision"><Monitor size={13} /><span class="font-mono text-[10px]"></span></button>
      </div>
      <button class="sm:hidden p-2 text-text-dim hover:text-text-main transition-colors" onclick={() => mobileOpen = !mobileOpen} aria-label="Toggle menu">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
    </div>
  </div>
  <div class="glow-line"></div>
  {#if mobileOpen}
    <nav transition:slide={{ duration: 200 }} class="sm:hidden p-3 border-t border-border-main flex flex-col gap-1 panel m-3 mt-0" style="box-shadow:var(--panel-shadow)">
      {#each links as link}
        <a href={link.href} class="flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg no-underline hover:no-underline transition-all duration-150 {$page.url.pathname === link.href ? 'text-accent bg-accent-glow' : 'text-text-dim hover:bg-elevated'}" onclick={() => mobileOpen = false}><link.icon size={14}/>{link.label}</a>
      {/each}
      <button onclick={() => { cycleTheme(); mobileOpen = false; }} class="flex items-center gap-2 px-3 py-2.5 text-sm text-text-dim rounded-lg hover:bg-elevated w-full text-left transition-colors">Theme: {$theme === "light" ? "Light" : $theme === "dark" ? "Dark" : "Night Vision"}</button>
    </nav>
  {/if}
</header>

<style>
  .glow-line { height: 1px; background: linear-gradient(90deg, transparent, var(--accent-glow), var(--accent), var(--accent-glow), transparent); opacity: 0.35; }
</style>
