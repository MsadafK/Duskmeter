import { writable, derived } from "svelte/store";
import { browser } from "$app/environment";
import type { ThemeMode } from "$lib/data/types";

const validThemes = ["light", "dark", "night-vision"];

let initialTheme: ThemeMode = "dark";

if (browser) {
  try {
    const stored = localStorage.getItem("duskmeter-theme");
    if (stored && validThemes.includes(stored)) {
      initialTheme = stored as ThemeMode;
    }
  } catch (err) {
    console.warn("Could not access localStorage for theme selection");
  }
}

export const theme = writable<ThemeMode>(initialTheme);

theme.subscribe((v) => {
  if (!browser) return;
  
  document.documentElement.setAttribute("data-theme", v);
  
  try {
    localStorage.setItem("duskmeter-theme", v);
  } catch (err) {
    console.warn("Could not save theme to localStorage");
  }
});

export const isNightVision = derived(theme, ($t) => $t === "night-vision");