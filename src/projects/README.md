# Product project workspace

The pristine Foundation contains no actual product projects, prototypes, mock data, or product assets.

All product/prototype implementation belongs in its own workspace:

```
src/projects/<project-slug>/
```

This includes prototype React, TypeScript, and JavaScript; project-specific components and CSS; mock data and assets; prototype-specific utilities; and documentation tied directly to that implementation.

Normal product/project work should stay within that project folder. It must not modify shared Design Hub implementation merely for convenience.

Foundation-owned areas are `src/app`, `src/components`, `src/domain`, `src/features`, `src/lib`, `src/pages`, and `src/styles`. Changes there are intentional Foundation improvements and remain appropriate when the shared Design Hub itself needs to evolve.

Foundation upgrades must preserve `src/projects/**`: they must not overwrite, delete, restructure, or casually modify product workspaces.
