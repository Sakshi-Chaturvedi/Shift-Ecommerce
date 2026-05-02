import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function TermsOfService() {
  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-32 pb-24 px-8 md:px-24">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-16 border-b border-outline-variant/20 pb-10">
            <span className="font-label text-[10px] tracking-[0.2em] uppercase text-outline block mb-3">Legal</span>
            <h1 className="font-headline text-4xl md:text-5xl tracking-tight text-on-surface mb-4">Terms of Service</h1>
            <p className="font-body text-sm text-outline">Last updated: April 2026</p>
          </div>

          <div className="space-y-16">
            {/* Introduction */}
            <section>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                Welcome to Shift. By using our website, creating an account, or placing an order,
                you agree to the following Terms of Service. Please read them carefully before using our platform.
              </p>
            </section>

            {/* Use of the Website */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Use of the Website</h2>
              <ul className="space-y-3">
                {[
                  'You agree to use the platform lawfully and in accordance with these terms',
                  'You must provide accurate account and order information',
                  'Misuse of the platform may result in account restriction or termination',
                ].map((item, i) => (
                  <li key={i} className="font-body text-on-surface-variant flex items-start gap-3">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Products and Pricing */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Products &amp; Pricing</h2>
              <ul className="space-y-3">
                {[
                  'We make reasonable efforts to display product details accurately',
                  'Prices, availability, and product details may change without prior notice',
                  'We reserve the right to limit or cancel orders if necessary',
                ].map((item, i) => (
                  <li key={i} className="font-body text-on-surface-variant flex items-start gap-3">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Orders */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Orders</h2>
              <ul className="space-y-3">
                {[
                  'Placing an order does not guarantee acceptance',
                  'Orders may be cancelled in cases of stock issues, payment failure, or incorrect information',
                  'Users are responsible for providing correct delivery details',
                ].map((item, i) => (
                  <li key={i} className="font-body text-on-surface-variant flex items-start gap-3">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Payments */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Payments</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                Payments are processed securely through third-party providers such as Razorpay.
                We do not store card details on our servers. All transactions are handled using
                industry-standard encryption and security protocols.
              </p>
            </section>

            {/* Returns and Refunds */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Returns &amp; Refunds</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                Return and refund policies will apply where eligible. Approved refunds will be
                processed according to the applicable refund flow and may take 5–7 business days
                to reflect in your account.
              </p>
            </section>

            {/* Cashback and Rewards */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Cashback &amp; Rewards</h2>
              <ul className="space-y-3">
                {[
                  'Cashback or rewards may apply only to eligible purchases, reviews, or promotional campaigns',
                  'Shift reserves the right to modify or withdraw reward rules at any time',
                ].map((item, i) => (
                  <li key={i} className="font-body text-on-surface-variant flex items-start gap-3">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Accounts */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Accounts</h2>
              <ul className="space-y-3">
                {[
                  'Users are responsible for maintaining the confidentiality of their account credentials',
                  'Shift may suspend accounts involved in fraud, abuse, or suspicious activity',
                ].map((item, i) => (
                  <li key={i} className="font-body text-on-surface-variant flex items-start gap-3">
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Intellectual Property</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                All website content, branding, visuals, and design assets belong to Shift unless
                otherwise stated. Unauthorized copying, reproduction, or reuse of any content
                is strictly prohibited.
              </p>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Limitation of Liability</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                Shift is not liable for indirect, incidental, or consequential damages arising
                from use of the platform. We do our best to keep the platform accurate and
                functional, but cannot guarantee uninterrupted or error-free service at all times.
              </p>
            </section>

            {/* Changes to Terms */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Changes to Terms</h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                We may update these Terms of Service from time to time. Continued use of the
                platform after changes have been made implies acceptance of the updated terms.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">Contact Us</h2>
              <p className="font-body text-on-surface-variant leading-relaxed mb-4">
                If you have any questions about these Terms of Service, please contact us at:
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
