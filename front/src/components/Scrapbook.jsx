import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bookmark, Download, Eye } from 'lucide-react';
import { downloadScrapbook } from '../utils/keepsakeDocument';

export function ScrapbookSaveButton({ memory, saved, onToggle }) {
  return (
    <button
      type="button"
      className={`glass-btn ${saved ? 'glass-btn--gold' : 'glass-btn--subtle'}`}
      onClick={() => onToggle(memory.id)}
      aria-label={`Save ${memory.title} to scrapbook`}
      aria-pressed={saved}
    >
      <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      <span>{saved ? 'Saved to Scrapbook' : 'Save to Scrapbook'}</span>
    </button>
  );
}

export function Scrapbook({ memories, draft, setDraft, storageError, herName, onOpenMemory, onBrowse }) {
  const [isExporting, setIsExporting] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const headingRef = useRef(null);
  const [status, setStatus] = useState('');
  const savedMemories = draft.memoryIds
    .map((id) => memories.find((memory) => memory.id === id))
    .filter(Boolean);
  const hasContent = Boolean(savedMemories.length || draft.sky || draft.note.trim());

  useEffect(() => {
    if (isPreview) headingRef.current?.focus();
  }, [isPreview]);

  const handleDownload = async () => {
    setIsExporting(true);
    setStatus('');
    try {
      const missingPhotos = await downloadScrapbook({
        memories: savedMemories,
        sky: draft.sky,
        note: draft.note.trim(),
        herName,
      });
      setStatus(missingPhotos
        ? 'Scrapbook downloaded. Some photos were unavailable, so their cards use illustrations.'
        : 'Scrapbook downloaded. Open the file to print it or save it as a PDF.');
    } catch {
      setStatus('The download failed. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="keepsake-editor scrapbook-editor">
      {isPreview && (
        <div className="keepsake-toolbar">
          <button type="button" className="glass-btn glass-btn--subtle" onClick={() => setIsPreview(false)}>
            <ArrowLeft size={16} aria-hidden="true" /> Edit
          </button>
          <button type="button" className="glass-btn glass-btn--gold" disabled={isExporting} onClick={handleDownload}>
            <Download size={16} aria-hidden="true" /> {isExporting ? 'Preparing…' : 'Download'}
          </button>
        </div>
      )}
      <div className="scrapbook-cover">
        {draft.sky && <img src={draft.sky} alt="The sky photo captured for your scrapbook" />}
        <div className="scrapbook-cover__caption">
          <h3 ref={headingRef} tabIndex={-1}>Birthday Scrapbook</h3>
          <p>From Our Universe, for {herName}</p>
        </div>
      </div>
      {!isPreview && (
        draft.sky ? (
          <button type="button" className="glass-btn glass-btn--subtle keepsake-action" onClick={() => setDraft((current) => ({ ...current, sky: '' }))}>
            Remove cover photo
          </button>
        ) : (
          <p className="dialog-intro">Use Snap Sky from Home or Wish to add a cover photo.</p>
        )
      )}
      {savedMemories.length ? (
        <ul className="scrapbook-grid">
          {savedMemories.map((memory) => (
            <li className="scrapbook-polaroid" key={memory.id}>
              <div className="scrapbook-polaroid__art" style={{ '--card-accent': memory.accent }}>
                  {memory.imageUrl
                    ? <img src={memory.imageUrl} alt="" />
                    : <span aria-hidden="true">{memory.emoji || '♥'}</span>}
              </div>
              <div className="scrapbook-polaroid__copy">
                <small>{memory.date}</small>
                {isPreview ? <h4>{memory.title}</h4> : (
                  <h4><button type="button" onClick={() => onOpenMemory(memory)}>{memory.title}</button></h4>
                )}
                <p>{memory.caption}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : !isPreview && (
        <button type="button" className="glass-btn glass-btn--subtle keepsake-action" onClick={onBrowse}>
          Browse Polaroids
        </button>
      )}

      {isPreview ? (
        draft.note.trim() && (
          <div className="keepsake-paper">
            <h4>A note to remember</h4>
            <p>{draft.note.trim()}</p>
          </div>
        )
      ) : (
        <>
          <label className="keepsake-field">
            <span>A note to remember</span>
            <textarea
              className="wish-input"
              rows={3}
              maxLength={600}
              value={draft.note}
              onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
              placeholder="What do you want to remember about tonight?"
            />
          </label>
          <button
            type="button"
            className="glass-btn glass-btn--gold keepsake-action"
            disabled={!hasContent}
            onClick={() => { setStatus(''); setIsPreview(true); }}
          >
            <Eye size={16} aria-hidden="true" /> Preview Scrapbook
          </button>
        </>
      )}
      {storageError && <p className="dialog-intro" role="status">This browser couldn’t save your draft. Download it before you leave.</p>}
      {status && <p className="dialog-intro" role="status">{status}</p>}
    </div>
  );
}
