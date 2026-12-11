# DigiCert Visualization Guide

Choose the right way to show trust data, then make sure it is actually useful.

This guide is for designers working on DigiCert ONE and CertCentral: Trust Lifecycle, Software Trust, Device Trust, DNS Trust and Document Trust. The easiest way to use it is in a chat with an AI assistant, such as Claude, that has this file. It works in two modes:

- **Designing something new.** Describe the problem you're trying to solve, in your own words. The assistant asks what it needs and suggests options, with drawn examples. See [Start here](#start-here-describe-the-problem).
- **Checking something that exists.** Share a screenshot and ask for feedback. The assistant runs it through the [scorecard](#evaluate-a-visualization) and draws the fixes.

You can also use it by hand: steps 1–6 lead to a recommendation, and the scorecard covers reviews.

Companion Figma file: [Strata — Design Effective Analytics (DigiCert)](https://www.figma.com/design/vnIdfPjZcdc3PYNoOqiRVL). It has interview questions for users (page 01), designer questions (02), the AG Charts library (03), the dcone-common-ui library (04), a Make worksheet (05), and best practices with the scorecard (06).

---

## Start here: describe the problem

Start a chat, attach this file, and say what you're working on. There's no form to fill in. For example:

> "PKI admins keep missing certificates that are about to expire. We have expiry dates, owners and environments for about 14,000 certificates. What should the dashboard tile show?"

If you know them, mention who's looking, what they'd do next, and what data you have. If you don't, that's fine: the assistant will ask.

### For the assistant

When someone describes a problem:

1. **Don't hand them a template.** Work out what you can from what they said.
2. **Ask only for what's missing: at most three questions, in one message.** The essentials are the question their user is trying to answer, the action that follows, and the data (unit, rough size, and what it's compared to). Skip anything you can reasonably assume, and say what you assumed.
3. **Give two or three suggestions, recommended one first.** For each, say what the user would see in plain words, why it fits this problem, and the dcone-common-ui component if one exists.
4. **Draw each suggestion** in the chat as a quick mockup with realistic values, and say which values are made up. Follow [Writing the feedback](#writing-the-feedback).
5. **Check the [DigiCert data realities](#step-5--check-the-digicert-data-realities)** and call out the ones that apply, such as the denominator, the unit, unknowns or scope.
6. **List the states to design:** loading, error, empty and stale.
7. **If the question or the next action is still unclear after asking, say so.** Suggest the user interview questions on Figma page 01 instead of guessing at a chart.

When someone shares a screenshot, follow [Evaluate a visualization](#evaluate-a-visualization) and write it up the same way, with drawn examples of each fix.

### What a good recommendation needs

These are the details the assistant is trying to work out. If you'd rather write a brief yourself, for a design review for example, use this as a checklist.

```markdown
## Visualization brief

**Product and surface:** (e.g. certificate-management product → Dashboard tile, 1/3 width)
**User and moment:** (e.g. PKI administrator, Monday triage, ~5 minutes)

### The problem
**The question, in one sentence ending in "?":**
**The action that follows (the next click):**
**What goes wrong if they miss it:** (outage, failed audit, blocked release…)

### The data
**Fields:** (e.g. expiry timestamp, owner, environment, issuing CA)
**Grain — one row per:** certificate / endpoint / key / device / domain / signing event
**Scale:** rough row count; number of categories
**Data type(s):** categorical · ordinal · quantitative · temporal · part-to-whole · hierarchical · relationship/flow · status
**Compared to:** target / prior period / peer group / total / nothing yet
**Denominator for any %:** (managed? discovered? active?)
**Freshness:** real-time / last scan / nightly
**Known gaps:** unscanned networks, no owner, unknown CA…

### Existing design (optional)
**Link or screenshot:**
**What people say is wrong with it:**
```

---

## Step 1 — Number, bar, chart or table?

Use the lightest form that answers the question. The forms below run from lightest to heaviest. Most dashboard tiles should be numbers, not charts.

| Show | When | DigiCert example | dcone-common-ui |
|---|---|---|---|
| **Status** | The user needs a state, not a quantity. | "Is this certificate valid, expiring, expired or revoked?" | `StatusTag`, `DetailStatus` |
| **Just a number** | One value answers the question and the comparison fits in words. | "1,090 certificates expire in under 30 days — target under 500." | `Stat`, `MetricGroup`, `Callout` |
| **Number + bar** | The value has a real maximum: a quota, coverage or target. How close you are matters. | "42,873 of 52,950 signature units used." | `ProgressBar`, `ProgressChart` |
| **Chart** | The pattern matters more than any single value: change over time, spread, make-up, or comparing more than five items. | "Are failed renewals going down week over week?" | `AgBarChart`, `AgLineChart`, `AgAreaChart`, `AgDonutChart` |
| **Table** | People look up exact values or act on individual records. | "Which certificates expire this week, and who owns each one?" | `MetricTable`, `AgTable` |

### Rules of thumb

- **One number, one decision: show the number.** Add a bar only when there is a meaningful maximum. A count of expired certificates has no maximum, so it gets no bar.
- **Never chart a single value.** A one-slice donut, a "100%" ring, or one lone bar adds ink, not meaning.
- **A number without a comparison is noise.** Add a target, a prior period or a total. Words are fine: "Target: under 500".
- **Two to five related numbers: show them as numbers** (`MetricGroup`). **Comparing more items than that: use a sorted bar chart.**
- **When the question is "is it getting better?", show the shape** (a line or sparkline), not just a delta. A "▲ 12%" hides whether last week was a spike.
- **Exact values, audit evidence or per-record action call for a table.** Charts are for patterns; tables are for lookups.
- **Say which direction is good.** More renewals is good; more expired certificates is bad. Don't colour every "up" green.

---

## Step 2 — Name the data type

The data type limits which encodings are honest.

| Data type | DigiCert examples | Honest encodings | Avoid |
|---|---|---|---|
| **Categorical** | Issuing CA, product, environment, asset type, owner team | Bar length sorted by value; a few distinct hues | Implying order with a colour ramp; pies past 5 slices |
| **Ordinal** | Expiry window (Expired · 0–7 · 8–30 · 31–90 days), grade A–F, severity | Bars kept in natural order; severity or sequential colour | Sorting by value (breaks the order); rainbow colours |
| **Quantitative** | Certificate count, % automated, key size, renewal lead time | Position on a zero-based axis; a big number with a benchmark | Truncated bar axes; missing units |
| **Temporal** | Issued/expiry dates, renewals per day, scan history | Line or area over a continuous axis; heatmap by week | Bars for 60+ time points; uneven intervals drawn as even |
| **Part-to-whole** | Automated / manual / unmanaged; key algorithm mix | 100% stacked bar; donut ≤5 slices with the total in the centre; segmented progress | Comparing pies across groups; parts that don't sum to the whole |
| **Hierarchical** | Enterprise → division → business unit → application | Treemap; drill-down table; nested rows | Sunbursts for exact comparison |
| **Relationship / flow** | Automation % vs certificate count per app; discovered → owned → automated | Scatter or bubble; sankey for stage flow | Dual axes with unrelated scales; flows with 20+ nodes |
| **Status / threshold** | Valid / expiring / expired / revoked; policy pass/fail | Status tag; stat with severity icon + text; bullet against a target | Colour as the only signal; gauges with no target |

---

## Step 3 — Name the task

| Task | The user wants to… | Typical DigiCert question |
|---|---|---|
| **KPI / status** | Know where they stand against a target | "Are we on track for 90% automated renewal?" |
| **Comparison** | See differences between values | "Which CAs issued the certificates we discovered?" |
| **Distribution** | See how values spread and where they cluster | "When do expirations pile up, and in which business unit?" |
| **Trend** | See change over time | "Are ACME renewal failures going down?" |
| **Composition** | See the parts of a whole | "How is each environment renewed — automated, manual, unmanaged?" |
| **Relationship / flow** | See correlation, or where volume moves between stages | "Where do discovered certificates drop out of management?" |
| **Detail** | Find and act on specific records | "Which certificates are in that window, and who owns them?" |

---

## Step 4 — Pick the form

Start with **dcone-common-ui**, because it ships with Strata styling, loading and error states, and accessibility work. Reach for **raw AG Charts** only when nothing in the library fits.

AG Charts wrappers are available for `bar`, `line`, `area` and `donut`. `ag-charts-enterprise` 14 is installed, so `heatmap`, `treemap`, `sankey`, `box-plot`, `radial-gauge`, `bullet` and similar series are technically available. However, **no wrapper registers them** or gives them Strata loading and error states. `histogram`, `scatter` and `bubble` are community series with no wrapper either. Using any of these means requesting a new wrapper.

### KPI / status

| Situation | dcone-common-ui | AG Charts (if no fit) | Avoid |
|---|---|---|---|
| One number with severity and a target | `Stat` with `severity` + `detail` | — | A value with no target or comparison |
| 3–5 related numbers, each a drill-in | `MetricGroup` | — | Unrelated numbers side by side |
| One group of records needing action | `Callout` | — | Several stacked callouts (that is a list) |
| A value against a real maximum | `ProgressBar` (`value`, `max`, `formatValueLabel`) | `bullet` (Enterprise) | A bar for values with no maximum |
| Several KPIs, each vs its own target | `ProgressChart` | `bullet` (Enterprise) | Rows of gauges |
| A headline number where recent shape matters | `Stat` + `AgAreaChart` sparkline | `area` | A sparkline with no number or period |
| A single ratio where bands and target matter more than the number | — | `radial-gauge` (Enterprise) | A gauge with no target |
| State of one record | `StatusTag` | — | Many identical tags standing in for a count |

### Comparison

| Situation | dcone-common-ui | Avoid |
|---|---|---|
| A few **ordered** groups (expiry windows) | `AgBarChart` vertical, in natural order, highlight the actionable bar | Sorting ordinal windows by value |
| Many or long-named **categories** (CAs, apps) | `AgBarChart` horizontal, sorted by value, one colour | A different colour per bar |
| Coverage or completion per category (2–8 rows) | `ProgressChart` (sort worst first for "what's behind?") | More than 8 rows (use a table) |
| A small cross-tab where every number drills in | `MetricTable` | More than ~6 rows or columns (use `AgTable`) |
| 2–3 measures across a few groups | `AgBarChart` grouped | More than 3 series per group (use small multiples) |
| This period vs last | `Stat` ×n with a delta in `detail` | Colouring "up" green when up is bad |

### Distribution

| Situation | dcone-common-ui | AG Charts | Avoid |
|---|---|---|---|
| Ordered bands with counts (grades A–F, severity) | `ProgressChart` with `badge` + `type`; set `max` to the largest row | `bar` | Scaling every row to the total (bars fill less than half the track) |
| Continuous spread (days to expiry, key age) | *gap* — interim: `AgBarChart` over fixed windows | `histogram` | Bins that hide the policy threshold |
| Two dimensions × a count (week × business unit) | *gap* | `heatmap` (Enterprise) | Rainbow or diverging ramps for counts |
| Spread per group (renewal lead time by team) | *gap* | `box-plot` (Enterprise) | Audiences new to box plots — show median + range instead |

### Trend

| Situation | dcone-common-ui | Avoid |
|---|---|---|
| ≤3 series over continuous time | `AgLineChart`, lines labelled at their ends | More than 3 lines; a second y-axis |
| A total and how its make-up shifts | `AgAreaChart` with `stacked: true` | Overlapping translucent areas; reading exact values from upper layers |
| A volume and a rate over the same months | `AgBarChart` + a `line` series on a labelled secondary axis | An unlabelled second axis; implying causation |
| Six or fewer time points of counts | `AgBarChart` vertical | — |

### Composition

| Situation | dcone-common-ui | AG Charts | Avoid |
|---|---|---|---|
| Make-up of a few groups, where parts mean status | `ProgressChart` with `segments`, plus a legend | `bar` stacked, `normalizedTo: 100` | More than 3–4 segments; segments with no text |
| Two or three parts of one total, inline | `ProgressBar` with `segments`; put the breakdown in `label` | — | Relying on segment colour alone |
| ≤5 parts of one whole | `AgDonutChart` with `innerLabels` showing the total | `donut` | `PieChart`; slices under ~3%; callout labels *and* a legend |
| A large hierarchy by size | *gap* | `treemap` (Enterprise) | Exact comparisons (use sorted bars) |

### Relationship, flow and detail

| Situation | dcone-common-ui | AG Charts | Avoid |
|---|---|---|---|
| Correlation across many items | *gap* | `scatter` | Implying causation; thousands of opaque dots |
| A third measure worth seeing as size | *gap* | `bubble` | Size as the main comparison |
| Where volume leaks between stages | `MetricTable` of stage counts (interim) | `sankey` (Enterprise) | More than ~15 nodes; cycles |
| The records behind any number | `AgTable` with the tile's filters and scope applied | — | An unfiltered destination; a count that differs from the tile |

---

## Step 5 — Check the DigiCert data realities

Generic chart advice misses these traps.

1. **Which denominator?** "61% automated" could be 61% of *managed* certificates or 47% of everything *discovered*. Put the denominator in the label.
2. **Certificates ≠ endpoints ≠ applications.** One wildcard certificate can sit on 400 endpoints. Pick one unit per chart, and keep the same unit in the drill-in.
3. **Thresholds are relative now.** Maximum TLS validity is 200 days today, falling to 100 and then 47 days by 2029. Thirty days left is 15% of a 200-day certificate but 64% of a 47-day one. Tie "at risk" to policy or to share of validity, not to a hard-coded 30.
4. **Unknown is a category.** No owner, not yet scanned, unrecognised CA: show these as their own bar or row. Never drop nulls silently.
5. **Lifecycle states aren't a scale.** Pending validation, issued, expiring, expired and revoked are different problems. Don't put them on one sequential colour ramp.
6. **Long tails.** A few applications hold most certificates. Sort by value, group the tail into "Other", or label a log scale clearly.
7. **Exact expiry moments.** Certificates expire at a UTC timestamp. Say which time zone "today" and "this week" mean.
8. **Scope and hierarchy.** Enterprise → division → account, and partners manage many customers. Every tile must follow the scope switcher and say which scope it shows.
9. **A drop in every series on the same day is usually the scan, not the estate.** Check scan completeness before drawing it as a real change. Mark partial days (a grey dashed segment or a grey bar) and say what was missed: "Sep 8: 3 of 12 networks not scanned".
10. **When Unknown is most of the data, the finding is the coverage gap.** "TLS version not detected on 97% of endpoints" is the headline, and the next step is a scan. Draw Unknown in grey, never as the leading series colour.
11. **One algorithm, several names.** `SHA256withECDSA` (Java) and `ecdsa-with-SHA256` (OID) are the same thing, and "MLDSA" and "ML-DSA-87" may be too. Merge aliases before counting, and use one name everywhere.
12. **Don't smooth lines over a few daily points.** A curve between daily snapshots invents a change that started the day before. Draw straight segments.

---

## Step 6 — Design the states and the hand-off

Every visualization needs these, designed rather than inherited:

| State | Use | Library support |
|---|---|---|
| **Loading** | Keep the title and actions visible; skeleton the body. | `DashboardTileSkeleton` (400 ms minimum). Built into the Ag* charts, `MetricGroup`, `MetricTable` and `DashboardCard`. **Not** in `Stat`, `ProgressChart`, `ProgressBar`, `Callout` or `RemainingCard` — wrap them in `DashboardCard`. |
| **Error** | Say what failed in plain words; offer Retry. Never show 0 when the fetch failed. | `DashboardTileError` |
| **Empty** | Zero is often good news. Say so, and say what comes next ("Nothing expires in the next 90 days · Next: api.example.com on 14 Jan"). | **No component has an empty state.** Design one per tile. |
| **Stale / partial** | Show "Updated 2h ago" and "3 networks not scanned". | Put it in the `DashboardCard` subtitle. |
| **No permission** | Explain why the tile is blank and who can grant access. | Design per tile. |

**Hand-off pattern.** A dashboard number is a door, not a wall. Every number drills into `AgTable` with the same filters, scope and unit, so the table count matches the tile. The table carries an owner column and bulk actions (Renew, Assign owner, Export). Use a `Drawer` for one record's detail, `Accordion` for many groups where few get opened, and `Tabs` for distinct questions over the same scope.

---

## Evaluate a visualization

Use this for a new mockup, or for a screenshot of something already shipped.

### Procedure

1. **Write down the question it claims to answer.** If you can't, score Question as 0 and stop: redesign.
2. **Five-second test.** Show the view to a user, or to someone outside the team, for five seconds. Ask for the answer and for their next click. If either is wrong, fix that before scoring anything else.
3. **Score** each criterion 0, 1 or 2.
4. **Record the verdict** and the top three fixes.

### Scorecard

| # | Criterion | Ask | 0 | 2 |
|---|---|---|---|---|
| 1 | **Question** | Does the tile state its finding? | Chart type or nothing ("Bar chart") | A stable title with the finding under it: "Certificate expiry" · "1,090 certificates expire in under 30 days" |
| 2 | **Action** | What does the user do next? | No next step | Drill-in carries filters and scope to `AgTable`, or a direct action |
| 3 | **Form** | Does the form fit the data type and task (Steps 1–4)? | Pie of 10 vendors; line over categories; chart of one value | Matches the recommendation for that task |
| 4 | **Honest scale** | Zero baseline, units, stated denominator? | Truncated axis, no units, "61%" of what? | Zero-based, units shown, "61% of managed certificates" |
| 5 | **Context** | Is there a target, a prior period or a total? | A bare number | A comparison is visible, not hidden in a tooltip |
| 6 | **Order** | Ordinal kept in order; categories sorted? | Arbitrary or alphabetical | Expiry windows in order; CAs sorted by count |
| 7 | **Colour** | Does status colour mean status only, with a text backup? | Violet "Expired"; red for a vendor; colour-only severity | Status tokens for status only; ≤5 hues; ≥3:1 contrast; icon or text too |
| 8 | **Labels** | Real names, units, direct labels? | "Lorem", "Page A", missing units | Direct labels, real names, units on axes |
| 9 | **Data realities** | Scope, unknowns, time zone, unit consistent (Step 5)? | Unknown scope; nulls dropped | Scope in subtitle; "No owner" shown; unit consistent with the drill-in |
| 10 | **States** | Loading, error, empty, stale? | None designed | All four designed |
| 11 | **Accessibility** | Keyboard reachable, values announced, motion respected? | Click handlers on spans; values hidden from screen readers | Real buttons and links; values announced; reduced motion honoured |
| 12 | **Library fit** | Current component, or a one-off? | Deprecated Recharts component | Current dcone-common-ui component |

A score of **1** means partly there, e.g. a topic title ("Certificates") with no finding under it, or a comparison only in the tooltip.

**Verdict:** **20–24 ship** · **14–19 fix first** · **under 14, or a 0 on Question, Action or Honest scale, redesign.**

### Instant red flags

Any one of these fails review regardless of score:

- A chart of a single value, or a centre label that contradicts the chart.
- Placeholder data ("Lorem", "Example 1") presented as a design.
- A status colour used for a non-status category, or severity shown by colour alone.
- A truncated axis on a bar chart.
- A percentage with no stated denominator.
- A pie or donut with more than five slices.
- A dashboard number with no drill-in.
- A 0 shown when the data failed to load.

### Evaluation write-up template

```markdown
## Evaluation: <tile or view name>

**Question it answers:** …
**Five-second test:** answer ✅/❌ · next click ✅/❌ · notes
**Score:** Question _ · Action _ · Form _ · Scale _ · Context _ · Order _ · Colour _ · Labels _ · Data realities _ · States _ · A11y _ · Library _ = __/24
**Verdict:** Ship / Fix first / Redesign

**Top fixes**
1. …
2. …
3. …

**Recommended form (if changing):** <what the user would see, in plain words> (`<component>`), because <what the data is and what the user needs to do>

**Examples:** <link or image of each redrawn tile> · Made-up values: <which ones>
```

### Writing the feedback

Most people who read the write-up haven't read this guide. Write it so it makes sense on its own.

- **Describe the form; don't cite the guide.** Write "a single number with its target", not "Level 2", "Step 1" or "row 7". If a rule matters, state the rule: "line charts get hard to read past three lines".
- **Point at what's on screen.** Name the tile, the series and the date: "In *Signature algorithm usage*, MD2withRSA sits on the zero line", not "small series are compressed".
- **Say what to change, then why it matters to the user.** One sentence each. The reason is what stops the fix being undone in the next review.
- **Put the component name after the plain description**, for the engineer: "a single number with its target (`MetricGroup`)".
- **Show an example value** so the reader can picture the result: "1,090 expire in under 30 days · Target: under 500".

### Show the fix, don't only describe it

Words like "a sorted bar list" or "Unknown in grey" mean different things to different readers. Draw a quick example of each change: a Figma frame, a Storybook story, or a rough mockup.

- **Redraw the tiles people already know.** Keep the same tiles, in the same layout, with the same titles. Reviewers should be able to match each example to the tile it replaces at a glance.
- **Keep the title; add the finding under it.** The title names the tile, so people can find it, and it stays the same every day. A one-line finding underneath says what the tile shows now: "Signature algorithm usage" · "140 certificates still use deprecated signature hashes".
- **If a title has to change, say why.** For example: two tiles merged into one, or the tile now answers a different question.
- **Label anything new or moved.** If you add something that wasn't there, like a row of headline numbers above the tiles, say it's new. Note which tile each number comes from ("From Signature algorithm usage"), so it doesn't look like an unexplained extra chart.
- **Explain every change to what a tile contains**, in one line each. "Seven days of flat RSA said nothing, so this now shows ML-DSA over 12 months, the number that tells you whether migration is moving."
- **Say which values are made up.** Read real values from the screenshot where you can. List the ones you invented to show the layout, so nobody quotes them.

| Instead of | Write |
|---|---|
| "Move to Level 2. Fails row 7." | "Show the expiring count as a single number with its target above the chart: '1,090 expire in under 30 days · Target: under 500' (`MetricGroup`). Right now readers have to add up the bars to get the answer." |
| "Colour: 0. Status token misuse." | "Draw Expired in error red with a text label. It's currently violet, so it doesn't read as the problem it is." |
| "Form doesn't match task (Steps 1–4)." | "Ten lines on one axis hide everything except SHA256withRSA. Group the algorithms into five or fewer and show them as a sorted bar chart (`AgBarChart`, horizontal)." |

---

## Audit: what ships in dcone-common-ui today

This audit was read from source on 15 September 2026. Paths are relative to `src/components/`. It judges the components and their Storybook examples, which are what designers copy.

### Verdicts

| Component | Verdict | Why |
|---|---|---|
| `MetricGroup` | **Keep · fix** | A strong pattern: severity shows in the badge and detail line while the value stays neutral, and items drill in with keyboard support. Stories use placeholder labels ("Metric item label" ×4). The row doesn't wrap at narrow widths. The 18px label outranks the 14px description. |
| `Stat` | **Keep** | Realistic stories and severity by icon + text. Has no loading or error state, so place it inside `DashboardCard`. |
| `ProgressChart` | **Keep · fix** | Realistic data, grade badges, hover or focus actions. Segmented rows have no legend. In the badge story every bar is scaled to the total (max 3,625), so the longest reaches 44% of the track. The warning fill `#F5B517` is 1.83:1 on white. |
| `ProgressBar` | **Keep · fix** | Segment values are `aria-hidden` with only a `title` (`progress-bar/progress-bar.tsx`, segmented branch), so screen readers hear only the label. Put the breakdown in the `label`. |
| `MetricTable` | **Fix** | `MetricTableCell.severity` is typed but `ValueCellRenderer` never renders it (`dashboard/metric-table/metric-table.tsx`). The row severity bar is colour-only. Clickable cells announce only the number, with no row or column context. |
| `Callout` | **Fix** | The description is rendered as `/ {description}` (`dashboard/callout/callout.tsx`), so screen readers read "slash". No severity cue. The story count is unformatted (1015). |
| `AgBarChart` | **Keep · fix story** | "Expired" is drawn in `ChartColor.DigitalIndigo` (violet) instead of an error colour (`ag-bar-chart.stories.tsx`). The horizontal story puts categorical vendors on a dark-to-light ramp. Wrapper options are merged as `axes: defaultAxes, ...options` (`ag-bar-chart.tsx`), so passing custom `axes` silently drops `xAxisTitle`, `yAxisTitle` and the gridline styling. |
| `AgLineChart` | **Fix story** | All three series are named "Lorem" (`ag-line-chart.stories.tsx`, `yName`). |
| `AgAreaChart` | **Fix story** | Areas overlap without stacking, so the blended colours mean nothing. Use `stacked: true` for part-to-whole over time. |
| `AgDonutChart` | **Fix story** | The centre label reads "100%" over a 70/30 Assigned/Unassigned split (`ag-donut-chart.stories.tsx`, `innerLabels`). The story shows callout labels and a legend together. The centre overlay positions itself from AG internals, which may break on upgrade. |
| `DashboardCard` | **Keep · fix** | The title is a `<p>`, not a heading (`dashboard/card/card.tsx`). Action ids `'card-action-label-' + index` repeat across cards. Dismiss is labelled "dismiss dialog" and isn't localized. |
| `DashboardTileSkeleton` | **Keep** | Screen-reader "Loading", reduced motion respected. |
| `DashboardTileError` | **Keep · fix** | The Retry link uses `$blue-200` `#1297F3` (`tile-error.module.scss`), 3.11:1 on white — below WCAG AA for 14px text. |
| `StatusTag` | **Not audited in depth** | Listed for completeness. Use it for a record's state, not for counts. |
| `RemainingCard` | **Replace** | Legacy styling and hard-coded hex. Status is sidebar colour only. The click target is a `<span>` with no keyboard access, and the number looks clickable even without `onClick`. Use `ProgressBar` or `Stat`. |
| `AlertingPortlet` | **Replace** | Legacy styling, colour-only sidebars, click on a `<span>`. The `alertIcon` and `alertIconColor` props are typed and set in stories but never rendered. Use `MetricGroup` or `Stat`. |
| `PieChart` | **Retire** | Still exported and **not** tagged deprecated. The story has 10 slices, five of them `#cccccc`, and red used for plain vendors. `activeIndex` resets to 0 on mouse-leave, so the first slice is always popped out (`pie-chart.tsx`). Use `AgDonutChart` (≤5 slices) or a sorted `AgBarChart`. |
| `BarChart`, `LineChart`, `StackedBarChart`, `StackedLineChart`, `DoughnutChart` | **Retire** | Deprecated Recharts components (tagged in Storybook). No loading or error states; clickable parts aren't keyboard reachable. The `DoughnutChart` story gives a certificate count the unit "Bytes". Use the Ag* equivalents. |

### Cross-cutting issues

1. **The categorical palette is nearly one hue.** Eleven of the 12 `ChartColor` values are blue, indigo or cyan. Near-duplicate pairs: `CoreBlue`/`TechBlue`, `DigitalIndigo`/`DeepViolet`, and `SkyTint`/`IceGlaze`/`HyperNeonCyan`. Contrast on white:

   | Colour | Contrast on white | Status |
   |---|---|---|
   | `CoreCyan` | 1.95:1 | Default second series in several stories |
   | `SkyTint` | 1.67:1 | |
   | `PeriwinkleMist` | 1.49:1 | |
   | `HyperNeonCyan` | 1.39:1 | |
   | `IceGlaze` | 1.25:1 | |

   All five fail the 3:1 minimum for graphics.
2. **No shared status palette for charts.** "Expired" is violet in `AgBarChart`, pastel red in the legacy charts, and `error-100` in `ProgressBar`. Status should always use the Strata status tokens: `success-100`, `warning-100`, `error-100`.
3. **Placeholder stories where it counts.** The line, area and donut stories, `MetricGroup` and `DashboardCard` Primary can't be judged as designs. The bar chart, `ProgressChart`, `ProgressBar`, `Stat`, `MetricTable` and `Callout` stories already use realistic DigiCert data. Follow those.
4. **No empty state anywhere.**
5. **Charts don't use Strata typography.** The Ag* wrappers apply no AG theme, so axis and legend text use AG defaults.
6. **No wrappers for distribution, hierarchy or flow**, even though `ag-charts-enterprise` is installed.

### Suggested fix order

1. **Stories first** (cheap, and they are what designers copy):
   - Real DigiCert data in the line, area, donut and `MetricGroup` stories.
   - `error-100` for "Expired".
   - Donut centre that matches the data.
   - Stacked areas.
2. **Accessibility bugs:**
   - Announce `ProgressBar` segment values.
   - Render `MetricTable` severity, with text.
   - Remove the `Callout` slash.
   - `DashboardCard` heading and unique ids.
   - Retry link contrast.
3. **Deprecate `PieChart`**; replace `RemainingCard` and `AlertingPortlet`.
4. **Palette:** a validated categorical order (e.g. `MidnightNavy` 15.5:1 → `CoreBlue` 4.9:1 → `SynthPurple` 5.4:1 → `neutral-500` for "Other"), with the light tints reserved for fills that carry dark labels.
5. **Empty state component**, and an AG theme that applies Strata typography.
6. **New wrappers** where demand exists: `histogram`, `heatmap`, `treemap`, `sankey` — each with loading, error and empty states.

---

## Worked examples

### A — Expiry risk for a PKI administrator

**The problem.**
- Question: "Which certificates could cause an outage this month, and who owns them?"
- Action: renew or assign an owner.
- Data: expiry timestamp, owner, environment; one row per certificate; ~14,000 rows; ordinal windows × count. Compared to the 30-day renewal policy.

**Recommendation.**
- A single number with its target: a `MetricGroup` item "Expiring < 30 days · 1,090 · Target: under 500" (major).
- Beside it, a bar chart (`AgBarChart`, vertical) over Expired · 0–7 · 8–30 · 31–90 days, in order, with Expired in `error-100` and labelled.
- Both drill into `AgTable` filtered to that window, with Owner and Renewal columns and bulk Renew / Assign owner.
- Empty state: "Nothing expires in the next 90 days."

**Evaluating the current `AgBarChart` Primary story against this.**

| Criterion | Score | Reason |
|---|---|---|
| Question | 1 | Axis titles only |
| Action | 0 | No drill-in shown |
| Form | 2 | |
| Scale | 2 | |
| Context | 0 | No policy line or target |
| Order | 2 | |
| Colour | 0 | Violet "Expired" |
| Labels | 1 | No value labels |
| Data realities | 1 | No scope |
| States | 2 | |
| A11y | 1 | |
| Library | 2 | |
| **Total** | **14** | |

Verdict: **redesign**, because Action scores 0. The redesign is small: add a drill-in on each bar, a policy reference, and error red with a label for Expired.

### B — Post-quantum readiness for a security lead

**The problem.**
- Question: "How much of our estate still depends on algorithms we must migrate, and are we moving fast enough?"
- Data: key algorithm and size per certificate (categorical, part-to-whole) plus monthly counts (temporal).

**Recommendation.**
- Today's mix: `AgDonutChart` with four slices — RSA 2048, ECDSA P-256, RSA 3072+, Other incl. ML-DSA pilot — and "14,000 certificates" in the centre.
- Progress: `AgAreaChart` stacked over 12 months, or `AgLineChart` of "% on approved algorithms" against a target line.
- Do **not** use `PieChart` with every algorithm as its own slice.
- Drill into `AgTable` filtered by algorithm.

### C — Device certificates that outlive support

**The problem.**
- Question: "Which device models carry certificates that will outlive firmware support?"
- Data: device model (categorical), firmware age and oldest certificate age (quantitative), fleet size (quantitative).

**Recommendation.**
- The ideal form is an AG Charts `bubble`: x = firmware age, y = certificate age, size = fleet. It has **no wrapper**, so request one.
- Interim: `MetricTable` by model, sorted by oldest certificate, with a severity row marker **and** a text label ("Outlives support by 3 years"), each count drilling into the device inventory.

---

## Appendix — colour quick reference

| Use | Token | Contrast on white |
|---|---|---|
| Error / expired / failed | `error-100` `#DC2626` | 4.83:1 |
| Warning / expiring / manual | `warning-100` `#F5B517` | 1.83:1 — always pair with text |
| Success / automated / valid | `success-100` `#27A872` | 3.03:1 |
| Default single-series bars | `blue-300` / `ChartColor.CoreBlue` `#0174C3` | 4.90:1 |
| Dark categorical / emphasis | `ChartColor.MidnightNavy` `#0A2540` | 15.54:1 |
| Second categorical | `ChartColor.SynthPurple` `#9333EA` | 5.38:1 |
| "Other" / unknown | `neutral-500` `#A0AAB0` | 2.37:1 — pair with a label |
| Secondary text | `neutral-700` `#636A6E` | 5.50:1 |

Status colours mean status. Never use `error-100` for a vendor, or a brand blue for "Expired".
