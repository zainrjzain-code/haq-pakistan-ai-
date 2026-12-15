---
name: haq-brand-identity-graphics
description: >-
  Governs Haq Pakistan AI's brand identity, geometric shield monogram, approved 6-color palette,
  WCAG contrast matrix, favicon/PWA icon generation, Open Graph assets, and public/brand/ asset
  deliverables. Activate whenever creating or updating logos, icons, favicons, OG images, theme tokens,
  or brand documentation.
---

# Haq Brand Identity & Graphics

Use this skill to maintain strict visual consistency across all brand marks, favicons, social cards, and design tokens, and to enforce the Brand Quality Gate before locking final UI assets.

## 1. Approved Color Tokens & WCAG Contrast Matrix

| Token Name | Hex | Role | Approved Pairings |
| :--- | :--- | :--- | :--- |
| **Deep Emerald** | `#123C32` | Primary Brand / Dark Surface / Primary Button | Text in `#FFFFFF` (11.8:1 AAA) or `#F8F7F2` (11.1:1 AAA); icons/accents in `#C9A96E` (4.6:1 AA) |
| **Forest Green** | `#1B5545` | Secondary Brand / Hover State / Elevated Dark Card | Text in `#FFFFFF` (8.3:1 AAA) or `#F8F7F2` (7.8:1 AAA) |
| **Muted Gold** | `#C9A96E` | Restrained Accent / Shield Mark / Verified Badge Border | On `#123C32` or `#202923` surfaces. **Never** use `#C9A96E` for small body text on `#FFFFFF` or `#F8F7F2` (fails WCAG contrast); use `#123C32` text inside soft gold-tinted badges (`#C9A96E`/15% bg) |
| **Warm Ivory** | `#F8F7F2` | Primary Light Page Background | Text in `#202923` (13.9:1 AAA) or `#123C32` (11.1:1 AAA) |
| **Pure White** | `#FFFFFF` | Elevated Card / Input / Modal Surface | Text in `#202923` (14.8:1 AAA) or `#123C32` (11.8:1 AAA); 1px border `#202923`/10% |
| **Charcoal** | `#202923` | Primary Body Ink / High-Contrast Dark Neutral | On `#F8F7F2` or `#FFFFFF` surfaces; `#F8F7F2` text when used as footer/dark neutral surface |

### Forbidden Visual Tropes
- No loud metallic gold gradients, neon glows, cyberpunk meshes, or crypto aesthetics.
- No copying Pakistani state emblems (star-and-crescent state seal, Supreme Court insignia, police crests, or political party symbols).
- No generic AI robot heads, brain circuits, or clipart gavels.

## 2. Geometric Shield Monogram Architecture

Our reference mark (`Screenshot 2026-12-13 232807.png`) establishes a golden-ratio geometric shield monogram:
- **Crown / Finial**: A balanced circular apex dot over two stepped horizontal balance bars—symbolizing constitutional supremacy, equity/balance, and architectural heritage.
- **Protective Shield Body**: Constructed from intersecting circular arcs forming an overarching protective brow, a central vertical pillar of justice (`ا` / upright spine), and symmetrical left/right calligraphic geometric wings subtly evoking **حق (Haq)** within a citizen-protection shield.
- **Small-Size Optimization (`16x16` & `32x32` Favicon Rule)**: Simplify stroke gaps slightly at micro-resolutions so the central pillar, shield silhouette, and apex dot remain crisp without sub-pixel blurring.

## 3. Required Deliverables in `public/brand/` & `app/`

Maintain clean SVG vectors and crisp transparent PNGs:
- `public/brand/haq-logo.svg` — Primary lockup (Shield Icon + `HAQ Pakistan AI` wordmark for light backgrounds: Deep Emerald wordmark + Muted Gold/Deep Emerald mark)
- `public/brand/haq-logo-light.svg` — Dark-background lockup (Muted Gold shield + Warm Ivory/White wordmark)
- `public/brand/haq-symbol.svg` — Symbol-only vector (dark/emerald-on-light variant)
- `public/brand/haq-symbol-light.svg` — Symbol-only vector (gold-on-emerald/dark variant)
- `public/brand/haq-symbol-mono-black.svg` & `haq-symbol-mono-white.svg` — Print/document monochrome marks (used on generated legal complaint PDFs)
- `public/brand/haq-logo.png` & `public/brand/haq-symbol.png` — High-DPI transparent PNG exports
- `public/brand/brand-guidelines.md` — Complete usage rules, clear-space geometry, contrast table, and typography specs
- **App Icons & Metadata**:
  - `favicon.ico` (`16x16`, `32x32`), `icon.svg` (light/dark `<style>` media query aware)
  - `apple-icon.png` (`180x180`)
  - PWA icons (`192x192`, `512x512`, plus maskable icon with 20% safe-zone margin on `#123C32`)
  - Open Graph image (`1200x630` branded card) + `manifest.webmanifest`

## 4. Brand Quality Gate Checklist

- [ ] Tested symbol clarity at `16x16`, `32x32`, and `64x64` on both light and dark browser tab bars.
- [ ] Previewed full lockup and symbol on `#123C32`, `#F8F7F2`, `#FFFFFF`, and `#202923`.
- [ ] Verified originality and non-infringement against government and legal organization marks.
- [ ] **Approval Gate**: Presented visual preview to the user and received explicit approval before locking final brand identity.
