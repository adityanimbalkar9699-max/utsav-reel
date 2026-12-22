import QRCode from 'qrcode';
import type { CulturePreset, GuestInvitation, PaletteTokens, WeddingConfig } from '../types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCardFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: PaletteTokens,
  culture: CulturePreset,
  wedding: WeddingConfig,
  guest: GuestInvitation | null,
  qrImg: HTMLImageElement | null,
  progress = 1,
) {
  // Background silk wash
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.22,
    width * 0.05,
    width * 0.5,
    height * 0.5,
    height * 0.78,
  );
  grad.addColorStop(0, palette.surface);
  grad.addColorStop(0.65, palette.bg);
  grad.addColorStop(1, palette.surfaceAlt);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Ornamental double hairline frame
  const pad = Math.round(width * 0.06);
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 34);
  ctx.stroke();

  ctx.strokeStyle = palette.accent;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, pad + 18, pad + 18, width - (pad + 18) * 2, height - (pad + 18) * 2, 24);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Gentle fade-in helper for animated video frames
  const alpha = (start: number, span = 0.22) =>
    Math.max(0, Math.min(1, (progress - start) / span));

  ctx.textAlign = 'center';
  const cx = width / 2;

  // Top monogram medallion ring
  const ringY = height * 0.16;
  ctx.save();
  ctx.globalAlpha = alpha(0.0, 0.2);
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, ringY, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(cx, ringY, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.onAccent;
  ctx.font = '500 38px "Cormorant Garamond", Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `${wedding.groomFirstName.charAt(0)}&${wedding.brideFirstName.charAt(0)}`,
    cx,
    ringY + 2,
  );
  ctx.restore();

  // Sacred opening
  ctx.save();
  ctx.globalAlpha = alpha(0.08, 0.22);
  ctx.fillStyle = palette.accent;
  ctx.font = '500 34px "Noto Serif Devanagari", Georgia, serif';
  ctx.fillText(wedding.sacredOpening || culture.sacredOpening, cx, height * 0.26);
  ctx.restore();

  // Addressed guest line
  if (guest?.guestName) {
    ctx.save();
    ctx.globalAlpha = alpha(0.16, 0.22);
    ctx.fillStyle = palette.muted;
    ctx.font = '500 24px "DM Sans", sans-serif';
    ctx.fillText(`FOR ${guest.guestName.toUpperCase()}`, cx, height * 0.32);
    ctx.restore();
  }

  // Couple Names
  ctx.save();
  ctx.globalAlpha = alpha(0.18, 0.25);
  ctx.fillStyle = palette.ink;
  const nameSize = Math.round(width * 0.098);
  ctx.font = `600 ${nameSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(wedding.groomFirstName, cx, height * 0.415);
  ctx.fillStyle = palette.gold;
  ctx.font = `italic 400 ${Math.round(nameSize * 0.62)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('&', cx, height * 0.485);
  ctx.fillStyle = palette.ink;
  ctx.font = `600 ${nameSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(wedding.brideFirstName, cx, height * 0.565);
  ctx.restore();

  // Divider line
  ctx.save();
  ctx.globalAlpha = alpha(0.28, 0.2);
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 80, height * 0.625);
  ctx.lineTo(cx + 80, height * 0.625);
  ctx.stroke();
  ctx.restore();

  // Date & Venue
  const d = new Date(wedding.weddingDateIso);
  const dateStr = Number.isNaN(d.getTime())
    ? wedding.weddingDateIso
    : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  ctx.save();
  ctx.globalAlpha = alpha(0.32, 0.25);
  ctx.fillStyle = palette.ink;
  ctx.font = '600 32px "DM Sans", sans-serif';
  ctx.fillText(dateStr, cx, height * 0.68);
  ctx.fillStyle = palette.muted;
  ctx.font = '400 28px "DM Sans", sans-serif';
  ctx.fillText(`${wedding.mainVenueName}`, cx, height * 0.725);
  ctx.fillText(`${wedding.cityLabel}`, cx, height * 0.76);
  ctx.restore();

  // Scannable QR footer
  if (qrImg) {
    ctx.save();
    ctx.globalAlpha = alpha(0.45, 0.25);
    const qrSize = Math.round(width * 0.175);
    const qrX = cx - qrSize / 2;
    const qrY = height * 0.8;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 14);
    ctx.fill();
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    ctx.fillStyle = palette.muted;
    ctx.font = '500 20px "DM Sans", sans-serif';
    ctx.fillText('SCAN FOR 3D INVITE, MAPS & RSVP', cx, qrY + qrSize + 40);
    ctx.restore();
  }
}

async function loadQrImage(url: string): Promise<HTMLImageElement | null> {
  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 1,
      color: { dark: '#1E1A16', light: '#FFFFFF' },
    });
    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  } catch {
    return null;
  }
}

export async function renderEInvitePng(
  wedding: WeddingConfig,
  culture: CulturePreset,
  palette: PaletteTokens,
  guest: GuestInvitation | null,
  shareUrl: string,
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d')!;
  const qrImg = await loadQrImage(shareUrl);
  drawCardFrame(ctx, canvas.width, canvas.height, palette, culture, wedding, guest, qrImg, 1);
  return canvas.toDataURL('image/png');
}

export async function renderSaveTheDateWebm(
  wedding: WeddingConfig,
  culture: CulturePreset,
  palette: PaletteTokens,
  guest: GuestInvitation | null,
  shareUrl: string,
  onProgress?: (pct: number) => void,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d')!;
  const qrImg = await loadQrImage(shareUrl);

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  // Seed gentle floating marigold / gold petals
  const petals = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 97) % 1080,
    y: (i * 151) % 1920,
    r: 6 + (i % 5) * 3,
    speed: 1.2 + (i % 4) * 0.65,
    sway: (i % 3) + 1,
    color: i % 3 === 0 ? palette.gold : i % 3 === 1 ? palette.secondary : palette.accent,
  }));

  const durationMs = 5200;
  const startTs = performance.now();

  return await new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    recorder.onerror = () => reject(new Error('Video recording failed.'));
    recorder.start();

    const frame = (now: number) => {
      const elapsed = now - startTs;
      const p = Math.min(1, elapsed / durationMs);
      drawCardFrame(ctx, canvas.width, canvas.height, palette, culture, wedding, guest, qrImg, p);

      // Animated golden petals drifting softly across the 9:16 Status/Reel video
      for (const pt of petals) {
        const py = (pt.y + elapsed * 0.06 * pt.speed) % 1960 - 20;
        const px = pt.x + Math.sin(elapsed * 0.0018 + pt.sway) * 28;
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(px, py, pt.r, pt.r * 0.55, elapsed * 0.001 + pt.sway, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      onProgress?.(Math.round(p * 100));
      if (elapsed < durationMs) {
        requestAnimationFrame(frame);
      } else {
        window.setTimeout(() => recorder.stop(), 120);
      }
    };
    requestAnimationFrame(frame);
  });
}
