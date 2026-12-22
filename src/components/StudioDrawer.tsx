import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Palette,
  Users,
  Calendar,
  Image as ImageIcon,
  MapPin,
  Link2,
  BarChart3,
  BookOpen,
  Copy,
  Check,
  Download,
  Upload,
  Plus,
  Trash2,
  RotateCcw,
  Share2,
  FolderPlus,
} from 'lucide-react';
import type {
  BgTextureMode,
  CeremonyEvent,
  CultureId,
  EnvelopeStyleMode,
  FamilyContact,
  FontPairMode,
  GalleryPhoto,
  GuestInvitation,
  HeroBgMode,
  LoveChapter,
  PhotoCategory,
  RsvpRecord,
  StayRecommendation,
  WeddingConfig,
} from '../types';
import { CULTURE_LIST, CULTURE_PRESETS, resolvePalette } from '../data/cultures';
import { buildGuestShareUrl, buildWhatsAppShareUrl } from '../lib/urlConfig';
import { composeIndianWording, type WordingTone } from '../lib/wordingComposer';
import {
  exportJsonDownload,
  exportRsvpsCsv,
  loadProjectsLibrary,
  saveProjectsLibrary,
} from '../lib/storage';

interface StudioDrawerProps {
  open: boolean;
  onClose: () => void;
  wedding: WeddingConfig;
  rsvps: RsvpRecord[];
  onChangeWedding: (next: WeddingConfig) => void;
  onUpdateRsvp: (id: string, patch: Partial<RsvpRecord>) => void;
  onResetDefault: () => void;
  onApplyGuestPreview: (guest: GuestInvitation) => void;
  onApplyCulturePreset: (cultureId: CultureId, syncVenueAndEvents: boolean) => void;
}

type TabId = 'theme' | 'couple' | 'story' | 'events' | 'gallery' | 'venue' | 'links' | 'rsvps';

