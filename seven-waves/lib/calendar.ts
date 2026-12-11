import type { Ritual } from "./store";
import { boardUrl } from "./store";

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Fold lines to 75 octets as RFC 5545 requires. */
function fold(line: string) {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > 74) {
      out.push(cur);
      cur = " " + ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n");
}

/**
 * A monthly "wave check" on the 1st of each month for the ritual's year, at 9:00 in the
 * calendar's own time zone. No account or email needed: the person adds it once.
 */
export function waveCheckCalendar(r: Ritual) {
  const year = r.year;
  const now = new Date();
  // Start on the next 1st of a month that falls inside the ritual year (or January of it).
  let first = new Date(Date.UTC(year, 0, 1));
  if (now.getUTCFullYear() === year) first = new Date(Date.UTC(year, now.getUTCMonth() + 1, 1));
  const months = Math.max(1, 12 - first.getUTCMonth());
  const dt = `${first.getUTCFullYear()}${pad(first.getUTCMonth() + 1)}01T090000`;
  const board = boardUrl(r);
  const prompt = "Do my Seven Waves wave check";
  const claude = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  const description = [
    "Your monthly Seven Waves check-in.",
    `Open your AI and say: "${prompt}". If it asks, give your recovery phrase.`,
    `Start in Claude: ${claude}`,
    `Your board: ${board}`,
  ].join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Seven Waves//Wave check//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:Seven Waves ${year}`,
    "BEGIN:VEVENT",
    `UID:wave-check-${r.shareId ?? r.id}@sevenwaves.app`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${dt}`,
    "DURATION:PT15M",
    `RRULE:FREQ=MONTHLY;BYMONTHDAY=1;COUNT=${months}`,
    `SUMMARY:${esc(`Seven Waves wave check · ${year}`)}`,
    `DESCRIPTION:${esc(description)}`,
    `URL:${board}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    `DESCRIPTION:${esc("Time for your Seven Waves wave check")}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export const calendarUrl = (r: Ritual) => `${boardUrl(r)}/calendar.ics`;
