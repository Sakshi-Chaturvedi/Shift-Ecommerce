import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function PrivacyPolicy() {
  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-32 pb-24 px-8 md:px-24">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-16 border-b border-outline-variant/20 pb-10">
            <span className="font-label text-[10px] tracking-[0.2em] uppercase text-outline block mb-3">Legal</span>
            <h1 className="font-headline text-4xl md:text-5xl tracking-tight text-on-surface mb-4">Privacy Policy</h1>
            <p className="font-body text-sm text-outline">Last updated: April 2026</p>
          </div>

          {/* Introduction */}
          <div className="space-y-16">
            <section>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                At Shift, we value your privacy and are committed to protecting your personal information.
                This Privacy Policy explains how we collect, use, and safeguard your data when you use our platform.
              </p>
            </section>

            {/* Information We Collect */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Information We Collect</h2>
              <ul className="space-y-3">
                <li className="font-body text-on-surface-variant flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  Name, email address, phone number, and shipping address
                </li>
                <li className="font-body text-on-surface-variant flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  Order history, cart contents, and wishlist items
                </li>
                <li className="font-body text-on-surface-variant flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  Usage data, browsing behaviour, and device information
                </li>
              </ul>
            </section>

            {/* How We Use Your Information */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">How We Use Your Information</h2>
              <ul className="space-y-3">
                {[
                  'Process and fulfil your orders',
                  'Manage your account and preferences',
                  'Improve our platform and user experience',
                  'Send order updates and delivery notifications',
                  'Provide cashback rewards and loyalty benefits',
                  'Send promotional emails (only if you have subscribed)',
                ].map((item, i) => (
                  <li key={i} className="font-body text-on-surface-variant flex items-start gap-3">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Payment Information */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Payment Information</h2>
              <p className="font-body text-on-surface-variant leading-relaxed mb-3">
                We do not store your card details on our servers. All payment transactions are processed
                securely through Razorpay, which is PCI-DSS compliant and uses industry-standard encryption.
              </p>
            </section>

            {/* Sharing of Information */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Sharing of Information</h2>
              <p className="font-body text-on-surface-variant leading-relaxed mb-3">
                We do not sell, rent, or trade your personal data with third parties. Your information may
                only be shared with trusted payment processors and delivery partners solely for the purpose
                of fulfilling your orders.
              </p>
            </section>

            {/* Cookies */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Cookies</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                We use cookies and similar technologies to improve site functionality, remember your
                preferences, and enhance your overall browsing experience. You can manage cookie
                preferences through your browser settings.
              </p>
            </section>

            {/* User Rights */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Your Rights</h2>
              <p className="font-body text-on-surface-variant leading-relaxed mb-4">
                You have the right to:
              </p>
              <ul className="space-y-3">
                <li className="font-body text-on-surface-variant flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  Access the personal data we hold about you
                </li>
                <li className="font-body text-on-surface-variant flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  Update or correct inaccurate information
                </li>
                <li className="font-body text-on-surface-variant flex items-start gap-3">
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  Request deletion of your account and associated data
                </li>
              </ul>
            </section>

            {/* Email Communication */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Email Communication</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                If you have subscribed to our newsletter, you may receive updates on new arrivals,
                promotions, and exclusive offers. Every promotional email includes an unsubscribe
                option so you can opt out at any time.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Contact Us</h2>
              <p className="font-body text-on-surface-variant leading-relaxed mb-4">
                If you have any questions about this Privacy Policy or wish to exercise your data rights,
                please contact us at:
              </p>
              <a
                href="mailto:support@shift.com"
                className="font-label text-[11px] tracking-[0.2em] uppercase text-primary hover:text-primary-dim transition-colors border-b border-primary/30 pb-1"
              >
                support@shift.com
              </a>
            </section>

            {/* Back to Home */}
            <div className="pt-8 border-t border-outline-variant/20">
              <Link
                to="/"
                className="font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-on-surface transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-base">arrow_back</span>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
