// Practice #12: the eight shared test cases T1-T8, identical for the code-based and low-code solutions.
import { describe, it, expect } from 'vitest';
import { decide } from '../src/contract.js';
import { NOW, ROOM, makeBookings } from '../src/fixtures.js';

const at = (t) => new Date(`2026-11-02T${t}`);
const req = (t, durationMin) => ({ start: at(t), durationMin });
const BLOCKED = { ...ROOM, blocked: true };

describe('Practice #12 shared tests T1-T8 (bookings 10:00-11:00 and 13:00-14:00, now 08:00)', () => {
  it('T1 valid free interval 08:30 + 60 -> Available', () => {
    expect(decide(req('08:30', 60), ROOM, makeBookings(), NOW)).toMatchObject({ available: true, reasonCode: 'OK' });
  });
  it('T2 overlap 10:30 + 60 -> Unavailable OVERLAP (AC3)', () => {
    expect(decide(req('10:30', 60), ROOM, makeBookings(), NOW)).toMatchObject({ available: false, reasonCode: 'OVERLAP' });
  });
  it('T3 blocked room 15:00 + 60 -> Unavailable ROOM_BLOCKED (AC4)', () => {
    expect(decide(req('15:00', 60), BLOCKED, makeBookings(), NOW)).toMatchObject({ available: false, reasonCode: 'ROOM_BLOCKED' });
  });
  it('T4 duration 0 -> validation error (AC2, AC6)', () => {
    expect(decide(req('15:00', 0), ROOM, makeBookings(), NOW)).toMatchObject({ available: false, reasonCode: 'DURATION_TOO_SHORT', kind: 'validation' });
  });
  it('T5 duration 121 -> validation error (AC2, AC6)', () => {
    expect(decide(req('15:00', 121), ROOM, makeBookings(), NOW)).toMatchObject({ available: false, reasonCode: 'DURATION_TOO_LONG', kind: 'validation' });
  });
  it('T6 past start 07:00 + 30 -> validation error (AC1, AC6)', () => {
    expect(decide(req('07:00', 30), ROOM, makeBookings(), NOW)).toMatchObject({ available: false, reasonCode: 'PAST_START', kind: 'validation' });
  });
  it('T7 adjacent interval 11:00 + 120 (touches both bookings) -> Available (AC3)', () => {
    expect(decide(req('11:00', 120), ROOM, makeBookings(), NOW)).toMatchObject({ available: true, reasonCode: 'OK' });
  });
  it('T8 booking data unchanged after all checks (AC5)', () => {
    const bookings = makeBookings();
    for (const [t, d] of [['08:30', 60], ['10:30', 60], ['15:00', 0], ['15:00', 121], ['07:00', 30], ['11:00', 120]]) {
      decide(req(t, d), ROOM, bookings, NOW);
      decide(req(t, d), BLOCKED, bookings, NOW);
    }
    expect(bookings).toEqual(makeBookings());
    expect(ROOM).toEqual({ id: 'A-101', blocked: false });
  });
});

describe('Practice #12 extra edge cases', () => {
  it('exactly 120 minutes is allowed (AC2 boundary)', () => {
    expect(decide(req('14:00', 120), ROOM, makeBookings(), NOW).available).toBe(true);
  });
  it('start equal to now is not in the future (AC1 boundary)', () => {
    expect(decide(req('08:00', 30), ROOM, makeBookings(), NOW).reasonCode).toBe('PAST_START');
  });
  it('missing start and non-integer duration give understandable errors (AC6)', () => {
    expect(decide({ start: new Date(NaN), durationMin: 30 }, ROOM, makeBookings(), NOW).reasonCode).toBe('INVALID_START');
    expect(decide({ start: at('15:00'), durationMin: NaN }, ROOM, makeBookings(), NOW).reasonCode).toBe('INVALID_DURATION');
    expect(decide({ start: at('15:00'), durationMin: 1.5 }, ROOM, makeBookings(), NOW).reasonCode).toBe('INVALID_DURATION');
  });
  it('validation runs before blocked-room and overlap checks', () => {
    expect(decide(req('07:00', 30), BLOCKED, makeBookings(), NOW).reasonCode).toBe('PAST_START');
  });
  it('every result has a non-empty visible message', () => {
    expect(decide(req('10:30', 60), ROOM, makeBookings(), NOW).message).toBe('Overlaps an existing booking');
  });
});
