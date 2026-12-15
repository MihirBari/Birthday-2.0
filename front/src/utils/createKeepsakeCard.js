function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Renders a 1080x1350 starry birthday keepsake PNG card with her wish and claimed coupons,
 * and triggers an immediate file download.
 */
export function downloadKeepsakeCard({
  herName,
  senderName,
  wishText,
  claimedCoupons = [],
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  // Deep cosmic gradient background
  const bg = ctx.createRadialGradient(540, 420, 40, 540, 675, 860);
  bg.addColorStop(0, '#2e1650');
  bg.addColorStop(0.55, '#150c2b');
  bg.addColorStop(1, '#080614');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Twinkling stars
  for (let i = 0; i < 140; i++) {
    const x = ((i * 7919) % 1040) + 20;
    const y = ((i * 6271) % 1310) + 20;
    const r = 1 + (i % 3) * 0.9;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(253, 230, 138, 0.85)' : 'rgba(255, 240, 248, 0.65)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer gold-rose border frame
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(54, 54, 972, 1242, 42);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(244, 114, 182, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(72, 72, 936, 1206, 32);
  ctx.stroke();

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fcd34d';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OUR UNIVERSE · BIRTHDAY KEEPSAKE', 540, 156);

  ctx.fillStyle = '#fff5fb';
  ctx.font = 'italic 600 76px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`For ${herName}`, 540, 246);

  const dateLabel = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillStyle = '#d8c8e8';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(dateLabel, 540, 300);

  // Wish panel
  ctx.fillStyle = 'rgba(255, 244, 250, 0.07)';
  ctx.beginPath();
  ctx.roundRect(114, 368, 852, 340, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(249, 168, 212, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f9a8d4';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TONIGHT\'S BIRTHDAY WISH', 540, 426);

  const wishCopy = wishText?.trim()
    ? `"${wishText.trim()}"`
    : '"A silent wish sent straight to the stars tonight."';
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
  const wishLines = wrapLines(ctx, wishCopy, 740).slice(0, 4);
  const startY = 520 - ((wishLines.length - 1) * 56) / 2;
  wishLines.forEach((l, idx) => {
    ctx.fillText(l, 540, startY + idx * 56);
  });

  // Claimed coupons panel
  ctx.fillStyle = 'rgba(253, 224, 71, 0.06)';
  ctx.beginPath();
  ctx.roundRect(114, 752, 852, 360, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
  ctx.stroke();

  ctx.fillStyle = '#fcd34d';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BIRTHDAY COUPONS', 540, 810);

  if (claimedCoupons.length > 0) {
    ctx.fillStyle = '#fff5fb';
    ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
    claimedCoupons.slice(0, 4).forEach((coupon, idx) => {
      ctx.fillText(`♥  ${coupon.title}`, 540, 882 + idx * 54);
    });
  } else {
    ctx.fillStyle = '#d8c8e8';
    ctx.font = '400 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Unbox your gift anytime to claim your surprises!', 540, 932);
  }

  // Footer sign-off
  ctx.fillStyle = '#f9a8d4';
  ctx.font = 'italic 600 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`With all my love, ${senderName}`, 540, 1212);

  const link = document.createElement('a');
  const safeName = (herName || 'birthday').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `${safeName}-birthday-keepsake.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
