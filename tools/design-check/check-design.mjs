#!/usr/bin/env node
// Strata design checker: scans a prototype and reports everything that isn't the
// design system — components from other kits, custom components, raw HTML controls,
// and colors, spacing, radii, and type sizes that aren't Strata tokens.
//
// Heuristic, not a compiler: it reads source text with regexes, so treat the report as
// a list to review, not a verdict. No dependencies; Node 18+.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXPORTS_FILE = path.join(HERE, 'exports.json');

const USAGE = `Usage:
  node check-design.mjs <prototype-dir> [options]
  node check-design.mjs --refresh-exports <dcone-common-ui-dir> <v0-kit-dir>

Options:
  --design <file>       DESIGN.md to read tokens from (default: <prototype-dir>/DESIGN.md,
                        then next to this script, then the stratamd repo root)
  --out <file>          Write the report to a file instead of stdout
  --write-deviations    Create or append to <prototype-dir>/DESIGN-DEVIATIONS.md
  --strict              Exit with code 1 when anything off-system is found
  --help                Show this message`;

// ---------------------------------------------------------------------------
// Arguments

const argv = process.argv.slice(2);
if (!argv.length || argv.includes('--help')) {
  console.log(USAGE);
  process.exit(argv.length ? 0 : 1);
}

if (argv[0] === '--refresh-exports') {
  refreshExports(argv[1], argv[2]);
  process.exit(0);
}

const opts = { dir: null, design: null, out: null, writeDeviations: false, strict: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--design') opts.design = argv[++i];
  else if (a === '--out') opts.out = argv[++i];
  else if (a === '--write-deviations') opts.writeDeviations = true;
  else if (a === '--strict') opts.strict = true;
  else if (a.startsWith('--')) fail(`Unknown option ${a}\n\n${USAGE}`);
  else opts.dir = a;
}
if (!opts.dir) fail(USAGE);
const ROOT = path.resolve(opts.dir);
if (!fs.existsSync(ROOT) || !fs.statSync(ROOT).isDirectory()) fail(`Not a directory: ${ROOT}`);

function fail(msg) {
  console.error(msg);
  process.exit(2);
}

// ---------------------------------------------------------------------------
// Library exports

function valueExports(file) {
  const src = fs.readFileSync(file, 'utf8');
  const names = new Set();
  for (const m of src.matchAll(/export\s+(type\s+)?\{([^}]*)\}/g)) {
    if (m[1]) continue;
    for (let part of m[2].split(',')) {
      part = part.replace(/\/\*[\s\S]*?\*\//g, '').trim();
      if (!part || part.startsWith('type ')) continue;
      const name = part.split(/\s+as\s+/).pop().trim();
      if (name) names.add(name);
    }
  }
  return [...names].sort();
}

function refreshExports(libDir, kitDir) {
  if (!libDir || !kitDir) fail(USAGE);
  const library = valueExports(path.join(libDir, 'src/index.ts'));
  const kit = valueExports(path.join(kitDir, 'index.kit.ts'));
  const data = { generated: new Date().toISOString().slice(0, 10), library, kit };
  fs.writeFileSync(EXPORTS_FILE, JSON.stringify(data, null, 2) + '\n');
  console.log(`Wrote ${EXPORTS_FILE}: ${library.length} library exports, ${kit.length} kit exports.`);
}

if (!fs.existsSync(EXPORTS_FILE)) {
  fail(`Missing ${EXPORTS_FILE}. Run --refresh-exports first.`);
}
const EXPORTS = JSON.parse(fs.readFileSync(EXPORTS_FILE, 'utf8'));
const LIB = new Set(EXPORTS.library);
const KIT = new Set(EXPORTS.kit);
const LIB_LOWER = new Map(EXPORTS.library.map((n) => [n.toLowerCase(), n]));

// ---------------------------------------------------------------------------
// Tokens from DESIGN.md front matter

function findDesignFile() {
  // The prototype's own copy first, then next to this script, then the stratamd repo root.
  const candidates = [opts.design, path.join(ROOT, 'DESIGN.md'), path.join(HERE, 'DESIGN.md'), path.join(HERE, '../../DESIGN.md')];
  for (const c of candidates) if (c && fs.existsSync(c)) return path.resolve(c);
  fail('No DESIGN.md found. Pass one with --design <file>.');
}

