import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, MailOpen, X } from 'lucide-react';
import { VoiceNotePlayer } from './VoiceNotePlayer';

export function OpenWhenDialog({
  isOpen,
  onClose,
  letters,
  openedIds,
  onMarkOpened,
  senderName,
  onVoiceNotePlay,
}) {
  const dialogRef = useRef(null);
  const [activeLetter, setActiveLetter] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      setActiveLetter(null);
    }
  }, [isOpen]);

  // Fallback light-dismiss for browsers lacking native closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e) => {
      pressedOutside = outside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleOpenLetter = (letter) => {
    setActiveLetter(letter);
    onMarkOpened(letter.id);
  };

  return (
    <dialog
      ref={dialogRef}
      className="romantic-dialog romantic-dialog--wide"
      closedby="any"
      aria-labelledby="open-when-heading"
      onClose={() => {
        setActiveLetter(null);
        onClose();
      }}
    >
      <div className="dialog-shell">
        <div className="dialog-header">
          <div className="dialog-title-row">
            {activeLetter ? (
              <button
                type="button"
                className="glass-btn glass-btn--subtle"
                onClick={() => setActiveLetter(null)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>All Envelopes</span>
              </button>
            ) : (
              <MailOpen size={20} className="dialog-accent-icon" aria-hidden="true" />
            )}
            <h1 id="open-when-heading" className="dialog-title">
              {activeLetter ? activeLetter.prompt : '"Open When..." Secret Drawer'}
            </h1>
          </div>

          <button
            type="button"
            className="icon-close-btn"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close secret drawer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {!activeLetter ? (
          <>
            <p className="dialog-intro">
              Sealed notes waiting for the moments you need them most. Tap an envelope to break the wax seal.
            </p>
            <ul className="envelope-grid">
              {letters.map((letter) => {
                const isOpened = openedIds.includes(letter.id);
                return (
                  <li key={letter.id}>
                    <button
                      type="button"
                      className={`envelope-card ${isOpened ? 'is-opened' : ''}`}
                      onClick={() => handleOpenLetter(letter)}
                    >
                      <span
                        className="wax-seal"
                        style={{ '--wax-color': letter.waxColor }}
                        aria-hidden="true"
                      >
                        {letter.sealText}
                      </span>
                      <span className="envelope-prompt">{letter.prompt}</span>
                      <span className="envelope-status">
                        {isOpened ? 'Seal broken · Read again' : 'Tap to unseal'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <article className="letter-sheet">
            <p className="letter-eyebrow">{activeLetter.prompt}</p>
            <h2 className="letter-heading">{activeLetter.title}</h2>
            <p className="letter-body">{activeLetter.body}</p>
            {activeLetter.voiceNoteUrl && (
              <VoiceNotePlayer
                src={activeLetter.voiceNoteUrl}
                label={activeLetter.voiceNoteLabel || 'Voice Note'}
                variant="paper"
                onPlayStart={onVoiceNotePlay}
              />
            )}
            <footer className="letter-footer">
              <Heart size={15} aria-hidden="true" />
              <span>
                {activeLetter.signOff}, {senderName}
              </span>
            </footer>
          </article>
        )}
      </div>
    </dialog>
  );
}
