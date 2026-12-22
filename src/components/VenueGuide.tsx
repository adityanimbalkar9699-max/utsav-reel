import { useState } from 'react';
import { MapPin, Copy, Check, Plane, Train, Sun, Phone, ExternalLink, Map, Compass, Bus, Luggage } from 'lucide-react';
import type { UiStrings, WeddingConfig } from '../types';

interface VenueGuideProps {
  wedding: WeddingConfig;
  strings: UiStrings;
}

export function VenueGuide({ wedding, strings }: VenueGuideProps) {
  const [copied, setCopied] = useState(false);
  const [mapMode, setMapMode] = useState<'schematic' | 'live'>('live');

  const copyAddress = () => {
    const text = `${wedding.mainVenueName}, ${wedding.mainVenueAddress}`;
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const { lat, lng } = wedding.mainVenueCoords;
  const delta = 0.015;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${(lng - delta).toFixed(4)}%2C${(lat - delta * 0.7).toFixed(4)}%2C${(lng + delta).toFixed(4)}%2C${(lat + delta * 0.7).toFixed(4)}&layer=mapnik&marker=${lat.toFixed(4)}%2C${lng.toFixed(4)}`;

  return (
    <section
      id="venue"
      className="py-20 sm:py-28 hairline-t"
      style={{ backgroundColor: 'var(--surface)' }}
      aria-label="Venue location, travel and accommodations"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-16">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
              {strings.venueEyebrow}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em]">
              {strings.venueHeading}
            </h2>
          </div>

          <div className="inline-flex rounded-full p-1 hairline-box no-print self-start" style={{ backgroundColor: 'var(--bg)' }}>
            <button
              type="button"
              onClick={() => setMapMode('live')}
              className="min-h-[36px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={
                mapMode === 'live'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                  : { color: 'var(--muted)' }
              }
            >
              <Map className="w-3.5 h-3.5" />
              Live Map
            </button>
            <button
              type="button"
              onClick={() => setMapMode('schematic')}
              className="min-h-[36px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={
                mapMode === 'schematic'
                  ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                  : { color: 'var(--muted)' }
              }
            >
              <Compass className="w-3.5 h-3.5" />
              Quick Card
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Interactive Map or Offline Schematic Card */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className={`relative ${
                mapMode === 'live' ? 'aspect-[16/10]' : 'min-h-[380px] sm:min-h-[420px]'
              } rounded-[20px] overflow-hidden editorial-shadow hairline-box`}
              style={{ backgroundColor: 'var(--surface-alt)' }}
            >
              {mapMode === 'live' ? (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none flex items-end justify-start p-4"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(30,26,22,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,26,22,0.05) 1px, transparent 1px)',
                      backgroundSize: '36px 36px',
                    }}
                  >
                    <span className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                      {wedding.cityLabel} · {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
                    </span>
                  </div>
                  <iframe
                    title={`Map to ${wedding.mainVenueName}`}
                    src={osmEmbedUrl}
                    className="relative z-10 w-full h-full border-0"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </>
              ) : (
                <div
                  className="w-full h-full p-8 sm:p-10 flex flex-col justify-between relative"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 75% 30%, color-mix(in srgb, var(--gold) 16%, transparent) 0%, transparent 52%), linear-gradient(to right, rgba(30,26,22,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,26,22,0.05) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 34px 34px, 34px 34px',
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                    >
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span className="text-xs uppercase tracking-[0.18em] tabular-nums" style={{ color: 'var(--muted)' }}>
                      {lat.toFixed(4)}°, {lng.toFixed(4)}°
                    </span>
                  </div>
                  <div className="space-y-2 max-w-md">
                    <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                      {wedding.cityLabel}
                    </p>
                    <h3 className="font-display text-3xl sm:text-4xl font-medium">
                      {wedding.mainVenueName}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {wedding.mainVenueAddress}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 hairline-t text-xs">
                    <div>
                      <span className="uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                        {strings.byAir}
                      </span>
                      <p className="mt-1 font-medium leading-snug">{wedding.airportNote}</p>
                    </div>
                    <div>
                      <span className="uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                        {strings.byRail}
                      </span>
                      <p className="mt-1 font-medium leading-snug">{wedding.railNote}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs sm:text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
                GPS: {lat.toFixed(4)}° {lat >= 0 ? 'N' : 'S'}, {Math.abs(lng).toFixed(4)}°{' '}
                {lng >= 0 ? 'E' : 'W'}
              </p>
              <div className="flex flex-wrap gap-2 no-print">
                <button
                  type="button"
                  onClick={copyAddress}
                  className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 hairline-box cursor-pointer hover:opacity-80"
                  style={{ color: 'var(--ink)', backgroundColor: 'var(--bg)' }}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? strings.copiedAddress : strings.copyAddress}
                </button>
                <a
                  href={wedding.mainVenueMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-5 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:opacity-90"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <MapPin className="w-4 h-4" />
                  {strings.openMaps}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Venue Details & Travel Notes */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2 pb-6 hairline-b">
              <h3 className="font-display text-3xl font-medium" style={{ color: 'var(--ink)' }}>
                {wedding.mainVenueName}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
                {wedding.mainVenueAddress}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <Plane className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] font-medium">{strings.byAir}</p>
                  <p className="text-sm leading-relaxed mt-0.5" style={{ color: 'var(--muted)' }}>
                    {wedding.airportNote}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Train className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] font-medium">{strings.byRail}</p>
                  <p className="text-sm leading-relaxed mt-0.5" style={{ color: 'var(--muted)' }}>
                    {wedding.railNote}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Sun className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] font-medium">{strings.weatherLabel}</p>
                  <p className="text-sm leading-relaxed mt-0.5" style={{ color: 'var(--muted)' }}>
                    {wedding.weatherNote}
                  </p>
                </div>
              </div>
              {wedding.shuttleSchedule && (
                <div className="flex items-start gap-3.5">
                  <Bus className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] font-medium">{strings.shuttleLabel}</p>
                    <p className="text-sm leading-relaxed mt-0.5" style={{ color: 'var(--muted)' }}>
                      {wedding.shuttleSchedule}
                    </p>
                  </div>
                </div>
              )}
              {wedding.packingNote && (
                <div className="flex items-start gap-3.5">
                  <Luggage className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] font-medium">{strings.packingLabel}</p>
                    <p className="text-sm leading-relaxed mt-0.5" style={{ color: 'var(--muted)' }}>
                      {wedding.packingNote}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {wedding.stays.length > 0 && (
              <div className="pt-6 hairline-t space-y-3">
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  {strings.staysHeading}
                </p>
                <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
                  {wedding.stays.map((stay) => (
                    <div
                      key={stay.id}
                      className="py-3 flex items-start justify-between gap-4"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <div>
                        <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
                          {stay.name}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                          {stay.distance} · {stay.rateNote}
                        </p>
                      </div>
                      <a
                        href={stay.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs underline underline-offset-4 shrink-0"
                        style={{ color: 'var(--accent)' }}
                      >
                        Map
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {wedding.contacts.length > 0 && (
              <div className="pt-6 hairline-t space-y-3">
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  {strings.deskHeading}
                </p>
                <div className="space-y-2.5">
                  {wedding.contacts.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium" style={{ color: 'var(--ink)' }}>
                          {c.name}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          {c.role}
                        </p>
                      </div>
                      <a
                        href={`tel:${c.phone.replace(/\s+/g, '')}`}
                        className="min-h-[38px] px-3 rounded-full inline-flex items-center gap-1.5 text-xs tabular-nums hairline-box hover:opacity-80"
                        style={{ color: 'var(--ink)' }}
                      >
                        <Phone className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                        {c.phone}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
