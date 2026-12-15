---
name: haq-animation-motion
description: >-
  Governs restrained, high-trust animation and micro-interactions for Haq Pakistan AI using
  Motion (motion/react) and open-source React Bits client islands, with strict reduced-motion
  accessibility and mobile performance limits. Activate when adding transitions, streaming chat
  reveals, loading states, or interactive motion components.
---

# Haq Animation & Motion Design

Civic and legal platforms win trust through calm precision, never theatrical flashiness. Follow these rules whenever adding animations or interactive visual components.

## 1. Library & Licensing Rules

- **Motion (`motion` / `motiondivision/motion` — MIT License)**:
  - Import from `"motion/react"` inside Client Components (`'use client'`), or `"motion/react-client"` when animating from RSC wrappers.
  - Never use paid `Motion+` dependencies.
- **React Bits (`DavidHDev/react-bits` — Free Open-Source Core only)**:
  - Copy only individual, lightweight, open-source UI components directly into `src/components/visual/` as explicit `'use client'` islands.
  - Never use `React Bits Pro` or heavy continuous WebGL/Canvas shaders that drain battery or drop below 60fps on budget Pakistani Android phones.
- **GSAP**: Do not add GSAP unless a specific scroll-choreographed interaction cannot be achieved cleanly with `motion/react` + CSS transitions (avoid bundle bloat).

## 2. Motion Choreography & Timing Tokens

- **Micro-interactions** (buttons, citation pills, language toggle, tabs): `120ms–180ms`, ease `[0.22, 1, 0.36, 1]` (`easeOutQuint`-style crisp deceleration).
- **Panel & Drawer Reveals** (citation inspector, mobile navigation, filter sheets): `220ms–280ms`, subtle `opacity: 0 -> 1` + `y: 6px -> 0` (or `x` logical direction respecting `dir="rtl"` vs `dir="ltr"`!).
- **AI Streaming & Step Progress**:
  - Smoothly animate stage transitions across `Clarifying -> Searching Verified Laws -> Validating Citations -> Ready`.
  - Never bounce or jitter incoming Urdu/English text lines during token streaming.
- **Logo Motion Restraint**:
  - Permit at most a single calm `400ms` opacity/stroke entrance on initial brand hero load.
  - **Never** spin, pulse, float, or loop-animate the Haq shield logo continuously.

## 3. Accessibility & Performance Checklist

- [ ] **Reduced Motion Mandatory**: Wrap Motion trees in `<MotionConfig reducedMotion="user">` and pair CSS animations with `motion-reduce:transition-none motion-reduce:animate-none`. When `prefers-reduced-motion: reduce` is active, replace spatial translations with instant or `100ms` opacity crossfades.
- [ ] **RTL-Aware Slide Directions**: In Urdu (`dir="rtl"`), forward step transitions and drawers must invert horizontal direction so progression flows naturally right-to-left.
- [ ] **Compositor-Only Properties**: Animate only `transform` (`x`, `y`, `scale`, `rotate`) and `opacity` (plus occasional `height`/`AnimatePresence` layout transitions on accordions). Never animate `top`, `left`, `width`, or heavy `filter: blur()` on large containers.
