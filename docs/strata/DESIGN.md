---
version: alpha
name: Strata
description: DigiCert's design system, implemented as @digicert/dcone-common-ui — a React + TypeScript component library built on Ant Design 5 with Strata theming.
colors:
  # Brand
  digicert-blue: "#0174C3"
  digicert-cyan: "#20CCDE"
  # Blue — brand primary ramp
  blue-50: "#EDF6FC"
  blue-100: "#94D2FC"
  blue-200: "#1297F3"
  blue-300: "#0174C3"
  blue-400: "#0165AC"
  blue-500: "#015A99"
  blue-600: "#004A80"
  blue-700: "#003E6B"
  blue-800: "#002947"
  blue-900: "#002036"
  # Neutral
  neutral-50: "#F9FAFB"
  neutral-100: "#F0F3F5"
  neutral-200: "#E7EBEF"
  neutral-300: "#D6DCE1"
  neutral-400: "#C1C8CD"
  neutral-500: "#A0AAB0"
  neutral-600: "#757D82"
  neutral-700: "#636A6E"
  neutral-800: "#44484A"
  neutral-900: "#353535"
  white: "#FFFFFF"
  black: "#000000"
  # Status — success
  success-50: "#DEF8DE"
  success-100: "#27A872"
  success-200: "#1C7852"
  # Status — error
  error-50: "#FFE6E5"
  error-100: "#DC2626"
  error-200: "#AD0C0C"
  # Status — warning
  warning-50: "#FEEFCB"
  warning-100: "#F5B517"
  warning-200: "#955925"
  # Status — info
  info-50: "#E2EEFF"
  info-100: "#0F73FF"
  info-200: "#0048AC"
  # Accents
  teal-100: "#E2FBFE"
  teal-600: "#0E7885"
  cli-pink: "#DA3465"
  ai-purple: "#8B5CF6"
  # Semantic roles
  primary: "{colors.blue-300}"
  on-primary: "{colors.white}"
  primary-strong: "{colors.blue-500}"
  secondary: "{colors.blue-500}"
  on-secondary: "{colors.white}"
  tertiary: "{colors.success-100}"
  on-tertiary: "{colors.success-200}"
  neutral: "{colors.neutral-500}"
  surface: "{colors.white}"
  surface-subtle: "{colors.neutral-50}"
  surface-container: "{colors.neutral-100}"
  on-surface: "{colors.neutral-900}"
  on-surface-variant: "{colors.neutral-700}"
  on-surface-disabled: "{colors.neutral-500}"
  outline: "{colors.neutral-400}"
  outline-subtle: "{colors.neutral-200}"
  error: "{colors.error-200}"
  on-error: "{colors.white}"
  focus-ring: "{colors.blue-200}"
typography:
  display-lg:
    fontFamily: Roboto
    fontSize: 44px
    fontWeight: 300
    lineHeight: 64px
    letterSpacing: 0.053px
  display-md:
    fontFamily: Roboto
    fontSize: 40px
    fontWeight: 300
    lineHeight: 60px
    letterSpacing: 0.053px
  display-sm:
    fontFamily: Roboto
    fontSize: 36px
    fontWeight: 300
    lineHeight: 52px
    letterSpacing: 0.053px
  h1:
    fontFamily: Roboto
    fontSize: 32px
    fontWeight: 400
    lineHeight: 48px
    letterSpacing: 0.038px
  h2:
    fontFamily: Roboto
    fontSize: 28px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: 0.038px
  h3:
    fontFamily: Roboto
    fontSize: 24px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: 0.038px
  h4:
    fontFamily: Roboto
    fontSize: 20px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0.038px
  h5:
    fontFamily: Roboto
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0.038px
  h6:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.038px
  subtitle-1:
    fontFamily: Roboto
    fontSize: 18px
    fontWeight: 500
    lineHeight: 28px
  subtitle-2:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
  body-lg:
    fontFamily: Roboto
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: Roboto
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-sm:
    fontFamily: Roboto
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  label-md:
    fontFamily: Roboto
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.14px
  label-sm:
    fontFamily: Roboto
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.016px
  label-lg:
    fontFamily: Roboto
    fontSize: 18px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0.022px
  helper:
    fontFamily: Roboto
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.014px
  tag:
    fontFamily: Roboto
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.014px
  link:
    fontFamily: Roboto
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  code:
    fontFamily: Roboto Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
rounded:
  none: 0px
  xs: 2px
  sm: 3px
  md: 4px
  lg: 8px
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  "2x": 24px
  "3x": 28px
  "4x": 32px
  "5x": 40px
  "6x": 48px
  "7x": 56px
  "8x": 64px
  "9x": 72px
