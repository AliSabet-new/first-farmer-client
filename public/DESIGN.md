---
name: Premium B2B Agritech
colors:
  surface: '#faf9f6'
  surface-dim: '#dadad7'
  surface-bright: '#faf9f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f4f0'
  surface-container: '#eeeeea'
  surface-container-high: '#e8e8e5'
  surface-container-highest: '#e2e3df'
  on-surface: '#1a1c1a'
  on-surface-variant: '#3e4a3f'
  inverse-surface: '#2f312f'
  inverse-on-surface: '#f1f1ed'
  outline: '#6e7a6f'
  outline-variant: '#bdcabc'
  surface-tint: '#006d39'
  primary: '#006a37'
  on-primary: '#ffffff'
  primary-container: '#008647'
  on-primary-container: '#f6fff4'
  inverse-primary: '#6ddc91'
  secondary: '#38684a'
  on-secondary: '#ffffff'
  secondary-container: '#baefc8'
  on-secondary-container: '#3e6e4f'
  tertiary: '#555e57'
  on-tertiary: '#ffffff'
  tertiary-container: '#6d7770'
  on-tertiary-container: '#f6fff6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f9ab'
  primary-fixed-dim: '#6ddc91'
  on-primary-fixed: '#00210d'
  on-primary-fixed-variant: '#005229'
  secondary-fixed: '#baefc8'
  secondary-fixed-dim: '#9fd2ad'
  on-secondary-fixed: '#00210f'
  on-secondary-fixed-variant: '#205033'
  tertiary-fixed: '#dbe5dc'
  tertiary-fixed-dim: '#bfc9c0'
  on-tertiary-fixed: '#151d18'
  on-tertiary-fixed-variant: '#404942'
  background: '#faf9f6'
  on-background: '#1a1c1a'
  surface-variant: '#e2e3df'
typography:
  display-lg:
    fontFamily: Vazirmatn, beVietnamPro
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 60px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Vazirmatn, beVietnamPro
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: Vazirmatn, beVietnamPro
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Vazirmatn, workSans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Vazirmatn, workSans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Vazirmatn, workSans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Vazirmatn, workSans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
---

## Brand & Style

The design system is engineered for a high-trust B2B marketplace catering to agricultural supply partners and logistics providers. The brand personality is professional, institutional, and reliable, moving away from "rustic" tropes toward a modern, industrial, and technology-driven aesthetic. 

The visual style is **Corporate Modern** with a focus on high-density information management and clear transactional flows. It utilizes heavy whitespace to maintain clarity in complex data environments, while soft rounded corners and subtle shadows provide a premium, "SaaS-like" feel that differentiates the platform from legacy industrial software. The interface must evoke a sense of efficiency, scale, and cross-border trade reliability.

## Colors

The palette is anchored by a deep **Agricultural Green**, representing growth and stability. This is supported by a range of **Soft Sages** and **Earth Tones** used for secondary actions and background layering, ensuring the UI feels grounded.

- **Primary (#0B8F4D):** Used for main CTAs, active states, and brand-critical elements.
- **Secondary (#7CAE8B):** A muted sage used for secondary buttons and graphical accents.
- **Neutral / Surface:** A sophisticated range of greys with green undertones. Surface backgrounds utilize off-whites (#F9FAFA) to reduce eye strain during long procurement sessions.
- **Semantic Colors:** Critical for logistics; use a clear Amber for "In Transit" and a deep Blue for "Invoice Generated."

## Typography

The typography system prioritizes legibility for high-density logistics data. While English fallback fonts are provided, the primary implementation uses **Vazirmatn** (or a similar high-quality Persian Sans-Serif) to ensure proper RTL balance and professional weight distribution.

- **Headlines:** Bold and structured, used for product categories and dashboard sections.
- **Body:** Open counters and generous line heights to ensure readability in long-form contracts and supply lists.
- **Numerical Data:** Monospaced or tabular figures should be used for weight (kg/ton), currency, and tracking numbers to ensure vertical alignment in tables.
- **RTL Considerations:** Text alignment is right-justified by default. Use `letter-spacing: 0` for Persian characters to maintain script integrity.

## Layout & Spacing

This design system utilizes a **Fluid Grid** with a 12-column structure for desktop and a 4-column structure for mobile. 

- **RTL Layout:** The layout must mirror completely. Sidebars appear on the right, and the directional flow of progress bars or breadcrumbs starts from the right.
- **Spacing Rhythm:** Based on a 4px baseline. Components use 16px (4 units) or 24px (6 units) of internal padding to maintain a spacious, premium feel even when data-heavy.
- **Density:** In logistics dashboards, a "Compact" spacing mode (8px internal padding) is permitted for large data tables.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Ambient Shadows**. This design system avoids harsh borders in favor of soft depth cues.

- **Level 0 (Base):** Soft sage-tinted greys for the application background.
- **Level 1 (Cards):** White surfaces with a very subtle 1px border (#E5EAE6) and no shadow. Used for secondary content.
- **Level 2 (Active Elements):** Soft, diffused shadows (Y: 4px, Blur: 12px, Color: rgba(11, 143, 77, 0.08)). Used for primary dashboard widgets.
- **Level 3 (Modals/Overlays):** Elevated with a deep, diffused shadow to focus attention on critical B2B transactions.

## Shapes

The shape language is consistently **Rounded**, signaling modern accessibility and high-end software quality.

- **Standard Elements:** Buttons, inputs, and small chips use a 16px radius.
- **Containers:** Large cards and dashboard modules use a 24px radius (`rounded-xl`).
- **Interactive States:** On hover, focus states should maintain the same corner radius but may introduce a 2px outer glow in the primary green color.

## Components

### Buttons & Inputs
- **Primary Button:** Solid #0B8F4D with 16px rounded corners. Text is white, centered.
- **Input Fields:** Backgrounds are off-white (#F3F5F3) with a 1px stroke. Labels are top-aligned, right-justified.

### Logistics Cards
- **Supply Cards:** Feature a prominent image of the commodity, followed by a bold price per unit and a "Verified Supplier" badge.
- **Tracking Modules:** Horizontal steppers for logistics flow (Ordered → Processing → In Transit → Delivered), moving Right-to-Left.

### Data Tables
- **B2B Grid:** High-contrast headers with a light sage background. Row hovering should trigger a subtle shift in background color to #F0F4F1. Action buttons (Edit, View, Reorder) should be icon-only or text-link style to reduce visual noise.

### Status Chips
- **Status Indicators:** Pills with 32px (full) rounded corners. Use low-saturation background tints with high-saturation text (e.g., Light Green background with Dark Green text for "Active").