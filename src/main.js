// UI layer only: reads the form, calls decide(), shows the message. No booking rules here.
import { decide } from './contract.js';
import { NOW, ROOM, makeBookings } from './fixtures.js';

const BOOKINGS = makeBookings();
const DAY = '2026-11-02';

const pad = (n) => String(n).padStart(2, '0');
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const $ = (id) => document.getElementById(id);

$('info').textContent = `Current time: ${DAY} ${hhmm(NOW)}. Room ${ROOM.id}. Existing bookings (fictional):`;

// textContent, not innerHTML: no HTML is ever built from data (XSS-safe output).
for (const b of BOOKINGS) {
  const li = document.createElement('li');
  li.textContent = `${hhmm(b.start)}–${hhmm(b.end)}`;
  $('bookings').appendChild(li);
}

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const startText = $('start').value;
  const durationText = $('duration').value.trim();
  const request = {
    start: startText ? new Date(`${DAY}T${startText}`) : new Date(NaN),
    durationMin: /^-?\d+$/.test(durationText) ? Number(durationText) : NaN,
  };
  const room = { ...ROOM, blocked: $('blocked').checked };
  const res = decide(request, room, BOOKINGS, NOW);
  const out = $('result');
  out.className = res.available ? 'ok' : 'no';
  out.textContent = `${res.available ? 'Available' : 'Unavailable'} [${res.reasonCode}] - ${res.message}`;
});
