// Fixed clock and fictional data shared by the UI and the tests.
export const NOW = new Date('2026-11-02T08:00');
export const ROOM = { id: 'A-101', blocked: false };

export function makeBookings() {
  return [
    { start: new Date('2026-11-02T13:00'), end: new Date('2026-11-02T14:00') },
    { start: new Date('2026-11-02T10:00'), end: new Date('2026-11-02T11:00') },
  ];
}
