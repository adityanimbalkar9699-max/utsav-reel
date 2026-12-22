import { useEffect, useState } from 'react';
import { X, Download, Film, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { CulturePreset, GuestInvitation, PaletteTokens, WeddingConfig } from '../types';
import { renderEInvitePng, renderSaveTheDateWebm } from '../lib/cardExporter';
import { buildGuestShareUrl } from '../lib/urlConfig';

interface ReelCardModalProps {
  open: boolean;
  onClose: () => void;
  wedding: WeddingConfig;
  culture: CulturePreset;
  palette: PaletteTokens;
  guest: GuestInvitation | null;
}

export function ReelCardModal({
  open,
  onClose,
  wedding,
  culture,
  palette,
  guest,
}: ReelCardModalProps) {
  const [pngUrl, setPngUrl] = useState('');
  const [renderingVideo, setRenderingVideo] = useState(false);
  const [videoPct, setVideoPct] = useState(0);
  const [videoUrl, setVideoUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const shareUrl =
    typeof window === 'undefined'
      ? ''
      : guest
        ? buildGuestShareUrl(guest, wedding, false)
        : `${window.location.origin}${window.location.pathname}?culture=${wedding.culture}`;

  useEffect(() => {
    if (!open || !shareUrl) return;
    setErrorMsg('');
    renderEInvitePng(wedding, culture, palette, guest, shareUrl)
      .then((u) => setPngUrl(u))
      .catch(() => setErrorMsg('Could not render PNG preview.'));
  }, [open, wedding, culture, palette, guest, shareUrl]);

  if (!open) return null;

  const handleGenerateVideo = async () => {
    if (typeof MediaRecorder === 'undefined') {
      setErrorMsg('Your browser does not support in-browser WebM video recording. Use the PNG download instead.');
      return;
    }
    setErrorMsg('');
    setRenderingVideo(true);
    setVideoPct(0);
    try {
      const blob = await renderSaveTheDateWebm(
        wedding,
        culture,
        palette,
        guest,
        shareUrl,
        (pct) => setVideoPct(pct),
      );
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
    } catch {
      setErrorMsg('Video export failed on this browser — the 1080×1350 PNG card is ready below.');
    } finally {
      setRenderingVideo(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 no-print"
      style={{ backgroundColor: 'rgba(20, 16, 12, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Export E-Invite Card and 9:16 Video Status"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-[24px] p-6 sm:p-8 float-shadow hairline-box space-y-6 max-h-[92vh] overflow-y-auto"
        style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
              WhatsApp Status, Reels &amp; E-Card Studio
            </p>
            <h2 className="font-display text-3xl font-medium">
              Export your invitation media
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-full hairline-box flex items-center justify-center cursor-pointer"
            aria-label="Close Export Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-[18px] overflow-hidden hairline-box bg-[var(--bg)] flex items-center justify-center min-h-[300px]">
            {videoUrl ? (
              <video src={videoUrl} controls autoPlay loop muted playsInline className="w-full max-h-[420px] object-contain" />
            ) : pngUrl ? (
              <img src={pngUrl} alt="1080×1350 Printable E-Invite Card" className="w-full h-auto" />
            ) : (
              <Loader2 className="w-6 h-6 animate-spin opacity-50" />
            )}
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <h3 className="font-display text-2xl font-medium">
                1. High-Res E-Invite Card (PNG)
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                Crisp 1080×1350 portrait card with couple monogram, sacred shloka, muhurat date,
                venue, and scannable QR code linking straight to this invite.
              </p>
              {pngUrl && (
                <a
                  href={pngUrl}
                  download={`${wedding.groomFirstName.toLowerCase()}-${wedding.brideFirstName.toLowerCase()}-einvite.png`}
                  className="mt-2 min-h-[44px] px-5 rounded-full text-sm font-medium inline-flex items-center gap-2"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <ImageIcon className="w-4 h-4" />
                  Download PNG Card
                </a>
              )}
            </div>

            <div className="pt-4 hairline-t space-y-1.5">
              <h3 className="font-display text-2xl font-medium">
                2. 9:16 Save-the-Date Video (WebM)
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                Generates a 5-second vertical 1080×1920 animated video with drifting golden petals
                right inside your browser — ready for WhatsApp Status or Instagram Reels.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={renderingVideo}
                  onClick={handleGenerateVideo}
                  className="min-h-[44px] px-5 rounded-full text-sm font-medium inline-flex items-center gap-2 hairline-box cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
                >
                  {renderingVideo ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Film className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  )}
                  {renderingVideo ? `Rendering ${videoPct}%…` : 'Generate 9:16 Video'}
                </button>
                {videoUrl && (
                  <a
                    href={videoUrl}
                    download={`${wedding.groomFirstName.toLowerCase()}-${wedding.brideFirstName.toLowerCase()}-reel-9x16.webm`}
                    className="min-h-[44px] px-5 rounded-full text-sm font-medium inline-flex items-center gap-2"
                    style={{ backgroundColor: 'var(--secondary)', color: '#FFFBF3' }}
                  >
                    <Download className="w-4 h-4" />
                    Save WebM
                  </a>
                )}
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium" style={{ color: 'var(--secondary)' }}>
                {errorMsg}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
