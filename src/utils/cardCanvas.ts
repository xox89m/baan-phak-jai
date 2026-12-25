import type { CharacterId, EncouragementCard, ThemeMode } from '../types';

function wrapThaiText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split('\n');

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }

    let segments: string[];
    const IntlWithSegmenter = Intl as unknown as {
      Segmenter?: new (
        locale: string,
        options: { granularity: 'word' | 'grapheme' }
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    };

    if (IntlWithSegmenter.Segmenter) {
      const segmenter = new IntlWithSegmenter.Segmenter('th', { granularity: 'word' });
      segments = Array.from(segmenter.segment(paragraph), (s) => s.segment);
    } else {
      segments = paragraph.split('');
    }

    let currentLine = '';
    for (const seg of segments) {
      const testLine = currentLine + seg;
      if (ctx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine.trimEnd());
        currentLine = seg.trimStart();
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine.trim().length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCharacterSeal(
  ctx: CanvasRenderingContext2D,
  characterId: CharacterId,
  cx: number,
  cy: number,
  isDark: boolean
) {
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.3)' : 'rgba(191, 148, 128, 0.22)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;

  if (characterId === 'bird') {
    ctx.fillStyle = '#FCE8D6';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 52, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#4a3b3b';
    ctx.beginPath();
    ctx.arc(cx - 18, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F0A565';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 6);
    ctx.lineTo(cx, cy + 16);
    ctx.lineTo(cx + 8, cy + 6);
    ctx.closePath();
    ctx.fill();
  } else if (characterId === 'hamster') {
    ctx.fillStyle = '#F5D6B2';
    ctx.beginPath();
    ctx.arc(cx - 34, cy - 34, 15, 0, Math.PI * 2);
    ctx.arc(cx + 34, cy - 34, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 54, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#4a3b3b';
    ctx.beginPath();
    ctx.arc(cx - 18, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E3908A';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 7, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (characterId === 'dog') {
    ctx.fillStyle = '#D7A77E';
    ctx.beginPath();
    ctx.ellipse(cx - 46, cy + 8, 16, 30, 0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + 46, cy + 8, 16, 30, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F6E3CC';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 48, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#4a3b3b';
    ctx.beginPath();
    ctx.arc(cx - 18, cy - 4, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy - 4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5A423C';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = isDark ? '#f5effb' : '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 42, cy + 8, 34, 0, Math.PI * 2);
    ctx.arc(cx + 42, cy + 8, 32, 0, Math.PI * 2);
    ctx.arc(cx, cy - 12, 44, 0, Math.PI * 2);
    ctx.arc(cx - 18, cy + 16, 36, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy + 16, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#4a3b3b';
    ctx.beginPath();
    ctx.arc(cx - 16, cy + 4, 4.5, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy + 4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4a3b3b';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 7, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }

  // Soft rosy cheeks
  ctx.fillStyle = 'rgba(240, 146, 134, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx - 30, cy + 10, 8, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 30, cy + 10, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

export async function downloadCardAsImage(
  card: EncouragementCard,
  theme: ThemeMode,
  characterId: CharacterId = 'cloud'
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'twilight';

  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (isDark) {
    bgGrad.addColorStop(0, '#1e1b18');
    bgGrad.addColorStop(0.55, '#24201c');
    bgGrad.addColorStop(1, '#1a1714');
  } else {
    bgGrad.addColorStop(0, '#f7f1e5');
    bgGrad.addColorStop(0.55, '#f4ebd9');
    bgGrad.addColorStop(1, '#efe4d0');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const halo1 = ctx.createRadialGradient(220, 240, 20, 220, 240, 380);
  halo1.addColorStop(0, isDark ? 'rgba(228, 162, 126, 0.14)' : 'rgba(235, 195, 152, 0.34)');
  halo1.addColorStop(1, 'rgba(235, 195, 152, 0)');
  ctx.fillStyle = halo1;
  ctx.fillRect(0, 0, width, height);

  const halo2 = ctx.createRadialGradient(860, 1080, 20, 860, 1080, 420);
  halo2.addColorStop(0, isDark ? 'rgba(159, 180, 153, 0.1)' : 'rgba(196, 212, 186, 0.28)');
  halo2.addColorStop(1, 'rgba(196, 212, 186, 0)');
  ctx.fillStyle = halo2;
  ctx.fillRect(0, 0, width, height);

  // Main stationery paper sheet
  const pad = 76;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 42);
  ctx.fillStyle = isDark ? '#28231e' : '#fffdf8';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = isDark ? '#433a32' : '#dfd2be';
  ctx.stroke();

  // Subtle horizontal notebook ruled lines inside the card
  ctx.save();
  drawRoundedRect(ctx, pad + 20, pad + 20, width - (pad + 20) * 2, height - (pad + 20) * 2, 30);
  ctx.clip();
  ctx.strokeStyle = isDark ? 'rgba(190, 177, 160, 0.08)' : 'rgba(196, 178, 152, 0.22)';
  ctx.lineWidth = 1.5;
  for (let lineY = 390; lineY < height - pad - 40; lineY += 54) {
    ctx.beginPath();
    ctx.moveTo(pad + 44, lineY);
    ctx.lineTo(width - pad - 44, lineY);
    ctx.stroke();
  }
  ctx.restore();

  // Inner dashed postcard frame
  ctx.save();
  ctx.setLineDash([8, 8]);
  drawRoundedRect(ctx, pad + 22, pad + 22, width - (pad + 22) * 2, height - (pad + 22) * 2, 30);
  ctx.lineWidth = 2;
  ctx.strokeStyle = isDark ? 'rgba(190, 177, 160, 0.2)' : 'rgba(196, 172, 146, 0.45)';
  ctx.stroke();
  ctx.restore();

  // Top decorative washi tape strip
  ctx.save();
  ctx.translate(width / 2, pad + 4);
  ctx.rotate(-0.025);
  ctx.fillStyle = isDark ? 'rgba(228, 162, 126, 0.45)' : 'rgba(232, 177, 149, 0.72)';
  ctx.fillRect(-110, -20, 220, 42);
  ctx.restore();

  const cx = width / 2;
  drawCharacterSeal(ctx, card.characterId ?? characterId, cx, 244, isDark);

  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? '#beb1a0' : '#7c6d60';
  ctx.font = '500 28px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText('บ้านพักใจ · การ์ดกำลังใจวันนี้', cx, 358);

  ctx.fillStyle = isDark ? '#e9b392' : '#a8593f';
  ctx.font = '600 42px "Mali", "IBM Plex Sans Thai", sans-serif';
  const titleLines = wrapThaiText(ctx, card.title, width - 260);
  let y = 442;
  for (const line of titleLines) {
    ctx.fillText(line, cx, y);
    y += 58;
  }

  ctx.strokeStyle = isDark ? 'rgba(228, 162, 126, 0.3)' : 'rgba(181, 101, 73, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 64, y + 10);
  ctx.lineTo(cx + 64, y + 10);
  ctx.stroke();

  y += 96;
  ctx.fillStyle = isDark ? '#f2e8d8' : '#352c26';
  ctx.font = '500 44px "Mali", "IBM Plex Sans Thai", sans-serif';
  const quoteLines = wrapThaiText(ctx, `“${card.quote}”`, width - 250);
  for (const line of quoteLines) {
    ctx.fillText(line, cx, y);
    y += 74;
  }

  const reminderY = Math.max(y + 44, 880);
  const reminderLines = wrapThaiText(ctx, card.gentleReminder, width - 310);
  const boxH = Math.max(124, reminderLines.length * 48 + 64);

  drawRoundedRect(ctx, 150, reminderY, width - 300, boxH, 24);
  ctx.fillStyle = isDark ? 'rgba(49, 43, 37, 0.92)' : 'rgba(249, 243, 232, 0.95)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isDark ? 'rgba(190, 177, 160, 0.2)' : 'rgba(216, 198, 174, 0.7)';
  ctx.stroke();

  ctx.fillStyle = isDark ? '#dfd3c2' : '#55483f';
  ctx.font = '400 30px "IBM Plex Sans Thai", sans-serif';
  let ry = reminderY + 58;
  for (const line of reminderLines) {
    ctx.fillText(line, cx, ry);
    ry += 48;
  }

  const todayStr = new Date().toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  ctx.fillStyle = isDark ? '#e4a27e' : '#a35940';
  ctx.font = '500 30px "Mali", "IBM Plex Sans Thai", sans-serif';
  ctx.fillText(card.signature, cx, height - 180);

  ctx.fillStyle = isDark ? '#9c8f7f' : '#877768';
  ctx.font = '400 24px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText(todayStr, cx, height - 132);

  const link = document.createElement('a');
  link.download = `baan-phak-jai-card-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
