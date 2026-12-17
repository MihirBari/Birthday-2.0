import { useState } from 'react';
import { BookOpen, GalleryHorizontal, Globe2, MapPin, Play } from 'lucide-react';
import { PlacesGlobe } from './PlacesGlobe';
import { Scrapbook, ScrapbookSaveButton } from './Scrapbook';

/**
 * Dedicated `/memories` page housing Polaroid Story Chapters and the "Our Places" 3D Star Globe,
 * keeping the main 3D cosmos stage spacious and uncluttered.
 */
export function MemoriesPage({
  memories,
  places,
  onOpenMemory,
  onStartGuidedTour,
  scrapbook,
  onToggleScrapbookMemory,
  herName,
}) {
  const [tab, setTab] = useState('places'); // 'places' | 'chapters'
  const [selectedPlace, setSelectedPlace] = useState(places[0] || null);

  return (
    <section className="route-panel route-panel--wide" aria-label="Our Story and Places">
      <div className="route-panel__header">
        <div>
          <span className="route-eyebrow">Our Story</span>
          <h2 className="route-title">Memories &amp; Places</h2>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Story views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'places'}
            className={`segmented-tab ${tab === 'places' ? 'is-active' : ''}`}
            onClick={() => setTab('places')}
          >
            <Globe2 size={15} aria-hidden="true" />
            <span>Our Places 3D</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'chapters'}
            className={`segmented-tab ${tab === 'chapters' ? 'is-active' : ''}`}
            onClick={() => setTab('chapters')}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>Polaroids ({memories.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'scrapbook'}
            className={`segmented-tab ${tab === 'scrapbook' ? 'is-active' : ''}`}
            onClick={() => setTab('scrapbook')}
          >
            <GalleryHorizontal size={15} aria-hidden="true" />
            <span>Scrapbook</span>
          </button>
        </div>
      </div>

      {tab === 'places' ? (
        <div className="places-layout">
          <div className="places-globe-wrap">
            <PlacesGlobe
              places={places}
              selectedPlaceId={selectedPlace?.id}
              onSelectPlace={setSelectedPlace}
            />
            <p className="places-globe-hint">Drag to spin Earth · Tap any glowing pin</p>
          </div>

          <div className="places-sidebar">
            <div className="places-chips" role="list">
              {places.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`place-chip ${selectedPlace?.id === p.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedPlace(p)}
                >
                  <MapPin size={13} style={{ color: p.color }} aria-hidden="true" />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            {selectedPlace && (
              <article className="place-detail-card">
                <span className="detail-tag" style={{ color: selectedPlace.color }}>
                  {selectedPlace.tag}
                </span>
                <h3>{selectedPlace.name}</h3>
                <p>{selectedPlace.note}</p>
              </article>
            )}
          </div>
        </div>
      ) : tab === 'scrapbook' ? (
        <Scrapbook {...scrapbook} memories={memories} herName={herName} onOpenMemory={onOpenMemory} onBrowse={() => setTab('chapters')} />
      ) : (
        <div className="chapters-section">
          <div className="chapters-toolbar">
            <p className="dialog-intro">
              Tap any chapter card to inspect it, or launch the 3D Guided Story Tour across the cosmos.
            </p>
            <button type="button" className="glass-btn glass-btn--primary" onClick={onStartGuidedTour}>
              <Play size={15} aria-hidden="true" />
              <span>Play 3D Tour</span>
            </button>
          </div>

          <ul className="chapters-grid">
            {memories.map((mem) => (
              <li key={mem.id}>
                <button
                  type="button"
                  className="chapter-card"
                  onClick={() => onOpenMemory(mem)}
                >
                  <span
                    className="chapter-card__badge"
                    style={{ '--card-accent': mem.accent || '#f472b6' }}
                  >
                    {mem.imageUrl ? (
                      <img src={mem.imageUrl} alt={mem.title} />
                    ) : (
                      <span>{mem.emoji}</span>
                    )}
                  </span>
                  <div className="chapter-card__copy">
                    <span className="detail-tag">{mem.date}</span>
                    <strong>{mem.title}</strong>
                    <p>{mem.caption}</p>
                  </div>
                </button>
                <ScrapbookSaveButton
                  memory={mem}
                  saved={scrapbook.draft.memoryIds.includes(mem.id)}
                  onToggle={onToggleScrapbookMemory}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
