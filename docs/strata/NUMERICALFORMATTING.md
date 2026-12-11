# Strata Number Formatting

How designs, prototypes and code should show numbers in DigiCert console products. Companion to
[`COPY.md`](COPY.md) (words around the number), [`DATAVISUALIZATION.md`](DATAVISUALIZATION.md)
(whether to show a number, bar, chart or table) and [`DESIGN.md`](DESIGN.md) (type and colour).

**Who's reading the number:** a PKI or security administrator deciding whether to act. *"4,182
certificates expire in under 30 days"* has to be read correctly at a glance, compared with the
number next to it, and match the count in the table it opens. A number that is ambiguous, rounded
the wrong way, or different between the tile and the drill-in loses their trust in the whole screen.

**The stance:** show the exact number by default. Shorten, round or abbreviate it only when space
forces you to and the exact value isn't the decision. When you do, keep the exact value one hover
or one click away.

---

## The one-minute version

If you only check eight things:

1. **Standard format by default:** `4,182`, not `4.2K`. Compact (`1.3M`) only in tiles, chart axes
   and tight spaces, and only for values above 10,000.
2. **Format for the user's locale, never by hand.** `1,234.5` in the US is `1.234,5` in Germany.
   Use `Intl.NumberFormat` with the app's language.
3. **Identifiers aren't numbers.** Serial numbers, key sizes (`2048`), ports, versions and IDs get
   no separators and no abbreviation.
4. **Keep the same precision across a column or series,** and use as few decimals as the decision
   needs.
5. **Never round to a false 0% or 100%.** Show `<1%` and `>99%`.
6. **Right-align numeric columns and set tabular figures,** so digits line up and values don't
   shift as they change.
7. **Tell zero, unknown and not applicable apart.** `0` means zero. `—` means there's no value.
8. **Put the unit in one place:** next to the number, or in the column header, axis title or
   label. Never leave it out.

---

## Formats

There are three formats, in the same order SAP Fiori uses. **Standard is the default.**

| Format | Example (en-US) | Use for | Don't use for |
|---|---|---|---|
| **Standard** | `1,284,903` | Tables, detail views, drawers, forms, exports, anything the user will compare, act on or type back in | — |
| **Compact** | `1.3M` | Dashboard tiles and `Stat` values above 10,000, chart axis ticks, badges and tight chips | Tables; values of 10,000 or less; any value the user has to reconcile exactly |
| **Long** | `1.3 million` | Sentences and summaries, such as AI insight text or an empty state that quotes a scale | Tiles, tables, axes |

### Standard

