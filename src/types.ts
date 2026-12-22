export type CultureId =
  | 'maharashtrian'
  | 'royal-rajasthani'
  | 'south-indian'
  | 'punjabi-north'
  | 'gujarati'
  | 'bengali'
  | 'nikah-royal'
  | 'kerala-christian';

export type SculptureKind =
  | 'toran-rings'
  | 'lotus-mandala'
  | 'temple-gopuram'
  | 'prism-bands'
  | 'mughal-arch';

export type PhotoCategory = 'Pre-Wedding' | 'Ceremony' | 'Portraits' | 'Venue';
export type BgTextureMode = 'paper' | 'silk' | 'clean';
export type HeroBgMode = 'glow' | 'photo' | 'video';
export type FontPairMode = 'royal-serif' | 'editorial-italic' | 'heritage-classic';
export type EnvelopeStyleMode = 'ivory-gold' | 'accent-velvet' | 'minimal-linen';

export interface PaletteTokens {
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  accentSoft: string;
  secondary: string;
  gold: string;
  twilightBg: string;
  twilightInk: string;
  onAccent: string;
}

export interface CulturePreset {
  id: CultureId;
  name: string;
  regionLabel: string;
  scriptCode: string;
  scriptLabel: string;
  isRtl?: boolean;
  sacredOpening: string;
  sacredTranslation: string;
  greetingHeading: string;
  inviteLine: string;
  blessingsLine: string;
  fontDisplay: string;
  fontIndic: string;
  sculpture: SculptureKind;
  audioBaseHz: number;
  audioIntervals: number[];
  palette: PaletteTokens;
  heroImage: string;
  secondaryImage: string;
  twilightImage: string;
  motifName: string;
  defaultCityLabel: string;
  defaultVenueName: string;
  defaultVenueAddress: string;
  defaultCoords: { lat: number; lng: number };
  defaultMapUrl: string;
  defaultAirportNote: string;
  defaultRailNote: string;
  defaultWeatherNote: string;
  defaultShuttleSchedule: string;
  defaultPackingNote: string;
  defaultEvents: CeremonyEvent[];
  dressSwatches: DressSwatch[];
}

export interface CeremonyEvent {
  id: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  isoDateTime: string;
  endIsoDateTime: string;
  timeLabel: string;
  venueName: string;
  address: string;
  mapUrl: string;
  dressCode: string;
  description: string;
  mood: 'day' | 'golden' | 'twilight';
  image?: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: PhotoCategory;
  aspect: 'landscape' | 'portrait';
}

export interface DressSwatch {
  name: string;
  hex: string;
  note: string;
}

export interface StayRecommendation {
  id: string;
  name: string;
  distance: string;
  rateNote: string;
  phone: string;
  mapUrl: string;
}

export interface FamilyContact {
  id: string;
  role: string;
  name: string;
  phone: string;
  side: 'Bride' | 'Groom' | 'Hospitality';
}

export interface LoveChapter {
  id: string;
  year: string;
  title: string;
  narrative: string;
  image: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface WeddingConfig {
  id: string;
  projectTitle: string;
  culture: CultureId;
  customCultureLabel: string;
  paletteOverrides: Partial<PaletteTokens>;
  bgTexture: BgTextureMode;
  heroBgMode: HeroBgMode;
  heroBgOpacity: number;
  fontPair: FontPairMode;
  envelopeStyle: EnvelopeStyleMode;
  showFloatingRsvpBar: boolean;
  brideFirstName: string;
  brideFullName: string;
  brideParents: string;
  brideGrandparents: string;
  groomFirstName: string;
  groomFullName: string;
  groomParents: string;
  groomGrandparents: string;
  weddingDateIso: string;
  cityLabel: string;
  sacredOpening: string;
  sacredTranslation: string;
  headlineOverride: string;
  storyQuote: string;
  heroVideoUrl: string;
  twilightVideoUrl: string;
  heroImageOverride: string;
  secondaryImageOverride: string;
  twilightImageOverride: string;
  mainVenueName: string;
  mainVenueAddress: string;
  mainVenueCoords: { lat: number; lng: number };
  mainVenueMapUrl: string;
  airportNote: string;
  railNote: string;
  weatherNote: string;
  shuttleSchedule: string;
  packingNote: string;
  giftNote: string;
  giftUpiId: string;
  showGiftSection: boolean;
  hashtag: string;
  rsvpDeadlineLabel: string;
  rsvpWebhookUrl: string;
  enableEnvelopeReveal: boolean;
  enableAudioDefault: boolean;
  showScriptToggle: boolean;
  events: CeremonyEvent[];
  chapters: LoveChapter[];
  photos: GalleryPhoto[];
  stays: StayRecommendation[];
  contacts: FamilyContact[];
  dressSwatches: DressSwatch[];
  faqs: FaqItem[];
}

export interface GuestInvitation {
  guestName: string;
  salutation: string;
  side: 'Groom' | 'Bride' | 'Both';
  seats: number;
  allowedEventIds: string[];
  personalNote: string;
  cultureOverride?: CultureId;
  language: 'en' | 'script';
  roomNumber?: string;
  lockGuestView?: boolean;
}

export interface RsvpRecord {
  id: string;
  passCode: string;
  guestName: string;
  phone: string;
  email: string;
  attending: 'yes' | 'no';
  guestCount: number;
  eventIds: string[];
  dietary: 'Satvik Veg' | 'Jain' | 'Regular Veg' | 'Vegan' | 'Halal' | 'Non-Veg' | 'Kids Friendly';
  arrivalNote: string;
  needsPickup: boolean;
  songRequest: string;
  blessingMessage: string;
  submittedAt: string;
  syncedToWebhook?: boolean;
  checkedIn?: boolean;
  roomAssigned?: string;
}

export interface BlessingItem {
  id: string;
  author: string;
  relation: string;
  message: string;
  createdAt: string;
}

export interface UiStrings {
  navStory: string;
  navEvents: string;
  navGallery: string;
  navVenue: string;
  navRsvp: string;
  customizeBtn: string;
  watchReel: string;
  stopReel: string;
  confirmRsvp: string;
  viewCeremonies: string;
  buildCustomLink: string;
  liveSwitcherLabel: string;
  countdownEyebrow: string;
  saveAllDates: string;
  googleCalendar: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  twoFamiliesHeading: string;
  groomFamilyLabel: string;
  brideFamilyLabel: string;
  storyEyebrow: string;
  twilightEyebrow: string;
  twilightHeading: string;
  eventsEyebrow: string;
  eventsHeading: string;
  addToCalendar: string;
  directions: string;
  attireLabel: string;
  stylePaletteEyebrow: string;
  stylePaletteHeading: string;
  galleryEyebrow: string;
  galleryHeading: string;
  venueEyebrow: string;
  venueHeading: string;
  byAir: string;
  byRail: string;
  weatherLabel: string;
  shuttleLabel: string;
  packingLabel: string;
  staysHeading: string;
  deskHeading: string;
  copyAddress: string;
  copiedAddress: string;
  openMaps: string;
  rsvpEyebrow: string;
  rsvpHeading: string;
  attendingYes: string;
  attendingNo: string;
  rsvpSubmitYes: string;
  rsvpSubmitNo: string;
  confirmedLabel: string;
  wishesReceived: string;
  blessingsEyebrow: string;
  blessingsHeading: string;
  leaveBlessing: string;
  postBlessing: string;
  printCard: string;
  copyLink: string;
  openStudioFooter: string;
}
