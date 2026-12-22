# Utsav Reel — Design Brief & Architecture

## Design Brief (6-Line Studio Contract)
- **Audience & Feeling**: Relatives and close guests across generations — warm, ceremonial, sunlit awe that makes every family feel personally honored on opening their link.
- **Reference Register**: Paperless Post tactile stationery × Vogue India heritage editorial × Apple Keynote scroll-driven 3D motion.
- **Palette System**: 6 cultural silk-and-paper daylight palettes (default: Maharashtrian Paithani — Ivory `#FAF4E8`, Ink `#1E1A16`, Emerald `#0E5A4C`, Kumkum `#8B1E3F`, Zari `#B88A2C`). Twilight cinema chapter uses warm dusk slate `#1A1715` / `#13211E` with `#FAF4E8` ink.
- **Typography**: `Cormorant Garamond` / `Instrument Serif` display + `DM Sans` body + authentic Indic faces (`Noto Serif Devanagari`, `Noto Serif Tamil`, `Noto Serif Bengali`).
- **Hero Moment**: Interactive wax-seal personal folio opening onto an asymmetric sunlit courtyard stage with a real-time Three.js PBR ceremonial 3D sculpture driven by scroll and cursor parallax.
- **Deliberately Left Out**: Pitch-black gloom, neon purple gradients, repetitive 3-column icon-card grids, fake testimonials, or uneditable hard-coded names.

## Approaches Considered
1. **Static single-couple HTML invite**: Fast to code, zero customization, breaks the user's core goal of reusing it for every culture and project. Rejected.
2. **Multi-page SaaS backend (Next.js + Postgres)**: Overkill for sharing wedding invitations via WhatsApp; adds server hosting cost and login friction for relatives. Rejected.
3. **Zero-backend Vite + React + Three.js + GSAP Studio (Selected)**: Runs anywhere (static hosting / GitHub Pages / Vercel / offline local preview), supports live **JSON/URL-hash personalized guest links**, `localStorage` + `IndexedDB` photo/video persistence, `.ics` calendar export, real client-side QR codes, and printable E-card output with zero infrastructure cost.

## Brand Verification
Checked via `unique-brand-ip-guardian` (`brand_guardian.py`):
- `utsav-reel`: **SAFE_UNIQUE** (PyPI, npm, GitHub global, user GitHub, local `S:\` all CLEAR).
- (`lagna-atelier` was rejected due to an existing GitHub repository collision.)
