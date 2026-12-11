# Code review checklist

A generic pre-review pass: run it over your own diff before anyone else reads it. Nothing here is
specific to one repo or framework — where a project has its own conventions, those win.

The point is economics. A review round trip costs days of waiting; every item caught here costs
minutes. Reviewers also read a sloppy diff more harshly, so noise in one file buys you scrutiny in
the others.

---

## 1. Scope

- [ ] The diff contains **only the change the PR claims**. No lockfile churn, no editor
      reformatting, no config or tooling files picked up along the way, no local scratch files.
- [ ] Unrelated fixes you noticed go in their own PR, even good ones.
- [ ] No working notes, test matrices or design docs committed under `src`.
- [ ] Every new option has a caller or an example that uses it. An option nobody exercises is
      something to remove, not "for later".
- [ ] A new component or module states which real consumers need it. "Does this belong here at
      all?" is the most expensive review comment, because it comes before any line-level feedback.
- [ ] Read the full diff yourself, file by file, before opening. Not the summary — the diff.

## 2. Comments

- [ ] Every comment explains **why**, not what. If deleting it loses no information, delete it.
- [ ] No decorative banners, section dividers, or commentary narrating the implementation.
- [ ] No doc block that only restates a name (`/** The user's name */` on `userName`).
- [ ] Rationale a reviewer needs once — why this approach over the obvious one — belongs in the
      commit message or PR description, where it is searchable later. Inline comments are for the
      person editing that line next year.
- [ ] Assume reviewers read any explanatory comment as AI-generated filler. Keep only constraints,
      gotchas and non-obvious platform behavior. If a name is self-explanatory, the comment goes.

## 3. Naming and API consistency

- [ ] A new public name matches what the codebase already calls that concept. Search the exported
      API before inventing a name; two names for one idea is a permanent tax.
- [ ] The name isn't already exported elsewhere with a **different type or meaning**.
- [ ] New options follow the shape of existing ones (same enum/union style, same defaults
      convention, same casing).
- [ ] The public surface is as small as the actual consumer needs. Adding a parameter later is
      additive; removing one is a breaking change.
- [ ] An option that picks from a fixed set is an exported enum or union, not a bare `string`.
- [ ] User-facing text options accept whatever the caller's translation layer returns, not only a
      plain string.
- [ ] No `any` in public types. Where backwards compatibility needs it, use a generic defaulting to
      it.

## 4. Inputs and edge cases

For each new parameter, ask what happens when a caller passes something you didn't picture:

- [ ] Empty, `null`, zero, negative, `NaN`, a string where a number was meant.
- [ ] Guards that test for "absent" actually match what callers write. A truthiness or
      `!== undefined` check treats `0`, `''` and `false` differently than most callers expect, and
      `cond && value` produces `false` all the time.
- [ ] Values interpolated into markup, styles, queries or URLs are constrained or escaped.
- [ ] Unrecognized enum-ish values fall back to a sane default rather than silently breaking.
- [ ] Put the guarding effort where it pays off: values that feed **arithmetic, layout or lookups**
      (a page size of `0`, a column count of `NaN`). Follow the codebase's convention for optional
      text and content slots, even when an automated reviewer flags `0` or `''`. Don't add guards
      reviewers will call hypothetical; answer the bot instead.

## 5. Tests that can actually fail

- [ ] Each new behavior has a test, and each test would **fail if you broke the behavior** — check
      by breaking it once.
- [ ] Watch for assertions that can't fail: mocks or stubs that answer any question, lookups that
      return something for any key, snapshots nobody reads, assertions on values the test itself
      computed.
- [ ] Tests query the way a user finds things (role, label, visible text) rather than internal
      structure, where the framework supports it.
- [ ] Shared state, mocks and fakes are reset between tests.
- [ ] An assertion doesn't match the test environment's default value (`0` for layout sizes in a
      simulated DOM). Give the fake a non-default value so the code has to produce it.
