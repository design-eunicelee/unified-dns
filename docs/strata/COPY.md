# Strata Copy Standards

Targeted guidance for writing UI text in DigiCert console products. Companion to
[`DESIGN.md`](DESIGN.md) (visual tokens) and [`ACCESSIBILITY.md`](ACCESSIBILITY.md).

**Who's reading your copy:** a PKI or security administrator, mid-task, often under pressure — a
certificate expires tonight, a discovery scan surfaced 4,000 unmanaged certs, an audit is Friday.
They are not exploring. They are trying to finish something.

**The stance that follows from that:** copy gets out of the way. It says what happened, what it
means, and what to do next — then stops.

---

## The one-minute version

If you only check five things:

1. **Read it out loud.** If it doesn't sound like a person talking, rewrite it.
2. **Cut every word that isn't doing work.** Adverbs and hedges first.
3. **Say who did what.** Active voice, concrete subject.
4. **Give a next step.** Especially in errors and empty states.
5. **Use the same word for the same thing** every time, everywhere.

---

## Buttons and actions

**Pattern: `<verb> <object>`, sentence case, no articles.**

| ✅ | ❌ | Why |
|---|---|---|
| `Revoke certificate` | `Revoke` | Bare verb is ambiguous in a row of actions |
| `Add domain` | `Add a domain` | Drop articles in controls |
| `Download CSV` | `Download the CSV file` | Trim to the object |
| `Settings` | `Go to settings` | Noun alone is fine when unambiguous |
| `Configure integration…` | `Configure integration` | Ellipsis signals a multi-step flow |

**Tense follows state.** A button reflecting a completed action moves to past tense —
`Send` → `Sent`, `Copy` → `Copied`. Don't leave it imperative once the action is done.

**Destructive actions name the consequence.** `Revoke certificate`, not `Confirm`. In the
confirmation modal, the primary button restates the destructive verb — never `OK`/`Yes`.

**Row actions follow the same rules** as standalone buttons. Icon-only row actions need a tooltip
carrying the same verb-led label.

**Write button labels in sentence case yourself.** `<Button>` renders its label as passed — it applies no text transform — so `Add Domain` ships as `Add Domain`.

---

## Form labels, help, and placeholders

- **Label every field visibly.** A placeholder is not a label — it disappears on focus and fails
  contrast (see [`ACCESSIBILITY.md`](ACCESSIBILITY.md)).
- **Labels are sentence case, no colon:** `Common name`, not `Common Name:`.
- **Help text explains *why* or *what format*,** not what the field obviously is.
  ✅ `Use the fully qualified domain name, e.g. mail.example.com`
  ❌ `Enter the domain name`
- **Placeholders show format, not instruction:** ✅ `mail.example.com` ❌ `Enter domain`
- **Mark optional, not required,** when most fields are required. Fewer marks, less noise.

---

## Error messages

**Three parts, in this order.** Not every error needs all three, but the order holds.

1. **What happened** — plain language, never a bare code
2. **Why** — if known
3. **How to fix it** — a concrete next step

✅
> **Certificate request failed**
> The CA rejected the CSR because the common name doesn't match an approved domain.
> Update the common name to a domain in your approved list, then resubmit.

❌
> **Error 4021**
> An error occurred while processing your request. Contact your administrator for details.

**Specific rules:**

- **Never lead with a status code.** Put it at the end, small, for support: *(Ref: 4021)*
- **"Contact your administrator" is a dead end.** Only use it when the fix genuinely requires
  elevated permissions — and then say what to ask for.
- **Inline validation is concise and article-free:** `Enter valid email address`. Longer messages
  keep articles and read as sentences.
- **Don't blame the user.** ✅ `That password doesn't match` ❌ `You entered an invalid password`
- **If nothing can be done right now, say what the product is doing.**
  ✅ `We're retrying automatically. This usually resolves within a few minutes.`

---

## Empty states

Every table, list, and panel needs one. There are **two distinct kinds** and they must not share
copy:

| Kind | Meaning | Copy pattern |
|---|---|---|
| **Nothing created yet** | No data exists | Say what this is for + a primary action |
| **Filtered to nothing** | Data exists, filters too narrow | Say so + offer to clear filters |

✅ Nothing yet:
> **No certificates yet**
> Certificates you issue or import will appear here.
> `[Request certificate]`

