# KOLIBRI · Shopify theme

Minimal instrument UI for HALO90. Design system: `assets/kolibri.css`.

## Local development

```bash
# once
bun install   # or: npm install

# login (browser) if needed
bunx shopify auth login

# live preview + hot reload
bun run dev
```

Open **http://127.0.0.1:9292**

| Page | URL |
|------|-----|
| Home | `/` |
| Product | `/products/hlo-90` |
| Cart | `/cart` |

## Commands

| Script | What |
|--------|------|
| `bun run dev` | Local theme server (dev theme) |
| `bun run push` | Upload theme to store |
| `bun run check` | Theme Check lint |

## Structure

```
layout/theme.liquid     shell + fonts
assets/kolibri.css      design system
assets/k-viewer.js      CASE/BOARD 3D viewer
assets/*.glb            CAD models
sections/kolibri-*.liquid  home + product
snippets/k-header|footer
```

Shopify only supplies product price, images, cart. Copy and design are fixed defaults.

## CAD source

Models come from sibling repo `../halo-90` (case STL → GLB, PCB via `kicad-cli pcb export glb`).