- [ ] Be honest about what the tests don't cover — rendering, styling, timing and real I/O usually
      need a different check.

## 6. Verify, don't assume

- [ ] You ran the thing. Not "the types pass" — you exercised the path and looked at the result.
- [ ] Claims in the PR description are ones you checked. If you inspected a proxy for the real
      behavior (an attribute instead of a screen reader, a unit test instead of a browser), say
      which.
- [ ] Anything you couldn't validate is named in the PR, with the reason.
- [ ] For a shared library, the change ran in a real consuming application, not just its own
      demos. If you can't, ask someone who owns a consumer before you ask for review. Otherwise
      the reviewer ends up doing the test for you.

## 7. Accessibility and semantics (UI changes)

- [ ] Semantic elements first; roles only where the platform needs the hint.
- [ ] Interactive things are reachable and operable by keyboard, with a visible focus state.
- [ ] Images, icon-only controls and inputs have accessible names.
- [ ] Nothing conveys meaning by color alone; contrast holds.
- [ ] If a consumer can pass their own props, your semantics can't be silently clobbered — and if
      you deliberately ignore one, document that.

## 8. Consumers' hooks, context and DOM

- [ ] The library never replaces a callback, event handler or option the consumer can pass. It
      calls theirs as well as its own.
- [ ] A new context or store provider wrapping consumer children is a potential breaking change,
      because it can capture the consumer's own state as well as yours. Name it in the PR.
- [ ] Nothing assumes it's the only instance on the page. Global DOM queries return the first
      match; scope lookups to the component's own element.

## 9. Style and scoping (CSS, themes, globals)

- [ ] Selectors are scoped so a nested instance of the same component doesn't inherit its parent's
      modifiers. Descendant selectors leak; direct-child selectors don't.
- [ ] Values come from the project's tokens/variables, not hardcoded literals. A measure that
      another component already defines (a content width, a gap) reuses that value.
- [ ] Visual variation is exposed through the component's API, not through runtime-overridable
      style hooks (CSS custom properties), unless runtime theming is a stated requirement.
- [ ] Every new user-facing string exists in every supported locale, with real translations, and
      generic strings go in the shared namespace.
- [ ] No global state mutated as a side effect of importing the module.

## 10. Size and cost

- [ ] New dependencies are justified, and you checked what they pull in.
- [ ] You know the size cost of the artifact you added, and it's proportionate.
- [ ] No obvious repeated work in a hot path — a query per row, work in a render loop, an unbounded
      cache.

## 11. The PR itself

- [ ] Title and commit messages follow the project's convention, especially if release tooling reads
      them.
- [ ] The description uses the project's template, and nothing else. A reviewer reading the body
      wants to review the diff, not an essay.
- [ ] Ticket linked; screenshots or output for anything visible.
- [ ] **Re-read the description after any change of direction.** A body documenting an API the diff
      no longer contains is the fastest way to lose a reviewer's trust.
- [ ] Reviewers actually requested — a PR nobody was asked to review doesn't appear in anyone's
      queue.
- [ ] Checks green before you ask.
- [ ] Merge strategy matches what the release tooling expects.
- [ ] Don't force-push a branch someone is reviewing.

---

## Reviewing someone else's code

- Separate **blocking** from **preference**, and say which you mean.
- Ask about intent before asserting a bug: "what happens when x is empty?" beats "this is broken."
- Review the design before the details. Comments on naming are wasted if the approach changes.
- Approve when it's good enough to ship, not when it's what you'd have written.
- If the same note recurs across reviews, it belongs in the project's conventions doc, not in a
  fourth PR comment.

## Using an AI assistant on the change

- You stay accountable for every line: understand it, test it, and be ready to defend it.
- Generated code tends to over-comment, over-abstract, and invent parallel names for existing
  concepts — check those three first.
- An assistant reporting success is not verification. Look at the actual output.
