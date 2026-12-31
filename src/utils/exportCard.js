import { FONTS, ASPECTS, resolveCardStyle, hexToRgba } from '../themes';

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function renderCardToBlob(card, aspectOverride) {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const aspectKey = aspectOverride || card.aspect || '4:5';
  const { width, height } = ASPECTS[aspectKey] || ASPECTS['4:5'];
  const style = resolveCardStyle(card);
  const font = FONTS[card.font] || FONTS.editorial;
  const hasCustomBg = Boolean(card.custom_bg);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. Background
  if (hasCustomBg) {
    try {
      const img = await loadImage(card.custom_bg);
      const scale = Math.max(width / img.width, height / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);

      const scrim = ctx.createLinearGradient(0, 0, 0, height);
      scrim.addColorStop(0, 'rgba(9, 9, 11, 0.52)');
      scrim.addColorStop(0.55, 'rgba(9, 9, 11, 0.7)');
      scrim.addColorStop(1, 'rgba(9, 9, 11, 0.88)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, width, height);
    } catch {
      ctx.fillStyle = style.color1;
      ctx.fillRect(0, 0, width, height);
    }
  } else if (style.bgMode === 'solid') {
    ctx.fillStyle = style.color1;
    ctx.fillRect(0, 0, width, height);
  } else if (style.bgMode === 'radial') {
    const rad = ctx.createRadialGradient(width * 0.22, height * 0.18, 20, width * 0.4, height * 0.4, Math.max(width, height) * 0.9);
    rad.addColorStop(0, style.color1);
    rad.addColorStop(1, style.color2);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const radAngle = ((style.angle - 90) * Math.PI) / 180;
    const cx = width / 2;
    const cy = height / 2;
    const len = Math.sqrt(width * width + height * height) / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(radAngle) * len,
      cy - Math.sin(radAngle) * len,
      cx + Math.cos(radAngle) * len,
      cy + Math.sin(radAngle) * len
    );
    grad.addColorStop(0, style.color1);
    grad.addColorStop(1, style.color2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  const textColor = hasCustomBg ? '#f5f2eb' : style.textColor;
  const mutedColor = hasCustomBg ? 'rgba(245, 242, 235, 0.78)' : style.mutedColor;
  const accentColor = hasCustomBg ? '#d4b475' : style.accentColor;
  const borderColor = hasCustomBg ? 'rgba(255, 255, 255, 0.22)' : style.borderColor;
  const surfaceTint = hasCustomBg ? 'rgba(255, 255, 255, 0.1)' : style.surfaceTint;

  // Frame borders
  if (style.frame === 'hairline' || style.frame === 'double') {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    roundRectPath(ctx, 32, 32, width - 64, height - 64, Math.max(8, style.radiusNum - 14));
    ctx.stroke();
  }
  if (style.frame === 'double') {
    ctx.strokeStyle = hexToRgba(textColor, 0.12);
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, 48, 48, width - 96, height - 96, Math.max(6, style.radiusNum - 22));
    ctx.stroke();
  }

  const padX = 84;
  const padY = aspectKey === '9:16' ? 116 : 86;
  const contentW = width - padX * 2;

  // 2. Top Metadata Row
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.fillStyle = accentColor;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText((card.badge || 'EDITION 2027').toUpperCase(), padX, padY);

  ctx.font = '38px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(card.accent_emoji || '✦', width - padX, padY);

  // 3. Center Content
  const isWord = card.layout === 'word';
  const hasBars = (card.layout === 'bars' || card.layout === 'manifesto') && Array.isArray(card.bars) && card.bars.length > 0;
  const isChecklist = (card.layout === 'checklist' || card.layout === 'manifesto') && Array.isArray(card.milestones) && card.milestones.length > 0;

  const titleSize = isWord ? 96 : card.font === 'script' ? 76 : card.font === 'mono' ? 54 : 62;
  const bodySize = 33;

  ctx.font = font.canvasTitleFont.replace('{size}', String(titleSize));
  const titleLines = wrapText(ctx, card.title, contentW);
  const titleLineH = titleSize * 1.15;

  ctx.font = `400 ${bodySize}px "Plus Jakarta Sans", sans-serif`;
  const bodyLines = wrapText(ctx, card.body, contentW);
  const bodyLineH = bodySize * 1.52;

  const barsH = hasBars ? card.bars.length * 74 + 24 : 0;
  const milestonesH = isChecklist ? card.milestones.length * 68 + 20 : 0;
  const categoryH = card.category ? 40 : 0;
  const totalCenterH = categoryH + titleLines.length * titleLineH + 22 + bodyLines.length * bodyLineH + barsH + milestonesH;

  const availableTop = padY + 56;
  const availableBottom = height - padY - 110;
  let curY = Math.max(availableTop, availableTop + (availableBottom - availableTop - totalCenterH) / 2);

  const isCentered = style.align === 'center';
  ctx.textAlign = isCentered ? 'center' : 'left';
  const textX = isCentered ? width / 2 : padX;

  if (card.category) {
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillStyle = mutedColor;
    ctx.fillText(card.category.toUpperCase(), textX, curY);
    curY += 40;
  }

  ctx.font = font.canvasTitleFont.replace('{size}', String(titleSize));
  ctx.fillStyle = textColor;
  for (const line of titleLines) {
    ctx.fillText(line, textX, curY);
    curY += titleLineH;
  }

  curY += 18;
  ctx.font = `400 ${bodySize}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = mutedColor;
  for (const line of bodyLines) {
    ctx.fillText(line, textX, curY);
    curY += bodyLineH;
  }

  if (hasBars) {
    curY += 24;
    for (const bar of card.bars) {
      ctx.textAlign = 'left';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = textColor;
      ctx.fillText(bar.label, padX, curY);

      ctx.textAlign = 'right';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillStyle = accentColor;
      ctx.fillText(`${bar.target ? `${bar.target} · ` : ''}${bar.progress}%`, width - padX, curY);

      curY += 24;
      ctx.fillStyle = surfaceTint;
      roundRectPath(ctx, padX, curY, contentW, 14, 999);
      ctx.fill();

      const fillW = Math.max(16, (contentW * Math.max(0, Math.min(100, Number(bar.progress) || 0))) / 100);
      ctx.fillStyle = accentColor;
      roundRectPath(ctx, padX, curY, fillW, 14, 999);
      ctx.fill();

      curY += 50;
    }
  }

  if (isChecklist) {
    curY += 18;
    ctx.textAlign = 'left';
    for (const m of card.milestones) {
      ctx.fillStyle = surfaceTint;
      roundRectPath(ctx, padX, curY, contentW, 56, 12);
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = accentColor;
      roundRectPath(ctx, padX + 18, curY + 14, 28, 28, 6);
      ctx.fill();

      ctx.fillStyle = style.isLight && !hasCustomBg ? '#ffffff' : '#09090b';
      ctx.font = '800 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✓', padX + 32, curY + 29);

      ctx.fillStyle = textColor;
      ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(m).slice(0, 48), padX + 60, curY + 29);
      curY += 68;
    }
  }

  // 4. Bottom Signature
  const footerY = height - padY - 56;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerY);
  ctx.lineTo(width - padX, footerY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = textColor;
  ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(card.author?.trim() || 'Anonymous', padX, footerY + 34);

  if (card.handle) {
    ctx.fillStyle = mutedColor;
    ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.handle, padX, footerY + 68);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = mutedColor;
  ctx.font = '600 19px "JetBrains Mono", monospace';
  ctx.fillText('2027 EDITION', width - padX, footerY + 50);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

export async function downloadCardPng(card, aspectOverride) {
  const aspectKey = aspectOverride || card.aspect || '4:5';
  const blob = await renderCardToBlob(card, aspectKey);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = (card.title || '2027-resolution')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  a.href = url;
  a.download = `${slug}-${aspectKey.replace(':', 'x')}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function copyCardImage(card, aspectOverride) {
  const blob = await renderCardToBlob(card, aspectOverride);
  if (navigator.clipboard && window.ClipboardItem) {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  }
  return false;
}

export async function shareCardNative(card, aspectOverride) {
  const aspectKey = aspectOverride || card.aspect || '4:5';
  const blob = await renderCardToBlob(card, aspectKey);
  const file = new File([blob], `2027-resolution-${aspectKey.replace(':', 'x')}.png`, { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({
      title: `My 2027 Resolution: ${card.title}`,
      text: `"${card.title}" — ${card.body}\n#2027Resolutions`,
      files: [file],
    });
    return { method: 'native' };
  }

  await downloadCardPng(card, aspectKey);
  return { method: 'downloaded' };
}

export function getSocialShareUrls(card) {
  const text = encodeURIComponent(
    `My 2027 Resolution: "${card.title}"\n${card.body}`
  );
  const url = encodeURIComponent(window.location.href);
  return {
    x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
    threads: `https://www.threads.net/intent/post?text=${text}%20${url}`,
    whatsapp: `https://wa.me/?text=${text}%20${url}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  };
}
