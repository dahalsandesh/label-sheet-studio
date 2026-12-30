import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Templates from './pages/Templates.jsx';
import TemplatePage from './pages/TemplatePage.jsx';
import { About, Contact, Privacy, Terms } from './pages/TrustPages.jsx';
import { TEMPLATES } from './data/templates.js';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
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
      </Layout>
    </BrowserRouter>
  );
}
