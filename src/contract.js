// Practice #12 shared contract: start time + duration -> decision.
// Layers: validateRequest() (input rules) -> decide() (availability rules) -> UI in main.js.
// Reuses overlaps() from availability.js so the booking rule is the same as in earlier practices.
import { overlaps, MAX_DURATION_MIN } from './availability.js';

export const MESSAGES = {
  OK: 'The room is free for this time',
  INVALID_START: 'Please enter a valid start time',
  INVALID_DURATION: 'Please enter the duration as a whole number of minutes',
  PAST_START: 'Start time must be in the future',
  DURATION_TOO_SHORT: 'Duration must be greater than 0 minutes',
  DURATION_TOO_LONG: `Duration must be at most ${MAX_DURATION_MIN} minutes`,
  ROOM_BLOCKED: 'The room is blocked',
  OVERLAP: 'Overlaps an existing booking',
  INVALID_BOOKING_DATA: 'Booking data is invalid',
};

const result = (available, reasonCode, kind) => ({
  available,
  reasonCode,
  kind, // 'decision' | 'validation'
  message: MESSAGES[reasonCode],
});

// AC1, AC2, AC6: validation only, no booking data involved.
export function validateRequest({ start, durationMin }, now) {
  if (!(start instanceof Date) || Number.isNaN(start.getTime())) return result(false, 'INVALID_START', 'validation');
  if (typeof durationMin !== 'number' || !Number.isInteger(durationMin)) return result(false, 'INVALID_DURATION', 'validation');
  if (start.getTime() <= now.getTime()) return result(false, 'PAST_START', 'validation');           // AC1: future only
  if (durationMin <= 0) return result(false, 'DURATION_TOO_SHORT', 'validation');                   // AC2
  if (durationMin > MAX_DURATION_MIN) return result(false, 'DURATION_TOO_LONG', 'validation');      // AC2
  return null;
}

// AC3, AC4, AC5: decision on a valid request. Never mutates room or bookings.
export function decide(request, room, bookings, now) {
  const invalid = validateRequest(request, now);
  if (invalid) return invalid;
  if (room.blocked) return result(false, 'ROOM_BLOCKED', 'decision');                               // AC4
  const start = request.start.getTime();
  const end = start + request.durationMin * 60000;
  for (const b of bookings) {
    const bs = b.start.getTime();
    const be = b.end.getTime();
    if (Number.isNaN(bs) || Number.isNaN(be)) return result(false, 'INVALID_BOOKING_DATA', 'decision');
    if (overlaps(start, end, bs, be)) return result(false, 'OVERLAP', 'decision');                  // AC3
  }
  return result(true, 'OK', 'decision');
}
