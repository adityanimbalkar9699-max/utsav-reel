import type { BlessingItem, RsvpRecord, WeddingConfig } from '../types';

const CONFIG_KEY = 'utsav-reel:wedding-config:v2';
const LIBRARY_KEY = 'utsav-reel:projects-library:v2';
const RSVPS_KEY = 'utsav-reel:rsvps:v2';
const BLESSINGS_KEY = 'utsav-reel:blessings:v2';

export function loadWeddingConfig(fallback: WeddingConfig): WeddingConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<WeddingConfig>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      ...fallback,
      ...parsed,
      paletteOverrides: parsed.paletteOverrides ?? fallback.paletteOverrides,
      mainVenueCoords: parsed.mainVenueCoords ?? fallback.mainVenueCoords,
      events: Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : fallback.events,
      photos: Array.isArray(parsed.photos) && parsed.photos.length > 0 ? parsed.photos : fallback.photos,
      chapters: Array.isArray(parsed.chapters) && parsed.chapters.length > 0 ? parsed.chapters : fallback.chapters,
      stays: Array.isArray(parsed.stays) ? parsed.stays : fallback.stays,
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : fallback.contacts,
      dressSwatches:
        Array.isArray(parsed.dressSwatches) && parsed.dressSwatches.length > 0
          ? parsed.dressSwatches
          : fallback.dressSwatches,
      faqs: Array.isArray(parsed.faqs) && parsed.faqs.length > 0 ? parsed.faqs : fallback.faqs,
    };
  } catch {
    return fallback;
  }
}

export function saveWeddingConfig(config: WeddingConfig): boolean {
  try {
    window.localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

export function clearWeddingConfig(): void {
  try {
    window.localStorage.removeItem(CONFIG_KEY);
  } catch {
    // ignore
  }
}

export function loadProjectsLibrary(): WeddingConfig[] {
  try {
    const raw = window.localStorage.getItem(LIBRARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WeddingConfig[]) : [];
  } catch {
    return [];
  }
}

export function saveProjectsLibrary(list: WeddingConfig[]): boolean {
  try {
    window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function loadRsvps(): RsvpRecord[] {
  try {
    const raw = window.localStorage.getItem(RSVPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveRsvps(items: RsvpRecord[]): void {
  try {
    window.localStorage.setItem(RSVPS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadBlessings(seed: BlessingItem[]): BlessingItem[] {
  try {
    const raw = window.localStorage.getItem(BLESSINGS_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as BlessingItem[]) : seed;
  } catch {
    return seed;
  }
}

export function saveBlessings(items: BlessingItem[]): void {
  try {
    window.localStorage.setItem(BLESSINGS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export async function postRsvpToWebhook(webhookUrl: string, record: RsvpRecord): Promise<boolean> {
  const trimmed = webhookUrl.trim();
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) {
    return false;
  }
  try {
    const res = await fetch(trimmed, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(record),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function exportJsonDownload(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportRsvpsCsv(rsvps: RsvpRecord[], filename = 'utsav-reel-rsvps.csv'): void {
  const header = [
    'PassCode',
    'GuestName',
    'Attending',
    'Guests',
    'Events',
    'Dietary',
    'Phone',
    'Email',
    'Arrival',
    'Pickup',
    'SongRequest',
    'Blessing',
    'WebhookSynced',
    'SubmittedAt',
  ];
  const esc = (v: string | number | boolean | undefined) =>
    `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = rsvps.map((r) =>
    [
      r.passCode,
      r.guestName,
      r.attending,
      r.guestCount,
      r.eventIds.join(' | '),
      r.dietary,
      r.phone,
      r.email,
      r.arrivalNote,
      r.needsPickup ? 'Yes' : 'No',
      r.songRequest,
      r.blessingMessage,
      r.syncedToWebhook ? 'Yes' : 'Local',
      r.submittedAt,
    ]
      .map(esc)
      .join(','),
  );
  const csv = [header.join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
