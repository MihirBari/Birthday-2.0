import { Sparkles } from 'lucide-react';

export function CountdownBar({ herName }) {
  return (
    <header className="top-bar">
      <div className="brand-pill">
        <Sparkles size={16} aria-hidden="true" />
        <div>
          <span className="brand-eyebrow">Our Universe</span>
          <h1 className="brand-title">For {herName}</h1>
        </div>
      </div>
    </header>
  );
}
