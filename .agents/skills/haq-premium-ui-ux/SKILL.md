---
name: haq-premium-ui-ux
description: >-
  Defines the UI/UX architecture, editorial legal-tech visual hierarchy, native Urdu RTL and
  English LTR bidirectional design, accessibility (WCAG AA), and low-bandwidth performance standards
  for Haq Pakistan AI. Activate when designing or coding pages, components, forms, chat interfaces,
  or dashboards.
---

# Haq Premium UI/UX Design

Haq Pakistan AI must feel like a world-class civic-tech and modern legal-tech institution—combining the editorial authority of **Harvey AI**, the warm paper-like humanistic clarity of **Anthropic**, and the structural dashboard precision of **Stripe** and **Mercury**.

## 1. Anti-Generic Design Rules

- **NEVER build** a generic purple/blue SaaS template, crypto neon glow landing page, clichéd scales-of-justice clipart banner, or cluttered 1990s government portal.
- **Visual Hierarchy**:
  - Primary light surface: **Warm Ivory (`#F8F7F2`)** with **Pure White (`#FFFFFF`)** elevated cards and **1px hairline borders** (`#202923`/10% opacity).
  - Primary dark/authority surface: **Deep Emerald (`#123C32`)** and **Forest Green (`#1B5545`)** for hero command surfaces, institutional banners, and primary CTAs.
  - Primary ink: **Charcoal (`#202923`)**—never harsh `#000000`.
  - Restrained accent: **Muted Gold (`#C9A96E`)** strictly for verified-law badges, subtle dividers, active focus indicators, and the shield mark—never loud metallic gold gradients.

## 2. Three Distinct Product Experiences

Design tailored layouts and information densities for each surface:
1. **Public Website**: High-trust editorial hero with immediate interactive situation entry ("What problem are you facing?"), verified rights categories, transparent citation showcase, emergency helpline strip, and clear trust disclaimers.
2. **Citizen Application**: Calm, step-by-step guided workspace—Ask Haq AI split-view (chat + live verified law citations & action checklist), Document Analyzer with redaction preview, Complaint Builder with live bilingual preview/edit/print/PDF, and Saved Cases tracker.
3. **Admin Dashboard**: High-density Mercury/Stripe-style operational interface—side-by-side statutory source verification diff view, publication approval queue, outdated-law alerts, authority/helpline editor, feedback triage, and immutable audit logs.

## 3. Native Bidirectional (Urdu RTL + Roman Urdu + English LTR) Rules

Urdu must feel native and editorially crafted—never like an English layout with Urdu strings pasted in.
- **Typography**:
  - English & Roman Urdu (`dir="ltr"`): `Inter` with tight tracking on headings (`-0.02em`), `1.5–1.6` body line-height, and `tabular-nums` for dates/sections/fees.
  - Urdu (`dir="rtl"`, `lang="ur"`): `Noto Sans Arabic` (or paired Urdu-optimized Nastaliq/Naskh fallback stack) with generous line-height (`1.8–2.0`) and `0` letter-spacing (never apply negative letter-spacing to Arabic/Urdu script!).
- **Logical CSS Properties Only**:
  - Always use Tailwind logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `border-s-*`, `rounded-s-*`. Never hardcode `ml-*`, `mr-*`, `pl-*`, `pr-*`, `text-left`, or `text-right` on directional UI elements.
  - Flip directional icons (`ChevronRight`, `ArrowRight`, breadcrumbs, stepper arrows) automatically in RTL (`rtl:rotate-180`), while keeping universal icons (checkmarks, shield logo, phone, search magnifying glass) unflipped.
- **Lossless Language Switcher**: Switching between `اردو`, `Roman Urdu`, and `English` in the header or chat bar must preserve the active route, form state, and conversation ID without page reload data loss.

## 4. Mandatory Component States & Accessibility Checklist

Before marking any UI screen complete, verify:
- [ ] **Loading & Skeleton States**: Purpose-built shimmer/skeleton placeholders matching card geometry (no blank white flashes or raw `"Loading..."` text).
- [ ] **Empty States**: Helpful guidance + clear primary action (e.g., "No saved cases yet — start by describing an issue or browsing Citizen Rights").
- [ ] **Error & Quota States**: Human-readable recovery options in simple language (including offline/slow-network retry and AI free-tier quota fallback to direct law search).
- [ ] **Toast & Form Feedback**: Accessible inline Zod field errors (`aria-invalid`, `aria-describedby`) + non-intrusive toast notifications.
- [ ] **Mobile & Low-Bandwidth First**: Touch targets >= `44x44px`, zero horizontal overflow at `320px–390px` viewport width, minimal client JS bundle for fast load on Pakistani 3G/4G mobile connections.
