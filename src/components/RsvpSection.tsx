import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, CalendarPlus, Printer, Send, Heart } from 'lucide-react';
import type { BlessingItem, GuestInvitation, RsvpRecord, UiStrings, WeddingConfig } from '../types';
import { downloadIcsFile } from '../lib/icsCalendar';
import { postRsvpToWebhook } from '../lib/storage';

interface RsvpSectionProps {
  wedding: WeddingConfig;
  guest: GuestInvitation | null;
  blessings: BlessingItem[];
  strings: UiStrings;
  onSubmitRsvp: (record: RsvpRecord) => void;
  onAddBlessing: (blessing: BlessingItem) => void;
}

export function RsvpSection({
  wedding,
  guest,
  blessings,
  strings,
  onSubmitRsvp,
  onAddBlessing,
}: RsvpSectionProps) {
  const availableEvents = guest
    ? wedding.events.filter((e) => guest.allowedEventIds.includes(e.id))
    : wedding.events;
  const maxSeats = guest ? guest.seats : 6;

  const [guestName, setGuestName] = useState(guest?.guestName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [attending, setAttending] = useState<'yes' | 'no'>('yes');
  const [guestCount, setGuestCount] = useState(Math.min(2, maxSeats));
  const [selectedEvents, setSelectedEvents] = useState<string[]>(
    availableEvents.map((e) => e.id),
  );
  const [dietary, setDietary] = useState<RsvpRecord['dietary']>('Satvik Veg');
  const [arrivalNote, setArrivalNote] = useState('');
  const [needsPickup, setNeedsPickup] = useState(false);
  const [songRequest, setSongRequest] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<RsvpRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Standalone blessing form
  const [wishAuthor, setWishAuthor] = useState(guest?.guestName || '');
  const [wishRelation, setWishRelation] = useState('');
  const [wishText, setWishText] = useState('');
  const [wishSaved, setWishSaved] = useState(false);

  useEffect(() => {
    if (guest?.guestName) {
      setGuestName(guest.guestName);
      setWishAuthor(guest.guestName);
    }
    setSelectedEvents(availableEvents.map((e) => e.id));
    setGuestCount((c) => Math.min(c, maxSeats));
  }, [guest?.guestName, maxSeats, wedding.events.length]);

  useEffect(() => {
    if (!confirmed) {
      setQrDataUrl('');
      return;
    }
    const payload = `UTSAV-PASS:${confirmed.passCode}|${confirmed.guestName}|${confirmed.guestCount}|${confirmed.eventIds.join(',')}`;
    QRCode.toDataURL(payload, {
      width: 220,
      margin: 1,
      color: { dark: '#1E1A16', light: '#FFFBF3' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [confirmed]);

  const toggleEvent = (id: string) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setErrorMsg('Please enter your name or family name.');
      return;
    }
    if (attending === 'yes' && selectedEvents.length === 0) {
      setErrorMsg('Select at least one ceremony you plan to attend.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);

    const codeNum = Math.random().toString(36).slice(2, 6).toUpperCase();
    const record: RsvpRecord = {
      id: `rsvp-${Date.now()}`,
      passCode: `UR-${wedding.groomFirstName.slice(0, 1).toUpperCase()}${wedding.brideFirstName.slice(0, 1).toUpperCase()}-${codeNum}`,
      guestName: guestName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      attending,
      guestCount: attending === 'yes' ? Math.max(1, Math.min(maxSeats, guestCount)) : 0,
      eventIds: attending === 'yes' ? selectedEvents : [],
      dietary,
      arrivalNote: arrivalNote.trim(),
      needsPickup,
      songRequest: songRequest.trim(),
      blessingMessage: blessingMessage.trim(),
      submittedAt: new Date().toISOString(),
    };
    if (wedding.rsvpWebhookUrl.trim()) {
      record.syncedToWebhook = await postRsvpToWebhook(wedding.rsvpWebhookUrl, record);
    }
    onSubmitRsvp(record);
    if (record.blessingMessage) {
      onAddBlessing({
        id: `b-${Date.now()}`,
        author: record.guestName,
        relation: attending === 'yes' ? 'Attending Guest' : 'Sending Warm Wishes',
        message: record.blessingMessage,
        createdAt: record.submittedAt,
      });
    }
    setSubmitting(false);
    setConfirmed(record);
  };

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishAuthor.trim() || !wishText.trim()) return;
    onAddBlessing({
      id: `wish-${Date.now()}`,
      author: wishAuthor.trim(),
      relation: wishRelation.trim() || 'Dear Family & Friend',
      message: wishText.trim(),
      createdAt: new Date().toISOString(),
    });
    setWishText('');
    setWishSaved(true);
    window.setTimeout(() => setWishSaved(false), 3000);
  };

  return (
    <section
      id="rsvp"
      className="py-20 sm:py-28 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12"
      aria-label="RSVP and family blessings wall"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
        {/* Left: RSVP & Digital QR Pass */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-2.5">
            <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
              {strings.rsvpEyebrow} · By {wedding.rsvpDeadlineLabel}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em]">
              {strings.rsvpHeading}
            </h2>
            <p className="text-sm sm:text-base max-w-xl" style={{ color: 'var(--muted)' }}>
              Submitting generates a personal QR entry pass and lets our family hospitality desk
              plan seating, meals, and transfers smoothly.
              {wedding.rsvpWebhookUrl
                ? ' Live sync webhook is connected.'
                : ' Stored locally on this device; connect a webhook or export CSV inside the Studio.'}
            </p>
          </div>

          {confirmed ? (
            <div
              className="rounded-[22px] p-7 sm:p-10 editorial-shadow hairline-box print-card-only space-y-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-medium"
                    style={{ color: 'var(--accent)' }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {confirmed.attending === 'yes' ? strings.confirmedLabel : strings.wishesReceived}
                    {confirmed.syncedToWebhook ? ' · Synced Live' : ''}
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl font-medium">
                    {confirmed.guestName}
                  </h3>
                  <p className="text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
                    Pass ID: <strong style={{ color: 'var(--ink)' }}>{confirmed.passCode}</strong>
                    {confirmed.attending === 'yes' &&
                      ` · ${confirmed.guestCount} ${confirmed.guestCount === 1 ? 'seat' : 'seats'} · ${confirmed.dietary}`}
                  </p>
                </div>

                {confirmed.attending === 'yes' && qrDataUrl && (
                  <div className="p-2.5 rounded-[14px] hairline-box bg-[#FFFBF3] shrink-0 self-start">
                    <img
                      src={qrDataUrl}
                      alt={`QR Entry Pass ${confirmed.passCode}`}
                      className="w-28 h-28"
                    />
                  </div>
                )}
              </div>

              {confirmed.attending === 'yes' && (
                <div className="pt-5 hairline-t flex flex-wrap gap-2">
                  {confirmed.eventIds.map((id) => {
                    const ev = wedding.events.find((e) => e.id === id);
                    return ev ? (
                      <span
                        key={id}
                        className="px-3.5 py-1.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {ev.title}
                      </span>
                    ) : null;
                  })}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2 no-print">
                {confirmed.attending === 'yes' && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadIcsFile(
                        wedding.events.filter((e) => confirmed.eventIds.includes(e.id)),
                        wedding,
                      )
                    }
                    className="min-h-[44px] px-5 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    <CalendarPlus className="w-4 h-4" />
                    Add to Calendar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[44px] px-4 py-2 rounded-full text-sm font-medium inline-flex items-center gap-2 hairline-box cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Pass
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="min-h-[44px] px-4 py-2 rounded-full text-sm underline underline-offset-4 cursor-pointer"
                  style={{ color: 'var(--muted)' }}
                >
                  Edit response
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleRsvpSubmit}
              className="rounded-[22px] p-6 sm:p-9 editorial-shadow hairline-box space-y-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              {/* Attending toggle */}
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Attendance">
                {(
                  [
                    { val: 'yes', label: strings.attendingYes },
                    { val: 'no', label: strings.attendingNo },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    role="radio"
                    aria-checked={attending === opt.val}
                    onClick={() => setAttending(opt.val)}
                    className="min-h-[48px] px-4 rounded-full text-sm font-medium transition-colors cursor-pointer"
                    style={
                      attending === opt.val
                        ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                        : {
                            backgroundColor: 'var(--bg)',
                            color: 'var(--ink)',
                            border: '1px solid var(--line)',
                          }
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block space-y-1.5 text-sm">
                  <span style={{ color: 'var(--muted)' }}>Full Name / Family Name *</span>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g., Shri Rajesh Sharma & Family"
                    className="w-full min-h-[46px] px-4 rounded-xl hairline-box text-sm"
                    style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                  />
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span style={{ color: 'var(--muted)' }}>WhatsApp / Phone</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full min-h-[46px] px-4 rounded-xl hairline-box text-sm"
                    style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                  />
                </label>
              </div>

              {attending === 'yes' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block space-y-1.5 text-sm">
                      <span style={{ color: 'var(--muted)' }}>
                        Number of Guests (max {maxSeats})
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={maxSeats}
                        value={guestCount}
                        onChange={(e) =>
                          setGuestCount(
                            Math.max(1, Math.min(maxSeats, Number(e.target.value) || 1)),
                          )
                        }
                        className="w-full min-h-[46px] px-4 rounded-xl hairline-box text-sm tabular-nums"
                        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                      />
                    </label>

                    <label className="block space-y-1.5 text-sm">
                      <span style={{ color: 'var(--muted)' }}>Dining Preference</span>
                      <select
                        value={dietary}
                        onChange={(e) => setDietary(e.target.value as RsvpRecord['dietary'])}
                        className="w-full min-h-[46px] pl-4 pr-9 rounded-xl hairline-box text-sm"
                        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                      >
                        <option value="Satvik Veg">Pure Satvik Veg</option>
                        <option value="Jain">Jain (No Onion / Garlic)</option>
                        <option value="Regular Veg">Regular Vegetarian</option>
                        <option value="Vegan">Plant-Based / Vegan</option>
                        <option value="Halal">Halal</option>
                        <option value="Non-Veg">Vegetarian &amp; Non-Veg</option>
                        <option value="Kids Friendly">Kids / Mild Spice</option>
                      </select>
                    </label>
                  </div>

                  <div className="space-y-2.5">
                    <span className="text-sm block" style={{ color: 'var(--muted)' }}>
                      Which ceremonies will you join?
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {availableEvents.map((ev) => {
                        const checked = selectedEvents.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => toggleEvent(ev.id)}
                            className="min-h-[46px] px-4 py-2 rounded-xl text-left text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors"
                            style={{
                              backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg)',
                              border: checked
                                ? '1px solid var(--accent)'
                                : '1px solid var(--line)',
                              color: 'var(--ink)',
                            }}
                          >
                            <span className="font-medium truncate">{ev.title}</span>
                            <span
                              className="w-4 h-4 rounded-full shrink-0 border"
                              style={{
                                borderColor: checked ? 'var(--accent)' : 'var(--muted)',
                                backgroundColor: checked ? 'var(--accent)' : 'transparent',
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1.5 text-sm">
                      <span style={{ color: 'var(--muted)' }}>Arrival Date / Train or Flight</span>
                      <input
                        type="text"
                        value={arrivalNote}
                        onChange={(e) => setArrivalNote(e.target.value)}
                        placeholder="e.g., 12 Feb, 8:30 AM Flight"
                        className="w-full min-h-[46px] px-4 rounded-xl hairline-box text-sm"
                        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                      />
                    </label>
                    <label className="space-y-1.5 text-sm">
                      <span style={{ color: 'var(--muted)' }}>Sangeet Song Request</span>
                      <input
                        type="text"
                        value={songRequest}
                        onChange={(e) => setSongRequest(e.target.value)}
                        placeholder="A song that gets your family dancing"
                        className="w-full min-h-[46px] px-4 rounded-xl hairline-box text-sm"
                        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                      />
                    </label>
                  </div>

                  <label className="flex items-center gap-3 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={needsPickup}
                      onChange={(e) => setNeedsPickup(e.target.checked)}
                      className="w-4 h-4"
                      style={{ accentColor: 'var(--accent)' }}
                    />
                    <span>Request airport or railway station pickup coordination</span>
                  </label>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block space-y-1.5 text-sm sm:col-span-2">
                  <span style={{ color: 'var(--muted)' }}>Email (optional copy)</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[46px] px-4 rounded-xl hairline-box text-sm"
                    style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                  />
                </label>
                <label className="block space-y-1.5 text-sm sm:col-span-2">
                  <span style={{ color: 'var(--muted)' }}>Blessings &amp; Note for the Couple</span>
                  <textarea
                    rows={3}
                    value={blessingMessage}
                    onChange={(e) => setBlessingMessage(e.target.value)}
                    placeholder="Share a wish, memory, or blessing..."
                    className="w-full p-4 rounded-xl hairline-box text-sm resize-y"
                    style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                  />
                </label>
              </div>

              {errorMsg && (
                <p className="text-sm font-medium" style={{ color: 'var(--secondary)' }}>
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[50px] px-7 py-3 rounded-full text-sm font-medium inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <Send className="w-4 h-4" />
                {submitting
                  ? 'Saving...'
                  : attending === 'yes'
                    ? strings.rsvpSubmitYes
                    : strings.rsvpSubmitNo}
              </button>
            </form>
          )}
        </div>

        {/* Right: Family Blessings Wall */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="space-y-2 pb-5 hairline-b">
            <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
              {strings.blessingsEyebrow}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-medium">
              {strings.blessingsHeading}
            </h3>
          </div>

          <div className="space-y-5 max-h-[420px] overflow-y-auto pr-1">
            {blessings.map((item) => (
              <blockquote
                key={item.id}
                className="pb-5 hairline-b space-y-2"
              >
                <p
                  className="font-display italic text-xl leading-snug"
                  style={{ color: 'var(--ink)' }}
                >
                  “{item.message}”
                </p>
                <footer className="text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                  {item.author} · {item.relation}
                </footer>
              </blockquote>
            ))}
          </div>

          <form onSubmit={handleWishSubmit} className="space-y-3 pt-2 no-print">
            <p className="text-xs uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
              {strings.leaveBlessing}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={wishAuthor}
                onChange={(e) => setWishAuthor(e.target.value)}
                placeholder="Your name"
                className="min-h-[44px] px-3.5 rounded-xl hairline-box text-sm"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
              />
              <input
                type="text"
                value={wishRelation}
                onChange={(e) => setWishRelation(e.target.value)}
                placeholder="Relation / City"
                className="min-h-[44px] px-3.5 rounded-xl hairline-box text-sm"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
              />
            </div>
            <textarea
              rows={2}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder="Write your blessing for the couple..."
              className="w-full p-3.5 rounded-xl hairline-box text-sm"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 hairline-box cursor-pointer hover:opacity-85"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
              >
                <Heart className="w-3.5 h-3.5" style={{ color: 'var(--secondary)' }} />
                {strings.postBlessing}
              </button>
              {wishSaved && (
                <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  Added to the wall!
                </span>
              )}
            </div>
          </form>

          {wedding.showGiftSection && (
            <div
              className="mt-6 rounded-[18px] p-5 hairline-box space-y-2"
              style={{ backgroundColor: 'var(--surface-alt)' }}
            >
              <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                Blessings &amp; Shagun
              </p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                {wedding.giftNote}
              </p>
              {wedding.giftUpiId && (
                <p className="text-xs tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
                  UPI: {wedding.giftUpiId}
                </p>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
