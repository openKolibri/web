<h1 align="center">
  <img src="./assets/kolibriText.svg" alt="KOLIBRI" width="300">
  <br>
  Technical Shopify Theme | HALO-90 Edition
</h1>

<p align="center">
  <b>A high-performance, diagnostic-inspired Shopify theme for the HALO-90 open-source electronic jewelry line.</b>
</p>

<p align="center">
  <a href="#-aesthetic-philosophy">Aesthetic</a> •
  <a href="#-key-features">Features</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-technical-stack">Stack</a> •
  <a href="#-project-structure">Structure</a>
</p>

---

## ⚡ Aesthetic Philosophy

Kolibri is designed with a **Technical HUD (Heads-Up Display)** aesthetic. It prioritizes high-impact visual feedback, diagnostic-style data readouts, and a minimalist "Berlin-industrial" feel.

- **High Contrast**: Deep blacks (`#000000`) paired with vibrant primary accents.
- **Diagnostic Overlays**: Real-time status indicators, SKU tracking, and hardware revision labels.
- **Cinematic Motion**: Subtle micro-animations and dynamic transitions that make the interface feel alive.

---

## 🚀 Key Features

### 1. Kolibri Hero Section
A cinematic, full-screen hero component featuring dynamic background support (image/video), text-driven layout, and secondary technical metadata offsets.

### 2. Kolibri Landing (Integrated Diagnostic Experience)
The core product experience. Features include:
- **Technical Gallery**: A synchronized image viewer with HUD overlays.
- **Hardware Selection Grid**: Diagnostic thumbnail navigation with "FIG_XX" identifiers.
- **Real-time Status Bar**: Interactive system response indicators.
- **Streamlined Checkout**: Direct `EXECUTE_PURCHASE` integration for reduced friction.

### 3. Kolibri Footer
A minimalist dashboard footer that provides global registry status, location tracking, and unified navigation.

---

## 🛠 Getting Started

### Prerequisites

- [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) (v3.0+)
- Node.js (Latest LTS)
- A Shopify Development Store

### Local Development

1. **Clone the repository**:
   ```bash
   git clone git@github.com:openKolibri/web.git
   cd web
   ```

2. **Login to Shopify**:
   ```bash
   shopify login --store your-dev-store.myshopify.com
   ```

3. **Start Development Server**:
   ```bash
   shopify theme dev
   ```

---

## 🏗 Technical Stack

- **Liquid**: Shopify's flexible templating engine.
- **TailwindCSS**: Utilized for rapid HUD layout construction and responsive utility styling.
- **Vanilla JavaScript**: Lightweight, performant interaction logic for the gallery and cart.
- **JSON Templates**: 100% compliant with Shopify Online Store 2.0 standards.

---

## 📂 Project Structure

- `assets/`: Global CSS styles (`critical.css`) and branding SVG assets.
- `sections/`: Custom Kolibri modules (prefixed with `kolibri-`).
- `snippets/`: Reusable Liquid logic fragments.
- `layout/`: The core `theme.liquid` engine.

---

## 📜 License

Open-sourced under the MIT License. Designed and forged in Berlin.
