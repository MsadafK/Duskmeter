# Duskmeter UI Overhaul Plan

## Design Direction
Mission Control bones + SaaS polish. Serious scientific instrument aesthetic.

## Files to Modify

### 1. src/app.html
- Add Google Fonts preconnect + link for Inter (400-700), JetBrains Mono (400-500), Space Grotesk (500-700)

### 2. src/app.css
- Update dark theme: --bg #0a0f1a, --bg-surface #111827, --bg-elevated #1e293b, --accent #22d3ee (cyan), --border #1e2d3d
- Update light theme with better contrast
- Keep night-vision as-is
- Add --panel-shadow CSS variable
- Add .panel utility class
- Add .glow-line utility class
- Add .input-field and .select-field utility classes with custom styling
- Add @keyframes pulse-dot and pulse-ring
- Improve status-dot (pulsing for critical)
- Improve corner-accent (hover opacity)
- Reduce noise overlay opacity (0.015 -> 0.008)
- Remove duplicate base reset (Tailwind handles it)

### 3. Header.svelte
- Height 60px
- Bottom glow-line separator
- Active nav: cyan underline (not bg fill)
- Theme toggle: segmented 3-part control
- Logo dot with pulse animation

### 4. FilterBar.svelte
- Use .input-field class for search
- Use .select-field class for dropdowns (with custom chevron)
- Add "FILTERS" section label

### 5. SiteList.svelte
- Left 3px status-colored bar on each item
- Hover: slight translateX + glow
- Selected: accent border + elevated bg
- Better empty state

### 6. SiteDetail.svelte
- Gradient backdrop
- Panel with gradient accent border top
- Metric cards: subtle top accent line
- Alert banner: left border accent
- Better close button hover

### 7. MapView.svelte
- Pulsing ring for critical markers
- Thicker viewfinder corners
- Better attribution styling

### 8. TrendChart.svelte
- Gradient fill under corrected line
- Larger data points
- Better legend box

### 9. global/+page.svelte
- Stat cards: top colored border, hover lift
- Table: zebra striping
- Table header: gradient background

### 10. methodology/+page.svelte
- Section cards: varying left-border accents
- Decorative section numbers
- Better typography spacing

### 11. badge.svelte
- Pill shape (rounded-full)
- Subtle border on all variants
