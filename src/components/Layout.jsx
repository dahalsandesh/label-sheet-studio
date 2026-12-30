import React from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Printer size={18} />
            </span>
            <span className="text-base sm:text-lg">LabelSheet Studio</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <Link to="/templates" className="hover:text-teal-700">Templates</Link>
            <Link to="/about" className="hidden sm:inline hover:text-teal-700">About</Link>
            <Link to="/contact" className="hidden sm:inline hover:text-teal-700">Contact</Link>
            <Link
              to="/avery-5160-label-generator"
              className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 sm:text-sm"
            >
              Create Labels
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            © {new Date().getFullYear()} LabelSheet Studio · 100% browser-based · Zero watermarks · No signup required.
          </div>
          <div className="flex flex-wrap gap-4 font-medium">
            <Link to="/templates" className="hover:text-slate-900">All Templates</Link>
            <Link to="/about" className="hover:text-slate-900">About</Link>
            <Link to="/privacy" className="hover:text-slate-900">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-900">Terms</Link>
            <Link to="/contact" className="hover:text-slate-900">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
