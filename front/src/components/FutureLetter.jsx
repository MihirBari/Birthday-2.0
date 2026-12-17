import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, Eye } from 'lucide-react';
import { useKeepsakeDraft } from '../utils/useKeepsakeDraft';
import { downloadFutureLetter } from '../utils/keepsakeDocument';

export function FutureLetter({ title, senderName, herName, senderMessage }) {
  const { draft, setDraft, storageError } = useKeepsakeDraft('bu_future_letter', {
    senderMessage,
    herMessage: '',
  });
  const firstMessage = draft.senderMessage.trim();
  const secondMessage = draft.herMessage.trim();
  const [isPreview, setIsPreview] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    if (isPreview) previewRef.current?.focus();
  }, [isPreview]);

  if (isPreview) {
    return (
      <section className="keepsake-editor future-letter" aria-label="Letter preview">
        <div className="keepsake-toolbar">
          <button type="button" className="glass-btn glass-btn--subtle" onClick={() => setIsPreview(false)}>
            <ArrowLeft size={16} aria-hidden="true" /> Edit
          </button>
          <button
            type="button"
            className="glass-btn glass-btn--gold"
            onClick={() => downloadFutureLetter({ title, senderName, herName, senderMessage: firstMessage, herMessage: secondMessage })}
          >
            <Download size={16} aria-hidden="true" /> Download Letter
          </button>
        </div>
        <article className="keepsake-paper letter-preview">
          <header>
            <h3 ref={previewRef} tabIndex={-1}>{title}</h3>
            <p>Open on your next birthday</p>
          </header>
          <section>
            <h4>{senderName}’s note</h4>
            <p>{firstMessage}</p>
          </section>
          <section>
            <h4>{herName}’s note</h4>
            <p>{secondMessage}</p>
          </section>
        </article>
      </section>
    );
  }

  return (
    <section className="keepsake-editor future-letter" aria-label={title}>
      <div>
        <h3>{title}</h3>
        <p className="dialog-intro">Write a memory you want to keep or a hope for the year ahead. Open the letter together on your next birthday.</p>
      </div>
      <div className="letter-editors">
        <label className="letter-page-editor">
          <span className="letter-page-editor__name">{senderName}’s note</span>
          <textarea
            rows={6}
            maxLength={1500}
            value={draft.senderMessage}
            onChange={(event) => setDraft((current) => ({ ...current, senderMessage: event.target.value }))}
            placeholder="One thing I hope we remember…"
          />
        </label>
        <label className="letter-page-editor">
          <span className="letter-page-editor__name">{herName}’s note</span>
          <textarea
            rows={6}
            maxLength={1500}
            value={draft.herMessage}
            onChange={(event) => setDraft((current) => ({ ...current, herMessage: event.target.value }))}
            placeholder="Dear future us…"
          />
        </label>
      </div>
      <div className="future-letter__footer">
        <button
          type="button"
          className="glass-btn glass-btn--gold keepsake-action"
          disabled={!firstMessage || !secondMessage}
          aria-describedby="future-letter-draft-status"
          onClick={() => setIsPreview(true)}
        >
          <Eye size={16} aria-hidden="true" />
          <span>Preview Letter</span>
        </button>
        <p className="dialog-intro" id="future-letter-draft-status" role="status">
          {storageError
            ? 'Your browser couldn’t save this draft. Preview and download it before you close the page.'
            : firstMessage && secondMessage
              ? 'Both notes are ready to preview. The draft stays in this browser.'
              : 'Add both notes to preview the letter. Drafts stay in this browser.'}
        </p>
      </div>
    </section>
  );
}
