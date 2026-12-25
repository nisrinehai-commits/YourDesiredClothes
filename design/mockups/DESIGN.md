---
name: Vintage Thrift Euphoria
colors:
  surface: '#F8F3EA'
  surface-dim: '#ebd1f5'
  surface-bright: '#F8F3EA'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#FFFFFF'
  surface-container: '#FBE4EC'
  surface-container-high: '#FBD3E0'
  surface-container-highest: '#FBD3E0'
  on-surface: '#25152f'
  on-surface-variant: '#594046'
  inverse-surface: '#3b2a45'
  inverse-on-surface: '#fcecff'
  outline: '#8d6f76'
  outline-variant: '#e1bec5'
  surface-tint: '#ba005b'
  primary: '#D6246E'
  on-primary: '#ffffff'
  primary-container: '#d6246e'
  on-primary-container: '#fff6f6'
  inverse-primary: '#ffb1c4'
  secondary: '#9a4600'
  on-secondary: '#ffffff'
  secondary-container: '#fe8021'
  on-secondary-container: '#602a00'
  tertiary: '#6f515c'
  on-tertiary: '#ffffff'
  tertiary-container: '#896974'
  on-tertiary-container: '#fff5f7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9e1'
  primary-fixed-dim: '#ffb1c4'
  on-primary-fixed: '#3f001a'
  on-primary-fixed-variant: '#8f0044'
  secondary-fixed: '#ffdbc9'
  secondary-fixed-dim: '#ffb68c'
  on-secondary-fixed: '#321200'
  on-secondary-fixed-variant: '#753400'
  tertiary-fixed: '#ffd9e5'
  tertiary-fixed-dim: '#e3bcc9'
  on-tertiary-fixed: '#2b151e'
  on-tertiary-fixed-variant: '#5b3f49'
  background: '#F8F3EA'
  on-background: '#25152f'
  surface-variant: '#FBD3E0'
typography:
  headline-display:
    fontFamily: Epilogue
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
  headline-display-mobile:
    fontFamily: Epilogue
    fontSize: 34px
    fontWeight: '800'
    lineHeight: 42px
  headline-lg:
    fontFamily: Epilogue
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
  headline-lg-mobile:
    fontFamily: Epilogue
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Epilogue
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Epilogue
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '700'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-md: 1.5rem
  gutter-lg: 2rem
  margin: 1rem
  margin-md: 2rem
  margin-lg: 3.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style
This design system captures a playful, tactile, early-2000s boutique aesthetic combined with modern e-commerce clarity. Tailored for conscious fashion lovers, Gen Z thrifters, and vintage curators, the interface evokes the nostalgic excitement of discovering a rare one-of-a-kind garment on a thrift rack.

The style fuses warm vintage boutique charm with Y2K gloss and candy-coated optimism. Soft, pillowy contours, tactile layered surfaces, and high-energy magenta accents create a space that feels curated, welcoming, and vibrant rather than utilitarian. The emotional goal is delight, intimacy, and exclusivity—celebrating individuality through circular fashion.

## Colors
The palette balances warm nostalgic neutrals with expressive candy tones:

- **Background & Canvas:** Cream (`#F8F3EA`) sets a warm, non-sterile canvas reminiscent of vintage cotton tags and parchment.
- **Primary Brand / Interactive:** Vivid Pink (`#D6246E`) powers primary actions, active navigation states, and interactive callouts. Always paired with crisp white text (`#FFFFFF`) for high-contrast accessibility.
- **Card, Chip & Container Surfaces:** Soft Pink (`#FBD3E0`) forms the foundation for cards, surface layers, and interactive chips, providing warm contrast against the cream ground.
- **Typography & Structural Accents:** Deep Aubergine (`#3B2A45`) serves as primary copy and high-emphasis boundaries, introducing rich editorial depth without the harshness of pitch black. Secondary copy uses Soft Mauve (`#7A5C86`) for metadata and subtle descriptions.
- **Promotions & Drops:** Electric Sunset Orange (`#F87B1B`) is reserved for flash drops, discount badges, and limited-time events, overlaid with deep aubergine (`#3B2A45`) typography.
- **Inventory Statuses:**
  - *Available:* Emerald Forest (`#1F7A4D`) with white text.
  - *Reserved / In Cart:* Golden Amber (`#F5AD18`) with aubergine (`#3B2A45`) text.
  - *Sold / Archived:* Muted Ash Mauve (`#8A8190`) with white text.

## Typography
Typography marries bold editorial 2000s magazine energy with modern e-commerce legibility.

