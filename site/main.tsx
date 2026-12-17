// The FinMotion site: FinMotion shown on FinUI. It is made of FinUI (every part a person sees is one of FinUI's components,
// and site.css only lays them out; a test holds it to that), and it wears FinMotion as any page does. Invented data only.

import './as-react';
import { createRoot } from 'react-dom/client';
import { App } from './app';

createRoot(document.getElementById('site')!).render(<App />);
