import type { CeremonyEvent, WeddingConfig } from '../types';

function formatIcsDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return '20270213T054800Z';
  }
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function buildGoogleCalendarUrl(ev: CeremonyEvent, wedding: WeddingConfig): string {
  const title = `${ev.title} — ${wedding.groomFirstName} & ${wedding.brideFirstName} Wedding`;
  const dates = `${formatIcsDate(ev.isoDateTime)}/${formatIcsDate(ev.endIsoDateTime)}`;
  const details = `${ev.description}\nDress Code: ${ev.dressCode}\nMap: ${ev.mapUrl}`;
  const location = `${ev.venueName}, ${ev.address}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateIcsContent(events: CeremonyEvent[], wedding: WeddingConfig): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Utsav Reel//Indian Wedding Invitation Cinema//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`${wedding.groomFirstName} & ${wedding.brideFirstName} Wedding`)}`,
  ];

  const stamp = formatIcsDate(new Date().toISOString());

  for (const ev of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(
      `UID:${ev.id}-${wedding.groomFirstName.toLowerCase()}-${wedding.brideFirstName.toLowerCase()}@utsavreel.in`,
    );
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART:${formatIcsDate(ev.isoDateTime)}`);
    lines.push(`DTEND:${formatIcsDate(ev.endIsoDateTime)}`);
    lines.push(
      `SUMMARY:${escapeIcsText(`${ev.title} — ${wedding.groomFirstName} & ${wedding.brideFirstName}`)}`,
    );
    lines.push(`LOCATION:${escapeIcsText(`${ev.venueName}, ${ev.address}`)}`);
    lines.push(
      `DESCRIPTION:${escapeIcsText(`${ev.description}\nDress Code: ${ev.dressCode}\nMap: ${ev.mapUrl}`)}`,
    );
    lines.push('STATUS:CONFIRMED');
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcsFile(
  events: CeremonyEvent[],
  wedding: WeddingConfig,
  filename?: string,
): void {
  const content = generateIcsContent(events, wedding);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    filename ||
    `${wedding.groomFirstName.toLowerCase()}-${wedding.brideFirstName.toLowerCase()}-wedding.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
