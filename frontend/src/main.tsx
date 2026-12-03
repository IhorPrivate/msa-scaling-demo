import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppConfigProvider, defaultAppConfig } from './context/AppConfigContext';
import { configureHttp } from './services/http';
import './styles/app.less';

// Services are plain modules, not React code: give them the base URL once, before the first render.
configureHttp(defaultAppConfig.apiBaseUrl);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppConfigProvider>
      <App />
    </AppConfigProvider>
  </StrictMode>,
);
