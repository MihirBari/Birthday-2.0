/**
 * Idea #6: Composites the live 3D WebGL canvas snapshot into a framed birthday sky keepsake PNG.
 */
export function downloadSkySnapshot({ dataUrl, herName, zodiacSymbol = '♑', zodiacSign = 'Capricorn' }) {
  if (!dataUrl) return;
  const img = new Image();
  img.onload = () => {
    const w = 1200;
    const h = 920;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Deep cosmic outer frame
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0d0920');
    bg.addColorStop(1, '#1e1138');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Inner photo viewport (aspect-cover)
    const pad = 42;
    const boxW = w - pad * 2;
    const boxH = h - 165;
    const scale = Math.max(boxW / img.width, boxH / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, boxW, boxH, 24);
    ctx.clip();
    ctx.drawImage(img, pad + (boxW - dw) / 2, pad + (boxH - dh) / 2, dw, dh);
    ctx.restore();

    // Subtle gold border
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(pad, pad, boxW, boxH, 24);
    ctx.stroke();

    // Footer caption
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`Happy Birthday, ${herName || 'My Love'}`, w / 2, h - 72);

    ctx.fillStyle = '#f9a8d4';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${zodiacSymbol} ${zodiacSign} Stars · Our Universe Keepsake`, w / 2, h - 36);

    const outUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = outUrl;
    a.download = `our-universe-${(herName || 'birthday').toLowerCase().replace(/\s+/g, '-')}.png`;
    a.click();
  };
  img.src = dataUrl;
}
