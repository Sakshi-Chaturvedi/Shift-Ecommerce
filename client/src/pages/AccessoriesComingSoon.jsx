import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function AccessoriesComingSoon() {
  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow flex items-center justify-center pt-24 pb-24">
        <div className="text-center max-w-xl mx-auto px-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
          {/* Decorative line */}
          <div className="h-px w-16 bg-primary/40 mx-auto mb-10" />

          <span className="font-['Manrope'] text-[10px] tracking-[0.3em] uppercase text-outline block mb-4">Coming Soon</span>

          <h1 className="text-5xl md:text-6xl font-headline font-normal tracking-tight text-on-surface leading-tight mb-6">
            Accessories
          </h1>

          <p className="font-body text-lg text-outline max-w-md mx-auto leading-relaxed mb-4">
            We're curating something exceptional.
          </p>
          <p className="font-body text-sm text-outline-variant max-w-sm mx-auto leading-relaxed mb-12">
            Our accessories collection is being thoughtfully designed with the same attention to detail and craftsmanship you've come to expect. Stay tuned.
          </p>

          {/* Decorative line */}
          <div className="h-px w-16 bg-outline-variant/20 mx-auto mb-12" />

          <Link
            to="/shop"
            className="inline-block bg-primary text-on-primary px-12 py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 shadow-[0_20px_40px_rgba(47,51,49,0.06)]"
          >
            Explore Apparel
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
