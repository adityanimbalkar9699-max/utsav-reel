import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LoveChapter, UiStrings } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface StoryCinemaProps {
  chapters: LoveChapter[];
  storyQuote: string;
  twilightImage: string;
  twilightVideoUrl?: string;
  strings: UiStrings;
}

export function StoryCinema({
  chapters,
  storyQuote,
  twilightImage,
  twilightVideoUrl,
  strings,
}: StoryCinemaProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || chapters.length === 0) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>('.story-step-card');

      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveIdx(idx),
          onEnterBack: () => setActiveIdx(idx),
        });

        gsap.fromTo(
          step,
          { opacity: 0.28, y: 28 },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: step,
              start: 'top 82%',
              end: 'top 40%',
              scrub: 0.6,
            },
          },
        );
      });

      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: el,
              start: 'top 60%',
              end: 'bottom 70%',
              scrub: true,
            },
          },
        );
      }

      gsap.fromTo(
        '.cinema-parallax-media',
        { scale: 1.0, yPercent: -4 },
        {
          scale: 1.12,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: '.twilight-cinema-banner',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [chapters.length]);

  return (
    <div ref={sectionRef} id="story">
      {/* Editorial Story Quote & Sticky Scrollytelling Cinema */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
        <div className="max-w-3xl mb-16 sm:mb-20">
          <p className="text-xs uppercase tracking-[0.22em] mb-4" style={{ color: 'var(--accent)' }}>
            {strings.storyEyebrow}
          </p>
          <blockquote
            className="font-display italic text-3xl sm:text-5xl font-normal leading-[1.18] tracking-[-0.02em] text-balance"
            style={{ color: 'var(--ink)' }}
          >
            “{storyQuote}”
          </blockquote>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Pinned sticky cinema frame */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div
              className="relative aspect-[4/3] sm:aspect-[5/4] rounded-[20px] overflow-hidden editorial-shadow hairline-box"
              style={{ backgroundColor: 'var(--surface-alt)' }}
            >
              {chapters.map((ch, idx) => (
                <div
                  key={ch.id}
                  className="absolute inset-0 transition-all duration-700"
                  style={{
                    opacity: idx === activeIdx ? 1 : 0,
                    transform: idx === activeIdx ? 'scale(1.02)' : 'scale(1.08)',
                    transitionTimingFunction: 'var(--ease-editorial)',
                  }}
                >
                  <img
                    src={ch.image}
                    alt={ch.title}
                    className="w-full h-full object-cover"
                    decoding="async"
                  />
                </div>
              ))}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(20,16,12,0.02) 45%, rgba(20,16,12,0.58) 100%)',
                }}
              />
              {chapters[activeIdx] && (
                <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-[#FAF4E8]">
                  <div>
                    <span className="text-xs uppercase tracking-[0.22em] opacity-85 tabular-nums">
                      Chapter 0{activeIdx + 1} · {chapters[activeIdx].year}
                    </span>
                    <p className="font-display text-2xl sm:text-3xl leading-tight mt-0.5">
                      {chapters[activeIdx].title}
                    </p>
                  </div>
                  <span className="text-xs opacity-75 tabular-nums">
                    {activeIdx + 1} / {chapters.length}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Scrolling chapter rail */}
          <div className="lg:col-span-6 relative pl-8 sm:pl-10 space-y-16 sm:space-y-24 py-4">
            <div
              className="absolute left-2 top-4 bottom-4 w-px"
              style={{ backgroundColor: 'var(--line)' }}
            />
            <div
              ref={progressBarRef}
              className="absolute left-2 top-4 bottom-4 w-[2px]"
              style={{ backgroundColor: 'var(--accent)' }}
            />

            {chapters.map((ch, idx) => (
              <article
                key={ch.id}
                onClick={() => setActiveIdx(idx)}
                className="story-step-card cursor-pointer space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="font-display text-2xl tabular-nums font-medium"
                    style={{ color: idx === activeIdx ? 'var(--accent)' : 'var(--muted)' }}
                  >
                    {ch.year}
                  </span>
                  <span className="w-8 h-px" style={{ backgroundColor: 'var(--gold)' }} />
                  <span
                    className="text-xs uppercase tracking-[0.18em]"
                    style={{ color: 'var(--muted)' }}
                  >
                    Scene 0{idx + 1}
                  </span>
                </div>
                <h3
                  className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em]"
                  style={{ color: 'var(--ink)' }}
                >
                  {ch.title}
                </h3>
                <p
                  className="text-base sm:text-lg leading-[1.65] max-w-lg"
                  style={{ color: 'var(--muted)' }}
                >
                  {ch.narrative}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Atmospheric Twilight Film Banner (Supports user MP4/WebM or Scroll Parallax Still) */}
      <section
        className="twilight-cinema-banner relative min-h-[68vh] sm:min-h-[78vh] flex items-center overflow-hidden"
        style={{ backgroundColor: 'var(--twilight-bg)', color: 'var(--twilight-ink)' }}
      >
        <div className="absolute inset-0 overflow-hidden">
          {twilightVideoUrl ? (
            <video
              src={twilightVideoUrl}
              autoPlay
              loop
              muted
              playsInline
              className="cinema-parallax-media w-full h-full object-cover opacity-75"
            />
          ) : (
            <img
              src={twilightImage}
              alt="Candlelit evening wedding courtyard"
              className="cinema-parallax-media w-full h-full object-cover object-[50%_20%] opacity-80"
              decoding="async"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(18,14,12,0.82) 0%, rgba(18,14,12,0.52) 55%, rgba(18,14,12,0.34) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-24 w-full">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs uppercase tracking-[0.24em] text-[#E6C57B]">
              {strings.twilightEyebrow}
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-medium leading-[1.08] tracking-[-0.025em] text-[#FAF4E8]">
              {strings.twilightHeading}
            </h2>
            <p className="text-base sm:text-lg leading-[1.65] text-[#EDE3D2]/90 max-w-xl">
              Swap in your own pre-wedding MP4 or WebM film directly inside the Customization
              Studio, or let our scroll-driven cinema frame your editorial photography effortlessly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