components:
  button-primary:
    backgroundColor: "{colors.blue-300}"
    textColor: "{colors.white}"
    borderColor: "{colors.blue-500}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.blue-500}"
    borderColor: "#004D78"
  button-primary-disabled:
    backgroundColor: "{colors.neutral-50}"
    textColor: "{colors.neutral-500}"
    borderColor: "{colors.neutral-200}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.blue-500}"
    borderColor: "{colors.blue-500}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
    height: 48px
  button-secondary-hover:
    backgroundColor: "{colors.blue-50}"
  button-secondary-active:
    backgroundColor: "{colors.blue-100}"
  button-tertiary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.success-200}"
    borderColor: "{colors.success-100}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
  button-tertiary-hover:
    backgroundColor: "#EAFFF6"
    borderColor: "#15945F"
  button-destructive:
    backgroundColor: "{colors.error-100}"
    textColor: "{colors.white}"
    borderColor: "#A43017"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
  button-destructive-hover:
    backgroundColor: "#A43017"
    borderColor: "#711B08"
  button-destructive-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.error-200}"
    borderColor: "{colors.error-200}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
  button-destructive-outline-hover:
    backgroundColor: "#FFEEEC"
    textColor: "#AB341F"
  button-borderless:
    backgroundColor: transparent
    textColor: "{colors.blue-300}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
  button-borderless-hover:
    backgroundColor: "{colors.blue-50}"
    textColor: "{colors.blue-500}"
  button-neutral:
    backgroundColor: "{colors.neutral-200}"
    textColor: "{colors.neutral-900}"
    borderColor: "{colors.neutral-400}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
  button-neutral-hover:
    backgroundColor: "{colors.neutral-300}"
  card:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.neutral-200}"
    rounded: "{rounded.lg}"
    padding: "{spacing.2x}"
  card-clickable:
    borderColor: "{colors.neutral-300}"
  card-clickable-hover:
    backgroundColor: "{colors.neutral-50}"
    borderColor: "{colors.neutral-300}"
  card-clickable-active:
    backgroundColor: "{colors.blue-50}"
    borderColor: "{colors.blue-500}"
  input-field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.neutral-900}"
    borderColor: "{colors.neutral-400}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: "{spacing.sm}"
    height: 48px
  input-field-hover:
    backgroundColor: "{colors.neutral-50}"
  input-field-focus:
    borderColor: "{colors.digicert-blue}"
  input-field-invalid:
    borderColor: "{colors.error-100}"
  input-field-disabled:
    backgroundColor: "{colors.neutral-100}"
    textColor: "{colors.neutral-400}"
    borderColor: "{colors.neutral-200}"
  input-label:
    textColor: "{colors.neutral-900}"
    typography: "{typography.label-md}"
  input-help:
    textColor: "{colors.neutral-700}"
    typography: "{typography.helper}"
  input-error:
    textColor: "{colors.error-200}"
    typography: "{typography.helper}"
  checkbox:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.neutral-600}"
    rounded: "{rounded.xs}"
    size: 16px
  checkbox-checked:
    backgroundColor: "{colors.blue-300}"
    borderColor: "{colors.blue-300}"
    textColor: "{colors.white}"
  checkbox-checked-hover:
    backgroundColor: "{colors.blue-500}"
    borderColor: "{colors.blue-500}"
  checkbox-disabled:
    backgroundColor: "{colors.neutral-100}"
    borderColor: "{colors.neutral-400}"
  radio:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.neutral-600}"
    size: 16px
  radio-checked:
    borderColor: "{colors.blue-300}"
  tag-active:
    backgroundColor: "{colors.success-50}"
    borderColor: "{colors.success-100}"
    textColor: "{colors.success-200}"
    typography: "{typography.tag}"
    rounded: "{rounded.md}"
  tag-info:
    backgroundColor: "{colors.info-50}"
    borderColor: "{colors.info-100}"
    textColor: "{colors.info-200}"
    typography: "{typography.tag}"
    rounded: "{rounded.md}"
  tag-warning:
    backgroundColor: "{colors.warning-50}"
    borderColor: "{colors.warning-100}"
    textColor: "{colors.warning-200}"
    typography: "{typography.tag}"
    rounded: "{rounded.md}"
  tag-danger:
    backgroundColor: "{colors.error-50}"
    borderColor: "{colors.error-100}"
    textColor: "{colors.error-200}"
    typography: "{typography.tag}"
    rounded: "{rounded.md}"
  tag-inactive:
    backgroundColor: "{colors.neutral-100}"
    borderColor: "{colors.neutral-500}"
    textColor: "{colors.neutral-700}"
    typography: "{typography.tag}"
    rounded: "{rounded.md}"
  tag-generic:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.neutral-600}"
    textColor: "{colors.neutral-900}"
    typography: "{typography.tag}"
    rounded: "{rounded.md}"
  alert-info:
    backgroundColor: "{colors.blue-50}"
    borderColor: "{colors.blue-100}"
    textColor: "{colors.neutral-900}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  alert-success:
    backgroundColor: "{colors.success-50}"
    borderColor: "{colors.success-100}"
    textColor: "{colors.neutral-900}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  alert-warning:
    backgroundColor: "{colors.warning-50}"
    borderColor: "{colors.warning-100}"
    textColor: "{colors.neutral-900}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  alert-error:
    backgroundColor: "{colors.error-50}"
    borderColor: "{colors.error-100}"
    textColor: "{colors.neutral-900}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  alert-general:
    backgroundColor: "{colors.neutral-100}"
    borderColor: "{colors.neutral-400}"
    textColor: "{colors.neutral-900}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  tooltip-dark:
    backgroundColor: "{colors.neutral-900}"
    textColor: "{colors.white}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.sm}"
  tooltip-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.neutral-900}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.sm}"
  popover:
    backgroundColor: "{colors.blue-700}"
    textColor: "{colors.white}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
  modal:
    backgroundColor: "{colors.white}"
    textColor: "{colors.neutral-900}"
    rounded: "{rounded.xs}"
    padding: "{spacing.2x}"
  pill:
    backgroundColor: "{colors.white}"
    textColor: "{colors.neutral-900}"
    borderColor: "{colors.neutral-600}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
  code-inline:
    textColor: "{colors.cli-pink}"
    typography: "{typography.code}"
  code-block:
    backgroundColor: "{colors.neutral-50}"
    textColor: "{colors.neutral-900}"
    borderColor: "{colors.neutral-300}"
    typography: "{typography.code}"
    rounded: "{rounded.lg}"
  code-block-header:
    backgroundColor: "{colors.neutral-100}"
    textColor: "{colors.neutral-900}"
    padding: "{spacing.sm}"
  ai-button:
    backgroundColor: "{colors.digicert-blue}"
    textColor: "{colors.white}"
    borderColor: "{colors.blue-500}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  feature-status:
    backgroundColor: "{colors.teal-100}"
    textColor: "{colors.teal-600}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
  table:
    backgroundColor: "{colors.white}"
    borderColor: "{colors.neutral-300}"
    rounded: "{rounded.lg}"
  table-header:
    backgroundColor: "{colors.neutral-100}"
    textColor: "{colors.neutral-800}"
    typography: "{typography.tag}"
    padding: "{spacing.md}"
  table-row-hover:
    backgroundColor: "{colors.blue-50}"
  nav-bar:
    backgroundColor: "{colors.blue-600}"
    textColor: "{colors.white}"
    typography: "{typography.body-md}"
  nav-bar-item-active:
    backgroundColor: "{colors.blue-300}"
    textColor: "{colors.white}"
  nav-sub-bar:
    backgroundColor: "{colors.blue-700}"
    textColor: "{colors.white}"
  side-rail:
    backgroundColor: "{colors.white}"
    textColor: "{colors.neutral-700}"
    typography: "{typography.body-md}"
  side-rail-item-active:
    backgroundColor: "{colors.neutral-200}"
    textColor: "{colors.neutral-900}"
  metric-severity-minor:
    textColor: "{colors.blue-500}"
    backgroundColor: "{colors.info-50}"
  metric-severity-moderate:
    textColor: "{colors.warning-200}"
    backgroundColor: "{colors.warning-50}"
  metric-severity-major:
    textColor: "{colors.error-200}"
    backgroundColor: "{colors.error-50}"
  metric-severity-positive:
    textColor: "{colors.success-200}"
    backgroundColor: "{colors.success-50}"
