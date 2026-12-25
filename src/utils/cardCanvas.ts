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
    bgGrad.addColorStop(0, '#1e1930');
    bgGrad.addColorStop(0.55, '#27203d');
    bgGrad.addColorStop(1, '#312339');
  } else {
    bgGrad.addColorStop(0, '#fdf6ed');
    bgGrad.addColorStop(0.55, '#fcebe0');
    bgGrad.addColorStop(1, '#eee8fa');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const halo1 = ctx.createRadialGradient(220, 240, 20, 220, 240, 340);
  halo1.addColorStop(0, isDark ? 'rgba(242, 184, 154, 0.16)' : 'rgba(244, 180, 148, 0.28)');
  halo1.addColorStop(1, 'rgba(244, 180, 148, 0)');
  ctx.fillStyle = halo1;
  ctx.fillRect(0, 0, width, height);

  const halo2 = ctx.createRadialGradient(860, 1080, 20, 860, 1080, 380);
  halo2.addColorStop(0, isDark ? 'rgba(181, 165, 232, 0.18)' : 'rgba(189, 173, 235, 0.3)');
  halo2.addColorStop(1, 'rgba(189, 173, 235, 0)');
  ctx.fillStyle = halo2;
  ctx.fillRect(0, 0, width, height);

  const pad = 76;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 48);
  ctx.fillStyle = isDark ? 'rgba(37, 32, 56, 0.92)' : 'rgba(255, 253, 249, 0.94)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isDark ? 'rgba(242, 184, 154, 0.24)' : 'rgba(217, 165, 139, 0.35)';
  ctx.stroke();

  const cx = width / 2;
  drawCharacterSeal(ctx, card.characterId ?? characterId, cx, 240, isDark);

  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? '#d9c6ec' : '#8a7380';
  ctx.font = '500 28px "Prompt", sans-serif';
  ctx.fillText('บ้านพักใจ · การ์ดกำลังใจวันนี้', cx, 355);

  ctx.fillStyle = isDark ? '#f2b89a' : '#b8694e';
  ctx.font = '600 42px "Mali", "Prompt", sans-serif';
  const titleLines = wrapThaiText(ctx, card.title, width - 260);
  let y = 440;
  for (const line of titleLines) {
    ctx.fillText(line, cx, y);
    y += 58;
  }

  ctx.strokeStyle = isDark ? 'rgba(242, 184, 154, 0.25)' : 'rgba(184, 105, 78, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 64, y + 10);
  ctx.lineTo(cx + 64, y + 10);
  ctx.stroke();

  y += 96;
  ctx.fillStyle = isDark ? '#f6efe9' : '#3b2f2f';
  ctx.font = '500 44px "Mali", "Prompt", sans-serif';
  const quoteLines = wrapThaiText(ctx, `“${card.quote}”`, width - 250);
  for (const line of quoteLines) {
    ctx.fillText(line, cx, y);
    y += 72;
  }

  const reminderY = Math.max(y + 44, 880);
  const reminderLines = wrapThaiText(ctx, card.gentleReminder, width - 310);
  const boxH = Math.max(120, reminderLines.length * 46 + 64);

  drawRoundedRect(ctx, 150, reminderY, width - 300, boxH, 28);
  ctx.fillStyle = isDark ? 'rgba(167, 153, 209, 0.14)' : 'rgba(252, 231, 216, 0.55)';
  ctx.fill();

  ctx.fillStyle = isDark ? '#e6dbf5' : '#5e4949';
  ctx.font = '400 30px "Prompt", sans-serif';
  let ry = reminderY + 56;
  for (const line of reminderLines) {
    ctx.fillText(line, cx, ry);
    ry += 46;
  }

  const todayStr = new Date().toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  ctx.fillStyle = isDark ? '#f2b89a' : '#a86048';
  ctx.font = '500 30px "Mali", "Prompt", sans-serif';
  ctx.fillText(card.signature, cx, height - 180);

  ctx.fillStyle = isDark ? '#a89cb8' : '#8f7d7d';
  ctx.font = '400 24px "Prompt", sans-serif';
  ctx.fillText(todayStr, cx, height - 132);

  const link = document.createElement('a');
  link.download = `baan-phak-jai-card-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
