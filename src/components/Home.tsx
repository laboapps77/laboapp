import { useCallback, useEffect, useMemo, useState } from 'react';
import { Brand } from './Brand';
import { InstallDialog } from './InstallDialog';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Només es mostra «Instal·la» en un ordinador on l'app encara no està instal·lada. */
function shouldShowInstall(): boolean {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  if (
    window.matchMedia('(display-mode: standalone)').matches ||
    navigatorWithStandalone.standalone === true
  ) {
    return false;
  }

  const userAgent = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(userAgent)) return false;
  if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return false;
  return /Win|Mac|X11|Linux/i.test(navigator.platform) || /Windows|Macintosh|Linux/i.test(userAgent);
}

export default function Home() {
  const [showInstall, setShowInstall] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const canInstall = useMemo(shouldShowInstall, []);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const closeInstall = useCallback(() => setShowInstall(false), []);
  const install = useCallback(async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
    setShowInstall(false);
  }, [installEvent]);

  const base = import.meta.env.BASE_URL;

  return (
    <div className="app home">
      <header className="topbar">
        <Brand />
        <div className="topbar-actions">
          {canInstall && (
            <button className="ghost" onClick={() => setShowInstall(true)}>
              Instal·la
            </button>
          )}
        </div>
      </header>

      {showInstall && (
        <InstallDialog
          onClose={closeInstall}
          onNativeInstall={installEvent ? () => void install() : undefined}
        />
      )}

      <main className="home-main">
        <div className="home-logo">
          <img src={`${base}laboratori-musical.png`} alt="Laboratori Musical" />
        </div>

        <p className="home-tagline">Afinador i metrònom en una sola app.</p>

        <nav className="home-apps" aria-label="Eines de Labo App">
          <a className="home-app" href={`${base}afinador/`}>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
              <path
                d="M9 3v8a3 3 0 0 0 6 0V3M12 14v7M9.5 21h5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            <span className="home-app-name">Afinador</span>
            <span className="home-app-desc">Afina el teu instrument</span>
          </a>
          <a className="home-app" href={`${base}metronom/`}>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
              <path
                d="M9 4h6l3 17H6L9 4Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M12 15V2M9.5 11h5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="12" cy="15" r="1.2" fill="currentColor" />
            </svg>
            <span className="home-app-name">Metrònom</span>
            <span className="home-app-desc">Marca el tempo</span>
          </a>
        </nav>
      </main>
    </div>
  );
}