- **Headlines (Epilogue):** Chosen for its punchy geometric quirks, structural character, and bold personality. It brings vintage editorial weight to section heads, drop announcements, and item titles without feeling messy.
- **Body & Labels (Plus Jakarta Sans):** Warm, geometric, and open. It provides effortless readability on garment measurements, fabric compositions, and pricing tags while retaining a welcoming, rounded profile that matches the overall aesthetic.

## Layout & Spacing
The layout follows an adaptive fluid grid structured to display thrifted one-off pieces like a curated editorial rack:

- **Mobile (< 768px):** 4-column layout with `1rem` outer canvas margin and `1rem` column gutters. Product lists render in 2-column compact cards to prioritize browsing speed.
- **Tablet (768px – 1024px):** 8-column layout with `2rem` margin and `1.5rem` gutters.
- **Desktop (> 1024px):** 12-column layout capped at a maximum width of 1320px, flanked by dynamic side margins (minimum `3.5rem`), using `2rem` gutters.

Spacing balances snug, tactile badge groupings with generous breathing room around editorial hero imagery and curated thrift collections.

## Elevation & Depth
Depth in this design system avoids cold, sterile dropshadows in favor of soft, luminous warmth that looks like diffused boutique lighting:

- **Level 0 (Flat Canvas):** Cream `#F8F3EA` baseline.
- **Level 1 (Card & Section Depth):** `#FBD3E0` surface elevated with an ambient, warm tinted shadow: `0px 4px 16px rgba(59, 42, 69, 0.06), 0px 1px 3px rgba(214, 36, 110, 0.04)`.
- **Level 2 (Interactive Floating & Hover):** Buttons, hovering cards, and active filters raise with an energetic Y2K glow: `0px 8px 24px rgba(214, 36, 110, 0.18), 0px 2px 6px rgba(59, 42, 69, 0.08)`.
- **Level 3 (Modals & Drawers):** Overlays sit over a tinted aubergine backdrop (`rgba(59, 42, 69, 0.45)` with 4px backdrop blur) accompanied by deep soft diffusion: `0px 16px 40px rgba(59, 42, 69, 0.22)`.

## Shapes
Shapes lean heavily into exaggerated pill curves and smooth, friendly radii, echoing early-2000s bubble hardware and rounded Y2K accessories. Buttons, filter tags, and status pills employ complete capsule rounding (`9999px`). Content cards, photo frames, and interactive dialogs use smooth, generous arcs to preserve an approachable, squishy tactile identity.

## Components

### Buttons
- **Primary:** Full pill capsule (`roundedness: 3`). Solid vivid pink background (`#D6246E`) with white text (`#FFFFFF`) in `label-lg`. Elevation shifts to Level 2 on hover with a micro-scale transition (`scale(1.02)`).
- **Secondary / Action Outlines:** Full pill capsule. Transparent or light pink background with a 1.5px solid border in `#D6246E`, featuring deep aubergine or vivid pink text.
- **Promotion CTA:** Vibrant orange (`#F87B1B`) pill with deep aubergine (`#3B2A45`) bold label.

### Chips & Filter Tags
- Shaped as full capsules. Default state uses light pink (`#FBD3E0`) background with aubergine text (`#3B2A45`) and subtle tone-on-tone borders. Selected state flips to solid vivid pink (`#D6246E`) with crisp white text.

### Cards (Product & Story)
- Rounded container (`rounded-xl` / 1.5rem) filled with light pink (`#FBD3E0`) or clean ivory with soft pink accents. Padding conforms to `space-md` or `space-lg`. Photography sits in rounded cutouts with warm border highlights. Hover elevates from Level 1 to Level 2.

### Inventory Status Badges
- Compact capsules (`label-sm`, full pill radius) pinned to item cards:
  - *Available:* Solid `#1F7A4D` with white text.
  - *Reserved:* Solid `#F5AD18` with `#3B2A45` text.
  - *Sold:* Solid `#8A8190` with white text and reduced card opacity.

### Form Inputs
- Pill-shaped (`roundedness: 3`) fields on `#FFFFFF` or pale cream surfaces. Border is 1.5px `#7A5C86` at 30% opacity, transitioning on focus to vivid pink `#D6246E` with a subtle pink ambient glow. Placeholder styled in `#7A5C86`.

### Checkboxes & Radio Buttons
- Radios are circular; checkboxes use rounded squares (6px radius). When active, filled with `#D6246E` displaying a white checkmark or center pip. Inactive states feature a 1.5px border in `#7A5C86`.

### Thrift Metadata Tags
- Mini pill tags displaying garment metrics (e.g., "Size: M", "Era: 2002", "100% Silk") using cream `#F8F3EA` fills against the pink card backgrounds, set in `label-sm` with deep aubergine copy.