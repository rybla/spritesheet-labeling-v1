# AGENTS

All shared functionality independent of NodeJS is defined in `packages/common/src/`.

All Node.js-specific shared functionality is defined in `packages/spritesheet-labeling/src/`.

All functionality exclusive to executables is defined in `packages/spritesheet-labeling/exe/`.

The web application UI is defined in `packages/ui/`.

When running NodeJS, always use `pnpm exec node`.
