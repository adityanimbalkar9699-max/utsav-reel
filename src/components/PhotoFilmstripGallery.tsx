import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, ChevronLeft, ChevronRight, Download, Heart, Expand } from 'lucide-react';
import type { GalleryPhoto, PhotoCategory, UiStrings } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface PhotoFilmstripGalleryProps {
  photos: GalleryPhoto[];
  strings: UiStrings;
}

const CATEGORIES: Array<'All' | PhotoCategory> = ['All', 'Pre-Wedding', 'Ceremony', 'Portraits', 'Venue'];

export function PhotoFilmstripGallery({ photos, strings }: PhotoFilmstripGalleryProps) {
  const [filter, setFilter] = useState<'All' | PhotoCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const stripWrapRef = useRef<HTMLDivElement>(null);
  const stripTrackRef = useRef<HTMLDivElement>(null);

  const filtered = filter === 'All' ? photos : photos.filter((p) => p.category === filter);

  // Horizontal scroll filmstrip on desktop when showing all photos
  useEffect(() => {
    const wrap = stripWrapRef.current;
    const track = stripTrackRef.current;
    if (!wrap || !track || filter !== 'All' || filtered.length < 3) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
      if (distance() <= 40) return;

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          pin: true,
          scrub: 0.7,
          start: 'top top',
          end: () => `+=${Math.min(distance() * 0.9, 1800)}`,
          invalidateOnRefresh: true,
        },
      });
    }, wrap);

    return () => ctx.revert();
  }, [filter, filtered.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section id="gallery" aria-label="Wedding photoshoot gallery">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-20 sm:pt-28 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-xs uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
              {strings.galleryEyebrow}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em]">
              {strings.galleryHeading}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 no-print" role="tablist" aria-label="Filter gallery">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(cat);
                    setLightboxIdx(null);
                  }}
                  className="min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }
                      : {
                          backgroundColor: 'var(--surface)',
                          color: 'var(--ink)',
                          border: '1px solid var(--line)',
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Horizontal scroll cinema track for "All" on desktop; responsive grid on mobile & filtered views */}
      {filter === 'All' && filtered.length >= 3 ? (
        <div ref={stripWrapRef} className="overflow-hidden py-8 lg:min-h-[82vh] flex items-center">
          <div
            ref={stripTrackRef}
            className="flex flex-col lg:flex-row gap-6 sm:gap-8 px-6 sm:px-10 lg:px-12 w-full lg:w-max"
          >
            {filtered.map((photo, idx) => (
              <figure
                key={photo.id}
                className={`group relative shrink-0 w-full ${
                  photo.aspect === 'portrait' ? 'lg:w-[360px]' : 'lg:w-[540px]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="block w-full text-left cursor-pointer focus-visible:outline-2"
                >
                  <div
                    className={`relative w-full ${
                      photo.aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-[4/3]'
                    } rounded-[18px] overflow-hidden editorial-shadow hairline-box`}
                    style={{ backgroundColor: 'var(--surface-alt)' }}
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      decoding="sync"
                    />
                    <span
                      className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: 'rgba(250,244,232,0.9)', color: '#1E1A16' }}
                    >
                      <Expand className="w-4 h-4" />
                    </span>
                  </div>
                </button>
                <figcaption className="mt-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-medium" style={{ color: 'var(--ink)' }}>
                      {photo.title}
                    </p>
                    <p className="text-xs sm:text-sm" style={{ color: 'var(--muted)' }}>
                      {photo.category} · {photo.caption}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(photo.id)}
                    className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center hover:opacity-80 cursor-pointer shrink-0"
                    aria-label={`Favorite ${photo.title}`}
                  >
                    <Heart
                      className="w-4 h-4"
                      style={{ color: favorites[photo.id] ? 'var(--secondary)' : 'var(--muted)' }}
                      fill={favorites[photo.id] ? 'currentColor' : 'none'}
                    />
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pb-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filtered.map((photo, idx) => (
            <figure key={photo.id} className="group">
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="block w-full text-left cursor-pointer"
              >
                <div
                  className="aspect-[4/3] rounded-[16px] overflow-hidden editorial-shadow hairline-box"
                  style={{ backgroundColor: 'var(--surface-alt)' }}
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    decoding="sync"
                  />
                </div>
              </button>
              <figcaption className="mt-3">
                <p className="font-display text-xl font-medium" style={{ color: 'var(--ink)' }}>
                  {photo.title}
                </p>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--muted)' }}>
                  {photo.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Keyboard-accessible Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8"
          style={{ backgroundColor: 'rgba(20, 16, 12, 0.92)' }}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-[#FAF4E8]">
              <div>
                <p className="font-display text-2xl sm:text-3xl">{activePhoto.title}</p>
                <p className="text-xs sm:text-sm opacity-75">
                  {activePhoto.category} · {lightboxIdx + 1} / {filtered.length}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activePhoto.src}
                  download={`${activePhoto.id}.jpg`}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                  aria-label="Download photo"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  aria-label="Close gallery lightbox"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative w-full flex items-center justify-center">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-h-[72vh] w-auto rounded-[12px] object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
                    }
                    className="absolute left-2 sm:left-4 min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
                    className="absolute right-2 sm:right-4 min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <p className="text-sm text-[#EDE3D2] text-center max-w-2xl">{activePhoto.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}
