# Trading Funded Account Platform — Design System

## Overview
Professional dark trading terminal UI. Metric hierarchy, color-coded signals (emerald profit/buy, coral loss/sell, cyan highlights), high-information density. Geometric precision with minimal decoration.

## Aesthetic Direction
Terminal-grade fintech UI inspired by Bloomberg, Figma. Dark immersion, sharp color accents signaling market direction. Every pixel serves function — no visual waste.

## Color Palette

| Role | OKLCH | Usage |
|------|-------|-------|
| **Primary (Emerald)** | `0.65 0.14 142` | Buy signals, profit states, success, growth |
| **Secondary (Coral)** | `0.63 0.18 21` | Sell signals, loss states, warnings, drawdown |
| **Accent (Cyan)** | `0.72 0.16 230` | Active selections, highlights, interactive focus |
| **Background** | `0.08 0 0` | Deep immersive dark |
| **Card** | `0.12 0 0` | Elevated content areas |
| **Foreground** | `0.95 0 0` | Primary text, high contrast |
| **Muted** | `0.22 0 0` | Secondary labels, helper text |
| **Border** | `0.18 0 0` | Subtle 1px dividers |

## Typography

| Role | Font | Usage |
|------|------|-------|
| **Display** | Space Grotesk | Headers, phase badges, titles — modern, geometric |
| **Body** | Lora | Labels, descriptions, rules — refined serif |
| **Mono** | JetBrains Mono | Metrics, prices, balance, code — terminal feel |

### Type Scale
- **Metrics**: 24px mono bold (balance, equity, P&L)
- **Headers**: 18px display semibold (section titles)
- **Labels**: 12px uppercase body (field names)
- **Body**: 14px body regular (descriptions)
- **Footnote**: 11px muted (hints, timestamps)

## Structural Zones

| Zone | Background | Border | Usage |
|------|-----------|--------|-------|
| **Header** | `card` | `border` bottom 1px | Account status badge, logo, user menu |
| **Sidebar** | `sidebar` | `sidebar-border` right 1px | Navigation (Dashboard, Positions, Rules, Settings) |
| **Chart Area** | `background` | None | Full-bleed TradingView chart, no container border |
| **Content Cards** | `card` | `border` 1px | Open positions, challenge panels, metrics |
| **Buttons** | Primary/Secondary | Rounded 4px | No shadow; opacity hover/active |
| **Mobile Sidebar** | `sidebar` | Overlay modal | Collapses to hamburger <768px |

## Shape Language
- **Buttons/Cards**: `rounded-sm` (4px) — geometric, precise
- **Spacing scale**: 4px, 8px, 12px, 16px, 24px, 32px — strict grid
- No decorative softness; minimal, functional radii

## Motion & Interaction

| Element | Type | Duration | Easing |
|---------|------|----------|--------|
| Button hover | Opacity fade | 0.2s | ease-out |
| Modal/overlay | Slide-up + fade | 0.2s | ease-out |
| Progress bar | Width expand | 0.3s | ease-in-out |
| Sidebar collapse | Width shrink | 0.2s | ease-out |

Clean, professional motion; no bounce, no scale animations.

## Component Patterns
- **Buttons**: Primary emerald, secondary coral, accent cyan. Opacity changes only; no shadows.
- **Metrics display**: Mono 24px, color-coded (green profit, red loss). Labels 12px uppercase muted.
- **Progress bars**: Width animation, background `muted/30`, fill emerald (Phase 1) or cyan (Phase 2).
- **Tables**: Alternating row backgrounds `muted/10` and `muted/5`. Right-aligned numbers, left-aligned labels.
- **Modal overlays**: Backdrop blur, card with border, colored confirm buttons.

## State Colors
- **Active/Selected**: Cyan (`0.72 0.16 230`)
- **Profit/Positive**: Emerald (`0.65 0.14 142`)
- **Loss/Negative**: Coral (`0.63 0.18 21`)
- **Pending/Neutral**: Muted (`0.22 0 0`)
- **Disabled**: Muted foreground 50% opacity

## Responsive Design
- **Mobile** (<768px): Sidebar collapses to hamburger, chart full-width, stacked panels
- **Tablet** (768-1024px): Sidebar toggles, 2-column layout for panels
- **Desktop** (>1024px): Full sidebar, 3-column layout, modals

## Contrast & Accessibility
- Foreground on background: ΔE > 80 (AAA)
- Primary on background: ΔE > 40 (AA+)
- 44px minimum touch target for all interactive elements

## Key Differentiators
1. **Color-coded signals**: Emerald buy/profit, coral sell/loss — instant visual scanning
2. **Metric-first hierarchy**: Balance, equity, P&L prominent in mono 24px
3. **Terminal aesthetic**: Minimal borders, sharp corners, high-contrast text
4. **Challenge layering**: Phase 1, Phase 2, unlock status via card elevation
5. **No visual waste**: Every pixel serves trader decision-making

## Dark Mode Only
No light mode variant — dark immersion core to trading experience and aesthetic.
