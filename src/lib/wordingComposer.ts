import type { CultureId } from '../types';

export type WordingTone = 'traditional' | 'poetic' | 'minimal' | 'hinglish';

export interface ComposedWording {
  tone: WordingTone;
  label: string;
  inviteLine: string;
  storyQuote: string;
  blessingsLine: string;
  whatsappGreeting: string;
  whatsappBody: string;
}

export function composeIndianWording(
  tone: WordingTone,
  culture: CultureId,
  coupleLabel: string,
  venueLabel: string,
): ComposedWording {
  const isNikah = culture === 'nikah-royal';
  const isChapel = culture === 'kerala-christian';

  if (tone === 'traditional') {
    const greeting = isNikah ? 'Assalamu Alaikum' : isChapel ? 'Warm greetings' : 'Namaste';
    return {
      tone,
      label: 'Traditional & Elders-First',
      inviteLine: isNikah
        ? 'With the grace of Almighty Allah and the heartfelt duas of our elders, our families humbly request your gracious presence at the Nikah & Walima of'
        : isChapel
          ? 'With gratitude to God and the love of our grandparents and parents, we respectfully solicit your prayers and presence at the marriage of'
          : 'With the divine blessings of our elders and family deities, we humbly request the honour of your auspicious presence and aashirwad at the wedding of',
      storyQuote:
        'A marriage joins not just two hearts, but two lineages, their stories, and the warmth of everyone who raised them.',
      blessingsLine: isNikah
        ? 'May peace, barakah, and enduring affection abide in their home forever.'
        : 'May your blessings guide them through every season with harmony, gratitude, and joy.',
      whatsappGreeting: greeting,
      whatsappBody: `With the blessings of our elders, we humbly invite you and your family to bless ${coupleLabel} at ${venueLabel}. Please tap below for schedules, directions & RSVP:`,
    };
  }

  if (tone === 'poetic') {
    return {
      tone,
      label: 'Royal Poetic',
      inviteLine:
        'Beneath sunlit courtyards, fragrant florals, and whispered prayers, two stories become one heirloom — come witness the union of',
      storyQuote:
        'Some introductions feel like meeting an old melody again — quiet at first, then impossible to imagine life without.',
      blessingsLine: 'Woven with silk, laughter, lantern light, and a lifetime of unhurried mornings.',
      whatsappGreeting: isNikah ? 'Assalamu Alaikum' : 'Warmest regards',
      whatsappBody: `The courtyard lanterns are being lit for ${coupleLabel} at ${venueLabel}. Open your bespoke 3D invitation to explore every ceremony, photo & RSVP:`,
    };
  }

  if (tone === 'minimal') {
    return {
      tone,
      label: 'Warm Minimalist',
      inviteLine:
        'Together with their families, we warmly invite you to gather, celebrate, and share the wedding weekend of',
      storyQuote: 'Two lives, one quiet promise — celebrated with the people who matter most.',
      blessingsLine: 'Simple, sunlit, and grateful for your company.',
      whatsappGreeting: isNikah ? 'Assalamu Alaikum' : 'Hello',
      whatsappBody: `You're invited to celebrate ${coupleLabel} at ${venueLabel}. View events, maps, and confirm your RSVP here:`,
    };
  }

  // Joyful Hinglish
  return {
    tone,
    label: 'Joyful Hinglish',
    inviteLine:
      'Dhol, laughter, endless chai, aur apno ka pyaar — hum dil se aapko invite karte hain to celebrate the shaadi of',
    storyQuote: 'Ek chhoti si mulaqat se shuru hui kahani, ab ban rahi hai zindagi bhar ka jashn.',
    blessingsLine: 'Aapki duayein, blessings aur dance floor pe full energy — bas wahi chahiye!',
    whatsappGreeting: isNikah ? 'Assalamu Alaikum' : 'Namaste ji',
    whatsappBody: `Shaadi ka jashn shuru hone wala hai! ${coupleLabel} are getting married at ${venueLabel}. Apna personalized 3D invite kholein, RSVP karein, aur taiyaari shuru karein:`,
  };
}