✅ Filtered empty:
> **No certificates match these filters**
> Try widening the date range or clearing the status filter.
> `[Clear filters]`

Never show `No data` alone.

---

## Tables

- **Column headers are short nouns, sentence case:** `Common name`, `Expires`, `Status`.
- **Truncated text always has a tooltip** with the full value. No exceptions.
- **Middle-truncate identifiers** so the unique suffix stays readable: `arn:aws…7890`.
- **Bulk action bars state the count:** `3 certificates selected`, and pluralize correctly —
  `1 certificate selected`.
- **Cell values use consistent units** across the product: `12 days`, not `12d` in one column and
  `12 days` in another.

---

## Tooltips and icon labels

- **Icon-only controls need a label** that matches what a text button would say: `Copy certificate ID`.
- **Tooltips complete a thought, they don't repeat the label.** If the tooltip on `Export` says
  "Export", delete it.
- **Don't hide required information in a tooltip.** Hover isn't available to every user or device.

---

## Capitalization reference

| Element | Case | Example |
|---|---|---|
| Buttons | Sentence case | `Add domain` |
| Page and section headers | Sentence case | `Certificate details` |
| Tabs and menu items | Sentence case | `Pending requests` |
| Table column headers | Sentence case | `Issued on` |
| Form labels | Sentence case | `Organization unit` |
| Brand and product names | As branded | `DigiCert`, not `Digicert` |
| Acronyms | All caps | `AWS`, `PDF`, `CSR`, `CA` |
| Intentionally lowercase brands | As branded | `box` |

---

## Spelling: American English

**Use American English spelling wherever a word has regional variants.** This is a DigiCert
content standard. British spellings turn up often in prototypes, so check for them before handoff.

| Pattern | ✅ American | ❌ British |
|---|---|---|
| -ize, -yze | `organize`, `authorize`, `customize`, `prioritize`, `analyze` | `organise`, `authorise`, `customise`, `prioritise`, `analyse` |
| -ization | `organization`, `authorization`, `synchronization` | `organisation`, `authorisation`, `synchronisation` |
| -or | `color`, `behavior`, `favorite` | `colour`, `behaviour`, `favourite` |
| -er | `center` | `centre` |
| Single l before a suffix | `canceled`, `labeled`, `modeling`, `traveling` | `cancelled`, `labelled`, `modelling`, `travelling` |
| Double l in the base | `enroll`, `fulfill`, `enrollment` | `enrol`, `fulfil`, `enrolment` |
| -ense | `license` (noun and verb), `defense` | `licence`, `defence` |
| -og | `catalog`, `dialog` | `catalogue`, `dialogue` |
| Other | `gray`, `judgment`, `program`, `aging` | `grey`, `judgement`, `programme`, `ageing` |

- **`License` is the one to watch.** It's a core product word, and the British noun form `licence`
  is easy to miss in review.
- **Leave names as their owners spell them.** Third-party product names, standards and quoted
  titles keep their own spelling. Code identifiers and API fields are outside this rule.
- **Set your spell checker to English (United States)** in Figma, your editor and any AI tool you
  draft with, so British variants get flagged as you write.

---

## Words and phrases to avoid

| Avoid | Use instead |
|---|---|
| utilize, leverage | use |
| streamline, seamless | say what specifically changes |
| insight, insights | the actual finding |
| click here | descriptive link text |
| Oops, Yay, Uh-oh | just state the outcome |
| please | usually cut it entirely |
| simply, just, easily | cut — it's dismissive when it isn't easy |
| in order to | to |
| at this time | now, or cut |

**Also avoid:** slang and idioms (they translate badly), rhetorical questions, and restating the
same point in different words to fill space.

---

## Numbers, dates, and units

- **Dates are unambiguous for a global audience:** `15 Mar 2026` or `2026-03-15`. Never bare
  `03/15/26`.
- **Relative time for recency, absolute for records:** `Expires in 12 days` in a dashboard;
  `Expires 15 Mar 2026` in a detail view. Show both when the decision depends on it.
- **Thousands separators on counts over 999:** `4,182 certificates`.
- **Pluralize honestly.** `1 certificate` / `2 certificates`. Never `1 certificate(s)`.

---

## Timestamps

A timestamp is a claim. Say what it measures, and never make data look fresher than it is.

