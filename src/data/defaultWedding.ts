import type { BlessingItem, WeddingConfig } from '../types';
import { CULTURE_PRESETS } from './cultures';

const DEFAULT_CULTURE = CULTURE_PRESETS.maharashtrian;

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  id: 'sample-aarav-meera',
  projectTitle: 'Aarav & Meera — Indian Wedding Celebration',
  culture: 'maharashtrian',
  customCultureLabel: '',
  paletteOverrides: {},
  bgTexture: 'paper',
  heroBgMode: 'glow',
  heroBgOpacity: 0.22,
  fontPair: 'royal-serif',
  envelopeStyle: 'ivory-gold',
  showFloatingRsvpBar: true,
  brideFirstName: 'Meera',
  brideFullName: 'Meera Deshmukh',
  brideParents: 'Mrs. Sunanda & Mr. Vijay Deshmukh',
  brideGrandparents: 'Blessings of Late Smt. Kamalabai & Shri Narayanrao Deshmukh',
  groomFirstName: 'Aarav',
  groomFullName: 'Aarav Kulkarni',
  groomParents: 'Mrs. Madhuri & Mr. Rajesh Kulkarni',
  groomGrandparents: 'Blessings of Smt. Savitribai & Shri Harihar Kulkarni',
  weddingDateIso: '2027-02-13T11:18:00+05:30',
  cityLabel: DEFAULT_CULTURE.defaultCityLabel,
  sacredOpening: DEFAULT_CULTURE.sacredOpening,
  sacredTranslation: DEFAULT_CULTURE.sacredTranslation,
  headlineOverride: '',
  storyQuote:
    'Some introductions feel like meeting an old melody again — quiet at first, then impossible to imagine life without.',
  heroVideoUrl: '',
  twilightVideoUrl: '',
  heroImageOverride: '',
  secondaryImageOverride: '',
  twilightImageOverride: '',
  mainVenueName: DEFAULT_CULTURE.defaultVenueName,
  mainVenueAddress: DEFAULT_CULTURE.defaultVenueAddress,
  mainVenueCoords: DEFAULT_CULTURE.defaultCoords,
  mainVenueMapUrl: DEFAULT_CULTURE.defaultMapUrl,
  airportNote: DEFAULT_CULTURE.defaultAirportNote,
  railNote: DEFAULT_CULTURE.defaultRailNote,
  weatherNote: DEFAULT_CULTURE.defaultWeatherNote,
  shuttleSchedule: DEFAULT_CULTURE.defaultShuttleSchedule,
  packingNote: DEFAULT_CULTURE.defaultPackingNote,
  giftNote:
    'Your warmth, laughter, and aashirwad are the only gift we hope for. For relatives unable to attend, a Shagun UPI handle is shared optionally below.',
  giftUpiId: 'example@upi',
  showGiftSection: false,
  hashtag: '#AaravWedsMeera',
  rsvpDeadlineLabel: '20 January 2027',
  rsvpWebhookUrl: '',
  enableEnvelopeReveal: true,
  enableAudioDefault: false,
  showScriptToggle: true,
  events: DEFAULT_CULTURE.defaultEvents,
  dressSwatches: DEFAULT_CULTURE.dressSwatches,
  chapters: [
    {
      id: 'ch-1',
      year: '2022',
      title: 'A Monsoon Coffee',
      narrative:
        'A mutual friend’s book launch turned into a three-hour conversation about architecture, timeless songs, and escaping the rain.',
      image: './assets/maharashtrian-ceremony.jpg',
    },
    {
      id: 'ch-2',
      year: '2024',
      title: 'Families Across Two Courtyards',
      narrative:
        'What began as quiet weekend drives turned into Sunday lunches filled with laughter, warm coffee, and shared traditions.',
      image: './assets/couple-golden-hour.jpg',
    },
    {
      id: 'ch-3',
      year: '2026',
      title: 'The Golden Hour Promise',
      narrative:
        'Beneath carved sandstone arches with both families’ blessings in mind, they chose a lifetime of building home together.',
      image: './assets/hero-palace-courtyard.jpg',
    },
  ],
  photos: [
    {
      id: 'p-1',
      src: './assets/couple-golden-hour.jpg',
      title: 'Beneath the Courtyard Arches',
      caption: 'Golden-hour pre-wedding walk captured on warm film.',
      category: 'Pre-Wedding',
      aspect: 'portrait',
    },
    {
      id: 'p-2',
      src: './assets/hero-palace-courtyard.jpg',
      title: 'Heritage Courtyard Morning',
      caption: 'Hand-strung florals and sandstone arches welcoming arriving families.',
      category: 'Venue',
      aspect: 'landscape',
    },
    {
      id: 'p-3',
      src: './assets/maharashtrian-ceremony.jpg',
      title: 'Sacred Ceremony Glow',
      caption: 'Traditional floral mandap and timeless heirloom silk.',
      category: 'Ceremony',
      aspect: 'landscape',
    },
    {
      id: 'p-4',
      src: './assets/ritual-details.jpg',
      title: 'Haldi & Morning Blessings',
      caption: 'Turmeric, kumkum, and joyful family laughter.',
      category: 'Ceremony',
      aspect: 'portrait',
    },
    {
      id: 'p-5',
      src: './assets/sangeet-twilight.jpg',
      title: 'Lantern Courtyard at Dusk',
      caption: 'Warm twilight lamps lit ahead of the evening celebration.',
      category: 'Venue',
      aspect: 'landscape',
    },
    {
      id: 'p-6',
      src: './assets/south-indian-temple.jpg',
      title: 'Garlands & Heritage Silk',
      caption: 'Replace anytime with your couple photoshoot inside the Studio.',
      category: 'Portraits',
      aspect: 'landscape',
    },
  ],
  stays: [
    {
      id: 's-1',
      name: 'The Courtyard Heritage Suites',
      distance: '4 min walk (350 m)',
      rateNote: 'Family block code: WEDDING27 (replace in Studio)',
      phone: '+91 20 0000 0101',
      mapUrl: 'https://maps.google.com/?q=Koregaon+Park+Pune',
    },
    {
      id: 's-2',
      name: 'Banyan Residence Inn',
      distance: '8 min drive (2.4 km)',
      rateNote: 'Shuttle service runs every 30 min from 9:00 AM',
      phone: '+91 20 0000 0102',
      mapUrl: 'https://maps.google.com/?q=Bund+Garden+Pune',
    },
    {
      id: 's-3',
      name: 'Heritage Boutique Villa',
      distance: '12 min drive (4.1 km)',
      rateNote: 'Ideal for elders & visiting families',
      phone: '+91 20 0000 0103',
      mapUrl: 'https://maps.google.com/?q=Kalyani+Nagar+Pune',
    },
  ],
  contacts: [
    {
      id: 'c-1',
      role: 'Groom’s Family Coordinator',
      name: 'Rohan Kulkarni (Brother)',
      phone: '+91 98000 00001',
      side: 'Groom',
    },
    {
      id: 'c-2',
      role: 'Bride’s Family Coordinator',
      name: 'Ananya Deshmukh (Sister)',
      phone: '+91 98000 00002',
      side: 'Bride',
    },
    {
      id: 'c-3',
      role: 'Guest Pickups & Hotel Desk',
      name: 'Hospitality Concierge',
      phone: '+91 98000 00003',
      side: 'Hospitality',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'Are Jain, Satvik & kids-friendly meals available?',
      answer:
        'Yes. Separate Jain and pure Satvik counters run at every function, alongside mild-spice options for children and elders. Select your preference inside the RSVP form.',
    },
    {
      id: 'faq-2',
      question: 'Is valet parking & hotel shuttle service complimentary?',
      answer:
        'Complimentary valet parking is available at the North Gate, and AC shuttles loop between partner hotels every 30 minutes before each ceremony.',
    },
    {
      id: 'faq-3',
      question: 'Are children and older family members comfortably accommodated?',
      answer:
        'Of course — the courtyard features step-free ramp access, shaded seating for elders, golf carts from parking, and a dedicated quiet lounge indoors.',
    },
    {
      id: 'faq-4',
      question: 'When should outstation guests plan to arrive?',
      answer:
        'We recommend arriving by Friday morning to settle into your hotel before Haldi. Please share your train or flight number in RSVP for airport/station pickup.',
    },
  ],
};

export const SEED_BLESSINGS: BlessingItem[] = [
  {
    id: 'b-1',
    author: 'Family Elders (Sample)',
    relation: 'Replace in Studio',
    message:
      'May every morning bring you laughter over warm chai, and every year deepen the quiet kindness between you two.',
    createdAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'b-2',
    author: 'Close Friends (Sample)',
    relation: 'Guestbook Note',
    message:
      'Counting down the days to dance at the Sangeet and bless both families together.',
    createdAt: '2026-12-14T15:30:00Z',
  },
];
