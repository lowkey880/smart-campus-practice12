# Smart Campus Room Availability Checker (code-based track)

Practice #12, Kanshin Arseniy. One fictional room (A-101), fixed clock 2026-11-02 08:00,
fictional bookings 10:00-11:00 and 13:00-14:00. No login, no database, no personal data.

## Contract
Input: start time, duration in minutes, room blocked flag. Output: `available` (boolean),
`reasonCode`, visible `message`.

| AC | Rule |
| --- | --- |
| AC1 | Start time must be in the future |
| AC2 | Duration > 0 and <= 120 minutes |
| AC3 | Overlapping bookings are unavailable (touching endpoints allowed) |
| AC4 | Blocked room is unavailable |
| AC5 | Decision never changes existing bookings |
| AC6 | Invalid input gets an understandable message |

## Structure
- `src/contract.js` - validation (`validateRequest`) and decision (`decide`)
- `src/availability.js` - shared overlap rule from earlier practices
- `src/fixtures.js` - fixed clock, room, fictional bookings
- `src/main.js` - UI only
- `tests/contract.test.js` - shared tests T1-T8; `tests/availability.test.js` - earlier regression tests

## Run
```
npm install
npm test        # 36 tests
npm run build
npm run dev     # local preview
```
