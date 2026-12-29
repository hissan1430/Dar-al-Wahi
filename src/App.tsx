/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ComponentType, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Layout } from './components/Layout';
import { CreatorStudioErrorBoundary } from './components/CreatorStudioErrorBoundary';
import { ReadingModeProvider } from './context/ReadingModeContext';
import { Home } from './pages/Home';
import { Search } from './pages/Search';
import { Viewer } from './pages/Viewer';
import { Bookmarks } from './pages/Bookmarks';
import { Notes } from './pages/Notes';
import { StudyHub } from './pages/StudyHub';
import { Glossary } from './pages/Glossary';
import { Scholars } from './pages/Scholars';
import { Sources } from './pages/Sources';

function lazyWithRetry<T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await importer();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return await importer();
    }
  });
}

const CreatorStudio = lazyWithRetry(() => import('./pages/CreatorStudio'));

export default function App() {
  return (
    <Router>
      <ReadingModeProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/scholars" element={<Scholars />} />
            <Route path="/scholars/:slug" element={<Scholars />} />
            <Route path="/sources" element={<Sources />} />
            <Route path="/sources/:slug" element={<Sources />} />
            <Route path="/quote/:slug" element={<Viewer />} />
            <Route path="/article/:slug" element={<Viewer />} />
            <Route path="/poem/:slug" element={<Viewer />} />
            <Route path="/treatise/:slug" element={<Viewer />} />
            <Route path="/video/:slug" element={<Viewer />} />
            <Route path="/audio/:slug" element={<Viewer />} />
            <Route path="/publication/:slug" element={<Viewer />} />
            <Route path="/viewer/:id" element={<Viewer />} />
            <Route path="/study" element={<StudyHub />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route
              path="/creator-studio"
              element={
                <CreatorStudioErrorBoundary>
                  <Suspense
                    fallback={
                      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center font-sans text-xs uppercase tracking-[0.14em] text-[#6B645A]">
                        Loading Studio…
                      </div>
                    }
                  >
                    <CreatorStudio />
                  </Suspense>
                </CreatorStudioErrorBoundary>
              }
            />
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </ReadingModeProvider>
      <SpeedInsights />
    </Router>
  );
}
