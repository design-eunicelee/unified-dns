# Strata design checker

`check-design.mjs` scans a prototype or app and lists everything that isn't the Strata
design system. It can also draft the project's `DESIGN-DEVIATIONS.md` for you.

It has no dependencies and needs Node 18 or later.

From the Foundation root:

```bash
node tools/design-check/check-design.mjs ~/path/to/prototype
node tools/design-check/check-design.mjs ~/path/to/prototype --write-deviations
```

## What it reports

| Finding | Examples |
| --- | --- |
| Imports the library doesn't export | `import { DataTable } from '@digicert/dcone-common-ui'`: usually an AI tool inventing a component |
| Kit gaps | `AgTable` imported from `dcone-common-ui-v0-kit`, which leaves it out |
| Other UI kits, icons, charts | shadcn/ui, raw `antd`, MUI, lucide-react, Recharts |
| Recreated library components | A local `Modal` or `Table` with the same name as a library component |
| Custom components | Local components that render raw controls or off-system values, with the closest library option |
| Raw HTML controls | `<button>`, `<select>`, `<table>`, `<dialog>`, `<input>` |
| Off-system values | Colors, spacing off the 4pt grid, radii, font sizes, and fonts outside the tokens, in CSS, style objects, and Tailwind classes |
| Gradients | Any gradient. DESIGN.md allows one only on `AiButton` |

Local components built only from library components are listed as compositions. They
aren't deviations.

## Options

| Option | What it does |
| --- | --- |
| `--design <file>` | The DESIGN.md to read tokens from. By default, it uses `DESIGN.md` in the prototype folder, then one next to this script, then the one at the stratamd repo root. |
| `--out <file>` | Writes the report to a file instead of printing it. |
| `--write-deviations` | Creates `DESIGN-DEVIATIONS.md` in the prototype, or adds entries to an existing one. It never rewrites an entry that's already there, and leaves the why as `TODO` for a person to fill in. |
| `--strict` | Exits with code 1 when anything is found, for CI or a pre-review check. |

## Where the rules come from

- **Tokens** (colors, spacing, radii, font sizes) come from DESIGN.md's front matter, so
  the checker and the document can't disagree.
- **Component lists** come from `exports.json`: the library's `src/index.ts` and the
  v0 kit's `index.kit.ts`. Regenerate it when either changes:

  ```bash
  node check-design.mjs --refresh-exports <path-to-dcone-common-ui> <path-to-dcone-v0-kit>
  ```

## Limits

It's a text scan, not a compiler, so review the report before logging anything.

- It can't see what a component looks like. A custom component that happens to match
  Strata perfectly still gets flagged, and a component that restyles the library through
  a CSS file isn't attributed to that component.
- Findings are attributed to the component defined above them in the same file. Values in
  CSS files are reported by file only.
- It reports Tailwind palette classes (`bg-blue-600`) even when a project maps them to
  Strata values in its Tailwind config.
- shadcn semantic classes (`bg-primary`, `text-muted-foreground`) aren't checked.
- It only recognises library imports from `@digicert/dcone-common-ui` or
  `dcone-common-ui-v0-kit`. Code that imports the library by relative path, such as the
  library's own sample app, counts as local.
- Next.js route files (`page`, `layout`, and similar) aren't treated as components.
