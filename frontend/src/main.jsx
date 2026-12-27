import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthWatchlistProvider } from './context/AuthWatchlistContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthWatchlistProvider>
          <App />
        </AuthWatchlistProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
);
