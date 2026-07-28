# Duskmeter

**Geospatial AI for mapping and tracking global light pollution.**

Duskmeter fuses satellite radiance data (VIIRS/DNB) with ground-truth observations to produce corrected, site-by-site sky brightness estimates — closing the blind spot that makes LED light pollution invisible to every public map.

## Why this exists

Public light pollution maps rely on a single sensor calibrated for old orange sodium lamps. White and blue-rich LEDs — now the dominant streetlight type worldwide — emit largely outside the sensor's detection window. The result: every public map systematically underestimates sky brightness wherever LEDs have taken over.

Duskmeter holds both data sources against each other, flags the divergence, and produces an estimate that doesn't quietly understate the problem.

## Features

- **Interactive 3D globe** — Real Earth texture with Bortle-scale city light pollution visualization, built with Three.js
- **Site-by-site tracking** — Per-location brightness trends, Bortle class estimates, and threshold alerts
- **Dual-trend comparison** — Side-by-side satellite-only vs. corrected (fused) trends for every site
- **Global summary** — Aggregate statistics across all tracked sites
- **Night vision mode** — Red-shifted theme for dark-adapted work

## Tech stack

- [SvelteKit](https://kit.svelte.dev/) — Full-stack framework
- [Three.js](https://threejs.org/) — 3D globe rendering
- [Tailwind CSS v4](https://tailwindcss.com/) — Dashboard UI
- [Chart.js](https://www.chartjs.org/) — Trend charts
- [TypeScript](https://www.typescriptlang.org/) — End-to-end typing

## Getting started

```bash
npm install
npm run dev
```

Development server runs at `http://localhost:5173`.

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run check` | Run Svelte type checking |

## Project structure

```
src/
├── app.css              # Global styles, theme tokens
├── lib/
│   ├── components/      # Svelte components
│   ├── data/            # Data sources and mock data
│   └── stores/          # Svelte stores
└── routes/
    ├── (app)/           # Dashboard routes
    └── (marketing)/     # Landing page
```

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for detailed guidelines.

In short:
1. Fork the repo
2. Create a feature branch
3. Run `npm run check` before committing
4. Submit a pull request

## License

Apache 2.0 — see [LICENSE](LICENSE).
