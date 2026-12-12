---
title: Design styles
description: 18 design styles as executable token recipes — movements, product design systems and visual trends, each with its radius, stroke, elevation character, material, density, type and motion values.
---

# Design styles

A style is not a palette. In decink every style is declared as **8 axes** — corner radius, stroke, elevation character, shadow scale, surface material, density, type, motion — and the semantic tokens (on-colours, text ladder, tinted surfaces, derived dark mode) are computed from those seeds by `core/theme-derive.ts`.

That is why these pages can be specific. Each one lists the exact values, the contrast each pairing actually reaches, and which framework can honour it.

## Three families, one distinction

The families differ in **where the constraint comes from** — not in how they look.

| Family | Constraint from | Examples | What the model gets wrong |
| --- | --- | --- | --- |
| **Movement** | Aesthetic intent, from paper and print | [Swiss International Style](/styles/swiss/), Bauhaus, Art Deco, Nordic, Wabi-sabi, Memphis, Y2K | Treats them as colour themes, then misses that the grid and the stroke carry the style |
| **System** | Engineering rules, published as specs | Apple HIG, Material 3, Fluent 2, IBM Carbon, Stripe, Linear, Vercel/Geist | Copies the surface (radius, colour) without the hierarchy mechanism — Material's depth is tonal, Apple's is material, not shadow |
| **Trend** | Imitation of what is popular | [Glassmorphism](/styles/glass/), Neobrutalism, Neumorphism, Bento | Produces a single pretty control that collapses into an unusable screen at density |

## The 18

| Style | Family | Era / origin | Character in one line |
| --- | --- | --- | --- |
| **[Swiss International Style](/styles/swiss/)** | movement | 1950s · Basel / Zürich | Paper white, near-black ink, one red accent, zero shadow |
| Bauhaus | movement | 1919–1933 · Weimar / Dessau | Primary red/blue/yellow, 2px strokes, square corners, 800 weight |
| Art Deco | movement | 1925–1939 · Paris | Deep green and brass, double hairline borders, serif capitals, wide tracking |
| Nordic | movement | 1950s– · Scandinavia | Misty blue-grey, 16px radius, soft shadow, 1.7 line height |
| Wabi-sabi | movement | 15c– · Japan | Clay and ash, no shadow, low saturation, serif headings, slow motion |
| Memphis | movement | 1981–1987 · Milan | Clashing colour, black 3px stroke, hard 6px offset shadow |
| Y2K | movement | 1998–2004 · Web 1.0 | Blue-violet gradient, full pill radius, glow |
| Apple HIG | system | 2013– · Cupertino | Hierarchy from material and spacing, not colour |
| Material 3 | system | 2014– · Google | Hierarchy from tonal surface containers, shadows switched off |
| Fluent 2 | system | 2017– · Microsoft | 1px stroke plus acrylic, cool grey ground |
| IBM Carbon | system | 2018– · IBM | 8px grid, 0–2px radius, flat, 14px base, high density |
| Stripe | system | 2011– · San Francisco | Refined type scale, 135° gradient, tinted shadow |
| Linear | system | 2019– · remote | Hairline stroke, near-invisible inner glow, dark-first |
| Vercel / Geist | system | 2020– · Geist | Black and white, weight contrast, no decoration |
| **[Glassmorphism](/styles/glass/)** | trend | 2013–2020 · iOS 7 / Big Sur | Translucent surface, background blur, aura |
| Neobrutalism | trend | 2021– · Gumroad | Black stroke, hard shadow, saturated blocks |
| Neumorphism | trend | 2019–2021 · Dribbble | Symmetric dual shadows, same-colour relief, zero border |
| Bento | trend | 2020– · Apple / Linear | 20px cards, one warm accent — a layout style, not a visual one |

<sub>Two deep dives are published. The rest are being written in batches; the values above already run in the studio.</sub>