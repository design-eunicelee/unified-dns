# Upgrade strategy

During the initial multi-Hub pilot, upgrades are reviewed source changes rather than a package or CLI. Compare Foundation shared paths with the consumer, apply only approved shared changes, then run the consumer’s build and product-isolation checks.

Never automatically overwrite the paths listed in `foundation.manifest.json`: prototypes, product data/imports, product-specific database extensions, assets, or deployment configuration. Resolve an overlap as an explicit product decision.
