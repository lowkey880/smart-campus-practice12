import { describe, it, expect } from 'vitest';
import { checkAvailability, overlaps } from '../src/availability.js';
import { NOW, ROOM, makeBookings } from '../src/fixtures.js';

const at = (t) => new Date(`2026-11-02T${t}`);
const req = (s, e) => ({ start: at(s), end: at(e) });

describe('checkAvailability', () => {
  it('TC-01 free slot is Available', () => {
    expect(checkAvailability(ROOM, req('08:30', '09:30'), makeBookings(), NOW).status).toBe('Available');
  });
  it('TC-02 start equal to end is Unavailable (AC1)', () => {
    expect(checkAvailability(ROOM, req('09:00', '09:00'), makeBookings(), NOW).status).toBe('Unavailable');
  });
  it('TC-03 reversed interval is Unavailable (AC1)', () => {
    expect(checkAvailability(ROOM, req('12:00', '11:30'), makeBookings(), NOW).status).toBe('Unavailable');
  });
  it('TC-04 past start is Unavailable (AC1)', () => {
    expect(checkAvailability(ROOM, req('07:00', '07:30'), makeBookings(), NOW).status).toBe('Unavailable');
  });
  it('TC-05 exactly 120 minutes is Available (AC2)', () => {
    expect(checkAvailability(ROOM, req('14:00', '16:00'), makeBookings(), NOW).status).toBe('Available');
  });
  it('TC-06 121 minutes is Unavailable (AC2)', () => {
    expect(checkAvailability(ROOM, req('14:00', '16:01'), makeBookings(), NOW).status).toBe('Unavailable');
  });
  it('TC-07 blocked room is Unavailable (AC3)', () => {
    expect(checkAvailability({ ...ROOM, blocked: true }, req('15:00', '16:00'), makeBookings(), NOW).status).toBe('Unavailable');
  });
  it('TC-08 touching start of booking 09:00-10:00 is Available (AC4)', () => {
    expect(checkAvailability(ROOM, req('09:00', '10:00'), makeBookings(), NOW).status).toBe('Available');
  });
  it('TC-09 touching end of booking 11:00-12:00 is Available (AC4)', () => {
    expect(checkAvailability(ROOM, req('11:00', '12:00'), makeBookings(), NOW).status).toBe('Available');
  });
  it('TC-10 overlaps(1, 2, 2, 3) is false (AC4)', () => {
    expect(overlaps(1, 2, 2, 3)).toBe(false);
  });
  it('TC-11 overlapping 10:30-11:30 is Unavailable (AC4)', () => {
    expect(checkAvailability(ROOM, req('10:30', '11:30'), makeBookings(), NOW).status).toBe('Unavailable');
  });
  it('TC-12 BUG-B bookings are not mutated (AC5)', () => {
    const bookings = makeBookings();
    const before = bookings.map((b) => [b.start.getTime(), b.end.getTime()]);
    checkAvailability(ROOM, req('15:00', '16:00'), bookings, NOW);
    expect(bookings.map((b) => [b.start.getTime(), b.end.getTime()])).toEqual(before);
  });
});

describe('checkAvailability regressions', () => {
  it('REG-01 start before the fixed current time gives the past-time reason (AC1)', () => {
    const res = checkAvailability(ROOM, req('07:59', '08:30'), makeBookings(), NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Start time is in the past' });
  });
  it('REG-02 reversed interval gives the start-before-end reason (AC1)', () => {
    const res = checkAvailability(ROOM, req('12:00', '11:30'), makeBookings(), NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Start must be before end' });
  });
  it('REG-03 121 minutes gives the maximum-duration reason (AC2)', () => {
    const res = checkAvailability(ROOM, req('14:00', '16:01'), makeBookings(), NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Maximum duration is 120 minutes' });
  });
  it('REG-04 blocked room gives the blocked reason (AC3)', () => {
    const res = checkAvailability({ ...ROOM, blocked: true }, req('15:00', '16:00'), makeBookings(), NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Room is blocked' });
  });
  it('REG-05 partial overlap with an existing booking gives the overlap reason (AC4)', () => {
    const res = checkAvailability(ROOM, req('13:30', '14:30'), makeBookings(), NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Overlaps an existing booking' });
  });
  it('REG-06 slot touching two bookings at both endpoints is Available (AC4)', () => {
    const res = checkAvailability(ROOM, req('11:00', '13:00'), makeBookings(), NOW);
    expect(res).toEqual({ status: 'Available', reason: 'Room is free' });
  });
  it('REG-07 shared fixtures are unchanged after checks (AC5)', () => {
    const bookings = makeBookings();
    const nowBefore = NOW.getTime();
    checkAvailability(ROOM, req('13:30', '14:30'), bookings, NOW);
    checkAvailability(ROOM, req('11:00', '13:00'), bookings, NOW);
    checkAvailability(ROOM, req('07:00', '07:30'), bookings, NOW);
    expect(NOW.getTime()).toBe(nowBefore);
    expect(ROOM).toEqual({ id: 'A-101', blocked: false });
    expect(bookings).toEqual(makeBookings());
  });
  it('REG-08 makeBookings returns a fresh copy on every call (AC5)', () => {
    const first = makeBookings();
    first[0].start.setHours(0);
    const second = makeBookings();
    expect(second[0].start.getHours()).toBe(13);
  });
});

describe('checkAvailability input validation (Practice #10, R-01)', () => {
  const bad = new Date('not a time');
  it('REG-09 existing booking with an invalid date fails closed, not Available (AC4)', () => {
    const bookings = [{ start: bad, end: at('11:00') }];
    const res = checkAvailability(ROOM, req('10:00', '11:00'), bookings, NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Booking data is invalid' });
  });
  it('REG-10 request with an invalid time gives a clear reason (AC1, AC6)', () => {
    const res = checkAvailability(ROOM, { start: bad, end: at('09:00') }, makeBookings(), NOW);
    expect(res).toEqual({ status: 'Unavailable', reason: 'Please enter a valid start and end time' });
  });
  it('REG-11 invalid booking data is not mutated by the check (AC5)', () => {
    const bookings = [{ start: bad, end: at('11:00') }];
    checkAvailability(ROOM, req('10:00', '11:00'), bookings, NOW);
    expect(bookings).toHaveLength(1);
    expect(bookings[0].end.getTime()).toBe(at('11:00').getTime());
  });
});
