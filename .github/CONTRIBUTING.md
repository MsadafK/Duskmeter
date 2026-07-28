# Contributing to Duskmeter

Thank you for your interest in contributing to Duskmeter! We welcome contributions from everyone — whether you're fixing a bug, adding a feature, improving documentation, or proposing new ideas.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Issues](#reporting-issues)

## Code of Conduct

This project is governed by a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold it. Please report unacceptable behavior to the project maintainers.

## Getting Started

1. Fork the repository
2. Create a new branch for your changes (`git checkout -b feature/your-feature`)
3. Make your changes
4. Run the type checker (`npm run check`)
5. Commit your changes following the commit guidelines
6. Push to your fork and submit a pull request

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/duskmeter.git
cd duskmeter

# Install dependencies
npm install

# Start the dev server
npm run dev

# Run type checking
npm run check
```

### Prerequisites

- Node.js >= 20
- npm >= 9

## Project Structure

```
src/
├── app.css                  # Global styles, theme tokens, utility classes
├── lib/
│   ├── components/          # Svelte components
│   │   ├── Globe.svelte     # 3D Earth globe (Three.js)
│   │   ├── Header.svelte    # Dashboard navigation header
│   │   ├── SiteDetail.svelte
│   │   ├── SiteList.svelte
│   │   └── TrendChart.svelte
│   ├── data/                # Data sources and mock data
│   │   ├── mock.ts          # Synthetic site data generator
│   │   ├── types.ts         # TypeScript interfaces
│   │   └── world-rings.json # Natural Earth coastline data
│   └── stores/              # Svelte stores
│       ├── sites.ts         # Site data store
│       ├── theme.ts         # Theme mode store
│       └── ui.ts            # UI state store
├── routes/
│   ├── (app)/               # Dashboard routes (app shell)
│   │   ├── +layout.svelte
│   │   ├── dashboard/
│   │   ├── global/
│   │   └── methodology/
│   └── (marketing)/         # Landing / marketing pages
│       └── +page.svelte
└── app.html
```

## Coding Standards

### TypeScript

- Use strict TypeScript with explicit types
- Prefer `const` over `let` where possible
- Name interfaces without an `I` prefix
- Use `interface` over `type` for object shapes
- Use `function` declarations over arrow functions for top-level functions
- Mark functions that return promises as `async`

### Svelte

- Use Svelte 5 runes (`$state`, `$derived`, `$effect`) over legacy `$:` syntax
- Use `$props()` for component props
- Scoped `<style>` blocks for component-level styles
- Custom CSS properties for theme-able values
- Use `bind:this` for element references
- Use `onclick` over `on:click` (Svelte 5 convention)

### CSS

- Scoped styles inside components using `<style>` blocks
- Use `--` custom properties defined in `#landing-page` for the marketing page
- Use `clamp()` for responsive font sizes
- Prefer CSS grid and flexbox over absolute positioning
- Use Tailwind utility classes in the dashboard (`(app)`) route group

### Three.js (Globe component)

- Import dynamically inside `onMount` to avoid SSR issues
- Use `THREE.BufferGeometry` with typed arrays for performance
- Clean up disposables in `onDestroy`
- Use additive blending for glow effects

## Commit Guidelines

We use conventional commit messages:

```
<type>: <short summary>

[optional body]
```

Types:
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation changes
- `style` — formatting changes (no logic change)
- `refactor` — code restructuring (no behavior change)
- `test` — adding or updating tests
- `chore` — build/config changes

Examples:
```
feat: add Bortle-scale color gradient to globe cities
fix: correct city coordinate alignment with earth texture
docs: add API endpoint documentation
refactor: extract toXYZ helper into shared utility
```

## Pull Request Process

1. Ensure your branch is up to date with `main`
2. Run `npm run check` and fix any type errors or warnings
3. Keep PRs focused — one feature or fix per PR
4. Write a clear title and description explaining what and why
5. Reference related issues with `Closes #issue-number` or `Relates to #issue-number`
6. A maintainer will review and may request changes

### PR Title Format

```
<type>: <concise description>
```

### PR Description Template

```markdown
## What this does

[Brief explanation of the change]

## How to test

[Steps to verify the change works]

## Screenshots

[If applicable]

## Related issues

Closes #[issue-number]
```

## Reporting Issues

Before opening an issue, please:
1. Search existing issues to avoid duplicates
2. Use the appropriate issue template (bug report or feature request)
3. Provide clear reproduction steps for bugs

---

Thank you for contributing!
