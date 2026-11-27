AGENTS.md - Smart Campus room availability checker

Project
One room (A-101), fictional bookings, fixed current time 2026-11-02 08:00. Availability decision only.

Structure
src/availability.js - pure booking rules: checkAvailability(), overlaps()
src/contract.js - Practice #12 contract: validateRequest() and decide() for start time + duration
src/main.js - UI only (form: start time, duration, blocked switch; result message)
tests/availability.test.js - Vitest regression tests (TC-01..TC-12)

Acceptance criteria (must be preserved)
AC1: reject start >= end and past requests.
AC2: reject durations longer than 120 minutes (exactly 120 is allowed).
AC3: reject a blocked room.
AC4: reject overlaps; allow bookings touching only at endpoints.
AC5: do not mutate booking data.
AC6: clear Available/Unavailable feedback with a reason; works on desktop and mobile width.

Constraints
No backend, login, database or saved booking creation. UI changes only as required by the Practice #12 contract (start time + duration).

Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns. No Singleton, Factory or class hierarchies without a concrete need. Do not mutate booking fixtures. Do not weaken or delete existing tests.

Commands
npm install
npm run dev (preview)
npm test (vitest run)

Verification
Run npm test before and after every change and add focused regression tests. Report changed files, rationale and test evidence.
