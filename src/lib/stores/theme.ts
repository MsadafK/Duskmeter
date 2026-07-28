import { writable, derived } from "svelte/store";
import { browser } from "$app/environment";
import type { ThemeMode } from "$lib/data/types";

const stored = browser ? localStorage.getItem("duskmeter-theme") : null;
export const theme = writable<ThemeMode>((stored as ThemeMode) || "dark");

theme.subscribe((v) => {
  if (!browser) return;
  document.documentElement.setAttribute("data-theme", v);
  localStorage.setItem("duskmeter-theme", v);
});

export const isNightVision = derived(theme, ($t) => $t === "night-vision");