**Format.** Date as above, then a comma and the time: `15 Mar 2026, 9:58 AM`. In English,
use 12-hour time with no leading zero (`9:58 AM`, not `09:58 AM`) and uppercase `AM`/`PM`
after a space. Format through the app's locale, not by hand, so other languages get their
own conventions.

**Year.** On screen, you can drop the year when the date is in the current year
(`15 Mar, 9:58 AM`). Always include it on anything that outlives the screen: exports,
emails, audit logs, notifications.

**Time zone.** Include it whenever the timestamp leaves the screen (`15 Mar 2026, 9:58 AM
EDT`), and in any view where users or events span time zones. Audit and event logs show
UTC with an offset. On screen, the user's local zone can be implied, but put the full
timestamp with zone in the tooltip.

**Label what the time means.** Each label stands for one thing. Don't swap them:

| Label | Means | Example |
|---|---|---|
| `Data as of` | How fresh the data shown is | `Inventory data as of 15 Mar, 9:58 AM` |
| `Updated` | When this record last changed | `Updated 2 hours ago` |
| `Generated` | When a file or report was produced | `Generated 15 Mar 2026, 10:01 AM EDT` |
| `Last scanned` | When a discovery scan last ran | `Last scanned 14 Mar 2026` |
| `Expires` | A future deadline | `Expires in 12 days` |

Don't use `Last refreshed`, `Last synced`, or `Timestamp:` as labels. `Refreshed` describes
the page, not the data, and a bare `Timestamp:` says nothing.

**Relative or absolute.**

- Use relative time for recency under 24 hours: `Just now` (under a minute),
  `5 minutes ago`, `3 hours ago`. After that, switch to absolute (`14 Mar, 4:12 PM`).
- Every relative time shows the absolute timestamp, with time zone, in a tooltip.
- A relative time must keep updating while the page is open. If it can't, show the
  absolute time instead; a frozen `5 minutes ago` is wrong an hour later.
- Future deadlines follow the rule in [Numbers, dates, and units](#numbers-dates-and-units):
  `Expires in 12 days` on a dashboard, `Expires 15 Mar 2026` in a detail view.

**When several sources feed one view, use the oldest.** If a dashboard combines widgets
loaded at different times, the single `Data as of` time is the oldest of them. That's the
only value that's true for everything on the page. Using the current time, or the newest
widget's time, makes stale data look current.

**Exports carry two timestamps.** The report shows `Data as of` (the oldest source, with
year and zone) and `Generated` (when the file was made, usually in the footer). Capture
both when the user clicks Download, not when the dialog opens. If the export queries the
data again instead of using what's on screen, the dialog can't know the time yet. It says
`Uses the latest inventory data`, and the PDF prints the real time.

**Missing or failed.** If there's no time to show, say so plainly (`Not scanned yet`,
`Couldn't load`) and don't show `—` or `1 Jan 1970`.

---

## Terminology

Pick one term per concept and hold it across the product.

| Use | Not |
|---|---|
| certificate | cert, asset, credential |
| revoke | cancel, kill, disable (for certificates) |
| expires | expiry date, expiration, EOL |
| organization | org, company, tenant (in UI text) |
| discovery scan | scan, sweep, crawl |

If two terms genuinely mean different things, define the distinction somewhere visible — otherwise
they read as sloppiness.

---

## Pre-handoff checklist

- [ ] Every string is final copy, not lorem ipsum or a placeholder
- [ ] Read out loud — sounds like a person, not a system log
- [ ] Buttons are `<verb> <object>`, sentence case, no articles
- [ ] Multi-step buttons end in `…`; completed actions use past tense
- [ ] Every error has an outcome, a cause (if known), and a next step
- [ ] No bare status codes as headlines, no "contact your administrator" dead ends
- [ ] Both empty-state kinds written, and distinguishable
- [ ] Every icon-only control has an accessible label
- [ ] Every truncation has a tooltip with the full value
- [ ] One term per concept, checked across all screens in the flow
- [ ] Dates unambiguous; counts pluralized and separated
- [ ] Every timestamp says what it measures; exports include year and time zone; combined
      views use the oldest source time
- [ ] American English spelling throughout (`organize`, `color`, `canceled`, `license`)
- [ ] No words from the avoid list