---

# Strata

> **Build with `@digicert/dcone-common-ui` first.** Any file, screen, or prototype made
> from this document — by a person or an AI tool — uses the library's components
> wherever one exists. When nothing in the library fits and you build something custom,
> record it in a `DESIGN-DEVIATIONS.md` next to the prototype. See
> [Common-UI First](#common-ui-first) and [Recording Deviations](#recording-deviations).

## Brand & Style

Strata is the design system behind DigiCert's console products — certificate lifecycle
management, trust lifecycle, and the dashboards that surround them. Its audience is
security and PKI administrators doing consequential, detail-heavy work: revoking a
certificate, approving an order, reading an expiry chart at a glance. The system is
tuned for that job rather than for delight.

The personality is **calm, precise, and unmistakably enterprise**. Interfaces are
dense but never cramped, information-forward, and quiet about themselves. Color is
rationed: the page is white and light gray, and saturated color appears only where it
carries meaning — a primary action, a status, a severity. Nothing decorative competes
with the data.

Strata is implemented as `@digicert/dcone-common-ui`, a React + TypeScript library that
wraps Ant Design 5 primitives in DigiCert theming via `ThemeProvider`. When building for
DigiCert, compose the library's existing components rather than restyling Ant Design
directly.

## Colors

The palette is a single brand blue ramp against a ten-step neutral ramp, plus four
status families. Every non-neutral color is functional.

- **DigiCert Blue (#0174C3):** The brand primary. It drives all primary actions, links,
  selected states, and the focus ring family. Its darker sibling `blue-500` (#015A99)
  is the border and hover partner so that a solid blue button reads as one shape rather
  than a floating fill. Blue text is a promise that the text is clickable — never use it
  to emphasize a word in a heading or a sentence.
- **DigiCert Cyan (#20CCDE):** Reserved for the input focus glow and brand moments. It
  is never a background, a text color, or a gradient stop — on white it is roughly 2:1,
  which fails contrast at any size.
- **Neutral (#F9FAFB → #353535):** The workhorse. `neutral-50`/`100` are surfaces,
  `200`/`300` are borders and dividers, `400`/`500` are disabled and placeholder states,
  `600` is for control borders (checkbox, radio) and icons, `700` is secondary text, and
  `900` (#353535 — a soft near-black, not pure black) is all primary text. `600` is never
  text: at roughly 4.2:1 on white it fails WCAG AA at body and helper sizes.
- **Success (#27A872 / #1C7852), Warning (#F5B517 / #955925), Error (#DC2626 / #AD0C0C),
  Info (#0F73FF / #0048AC):** Each status family is a three-step triad — a `50` tint for
  the fill, a `100` for the border and icon, and a `200` darkened for text. Text always
  uses the `200` step so that colored chips and banners still clear WCAG AA. Status
  colors mean status and nothing else — not upsell badges, not decoration.
- **Accents:** `cli-pink` for inline code, `teal` and `ai-purple` for AI-adjacent
  surfaces. These are opt-in, never the default. See AI Surfaces for where the AI
  gradient may appear.

There is no dark mode. Surfaces are white; the app chrome is neutral.

## Typography

Everything is set in **Roboto**, with Roboto Mono for code. The system uses four weights
— Light (300) for display sizes only, Regular (400) for headings and body, Medium (500)
for labels, buttons, links, and emphasis, and Bold (700) sparingly.

- **Display (44 / 40 / 36px, Light):** Marketing and empty-state moments only. Never in
  an application shell.
- **Headings h1–h6 (32 → 16px, Regular):** Note that headings are *Regular*, not bold.
  Hierarchy comes from size and spacing, not weight — this is what keeps dense console
  screens from feeling shouty. Add the medium weight only when a heading must separate
  from an adjacent one of the same size.
- **Subtitles (18 / 16px):** `subtitle1` (18/28) and `subtitle2` (16/24) label a group of
  content inside a region, such as "Affected alerts" above a row of counts. Each comes in
  Regular and Medium (`weight="medium"`), as do headings h1–h6 and large body text, so
  16px Medium is a library style.
- **Body (16 / 14 / 13px, Regular):** 14px is the default body and form size. 13px is
  the dense variant used inside tables, tooltips, and descriptions.
- **Labels (14 / 13 / 18px, Medium):** Button text, form labels, and links. Buttons
  carry a slight positive letter-spacing (0.14px) to hold their shape at small sizes.
- **Helper (12px, Regular):** Field help text, captions, and metadata. Paired with
  `neutral-700`, never with `neutral-900`. Helper is never the primary content: anything
  the user must read to make a decision — feature lists, pricing, suggested prompts — is
  body (14px) or larger.

Line heights are generous and fixed in pixels rather than ratios, so that text sits on
the 4pt grid predictably.

## Layout & Spacing

The grid is a strict **4pt scale**. Every margin, padding, and gap resolves to a token
from `xs` (4px) through `9x` (72px); `sm` (8px), `md` (12px), `lg` (16px), and `2x`
(24px) carry the overwhelming majority of the work.

- **Density is the default.** Console screens pack a lot in. Use `sm`/`md` inside
  components, `lg`/`2x` between components, and `4x`/`6x` between page sections.
- **Card padding is 24px** (`2x`) — the one place the system spends space freely, so
  that content inside a container reads as a distinct region.
- **Form fields are 48px tall** with a 32px dense variant, and are capped by a named
  width scale (`xs` 75px → `xxl` 600px) rather than stretching to the container. Forms
  themselves max out at ~648px so line lengths stay readable.
- **Modals** use a fixed size scale: small 320px, medium 450px, large 620px,
  xlarge 1000px. There are no custom widths.
- **Shared edges.** Within a container, headings, dividers, content blocks, and action
  rows share one left edge and one right edge. A divider spans the content width, not
  some arbitrary shorter length.
- Layering is centralized in a `z-index` map (dimmer 999, nav/dropdown/tooltip 1000,
  modal 1010, modal background 1020). Do not invent z-index values.

## Elevation & Depth

Depth is conveyed primarily by **1px borders and tonal shifts**, with shadows used
sparingly and softly. This is a flat, bordered system — a card is recognizable because
it has an outline, not because it floats.

- **Resting card:** `0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)` — barely
  perceptible, just enough to lift white off white.
- **Hovered clickable card:** `0 8px 16px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.06)`
  paired with a `neutral-50` fill and a 0.995 scale press. Only clickable cards lift;
  static cards never move.
- **Overlays** (tooltips, dropdowns, product switcher) use a single diffuse shadow such
  as `0 4px 10px rgba(0,32,54,0.20)`, tinted toward the deep brand navy rather than
  neutral black.
- **Buttons carry no shadow at all.** Their state is communicated by background and
  border color alone.
- **Focus is an outline, not a shadow:** a 2px `blue-200` ring at 2px offset on
  interactive elements, and a 2px `digicert-cyan` glow on form fields. Focus rings must
  never be removed to preserve layout — they are offset precisely so nothing shifts.

## Shapes

The shape language is **restrained and squared-off**. Radii are small and stratified by
component scale — the larger the surface, the softer the corner.

- **2px (`xs`)** — checkboxes and the Ant Design base radius.
- **3px (`sm`)** — form inputs, tooltips. The system default.
- **4px (`md`)** — buttons, tags, status tags, pills, date pickers. This is the most
  common radius in the UI.
- **8px (`lg`)** — cards and alert banners, the only containers soft enough to signal
  "region."
- **9999px (`full`)** — count badges and dot indicators only.

Icons are FontAwesome Pro, sized 12–20px to match their host component. Never mix a
pill-shaped control into a screen of 4px controls.

## Components

### Buttons

Eight variants — `primary`, `secondary`, `tertiary`, `destructive`,
`destructive-outline`, `borderless`, `success`, `neutral` — across four sizes
(x-small 28px, small 36px, medium 40px, large 56px, with the default at 48px). Every
variant is a 1px border plus a fill; even solid buttons keep a darker border. Icon-only
buttons are square at the same height, and every icon-only button carries a tooltip and
an `aria-label`. Don't place two icon buttons with overlapping meanings side by side
(menu and history, collapse and close). Use exactly one primary button per view;
everything else is secondary or borderless. `destructive` is reserved for irreversible
actions and should be paired with a confirmation modal.

`secondary` looks the same wherever it appears: a `blue-500` border and text on white,
filling to `blue-50` on hover and `blue-100` when pressed. `SplitButton` and
`ButtonDropDown` share those fills with `Button` through one pair of tokens
(`$btn-secondary-hover-background`, `$btn-secondary-active-background`), so a secondary
split or dropdown is never gray.

Text links are always `blue-300` and live inside a sentence. A standalone action — a
"Compare plans" below a form, a "View all" under a list — is a `borderless` or
`secondary` button, never gray text. Primary buttons stay disabled until their action
can run, such as a send button with an empty input.

### Cards

`Card` is white on `neutral-200` border at 8px radius with 24px padding, in five width
presets (small 280px → xlarge 650px, plus `fill`). Clickable cards get the heavier
`neutral-300` resting border so interactivity is legible before hover.

`DashboardCard` takes `density="condensed"` to drop its padding and internal spacing from
24px to 16px, for dense dashboards with many tiles. Use one density per dashboard, not a
mix.

Borders are always 1px. A `blue-500` border with a `blue-50` fill means *selected*; to
mark an option as recommended, add a `Tag` rather than borrowing the selected state.

### Forms

Labels are 14px Medium above the field; help text is 12px `neutral-700` between label
and field; error text is 12px `error-200` below it with a leading `error-100` icon.
Invalid fields swap their border to `error-100` and their focus glow from cyan to red.
Never communicate an error with color alone — the icon and message are required.

### Tags, Status Tags, and Alerts

`Tag` and `StatusTag` share one anatomy: 12px text, 2px/8px padding, 4px radius, tinted
`50` fill, `100` border, `200` text. `StatusTag` adds severity levels — `high` inverts
to a solid `200` fill with white text, `low` drops the fill and border entirely.
`Alert` scales the same triad up to a 16px-padded, 8px-radius banner capped at 920px.
Its text runs to `max(75%, 480px)` of the banner, so a long message keeps a readable
line length while a narrow alert still uses its full width.

`Badge` count pills and dots default to the library size. `indicatorSize` (in pixels) sets
a dot's diameter or a count pill's height; count text scales down with it but never above
12px.

### Tables and Navigation

`Table` and `SimpleTable` are white, wrapped in a `neutral-300` border at 8px radius with
the corners clipped, and carry a `neutral-100` header row set in 12px Regular. Rows are
separated by 1px `neutral-300` rules and tint to `blue-50` on hover. `SimpleTable` cells
hold a 110px minimum width; when the columns don't fit, the table scrolls sideways rather
than squeezing them, and numeric columns align right.

`AgTable` has an integrated top bar (`topBar` with `variant: 'integrated'`) that puts saved
views, filters, and bulk actions in one row above the grid. When rows are selected, the
bulk action bar replaces the toolbar in place and shows the selection count, the actions
from `bulkActionBarConfig.getActions`, and a Clear action. Group related actions into a
dropdown rather than lining up more than a few buttons, and use
`disableInsteadOfHideActions` when actions that don't apply should stay visible.

The primary
navigation bar is `blue-600` with white text, its sub-bar one step darker at `blue-700`,
and the active item lifts to `blue-300`. The side rail inverts this: white background,
`neutral-700` labels, `neutral-200` on the active item.

### AI Surfaces

`AiButton` is the one place the system uses a gradient — a 98° sweep from
`digicert-blue` (#0174C3) to `ai-purple` (#8B5CF6), with a `blue-500` border, white
13px Medium text, and the standard 4px radius. The `ai-button` token flattens this to
its blue endpoint for tooling that cannot express a gradient. Use AI accents only on
genuinely AI-driven affordances.

The blue → purple sweep is the only AI gradient. It may appear on `AiButton` and on the
AI sparkle icon — never on text, borders, or containers around icons, and never with
cyan as a stop.

AI panels follow the same restraint. Headings are solid `neutral-900` at Regular weight,
and the sparkle is the panel's one AI accent. Suggested prompts show the exact text that
will be sent — not a title plus a paraphrase — and each is a single, short question. The
disclaimer states plainly that answers can be wrong and links to how data is handled.

### Overlays

Tooltips come in `dark` (`neutral-900` on white text) and `light`; Popover inverts to
the deep `blue-700` navy with white text. Both are 13px.

`DrawerHeader` sits flush with the surrounding chrome by default. `emphasis="high"` gives
it a `neutral-50` surface, a `neutral-200` bottom rule, and `neutral-800` controls, so a
persistent side panel (such as AI Assist) reads as its own surface instead of part of the
app header. Use `high` only for panels that stay open alongside the page.

### Code

`CodeBlock` shows CLI commands, API calls, and config snippets: Roboto Mono 14px on
`neutral-50`, a `neutral-300` border at 8px radius, and a `neutral-100` header bar with
an optional `title` (a filename or step label), a language label, and a copy button.
Comment lines (`#` or `//`, by `language`) are dimmed to `neutral-700`. Use `CodeBlock`
for anything a user will copy; inline code inside a sentence stays `cli-pink`.

### Dashboards

- **Stat and MetricGroup severities** are `minor`, `moderate`, `major`, and `positive`.
  `positive` is green (`success-200` text on `success-50`) and means a metric is moving
  the right way. Severity tints the icon badge and detail line; the value stays neutral.
- **Callout** takes a `title` above its count, and `issues` accepts text as well as a
  number.
- **Tile errors.** `DashboardTileError` has two types: `error` (couldn't load) and
  `no-data` (loaded, nothing to show). Don't use the error state for an empty result. It
  takes a `title`, `message`, `icon` (`null` hides it), a `small` or `large` icon, and
  custom `actions`. `DashboardCard` passes these through `errorProps`.

### Timestamps and Data Freshness

The library has no timestamp component. Build one from the rules below; wording, format,
and labels are in [COPY.md](COPY.md#timestamps).

- **One freshness line per scope.** A page or tab that shares one data load shows a single
  `Data as of` line, right-aligned in the toolbar or filter row above the content. Set it in
  helper type (12px) in `neutral-700`. It's metadata, never a headline.
- **Use the oldest source.** When widgets load separately, the page-level time is the
  oldest of them. Show a widget's own time in its card footer only when it is noticeably
  older than the rest (more than one refresh interval), so the gap is visible where it
  matters.
- **Refresh sits beside the time.** If the user can reload the data, put an icon-only
  refresh button immediately after the timestamp, with a tooltip and `aria-label`
  ("Refresh data"). While it loads, keep the old time showing; replace it only when the new
  data arrives.
- **Stale is a status; old is not.** Data older than its expected refresh interval (a
  failed sync, a scan that didn't run) gets a warning icon and a line saying why, using the
  `warning` family. Data that's merely hours old stays neutral. Don't color timestamps by
  age.
- **Relative times have a tooltip.** `5 minutes ago` shows the full timestamp with time
  zone on hover and focus. Mark it up with `<time datetime="…">` holding the ISO value, so
  assistive tech and copy-paste get the exact time.
- **Exports state their data time.** An export dialog shows the `Data as of` time that will
  be printed, captured on Download rather than when the dialog opens. The file carries it
  with year and time zone, plus a `Generated` time in the footer. If the export queries the
  data again, the dialog says so instead of showing a time it can't know yet.
- **Tables.** Timestamp columns are sortable, use absolute time (relative times sort and
  scan poorly in a column), drop the time of day when only the date matters, and keep the
  same format in every row.

### Error Pages

`ErrorPage` is the full-page template for not found, access denied, bad request, timed
out, and general errors. A 640px column holds a mark, the title and message, one or two
`actions`, up to four `suggestions` (where the user can go next, each with a description),
and `resources` (documentation, plus support when no action reaches it). `homeHref` adds
the product's home as the last row.

The page sits on a soft wash: a `blue-50` bloom behind the column (red-tinted for the
general `error` type) over a faint teal fade. It's built into the template and isn't a
pattern to copy into other screens.

### Modals

The library ships two modal components, and they differ. `StandardModal` is marked
`@deprecated` in code in favor of `Modal`; use `Modal` for new work unless design asks
for the `StandardModal` treatment below.

- **`Modal`** — 24px padding, title set as an h3-equivalent (24px) in medium weight.
- **`StandardModal`** — 32px side padding, a 32px Regular title, a full-width
  `neutral-400` divider under the header, an optional `subHeading` below the title, and
  an action row with the secondary button on the left and the primary on the right.

Whichever you use:

- Width comes from the size scale only.
- There is one title. Don't stack a lead-in line above it; supporting context goes below
  the title (`subHeading`) or in the body.
- Actions sit bottom-right at their natural width, primary rightmost. Secondary actions
  are buttons, not gray text.
- A modal that interrupts a task always offers a way to decline and return to that task,
  not only the ×.

### Upgrade Prompts

Upgrade prompts appear when a user reaches a plan limit or a locked feature. Build them
from `StandardModal` and keep them consistent across products:

- **Name the trigger.** The prompt says what the user just tried to do, and the list of
  what an upgrade unlocks starts with that exact thing.
- **Show locks before the wall.** Locked options appear in place — in the dropdown, in
  the navigation — with a label, so the prompt is never a surprise. Lock badges use a
  neutral or brand treatment, never a status color.
- **Match the layout to the decision.** One feature behind one plan is a single column at
  `large`. Two columns at `xlarge` are only for a real choice between two paths, such as
  buying more capacity versus upgrading.
- **Price what can be bought.** Any in-app purchase action has its price and quantity
  beside it, and a charge is confirmed before it is made.
- **Let the user keep going.** Offer an action that returns to the task without upgrading
  ("Choose another algorithm", "Not now"), and reassure them that what they have already
  entered is kept.

## Using the Library

This section is for engineers — and AI coding assistants — building an application with
`@digicert/dcone-common-ui`. The sections above say what Strata should look like; this
one says how to get there with the library rather than around it.

### Common-UI First

This applies to everything built from this document: production screens, prototypes,
throwaway demos, and output from AI tools such as v0, Figma Make, Claude, or Copilot.

1. **Use a library component whenever one exists.** Check
   [Choosing a Component](#choosing-a-component) and the Storybook before writing
   anything. A library component that's close is better than a custom one that's exact.
2. **Configure before you customize.** Try the component's variant, size, and density
   props, and composition with other library components, before writing any CSS.
3. **Don't recreate a component that exists.** A hand-built button, tag, or modal that
   looks like the library's still counts as a deviation. It won't pick up fixes, theming,
   or accessibility work.
4. **Don't use raw Ant Design** for something the library wraps, and don't pull in
   another UI kit (MUI, Chakra, shadcn/ui, Tailwind component sets).
5. **When nothing fits, build the smallest thing that works** from Strata tokens (colors,
   spacing, type, radius from the front matter), and record it as a deviation.

A prototype isn't exempt because it's temporary. Prototypes are where new patterns get
approved, and a pattern that was never checked against the library ends up shipping
as-is.

### Prototyping in v0

Vercel v0 can't install `@digicert/dcone-common-ui`: its FontAwesome Pro dependency
comes from a VPN-only registry. Prototype with `dcone-common-ui-v0-kit` instead. It's a
subset of the library that installs from public npm.

- **Kit imports count as the library.** The components and props are the same. Icons are
  FontAwesome Free stand-ins for the Pro icons.
- **The kit leaves some components out:** `AgTable`, `Table`, the AG and Recharts
  charts, the table filters, and the app shell (`Header`, `Navigation`,
  `ProductNavigation`, `ProductSwitcher`, `HelpMenu`, the `Public*` layout). When a
  prototype needs one, use a simple placeholder and log it as a `Kit gap` that names the
  real component. A kit gap isn't a design decision. It tells the production build which
  real component to use.
- **v0's own defaults are off-system:** Tailwind's color palette, shadcn/ui components,
  lucide icons, and the Geist font. Tell v0 not to use them, and log any that remain.
- **Switch imports to `@digicert/dcone-common-ui` before production.**

### Recording Deviations

Every project or prototype that departs from the design system keeps a
`DESIGN-DEVIATIONS.md` at its root, next to its `README.md`. Create it with the first
deviation. A project with no deviations doesn't need one. The file lists:

- **Custom components:** anything built because the library has no equivalent.
- **Modified components:** a library component restyled or overridden beyond its props.
- **Off-system values:** any color, spacing, radius, shadow, or font size not in the
  tokens.
- **Rule exceptions:** anything that breaks a rule in this document, such as two primary
  buttons in a region or a gradient outside `AiButton`.
- **Kit gaps:** in a v0 prototype, a placeholder for a component the real library has but
  the kit leaves out.

Use this format for each entry:

```markdown
## <Short name of the deviation>

- **Type:** Custom component | Modified component | Off-system value | Rule exception |
  Kit gap
- **Where:** `src/components/usage-meter.tsx`, the Billing overview screen
- **What:** What was built or changed, in one or two sentences.
- **Why:** Which need the library couldn't meet, and which components you tried first.
- **Closest library option:** The component or token you'd otherwise have used.
- **Proposal:** Add to common-ui | Extend <Component> with a prop | One-off, keep local
- **Status:** Open | Raised with design (link) | Added to common-ui (version) | Removed
```

Example:

```markdown
## Segmented usage meter

- **Type:** Custom component
- **Where:** `src/billing/usage-meter.tsx`, Billing overview
- **What:** A horizontal bar split into used, reserved, and free segments, with a legend.
- **Why:** `ProgressBar` shows one value; we need three segments with separate labels.
  Tried `ProgressBar` with `segments`, which has no per-segment legend.
- **Closest library option:** `ProgressBar`
- **Proposal:** Extend `ProgressBar` with a `legend` prop
- **Status:** Open
```

To find deviations in existing code, run the Strata design checker from
`tools/design-check` in the stratamd repo. It lists custom components, other UI kits, raw
HTML controls, and values outside the tokens, and drafts entries for you to finish:

```bash
node tools/design-check/check-design.mjs <project-folder> --write-deviations
```

The checker only finds what deviates. The why still needs a person, or the AI tool that
built it.

The file serves two purposes. Design and engineering review it before a prototype turns
into a production build, so the gaps get a decision instead of being copied. It's also
how the library learns what's missing: entries marked "Add to common-ui" are candidates
for new components.

AI tools: when you generate code from this document and have to build something the
library doesn't provide, create or update `DESIGN-DEVIATIONS.md` in the same change, and
say so in your response.

### Setup

1. **Wrap the app in `ThemeProvider` once, at the root.** It applies the Strata theme to
   every Ant Design primitive the library wraps. Components rendered outside it fall back
   to stock Ant Design styling.
2. **Import the global stylesheet once.** The library doesn't import it for you. It loads
   Roboto and Roboto Mono and sets the base font:
   ```ts
   import '@digicert/dcone-common-ui/src/styles/index.scss';
   ```
3. **Pass the AG Grid / AG Charts license key** through the `licenseKey` prop on
   `AgTable` and the `Ag*Chart` components. Without it, enterprise features show a
   watermark.

```tsx
import { ThemeProvider } from '@digicert/dcone-common-ui';
import '@digicert/dcone-common-ui/src/styles/index.scss';

export const App = () => (
  <ThemeProvider>
    <Routes />
  </ThemeProvider>
);
```

### Imports

Import from the package root, or from a per-component path when bundle size matters.
Both are public API:

```ts
import { Button, Modal } from '@digicert/dcone-common-ui';
import { Button } from '@digicert/dcone-common-ui/components/button';
```

Don't import from `antd` directly for something the library already wraps (Select,
DatePicker, Tooltip, Modal, Drawer, Tabs…). The wrapper carries the Strata theme,
sizing, and accessibility fixes; the raw Ant component doesn't.

### Props

- **Prefer string values over enums.** Every variant prop accepts both
  (`buttonType="primary"` and `buttonType={ButtonType.PRIMARY}`). Strings are shorter,
  need no extra import, and are what the examples in this document use. One exception
  today: `ModalSizeTypeStrings` is missing `'xlarge'`, so use `ModalSizeTypes.XLARGE`
  for the widest modal.
- **Use the variant prop, not a `className` override,** to change how a component looks.
  If no variant fits, that's a gap in the system — raise it rather than restyling locally.
- **Let components own their states.** Use `loading`, `disabled`, and validation props
  instead of swapping in a spinner or recoloring a border yourself.

### Styling your own layout

Application code still needs layout CSS. When you write it, use the Strata tokens:

```scss
@use '@digicert/dcone-common-ui/src/styles/variables';

.toolbar {
  gap: variables.$spacing-sm;
  padding: variables.$spacing-2x;
  border-bottom: 1px solid variables.$neutral-300;
}
```

Never target Ant Design's internal class names (`.ant-select-selector` and similar).
They change between Ant versions, and overriding them silently forks the design system.

### Text and localization

- **The library translates its own built-in strings.** These are things like filter
  and pagination labels, "No Data", and date-range and upload text. It ships English, German,
  Spanish, French, Italian, Japanese, and Dutch, and reads the active language from the
  same `localStorage` / cookie keys a default i18next setup uses.
- **Your app translates everything it passes in.** Titles, labels, descriptions, and
  column headers arrive as props, so translate them with your app's own i18n before
  passing them.
- **Write labels as actions.** "Revoke certificate", not "OK". Use sentence case
  everywhere, including buttons and headings.

## Choosing a Component

Pick by the job, not by the look. If two components seem to fit, the first one listed
is usually right. [COMPONENTS.md](COMPONENTS.md) covers the most-used components in depth,
with examples, do's and don'ts, and the props to get right.

| Job | Use | Not |
| --- | --- | --- |
| Main action on a view | `Button` `primary` (one per view) | A second primary |
| Main action plus close alternatives | `SplitButton` | Two side-by-side primaries |
| A menu of actions behind one button | `ButtonDropDown` | `SplitButton` with no default action |
| An AI-driven action | `AiButton` | A gradient on any other button |
| A decision that blocks the task | `Modal` | `Drawer` |
| Details or editing without leaving the page | `Drawer` | A full-page route for a quick edit |
| Hint on hover or focus | `Tooltip` | Tooltip for anything the user must read |
| Large, filterable, sortable data grid | `AgTable` | Hand-built tables |
| A short, read-only table (settings, summaries) | `SimpleTable` | `AgTable` |
| A table inside a dashboard tile | `MetricTable` | `SimpleTable` with custom severity styling |
| Status of an object (active, expired, failed) | `StatusTag` | `Tag` with a status type (deprecated) |
| A neutral label or category | `Tag` | `StatusTag` |
| A count or dot indicator | `Badge` | `Tag` |
| A headline number | `Stat`, or `MetricGroup` for a row of them | Custom large text |
| A message about a whole page or section | `Alert` | `PageLevelBanner` (deprecated) |
| A message tied to one spot in a form or panel | `IncontextBanner` | `Alert` |
| Confirmation that something just happened | `ToasterContainer` | `Alert` |
| One choice from a few visible options | `RadioGroup` | `Select` with 2–3 options |
| One choice from many | `Select` | `RadioGroup` with 8 options |
| Several choices from many | `MultiSelect` | A stack of checkboxes |
| A choice from a hierarchy | `TreeSelect` | Nested selects |
| Switching between views of the same data | `Segmented` or `Tabs` | `RadioGroup` |
| A setting that applies immediately | `Switch` | `Checkbox` plus a save button |
| Charts | `AgBarChart`, `AgLineChart`, `AgAreaChart`, `AgDonutChart` | The Recharts charts (deprecated) |
| Loading placeholder | `Skeleton`, or `DashboardTileSkeleton` in dashboards | A spinner over a blank page |
| A multi-step flow | `Stepper` | Tabs used as steps |
| A command, API call, or config snippet to copy | `CodeBlock` | A `<pre>` with a hand-built copy button |
| Actions on selected table rows | `AgTable` integrated bulk action bar | A separate toolbar above the table |
| A dashboard tile that failed or has nothing to show | `DashboardTileError` (`error` or `no-data`) | An `Alert` inside the tile |
| A not-found, denied, or failed page | `ErrorPage` | A custom empty page |

## Accessibility Contract

The components handle roles, focus, and keyboard behavior. What they can't do is
supply the content, so these are the application's job:

- Every icon-only button gets an `aria-label` and a `Tooltip` with the same text.
- Every form field has a visible label. A placeholder is not a label.
- Errors say what went wrong and how to fix it, next to the field, with the icon
  (see Forms).
- A modal's first focus lands on the least destructive action. Destructive modals
  (`type="destructive"`) name the thing being destroyed in the title.
- Don't disable a control without saying why nearby, unless the reason is obvious
  (an empty required field).
- Color is never the only signal. Every status color comes with an icon or text.

## Deprecated — Don't Use in New Code

| Deprecated | Use instead |
| --- | --- |
| `StandardModal` | `Modal` |
| `PageLevelBanner` | `Alert` |
| `Collapse` | `Accordion` |
| `Tag` types `active`, `info`, `warning`, `inactive` | `StatusTag` |
| `BarChart`, `StackedBarChart` | `AgBarChart` |
| `LineChart`, `StackedLineChart` | `AgLineChart` or `AgAreaChart` |
| `DoughnutChart` | `AgDonutChart` |
| SCSS aliases `$dark-blue`, `$light-gray`, `$spacing-2xl`, 8pt `$spacing-N` | The current tokens in the front matter |

## Do's and Don'ts

- **Do** compose existing `@digicert/dcone-common-ui` components before writing new CSS;
  the library covers 50+ patterns already. This applies to prototypes too.
- **Do** record every custom component, override, off-system value, or rule exception in
  the project's `DESIGN-DEVIATIONS.md`.
- **Do** reference SCSS tokens (`variables.$blue-300`, `variables.$spacing-2x`) — never
  hardcode a hex value or a pixel spacing in a component stylesheet.
- **Do** keep headings at Regular weight and let size carry hierarchy.
- **Do** use the `200` step of a status family for any colored text, so contrast clears
  WCAG AA on its matching `50` tint.
- **Do** pair every status color with an icon or a label; color is never the only signal.
- **Do** give every icon-only button a tooltip and an `aria-label`.
- **Do** label every timestamp with what it measures, and use the oldest source time when
  one timestamp covers several widgets.
- **Don't** use pure black (#000000) for text — `neutral-900` (#353535) is the darkest
  text value.
- **Don't** color non-interactive text blue for emphasis, and never set text in cyan or
  `neutral-600`.
- **Don't** use a gradient anywhere except `AiButton` and the AI sparkle icon (the
  `ErrorPage` background wash is built into that template and isn't reusable).
- **Don't** use a status color for anything that isn't a status.
- **Don't** set a modal width outside the size scale, or render a standalone action as
  gray text.
- **Don't** add shadows to buttons, or lift a card that isn't clickable.
- **Don't** exceed one primary button per screen region.
- **Don't** introduce a radius outside the 2/3/4/8px set, or mix pill shapes into
  squared layouts.
- **Don't** remove or restyle focus outlines; they are offset to avoid layout shift.
- **Don't** reach for the deprecated aliases (`$dark-blue`, `$light-gray`, `$spacing-2xl`,
  the 8pt `$spacing-N` scale) in new code — they exist only for backwards compatibility.
- **Don't** style Ant Design internals directly in application code; extend the wrapper
  component or its theme in `ThemeProvider` instead.

> **Note on tokens:** component entries use a `borderColor` sub-token, which is outside
> the DESIGN.md base property set. Strata is a border-first system — a 1px outline is
> what makes a card, an input, a tag, or a solid button read as a shape — so the border
> color is load-bearing rather than decorative and is carried in the tokens rather than
> left to prose. Consumers that do not recognize it may ignore it safely.
