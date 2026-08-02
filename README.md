<img width="1983" height="793" alt="Duskmeter Banner" src="https://github.com/user-attachments/assets/cde68fe9-e85a-41f8-a92f-ca65655952b4" />

**Geospatial AI for mapping and tracking global light pollution.**

Duskmeter fuses satellite radiance data (VIIRS/DNB) with ground-truth observations to produce corrected, site-by-site sky brightness estimates — closing the blind spot that makes LED light pollution invisible to every public map.

## Why this exists

Public light pollution maps rely on a single sensor calibrated for old orange sodium lamps. White and blue-rich LEDs — now the dominant streetlight type worldwide — emit largely outside the sensor's detection window. The result: every public map systematically underestimates sky brightness wherever LEDs have taken over.

Duskmeter holds both data sources against each other, flags the divergence, and produces an estimate that doesn't quietly understate the problem.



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
| `npm run test` | Run unit tests (Vitest) |

## Data sources & attribution

Duskmeter relies on the following public datasets:

- **EOG Nighttime Lights (VIIRS/DNB)** — Annual cloud-free composite night-time lights at
  ~15 arc-second resolution, produced by the Earth Observation Group,
  Payne Institute for Public Policy, Colorado School of Mines
  (`eogdata.mines.edu`). VIIRS/DNB data are public domain. Placing your annual
  `VNL_npp_{year}_global_vcmslcfg_v2_c*.average.dat.tif.gz` files in `data/viirs/`
  enables real radiance-based trends; a deterministic synthetic fallback is used
  for any year without a local file.
- **Globe at Night** — Citizen-science measurements of naked-eye limiting magnitude
  and sky quality (SQM). Data © Globe at Night, licensed under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), fetched and cached
  locally in `data/gan/`. Attribution required per license terms.

When distributing Duskmeter output, please credit the Earth Observation Group
(VIIRS/DNB) and Globe at Night contributors (CC BY 4.0).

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
