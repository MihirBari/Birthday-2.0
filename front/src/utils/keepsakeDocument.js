const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

function downloadDocument({ title, subtitle, cover, content, filename }) {
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0 auto; padding: 32px 24px; max-width: 820px; background: #fff9f6; color: #30172a; font: 16px/1.55 Georgia, serif; }
  header { border-block: 1px solid #cb9b9f; padding: 22px 0; margin: 0 0 24px; text-align: center; }
  h1 { margin: 0; font-size: clamp(2rem, 6vw, 3rem); }
  header p { margin: 6px 0 0; }
  header img { width: 100%; margin-bottom: 20px; aspect-ratio: 16/9; }
  h2 { margin: 0 0 6px; font-size: 1.35rem; }
  p { white-space: pre-wrap; overflow-wrap: anywhere; }
  img { display: block; width: 100%; max-height: 280px; object-fit: cover; border-radius: 6px; }
  .memories { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 16px; align-items: start; }
  article { background: #fff; border: 1px solid #e5c7c9; border-radius: 8px; padding: 16px; margin: 0 0 16px; break-inside: avoid; }
  .memories article { margin: 0; }
  .memory-art { margin-bottom: 12px; }
  .memory-emoji { display: grid; place-items: center; min-height: 56px; font-size: 2rem; }
  .note { margin-top: 24px; }
  .letter-page { background: #fff; border: 1px solid #e5c7c9; border-radius: 8px; padding: 20px; }
  .letter-page section + section { border-top: 1px solid #e5c7c9; margin-top: 20px; padding-top: 20px; }
  small { color: #714557; }
  button { display: block; margin: 0 0 18px auto; padding: 8px 13px; font: inherit; }
  @page { margin: 15mm; }
  @media print { button { display: none; } body { max-width: none; padding: 0; background: white; } }
</style>
<body>
<button type="button" onclick="window.print()">Print or save as PDF</button>
<header>
  ${cover ? `<img alt="Our birthday sky" src="${escapeHtml(cover)}">` : ''}
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(subtitle)}</p>
</header>
<main>${content}</main>
</body>
</html>`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function embedImage(url) {
  if (!url) return '';
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return '';
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) return '';
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

export async function downloadScrapbook({ memories, sky, note, herName }) {
  const images = await Promise.all(memories.map((memory) => embedImage(memory.imageUrl)));
  const cards = memories.map((memory, index) => `<article>
    <div class="memory-art">${images[index]
      ? `<img src="${escapeHtml(images[index])}" alt="${escapeHtml(memory.title)}">`
      : `<div class="memory-emoji" aria-hidden="true">${escapeHtml(memory.emoji || '♥')}</div>`}</div>
    <small>${escapeHtml(memory.date)}</small>
    <h2>${escapeHtml(memory.title)}</h2>
    <p>${escapeHtml(memory.caption)}</p>
  </article>`).join('');
  downloadDocument({
    title: 'Birthday Scrapbook',
    subtitle: `From Our Universe, for ${herName}`,
    cover: sky,
    filename: 'our-universe-birthday-scrapbook.html',
    content: `
      <div class="memories">${cards}</div>
      ${note ? `<article class="note"><h2>A note to remember</h2><p>${escapeHtml(note)}</p></article>` : ''}
    `,
  });
  return memories.some((memory, index) => memory.imageUrl && !images[index]);
}

export function downloadFutureLetter({ title, senderName, herName, senderMessage, herMessage }) {
  downloadDocument({
    title,
    subtitle: `${senderName} & ${herName} · Open on your next birthday`,
    filename: 'our-universe-letter-to-open-next-birthday.html',
    content: `<div class="letter-page">
      <section><h2>${escapeHtml(senderName)}’s note</h2><p>${escapeHtml(senderMessage)}</p></section>
      <section><h2>${escapeHtml(herName)}’s note</h2><p>${escapeHtml(herMessage)}</p></section>
    </div>`,
  });
}
