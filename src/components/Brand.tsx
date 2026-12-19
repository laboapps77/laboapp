import { useEffect, useRef, useState } from 'react';

/** Capçalera comuna: nom de l'app i informació sobre qui l'ha creada. */
export function Brand() {
  const [showAbout, setShowAbout] = useState(false);
  const brandRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showAbout) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!brandRef.current?.contains(event.target as Node)) setShowAbout(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowAbout(false);
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showAbout]);

  return (
    <div className="brand" ref={brandRef}>
      <span className="brand-mark" aria-hidden="true" />
      <span>Labo App</span>
      <button
        className="brand-info"
        onClick={() => setShowAbout((value) => !value)}
        aria-expanded={showAbout}
        aria-controls="about-popover"
        aria-label="Sobre Labo App"
        title="Sobre Labo App"
      >
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M12 11v5.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="12" cy="7.7" r="1.1" fill="currentColor" />
        </svg>
      </button>
      {showAbout && (
        <div id="about-popover" className="about-popover" role="status">
          Aplicació creada per{' '}
          <a
            href="https://www.instagram.com/danicano.music/"
            target="_blank"
            rel="noreferrer"
          >
            Dani Cano
          </a>{' '}
          per a{' '}
          <a
            href="https://www.instagram.com/laboratorimusical/"
            target="_blank"
            rel="noreferrer"
          >
            Laboratori Musical
          </a>
        </div>
      )}
    </div>
  );
}
