import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Templates from './pages/Templates.jsx';
import { About, Contact, Privacy, Terms } from './pages/TrustPages.jsx';
import { TEMPLATES } from './data/templates.js';

const TemplatePage = lazy(() => import('./pages/TemplatePage.jsx'));

const PageLoader = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
    Loading label studio…
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/templates" element={<Templates />} />
            {TEMPLATES.map((tpl) => (
              <Route key={tpl.id} path={`/${tpl.slug}`} element={<TemplatePage template={tpl} />} />
            ))}
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
