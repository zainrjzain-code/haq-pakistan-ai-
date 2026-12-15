# HAQ Pakistan AI — Official Brand Guidelines & Asset Usage

## 1. Brand Essence

**HAQ Pakistan AI** is an institutional-grade Pakistani citizen-rights, verified legal-information, and practical legal-action platform. The visual identity communicates **Justice, Trust, Citizen Protection, Clarity, Safety, Statutory Authority, and Everyday Accessibility** across **Urdu (RTL)**, **Roman Urdu**, and **English (LTR)**.

---

## 2. Logo System & Golden-Ratio Shield Monogram

The Haq symbol is an original golden-ratio geometric shield monogram combining:
- **Apex Dot & Dual Stepped Balance Bars**: Constitutional supremacy, balanced equity, and Pakistani civic architectural heritage.
- **Overarching Protective Shield Brow**: Citizen protection under verified law.
- **Central Upright Pillar**: Steadfast legal standing (`ا`).
- **Balanced Calligraphic Wings**: Abstract geometric harmony evoking **حق (Haq)**.

### Asset Inventory (`public/brand/` & `public/`)

| File | Format | Intended Background | Usage |
| :--- | :--- | :--- | :--- |
| `public/brand/haq-logo.svg` | SVG Vector | Light (`#F8F7F2`, `#FFFFFF`) | Primary desktop/header & documentation brand lockup |
| `public/brand/haq-logo-light.svg` | SVG Vector | Dark (`#123C32`, `#202923`) | Deep Emerald hero banners, dark footers, dark theme |
| `public/brand/haq-symbol.svg` | SVG Vector | Light (`#F8F7F2`, `#FFFFFF`) | Compact symbol mark (Deep Emerald shield + Muted Gold crown) |
| `public/brand/haq-symbol-light.svg` | SVG Vector | Dark (`#123C32`, `#202923`) | Compact symbol mark (Muted Gold `#C9A96E`) |
| `public/brand/haq-symbol-mono-black.svg` | SVG Vector | Print / White Paper | Monochrome Charcoal (`#202923`) stamp for printable legal complaints |
| `public/brand/haq-symbol-mono-white.svg` | SVG Vector | Dark Print / Monochrome | Monochrome Pure White (`#FFFFFF`) mark |
| `public/brand/haq-logo.png` | PNG (Transparent) | Light surfaces | Raster export for external embeds and documents |
| `public/brand/haq-symbol.png` | PNG (`512×512` Transparent) | Dark/Badge surfaces | High-DPI raster symbol export |
| `public/favicon.ico` | Multi-size ICO (`16×16`, `32×32`) | Browser tab bar | Legacy & standard browser tab favicon |
| `src/app/icon.svg` | Adaptive SVG | Light & Dark browser themes | Crisp vector browser favicon |
| `public/apple-touch-icon.png` | PNG (`180×180`) | iOS Home Screen | Apple Touch Icon |
| `public/icon-192.png` & `public/icon-512.png` | PNG (`192×192`, `512×512`) | Android / Desktop PWA | Standard PWA application icons |
| `public/icon-maskable-512.png` | PNG (`512×512`) | Adaptive PWA Launcher | Maskable icon with 20% safe-zone margin on `#123C32` |
| `public/og-image.png` | PNG (`1200×630`) | Social / WhatsApp / X | Open Graph social sharing preview card |

### Clear-Space & Non-Distortion Rules
- Maintain minimum clear space around the symbol equal to `25%` of the shield height on all four sides.
- Never stretch, skew, add drop-shadow glow, apply neon gradients, or animate the shield continuously.

---

## 3. Approved Color Palette & Accessibility Rules

| Swatch Name | Hex | Role | Approved Text / Contrast Pairing |
| :--- | :--- | :--- | :--- |
| **Deep Emerald** | `#123C32` | Primary Brand Surface & Primary CTA | `#FFFFFF` (`11.8:1` AAA), `#F8F7F2` (`11.1:1` AAA), `#C9A96E` icons/large accents (`4.6:1` AA) |
| **Forest Green** | `#1B5545` | Hover State & Secondary Authority Surface | `#FFFFFF` (`8.3:1` AAA), `#F8F7F2` (`7.8:1` AAA) |
| **Muted Gold** | `#C9A96E` | Restrained Accent, Shield Symbol & Verified Borders | Use on `#123C32` or `#202923`. **Never** use as body text on `#FFFFFF` or `#F8F7F2`. |
| **Warm Ivory** | `#F8F7F2` | Primary Light Page Canvas | `#202923` (`13.9:1` AAA), `#123C32` (`11.1:1` AAA) |
| **Pure White** | `#FFFFFF` | Elevated Cards, Inputs, Document Sheets | `#202923` (`14.8:1` AAA) + `1px` border `rgba(32,41,35,0.10)` |
| **Charcoal** | `#202923` | Primary Body Ink & Footer Neutral | `#FFFFFF` (`14.8:1` AAA), `#F8F7F2` (`13.9:1` AAA) |

---

## 4. Typography & Bidirectional Layout Rules

- **English & Roman Urdu (`dir="ltr"`)**: `Inter` (`400`, `500`, `600`, `700`), `tabular-nums` for section numbers, dates, fees, and helplines.
- **Urdu (`dir="rtl"`, `lang="ur"`)**: `Noto Sans Arabic` (`400`, `500`, `600`, `700`), `line-height: 1.9`, `letter-spacing: 0`. Wrap embedded statute citations and phone numbers in `<bdi>` elements.
- **Iconography**: `Lucide` icons at `1.75px` stroke width; mirror directional arrows (`rtl:rotate-180`) in Urdu RTL mode.