function loadTokens(file) {
  const text = fs.readFileSync(file, 'utf8');
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) fail(`${file} has no YAML front matter.`);
  const tokens = { colors: new Set(), spacing: new Set(), radius: new Set(), fontSizes: new Set() };
  let section = null;
  for (const line of fm[1].split('\n')) {
    const top = line.match(/^([a-z][\w-]*):/);
    if (top) {
      section = top[1];
      continue;
    }
    if (section === 'colors') {
      const hex = line.match(/#[0-9a-fA-F]{3,8}\b/);
      if (hex) tokens.colors.add(normalizeHex(hex[0]));
    } else if (section === 'spacing' || section === 'rounded') {
      const px = line.match(/:\s*"?(\d+(?:\.\d+)?)px/);
      if (px) (section === 'spacing' ? tokens.spacing : tokens.radius).add(Number(px[1]));
    } else if (section === 'typography') {
      const fs_ = line.match(/fontSize:\s*"?(\d+(?:\.\d+)?)px/);
      if (fs_) tokens.fontSizes.add(Number(fs_[1]));
    }
  }
  return tokens;
}

function normalizeHex(hex) {
  let h = hex.slice(1).toUpperCase();
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  return '#' + h.slice(0, 6);
}

const DESIGN_FILE = findDesignFile();
const TOKENS = loadTokens(DESIGN_FILE);

// Spacing: the 4pt grid, plus 1px and 2px hairlines (tag padding, borders).
const spacingOk = (px) => px === 0 || px === 1 || px === 2 || px % 4 === 0;
const radiusOk = (px) => px === 0 || TOKENS.radius.has(px) || px >= 999;
const fontSizeOk = (px) => TOKENS.fontSizes.has(px);

// ---------------------------------------------------------------------------
// Classification tables

const OTHER_KITS = [
  [/^antd(\/|$)|^@ant-design\//, 'Ant Design (use the common-ui wrapper instead)'],
  [/^@mui\/|^@material-ui\//, 'MUI'],
  [/^@chakra-ui\//, 'Chakra UI'],
  [/^@mantine\//, 'Mantine'],
  [/^@radix-ui\/(?!react-icons)/, 'Radix UI'],
  [/^@headlessui\//, 'Headless UI'],
  [/^react-bootstrap(\/|$)/, 'React Bootstrap'],
  [/^@(nextui-org|heroui)\//, 'NextUI / HeroUI'],
  [/^primereact(\/|$)/, 'PrimeReact'],
  [/^@fluentui\//, 'Fluent UI'],
  [/^@blueprintjs\//, 'Blueprint'],
  [/^flowbite-react(\/|$)/, 'Flowbite'],
  [/^(vaul|cmdk|sonner)(\/|$)/, 'shadcn/ui dependency']
];
const ICON_LIBS = /^(lucide-react|@heroicons\/|react-icons|@tabler\/icons|@phosphor-icons\/|@radix-ui\/react-icons)/;
const CHART_LIBS = /^(recharts|chart\.js|react-chartjs-2|@nivo\/|victory|@visx\/|apexcharts|react-apexcharts|highcharts|echarts)/;
const SHADCN_PATH = /(^|\/)components\/ui(\/|$)/;
const ALLOWED_FONTS = /^Roboto(_Mono|_Flex)?$/;

// Raw HTML elements that duplicate a library component.
const RAW_ELEMENTS = {
  button: 'Button',
  select: 'Select',
  textarea: 'TextArea',
  table: 'SimpleTable (read-only) or AgTable (data grid)',
  dialog: 'Modal',
  progress: 'ProgressBar',
  details: 'Accordion'
};
const RAW_INPUT_TYPES = { checkbox: 'Checkbox', radio: 'Radio / RadioGroup', file: 'Upload' };

// Name keywords → the library component a custom component probably duplicates.
const SUGGESTIONS = [
  [/tooltip/i, 'Tooltip'],
  [/table|grid|datagrid/i, 'AgTable or SimpleTable'],
  [/modal|dialog|confirm/i, 'Modal'],
  [/drawer|sheet|flyout/i, 'Drawer'],
  [/toast|snackbar/i, 'ToasterContainer'],
  [/alert|banner|callout|notice/i, 'Alert or IncontextBanner'],
  [/badge|chip|pill|status/i, 'StatusTag, Tag, or Badge'],
  [/tag/i, 'Tag'],
  [/split.?button/i, 'SplitButton'],
  [/dropdown|menu/i, 'DropDown or ButtonDropDown'],
  [/button|btn/i, 'Button'],
  [/tab/i, 'Tabs or Segmented'],
  [/select|picker|combobox|autocomplete/i, 'Select, MultiSelect, or DatePicker'],
  [/stepper|wizard|steps/i, 'Stepper'],
  [/stat|kpi|metric/i, 'Stat or MetricGroup'],
  [/progress|meter|usage/i, 'ProgressBar'],
  [/accordion|collaps|expand/i, 'Accordion'],
  [/breadcrumb/i, 'Breadcrumb'],
  [/skeleton|loader|loading|spinner/i, 'Skeleton or Spinner'],
  [/chart|graph|donut|pie|sparkline/i, 'AgBarChart, AgLineChart, AgAreaChart, or AgDonutChart'],
  [/sidebar|siderail|rail/i, 'SideRail'],
  [/nav|header|topbar/i, 'Navigation, ProductNavigation, or Header'],
  [/switch|toggle/i, 'Switch'],
  [/upload|dropzone/i, 'Upload'],
  [/copy/i, 'CopyToClipboard'],
  [/card|tile|panel/i, 'Card or DashboardCard'],
  [/empty|error|notfound|404/i, 'ErrorPage']
];
const suggestFor = (name) => SUGGESTIONS.find(([re]) => re.test(name))?.[1] ?? null;

// Tailwind scale lookups (px). Covers Tailwind v3 and v4 where they agree on the value.
const TW_TEXT = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128 };
const TW_ROUNDED_OFF = new Set(['md', 'xl', '2xl', '3xl', '4xl']);
const TW_COLORS =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';

// Next.js route files are pages, not components.
const ROUTE_FILES = /^(page|layout|loading|error|not-found|template|default|route|global-error)\.(t|j)sx?$/;

// ---------------------------------------------------------------------------
// File walk

const SKIP_DIRS = new Set([
  'node_modules', '.next', '.git', 'dist', 'build', 'out', 'vendor', 'coverage', '.vercel',
  '.turbo', 'storybook-static', '.cache', 'public'
]);
const CODE_EXT = /\.(tsx|jsx|ts|js|mjs|cjs)$/;
const STYLE_EXT = /\.(css|scss|sass|less)$/;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(full, out);
    } else if ((CODE_EXT.test(entry.name) || STYLE_EXT.test(entry.name)) && !entry.name.endsWith('.d.ts')) {
      out.push(full);
    }
  }
  return out;
}

// Blank out comments while keeping offsets and line numbers intact.
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, pre) => pre + ' '.repeat(m.length - pre.length));
}

function lineIndex(src) {
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
  return (offset) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
}

// ---------------------------------------------------------------------------
// Findings

const findings = {
  notInLibrary: [], // { file, line, name, source }
  kitGaps: new Map(), // name -> [{ file, line }]
  otherKits: new Map(), // label -> [{ file, line, source }]
  shadcnFiles: [], // files under components/ui
  recreated: [], // { name, file, line, libName }
  custom: [], // { name, file, line, suggestion, raw, libUsed }
  compositions: [], // { name, file, line }
  raw: new Map(), // element -> { suggestion, hits: [{ file, line }] }
  colors: new Map(), // value -> [{ file, line }]
  spacing: new Map(),
  radius: new Map(),
  fontSize: new Map(),
  fonts: new Map(),
  gradients: [] // { file, line, text }
};
const libraryUsed = new Set();

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const rel = (f) => path.relative(ROOT, f) || path.basename(f);
function addTo(map, key, hit) {
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(hit);
}

const files = walk(ROOT);
const perFile = new Map(); // file -> offsets of library uses, raw controls, off-system values, and component definitions
let usesKit = false;

for (const file of files) {
  const relPath = rel(file);
  if (SHADCN_PATH.test(relPath.split(path.sep).join('/'))) {
    findings.shadcnFiles.push(relPath);
    continue;
  }
  const original = fs.readFileSync(file, 'utf8');
  const src = stripComments(original);
  const lineOf = lineIndex(src);
  const isCode = CODE_EXT.test(file);
  const isJsx = /\.(tsx|jsx)$/.test(file);
  const state = { libAt: [], rawAt: [], offAt: [], defs: [] };
  perFile.set(file, state);
  const hit = (offset) => ({ file: relPath, line: lineOf(offset) });

  // --- Imports -------------------------------------------------------------
  const imported = new Map(); // local name -> { source, kind }
  if (isCode) {
    const importRe = /import\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g;
    for (const m of src.matchAll(importRe)) {
      const clause = m[1] ?? '';
      const source = m[2] ?? m[3];
      const kind = classifySource(source);
      if (kind === 'kit') usesKit = true;
      const names = parseImportClause(clause);
      for (const { local, imported: importedName } of names) imported.set(local, { source, kind, importedName });

      if (kind === 'library' || kind === 'kit') {
        for (const { imported: n } of names) {
          if (n === 'default' || n === '*') continue;
          if (kind === 'library' && !LIB.has(n) && /^[A-Z]/.test(n) && !isTypeLike(clause, n)) {
            findings.notInLibrary.push({ ...hit(m.index), name: n, source });
          } else if (kind === 'kit' && !KIT.has(n) && /^[A-Z]/.test(n) && !isTypeLike(clause, n)) {
            if (LIB.has(n)) addTo(findings.kitGaps, n, hit(m.index));
            else findings.notInLibrary.push({ ...hit(m.index), name: n, source });
          }
        }
      } else if (kind === 'other-kit' || kind === 'shadcn' || kind === 'icons' || kind === 'charts') {
        const label =
          kind === 'shadcn' ? 'shadcn/ui components'
          : kind === 'icons' ? `Off-system icons (${source.split('/')[0]}) — use FontAwesome via Icon`
          : kind === 'charts' ? `Chart library (${source.split('/')[0]}) — use the Ag*Chart components`
          : OTHER_KITS.find(([re]) => re.test(source))[1];
        addTo(findings.otherKits, label, { ...hit(m.index), source });
      } else if (kind === 'fonts') {
        for (const { imported: n } of names) {
          if (!ALLOWED_FONTS.test(n)) addTo(findings.fonts, `${n} (${source})`, hit(m.index));
        }
      }
    }
  }

  // --- JSX elements --------------------------------------------------------
  if (isJsx) {
    for (const m of src.matchAll(/(^|[^\w)\]])<([A-Za-z][\w.]*)(?=[\s/>])/g)) {
      const tag = m[2];
      const at = m.index + m[1].length;
      if (/^[a-z]/.test(tag)) {
        let suggestion = RAW_ELEMENTS[tag];
        let key = `<${tag}>`;
        if (tag === 'input') {
          const type = src.slice(at, at + 300).match(/^<input\b[^>]*?\btype=["'{]*([a-z]+)/)?.[1];
          suggestion = RAW_INPUT_TYPES[type] ?? (type === 'hidden' ? null : 'Input');
          if (RAW_INPUT_TYPES[type]) key = `<input type="${type}">`;
        }
        if (suggestion) {
          if (!findings.raw.has(key)) findings.raw.set(key, { suggestion, hits: [] });
          findings.raw.get(key).hits.push(hit(at));
          state.rawAt.push({ tag, at });
        }
        continue;
      }
      const base = tag.split('.')[0];
      const imp = imported.get(base);
      if (imp && (imp.kind === 'library' || imp.kind === 'kit')) {
        const name = imp.importedName === 'default' ? base : imp.importedName;
        if (!(imp.kind === 'kit' ? KIT : LIB).has(name)) continue;
        libraryUsed.add(name);
        state.libAt.push({ name, at });
      }
    }
  }

  // --- Values --------------------------------------------------------------
  const offValue = (map, key, offset) => {
    addTo(map, key, hit(offset));
    state.offAt.push(offset);
  };

  for (const m of src.matchAll(/(^|[^\w&])(#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4}))(?![\w-])/g)) {
    if (isCode && !/['"`\[(:\s,]$/.test(src.slice(Math.max(0, m.index - 1), m.index + m[1].length))) continue;
    const v = normalizeHex(m[2]);
    if (!TOKENS.colors.has(v)) offValue(findings.colors, m[2], m.index + m[1].length);
  }
  for (const m of src.matchAll(/\b(rgba?|hsla?|oklch|oklab|lab|lch)\(([^)]*)\)/g)) {
    const args = m[2].replace(/\s+/g, '');
    // Shadows in DESIGN.md tint toward black or the brand navy; white is used for overlays.
    if (/^rgba?\((0,0,0|0,32,54|255,255,255)(,|$|\/)/.test(`${m[1]}(${args}`)) continue;
    if (/var\(/.test(args)) continue;
    offValue(findings.colors, `${m[1]}(${m[2].trim()})`, m.index);
  }

  checkProps(src, /(?<![\w-])((?:margin|padding)(?:-?(?:top|right|bottom|left|inline|block|Top|Right|Bottom|Left|Inline|Block|X|Y|Horizontal|Vertical|-start|-end|Start|End))*|gap|row-gap|column-gap|rowGap|columnGap)\s*:\s*([^;,}\n]+)/g, spacingOk, findings.spacing, offValue);
  checkProps(src, /(?<![\w-])(border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius|border(?:Top|Bottom)?(?:Left|Right)?Radius)\s*:\s*([^;,}\n]+)/g, radiusOk, findings.radius, offValue);
  checkProps(src, /(?<![\w-])(font-size|fontSize)\s*:\s*([^;,}\n]+)/g, fontSizeOk, findings.fontSize, offValue);

  for (const m of src.matchAll(/(?<![\w-])(?:font-family|fontFamily)\s*:\s*([^;}\n]+)/g)) {
    const v = m[1].trim().replace(/[,'"]+$/g, '');
    if (!/roboto|inherit|var\(|initial|unset|monospace\s*$/i.test(v)) offValue(findings.fonts, v, m.index);
  }

  for (const m of src.matchAll(/\b(linear-gradient|radial-gradient|conic-gradient)\(|\b(bg-gradient-to-[a-z]+|bg-(?:linear|radial|conic)-[\w-]+)\b/g)) {
    findings.gradients.push({ ...hit(m.index), text: m[1] ?? m[2] });
    state.offAt.push(m.index);
  }

  if (isCode) checkTailwind(src, offValue);

  // --- Local component definitions ---------------------------------------
  if (isJsx && !ROUTE_FILES.test(path.basename(file))) {
    const defRe = /(?:^|\n)\s*(?:export\s+)?(?:default\s+)?(?:function\s+([A-Z]\w*)\s*[(<]|(?:const|let)\s+([A-Z]\w*)\s*(?::[^=\n]+)?=\s*(?:React\.)?(?:memo|forwardRef)?\s*\(?\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*(?::[^=]+)?=>|\w+\s*=>))/g;
    for (const m of src.matchAll(defRe)) {
      const name = m[1] ?? m[2];
      if (/(Provider|Context|Layout|Page)$/.test(name)) continue;
      const at = m.index + m[0].indexOf(name);
      state.defs.push({ name, at, ...hit(at) });
    }
  }
}

// Classify local components once every file is scanned. Each component owns the code from
// its definition to the next definition in the file, so findings land on the right one.
for (const [, state] of perFile) {
  const defs = [...state.defs].sort((a, b) => a.at - b.at);
  defs.forEach((def, i) => {
    const end = defs[i + 1]?.at ?? Infinity;
    const inside = ({ at }) => at >= def.at && at < end;
    const raw = [...new Set(state.rawAt.filter(inside).map((r) => r.tag))];
    const libUsed = [...new Set(state.libAt.filter(inside).map((l) => l.name))];
    const offValues = state.offAt.filter((at) => at >= def.at && at < end).length;
    const { at, ...where } = def;
    const libName = LIB_LOWER.get(def.name.toLowerCase());
    if (libName) {
      findings.recreated.push({ ...where, libName, kitGap: usesKit && !KIT.has(libName) });
    } else if (raw.length || offValues) {
      findings.custom.push({ ...where, suggestion: suggestFor(def.name), raw, libUsed, offValues });
    } else {
      findings.compositions.push({ ...where, libUsed });
    }
  });
}

// ---------------------------------------------------------------------------
// Helpers used during the scan

function classifySource(source) {
  if (/^@digicert\/dcone-common-ui(\/|$)/.test(source)) return 'library';
  if (/^dcone-common-ui-v0-kit(\/|$)/.test(source)) return 'kit';
  if (SHADCN_PATH.test(source)) return 'shadcn';
  if (OTHER_KITS.some(([re]) => re.test(source))) return 'other-kit';
  if (ICON_LIBS.test(source)) return 'icons';
  if (CHART_LIBS.test(source)) return 'charts';
  if (/^next\/font\/|^geist\/font|^@next\/font/.test(source)) return 'fonts';
  if (/^[./]|^[@~]\//.test(source)) return 'local';
  return 'external';
}

function parseImportClause(clause) {
  const out = [];
  const trimmed = clause.replace(/^type\s+/, '').trim();
  if (!trimmed) return out;
  const brace = trimmed.match(/\{([\s\S]*)\}/);
  const head = trimmed.replace(/\{[\s\S]*\}/, '').replace(/,/g, ' ').trim();
  for (const part of head.split(/\s+/).filter(Boolean)) {
    const star = trimmed.match(/\*\s+as\s+(\w+)/);
    if (part === '*' || part === 'as') continue;
    if (star && part === star[1]) out.push({ local: part, imported: '*' });
    else out.push({ local: part, imported: 'default' });
  }
  if (brace) {
    for (let p of brace[1].split(',')) {
      p = p.trim();
      if (!p) continue;
      const isType = p.startsWith('type ');
      p = p.replace(/^type\s+/, '');
      const [imp, local] = p.split(/\s+as\s+/).map((s) => s.trim());
      out.push({ local: local ?? imp, imported: imp, isType });
    }
  }
  return out;
}

function isTypeLike(clause, name) {
  if (/^\s*type\s/.test(clause)) return true;
  if (new RegExp(`\\btype\\s+${name}\\b`).test(clause)) return true;
  // Prop and data types exported only as types (FooProps, FooItem…) aren't in the value list.
  return /(Props|Type|Types|Strings|Item|Data|Options?|Config|Column|Row|Cell|Event|Function)$/.test(name);
}

function toPx(raw) {
  const m = String(raw).trim().match(/^(-?\d*\.?\d+)(px|rem|em)?$/);
  if (!m) return null;
  const n = Math.abs(Number(m[1]));
  return m[2] === 'rem' || m[2] === 'em' ? n * 16 : n;
}

function checkProps(src, re, ok, map, offValue) {
  for (const m of src.matchAll(re)) {
    const value = m[2].trim().replace(/^['"`]|['"`]$/g, '');
    if (/var\(|calc\(|\$|\{|auto|inherit|%/.test(value)) continue;
    for (const part of value.split(/\s+/)) {
      const px = toPx(part.replace(/!important/, ''));
      if (px !== null && !ok(px)) {
        offValue(map, `${m[1]}: ${part}`, m.index);
        break;
      }
    }
  }
}

function checkTailwind(src, offValue) {
  const colorRe = new RegExp(
    `(?<![\\w-])(?:[a-z0-9-]+:)*(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|fill|stroke|from|via|to|outline|divide|placeholder|accent|caret|decoration|shadow)-(?:${TW_COLORS})-(?:50|[1-9]00|950)(?:\\/\\d+)?(?![\\w-])|(?<![\\w-])text-black(?![\\w-])`,
    'g'
  );
  for (const m of src.matchAll(colorRe)) offValue(findings.colors, `${m[0].replace(/^(?:[a-z0-9-]+:)+/, '')} (Tailwind palette)`, m.index);

  const spaceRe = /(?<![\w-])-?(?:[a-z0-9-]+:)*-?(p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y)-(\d+(?:\.\d+)?|\[\d+(?:\.\d+)?px\])(?![\w.-])/g;
  for (const m of src.matchAll(spaceRe)) {
    const raw = m[2];
    const px = raw.startsWith('[') ? Number(raw.slice(1, -3)) : Number(raw) * 4;
    if (!spacingOk(px)) offValue(findings.spacing, `${m[1]}-${raw} (${px}px)`, m.index);
  }

  const roundRe = /(?<![\w-])(?:[a-z0-9-]+:)*rounded(?:-(?:t|b|l|r|s|e|tl|tr|bl|br|ss|se|es|ee))?-(none|xs|sm|md|lg|xl|2xl|3xl|4xl|full|\[\d+(?:\.\d+)?px\])(?![\w-])/g;
  for (const m of src.matchAll(roundRe)) {
    const v = m[1];
    const bad = v.startsWith('[') ? !radiusOk(Number(v.slice(1, -3))) : TW_ROUNDED_OFF.has(v);
    if (bad) offValue(findings.radius, `rounded-${v}`, m.index);
  }

  const textRe = /(?<![\w-])(?:[a-z0-9-]+:)*text-(xs|sm|base|lg|xl|[2-9]xl|\[\d+(?:\.\d+)?px\])(?![\w-])/g;
  for (const m of src.matchAll(textRe)) {
    const v = m[1];
    const px = v.startsWith('[') ? Number(v.slice(1, -3)) : TW_TEXT[v];
    if (!fontSizeOk(px)) offValue(findings.fontSize, `text-${v} (${px}px)`, m.index);
  }
}

// ---------------------------------------------------------------------------
// Report

const count = (map) => [...map.values()].reduce((n, v) => n + (Array.isArray(v) ? v.length : v.hits.length), 0);
const summary = [
  ['Imports the library doesn\'t export', findings.notInLibrary.length],
  ['Kit gaps', count(findings.kitGaps)],
  ['Other UI kits, icons, charts', count(findings.otherKits) + findings.shadcnFiles.length],
  ['Recreated library components', findings.recreated.length],
  ['Custom components', findings.custom.length],
  ['Raw HTML controls', count(findings.raw)],
  ['Off-system colors', count(findings.colors)],
  ['Off-system spacing', count(findings.spacing)],
  ['Off-system radii', count(findings.radius)],
  ['Off-system font sizes', count(findings.fontSize)],
  ['Off-system fonts', count(findings.fonts)],
  ['Gradients', findings.gradients.length]
];
const total = summary.reduce((n, [, c]) => n + c, 0);

function locations(hits, max = 6) {
  const byFile = new Map();
  for (const h of hits) addTo(byFile, h.file, h.line);
  const parts = [...byFile].map(([f, lines]) => `\`${f}:${[...new Set(lines)].join(', ')}\``);
  return parts.length > max ? parts.slice(0, max).join(', ') + `, and ${parts.length - max} more files` : parts.join(', ');
}

function valueSection(title, map, note) {
  if (!map.size) return '';
  const rows = [...map].sort((a, b) => b[1].length - a[1].length);
  let s = `\n### ${title}\n\n${note ? note + '\n\n' : ''}| Value | Uses | Where |\n| --- | --- | --- |\n`;
  for (const [v, hits] of rows) s += `| \`${v.replace(/\|/g, '\\|')}\` | ${hits.length} | ${locations(hits, 3)} |\n`;
  return s;
}

let report = `# Strata design check\n\n`;
report += `- **Prototype:** \`${ROOT}\`\n`;
report += `- **Files scanned:** ${files.length}\n`;
report += `- **Tokens from:** \`${DESIGN_FILE}\`\n`;
report += `- **Library exports list:** ${EXPORTS.generated}\n`;
report += `- **Library components used:** ${libraryUsed.size ? [...libraryUsed].sort().map((n) => `\`${n}\``).join(', ') : 'none'}\n\n`;
report += total
  ? `**${total} findings.** This is a heuristic scan; review each item before logging it.\n\n`
  : `**No off-system findings.**\n\n`;
report += `| Category | Findings |\n| --- | --- |\n${summary.map(([k, v]) => `| ${k} | ${v} |`).join('\n')}\n`;

if (findings.notInLibrary.length) {
  report += `\n## Imports the library doesn't export\n\nThese names don't exist in the library. The code won't compile, or an AI tool made them up.\n\n`;
  for (const f of findings.notInLibrary) report += `- \`${f.name}\` from \`${f.source}\` — \`${f.file}:${f.line}\`\n`;
}

if (findings.kitGaps.size) {
  report += `\n## Kit gaps\n\nThe real library has these, but the v0 kit doesn't. Log each as a \`Kit gap\`.\n\n`;
  for (const [name, hits] of findings.kitGaps) report += `- \`${name}\` — ${locations(hits)}\n`;
}

if (findings.otherKits.size || findings.shadcnFiles.length) {
  report += `\n## Other UI kits, icons, and charts\n\n`;
  for (const [label, hits] of findings.otherKits) report += `- **${label}** — ${plural(hits.length, 'import')}: ${locations(hits)}\n`;
  if (findings.shadcnFiles.length) {
    report += `- **shadcn/ui source files** (not scanned further): ${findings.shadcnFiles.map((f) => `\`${f}\``).join(', ')}\n`;
  }
}

if (findings.recreated.length) {
  report += `\n## Recreated library components\n\nThese local components have the same name as a library component. Use the library's instead.\n\n`;
  for (const r of findings.recreated) {
    report += `- \`${r.name}\` — \`${r.file}:${r.line}\` → use \`${r.libName}\`${r.kitGap ? ' (not in the v0 kit: log as a Kit gap)' : ''}\n`;
  }
}

if (findings.custom.length) {
  report += `\n## Custom components\n\nLocal components whose file renders raw controls or off-system values.\n\n`;
  report += `| Component | Where | Closest library option | Inside the component |\n| --- | --- | --- | --- |\n`;
  for (const c of findings.custom) {
    const bits = [];
    if (c.raw.length) bits.push(`raw ${c.raw.map((r) => `\`<${r}>\``).join(' ')}`);
    if (c.offValues) bits.push(plural(c.offValues, 'off-system value'));
    if (c.libUsed.length) bits.push(`uses ${c.libUsed.map((n) => `\`${n}\``).join(' ')}`);
    report += `| \`${c.name}\` | \`${c.file}:${c.line}\` | ${c.suggestion ? `\`${c.suggestion}\`` : '—'} | ${bits.join('; ')} |\n`;
  }
}

if (findings.raw.size) {
  report += `\n## Raw HTML controls\n\nNative elements that duplicate a library component.\n\n`;
  for (const [el, { suggestion, hits }] of findings.raw) {
    report += `- \`${el}\` × ${hits.length} → use \`${suggestion}\` — ${locations(hits)}\n`;
  }
}

if (count(findings.colors) + count(findings.spacing) + count(findings.radius) + count(findings.fontSize) + count(findings.fonts)) {
  report += `\n## Off-system values\n`;
  report += valueSection('Colors', findings.colors, 'Hex values not in the DESIGN.md palette, other color functions, and Tailwind palette classes. Tailwind class names can match Strata names (`blue-300`) but not their values.');
  report += valueSection('Spacing', findings.spacing, 'Off the 4pt grid.');
  report += valueSection('Radii', findings.radius, `Strata radii: ${[...TOKENS.radius].sort((a, b) => a - b).filter((n) => n < 999).join(', ')}px and full.`);
  report += valueSection('Font sizes', findings.fontSize, `Strata sizes: ${[...TOKENS.fontSizes].sort((a, b) => a - b).join(', ')}px.`);
  report += valueSection('Fonts', findings.fonts, 'Strata uses Roboto and Roboto Mono.');
}

if (findings.gradients.length) {
  report += `\n## Gradients\n\nDESIGN.md allows a gradient only on \`AiButton\` and the AI sparkle icon.\n\n`;
  report += `- ${plural(findings.gradients.length, 'use')}: ${locations(findings.gradients)}\n`;
}

if (findings.compositions.length) {
  report += `\n## Compositions (no deviation found)\n\nLocal components built only from library components and layout. Listed for completeness.\n\n`;
  report += findings.compositions.map((c) => `- \`${c.name}\` — \`${c.file}:${c.line}\``).join('\n') + '\n';
}

if (opts.out) {
  fs.writeFileSync(opts.out, report);
  console.log(`Report written to ${opts.out} (${total} findings).`);
} else {
  process.stdout.write(report);
}

// ---------------------------------------------------------------------------
// DESIGN-DEVIATIONS.md

if (opts.writeDeviations) {
  const entries = [];
  const entry = (name, type, where, what, closest) =>
    entries.push({
      name,
      body:
        `## ${name}\n\n` +
        `- **Type:** ${type}\n` +
        `- **Where:** ${where}\n` +
        `- **What:** ${what}\n` +
        `- **Why:** TODO — which need the library couldn't meet, and which components you tried first.\n` +
        `- **Closest library option:** ${closest}\n` +
        `- **Proposal:** TODO — Add to common-ui | Extend <Component> with a prop | One-off, keep local\n` +
        `- **Status:** Open\n`
    });

  for (const [name, hits] of findings.kitGaps) {
    entry(`${name} (kit gap)`, 'Kit gap', locations(hits), `Placeholder for \`${name}\`, which the v0 kit leaves out.`, `\`${name}\` from \`@digicert/dcone-common-ui\``);
  }
  for (const r of findings.recreated) {
    entry(r.name, r.kitGap ? 'Kit gap' : 'Custom component', `\`${r.file}:${r.line}\``, `Local component with the same name as the library's \`${r.libName}\`.`, `\`${r.libName}\``);
  }
  for (const c of findings.custom) {
    entry(c.name, 'Custom component', `\`${c.file}:${c.line}\``, 'TODO — what it does, in one or two sentences.', c.suggestion ? `\`${c.suggestion}\`` : 'TODO');
  }
  for (const [el, { suggestion, hits }] of findings.raw) {
    entry(`Raw \`${el}\` elements`, 'Custom component', locations(hits), `${plural(hits.length, 'native element')} instead of the library component.`, `\`${suggestion}\``);
  }
  for (const [label, hits] of findings.otherKits) {
    entry(label.split(' — ')[0], 'Rule exception', locations(hits), `Imports from ${[...new Set(hits.map((h) => `\`${h.source}\``))].join(', ')}.`, label.split(' — ')[1] ?? 'The equivalent common-ui components');
  }
  if (findings.shadcnFiles.length && !findings.otherKits.has('shadcn/ui components')) {
    entry('shadcn/ui components', 'Rule exception', findings.shadcnFiles.map((f) => `\`${f}\``).join(', '), 'shadcn/ui source files in the project.', 'The equivalent common-ui components');
  }
  const valueEntry = (title, map) => {
    if (!map.size) return;
    const values = [...map.keys()].slice(0, 12).map((v) => `\`${v}\``).join(', ') + (map.size > 12 ? `, and ${map.size - 12} more` : '');
    entry(title, 'Off-system value', locations([...map.values()].flat()), values, 'TODO — the Strata token to use instead');
  };
  valueEntry('Off-system colors', findings.colors);
  valueEntry('Off-system spacing', findings.spacing);
  valueEntry('Off-system radii', findings.radius);
  valueEntry('Off-system font sizes', findings.fontSize);
  valueEntry('Off-system fonts', findings.fonts);
  if (findings.gradients.length) {
    entry('Gradients', 'Rule exception', locations(findings.gradients), 'Gradients outside `AiButton`.', '`AiButton`, or a solid token color');
  }

  const target = path.join(ROOT, 'DESIGN-DEVIATIONS.md');
  const existing = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  const have = new Set([...(existing ?? '').matchAll(/^## (.+)$/gm)].map((m) => m[1].trim()));
  const fresh = entries.filter((e) => !have.has(e.name));

  if (!entries.length) {
    console.error('\nNo deviations to write.');
  } else if (!fresh.length) {
    console.error(`\n${target} already has an entry for every finding.`);
  } else {
    const header = existing
      ? ''
      : `# Design deviations\n\nWhere this project departs from the Strata design system. See "Recording Deviations" in DESIGN.md.\n\nEntries marked TODO were drafted by check-design.mjs and need a person to fill in the why.\n\n`;
    const body = (existing ? (existing.endsWith('\n') ? '\n' : '\n\n') : '') + fresh.map((e) => e.body).join('\n');
    fs.writeFileSync(target, (existing ?? header) + body);
    console.error(`\n${existing ? 'Appended' : 'Wrote'} ${fresh.length} entries to ${target}.`);
  }
}

process.exit(opts.strict && total ? 1 : 0);
