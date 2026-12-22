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

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  fontTemplate: (size: number) => string,
  startSize: number,
  minSize = 18,
): { size: number; font: string } {
  let size = startSize;
  let font = fontTemplate(size);
  ctx.font = font;
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    font = fontTemplate(size);
    ctx.font = font;
  }
  return { size, font };
}

/** Computes symmetric card geometry guaranteed to stay strictly inside the inner gold border. */
export function computeCardLayout(width: number, height: number, hasGuest: boolean) {
  const pad = Math.round(width * 0.056);
  const innerInset = 18;
  const innerTop = pad + innerInset;
  const innerBottom = height - pad - innerInset;
  const usableH = innerBottom - innerTop;
  const usableW = width - (pad + innerInset) * 2 - 48;

  const isTall = height / width > 1.5;
  const qrSize = Math.round(width * (isTall ? 0.2 : 0.16));
  const ringR = Math.round(width * (isTall ? 0.068 : 0.058));

  const ringY = innerTop + Math.round(usableH * (hasGuest ? 0.105 : 0.125));
  const shlokaY = innerTop + Math.round(usableH * (hasGuest ? 0.205 : 0.235));
  const guestY = innerTop + Math.round(usableH * 0.265);
  const groomY = innerTop + Math.round(usableH * (hasGuest ? 0.355 : 0.345));
  const ampY = innerTop + Math.round(usableH * (hasGuest ? 0.425 : 0.42));
  const brideY = innerTop + Math.round(usableH * (hasGuest ? 0.505 : 0.505));
  const dividerY = innerTop + Math.round(usableH * 0.575);
  const dateY = innerTop + Math.round(usableH * 0.625);
  const venueY = innerTop + Math.round(usableH * 0.672);
  const cityY = innerTop + Math.round(usableH * 0.71);

  // Anchor QR + caption strictly from the bottom border upward so nothing ever crosses the gold frame!
  const captionY = innerBottom - Math.round(usableH * 0.042);
  const qrBoxPad = 10;
  const qrBottom = captionY - 30;
  const qrY = qrBottom - qrBoxPad - qrSize;

  return {
    pad,
    innerInset,
    innerTop,
    innerBottom,
    usableW,
    ringR,
    ringY,
    shlokaY,
    guestY,
    groomY,
    ampY,
    brideY,
    dividerY,
    dateY,
    venueY,
    cityY,
    qrSize,
    qrBoxPad,
    qrY,
    captionY,
  };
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

  const hasGuest = Boolean(guest?.guestName);
  const L = computeCardLayout(width, height, hasGuest);

  // Double hairline border
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, L.pad, L.pad, width - L.pad * 2, height - L.pad * 2, 34);
  ctx.stroke();

  ctx.strokeStyle = palette.accent;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 1.5;
  drawRoundedRect(
    ctx,
    L.pad + L.innerInset,
    L.pad + L.innerInset,
    width - (L.pad + L.innerInset) * 2,
    height - (L.pad + L.innerInset) * 2,
    24,
  );
  ctx.stroke();
  ctx.globalAlpha = 1;

  const alpha = (start: number, span = 0.22) =>
    Math.max(0, Math.min(1, (progress - start) / span));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = width / 2;

  // Monogram medallion
  ctx.save();
  ctx.globalAlpha = alpha(0.0, 0.2);
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, L.ringY, L.ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.arc(cx, L.ringY, L.ringR - 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.onAccent;
  ctx.font = `500 ${Math.round(L.ringR * 0.62)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(
    `${wedding.groomFirstName.charAt(0)}&${wedding.brideFirstName.charAt(0)}`,
    cx,
    L.ringY + 2,
  );
  ctx.restore();

  // Sacred opening (auto-fit inside inner frame)
  ctx.save();
  ctx.globalAlpha = alpha(0.08, 0.22);
  ctx.fillStyle = palette.accent;
  const shlokaTxt = wedding.sacredOpening || culture.sacredOpening;
  fitText(ctx, shlokaTxt, L.usableW, (s) => `500 ${s}px "Noto Serif Devanagari", Georgia, serif`, 34, 20);
  ctx.fillText(shlokaTxt, cx, L.shlokaY);
  ctx.restore();

  // Guest name line (auto-fit)
  if (hasGuest && guest) {
    ctx.save();
    ctx.globalAlpha = alpha(0.16, 0.22);
    ctx.fillStyle = palette.muted;
    const gTxt = `FOR ${guest.guestName.toUpperCase()}`;
    fitText(ctx, gTxt, L.usableW, (s) => `500 ${s}px "DM Sans", sans-serif`, 23, 15);
    ctx.fillText(gTxt, cx, L.guestY);
    ctx.restore();
  }

  // Couple Names (auto-fit)
  ctx.save();
  ctx.globalAlpha = alpha(0.18, 0.25);
  ctx.fillStyle = palette.ink;
  const baseName = Math.round(width * 0.095);
  fitText(ctx, wedding.groomFirstName, L.usableW, (s) => `600 ${s}px "Cormorant Garamond", Georgia, serif`, baseName, 44);
  ctx.fillText(wedding.groomFirstName, cx, L.groomY);
  ctx.fillStyle = palette.gold;
  ctx.font = `italic 400 ${Math.round(baseName * 0.6)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('&', cx, L.ampY);
  ctx.fillStyle = palette.ink;
  fitText(ctx, wedding.brideFirstName, L.usableW, (s) => `600 ${s}px "Cormorant Garamond", Georgia, serif`, baseName, 44);
  ctx.fillText(wedding.brideFirstName, cx, L.brideY);
  ctx.restore();

  // Gold rule divider
  ctx.save();
  ctx.globalAlpha = alpha(0.28, 0.2);
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 72, L.dividerY);
  ctx.lineTo(cx + 72, L.dividerY);
  ctx.stroke();
  ctx.restore();

  // Date & Venue (auto-fit)
  const d = new Date(wedding.weddingDateIso);
  const dateStr = Number.isNaN(d.getTime())
    ? wedding.weddingDateIso
    : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  ctx.save();
  ctx.globalAlpha = alpha(0.32, 0.25);
  ctx.fillStyle = palette.ink;
  fitText(ctx, dateStr, L.usableW, (s) => `600 ${s}px "DM Sans", sans-serif`, 30, 18);
  ctx.fillText(dateStr, cx, L.dateY);
  ctx.fillStyle = palette.muted;
  fitText(ctx, wedding.mainVenueName, L.usableW, (s) => `400 ${s}px "DM Sans", sans-serif`, 26, 17);
  ctx.fillText(wedding.mainVenueName, cx, L.venueY);
  fitText(ctx, wedding.cityLabel, L.usableW, (s) => `400 ${s}px "DM Sans", sans-serif`, 24, 16);
  ctx.fillText(wedding.cityLabel, cx, L.cityY);
  ctx.restore();

  // Scannable QR & caption anchored safely inside bottom gold frame
  if (qrImg) {
    ctx.save();
    ctx.globalAlpha = alpha(0.45, 0.25);
    const qrX = cx - L.qrSize / 2;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(
      ctx,
      qrX - L.qrBoxPad,
      L.qrY - L.qrBoxPad,
      L.qrSize + L.qrBoxPad * 2,
      L.qrSize + L.qrBoxPad * 2,
      14,
    );
    ctx.fill();
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.drawImage(qrImg, qrX, L.qrY, L.qrSize, L.qrSize);
    ctx.fillStyle = palette.muted;
    ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.fillText('SCAN FOR 3D INVITE, MAPS & RSVP', cx, L.captionY);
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

      for (const pt of petals) {
        const py = ((pt.y + elapsed * 0.06 * pt.speed) % 1960) - 20;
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
