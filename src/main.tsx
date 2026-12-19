import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import Home from './components/Home';
import './styles.css';

if (import.meta.env.PROD) {
  registerSW({ immediate: true });
}

// L'inici i l'afinador comparteixen bundle, però tenen entrades HTML pròpies.
const Page = document.documentElement.dataset.page === 'tuner' ? App : Home;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>,
);
