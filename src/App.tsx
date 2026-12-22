import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Volume2,
  VolumeX,
  SlidersHorizontal,
  ArrowDown,
  Printer,
  Share2,
  Sparkles,
  Check,
  Copy,
  Play,
  Square,
  Calendar,
  MapPin,
  Film,
} from 'lucide-react';
import type {
  BlessingItem,
  CultureId,
  GuestInvitation,
  RsvpRecord,
  WeddingConfig,
} from './types';
import { CULTURE_LIST, CULTURE_PRESETS, resolvePalette } from './data/cultures';
import { getUiStrings } from './data/i18n';
import { DEFAULT_WEDDING_CONFIG, SEED_BLESSINGS } from './data/defaultWedding';
import {
  clearWeddingConfig,
  loadBlessings,
  loadRsvps,
  loadWeddingConfig,
  saveBlessings,
  saveRsvps,
  saveWeddingConfig,
} from './lib/storage';
import { buildGuestShareUrl, parseInviteFromUrl } from './lib/urlConfig';
import { sharedAudioEngine } from './lib/audioEngine';
import { EnvelopeCurtain } from './components/EnvelopeCurtain';
import { HeroScene3D } from './components/HeroScene3D';
import { CountdownBar } from './components/CountdownBar';
import { StoryCinema } from './components/StoryCinema';
import { EventsTimeline } from './components/EventsTimeline';
import { PhotoFilmstripGallery } from './components/PhotoFilmstripGallery';
import { VenueGuide } from './components/VenueGuide';
import { GuestFaqSection } from './components/GuestFaqSection';
import { RsvpSection } from './components/RsvpSection';
import { ReelCardModal } from './components/ReelCardModal';
import { StudioDrawer } from './components/StudioDrawer';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [wedding, setWedding] = useState<WeddingConfig>(() => {
    const stored = loadWeddingConfig(DEFAULT_WEDDING_CONFIG);
    if (!(stored.culture in CULTURE_PRESETS)) {
      stored.culture = 'maharashtrian';
    }
    const parsed = parseInviteFromUrl(stored.events.map((e) => e.id));
    if (parsed.weddingPatch) {
      const nextCulture =
        parsed.cultureFromUrl || parsed.weddingPatch.culture || stored.culture;
      const preset = CULTURE_PRESETS[nextCulture] || CULTURE_PRESETS.maharashtrian;
      return {
        ...stored,
        ...parsed.weddingPatch,
        culture: nextCulture,
        cityLabel: parsed.weddingPatch.cityLabel || preset.defaultCityLabel,
        mainVenueName: parsed.weddingPatch.mainVenueName || preset.defaultVenueName,
      };
    }
    if (parsed.cultureFromUrl && parsed.cultureFromUrl in CULTURE_PRESETS) {
      const p = CULTURE_PRESETS[parsed.cultureFromUrl];
      return {
        ...stored,
        culture: parsed.cultureFromUrl,
        cityLabel: p.defaultCityLabel,
        mainVenueName: p.defaultVenueName,
        mainVenueAddress: p.defaultVenueAddress,
        mainVenueCoords: p.defaultCoords,
        mainVenueMapUrl: p.defaultMapUrl,
        airportNote: p.defaultAirportNote,
        railNote: p.defaultRailNote,
        weatherNote: p.defaultWeatherNote,
        shuttleSchedule: p.defaultShuttleSchedule,
        packingNote: p.defaultPackingNote,
        sacredOpening: p.sacredOpening,
        sacredTranslation: p.sacredTranslation,
        dressSwatches: p.dressSwatches,
        events: p.defaultEvents,
      };
    }
    return stored;
  });

  const [guest, setGuest] = useState<GuestInvitation | null>(() => {
    const parsed = parseInviteFromUrl(DEFAULT_WEDDING_CONFIG.events.map((e) => e.id));
    return parsed.guest;
  });

  const [rsvps, setRsvps] = useState<RsvpRecord[]>(() => loadRsvps());
  const [blessings, setBlessings] = useState<BlessingItem[]>(() => loadBlessings(SEED_BLESSINGS));
  const [curtainOpen, setCurtainOpen] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === 'direct') return false;
    return wedding.enableEnvelopeReveal;
  });
  const [studioOpen, setStudioOpen] = useState(false);
  const [reelModalOpen, setReelModalOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [reelPlaying, setReelPlaying] = useState(false);
  const [showMobileDock, setShowMobileDock] = useState(false);
  const [language, setLanguage] = useState<'en' | 'script'>(() => {
    const parsed = parseInviteFromUrl(DEFAULT_WEDDING_CONFIG.events.map((e) => e.id));
    return parsed.langFromUrl || parsed.guest?.language || 'en';
  });
  const [copiedQuick, setCopiedQuick] = useState(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const heroScrollProgress = useRef(0);
  const reelRafRef = useRef<number>(0);

  const activeCulture = CULTURE_PRESETS[wedding.culture] || CULTURE_PRESETS.maharashtrian;
  const activePalette = useMemo(
    () => resolvePalette(activeCulture, wedding.paletteOverrides),
    [activeCulture, wedding.paletteOverrides],
  );
  const strings = useMemo(
    () => getUiStrings(wedding.culture, language),
    [wedding.culture, language],
  );

  const resolvedFontDisplay = useMemo(() => {
    if (wedding.fontPair === 'editorial-italic') {
      return `"Instrument Serif", ${activeCulture.fontIndic}`;
    }
    if (wedding.fontPair === 'heritage-classic') {
      return `Georgia, "Times New Roman", ${activeCulture.fontIndic}`;
    }
    return activeCulture.fontDisplay;
  }, [wedding.fontPair, activeCulture.fontDisplay, activeCulture.fontIndic]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg', activePalette.bg);
    root.style.setProperty('--surface', activePalette.surface);
    root.style.setProperty('--surface-alt', activePalette.surfaceAlt);
    root.style.setProperty('--ink', activePalette.ink);
    root.style.setProperty('--muted', activePalette.muted);
    root.style.setProperty('--line', activePalette.line);
    root.style.setProperty('--accent', activePalette.accent);
    root.style.setProperty('--accent-soft', activePalette.accentSoft);
    root.style.setProperty('--secondary', activePalette.secondary);
    root.style.setProperty('--gold', activePalette.gold);
    root.style.setProperty('--twilight-bg', activePalette.twilightBg);
    root.style.setProperty('--twilight-ink', activePalette.twilightInk);
    root.style.setProperty('--on-accent', activePalette.onAccent);
    root.style.setProperty('--font-display', resolvedFontDisplay);
    root.style.setProperty('--font-indic', activeCulture.fontIndic);
    document.title = `${wedding.groomFirstName} & ${wedding.brideFirstName} — Utsav Reel`;
    sharedAudioEngine.configure(activeCulture.audioBaseHz, activeCulture.audioIntervals);
  }, [activePalette, activeCulture, resolvedFontDisplay, wedding.groomFirstName, wedding.brideFirstName]);

  useEffect(() => {
    saveWeddingConfig(wedding);
  }, [wedding]);

  useEffect(() => {
    const onScroll = () => setShowMobileDock(window.scrollY > 260);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = heroSectionRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          heroScrollProgress.current = self.progress;
        },
      });

      gsap.from('.hero-reveal-item', {
        y: 16,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, el);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [curtainOpen]);

  useEffect(() => {
    if (!reelPlaying) {
      cancelAnimationFrame(reelRafRef.current);
      return;
    }
    const stopOnUserInput = () => setReelPlaying(false);
    window.addEventListener('wheel', stopOnUserInput, { passive: true, once: true });
    window.addEventListener('touchstart', stopOnUserInput, { passive: true, once: true });

    let lastTs = performance.now();
    const step = (now: number) => {
      const dt = Math.min(48, now - lastTs);
      lastTs = now;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const nextY = window.scrollY + dt * 0.14;
      if (nextY >= maxY - 4) {
        setReelPlaying(false);
        return;
      }
      window.scrollTo(0, nextY);
      reelRafRef.current = requestAnimationFrame(step);
    };
    reelRafRef.current = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(reelRafRef.current);
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
    };
  }, [reelPlaying]);

  const handleToggleReel = () => {
    if (!reelPlaying) {
      if (window.scrollY > document.documentElement.scrollHeight - window.innerHeight - 100) {
        window.scrollTo(0, 0);
      }
      setReelPlaying(true);
    } else {
      setReelPlaying(false);
    }
  };

  const handleEnterFromCurtain = (enableSound: boolean) => {
    setCurtainOpen(false);
    sharedAudioEngine.playChime();
    if (enableSound) {
      setAudioOn(sharedAudioEngine.start());
    }
  };

  const handleToggleAudio = () => setAudioOn(sharedAudioEngine.toggle());

  const applyCulturePreset = (id: CultureId, syncVenueAndEvents: boolean) => {
    const preset = CULTURE_PRESETS[id];
    setWedding((prev) => ({
      ...prev,
      culture: id,
      paletteOverrides: {},
      sacredOpening: preset.sacredOpening,
      sacredTranslation: preset.sacredTranslation,
      dressSwatches: preset.dressSwatches,
      ...(syncVenueAndEvents
        ? {
            cityLabel: preset.defaultCityLabel,
            mainVenueName: preset.defaultVenueName,
            mainVenueAddress: preset.defaultVenueAddress,
            mainVenueCoords: preset.defaultCoords,
            mainVenueMapUrl: preset.defaultMapUrl,
            airportNote: preset.defaultAirportNote,
            railNote: preset.defaultRailNote,
            weatherNote: preset.defaultWeatherNote,
            shuttleSchedule: preset.defaultShuttleSchedule,
            packingNote: preset.defaultPackingNote,
            events: preset.defaultEvents,
          }
        : {}),
    }));
  };

  const handleAddRsvp = (record: RsvpRecord) => {
    setRsvps((prev) => {
      const next = [record, ...prev];
      saveRsvps(next);
      return next;
    });
  };

  const handleUpdateRsvp = (id: string, patch: Partial<RsvpRecord>) => {
    setRsvps((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, ...patch } : r));
      saveRsvps(next);
      return next;
    });
  };

  const handleAddBlessing = (item: BlessingItem) => {
    setBlessings((prev) => {
      const next = [item, ...prev];
      saveBlessings(next);
      return next;
    });
  };

  const handleResetDefault = () => {
    clearWeddingConfig();
    setWedding(DEFAULT_WEDDING_CONFIG);
    setGuest(null);
  };

  const handleApplyGuestPreview = (g: GuestInvitation) => {
    setGuest(g);
    setLanguage(g.language);
    if (g.cultureOverride) applyCulturePreset(g.cultureOverride, true);
    setCurtainOpen(true);
  };

  const handleCopyShareLink = () => {
    const url = guest
      ? buildGuestShareUrl(guest, wedding, false)
      : window.location.href.split('?')[0] + `?culture=${wedding.culture}`;
    void navigator.clipboard?.writeText(url);
    setCopiedQuick(true);
    window.setTimeout(() => setCopiedQuick(false), 1800);
  };

  const isGuestLocked = Boolean(guest?.lockGuestView);
  const heroArchImage = wedding.heroImageOverride || activeCulture.heroImage;
  const twilightImage = wedding.twilightImageOverride || activeCulture.twilightImage;
  const cultureTitleDisplay = wedding.customCultureLabel || activeCulture.name;
  const isScriptRtl = language === 'script' && Boolean(activeCulture.isRtl);
  const textureClass =
    wedding.bgTexture === 'silk'
      ? 'silk-texture'
      : wedding.bgTexture === 'clean'
        ? 'clean-texture'
        : 'paper-grain';

  return (
    <div className={`min-h-screen ${textureClass} relative pb-16 sm:pb-0`} style={{ color: 'var(--ink)' }}>
      {curtainOpen && (
        <EnvelopeCurtain
          wedding={wedding}
          culture={activeCulture}
          guest={guest}
          onEnter={handleEnterFromCurtain}
        />
      )}

      <header
        className="sticky top-0 z-40 hairline-b backdrop-blur-md no-print"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 96%, transparent)' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] shrink-0"
          >
            {wedding.groomFirstName}{' '}
            <span style={{ color: 'var(--gold)' }}>&amp;</span>{' '}
            {wedding.brideFirstName}
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.14em]"
            style={{ color: 'var(--muted)' }}
            aria-label="Primary sections"
          >
            <a href="#story" className="hover:opacity-100 opacity-85 transition-opacity">
              {strings.navStory}
            </a>
            <a href="#events" className="hover:opacity-100 opacity-85 transition-opacity">
              {strings.navEvents}
            </a>
            <a href="#gallery" className="hover:opacity-100 opacity-85 transition-opacity">
              {strings.navGallery}
            </a>
            <a href="#venue" className="hover:opacity-100 opacity-85 transition-opacity">
              {strings.navVenue}
            </a>
            <a href="#rsvp" className="hover:opacity-100 opacity-85 transition-opacity">
              {strings.navRsvp}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleReel}
              className="min-h-[40px] px-3 rounded-full text-xs font-medium hairline-box cursor-pointer hover:opacity-80 hidden sm:inline-flex items-center gap-1.5"
              title="Auto-play cinema scroll tour"
            >
              {reelPlaying ? (
                <Square className="w-3 h-3" style={{ color: 'var(--secondary)' }} />
              ) : (
                <Play className="w-3 h-3" style={{ color: 'var(--accent)' }} />
              )}
              <span>{reelPlaying ? strings.stopReel : strings.watchReel}</span>
            </button>

            {wedding.showScriptToggle && (
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === 'en' ? 'script' : 'en'))}
                className="min-h-[40px] px-3 rounded-full text-xs font-medium hairline-box cursor-pointer hover:opacity-80 inline-flex items-center"
                title="Toggle Regional Indian Language"
              >
                {language === 'en' ? activeCulture.scriptLabel : 'EN'}
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleAudio}
              className="min-w-[40px] min-h-[40px] rounded-full hairline-box inline-flex items-center justify-center cursor-pointer hover:opacity-80"
              aria-label={audioOn ? 'Mute ambient music' : 'Play ambient music'}
            >
              {audioOn ? (
                <Volume2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              ) : (
                <VolumeX className="w-4 h-4" style={{ color: 'var(--muted)' }} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setReelModalOpen(true)}
              className="min-h-[40px] px-3 rounded-full text-xs font-medium hairline-box cursor-pointer hover:opacity-80 hidden md:inline-flex items-center gap-1.5"
              title="Export 9:16 Video Status or E-Invite PNG"
            >
              <Film className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              <span>Export Card</span>
            </button>
            {!isGuestLocked && (
              <button
                type="button"
                onClick={() => setStudioOpen(true)}
                className="min-h-[40px] px-3.5 sm:px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{strings.customizeBtn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top">
        <section
          ref={heroSectionRef}
          className="relative min-h-[88vh] flex items-center overflow-hidden"
        >
          {/* Fully customizable hero background: glow / full-bleed photo / looping MP4/WebM video */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {wedding.heroBgMode === 'video' && wedding.heroVideoUrl ? (
              <>
                <video
                  src={wedding.heroVideoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  style={{ opacity: wedding.heroBgOpacity }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(100deg, var(--bg) 32%, color-mix(in srgb, var(--bg) 78%, transparent) 68%, color-mix(in srgb, var(--bg) 48%, transparent) 100%)',
                  }}
                />
              </>
            ) : wedding.heroBgMode === 'photo' ? (
              <>
                <img
                  src={heroArchImage}
                  alt=""
                  className="w-full h-full object-cover"
                  style={{ opacity: wedding.heroBgOpacity }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(100deg, var(--bg) 30%, color-mix(in srgb, var(--bg) 76%, transparent) 68%, color-mix(in srgb, var(--bg) 46%, transparent) 100%)',
                  }}
                />
              </>
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(ellipse at 76% 42%, color-mix(in srgb, var(--gold) 18%, transparent) 0%, color-mix(in srgb, var(--accent) 6%, transparent) 38%, transparent 70%)',
                }}
              />
            )}
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-14 sm:py-20 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            <div className="lg:col-span-7 space-y-6 sm:space-y-7">
              <div className="hero-reveal-item flex flex-wrap items-center gap-3">
                <span
                  dir={activeCulture.isRtl ? 'rtl' : 'ltr'}
                  className="font-indic text-sm sm:text-base tracking-wide"
                  style={{ color: 'var(--accent)' }}
                >
                  {wedding.sacredOpening || activeCulture.sacredOpening}
                </span>
                {guest && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Sparkles className="w-3 h-3" />
                    For {guest.guestName}
                  </span>
                )}
              </div>

              <div className="hero-reveal-item space-y-3" dir={isScriptRtl ? 'rtl' : 'ltr'}>
                <p
                  className="text-xs uppercase tracking-[0.2em]"
                  style={{ color: 'var(--muted)' }}
                >
                  {language === 'script'
                    ? `${activeCulture.greetingHeading} · ${wedding.cityLabel}`
                    : `${cultureTitleDisplay} · ${wedding.cityLabel}`}
                </p>
                <h1
                  className="font-display text-5xl sm:text-7xl lg:text-[84px] font-medium leading-[0.98] tracking-[-0.03em]"
                  style={{ color: 'var(--ink)' }}
                  dir="ltr"
                >
                  {wedding.groomFirstName}
                  <span
                    className="block sm:inline font-light italic mx-0 sm:mx-4"
                    style={{ color: 'var(--gold)' }}
                  >
                    &amp;
                  </span>
                  {wedding.brideFirstName}
                </h1>
              </div>

              <p
                className="hero-reveal-item text-base sm:text-lg leading-[1.65] max-w-xl"
                style={{ color: 'var(--muted)' }}
              >
                {activeCulture.inviteLine}{' '}
                <strong style={{ color: 'var(--ink)' }}>{wedding.groomFullName}</strong> and{' '}
                <strong style={{ color: 'var(--ink)' }}>{wedding.brideFullName}</strong>.
              </p>

              <div className="hero-reveal-item flex flex-wrap items-center gap-3 pt-1 no-print">
                <a
                  href="#rsvp"
                  className="min-h-[48px] px-7 py-3 rounded-full text-sm font-medium inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  {strings.confirmRsvp}
                </a>
                <a
                  href="#events"
                  className="min-h-[48px] px-6 py-3 rounded-full text-sm font-medium inline-flex items-center gap-2 hairline-box hover:opacity-80"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                >
                  {strings.viewCeremonies}
                  <ArrowDown className="w-4 h-4" />
                </a>
                {!isGuestLocked ? (
                  <button
                    type="button"
                    onClick={() => setStudioOpen(true)}
                    className="min-h-[48px] px-5 py-3 rounded-full text-sm underline underline-offset-4 cursor-pointer hover:opacity-80"
                    style={{ color: 'var(--ink)' }}
                  >
                    {strings.buildCustomLink}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReelModalOpen(true)}
                    className="min-h-[48px] px-5 py-3 rounded-full text-sm underline underline-offset-4 cursor-pointer hover:opacity-80"
                    style={{ color: 'var(--ink)' }}
                  >
                    Save E-Invite Card
                  </button>
                )}
              </div>

              {/* 8 Indian Heritage Cultural Presets (hidden in Pure Guest Mode) */}
              {!isGuestLocked && (
                <div className="hero-reveal-item pt-4 hairline-t max-w-2xl space-y-2.5 no-print">
                  <p
                    className="text-[11px] uppercase tracking-[0.2em]"
                    style={{ color: 'var(--muted)' }}
                  >
                    {strings.liveSwitcherLabel} (8)
                  </p>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                    {CULTURE_LIST.map((c) => {
                      const active = wedding.culture === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => applyCulturePreset(c.id, true)}
                          className="min-h-[34px] px-3 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
                          style={
                            active
                              ? {
                                  backgroundColor: c.palette.accent,
                                  color: c.palette.onAccent,
                                }
                              : {
                                  backgroundColor: 'var(--surface)',
                                  color: 'var(--ink)',
                                  border: '1px solid var(--line)',
                                }
                          }
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{
                              backgroundColor: active ? c.palette.gold : c.palette.accent,
                            }}
                          />
                          {c.name.split(' · ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[440px] h-[410px] sm:h-[470px] lg:h-[520px] flex items-center justify-center">
                <div
                  className="absolute inset-2 sm:inset-3 rounded-t-full overflow-hidden editorial-shadow hairline-box"
                  style={{ backgroundColor: 'var(--twilight-bg)' }}
                >
                  <img
                    src={heroArchImage}
                    alt={`${cultureTitleDisplay} architectural arch`}
                    className="w-full h-full object-cover opacity-80 transition-opacity duration-500"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 48%, rgba(28,20,14,0.18) 0%, rgba(22,16,12,0.58) 100%)',
                    }}
                  />
                </div>
                <div className="relative z-10 w-full h-full">
                  <HeroScene3D
                    sculpture={activeCulture.sculpture}
                    palette={activePalette}
                    scrollProgressRef={heroScrollProgress}
                  />
                </div>
              </div>
              <p
                className="mt-4 px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] whitespace-nowrap hairline-box"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--muted)',
                }}
              >
                3D Filigree · {activeCulture.motifName}
              </p>
            </div>
          </div>
        </section>

        <CountdownBar
          targetIso={wedding.weddingDateIso}
          events={
            guest
              ? wedding.events.filter((e) => guest.allowedEventIds.includes(e.id))
              : wedding.events
          }
          wedding={wedding}
          strings={strings}
        />

        <section className="py-16 sm:py-24 max-w-5xl mx-auto px-6 sm:px-10 text-center space-y-10">
          <div className="space-y-2">
            <p className="font-indic text-sm" style={{ color: 'var(--accent)' }}>
              {activeCulture.sacredTranslation}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.02em]">
              {strings.twoFamiliesHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 pt-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                {strings.groomFamilyLabel}
              </p>
              <p className="font-display text-3xl font-medium">{wedding.groomFullName}</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                Son of {wedding.groomParents}
              </p>
              <p className="text-xs italic" style={{ color: 'var(--muted)' }}>
                {wedding.groomGrandparents}
              </p>
            </div>

            <div className="space-y-2 md:border-l md:pl-12" style={{ borderColor: 'var(--line)' }}>
              <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                {strings.brideFamilyLabel}
              </p>
              <p className="font-display text-3xl font-medium">{wedding.brideFullName}</p>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                Daughter of {wedding.brideParents}
              </p>
              <p className="text-xs italic" style={{ color: 'var(--muted)' }}>
                {wedding.brideGrandparents}
              </p>
            </div>
          </div>
        </section>

        <StoryCinema
          chapters={wedding.chapters}
          storyQuote={wedding.storyQuote}
          twilightImage={twilightImage}
          twilightVideoUrl={wedding.twilightVideoUrl}
          strings={strings}
        />

        <EventsTimeline
          events={wedding.events}
          dressSwatches={wedding.dressSwatches}
          guest={guest}
          wedding={wedding}
          strings={strings}
        />

        <PhotoFilmstripGallery photos={wedding.photos} strings={strings} />

        <VenueGuide wedding={wedding} strings={strings} />

        <GuestFaqSection faqs={wedding.faqs} />

        <RsvpSection
          wedding={wedding}
          guest={guest}
          blessings={blessings}
          strings={strings}
          onSubmitRsvp={handleAddRsvp}
          onAddBlessing={handleAddBlessing}
        />
      </main>

      <footer
        className={`py-16 hairline-t ${textureClass}`}
        style={{ backgroundColor: 'var(--surface-alt)' }}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 flex flex-col md:flex-row items-center md:items-end justify-between gap-8">
          <div className="text-center md:text-left space-y-2">
            <p className="font-display text-3xl sm:text-4xl font-medium">
              {wedding.groomFirstName}{' '}
              <span style={{ color: 'var(--gold)' }}>&amp;</span>{' '}
              {wedding.brideFirstName}
            </p>
            <p className="text-sm italic max-w-md" style={{ color: 'var(--muted)' }}>
              {activeCulture.blessingsLine}
            </p>
            <p className="text-xs uppercase tracking-[0.2em] pt-2" style={{ color: 'var(--accent)' }}>
              {wedding.hashtag} · {wedding.cityLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 no-print">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-2 hairline-box cursor-pointer"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
            >
              {copiedQuick ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedQuick ? 'Link Copied' : strings.copyLink}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-2 hairline-box cursor-pointer"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
            >
              <Printer className="w-3.5 h-3.5" />
              {strings.printCard}
            </button>
            <button
              type="button"
              onClick={() => setReelModalOpen(true)}
              className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-2 hairline-box cursor-pointer"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
            >
              <Film className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              9:16 Video / PNG Card
            </button>
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="min-h-[42px] px-5 rounded-full text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Share2 className="w-3.5 h-3.5" />
              {isGuestLocked ? 'Host Studio' : strings.openStudioFooter}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Quick-Action Dock (shows after scrolling past hero so nothing overlaps!) */}
      {wedding.showFloatingRsvpBar && showMobileDock && (
        <nav
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 sm:hidden flex items-center gap-1 p-1.5 rounded-full float-shadow hairline-box no-print"
          style={{ backgroundColor: 'color-mix(in srgb, var(--surface) 94%, transparent)' }}
          aria-label="Mobile quick actions"
        >
          <a
            href="#events"
            className="min-h-[40px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5"
            style={{ color: 'var(--ink)' }}
          >
            <Calendar className="w-3.5 h-3.5" />
            {strings.navEvents}
          </a>
          <a
            href="#venue"
            className="min-h-[40px] px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5"
            style={{ color: 'var(--ink)' }}
          >
            <MapPin className="w-3.5 h-3.5" />
            {strings.navVenue}
          </a>
          <a
            href="#rsvp"
            className="min-h-[40px] px-4 rounded-full text-xs font-medium inline-flex items-center"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            {strings.navRsvp}
          </a>
        </nav>
      )}

      <ReelCardModal
        open={reelModalOpen}
        onClose={() => setReelModalOpen(false)}
        wedding={wedding}
        culture={activeCulture}
        palette={activePalette}
        guest={guest}
      />

      <StudioDrawer
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        wedding={wedding}
        rsvps={rsvps}
        onChangeWedding={setWedding}
        onUpdateRsvp={handleUpdateRsvp}
        onResetDefault={handleResetDefault}
        onApplyGuestPreview={handleApplyGuestPreview}
        onApplyCulturePreset={applyCulturePreset}
      />
    </div>
  );
}

export default App;
