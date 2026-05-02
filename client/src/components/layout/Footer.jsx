import React from "react";
import { Link } from 'react-router-dom';
import logo from '../../assets/Logo.png';

export default function Footer() {
  return (
    <footer className="w-full flex flex-col items-center gap-8 px-4 py-12 bg-background border-t border-outline-variant/20">
      <div className="flex flex-col items-center gap-6">
        <img src={logo} alt="Shift Logo" className="h-6 object-contain" />
        <div className="flex flex-wrap justify-center gap-8 md:gap-16">
          <Link to="/earn-cashback" className="font-label text-[10px] tracking-[0.2em] uppercase text-outline underline decoration-primary/30 underline-offset-4 hover:text-primary transition-colors">Earn Cashback</Link>
          <Link to="/privacy-policy" className="font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-on-surface transition-colors">Privacy Policy</Link>
          <Link to="/terms-of-service" className="font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-on-surface transition-colors">Terms of Service</Link>
          <Link to="/shipping-returns" className="font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-on-surface transition-colors">Shipping &amp; Returns</Link>
          <Link to="/contact" className="font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-on-surface transition-colors">Contact</Link>
        </div>
      </div>
      <div className="mt-8 text-center">
        <p className="font-label text-[10px] tracking-[0.2em] uppercase text-outline">© 2024 SHIFT. ALL RIGHTS RESERVED.</p>
      </div>
    </footer>
  );
}
