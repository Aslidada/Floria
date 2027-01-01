import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary sectionName="David's Wild World">
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ErrorBoundary>,
);
