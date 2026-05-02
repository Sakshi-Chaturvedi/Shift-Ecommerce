import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function ShippingReturns() {
  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-32 pb-24 px-8 md:px-24">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-16 border-b border-outline-variant/20 pb-10">
            <span className="font-label text-[10px] tracking-[0.2em] uppercase text-outline block mb-3">
              Legal &amp; Policy
            </span>
            <h1 className="font-headline text-4xl md:text-5xl tracking-tight text-on-surface mb-4">
              Shipping &amp; Returns
            </h1>
            <p className="font-body text-sm text-outline">
              Last updated: April 2026
            </p>
          </div>

          <div className="space-y-16">
            {/* Introduction */}
            <section>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                At Shift, we aim to make your shopping experience smooth from
                checkout to delivery. Please review our shipping and return
                policies below.
              </p>
            </section>

            {/* Shipping */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Shipping
              </h2>
              <ul className="space-y-3">
                {[
                  "Orders are typically processed within 1–3 hours in your city.",
                  "Delivery timelines may vary depending on location and availability",
                  "Once your order is shipped, tracking details will be provided where applicable",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Delivery */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Delivery
              </h2>
              <ul className="space-y-3">
                {[
                  "Delivery times may differ based on region, or courier availability",
                  "Delays may occasionally occur during peak demand, holidays, or unforeseen logistics issues",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Shipping Charges */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Shipping Charges
              </h2>
              <ul className="space-y-3">
                {[
                  "Shipping charges, if any, will be shown at checkout",
                  "Promotional free shipping may apply to eligible orders",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Order Tracking */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Order Tracking
              </h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                Users can track eligible orders from their account or order
                section once tracking details are available.
              </p>
            </section>

            {/* Returns */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Returns
              </h2>
              <ul className="space-y-3">
                {[
                  "Returns are accepted only for eligible products and within the allowed return window",
                  "Products must be unused, unworn, and returned in original condition with tags and packaging where applicable",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Non-Returnable Items */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Non-Returnable Items
              </h2>
              <ul className="space-y-3">
                {[
                  "Certain items may not be eligible for return due to hygiene, limited edition status, or other product-specific reasons",
                  "Such exclusions should be clearly indicated where applicable",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Return Approval */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Return Approval
              </h2>
              <ul className="space-y-3">
                {[
                  "Return requests may be reviewed before approval",
                  "Shift reserves the right to decline returns that do not meet return conditions",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Refunds */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Refunds
              </h2>
              <ul className="space-y-3">
                {[
                  "Approved refunds will be processed to the original payment method or as store credit, depending on policy and payment method",
                  "Refund timelines may vary based on payment provider or bank processing times",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Exchange Policy */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Exchange Policy
              </h2>
              <ul className="space-y-3">
                {[
                  "Exchanges may be supported depending on availability and policy",
                  "If exchange functionality is not active yet, please contact support for assistance",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="font-body text-on-surface-variant flex items-start gap-3"
                  >
                    <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* Damaged or Incorrect Orders */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Damaged or Incorrect Orders
              </h2>
              <p className="font-body text-on-surface-variant leading-relaxed">
                If you receive a damaged, defective, or incorrect item, please
                contact our support team promptly for a resolution. Wait for
                further instructions before sending the item back.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 className="font-headline text-2xl text-on-surface mb-6">
                Contact Us
              </h2>
              <p className="font-body text-on-surface-variant leading-relaxed mb-4">
                If you have any questions or need to request a return, please
                contact us at:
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
                <span className="material-symbols-outlined text-base">
                  arrow_back
                </span>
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
