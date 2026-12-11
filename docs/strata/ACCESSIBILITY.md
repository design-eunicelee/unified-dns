# Strata Accessibility Standards

Targeted accessibility guidance for DigiCert console products. Companion to
[`DESIGN.md`](DESIGN.md) (visual tokens) and [`COPY.md`](COPY.md).

_Last updated 2026-10-21 against `dcone-common-ui` master (through #1399)._

**Target: WCAG 2.1 Level AA.**

**The token rule:** Strata's documented token pairings have been checked and the results are in the
table below — use it instead of re-deriving ratios by eye. Flag contrast only for colors that
*aren't* from a token: a hand-picked hex, an opacity hack, or a deprecated alias.

---

## Verified contrast reference

Computed from the hex values in `src/styles/_variables.scss`. Text threshold is 4.5:1 (AA normal
text); UI-component threshold is 3:1 (WCAG 1.4.11 non-text contrast).

### Text on surfaces

| Foreground | Background | Ratio | AA |
|---|---|---:|---|
| `neutral-900` #353535 | white | 12.27:1 | ✅ |
| `blue-500` #015A99 | white | 7.18:1 | ✅ |
| `blue-400` #0165AC | white | 6.07:1 | ✅ |
| `neutral-700` #636A6E | white | 5.50:1 | ✅ |
| `blue-300` #0174C3 | white | 4.90:1 | ✅ |
| `neutral-600` #757D82 | white | 4.19:1 | ❌ |
| `blue-200` #1297F3 | white | 3.11:1 | ❌ |
| `neutral-500` #A0AAB0 | white | 2.37:1 | ❌ |

### Text on tinted surfaces

Added 2026-10-21 for the surfaces newer components use (CodeBlock, DrawerHeader `high`, secondary
button states).

| Foreground | Background | Ratio | AA |
|---|---|---:|---|
| `neutral-900` #353535 | `neutral-50` #F9FAFB | 11.74:1 | ✅ |
| `neutral-900` | `neutral-100` #F0F3F5 | 11.01:1 | ✅ |
| `neutral-800` #44484A | `neutral-50` | 8.85:1 | ✅ |
| `blue-500` #015A99 | `blue-50` #EDF6FC | 6.56:1 | ✅ |
| `neutral-700` #636A6E | `neutral-50` | 5.26:1 | ✅ |
| `neutral-700` | `neutral-100` | 4.94:1 | ✅ |
| `blue-300` #0174C3 | `neutral-50` | 4.69:1 | ✅ |
| `blue-500` | `blue-100` #94D2FC | 4.41:1 | ❌ |

### Status pairings (the `50`/`200` triad)

| Foreground | Background | Ratio | AA |
|---|---|---:|---|
| `info-200` #0048AC | `info-50` #E2EEFF | 7.10:1 | ✅ |
| `error-200` #AD0C0C | `error-50` #FFE6E5 | 6.24:1 | ✅ |
| `warning-200` #955925 | `warning-50` #FEEFCB | 4.93:1 | ✅ |
| `success-200` #1C7852 | `success-50` #DEF8DE | 4.82:1 | ✅ |

The `positive` metric severity (Stat, MetricGroup) uses this `success-200` / `success-50` pair. The
lighter `success-100` was rejected for it because it fails as text on white.

### Solid fills

| Foreground | Background | Ratio | AA |
|---|---|---:|---|
| white | `error-200` #AD0C0C | 7.41:1 | ✅ |
| `neutral-900` | `warning-100` #F5B517 | 6.72:1 | ✅ |
| white | `success-200` #1C7852 | 5.44:1 | ✅ |
| white | `blue-300` #0174C3 | 4.90:1 | ✅ |
| white | `error-100` #DC2626 | 4.83:1 | ✅ |

### Non-text (3:1 threshold)

| Element | Color | On | Ratio | AA |
|---|---|---|---:|---|
| Focus ring | `blue-200` #1297F3 | white | 3.11:1 | ✅ |
| Checkbox border | `neutral-600` #757D82 | white | 4.19:1 | ✅ |
| Input border | `neutral-400` #C1C8CD | white | 1.69:1 | ❌ |
| Card border | `neutral-200` #E7EBEF | white | 1.20:1 | ❌ |
| Input focus glow | `digicert-cyan` #20CCDE | white | 1.95:1 | ❌ |

---

## What the table means in practice

**`neutral-600` is not a body-text color.** At 4.19:1 it misses AA. Use `neutral-700` (5.50:1) for
secondary text. `neutral-600` is fine for borders and icons, where the 3:1 threshold applies.

**`neutral-500` is placeholder-only.** At 2.37:1 it fails badly. A placeholder must never carry
information the user needs — always pair the field with a visible label.

**Every status triad passes.** Colored tags, status tags, and alert banners are safe as long as you
use the `50` fill with `200` text. Substituting `100` for text breaks it.

**The input focus glow doesn't carry focus on its own.** The cyan ring is 1.95:1 — decorative, not
an indicator. What actually satisfies focus visibility on inputs is the `digicert-blue` border
change alongside it. Don't remove the border change and keep only the glow.

**Two borders sit below 3:1** — input `neutral-400` at 1.69:1 and card `neutral-200` at 1.20:1.
These are the system's known soft spots. For inputs, WCAG 1.4.11 arguably applies since the border
is the control's boundary. Don't design a form where the border is the *only* thing distinguishing
a field from the page — keep the white-on-`neutral-50` tonal shift or a visible label doing work
too. Flag it for design-system review rather than patching it per-screen.

**`blue-200` is not a text color.** At 3.11:1 it passes as a focus ring (3:1) but fails as text.
Links and text buttons use `blue-300` (4.90:1) or darker.

**The secondary button's pressed state is just under AA.** `blue-500` text on the `blue-100` active
fill is 4.41:1, against a 4.5:1 threshold. It's transient, and the resting (7.18:1) and hover
(6.56:1) states pass, but it is a measured miss. It's listed under Known gaps rather than patched
per screen. Since 2026-09-30 the same fills are shared by `Button`, `SplitButton` and
`ButtonDropDown`, so one token change would fix all three.

**Disabled states intentionally fail** (`neutral-500` on `neutral-50` = 2.27:1, `neutral-400` on
`neutral-100` = 1.52:1). That's conventional and exempt under WCAG 1.4.3. But it means disabled
state must never be the only signal that something is unavailable — pair it with an explanation.

---

## Focus

Strata has two focus treatments, both defined centrally. Use them; don't invent a third.

| Context | Treatment | Source |
|---|---|---|
| Buttons, cards, interactive elements | 2px `blue-200` outline, 2px offset | `focusOutline` mixin, `src/styles/_mixins.scss` |
| Form fields | `digicert-blue` border + 2px `digicert-cyan` glow | `%focus` placeholder, `forms.module.scss` |

- **Never remove a focus indicator** to avoid layout shift. The ring is offset precisely so nothing
  reflows.
- **Focus must be visible on every interactive element**, including custom cards, table rows, and
  icon buttons — not just native controls.
- **Rows, panels and focus rings.** A container that clips its corners with `overflow: hidden` also
  clips the focus rings of the rows inside it. ErrorPage rounds the first and last row instead.
  Check this for any new list-in-a-panel layout.
- **Specify focus in mockups.** It's the most commonly missing state at handoff, and engineering
  can't infer a custom one.
- **Focus order follows visual order.** If your layout reorders content visually, say what the tab
  order should be.

---

## Target sizes

WCAG 2.1 AA requires 24×24 CSS px minimum (2.5.8); the Apple HIG recommendation is 44×44. Strata's
button sizes measured against both:

| Size | Height | ≥24px | ≥44px |
|---|---:|---|---|
| Default | 48px | ✅ | ✅ |
| Large | 56px | ✅ | ✅ |
| Medium | 40px | ✅ | ❌ |
| Small | 36px | ✅ | ❌ |
| X-small | 28px | ✅ | ❌ |

Icon-only buttons are square at the same heights — so an x-small icon button is **28×28**.

**What to do with this:** all sizes clear the WCAG AA floor, so none are violations. But the three
smaller sizes miss the comfortable-target recommendation. Reserve `x-small` and `small` for dense
table rows and toolbars where the tradeoff is deliberate; use default (48px) for primary page
actions. On touch-primary surfaces, don't go below `medium`.

**Checkboxes and radios are 16px** (20px in `large`). The clickable area is the whole wrapper
including the label — so always render a label, or the target really is 16px.

---

## Color independence

**Color is never the only signal.** This holds regardless of token use.

- Status needs an **icon or text label** alongside the color. Strata's `StatusTag` and `Alert` both
  do this by default — don't strip the icon to "clean up" the design.
- **Charts** need pattern, direct labels, or a legend with shapes, not color-only series.
- **Validation** needs an icon and a message, not just a red border.
- Test by viewing the mockup in grayscale. If meaning disappears, it fails.

---

## Keyboard

- **Everything reachable by mouse is reachable by keyboard**, in a sensible order.
- **No keyboard traps.** Modals, drawers, and popovers trap focus *within* themselves while open
  and return it to the trigger on close — that's correct. Anything else that can't be escaped isn't.
- **`Esc` closes** modals, drawers, dropdowns, and popovers.
- **Custom widgets need documented key handling.** If you design a novel control, specify arrow-key,
  `Enter`, and `Space` behavior at handoff.
- **Skip link** to main content on pages with substantial navigation chrome.
- **Use a real `<button>`.** A `div` with `role="button"` and `tabIndex={0}` is focusable but doesn't
  respond to `Enter` or `Space` unless key handling is added by hand. The toaster's dismiss control
  is still built this way (see Known gaps). New code uses `<button type="button">`, as CodeBlock's
  copy button does.
- **Actions that can't run leave the tab order.** DashboardCard header actions without an `onClick`
  now get `aria-disabled` and `tabIndex={-1}`, so keyboard users don't land on dead controls.

---

## Screen readers

- **Icon-only controls need an accessible name** matching what a text button would say.
  See [`COPY.md`](COPY.md) for the wording pattern.
- **Use the `visuallyHidden` mixin** (`src/styles/_mixins.scss`) for screen-reader-only text rather
  than `display: none` (which hides it from everyone) or off-screen hacks.
- **Meaningful images need alt text; decorative ones need empty alt** (`alt=""`) so they're skipped.
- **Announce async changes.** Toasts, validation results, and table updates after filtering need a
  live region — otherwise a screen-reader user gets no feedback that anything happened.
- **Headings are a real hierarchy,** not a font-size choice. Don't skip levels.
- **Tables use real headers.** `AgTable` handles this; hand-rolled layouts often don't.
- **Errors that replace content are announced.** AgTable's error overlay now renders with
  `role="alert"`, so a failed load is spoken rather than only shown.
- **Repeated landmarks get names.** ErrorPage wraps its resource links in a `<nav>` labelled by
  `resourcesLabel`, and names the suggestion list with `suggestionsLabel`. A page with more than one
  `nav` needs a label on each, or screen-reader users can't tell them apart.
- **Hide what's decorative.** CodeBlock marks line numbers `aria-hidden`, so copying or reading the
  code doesn't include them. Tile-error and progress-chart icons are hidden because the text beside
  them carries the meaning.

---

## Forms

- **Visible label on every field.** Placeholder is not a label.
- **Errors are programmatically associated** with their field, not just visually adjacent.
- **Error text is `error-200`** (6.24:1 on the error tint) with an icon — never color alone.
- **Required fields marked in text**, not with a red asterisk alone.
- **Group related fields** with a fieldset and legend — especially radio groups.
- **Forced-colors mode is handled** in `forms.module.scss` via `@media (forced-colors: active)`,
  which swaps the box-shadow focus for a real outline. Components outside forms may not do this —
  worth checking if your design leans on shadow to convey state.

---

## Tables

- **Sort state is announced,** not just shown with a caret direction.
- **Row selection is distinct from hover** and from focus — three separate visual states.
- **Truncated cells expose the full value** via tooltip, and that tooltip is keyboard-reachable, not
  hover-only.
- **Bulk action bars announce the selection count** as it changes. Not yet true of AgTable's bars:
  the fix is open as #1410 (draft). #1417 adds a count of selected rows on other pages, which
  should be announced the same way.
- **Pinned action columns stay reachable** in the tab order when scrolled horizontally.

---

## Motion

- **Respect `prefers-reduced-motion`.** ErrorPage turns off its entrance animation and hover
  transitions under `@media (prefers-reduced-motion: reduce)`. Any new animation or transition
  longer than a hover color change does the same.

---

## Zoom and reflow

- **Layout survives 200% zoom** without clipping or overlap (WCAG 1.4.4).
- **Reflow at 320px equivalent** without two-dimensional scrolling (WCAG 1.4.10) — tables are the
  usual exception and may scroll horizontally. `SimpleTable` now does this: its cells keep a 110px
  minimum and the table scrolls sideways instead of crushing columns.
- **Text measure caps grow with zoom.** `Alert` text runs to `max(75%, 480px)`, so a narrow alert at
  high zoom uses its full width rather than wrapping a few words per line.
- **Don't fix text in px-height containers** that can't grow. Strata's line heights are fixed in px
  for grid rhythm, so verify that text scaling doesn't clip in components with tight vertical bounds.

---

## Known gaps

Honest list of things Strata does not currently solve. Design around them; don't assume they're handled.

1. **Card and input borders fall below 3:1** (1.20:1 and 1.69:1). Boundaries need reinforcement from
   tonal shift or layout, not border alone.
2. **The cyan input focus glow is 1.95:1** and doesn't independently satisfy focus visibility.
3. **`forced-colors` support is inconsistent** — implemented in forms, not verified elsewhere.
4. **No dark mode**, so no dark-mode contrast set exists.
5. **Secondary button pressed state is 4.41:1** (`blue-500` on `blue-100`), just under AA.
6. **`DashboardTileError`'s retry link is `blue-200`** (3.11:1 on white), which fails as 14px text. It
   should be `blue-300`.
7. **The no-data tile icon is `neutral-500`** (2.37:1). It's acceptable only because it's decorative
   and the message carries the meaning. Don't reuse it for an icon that means something.
8. **The toaster's dismiss control is a `div role="button"`** with no `Enter`/`Space` handling.
9. **AgTable bulk action bars don't announce the selection count yet** (#1410 open).

---

## Pre-handoff checklist

- [ ] All colors come from tokens; any non-token color has a checked contrast ratio
- [ ] No `neutral-600` or `neutral-500` used as body text
- [ ] Status conveyed by icon or label as well as color; grayscale test passes
- [ ] Focus state specified for every interactive element, using a Strata focus treatment
- [ ] Target sizes appropriate to surface; nothing below `medium` on touch-primary screens
- [ ] Every icon-only control has an accessible name
- [ ] Every field has a visible label; placeholders carry no required information
- [ ] Errors associated with their field, with icon and message
- [ ] Keyboard path through the whole flow specified, including `Esc` and focus return
- [ ] Async changes (toasts, filter results, load errors, selection counts) have an announcement plan
- [ ] Animation and transitions turned off under `prefers-reduced-motion`
- [ ] Every repeated landmark (`nav`, list of links) has its own label
- [ ] Checked at 200% zoom
- [ ] Disabled states paired with an explanation
