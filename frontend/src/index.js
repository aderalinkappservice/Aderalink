import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css';
import App from './App';
import { LanguageProvider } from './i18n';

const googleClientId =
  process.env.REACT_APP_GOOGLE_CLIENT_ID ||
  '663321467561-cr1js171ab40oak0fr56o2snt0bvsjni.apps.googleusercontent.com';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
