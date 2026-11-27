// Booking rules for the Smart Campus room availability checker.
export const MAX_DURATION_MIN = 120;

// Two intervals [aStart, aEnd) and [bStart, bEnd) conflict if they share time.
export function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd; // FIX-A: strict comparison, touching endpoints allowed
}

/**
 * Decide whether a request can be booked.
 * room: { id, blocked }, request: { start: Date, end: Date },
 * bookings: [{ start: Date, end: Date }], now: Date.
 * Returns { status: 'Available' | 'Unavailable', reason }.
 */
export function checkAvailability(room, request, bookings, now) {
  const start = request.start.getTime();
  const end = request.end.getTime();

  if (Number.isNaN(start) || Number.isNaN(end))
    return { status: 'Unavailable', reason: 'Please enter a valid start and end time' };    // R-01
  if (!(start < end))
    return { status: 'Unavailable', reason: 'Start must be before end' };                   // AC1
  if (start < now.getTime())
    return { status: 'Unavailable', reason: 'Start time is in the past' };                  // AC1
  if ((end - start) / 60000 > MAX_DURATION_MIN)
    return { status: 'Unavailable', reason: `Maximum duration is ${MAX_DURATION_MIN} minutes` }; // AC2
  if (room.blocked) return { status: 'Unavailable', reason: 'Room is blocked' };              // AC3

  const sorted = [...bookings].sort((a, b) => a.start - b.start); // FIX-B: sort a copy, never mutate input
  for (const b of sorted) {
    if (Number.isNaN(b.start.getTime()) || Number.isNaN(b.end.getTime()))
      return { status: 'Unavailable', reason: 'Booking data is invalid' };                  // R-01: fail closed
    if (overlaps(start, end, b.start.getTime(), b.end.getTime()))
      return { status: 'Unavailable', reason: 'Overlaps an existing booking' };             // AC4
  }
  return { status: 'Available', reason: 'Room is free' };
}
