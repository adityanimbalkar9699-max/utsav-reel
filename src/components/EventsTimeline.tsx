import { CalendarPlus, MapPin, Sparkles, ExternalLink } from 'lucide-react';
import type { CeremonyEvent, DressSwatch, GuestInvitation, UiStrings, WeddingConfig } from '../types';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../lib/icsCalendar';

interface EventsTimelineProps {
  events: CeremonyEvent[];
  dressSwatches: DressSwatch[];
  guest: GuestInvitation | null;
  wedding: WeddingConfig;
  strings: UiStrings;
}

export function EventsTimeline({
  events,
  dressSwatches,
  guest,
  wedding,
  strings,
}: EventsTimelineProps) {
  const visibleEvents = guest
    ? events.filter((e) => guest.allowedEventIds.includes(e.id))
    : events;

  const listToRender = visibleEvents.length > 0 ? visibleEvents : events;

  return (
    <section
      id="events"
      className="py-20 sm:py-28 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12"
      aria-label="Wedding ceremonies and schedule"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 hairline-b">
        <div className="space-y-2.5 max-w-xl">
          <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
            {strings.eventsEyebrow}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em]">
            {strings.eventsHeading}
          </h2>
        </div>

        {guest && (
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Curated itinerary for <strong>{guest.guestName}</strong> ({listToRender.length}{' '}
              {listToRender.length === 1 ? 'event' : 'events'})
            </span>
          </div>
        )}
      </div>

      {/* Editorial numbered rows (no boxed card clutter) */}
      <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
        {listToRender.map((ev, index) => (
          <article
            key={ev.id}
            className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center group"
            style={{ borderColor: 'var(--line)' }}
          >
            <div className="lg:col-span-3 flex lg:flex-col items-baseline lg:items-start gap-4 lg:gap-2">
              <span
                className="font-display text-4xl sm:text-5xl tabular-nums font-light leading-none"
                style={{ color: 'var(--gold)' }}
              >
                0{index + 1}
              </span>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
                  {ev.dateLabel}
                </p>
                <p className="text-sm tabular-nums mt-0.5" style={{ color: 'var(--accent)' }}>
                  {ev.timeLabel}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div>
                <p className="font-indic text-sm" style={{ color: 'var(--secondary)' }}>
                  {ev.subtitle}
                </p>
                <h3
                  className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] mt-0.5"
                  style={{ color: 'var(--ink)' }}
                >
                  {ev.title}
                </h3>
              </div>

              <p className="text-base leading-[1.65]" style={{ color: 'var(--muted)' }}>
                {ev.description}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
                  <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <strong>{ev.venueName}</strong>
                </span>
                <span style={{ color: 'var(--muted)' }}>
                  {strings.attireLabel}: {ev.dressCode}
                </span>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => downloadIcsFile([ev], wedding, `${ev.id}-invite.ics`)}
                  className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 hairline-box hover:opacity-80 cursor-pointer"
                  style={{ color: 'var(--ink)', backgroundColor: 'var(--surface)' }}
                >
                  <CalendarPlus className="w-4 h-4" />
                  {strings.addToCalendar}
                </button>
                <a
                  href={buildGoogleCalendarUrl(ev, wedding)}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 hairline-box hover:opacity-80"
                  style={{ color: 'var(--ink)', backgroundColor: 'var(--surface)' }}
                >
                  {strings.googleCalendar}
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
                <a
                  href={ev.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 hover:opacity-80"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <MapPin className="w-4 h-4" />
                  {strings.directions}
                </a>
              </div>
            </div>

            <div className="lg:col-span-3">
              {ev.image && (
                <div className="aspect-[16/11] rounded-[14px] overflow-hidden hairline-box">
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-full object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105"
                    decoding="async"
                  />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Cultural Dress-Code Palette Strip */}
      {dressSwatches.length > 0 && (
        <div
          className="mt-14 rounded-[20px] p-6 sm:p-8 hairline-box"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                {strings.stylePaletteEyebrow}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium mt-1">
                {strings.stylePaletteHeading}
              </h3>
            </div>
            <p className="text-xs sm:text-sm max-w-xs" style={{ color: 'var(--muted)' }}>
              Optional visual cues — wear whatever makes you feel joyful and comfortable.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {dressSwatches.map((swatch) => (
              <div key={swatch.name} className="flex items-start gap-3">
                <span
                  className="w-10 h-10 rounded-full shrink-0 hairline-box"
                  style={{ backgroundColor: swatch.hex }}
                  title={swatch.hex}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight" style={{ color: 'var(--ink)' }}>
                    {swatch.name}
                  </p>
                  <p className="text-xs mt-0.5 leading-snug" style={{ color: 'var(--muted)' }}>
                    {swatch.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
