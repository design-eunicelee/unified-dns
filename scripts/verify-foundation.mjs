import { readFile, readdir } from "node:fs/promises";

const root = new URL("..", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
async function readTree(path) {
  const directory = new URL(`${path}/`, root);
  const entries = await readdir(directory, { withFileTypes: true });
  const contents = await Promise.all(
    entries.map(async (entry) =>
      entry.isDirectory()
        ? readTree(`${path}/${entry.name}`)
        : readFile(new URL(`${path}/${entry.name}`, root), "utf8"),
    ),
  );
  return contents.join("\n");
}
const requiredDependencies = [
  "@digicert/dcone-common-ui",
  "@supabase/supabase-js",
  "react-router-dom",
  "sass",
];
const [manifest, config, repository, database, projectEdit, projectEditForm, packageJson] = await Promise.all(
  [
    read("foundation.manifest.json"),
    read("design-hub.config.ts"),
    read("src/lib/supabase/repository.ts"),
    read("docs/database.md"),
    read("src/domain/projectEdit.ts"),
    read("src/components/ProjectDrawer/projectEditForm.ts"),
    read("package.json"),
  ],
);
const pkg = JSON.parse(packageJson);
for (const dependency of requiredDependencies) {
  if (
    !(
      dependency in (pkg.dependencies ?? {}) ||
      dependency in (pkg.devDependencies ?? {})
    )
  )
    throw new Error(`Missing required dependency: ${dependency}`);
}
if (
  !/slug:\s*["']foundation-template["']/.test(config) ||
  !config.includes("features: { capacity: false }")
)
  throw new Error("Neutral product configuration is missing.");
if (
  !repository.includes("createProductRepository") ||
  !repository.includes("p_product_slug: productSlug")
)
  throw new Error("Product-scoped repository boundary is incomplete.");
if (!database.includes("migration 019") || !manifest.includes("migration-019"))
  throw new Error("Shared-schema compatibility declaration is missing.");
if (
  !projectEdit.includes("sourceSize?: string | null") ||
  !projectEditForm.includes("sourceSize: quarter.sourceSize") ||
  !projectEditForm.includes("sourceSize: null")
)
  throw new Error("Schema-019 sourceSize contract is incomplete.");
if (
  !manifest.includes("design-hub.config.ts") ||
  !manifest.includes("src/projects/**")
)
  throw new Error("Product ownership manifest is incomplete.");
const projectWorkspaceEntries = await readdir(new URL("src/projects/", root));
if (
  projectWorkspaceEntries.length !== 1 ||
  projectWorkspaceEntries[0] !== "README.md"
)
  throw new Error(
    "Pristine Foundation may contain only src/projects/README.md, not product implementation.",
  );
const rootFiles = await readdir(root);
const prototypeEntries = rootFiles.filter((name) =>
  /(?:inventory|workflow|kubernetes|ip-filtering|regex|dashboard).*\.html$/i.test(
    name,
  ),
);
if (prototypeEntries.length)
  throw new Error(
    `Prototype HTML leaked into Foundation: ${prototypeEntries.join(", ")}`,
  );
const leakage = await Promise.all([
  ["src", readTree("src")],
  ["docs", readTree("docs")],
  ["README.md", read("README.md")],
  ["AGENTS.md", read("AGENTS.md")],
  ["CLAUDE.md", read("CLAUDE.md")],
]);
const identityPattern =
  /\btlm\b|trust lifecycle manager|tlm-design-hub|tlm-2026-q3/i;
for (const [path, contents] of await Promise.all(leakage))
  if (identityPattern.test(contents))
    throw new Error(`Product identity leakage found in ${path}.`);
console.log(
  "Foundation boundary, dependency, configuration, and schema checks passed.",
);
