---
title: Glassmorphism
description: Glassmorphism as an executable token recipe — translucent material, background blur, 0.68 aura, 20px radius, lg soft shadow, airy density, 262→221 gradient at 135°. Includes the contrast trap most glass UIs fall into.
---

# Glassmorphism

**In one line:** Glassmorphism (iOS 7, 2013 → macOS Big Sur, 2020) makes hierarchy out of *translucency plus blur* instead of shadow — so in a token file it is one material switch plus the tokens that keep it readable: `surface.material: glass` turns blur on and makes the raised surface translucent, and everything else exists to compensate for what transparency costs.

| | |
| --- | --- |
| Best for | Showcase pages, hero panels, players, single-screen instrument panels |
| Signature | Translucent raised surface, background blur, soft aura, wide radius |
| Failure mode | Contrast collapse the moment a busy image passes behind the panel — and it is invisible in a static mockup |

## The recipe

<!--@include: ../_data/glass.md-->

## Where it comes from

Apple shipped translucent layers in iOS 7 (2013) as a way to imply depth without skeuomorphic texture, and returned to a full "material" system with Big Sur (2020). The web adopted the look as `backdrop-filter: blur()` became cheap enough to composite. The lineage matters for one reason: both Apple implementations pair transparency with **strong type contrast and generous spacing** — the blur is the effect, legibility is the requirement.

## Why these values

- **`surface.material: glass` is the single switch.** It flips `--ui-blur` from `none` to a blur and makes the raised surface translucent. In a per-component world this decision would be re-made in every card, dialog and dropdown; here it is one field, which is also why it can be audited.
- **`radius: 20px` with `shadow: lg` (soft).** Blur alone does not read as *material* — without a wide, soft, hue-tinted shadow (`0 22px 44px -18px` at neutral ink alpha) the panel looks like a low-opacity box rather than a sheet lying on top of something.
- **`--ui-aura-opacity: 0.68` light / `0.52` dark.** This is the glow around the surface. Dark mode needs *less*, not more: the same opacity over a dark ground turns milky and the panel stops separating from the background. These are token overrides, not a second theme — `tokens.light` / `tokens.dark` exist for exactly this.
- **`gradient: 262 → 221 @ 135°`.** Purple-to-indigo at a diagonal is the trend's signature. Remove it and glass reads as "frosted grey UI" — still valid, no longer recognizable.
- **`density: airy` → pad `12/18px`, card `22px`, gap `16px`.** Translucency needs breathing room; text sitting near a panel edge shows the background moving behind it and the whole effect degrades into noise.
- **`motion: 240ms standard`.** Blur and opacity transitions under ~200ms read as a glitch rather than a material, because the eye needs a beat to accept the surface as real.

## When it fails, and how to fix it

- **The contrast trap.** `core/contrast.ts` checks contrast against a *surface colour* — but a translucent surface has no fixed backdrop. `ensureContrast` will push text to 4.5:1 against the surface token, and a busy photograph behind the panel can still drop the effective ratio below AA. Two honest fixes: raise the surface opacity (less glass, more readable), or keep imagery out from behind text. This is not solvable purely in the token layer, and pretending otherwise is how glass UIs ship broken.
- **Compositing cost.** `backdrop-filter` forces the browser to re-blur on scroll and during transform. Fine on desktop, visibly janky on low-end Android, and it multiplies with every additional glass element. Limit it to a handful of large panels, never to list rows.
- **LCP.** A full-bleed hero video or large image behind the blur is the single worst thing you can do to Core Web Vitals in this style.
- **Long forms.** Field boundaries dissolve. If the screen is a form, this is the wrong style — not a styling bug to patch.

## Prompting it

```text
Glassmorphism: surface material glass with background blur, raised surfaces translucent at high opacity,
radius 20px, soft lg shadow, aura 0.68 light / 0.52 dark, airy density,
accent gradient from hsl(262 83% 58%) to hsl(221 83% 53%) at 135°, 240ms standard motion.
Keep text on solid (non-translucent) areas and verify contrast against the worst-case backdrop.
```

The last sentence is the part a model will never add on its own, and the part that decides whether the result is usable.

## Try it

[Open this preset in the studio](/studio/) — the component wall is where glass fails first: nested panels, tables and popovers all inherit `--ui-blur`, and the coverage table above shows where Nuxt UI only approximates the mapping.