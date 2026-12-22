import type { CultureId, GuestInvitation, WeddingConfig } from '../types';
import { CULTURE_PRESETS } from '../data/cultures';

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string | null {
  try {
    const padded = b64.replace(/-/g, '+').replace(/_/g, '/');
    const mod = padded.length % 4;
    const finalB64 = mod === 0 ? padded : padded + '='.repeat(4 - mod);
    const binary = atob(finalB64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export interface SharedPayload {
  weddingPatch?: Partial<Pick<
    WeddingConfig,
    | 'culture'
    | 'customCultureLabel'
    | 'brideFirstName'
    | 'groomFirstName'
    | 'weddingDateIso'
    | 'cityLabel'
    | 'mainVenueName'
    | 'sacredOpening'
    | 'paletteOverrides'
  >>;
}

export function buildGuestShareUrl(
  guest: GuestInvitation,
  wedding: WeddingConfig,
  includeThemeSnapshot = false,
): string {
  const base = `${window.location.origin}${window.location.pathname}`;
  const params = new URLSearchParams();
  params.set('guest', guest.guestName.trim() || 'Honoured Family');
  if (guest.salutation.trim()) params.set('sal', guest.salutation.trim());
  params.set('side', guest.side);
  params.set('seats', String(Math.max(1, Math.min(20, guest.seats || 2))));
  params.set('culture', guest.cultureOverride || wedding.culture);
  if (guest.language === 'script') params.set('lang', 'script');
  if (guest.allowedEventIds.length > 0 && guest.allowedEventIds.length < wedding.events.length) {
    params.set('events', guest.allowedEventIds.join(','));
  }
  if (guest.personalNote.trim()) {
    params.set('note', guest.personalNote.trim().slice(0, 240));
  }
  if (guest.roomNumber?.trim()) {
    params.set('room', guest.roomNumber.trim().slice(0, 60));
  }
  if (guest.lockGuestView) {
    params.set('lock', '1');
  }
  if (includeThemeSnapshot) {
    const compact: SharedPayload = {
      weddingPatch: {
        culture: guest.cultureOverride || wedding.culture,
        customCultureLabel: wedding.customCultureLabel,
        brideFirstName: wedding.brideFirstName,
        groomFirstName: wedding.groomFirstName,
        weddingDateIso: wedding.weddingDateIso,
        cityLabel: wedding.cityLabel,
        mainVenueName: wedding.mainVenueName,
        sacredOpening: wedding.sacredOpening,
        paletteOverrides: wedding.paletteOverrides,
      },
    };
    params.set('cfg', toBase64Url(JSON.stringify(compact)));
  }
  return `${base}?${params.toString()}`;
}

export function parseInviteFromUrl(allEventIds: string[]): {
  guest: GuestInvitation | null;
  cultureFromUrl?: CultureId;
  langFromUrl?: 'en' | 'script';
  weddingPatch?: SharedPayload['weddingPatch'];
} {
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('guest');
  const rawCulture = params.get('culture') as CultureId | null;
  const rawLang = params.get('lang');
  const langFromUrl: 'en' | 'script' | undefined =
    rawLang === 'script' ? 'script' : rawLang === 'en' ? 'en' : undefined;
  const rawCfg = params.get('cfg');

  let weddingPatch: SharedPayload['weddingPatch'] | undefined;
  if (rawCfg) {
    const decoded = fromBase64Url(rawCfg);
    if (decoded) {
      try {
        const parsed = JSON.parse(decoded) as SharedPayload;
        if (parsed && typeof parsed === 'object' && parsed.weddingPatch) {
          weddingPatch = parsed.weddingPatch;
        }
      } catch {
        // ignore malformed config
      }
    }
  }

  const cultureFromUrl =
    rawCulture && rawCulture in CULTURE_PRESETS ? rawCulture : undefined;

  if (!rawGuest && !params.get('events') && !params.get('note') && !params.get('seats')) {
    return { guest: null, cultureFromUrl, langFromUrl, weddingPatch };
  }

  const seatsNum = Number.parseInt(params.get('seats') || '4', 10);
  const rawEvents = params.get('events');
  const allowedEventIds = rawEvents
    ? rawEvents.split(',').map((s) => s.trim()).filter((id) => allEventIds.includes(id))
    : allEventIds;

  const sideParam = params.get('side');
  const side: GuestInvitation['side'] =
    sideParam === 'Bride' || sideParam === 'Groom' || sideParam === 'Both' ? sideParam : 'Both';

  return {
    guest: {
      guestName: rawGuest?.trim() || 'Honoured Family',
      salutation: params.get('sal')?.trim() || 'With heartfelt warmth to',
      side,
      seats: Number.isFinite(seatsNum) ? Math.max(1, Math.min(20, seatsNum)) : 4,
      allowedEventIds: allowedEventIds.length > 0 ? allowedEventIds : allEventIds,
      personalNote: params.get('note')?.trim() || '',
      cultureOverride: cultureFromUrl,
      language: langFromUrl || 'en',
      roomNumber: params.get('room')?.trim() || undefined,
      lockGuestView: params.get('lock') === '1',
    },
    cultureFromUrl,
    langFromUrl,
    weddingPatch,
  };
}

export function buildWhatsAppShareUrl(
  guestName: string,
  url: string,
  coupleLabel: string,
  salutationPrefix = 'Warm greetings',
): string {
  const message =
    `${salutationPrefix} ${guestName},\n\n` +
    `With the blessings of our families, we joyfully invite you to celebrate the wedding of ${coupleLabel}.\n\n` +
    `Open your personalized 3D invitation, venue directions & RSVP:\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
