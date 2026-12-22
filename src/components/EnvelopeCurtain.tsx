import { useState } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import type { CulturePreset, GuestInvitation, WeddingConfig } from '../types';

interface EnvelopeCurtainProps {
  wedding: WeddingConfig;
  culture: CulturePreset;
  guest: GuestInvitation | null;
  onEnter: (enableSound: boolean) => void;
}

export function EnvelopeCurtain({ wedding, culture, guest, onEnter }: EnvelopeCurtainProps) {
  const [opening, setOpening] = useState(false);
  const [soundChoice, setSoundChoice] = useState(false);

  const handleOpen = (withSound: boolean) => {
    setSoundChoice(withSound);
    setOpening(true);
    window.setTimeout(() => {
      onEnter(withSound);
    }, 680);
  };

  const guestHeading = guest?.guestName || 'Honoured Family & Friends';
  const salutation = guest?.salutation || 'With the blessings of our elders, warmly addressed to';

  const isVelvet = wedding.envelopeStyle === 'accent-velvet';
  const isMinimal = wedding.envelopeStyle === 'minimal-linen';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 paper-grain transition-all duration-700 ${
        opening ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100'
      }`}
      style={{
        background: isVelvet
          ? `radial-gradient(circle at 50% 25%, var(--accent) 0%, var(--twilight-bg) 82%)`
          : `radial-gradient(circle at 50% 25%, var(--surface) 0%, var(--bg) 72%, var(--surface-alt) 100%)`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Personalized Wedding Invitation Envelope"
    >
      {/* Subtle ornamental corner hairlines */}
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto relative rounded-[24px] p-7 sm:p-12 text-center editorial-shadow hairline-box"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        {!isMinimal && (
          <div
            className="absolute inset-3 sm:inset-4 rounded-[18px] pointer-events-none"
            style={{ border: '1px solid var(--gold)', opacity: 0.45 }}
          />
        )}

        <div className="relative z-10 flex flex-col items-center gap-5 sm:gap-6">
          <p
            className="font-indic text-sm sm:text-base tracking-wide"
            style={{ color: 'var(--accent)' }}
          >
            {wedding.sacredOpening || culture.sacredOpening}
          </p>

          <div className="w-12 h-px" style={{ backgroundColor: 'var(--gold)' }} />

          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--muted)' }}>
              {salutation}
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em]"
              style={{ color: 'var(--ink)' }}
            >
              {guestHeading}
            </h2>
            {guest && (
              <p className="text-xs sm:text-sm" style={{ color: 'var(--muted)' }}>
                Reserved for up to <span className="tabular-nums font-medium">{guest.seats}</span>{' '}
                {guest.seats === 1 ? 'guest' : 'guests'} · {guest.allowedEventIds.length}{' '}
                {guest.allowedEventIds.length === 1 ? 'ceremony' : 'ceremonies'}
                {guest.roomNumber ? ` · Stay: ${guest.roomNumber}` : ''}
              </p>
            )}
          </div>

          <div className="py-2 sm:py-3">
            <p
              className="font-display italic text-lg sm:text-xl mb-1"
              style={{ color: 'var(--muted)' }}
            >
              The wedding celebration of
            </p>
            <h1
              className="font-display text-4xl sm:text-6xl font-medium leading-[1.05] tracking-[-0.03em]"
              style={{ color: 'var(--ink)' }}
            >
              {wedding.groomFirstName} <span style={{ color: 'var(--gold)' }}>&amp;</span>{' '}
              {wedding.brideFirstName}
            </h1>
            <p className="mt-2 text-sm tracking-[0.14em] uppercase" style={{ color: 'var(--muted)' }}>
              {wedding.cityLabel} · {culture.regionLabel}
            </p>
          </div>

          {guest?.personalNote && (
            <p
              className="max-w-md text-sm italic leading-relaxed px-4 py-2 rounded-full"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--ink)' }}
            >
              “{guest.personalNote}”
            </p>
          )}

          {/* Wax seal unlock action */}
          <div className="pt-2 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => handleOpen(true)}
              className="wax-seal-btn w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center text-[#FAF4E8] cursor-pointer"
              aria-label="Break wax seal and open invitation with ambient sound"
            >
              <span className="font-display text-2xl sm:text-3xl tracking-tight leading-none">
                {wedding.groomFirstName.charAt(0)}
                <span className="text-lg opacity-80 mx-0.5">&amp;</span>
                {wedding.brideFirstName.charAt(0)}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] mt-1 opacity-90">
                Open
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleOpen(true)}
                className="min-h-[44px] px-5 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2 transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--on-accent)',
                }}
              >
                <Volume2 className="w-4 h-4" />
                Enter with Music
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2 hairline-box hover:opacity-80 cursor-pointer"
                style={{ color: 'var(--ink)' }}
              >
                {soundChoice ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                Enter Quietly
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