function readImageResized(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function StudioDrawer({
  open,
  onClose,
  wedding,
  rsvps,
  onChangeWedding,
  onUpdateRsvp,
  onResetDefault,
  onApplyGuestPreview,
  onApplyCulturePreset,
}: StudioDrawerProps) {
  const [tab, setTab] = useState<TabId>('theme');
  const [syncVenueAndEvents, setSyncVenueAndEvents] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const [library, setLibrary] = useState<WeddingConfig[]>(() => loadProjectsLibrary());
  const [projectNameInput, setProjectNameInput] = useState('');
  const [bulkInput, setBulkInput] = useState(
    'Kulkarni Family, Groom, 4, maharashtrian\nSharma Family, Bride, 3, royal-rajasthani\nIyer Family, Both, 2, south-indian',
  );
  const [bulkResults, setBulkResults] = useState<Array<{ name: string; url: string; wa: string }>>([]);

  const [gName, setGName] = useState('Deshpande Family');
  const [gSalutation, setGSalutation] = useState('With heartfelt warmth to');
  const [gSide, setGSide] = useState<GuestInvitation['side']>('Groom');
  const [gSeats, setGSeats] = useState(4);
  const [gCulture, setGCulture] = useState<CultureId>(wedding.culture);
  const [gLang, setGLang] = useState<'en' | 'script'>('en');
  const [gEvents, setGEvents] = useState<string[]>(wedding.events.map((e) => e.id));
  const [gNote, setGNote] = useState('We cannot wait to welcome your family for the celebration.');
  const [gRoom, setGRoom] = useState('Heritage Suites · Room 204');
  const [gLockView, setGLockView] = useState(true);
  const [gIncludeSnapshot, setGIncludeSnapshot] = useState(false);
  const [passSearch, setPassSearch] = useState('');
  const [qrUrl, setQrUrl] = useState('');

  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoCat, setNewPhotoCat] = useState<PhotoCategory>('Pre-Wedding');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setGCulture(wedding.culture);
    setGEvents(wedding.events.map((e) => e.id));
  }, [wedding.culture, wedding.events.length]);

  const draftGuest: GuestInvitation = useMemo(
    () => ({
      guestName: gName,
      salutation: gSalutation,
      side: gSide,
      seats: gSeats,
      allowedEventIds: gEvents.length > 0 ? gEvents : wedding.events.map((e) => e.id),
      personalNote: gNote,
      cultureOverride: gCulture,
      language: gLang,
      roomNumber: gRoom.trim() || undefined,
      lockGuestView: gLockView,
    }),
    [gName, gSalutation, gSide, gSeats, gEvents, gNote, gCulture, gLang, gRoom, gLockView, wedding.events],
  );

  const generatedLink = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return buildGuestShareUrl(draftGuest, wedding, gIncludeSnapshot);
  }, [draftGuest, wedding, gIncludeSnapshot]);

  useEffect(() => {
    if (!open || tab !== 'links' || !generatedLink) return;
    QRCode.toDataURL(generatedLink, {
      width: 240,
      margin: 1,
      color: { dark: '#1E1A16', light: '#FFFBF3' },
    })
      .then((u) => setQrUrl(u))
      .catch(() => setQrUrl(''));
  }, [open, tab, generatedLink]);

  if (!open) return null;

  const activePreset = CULTURE_PRESETS[wedding.culture];
  const activePalette = resolvePalette(activePreset, wedding.paletteOverrides);
  const waGreeting =
    gCulture === 'nikah-royal'
      ? 'Assalamu Alaikum'
      : gCulture === 'kerala-christian'
        ? 'Warm greetings'
        : 'Namaste';

  const updateColor = (
    key: 'bg' | 'surface' | 'surfaceAlt' | 'ink' | 'muted' | 'accent' | 'secondary' | 'gold' | 'twilightBg',
    val: string,
  ) => {
    onChangeWedding({
      ...wedding,
      paletteOverrides: { ...wedding.paletteOverrides, [key]: val },
    });
  };

  const addEvent = () => {
    const id = `ev-${Date.now().toString(36)}`;
    const nextEv: CeremonyEvent = {
      id,
      title: 'New Ceremony',
      subtitle: 'Custom Ritual',
      dateLabel: 'Sunday, 14 February 2027',
      isoDateTime: '2027-02-14T11:00:00+05:30',
      endIsoDateTime: '2027-02-14T13:30:00+05:30',
      timeLabel: '11:00 AM – 1:30 PM',
      venueName: wedding.mainVenueName,
      address: wedding.mainVenueAddress,
      mapUrl: wedding.mainVenueMapUrl,
      dressCode: 'Traditional Festive',
      description: 'Edit this ceremony description directly inside the Studio.',
      mood: 'day',
      image: activePreset.heroImage,
    };
    onChangeWedding({ ...wedding, events: [...wedding.events, nextEv] });
  };

  const updateEvent = (id: string, patch: Partial<CeremonyEvent>) => {
    onChangeWedding({
      ...wedding,
      events: wedding.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)),
    });
  };

  const removeEvent = (id: string) => {
    if (wedding.events.length <= 1) return;
    onChangeWedding({ ...wedding, events: wedding.events.filter((e) => e.id !== id) });
  };

  const addChapter = () => {
    const ch: LoveChapter = {
      id: `ch-${Date.now().toString(36)}`,
      year: '2026',
      title: 'New Chapter',
      narrative: 'Write a short memory or milestone for the couple story reel.',
      image: activePreset.secondaryImage,
    };
    onChangeWedding({ ...wedding, chapters: [...wedding.chapters, ch] });
  };

  const updateChapter = (id: string, patch: Partial<LoveChapter>) => {
    onChangeWedding({
      ...wedding,
      chapters: wedding.chapters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const removeChapter = (id: string) => {
    if (wedding.chapters.length <= 1) return;
    onChangeWedding({ ...wedding, chapters: wedding.chapters.filter((c) => c.id !== id) });
  };

  const addStay = () => {
    const s: StayRecommendation = {
      id: `stay-${Date.now().toString(36)}`,
      name: 'New Hotel / Villa',
      distance: '10 min drive',
      rateNote: 'Add family booking code',
      phone: '+91 00 0000 0000',
      mapUrl: wedding.mainVenueMapUrl,
    };
    onChangeWedding({ ...wedding, stays: [...wedding.stays, s] });
  };

  const addContact = () => {
    const c: FamilyContact = {
      id: `cnt-${Date.now().toString(36)}`,
      role: 'Family Coordinator',
      name: 'Coordinator Name',
      phone: '+91 98000 00000',
      side: 'Hospitality',
    };
    onChangeWedding({ ...wedding, contacts: [...wedding.contacts, c] });
  };

  const addPhotoFromUrl = () => {
    if (!newPhotoUrl.trim()) return;
    const item: GalleryPhoto = {
      id: `photo-${Date.now().toString(36)}`,
      src: newPhotoUrl.trim(),
      title: newPhotoTitle.trim() || 'Wedding Moment',
      caption: newPhotoCaption.trim() || 'Added via Customization Studio.',
      category: newPhotoCat,
      aspect: 'landscape',
    };
    onChangeWedding({ ...wedding, photos: [item, ...wedding.photos] });
    setNewPhotoUrl('');
    setNewPhotoTitle('');
    setNewPhotoCaption('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageResized(file);
      const item: GalleryPhoto = {
        id: `photo-${Date.now().toString(36)}`,
        src: dataUrl,
        title: newPhotoTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
        caption: newPhotoCaption.trim() || 'Uploaded photograph.',
        category: newPhotoCat,
        aspect: 'landscape',
      };
      onChangeWedding({ ...wedding, photos: [item, ...wedding.photos] });
      setNewPhotoTitle('');
      setNewPhotoCaption('');
    } catch {
      // ignore invalid image
    }
    e.target.value = '';
  };

  const handleBackdropUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'heroImageOverride' | 'twilightImageOverride',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageResized(file, 1400, 0.8);
      onChangeWedding({ ...wedding, [field]: dataUrl });
    } catch {
      // ignore
    }
    e.target.value = '';
  };

  const handleVideoFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'heroVideoUrl' | 'twilightVideoUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChangeWedding({ ...wedding, [field]: URL.createObjectURL(file) });
  };

  const handleSaveToLibrary = () => {
    const label =
      projectNameInput.trim() ||
      `${wedding.groomFirstName} & ${wedding.brideFirstName} (${activePreset.name.split(' · ')[0]})`;
    const saved: WeddingConfig = {
      ...wedding,
      id: `proj-${Date.now().toString(36)}`,
      projectTitle: label,
    };
    const next = [saved, ...library];
    setLibrary(next);
    saveProjectsLibrary(next);
    setProjectNameInput('');
    setImportStatus(`Saved "${label}" to project library.`);
    window.setTimeout(() => setImportStatus(''), 2600);
  };

  const handleDeleteProject = (id: string) => {
    const next = library.filter((p) => p.id !== id);
    setLibrary(next);
    saveProjectsLibrary(next);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as WeddingConfig;
        if (parsed && parsed.brideFirstName && parsed.groomFirstName && parsed.culture) {
          onChangeWedding({ ...wedding, ...parsed });
          setImportStatus('Project configuration imported!');
        } else {
          setImportStatus('Invalid JSON schema.');
        }
      } catch {
        setImportStatus('Could not parse JSON file.');
      }
      window.setTimeout(() => setImportStatus(''), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const generateBulkLinks = () => {
    const lines = bulkInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const out = lines.map((line) => {
      const [nameRaw, sideRaw, seatsRaw, cultureRaw] = line.split(',').map((s) => s.trim());
      const side: GuestInvitation['side'] =
        sideRaw === 'Bride' || sideRaw === 'Groom' || sideRaw === 'Both' ? sideRaw : 'Both';
      const culture =
        cultureRaw && cultureRaw in CULTURE_PRESETS
          ? (cultureRaw as CultureId)
          : wedding.culture;
      const g: GuestInvitation = {
        guestName: nameRaw || 'Honoured Family',
        salutation: 'With heartfelt warmth to',
        side,
        seats: Math.max(1, Number.parseInt(seatsRaw || '4', 10) || 4),
        allowedEventIds: wedding.events.map((ev) => ev.id),
        personalNote: '',
        cultureOverride: culture,
        language: 'en',
      };
      const url = buildGuestShareUrl(g, wedding, false);
      const prefix =
        culture === 'nikah-royal'
          ? 'Assalamu Alaikum'
          : culture === 'kerala-christian'
            ? 'Warm greetings'
            : 'Namaste';
      return {
        name: g.guestName,
        url,
        wa: buildWhatsAppShareUrl(
          g.guestName,
          url,
          `${wedding.groomFirstName} & ${wedding.brideFirstName}`,
          prefix,
        ),
      };
    });
    setBulkResults(out);
  };

  const confirmedRsvps = rsvps.filter((r) => r.attending === 'yes');
  const declinedRsvps = rsvps.filter((r) => r.attending === 'no');
  const totalSeats = confirmedRsvps.reduce((sum, r) => sum + r.guestCount, 0);
  const pickupCount = confirmedRsvps.filter((r) => r.needsPickup).length;
  const eventHeadcounts = wedding.events.map((ev) => ({
    title: ev.title,
    seats: confirmedRsvps
      .filter((r) => r.eventIds.includes(ev.id))
      .reduce((sum, r) => sum + r.guestCount, 0),
  }));
  const dietaryCounts = confirmedRsvps.reduce<Record<string, number>>((acc, r) => {
    acc[r.dietary] = (acc[r.dietary] || 0) + r.guestCount;
    return acc;
  }, {});

  const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'theme', label: 'Theme & BG', icon: Palette },
    { id: 'couple', label: 'Couple', icon: Users },
    { id: 'story', label: 'Story', icon: BookOpen },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'gallery', label: 'Media', icon: ImageIcon },
    { id: 'venue', label: 'Destination', icon: MapPin },
    { id: 'links', label: 'Guest Links', icon: Link2 },
    { id: 'rsvps', label: 'RSVPs & Library', icon: BarChart3 },
  ];

  const inputClass =
    'w-full min-h-[42px] px-3.5 rounded-xl hairline-box text-sm bg-[var(--bg)] text-[var(--ink)]';

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end no-print"
      style={{ backgroundColor: 'rgba(20, 16, 12, 0.45)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Utsav Reel Customization Studio"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full flex flex-col float-shadow"
        style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-6 py-4 hairline-b flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
              Indian Wedding Studio · v4.0
            </p>
            <h2 className="font-display text-2xl font-medium">
              Customize every color, background &amp; ritual
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full hairline-box flex items-center justify-center cursor-pointer hover:opacity-80"
            aria-label="Close Customization Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Tab rail — clean wrapped 2x4 symmetric grid, zero clipping */}
        <nav className="px-5 py-3 hairline-b grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="min-h-[38px] px-2.5 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                    : { color: 'var(--muted)', border: '1px solid var(--line)' }
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'theme' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-medium">8 Indian Heritage Presets</h3>
                <label className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncVenueAndEvents}
                    onChange={(e) => setSyncVenueAndEvents(e.target.checked)}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Sync city, venue, shuttle, packing notes, events &amp; swatches on switch
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CULTURE_LIST.map((preset) => {
                  const selected = wedding.culture === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onApplyCulturePreset(preset.id, syncVenueAndEvents)}
                      className="text-left p-4 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-2 h-full"
                      style={{
                        backgroundColor: preset.palette.bg,
                        color: preset.palette.ink,
                        border: selected
                          ? `2px solid ${preset.palette.accent}`
                          : '1px solid rgba(30,26,22,0.14)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-indic text-xs" style={{ color: preset.palette.accent }}>
                          {preset.scriptLabel}
                        </span>
                        <div className="flex -space-x-1">
                          {[preset.palette.accent, preset.palette.secondary, preset.palette.gold].map(
                            (hex) => (
                              <span
                                key={hex}
                                className="w-3.5 h-3.5 rounded-full border border-white/80"
                                style={{ backgroundColor: hex }}
                              />
                            ),
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="font-display text-lg font-medium leading-tight">
                          {preset.name}
                        </p>
                        <p className="text-[11px] opacity-70 mt-0.5">
                          {preset.defaultCityLabel} · {preset.motifName}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Full 9-Token Palette Customizer */}
              <div className="pt-5 hairline-t space-y-4">
                <label className="space-y-1 text-xs block">
                  <span>Custom Tradition / Community Label (optional)</span>
                  <input
                    className={inputClass}
                    placeholder="e.g., Sindhi · Konkani · Odia · Kashmiri Pandit"
                    value={wedding.customCultureLabel}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, customCultureLabel: e.target.value })
                    }
                  />
                </label>

                <h4 className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Complete Palette (Background to Text)
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'bg', label: 'Background' },
                      { key: 'surface', label: 'Card Surface' },
                      { key: 'surfaceAlt', label: 'Alt Band' },
                      { key: 'ink', label: 'Heading Ink' },
                      { key: 'muted', label: 'Body Muted' },
                      { key: 'accent', label: 'Primary' },
                      { key: 'secondary', label: 'Secondary' },
                      { key: 'gold', label: 'Zari Gold' },
                      { key: 'twilightBg', label: 'Night Film' },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex flex-col items-center gap-1.5 text-[11px] cursor-pointer"
                    >
                      <input
                        type="color"
                        value={activePalette[item.key]}
                        onChange={(e) => updateColor(item.key, e.target.value)}
                        className="w-11 h-9 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <span style={{ color: 'var(--muted)' }}>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Full Background Texture, Hero Backdrop, Font Pair, Envelope */}
              <div className="pt-5 hairline-t space-y-4">
                <h4 className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Background Texture, Hero &amp; Typography
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span>Paper / Surface Texture</span>
                    <select
                      className={inputClass}
                      value={wedding.bgTexture}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, bgTexture: e.target.value as BgTextureMode })
                      }
                    >
                      <option value="paper">Cotton-Rag Paper Grain</option>
                      <option value="silk">Woven Zari Silk Sheen</option>
                      <option value="clean">Clean Editorial Flat</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span>Hero Background Mode</span>
                    <select
                      className={inputClass}
                      value={wedding.heroBgMode}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, heroBgMode: e.target.value as HeroBgMode })
                      }
                    >
                      <option value="glow">Sunlit Golden Glow</option>
                      <option value="photo">Soft Full-Bleed Photo</option>
                      <option value="video">Looping Pre-Wedding Video</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span>Display Font Pairing</span>
                    <select
                      className={inputClass}
                      value={wedding.fontPair}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, fontPair: e.target.value as FontPairMode })
                      }
                    >
                      <option value="royal-serif">Royal Serif (Cormorant + Indic)</option>
                      <option value="editorial-italic">Modern Editorial (Instrument Serif)</option>
                      <option value="heritage-classic">Classic Manuscript (Georgia)</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span>Envelope Curtain Style</span>
                    <select
                      className={inputClass}
                      value={wedding.envelopeStyle}
                      onChange={(e) =>
                        onChangeWedding({
                          ...wedding,
                          envelopeStyle: e.target.value as EnvelopeStyleMode,
                        })
                      }
                    >
                      <option value="ivory-gold">Ivory Cotton &amp; Gold Foil</option>
                      <option value="accent-velvet">Deep Royal Velvet Surround</option>
                      <option value="minimal-linen">Minimalist Linen Card</option>
                    </select>
                  </label>
                </div>

                {wedding.heroBgMode !== 'glow' && (
                  <label className="space-y-1 text-xs block">
                    <span>
                      Hero Backdrop Opacity: {Math.round(wedding.heroBgOpacity * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0.08}
                      max={0.55}
                      step={0.02}
                      value={wedding.heroBgOpacity}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, heroBgOpacity: Number(e.target.value) })
                      }
                      className="w-full"
                      style={{ accentColor: 'var(--accent)' }}
                    />
                  </label>
                )}
              </div>

              {/* Editable Dress Swatches */}
              <div className="pt-5 hairline-t space-y-3">
                <h4 className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Dress-Code Swatches
                </h4>
                <div className="space-y-2">
                  {wedding.dressSwatches.map((sw, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sw.hex}
                        onChange={(e) => {
                          const next = [...wedding.dressSwatches];
                          next[idx] = { ...sw, hex: e.target.value };
                          onChangeWedding({ ...wedding, dressSwatches: next });
                        }}
                        className="w-10 h-10 rounded-lg border-0 bg-transparent shrink-0"
                      />
                      <input
                        className={inputClass}
                        value={sw.name}
                        onChange={(e) => {
                          const next = [...wedding.dressSwatches];
                          next[idx] = { ...sw, name: e.target.value };
                          onChangeWedding({ ...wedding, dressSwatches: next });
                        }}
                      />
                      <input
                        className={inputClass}
                        value={sw.note}
                        onChange={(e) => {
                          const next = [...wedding.dressSwatches];
                          next[idx] = { ...sw, note: e.target.value };
                          onChangeWedding({ ...wedding, dressSwatches: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 hairline-t space-y-3">
                <label className="flex items-center gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wedding.enableEnvelopeReveal}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, enableEnvelopeReveal: e.target.checked })
                    }
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Show wax-seal envelope curtain on arrival
                </label>
                <label className="flex items-center gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wedding.showScriptToggle}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, showScriptToggle: e.target.checked })
                    }
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Show regional Indian script toggle in header
                </label>
                <label className="flex items-center gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wedding.showFloatingRsvpBar}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, showFloatingRsvpBar: e.target.checked })
                    }
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Show floating mobile quick-action dock (Events · Map · RSVP)
                </label>
              </div>
            </div>
          )}

          {tab === 'couple' && (
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-medium">Couple, Families &amp; Film</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 text-xs">
                  <span>Groom First Name</span>
                  <input
                    className={inputClass}
                    value={wedding.groomFirstName}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, groomFirstName: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>Bride First Name</span>
                  <input
                    className={inputClass}
                    value={wedding.brideFirstName}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, brideFirstName: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>Groom Full Name</span>
                  <input
                    className={inputClass}
                    value={wedding.groomFullName}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, groomFullName: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>Bride Full Name</span>
                  <input
                    className={inputClass}
                    value={wedding.brideFullName}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, brideFullName: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>Groom’s Parents</span>
                  <input
                    className={inputClass}
                    value={wedding.groomParents}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, groomParents: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>Bride’s Parents</span>
                  <input
                    className={inputClass}
                    value={wedding.brideParents}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, brideParents: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>Muhurat Date &amp; Time (ISO)</span>
                  <input
                    className={inputClass}
                    value={wedding.weddingDateIso}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, weddingDateIso: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>City, State</span>
                  <input
                    className={inputClass}
                    value={wedding.cityLabel}
                    onChange={(e) => onChangeWedding({ ...wedding, cityLabel: e.target.value })}
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>Sacred Opening / Shloka</span>
                  <input
                    className={inputClass}
                    dir={activePreset.isRtl ? 'rtl' : 'ltr'}
                    value={wedding.sacredOpening}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, sacredOpening: e.target.value })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>Wedding Hashtag</span>
                  <input
                    className={inputClass}
                    value={wedding.hashtag}
                    onChange={(e) => onChangeWedding({ ...wedding, hashtag: e.target.value })}
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span>RSVP Deadline</span>
                  <input
                    className={inputClass}
                    value={wedding.rsvpDeadlineLabel}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, rsvpDeadlineLabel: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="pt-4 hairline-t space-y-3">
                <h4 className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Smart Indian Wording Composer
                </h4>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  1-click tone rewrite tailored to {activePreset.name.split(' · ')[0]} tradition — updates your Story quote instantly.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'traditional', label: 'Traditional & Elders-First' },
                      { id: 'poetic', label: 'Royal Poetic' },
                      { id: 'minimal', label: 'Warm Minimalist' },
                      { id: 'hinglish', label: 'Joyful Hinglish' },
                    ] as Array<{ id: WordingTone; label: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        const out = composeIndianWording(
                          item.id,
                          wedding.culture,
                          `${wedding.groomFirstName} & ${wedding.brideFirstName}`,
                          wedding.mainVenueName,
                        );
                        onChangeWedding({ ...wedding, storyQuote: out.storyQuote });
                        setGNote(out.whatsappBody.slice(0, 120));
                        setImportStatus(`Applied "${item.label}" wording!`);
                        window.setTimeout(() => setImportStatus(''), 2200);
                      }}
                      className="min-h-[40px] px-3 rounded-xl hairline-box text-xs font-medium cursor-pointer bg-[var(--bg)] hover:opacity-85"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {importStatus && (
                  <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                    {importStatus}
                  </p>
                )}
              </div>

              <div className="pt-4 hairline-t space-y-3">
                <h4 className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Background Video &amp; Backdrop Overrides
                </h4>
                <label className="space-y-1 text-xs block">
                  <span>Hero Pre-Wedding Video URL (MP4 / WebM)</span>
                  <input
                    className={inputClass}
                    placeholder="https://.../prewedding-loop.mp4"
                    value={wedding.heroVideoUrl}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, heroVideoUrl: e.target.value, heroBgMode: 'video' })
                    }
                  />
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={(e) => handleVideoFileSelect(e, 'heroVideoUrl')}
                  className="text-xs"
                />
                <label className="space-y-1 text-xs block pt-2">
                  <span>Sangeet Twilight Film URL (MP4 / WebM)</span>
                  <input
                    className={inputClass}
                    placeholder="https://.../sangeet-loop.mp4"
                    value={wedding.twilightVideoUrl}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, twilightVideoUrl: e.target.value })
                    }
                  />
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={(e) => handleVideoFileSelect(e, 'twilightVideoUrl')}
                  className="text-xs"
                />
              </div>
            </div>
          )}

          {tab === 'story' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-medium">Story Reel &amp; Quote</h3>
                <button
                  type="button"
                  onClick={addChapter}
                  className="min-h-[38px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Chapter
                </button>
              </div>
              <label className="space-y-1 text-xs block">
                <span>Featured Pull Quote</span>
                <textarea
                  rows={2}
                  className="w-full p-3 rounded-xl hairline-box text-sm bg-[var(--bg)]"
                  value={wedding.storyQuote}
                  onChange={(e) => onChangeWedding({ ...wedding, storyQuote: e.target.value })}
                />
              </label>
              {wedding.chapters.map((ch) => (
                <div
                  key={ch.id}
                  className="p-4 rounded-2xl hairline-box space-y-2.5 bg-[var(--bg)]"
                >
                  <div className="flex items-center justify-between">
                    <input
                      className="w-24 min-h-[36px] px-3 rounded-lg hairline-box text-xs bg-[var(--surface)]"
                      value={ch.year}
                      onChange={(e) => updateChapter(ch.id, { year: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => removeChapter(ch.id)}
                      className="text-xs cursor-pointer"
                      style={{ color: 'var(--secondary)' }}
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    className={inputClass}
                    value={ch.title}
                    onChange={(e) => updateChapter(ch.id, { title: e.target.value })}
                  />
                  <textarea
                    rows={2}
                    className="w-full p-3 rounded-xl hairline-box text-xs bg-[var(--surface)]"
                    value={ch.narrative}
                    onChange={(e) => updateChapter(ch.id, { narrative: e.target.value })}
                  />
                  <input
                    className={inputClass}
                    value={ch.image}
                    onChange={(e) => updateChapter(ch.id, { image: e.target.value })}
                    placeholder="Chapter image URL"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'events' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-medium">Ceremonies</h3>
                <button
                  type="button"
                  onClick={addEvent}
                  className="min-h-[40px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Event
                </button>
              </div>
              {wedding.events.map((ev, i) => (
                <div
                  key={ev.id}
                  className="p-4 rounded-2xl hairline-box space-y-3 bg-[var(--bg)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                      Event 0{i + 1} · {ev.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEvent(ev.id)}
                      className="text-xs inline-flex items-center gap-1 cursor-pointer opacity-70 hover:opacity-100"
                      style={{ color: 'var(--secondary)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      className={inputClass}
                      value={ev.title}
                      onChange={(e) => updateEvent(ev.id, { title: e.target.value })}
                      placeholder="Title"
                    />
                    <input
                      className={inputClass}
                      value={ev.subtitle}
                      onChange={(e) => updateEvent(ev.id, { subtitle: e.target.value })}
                      placeholder="Subtitle / Script"
                    />
                    <input
                      className={inputClass}
                      value={ev.dateLabel}
                      onChange={(e) => updateEvent(ev.id, { dateLabel: e.target.value })}
                      placeholder="Date label"
                    />
                    <input
                      className={inputClass}
                      value={ev.timeLabel}
                      onChange={(e) => updateEvent(ev.id, { timeLabel: e.target.value })}
                      placeholder="Time label"
                    />
                    <input
                      className={inputClass}
                      value={ev.venueName}
                      onChange={(e) => updateEvent(ev.id, { venueName: e.target.value })}
                      placeholder="Venue name"
                    />
                    <input
                      className={inputClass}
                      value={ev.dressCode}
                      onChange={(e) => updateEvent(ev.id, { dressCode: e.target.value })}
                      placeholder="Dress code"
                    />
                    <input
                      className={`${inputClass} sm:col-span-2`}
                      value={ev.image || ''}
                      onChange={(e) => updateEvent(ev.id, { image: e.target.value })}
                      placeholder="Event photo URL (optional)"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'gallery' && (
            <div className="space-y-5">
              <h3 className="font-display text-2xl font-medium">Photoshoot &amp; Backdrop Media</h3>

              <div className="p-4 rounded-2xl hairline-box space-y-3 bg-[var(--bg)]">
                <p className="text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
                  Custom Hero &amp; Twilight Backdrops
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span>Hero Arch Photo URL / Upload</span>
                    <input
                      className={inputClass}
                      placeholder="Leave empty for preset arch"
                      value={wedding.heroImageOverride}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, heroImageOverride: e.target.value })
                      }
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleBackdropUpload(e, 'heroImageOverride')}
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Twilight Banner Photo URL / Upload</span>
                    <input
                      className={inputClass}
                      placeholder="Leave empty for preset banner"
                      value={wedding.twilightImageOverride}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, twilightImageOverride: e.target.value })
                      }
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleBackdropUpload(e, 'twilightImageOverride')}
                    />
                  </label>
                </div>
              </div>

              <div className="p-4 rounded-2xl hairline-box space-y-3 bg-[var(--bg)]">
                <p className="text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
                  Add Gallery Photograph
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    className={inputClass}
                    value={newPhotoTitle}
                    onChange={(e) => setNewPhotoTitle(e.target.value)}
                    placeholder="Photo title"
                  />
                  <select
                    className={inputClass}
                    value={newPhotoCat}
                    onChange={(e) => setNewPhotoCat(e.target.value as PhotoCategory)}
                  >
                    <option value="Pre-Wedding">Pre-Wedding</option>
                    <option value="Ceremony">Ceremony</option>
                    <option value="Portraits">Portraits</option>
                    <option value="Venue">Venue</option>
                  </select>
                  <input
                    className={`${inputClass} sm:col-span-2`}
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    placeholder="Short caption"
                  />
                  <input
                    className={`${inputClass} sm:col-span-2`}
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="Paste image URL (https://...)"
                  />
                </div>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={addPhotoFromUrl}
                    className="min-h-[40px] px-4 rounded-full text-xs font-medium cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    Add via URL
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 hairline-box cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photo
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {wedding.photos.map((p) => (
                  <div key={p.id} className="rounded-xl overflow-hidden hairline-box bg-[var(--bg)]">
                    <img src={p.src} alt={p.title} className="w-full h-28 object-cover" />
                    <div className="p-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium truncate">{p.title}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeWedding({
                            ...wedding,
                            photos: wedding.photos.filter((item) => item.id !== p.id),
                          })
                        }
                        className="text-xs cursor-pointer opacity-70 hover:opacity-100"
                        style={{ color: 'var(--secondary)' }}
                        aria-label={`Remove ${p.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'venue' && (
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-medium">Destination, Shuttle &amp; Stays</h3>
              <label className="space-y-1 text-xs block">
                <span>Main Venue Name</span>
                <input
                  className={inputClass}
                  value={wedding.mainVenueName}
                  onChange={(e) => onChangeWedding({ ...wedding, mainVenueName: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-xs block">
                <span>Address</span>
                <input
                  className={inputClass}
                  value={wedding.mainVenueAddress}
                  onChange={(e) =>
                    onChangeWedding({ ...wedding, mainVenueAddress: e.target.value })
                  }
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs block">
                  <span>Latitude</span>
                  <input
                    type="number"
                    step="0.0001"
                    className={inputClass}
                    value={wedding.mainVenueCoords.lat}
                    onChange={(e) =>
                      onChangeWedding({
                        ...wedding,
                        mainVenueCoords: {
                          ...wedding.mainVenueCoords,
                          lat: Number(e.target.value) || 0,
                        },
                      })
                    }
                  />
                </label>
                <label className="space-y-1 text-xs block">
                  <span>Longitude</span>
                  <input
                    type="number"
                    step="0.0001"
                    className={inputClass}
                    value={wedding.mainVenueCoords.lng}
                    onChange={(e) =>
                      onChangeWedding({
                        ...wedding,
                        mainVenueCoords: {
                          ...wedding.mainVenueCoords,
                          lng: Number(e.target.value) || 0,
                        },
                      })
                    }
                  />
                </label>
              </div>
              <label className="space-y-1 text-xs block">
                <span>Google Maps Link</span>
                <input
                  className={inputClass}
                  value={wedding.mainVenueMapUrl}
                  onChange={(e) => onChangeWedding({ ...wedding, mainVenueMapUrl: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-xs block">
                <span>Airport Note</span>
                <input
                  className={inputClass}
                  value={wedding.airportNote}
                  onChange={(e) => onChangeWedding({ ...wedding, airportNote: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-xs block">
                <span>Rail / Road Note</span>
                <input
                  className={inputClass}
                  value={wedding.railNote}
                  onChange={(e) => onChangeWedding({ ...wedding, railNote: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-xs block">
                <span>Shuttle &amp; Pickups Schedule</span>
                <input
                  className={inputClass}
                  value={wedding.shuttleSchedule}
                  onChange={(e) =>
                    onChangeWedding({ ...wedding, shuttleSchedule: e.target.value })
                  }
                />
              </label>
              <label className="space-y-1 text-xs block">
                <span>Weather &amp; Packing Checklist</span>
                <textarea
                  rows={2}
                  className="w-full p-3 rounded-xl hairline-box text-sm bg-[var(--bg)]"
                  value={wedding.packingNote}
                  onChange={(e) => onChangeWedding({ ...wedding, packingNote: e.target.value })}
                />
              </label>

              <div className="pt-4 hairline-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                    Nearby Stays
                  </span>
                  <button type="button" onClick={addStay} className="text-xs underline cursor-pointer">
                    + Add Stay
                  </button>
                </div>
                {wedding.stays.map((st, i) => (
                  <div key={st.id} className="grid grid-cols-2 gap-2 p-3 rounded-xl hairline-box bg-[var(--bg)]">
                    <input
                      className={inputClass}
                      value={st.name}
                      onChange={(e) => {
                        const next = [...wedding.stays];
                        next[i] = { ...st, name: e.target.value };
                        onChangeWedding({ ...wedding, stays: next });
                      }}
                    />
                    <input
                      className={inputClass}
                      value={st.distance}
                      onChange={(e) => {
                        const next = [...wedding.stays];
                        next[i] = { ...st, distance: e.target.value };
                        onChangeWedding({ ...wedding, stays: next });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="pt-4 hairline-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                    Family Hospitality Contacts
                  </span>
                  <button type="button" onClick={addContact} className="text-xs underline cursor-pointer">
                    + Add Contact
                  </button>
                </div>
                {wedding.contacts.map((ct, i) => (
                  <div key={ct.id} className="grid grid-cols-2 gap-2 p-3 rounded-xl hairline-box bg-[var(--bg)]">
                    <input
                      className={inputClass}
                      value={ct.name}
                      onChange={(e) => {
                        const next = [...wedding.contacts];
                        next[i] = { ...ct, name: e.target.value };
                        onChangeWedding({ ...wedding, contacts: next });
                      }}
                    />
                    <input
                      className={inputClass}
                      value={ct.phone}
                      onChange={(e) => {
                        const next = [...wedding.contacts];
                        next[i] = { ...ct, phone: e.target.value };
                        onChangeWedding({ ...wedding, contacts: next });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="pt-4 hairline-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                    Guest FAQ Accordion
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeWedding({
                        ...wedding,
                        faqs: [
                          ...wedding.faqs,
                          { id: `faq-${Date.now().toString(36)}`, question: 'New Guest Question?', answer: 'Add a clear helpful answer.' },
                        ],
                      })
                    }
                    className="text-xs underline cursor-pointer"
                  >
                    + Add FAQ
                  </button>
                </div>
                {wedding.faqs.map((fq, i) => (
                  <div key={fq.id} className="p-3 rounded-xl hairline-box bg-[var(--bg)] space-y-2">
                    <input
                      className={inputClass}
                      value={fq.question}
                      onChange={(e) => {
                        const next = [...wedding.faqs];
                        next[i] = { ...fq, question: e.target.value };
                        onChangeWedding({ ...wedding, faqs: next });
                      }}
                    />
                    <input
                      className={inputClass}
                      value={fq.answer}
                      onChange={(e) => {
                        const next = [...wedding.faqs];
                        next[i] = { ...fq, answer: e.target.value };
                        onChangeWedding({ ...wedding, faqs: next });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="pt-4 hairline-t space-y-3">
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wedding.showGiftSection}
                    onChange={(e) =>
                      onChangeWedding({ ...wedding, showGiftSection: e.target.checked })
                    }
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Show optional Shagun / Blessings UPI note
                </label>
                {wedding.showGiftSection && (
                  <label className="space-y-1 text-xs block">
                    <span>UPI ID</span>
                    <input
                      className={inputClass}
                      value={wedding.giftUpiId}
                      onChange={(e) =>
                        onChangeWedding({ ...wedding, giftUpiId: e.target.value })
                      }
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {tab === 'links' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-2xl font-medium">
                  Personalized Family Link &amp; QR Generator
                </h3>
                <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--muted)' }}>
                  Generate custom links for each relative with their name, seat limit, invited
                  ceremonies, regional language script, and Indian cultural theme.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs sm:col-span-2 block">
                  <span>Guest / Family Name</span>
                  <input
                    className={inputClass}
                    value={gName}
                    onChange={(e) => setGName(e.target.value)}
                  />
                </label>
                <label className="space-y-1 text-xs block">
                  <span>Salutation</span>
                  <input
                    className={inputClass}
                    value={gSalutation}
                    onChange={(e) => setGSalutation(e.target.value)}
                  />
                </label>
                <label className="space-y-1 text-xs block">
                  <span>Side &amp; Max Seats</span>
                  <div className="flex gap-2">
                    <select
                      className={inputClass}
                      value={gSide}
                      onChange={(e) => setGSide(e.target.value as GuestInvitation['side'])}
                    >
                      <option value="Groom">Groom</option>
                      <option value="Bride">Bride</option>
                      <option value="Both">Both</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      className="w-20 min-h-[42px] px-3 rounded-xl hairline-box text-sm bg-[var(--bg)]"
                      value={gSeats}
                      onChange={(e) => setGSeats(Number(e.target.value) || 2)}
                    />
                  </div>
                </label>
                <label className="space-y-1 text-xs block">
                  <span>Indian Culture Theme for This Link</span>
                  <select
                    className={inputClass}
                    value={gCulture}
                    onChange={(e) => setGCulture(e.target.value as CultureId)}
                  >
                    {CULTURE_LIST.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs block">
                  <span>Default Language</span>
                  <select
                    className={inputClass}
                    value={gLang}
                    onChange={(e) => setGLang(e.target.value as 'en' | 'script')}
                  >
                    <option value="en">English</option>
                    <option value="script">
                      Regional Script ({CULTURE_PRESETS[gCulture].scriptLabel})
                    </option>
                  </select>
                </label>
                <div className="sm:col-span-2 space-y-1.5">
                  <span className="text-xs block">Ceremonies visible on this link</span>
                  <div className="flex flex-wrap gap-2">
                    {wedding.events.map((ev) => {
                      const on = gEvents.includes(ev.id);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() =>
                            setGEvents((prev) =>
                              prev.includes(ev.id)
                                ? prev.filter((x) => x !== ev.id)
                                : [...prev, ev.id],
                            )
                          }
                          className="min-h-[36px] px-3 rounded-full text-xs cursor-pointer"
                          style={
                            on
                              ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                              : { border: '1px solid var(--line)', color: 'var(--muted)' }
                          }
                        >
                          {ev.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>Personal Welcome Note</span>
                  <input
                    className={inputClass}
                    value={gNote}
                    onChange={(e) => setGNote(e.target.value)}
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span>Assigned Hotel / Room Number (optional)</span>
                  <input
                    className={inputClass}
                    placeholder="e.g., Heritage Suites · Room 204"
                    value={gRoom}
                    onChange={(e) => setGRoom(e.target.value)}
                  />
                </label>
                <label className="flex items-center gap-2 text-xs sm:col-span-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gLockView}
                    onChange={(e) => setGLockView(e.target.checked)}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Pure Guest Mode (hide Customize bar &amp; theme switcher for invited relatives)
                </label>
                <label className="flex items-center gap-2 text-xs sm:col-span-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gIncludeSnapshot}
                    onChange={(e) => setGIncludeSnapshot(e.target.checked)}
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  Embed compact couple/venue snapshot in link (portable across devices)
                </label>
              </div>

              <div className="p-4 rounded-2xl hairline-box flex flex-col sm:flex-row gap-4 items-center bg-[var(--bg)]">
                {qrUrl && (
                  <img
                    src={qrUrl}
                    alt="Personalized Invite QR"
                    className="w-28 h-28 rounded-xl hairline-box bg-[#FFFBF3] p-1.5 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-2.5 w-full">
                  <p className="text-[11px] font-mono break-words [overflow-wrap:anywhere] p-2.5 rounded-lg hairline-box bg-[var(--surface)] leading-relaxed">
                    {generatedLink}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(generatedLink);
                        setCopiedLink(true);
                        window.setTimeout(() => setCopiedLink(false), 1800);
                      }}
                      className="min-h-[40px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedLink ? 'Copied!' : 'Copy Link'}
                    </button>
                    <a
                      href={buildWhatsAppShareUrl(
                        draftGuest.guestName,
                        generatedLink,
                        `${wedding.groomFirstName} & ${wedding.brideFirstName}`,
                        waGreeting,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[40px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 hairline-box bg-[var(--surface)]"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    {qrUrl && (
                      <a
                        href={qrUrl}
                        download={`${gName.toLowerCase().replace(/\s+/g, '-')}-invite-qr.png`}
                        className="min-h-[40px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 hairline-box bg-[var(--surface)]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        QR PNG
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onApplyGuestPreview(draftGuest);
                        onClose();
                      }}
                      className="min-h-[40px] px-3.5 rounded-full text-xs underline underline-offset-4 cursor-pointer"
                    >
                      Preview Live
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl hairline-box space-y-2" style={{ backgroundColor: '#EEF5EF' }}>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#225C3E] font-medium">
                  WhatsApp Share Preview
                </p>
                <div className="rounded-xl bg-white p-3.5 shadow-sm text-xs text-[#1E1A16] space-y-1.5">
                  <p className="font-medium">
                    {waGreeting} {draftGuest.guestName},
                  </p>
                  <p className="opacity-80 leading-relaxed">
                    We joyfully invite you and your family ({draftGuest.seats} seats ·{' '}
                    {CULTURE_PRESETS[gCulture].name.split(' · ')[0]}) to celebrate the wedding of{' '}
                    {wedding.groomFirstName} &amp; {wedding.brideFirstName}.
                  </p>
                  <p className="text-[#0E5A4C] truncate font-mono text-[10px]">
                    {generatedLink}
                  </p>
                </div>
              </div>

              <div className="pt-5 hairline-t space-y-3">
                <h4 className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Bulk Family Link Generator
                </h4>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  One family per line: <code>Name, Side, Seats, CultureID</code>
                </p>
                <textarea
                  rows={3}
                  className="w-full p-3 rounded-xl hairline-box text-xs font-mono bg-[var(--bg)]"
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={generateBulkLinks}
                  className="min-h-[40px] px-4 rounded-full text-xs font-medium hairline-box bg-[var(--surface)] cursor-pointer"
                >
                  Generate Family Links
                </button>
                {bulkResults.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto pt-1">
                    {bulkResults.map((row) => (
                      <div
                        key={row.name}
                        className="p-2.5 rounded-xl hairline-box flex items-center justify-between gap-2 text-xs bg-[var(--bg)]"
                      >
                        <span className="font-medium truncate">{row.name}</span>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void navigator.clipboard?.writeText(row.url)}
                            className="underline cursor-pointer"
                            style={{ color: 'var(--accent)' }}
                          >
                            Copy URL
                          </button>
                          <a href={row.wa} target="_blank" rel="noreferrer" className="underline">
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'rsvps' && (
            <div className="space-y-6">
              <h3 className="font-display text-2xl font-medium">
                RSVP Analytics, Webhook &amp; Projects Library
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Confirmed', val: confirmedRsvps.length },
                  { label: 'Total Plates', val: totalSeats },
                  { label: 'Declined', val: declinedRsvps.length },
                  { label: 'Pickups', val: pickupCount },
                ].map((stat) => (
                  <div key={stat.label} className="p-4 rounded-2xl hairline-box bg-[var(--bg)]">
                    <p className="font-display text-3xl tabular-nums font-medium">{stat.val}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl hairline-box bg-[var(--bg)] space-y-2.5">
                <p className="text-xs uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                  Plates Needed Per Ceremony
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {eventHeadcounts.map((eh) => (
                    <div key={eh.title} className="flex items-center justify-between py-1 hairline-b">
                      <span className="truncate pr-2">{eh.title}</span>
                      <strong className="tabular-nums">{eh.seats}</strong>
                    </div>
                  ))}
                </div>
                {Object.keys(dietaryCounts).length > 0 && (
                  <p className="text-[11px] pt-1" style={{ color: 'var(--muted)' }}>
                    Dietary:{' '}
                    {Object.entries(dietaryCounts)
                      .map(([k, v]) => `${k} (${v})`)
                      .join(' · ')}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs block font-medium">
                  Live RSVP Sync Webhook (Formspree / Google Sheets Apps Script)
                </label>
                <input
                  className={inputClass}
                  placeholder="https://formspree.io/f/your-id"
                  value={wedding.rsvpWebhookUrl}
                  onChange={(e) =>
                    onChangeWedding({ ...wedding, rsvpWebhookUrl: e.target.value })
                  }
                />
              </div>

              <div className="pt-4 hairline-t space-y-3">
                <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  Saved Weddings Library
                </p>
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    placeholder="e.g., Rohan's Wedding — Udaipur"
                    value={projectNameInput}
                    onChange={(e) => setProjectNameInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleSaveToLibrary}
                    className="min-h-[42px] px-4 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    Save Copy
                  </button>
                </div>
                {library.length > 0 && (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {library.map((proj) => (
                      <div
                        key={proj.id}
                        className="p-2.5 rounded-xl hairline-box bg-[var(--bg)] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium truncate">{proj.projectTitle}</p>
                          <p className="opacity-70">{CULTURE_PRESETS[proj.culture].name}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onChangeWedding(proj)}
                            className="underline cursor-pointer"
                            style={{ color: 'var(--accent)' }}
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.id)}
                            className="underline cursor-pointer"
                            style={{ color: 'var(--secondary)' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => exportRsvpsCsv(rsvps)}
                  className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  Export RSVPs CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportJsonDownload(
                      wedding,
                      `${wedding.groomFirstName.toLowerCase()}-${wedding.brideFirstName.toLowerCase()}-config.json`,
                    )
                  }
                  className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 hairline-box cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Project JSON
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 hairline-box cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import Project JSON
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportJson}
                />
                <button
                  type="button"
                  onClick={onResetDefault}
                  className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 hairline-box cursor-pointer"
                  style={{ color: 'var(--secondary)' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo
                </button>
              </div>
              {importStatus && (
                <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  {importStatus}
                </p>
              )}

              {rsvps.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                      Wedding-Day Gate Check-In &amp; Rooms
                    </p>
                    <span className="text-[11px] tabular-nums" style={{ color: 'var(--muted)' }}>
                      Checked In: {rsvps.filter((x) => x.checkedIn).length} / {confirmedRsvps.length}
                    </span>
                  </div>
                  <input
                    className={inputClass}
                    placeholder="Search guest name or Pass ID (e.g., UR-AM-...)"
                    value={passSearch}
                    onChange={(e) => setPassSearch(e.target.value)}
                  />
                  <div className="divide-y hairline-t hairline-b" style={{ borderColor: 'var(--line)' }}>
                    {rsvps
                      .filter(
                        (r) =>
                          !passSearch.trim() ||
                          r.guestName.toLowerCase().includes(passSearch.toLowerCase()) ||
                          r.passCode.toLowerCase().includes(passSearch.toLowerCase()),
                      )
                      .map((r) => (
                        <div key={r.id} className="py-3 space-y-2 text-sm">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="font-medium">{r.guestName}</p>
                              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                                {r.passCode} ·{' '}
                                {r.attending === 'yes' ? `${r.guestCount} guests · ${r.dietary}` : 'Declined'}
                              </p>
                            </div>
                            {r.attending === 'yes' && (
                              <button
                                type="button"
                                onClick={() => onUpdateRsvp(r.id, { checkedIn: !r.checkedIn })}
                                className="min-h-[34px] px-3 rounded-full text-xs font-medium cursor-pointer"
                                style={
                                  r.checkedIn
                                    ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                                    : { border: '1px solid var(--line)', color: 'var(--ink)' }
                                }
                              >
                                {r.checkedIn ? 'Checked In ✓' : 'Check In'}
                              </button>
                            )}
                          </div>
                          {r.attending === 'yes' && (
                            <input
                              className="w-full min-h-[36px] px-3 rounded-lg hairline-box text-xs bg-[var(--bg)]"
                              placeholder="Assign hotel room (e.g., Suite 302)"
                              value={r.roomAssigned || ''}
                              onChange={(e) => onUpdateRsvp(r.id, { roomAssigned: e.target.value })}
                            />
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
