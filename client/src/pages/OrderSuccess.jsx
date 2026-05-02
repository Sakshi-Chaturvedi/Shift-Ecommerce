import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function OrderSuccess() {
  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col">
      <Navbar />
      <main className="pt-32 flex-grow flex items-center justify-center px-8">
        <div className="text-center max-w-lg">
          <span className="material-symbols-outlined text-7xl text-primary mb-8 block" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
          <h1 className="font-headline text-4xl text-on-surface mb-4">Order Confirmed</h1>
          <p className="text-on-surface-variant font-body leading-relaxed mb-12">
            Thank you for your purchase. Your order has been placed successfully and payment has been verified.
            You will receive an email confirmation shortly.
          </p>

          <div className="mb-12 p-6 bg-primary/5 border border-primary/10 rounded-sm inline-block w-full">
            <div className="flex items-center justify-center gap-3 mb-2 text-primary">
              <span className="material-symbols-outlined text-xl">payments</span>
              <span className="font-label text-[10px] tracking-[0.2em] uppercase font-bold">Earn ₹50 Cashback</span>
            </div>
            <p className="text-[11px] text-outline leading-relaxed italic">
              Once your order is delivered, upload a review video to get ₹50 cashback directly to your UPI ID!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/shop"
              className="bg-primary text-white px-10 py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim transition-all"
            >
              Continue Shopping
            </Link>
            <Link
              to="/profile"
              className="border border-outline-variant/30 text-on-surface px-10 py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-surface-container-low transition-all"
            >
              View Orders
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
