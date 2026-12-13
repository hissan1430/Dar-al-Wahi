/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { Layout } from './components/Layout';
import { ReadingModeProvider } from './context/ReadingModeContext';
import { Home } from './pages/Home';
import { Search } from './pages/Search';
import { Viewer } from './pages/Viewer';
import { Bookmarks } from './pages/Bookmarks';
import { Notes } from './pages/Notes';
import { Glossary } from './pages/Glossary';

export default function App() {
  return (
    <Router>
      <ReadingModeProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/quote/:slug" element={<Viewer />} />
            <Route path="/article/:slug" element={<Viewer />} />
            <Route path="/poem/:slug" element={<Viewer />} />
            <Route path="/treatise/:slug" element={<Viewer />} />
            <Route path="/video/:slug" element={<Viewer />} />
            <Route path="/audio/:slug" element={<Viewer />} />
            <Route path="/publication/:slug" element={<Viewer />} />
            <Route path="/viewer/:id" element={<Viewer />} />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </ReadingModeProvider>
      <Analytics />
    </Router>
  );
}
