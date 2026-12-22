import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CULTURE_LIST, CULTURE_PRESETS } from '../src/data/cultures.ts';
import { getUiStrings } from '../src/data/i18n.ts';
import { buildGoogleCalendarUrl, generateIcsContent } from '../src/lib/icsCalendar.ts';
import { composeIndianWording } from '../src/lib/wordingComposer.ts';
import { computeCardLayout } from '../src/lib/cardExporter.ts';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('exactly 8 Indian cultures exist with zero global leaks', () => {
  assert.equal(CULTURE_LIST.length, 8);
  const ids = Object.keys(CULTURE_PRESETS);
  for (const forbidden of ['global-modern', 'western-blacktie', 'japanese-zen', 'mediterranean']) {
    assert.ok(!ids.includes(forbidden), `Forbidden non-Indian preset found: ${forbidden}`);
  }
  const source = readFileSync(new URL('../src/data/cultures.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /Kyoto|Tuscany|Provence|zen-enso/i);
});

test('all 8 Indian palettes pass WCAG 2.1 AA (>= 4.5:1) contrast checks', () => {
  for (const preset of CULTURE_LIST) {
    const p = preset.palette;
    assert.ok(contrastRatio(p.ink, p.bg) >= 4.5, `${preset.id}: ink/bg contrast too low`);
    assert.ok(contrastRatio(p.muted, p.bg) >= 4.5, `${preset.id}: muted/bg contrast too low`);
    assert.ok(contrastRatio(p.onAccent, p.accent) >= 4.5, `${preset.id}: onAccent/accent contrast too low`);
    assert.ok(contrastRatio(p.twilightInk, p.twilightBg) >= 4.5, `${preset.id}: twilight contrast too low`);
  }
});

test('all 8 Indian cultures have valid Indian GPS coords & valid ISO event timestamps', () => {
  for (const preset of CULTURE_LIST) {
    assert.ok(preset.defaultCoords.lat >= 6 && preset.defaultCoords.lat <= 38, `${preset.id} bad lat`);
    assert.ok(preset.defaultCoords.lng >= 66 && preset.defaultCoords.lng <= 98, `${preset.id} bad lng`);
    assert.ok(preset.defaultEvents.length >= 3, `${preset.id} needs >=3 events`);
    for (const ev of preset.defaultEvents) {
      assert.ok(!Number.isNaN(new Date(ev.isoDateTime).getTime()), `${preset.id}:${ev.id} bad start ISO`);
      assert.ok(!Number.isNaN(new Date(ev.endIsoDateTime).getTime()), `${preset.id}:${ev.id} bad end ISO`);
    }
    assert.ok(preset.defaultShuttleSchedule.length > 10, `${preset.id} missing shuttle schedule`);
    assert.ok(preset.defaultPackingNote.length > 10, `${preset.id} missing packing note`);
  }
});

test('all 8 Indian regional scripts provide translated navigation labels', () => {
  const en = getUiStrings('maharashtrian', 'en');
  for (const preset of CULTURE_LIST) {
    const loc = getUiStrings(preset.id, 'script');
    assert.notEqual(loc.navEvents, en.navEvents, `${preset.id} missing translated navEvents`);
    assert.notEqual(loc.confirmRsvp, en.confirmRsvp, `${preset.id} missing translated confirmRsvp`);
  }
});

test('Google Calendar URL and RFC-5545 .ics export are valid', () => {
  const m = CULTURE_PRESETS.maharashtrian;
  const wedding = { groomFirstName: 'Aarav', brideFirstName: 'Meera' };
  const ev = m.defaultEvents[0];
  const gUrl = buildGoogleCalendarUrl(ev, wedding);
  assert.ok(gUrl.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(gUrl.includes('action=TEMPLATE'));
  assert.ok(gUrl.includes('Aarav'));

  const ics = generateIcsContent(m.defaultEvents, wedding);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('END:VCALENDAR'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, m.defaultEvents.length);
});

test('smart Indian wording composer handles all 4 tones and traditions respectfully', () => {
  for (const tone of ['traditional', 'poetic', 'minimal', 'hinglish']) {
    const nikah = composeIndianWording(tone, 'nikah-royal', 'Zaid & Aisha', 'Falaknuma Estate');
    assert.equal(nikah.whatsappGreeting, 'Assalamu Alaikum');
    assert.ok(nikah.storyQuote.length > 15);
    const mah = composeIndianWording(tone, 'maharashtrian', 'Aarav & Meera', 'Shaniwar Estate');
    assert.ok(mah.whatsappBody.includes('Aarav & Meera'));
  }
});

test('E-Invite PNG (1080x1350) & 9:16 Video (1080x1920) card geometry never crosses inner border', () => {
  for (const [w, h] of [[1080, 1350], [1080, 1920]]) {
    for (const hasGuest of [false, true]) {
      const L = computeCardLayout(w, h, hasGuest);
      assert.ok(L.ringY - L.ringR > L.innerTop + 20, `${w}x${h} top ring clipped`);
      assert.ok(L.cityY + 24 < L.qrY - L.qrBoxPad, `${w}x${h} city collides with QR box`);
      assert.ok(L.qrY + L.qrSize + L.qrBoxPad < L.captionY - 12, `${w}x${h} QR collides with caption`);
      assert.ok(L.captionY + 14 < L.innerBottom - 12, `${w}x${h} caption crosses inner bottom border`);
    }
  }
});