- **Group thousands for every number over 999,** four-digit numbers included: `4,182`, not `4182`.
  This matches [COPY.md](COPY.md#numbers-dates-and-units) and keeps four- and five-digit values
  consistent in the same column.
- **Let the locale choose the separators.** en-US `1,234.5`, de-DE `1.234,5`, fr-FR `1 234,5`
  (narrow no-break space), en-IN `12,34,567`. Don't hard-code a comma.
- **Leading zero below 1:** `0.35`, not `.35`.

### Compact

- **Use it only above 10,000.** Up to 10,000 the full value is five digits or fewer and reads at
  a glance, so it doesn't need shortening. Above that, `14K` and `128K` scan faster than `14,212`
  and `128,442`, and the exact digits rarely change the decision on a tile.
- **Use the formatter's default compact precision, with no trailing zeros:** `14K`, `128K`,
  `1.3M`. Never `14.0k`, `1.30M` or `1,284.9K`. Never compact a value of 10,000 or less: `3,904`,
  not `3.9K`.
- **Use the locale's suffixes.** en-US uses capital `K`, `M` and `B`. Other locales differ: de-DE
  `1,3 Mio.`, ja-JP `128万`. `Intl.NumberFormat` with `notation: 'compact'` handles this. Don't
  write suffixes yourself.
- **Keep the exact value reachable.** Put it in a tooltip on hover or focus, and always in the
  accessible name (see [Accessibility](#accessibility)).
- **Compact the whole group, not one item.** In a `MetricGroup` or a row of tiles, if one value is
  compact, check that the others read well next to it. `128K` beside `6,631` is fine. `14.0k`
  beside `6,631` is not.
- **Don't use metric prefixes for money or counts.** `1.3G certificates` and `1.3 giga-dollars`
  are wrong. `G` belongs only to units such as `GB`.

---

## Precision and rounding

- **Use as few decimals as the decision needs.** Certificate counts are whole numbers. Percentages
  are whole numbers unless the difference between, say, 99.2% and 99.8% matters, as with uptime
  or SLA figures.
- **Keep precision fixed within a column, series or group.** `12.0%`, `8.5%` and `31.2%` align.
  `12%`, `8.5%` and `31.25%` don't.
- **Round, don't truncate.** Display rounding is half away from zero, which is what
  `Intl.NumberFormat` does. SAP truncates currency; we don't.
- **Never round to a boundary that changes the meaning:**

| Raw | ✅ | ❌ | Why |
|---|---|---|---|
| 0.3% | `<1%` | `0%` | Zero says there's nothing to fix |
| 99.7% | `>99%` or `99.7%` | `100%` | 100% says the job is done |
| 2 of 52,950 | `2` or `<0.01%` | `0.00%` | The count is the story |
| 29.5 days | `29 days` | `30 days` | Policy thresholds sit on whole days; round down toward the deadline |

- **Breakdowns may not add to 100%** after rounding. That's fine in a table. In a stacked bar or
  donut where the total is shown, adjust the largest share so the parts add up, or put the counts
  next to the percentages.
- **Durations to a deadline round toward the deadline.** `Expires in 29 days` is safer than
  overstating the time left.

---

## Percentages

- **Write the percent sign the locale's way.** en-US `42%`, de-DE and fr-FR `42 %`. Let the
  formatter do it (`style: 'percent'`).
- **Give the count with the percentage** whenever someone might act on it:
  `**1,234** of 5,000 (25%)`. A percentage on its own hides the size of the problem.
- **Say what it's a percentage *of*.** `74% automated` → `74% of certificates renewed
  automatically`. The denominator problem (certificates vs endpoints vs applications) is covered in
  [DATAVISUALIZATION.md Step 5](DATAVISUALIZATION.md#step-5--check-the-digicert-data-realities).
- **Changes in a percentage are percentage points.** Going from 60% to 66% is `+6 pts`, not
  `+6%` (that would be `+10%`). Spell out `percentage points` the first time on a screen if your
  users might confuse the two.
- **No percentage of zero.** When the denominator is 0, show `—` with a reason. Don't show `0%`.
  `ProgressBar` currently falls back to `0%` when `max` is 0 (see
  [Current state](#current-state-of-the-library)).

---

## Signs, changes and trends

- **Use a true minus sign (`−`, U+2212), not a hyphen,** for negative values. `Intl.NumberFormat`
  in `en` emits a hyphen-minus, so swap it after formatting (see [Implementation](#implementation)).
- **Always sign a change:** `+128`, `−42`, `+3 pts`, `0`. Use `signDisplay: 'exceptZero'`.
- **Name the comparison:** `+128 since last week`. A bare `▲ 12%` doesn't say against what.
- **Colour follows meaning, not direction.** More expired certificates is up and bad. More
  automated renewals is up and good. Decide per metric with the Strata severity tones (see
  `MetricSeverity`). Never use green for "up" and red for "down" by default.
- **Never use colour alone.** Pair it with the sign, an arrow icon or words, so the change still
  reads in greyscale and to screen readers.
- **When the question is "is it getting better?", show the shape** (a sparkline), not just the
  delta. This is the rule from [DATAVISUALIZATION.md](DATAVISUALIZATION.md#step-1--number-bar-chart-or-table).

> The library has no delta or trend component today. Write the change in the `Stat` `detail`
> line (`Up 128 since last week`), and log anything richer as a deviation (see
> [Recording Deviations](DESIGN.md#recording-deviations)).

---

## Units

- **Put a space between the number and the unit:** `14 days`, `2.4 MB`, `250 ms`, `4096-bit`.
  The exception is the locale's percent format.
- **When every row shares a unit, put it in the header once:** `Validity (days)`, then `398`,
  `200`, `90`. Use the same approach in axis titles: `Certificates (thousands)`. Don't repeat
  `days` in every cell.
- **Pluralize with i18next plural keys,** not by concatenation: `1 day`, `2 days`, `0 days`. Never
  `1 day(s)`. Translators need the whole phrase, because word order and plural forms change by
  language.
- **Use `Stat`'s `valueUnit`** for units on a headline number, so the unit is set smaller and
  lighter than the value. Don't type `29%` into the value string when the prop exists.

### Unit-specific rules

| Quantity | Rule | ✅ | ❌ |
|---|---|---|---|
| **Days to expiry** | Whole days; `today` and `tomorrow` in words; past tense once it has passed | `Expires in 12 days` · `Expires today` · `Expired 3 days ago` | `Expires in -3 days` · `12.4 days` |
| **Validity period** | Days, because CA/B Forum limits are set in days (200 → 100 → 47) | `47 days` | `1.5 months` |
| **Durations under a day** | Hours, then minutes | `6 hours` · `45 min` | `0.25 days` |
| **File size** | Decimal units by default (1 kB = 1,000 B, lowercase k as `Intl` writes it); 1 decimal place under 10, none from 10 up | `840 kB` · `2.4 MB` · `12 MB` | `839.84 KB` · `2.40MB` |
| **File size, binary** | Only when the system counts in steps of 1,024 (memory, some storage quotas); label it `KiB`, `MiB`, `GiB` | `512 KiB` · `1.5 GiB` | A 1,024-based value labelled `kB`, `KB` or `GB` |
| **Latency** | Milliseconds under 1 s, then seconds to 1 decimal place | `250 ms` · `1.4 s` | `0.25 s` · `1400 ms` |
| **Money** | Locale currency format with the ISO code or symbol the locale expects; 2 decimals, or 0 in a summary | `$3,721.00` · `3.721,00 €` | `3721.00 USD` |
| **Ranges** | En dash, no spaces; repeat the unit only if it differs | `0–7 days` · `1–10 of 250` | `0-7 days` · `0 - 7 days` |

Dates and times are in [COPY.md](COPY.md#numbers-dates-and-units): `15 Mar 2026` or `2026-03-15`,
never `03/15/26`, and say which time zone "today" means.

---

## Identifiers aren't numbers

Many values in PKI look like numbers but are labels. Don't format them as numbers. SAP's rule is
the same: number formatting isn't for IDs or phone numbers.

| Value | ✅ | ❌ |
|---|---|---|
| Key size | `RSA 2048` · `4096-bit` | `RSA 2,048` · `RSA 2K` |
| Serial number, fingerprint, thumbprint | `0A:1B:2C:…` in Roboto Mono | grouped, compacted or reflowed |
| Port | `8443` | `8,443` |
| Year | `2029` | `2,029` |
| Version | `TLS 1.2` · `v3` | `TLS 1.20` |
| Order, ticket or account ID | `#1048576` | `#1,048,576` · `#1.0M` |
| CVE | `CVE-2026-12345` | `CVE-2026-12,345` |

In tables, identifiers are **left-aligned**, like text. Long hex values use Roboto Mono and get a
copy action rather than wrapping mid-value.

---

## Empty, zero and unknown

Users can't tell a real `0` from a value that failed to load unless the screen tells them. These
are four different states:

| State | Show | Example |
|---|---|---|
| **Zero:** measured, and there are none | `0` | `0 certificates expire this week` |
| **No value:** not collected, not scanned yet, or the denominator is 0 | `—` (em dash), with the reason in a tooltip or the `detail` line | `—` · `Not scanned yet` |
| **Not applicable:** the field doesn't apply to this record | `—`, or leave the cell blank if the whole column is often empty | Key size on a non-key asset |
| **Loading or failed** | The skeleton or error state, never a placeholder number | `DashboardTileSkeleton`; the tile's error state |

- **Never show `N/A`, `null`, `NaN`, `undefined` or `-1`.** They are system leaks. SAP says the
  same about `N/A`.
- **We use `—` where SAP leaves the cell blank.** In a dashboard tile a blank looks like a bug or a
  load that's still running.
- **A zero is often good news.** Say so: `0 expiring this week` with the success tone. Don't grey
  it out like missing data.

---

## Counts and caps

- **Badges and tab counts cap at `99+`.** `Badge` does this with `overflowCount`. On `Tabs`, pass
  `'99+'` as the `count` string. The full count goes in the accessible name and in the destination
  view.
- **Selection and result counts are exact and grouped:** `1,204 certificates selected`,
  `Showing 1–50 of 4,182`. They're the count the user is about to act on.
- **A tile's count matches its drill-in.** The number on the tile and the row count in the table it
  opens must agree, with the same filters, scope and unit. If they can't (sampling, async scans),
  say why next to the number.

---

## Typography and alignment

- **Set tabular figures (`font-variant-numeric: tabular-nums`) on every number that sits in a
  column, updates live, or is compared with a neighbour.** Roboto's default digits are already
  equal width, but setting the feature explicitly keeps alignment when the font falls back.
- **Use Roboto for quantities and Roboto Mono only for identifiers** (serials, hashes, code). Some
  guides recommend a monospace font for numbers in general; tabular Roboto gives the same alignment
  without changing the face.
- **Right-align numeric columns, header included,** so place values line up (Carbon and most data
  table guidelines agree). With fixed precision, decimals line up too. Text and identifiers stay
  left-aligned.
- **Don't centre numbers in tables.** Centring breaks place-value alignment.
- **Headline numbers use the `Stat` sizes** (24 / 32 / 40px, Medium, `neutral-900`). The number is
  the largest thing in the tile, and the unit is smaller and lighter.
- **Don't separate a list of values with commas or full stops.** They clash with decimal and
  thousands marks in some locales. Use separate columns, a `KeyValuePairs` list, or a `|`/`·`
  separator: `1,890 public · 659 private`.

---

## Numbers in charts

- **Axis ticks above 10,000 use compact format:** `0`, `25K`, `50K`, `75K`. Put the unit or
  scale in the axis title, not on every tick.
- **Prefer round tick steps when you can set them** (1, 2, 2.5 or 5 × a power of ten, such as
  `0, 10, 20, 30` rather than `0, 14, 28`). They're easier to read values against. This is a
  recommendation, not a requirement: auto-scaled axes, small ranges and live data don't always
  allow it, and AG Charts picks its own steps unless you override them.
- **Tooltips and data labels use standard format,** with the full value and unit, matching the
  table.
- **Bars start at zero.** A truncated axis turns a 2% difference into a cliff.
- **The donut centre and the legend match the tile format.** If the centre says `1.3M`, the legend
  shows counts in standard format so the parts can be checked.
- **Set formatters explicitly.** The `Ag*Chart` wrappers set no axis, label or tooltip formatters
  today, so AG Charts defaults apply. Pass `Intl`-based formatters through the chart options rather
  than relying on them.

---

## Accessibility

- **Give compact and capped values a full accessible name.** A screen reader reads `14K` as
  "fourteen K". Use `aria-label="14,212 certificates"` or visually hidden text. Read `99+` as "more
  than 99".
- **Announce what a number means, not just the value:** "1,090 certificates expire in under 30
  days, target under 500", not "1090".
- **Don't encode signs or direction in colour or icons alone** (see
  [Signs, changes and trends](#signs-changes-and-trends)).
- **Hyphens and en dashes in ranges can be read as "minus".** In a range that matters, use `to`
  in the accessible name: "0 to 7 days".
- **Live-updating numbers** should not announce every tick. Use `aria-live="polite"` only on values
  that change because the user did something.

---

## Prototypes and design files

Fake data is where most number bugs start: `1,234`, `12,345` and `99%` are short, friendly and
never what production sends.

- **Use realistic DigiCert-scale values.** Estates range from hundreds to millions of certificates.
  Show one tile at `4,182` and one at `1,284,903` so the layout is tested at both sizes.
- **Include the awkward cases on at least one screen:** `0`, `1` (singular), a missing value (`—`),
  a capped badge (`99+`), a negative change (`−42`), the widest value the field allows, and one
  non-English locale (de-DE grows numbers and moves the `%`).
- **Check the arithmetic.** Parts should add to the total, percentages should match their counts,
  and the tile should match the table behind it. Reviewers notice.
- **Format in the prototype the way the code will.** In v0 or React prototypes, call
  `Intl.NumberFormat` (below) rather than typing `"14.0k"` into a string, so the prototype doesn't
  teach a format production won't ship.
- **Record departures from these rules** in `DESIGN-DEVIATIONS.md` (see
  [Recording Deviations](DESIGN.md#recording-deviations)).

---

## Specifying formats at handoff

Every number in a design names the format it uses, so engineers build it from a name rather than
guessing from the pixels. A mockup shows one value. A named format says how every value in that
field should look, including the ones the mockup doesn't show: `0`, `1,284,903`, a missing value.

Annotate the number in Figma (or the prototype's notes) with one of these names. Each name maps to
one `Intl.NumberFormat` setup, which is what a shared library helper would expose.

| Name | Looks like | Use for | `Intl.NumberFormat` options |
|---|---|---|---|
| `count` | `4,182` | Whole-number counts in tables, detail views and tiles at 10,000 or less | `{ maximumFractionDigits: 0 }` |
| `count-compact` | `14K` · `1.3M` | Tile values and axis labels above 10,000; full value in the tooltip and accessible name | `{ notation: 'compact' }` above 10,000, else `count` |
| `percent` | `25%` · `<1%` · `>99%` | Shares and coverage | `{ style: 'percent', maximumFractionDigits: 0 }`, plus the boundary rule |
| `percent-precise` | `99.7%` | Uptime, SLA and other values where tenths matter | `{ style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }` |
| `delta` | `+128` · `−42` · `0` | Change in a count against a named period | `{ signDisplay: 'exceptZero' }`, with U+2212 swapped in |
| `delta-points` | `+6 pts` | Change in a percentage | `{ signDisplay: 'exceptZero', maximumFractionDigits: 1 }` + `pts` |
| `days` | `12 days` · `today` | Days to expiry and validity periods | `{ maximumFractionDigits: 0 }` inside an i18next plural key |
| `file-size` | `840 kB` · `2.4 MB` | Uploads, downloads and exports | `{ style: 'unit', unit: 'kilobyte' \| 'megabyte' \| …, maximumFractionDigits: 1 }` |
| `currency` | `$3,721.00` | Prices and billing | `{ style: 'currency', currency: 'USD' }` |
| `id` | `2048` · `8443` · `#1048576` | Identifiers: no formatting at all | None. Render as a string |

- **One name per field, not per screen.** A field that is `count` in the table is `count` in the
  drawer and the export too, so the values match wherever they appear.
- **If none of the names fit,** say what the field needs in the annotation (unit, precision,
  range) and log it in `DESIGN-DEVIATIONS.md`, so the list can grow deliberately.
- **Name the empty state too** when it isn't the default `—`: for example, `count`, empty shows
  `Not scanned yet`.

---

## Implementation

Format at render time with the app's language, not the browser's. In code that renders numbers,
replace bare `toLocaleString()` with this:

```ts
import { useTranslation } from 'react-i18next';

const { i18n } = useTranslation();
const lng = i18n.language;

// Standard: 1,284,903
new Intl.NumberFormat(lng).format(value);

// Compact, only above 10,000: 1.3M (full value goes in the tooltip and aria-label)
new Intl.NumberFormat(lng, { notation: Math.abs(value) > 10_000 ? 'compact' : 'standard' }).format(value);

// Percent: pass the ratio, not ×100. 0.254 → 25%
new Intl.NumberFormat(lng, { style: 'percent', maximumFractionDigits: 0 }).format(ratio);

// Signed change: +128 / −42 / 0 (en emits a hyphen-minus; swap in U+2212)
new Intl.NumberFormat(lng, { signDisplay: 'exceptZero' }).format(delta).replace('-', '\u2212');

// Units: 2.4 MB, 250 ms, 14 days (prefer i18next plurals for "days" in sentences)
new Intl.NumberFormat(lng, { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }).format(mb);
```

In translated strings, let i18next format the number (i18next 21 and later use `Intl` under the
hood) and choose the plural:

```json
{
  "expiring_one": "{{count, number}} certificate expires in under 30 days",
  "expiring_other": "{{count, number}} certificates expire in under 30 days"
}
```

```ts
t('expiring', { count: 1090 }); // "1,090 certificates expire in under 30 days"
```

Never build a number sentence by concatenation (`` `${n} ${t('common.days')}` ``). It breaks
plurals and word order in other languages.

Cache formatters (with `useMemo`, or at module scope keyed by locale) in tables and charts.
Creating an `Intl.NumberFormat` per cell is slow.

---

## Current state of the library

What `dcone-common-ui` does today, so designers know what's free and what they'll need to ask
for. Surveyed 2026-10-09.

**There is no shared number formatter.** Most components take `value: string | number |
ReactNode`, so the consuming app formats the number. Follow this guide in the app.

| Area | Today | Gap against this guide |
|---|---|---|
| Locale | `toLocaleString()` with no locale argument, in the table report button and its tooltip | Follows the browser, not the i18next language |
| Table footer | `Showing {n} of {total}` and `Total records: {n}`, ungrouped | Needs grouping and a `1–50 of 4,182` range |
| Tabular figures | Only `Stat` sets `tabular-nums` | `MetricGroup`, `MetricTable`, `ProgressBar`/`ProgressChart`, donut centre and table footer don't |
| Headline weight | `Stat` 32px Medium; `MetricGroup` 32px Bold | One weight for the same role |
| Units | `Stat` has `valueUnit`; donut has `valueUnitType`; `MetricGroup` has none | Different APIs for the same job |
| Percent | `ProgressBar` label is `Math.round(value / max × 100)%`, and `0%` when `max` is 0 | Can show `0%` or `100%` falsely; `0%` for no denominator |
| Empty values | `MetricTable` shows `0` for empty cells | Needs `—` for "no value" |
| Days | Expiration filter concatenates `90 ${t('common.days')}` | Needs plural keys |
| Charts | No axis, label or tooltip formatters in the `Ag*Chart` wrappers | AG defaults: no locale and no compact rule |
| Alignment | `MetricTable` right-aligns value columns; `SimpleTable` has opt-in `align: 'right'`; `AgTable` sets none | `AgTable` numeric columns need `type: 'rightAligned'` or a column type |
| Caps | `Badge` `overflowCount: 99`; `Tabs` `count` accepts `'99+'` | Consistent already |
| Stories | `14.0k` beside `6,631` in `MetricGroup`; `0-7 days` with a hyphen; file sizes in both KB (0 dp) and MB (2 dp); `3721.00 USD` | Stories teach these formats. Fix them when the components are touched |

A small `formatNumber` / `useNumberFormat` helper in the library, exposing the
[named formats](#specifying-formats-at-handoff), would close most of these gaps.
Propose it as its own ticket, scoped to the components above, rather than folding it into an
unrelated PR.

---

## Review checklist

- [ ] Standard format everywhere except tiles, axes and tight chips above 10,000
- [ ] Formatted with `Intl.NumberFormat` and the app's language; no hand-typed separators or `K`
- [ ] Identifiers (key size, serial, port, year, ID) unformatted and left-aligned
- [ ] Same precision across each column, series and group
- [ ] No false `0%` or `100%`; no percentage without its count or denominator nearby
- [ ] Changes signed with a true minus, compared against a named period, coloured by meaning, and
      not by colour alone
- [ ] Unit present once: beside the value, or in the header, axis title or label
- [ ] `0`, `—` and loading are distinct; no `N/A`, `NaN` or `null`
- [ ] Numeric columns right-aligned with tabular figures
- [ ] Compact and capped values have a full accessible name
- [ ] Tile count matches the drill-in table
- [ ] Prototype data includes 0, 1, a missing value, a large value and a non-English locale
- [ ] Every number in the design is annotated with a [named format](#specifying-formats-at-handoff)
- [ ] File sizes in steps of 1,024 are labelled `KiB`/`MiB`, never `kB`/`MB`

---

## Sources

- Hjálmar Gíslason, [*Formatting numbers for machines and mortals*](https://hjalli.medium.com/formatting-numbers-for-machines-and-mortals-421860e68db3):
  locale decimal marks, thin-space grouping, leading zeros, equal-width digits, decimal alignment,
  and scale in the header rather than in every cell.
- SAP Fiori, [*Formatting Numbers*](https://www.sap.com/design-system/fiori-design-web/v1-136/foundations/best-practices/ui-elements/formatting/formatting-numbers):
  short / standard / long formats with standard as the default, locale examples, no number
  formatting for IDs, and no `N/A`.
- Elastic, [*Numeral formatting*](https://www.elastic.co/docs/explore-analyze/numeral-formatting):
  one named format per field, reused by every view, and the decimal (`kB`) vs binary (`KiB`)
  byte-unit distinction.
- Other design systems' common ground: IBM Carbon and most data-table guidance (right-align
  numeric columns), the Microsoft Writing Style Guide and GOV.UK style (numerals in UI text, clear
  ranges), and `Intl.NumberFormat`'s CLDR data as the source of truth for locale formats.
- Strata: [COPY.md](COPY.md#numbers-dates-and-units), [DATAVISUALIZATION.md](DATAVISUALIZATION.md),
  and a survey of `dcone-common-ui` components and stories (see
  [Current state](#current-state-of-the-library)).
