---
title: Swiss International Style
description: Swiss International Style as an executable token recipe — 2px radius, 1px solid strokes, zero elevation, compact density, -0.02em heading tracking, 140ms linear motion. Values, contrast and framework coverage, computed from the preset.
---

# Swiss International Style

**In one line:** Swiss International Style (International Typographic Style, Basel / Zürich, 1950s) treats the grid, the type scale and a single accent as the entire visual system — so in a token file it is a *subtractive* recipe: no shadow, no radius to speak of, one chromatic colour, everything else carried by alignment and weight.

| | |
| --- | --- |
| Best for | Dense admin UIs, reports, editorial calendars, anything that is read rather than admired |
| Signature | Paper-white surface, near-black ink, one red accent, `0` elevation |
| Failure mode | Spacing off by a few pixels and it instantly reads as a 1990s table dump |

## The recipe

<!--@include: ../_data/swiss.md-->

## Where it comes from

Neue Haas Grotesk was drawn in 1957 in Münchenstein and renamed Helvetica; the same years produced Müller-Brockmann's grid systems and the Basel/Zürich school's teaching that a page is a structure, not a composition. The style's premise is that decoration competes with legibility, and a designer's job is to remove it — which is precisely why it survives as a UI style: it is the only movement whose rules are already expressed as constraints.

## Why these values

- **`radius 2px` rather than `0`.** Corners in a Swiss layout are geometry, not ornament — but a literal 0 is reserved in decink for Art Deco, where the square corner *is* the identity. `2px` is the minimum above that reads as "not decorated" while avoiding the aliased, cheap look of a 0px corner on a 1px border.
- **`elevation: flat` with `shadow: none`.** Hierarchy here comes from the grid, weight contrast and the single accent. A drop shadow adds a *second*, competing depth cue — that is the actual error, not the shadow itself.
- **`density: compact` → pad `6/10px`, card `12px`, gap `8px`.** Information density is the point of the style. Loosening it to `cozy` does not make the page friendlier, it just removes the only thing the style was doing.
- **`headingTracking: -0.02em` against `labelTracking: 0.12em` uppercase.** This one pairing is what makes a Swiss UI recognizable from across the room: tight display type, wide-tracked micro-labels. Both are required — widening the headings or tightening the labels breaks the signature.
- **`motion: 140ms linear`.** Linear easing reads mechanical and neutral; an `expressive` curve would import personality the style deliberately does not have. 140ms is under the threshold where a state change looks like an animation.
- **The neutral is *nearly* achromatic on purpose.** `core/theme-derive.ts` measures the neutral seed's OKLCH chroma: below `0.02` it tints surfaces with only `0.03` of the brand hue, otherwise `0.08`. Swiss keeps a paper-white ground; the same code gives Nordic and Stripe a visibly tinted one. Pure grey is the tell of an unthemed default — this is how it stays almost-grey without becoming one.

## When it fails, and how to fix it

- **The grid is doing the work, and tokens cannot enforce it.** A Swiss theme on a sloppy layout looks *worse* than a plain theme, because the emptiness is now visible. Fix the spacing scale first, then apply the theme.
- **`-0.1px` body tracking plus `-0.02em` heading tracking is already tight.** Tightening further is the single most common way to make this style illegible — and it must never be applied to CJK runs. The stack keeps `'PingFang SC'` after Helvetica for exactly this reason: Latin resolves to Helvetica, CJK falls through to PingFang with its own metrics.
- **`labelTransform: uppercase` is a Latin-only instruction.** Chinese has no case; applying the token to Chinese labels leaves you with wide tracking and no transform, so the label rhythm silently desynchronizes between locales. Decide per locale, or keep micro-labels Latin-only.
- **Seven roles, one accent.** The prescription is one chromatic colour. Adding a second brand colour is where Swiss UIs break first — the accent stops being a signal.

## Prompting it

Naming the style is not enough; name the axes. This is the form that reproduces reliably:

```text
Swiss International Style: radius 2px, 1px solid strokes, no shadow, flat elevation,
compact density, Helvetica-family at 15px/1.45, -0.02em heading tracking,
uppercase micro-labels at 0.12em, 140ms linear transitions.
Only the primary accent may be chromatic; every surface, border and text token stays near-achromatic.
```

Compare with "make it clean and professional" — which resolves to the model's training-set average: blue-violet gradient, 12px radius, Inter, a soft large shadow. That is the *opposite* of this style, and it is what you get when the axes are left unspecified.

## Try it

[Open this preset in the studio](/studio/) — switch the framework selector to Element Plus and compare; the generated coverage table above shows which controls each adapter can honour natively.