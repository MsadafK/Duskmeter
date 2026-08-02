<script lang="ts">
  import { theme } from "$lib/stores/theme";
  import { allAlerts, refreshData, refreshing } from "$lib/stores/sites";
  import { page } from "$app/stores";
  import { slide } from "svelte/transition";
  import { Satellite, Globe, BookOpen, Bell, Moon, Sun, Monitor, RefreshCw } from "@lucide/svelte";
  import Logo from "$lib/components/ui/logo.svelte";

  let mobileOpen = $state(false);
  const links = [
    { href: "/dashboard", label: "Dashboard", icon: Satellite },
    { href: "/global", label: "Global", icon: Globe },
    { href: "/methodology", label: "Methodology", icon: BookOpen },
  ];
  let alertCount = $derived($allAlerts.length);
  
  // Store reference to the hamburger button to restore focus when menu closes
  let hamburgerBtn: HTMLButtonElement | undefined = $state();

  function cycleTheme() {
    theme.update(t => t === "light" ? "dark" : t === "dark" ? "night-vision" : "light");
  }

  async function onRefresh() {
    await refreshData(true);
  }

  // Handle Escape key to close the mobile menu
  function handleKeydown(e: KeyboardEvent) {
    if (mobileOpen && e.key === "Escape") {
      mobileOpen = false;
      hamburgerBtn?.focus(); // Restore focus back to the toggle button
    }
  }

  // Svelte action to move focus into the menu when it opens
  function focusMenu(node: HTMLElement) {
    const firstFocusable = node.querySelector<HTMLElement>('a, button');
    if (firstFocusable) {
      firstFocusable.focus();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="sticky top-0 z-100" style="background:var(--nav-bg);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)">
  <div class="max-w-[1440px] mx-auto flex items-center gap-6 px-6 h-[56px]">
    <a href="/" class="shrink-0 no-underline hover:no-underline opacity-80 hover:opacity-100 transition-opacity duration-150">
      <Logo dotColor="var(--accent)" glowColor="var(--accent-glow)" size="lg" class="!text-accent" />
    </a>
    
    <nav class="hidden sm:flex items-center gap-1 flex-1" role="navigation" aria-label="Main Navigation">
      {#each links as link}
        <a
          href={link.href}
          aria-current={$page.url.pathname === link.href ? 'page' : undefined}
          class="flex items-center gap-1.5 px-3 h-8 text-[13px] font-medium transition-colors duration-150 no-underline hover:no-underline {$page.url.pathname === link.href ? 'text-accent bg-accent-glow' : 'text-text-dim hover:text-text-main hover:bg-elevated'}"
        >
          <link.icon size={14} />
          {link.label}
        </a>
      {/each}
      <a 
        href="/alerts" 
        aria-current={$page.url.pathname === '/alerts' ? 'page' : undefined}
        class="flex items-center gap-1.5 px-3 h-8 text-[13px] font-medium transition-colors duration-150 no-underline hover:no-underline {$page.url.pathname === '/alerts' ? 'text-accent bg-accent-glow' : 'text-text-dim hover:text-text-main hover:bg-elevated'}"
      >
        <Bell size={14} />
        Alerts
        {#if alertCount > 0}
          <span class="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold font-mono leading-none" style="background:var(--critical);color:white">{alertCount}</span>
        {/if}
      </a>
    </nav>
    
    <div class="flex items-center gap-2 ml-auto">
      <button
        onclick={onRefresh}
        class="flex items-center gap-1.5 h-7 px-2.5 text-[11px] font-medium text-text-dim hover:text-accent transition-colors duration-150"
        aria-label="Refresh data"
        title="Refresh data from satellite and ground sources"
      >
        <RefreshCw size={13} class={$refreshing ? "animate-spin" : ""} />
        <span class="hidden md:inline">{$refreshing ? "Syncing…" : "Refresh"}</span>
      </button>
      <div class="hidden sm:inline-flex items-center border border-border-main bg-bg p-0.5">
        <button onclick={() => theme.set("light")} class="flex items-center gap-1 h-7 px-2.5 text-[11px] font-medium transition-colors duration-150 {$theme === 'light' ? 'bg-elevated text-text-main' : 'text-text-dim hover:text-text-main'}" aria-label="Light theme"><Sun size={13} /></button>
        <button onclick={() => theme.set("dark")} class="flex items-center gap-1 h-7 px-2.5 text-[11px] font-medium transition-colors duration-150 {$theme === 'dark' ? 'bg-elevated text-text-main' : 'text-text-dim hover:text-text-main'}" aria-label="Dark theme"><Moon size={13} /></button>
        <button onclick={() => theme.set("night-vision")} class="flex items-center gap-1 h-7 px-2.5 text-[11px] font-medium transition-colors duration-150 {$theme === 'night-vision' ? 'bg-elevated text-text-main' : 'text-text-dim hover:text-text-main'}" aria-label="Night vision"><Monitor size={13} /></button>
      </div>
      
      <button 
        bind:this={hamburgerBtn}
        class="sm:hidden p-2 text-text-dim hover:text-text-main transition-colors" 
        onclick={() => mobileOpen = !mobileOpen} 
        aria-label={mobileOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileOpen}
        aria-controls="mobile-menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          {#if mobileOpen}
            <!-- Changed icon slightly when open for better UX, optional but helpful -->
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          {:else}
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          {/if}
        </svg>
      </button>
    </div>
  </div>
  
  {#if mobileOpen}
    <nav 
      id="mobile-menu"
      role="navigation"
      aria-label="Mobile Navigation"
      use:focusMenu
      transition:slide={{ duration: 150 }} 
      class="sm:hidden p-3 border-t border-border-main flex flex-col gap-1 panel m-3 mt-0"
    >
      {#each links as link}
        <a 
          href={link.href} 
          aria-current={$page.url.pathname === link.href ? 'page' : undefined}
          class="flex items-center gap-2 px-3 py-2.5 text-[13px] no-underline hover:no-underline transition-colors {$page.url.pathname === link.href ? 'text-accent bg-accent-glow' : 'text-text-dim hover:text-text-main'}" 
          onclick={() => mobileOpen = false}
        >
          <link.icon size={14}/>{link.label}
        </a>
      {/each}
      <a 
        href="/alerts" 
        aria-current={$page.url.pathname === '/alerts' ? 'page' : undefined}
        class="flex items-center gap-2 px-3 py-2.5 text-[13px] no-underline hover:no-underline transition-colors {$page.url.pathname === '/alerts' ? 'text-accent bg-accent-glow' : 'text-text-dim hover:text-text-main'}" 
        onclick={() => mobileOpen = false}
      >
        <Bell size={14}/>Alerts{$allAlerts.length > 0 ? ` (${$allAlerts.length})` : ''}
      </a>
      <button 
        onclick={() => { cycleTheme(); mobileOpen = false; }} 
        class="flex items-center gap-2 px-3 py-2.5 text-[13px] text-text-dim hover:text-text-main hover:bg-elevated w-full text-left transition-colors"
      >
        Theme: {$theme === "light" ? "Light" : $theme === "dark" ? "Dark" : "Night Vision"}
      </button>
    </nav>
  {/if}
</header>