import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import * as serviceWorkerRegistration from './serviceWorkerRegistration'; // ✅ PWA támogatás

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// ✅ Service Worker regisztrálás – PWA funkció engedélyezése
serviceWorkerRegistration.register();

// Teljesítménymérés (opcionális)
reportWebVitals();
