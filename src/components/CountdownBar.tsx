import { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import type { CeremonyEvent, UiStrings, WeddingConfig } from '../types';
import { downloadIcsFile } from '../lib/icsCalendar';

interface CountdownBarProps {
  targetIso: string;
  events: CeremonyEvent[];
  wedding: WeddingConfig;
  strings: UiStrings;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeRemaining(iso: string): TimeParts {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

export function CountdownBar({ targetIso, events, wedding, strings }: CountdownBarProps) {
  const [remaining, setRemaining] = useState<TimeParts>(() => computeRemaining(targetIso));

  useEffect(() => {
    setRemaining(computeRemaining(targetIso));
    const timer = window.setInterval(() => {
      setRemaining(computeRemaining(targetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  const dateObj = new Date(targetIso);
  const formattedDate = Number.isNaN(dateObj.getTime())
    ? 'Date to be announced'
    : dateObj.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  const blocks = [
    { label: strings.days, value: remaining.days },
    { label: strings.hours, value: remaining.hours },
    { label: strings.minutes, value: remaining.minutes },
    { label: strings.seconds, value: remaining.seconds },
  ];

  return (
    <section
      className="py-12 sm:py-16 hairline-t hairline-b"
      style={{ backgroundColor: 'var(--surface)' }}
      aria-label="Countdown to the wedding ceremony"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-2 max-w-md">
          <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
            {remaining.isPast ? 'Celebration underway' : strings.countdownEyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em]">
            {formattedDate}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            {wedding.mainVenueName} · {wedding.cityLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-6 sm:gap-10">
          {blocks.map((b) => (
            <div key={b.label} className="min-w-[68px]">
              <div
                className="font-display text-5xl sm:text-6xl font-normal leading-none tabular-nums tracking-[-0.03em]"
                style={{ color: 'var(--ink)' }}
              >
                {String(b.value).padStart(2, '0')}
              </div>
              <div
                className="mt-2 text-xs uppercase tracking-[0.18em]"
                style={{ color: 'var(--muted)' }}
              >
                {b.label}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => downloadIcsFile(events, wedding)}
            className="min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer no-print"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--on-accent)',
            }}
          >
            <CalendarPlus className="w-4 h-4" />
            {strings.saveAllDates}
          </button>
        </div>
      </div>
    </section>
  );
}
