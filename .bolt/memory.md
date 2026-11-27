# Project memory

## Product intent & audience

- Unknown yet. Inferred only that the project has a domain involving "availability" and "contract" concerns, based on test file names (`tests/availability.test.js`, `tests/contract.test.js`).

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred. Build output is minimal (`dist/index.html` ~1.59 kB, JS ~2.90 kB), suggesting a small client surface or minimal UI.

## Decisions, constraints & rationale

- Tech stack: Vite (v8.3.8) for build, Vitest (v5.1.0) for tests, npm as package manager.
- Project root is `/home/project`.
- Build target: `dist/` with hashed asset filenames.
- npm scripts observed: `install`, `test` (`vitest run`), `build` (`vite build`).
- Small footprint: 38 audited packages, 8 transformed modules, 36 tests across 2 files.
- Latest run: all commands green (0 vulnerabilities, 36/36 tests passed, build OK).

## Open questions & assumptions

- Product purpose, audience, and UI direction still undetermined.
- Whether "availability"/"contract" refer to scheduling, API contracts, service uptime, or something else is unconfirmed.
- No `.bolt/prompt` present; no explicit global instructions to align with.