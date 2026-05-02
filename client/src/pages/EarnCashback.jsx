import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

const STEPS = [
  {
    number: "01",
    title: "Curate & Order",
    desc: "Discover our latest collections and order your favorite pieces. High-quality fashion is the first step.",
  },
  {
    number: "02",
    title: "Style & Capture",
    desc: "Style your new arrivals and record a 30-60 second video showcasing the fit, fabric, and detail.",
  },
  {
    number: "03",
    title: "Direct Upload",
    desc: "Go to your profile’s order history and select the item you’ve received to upload your review.",
  },
  {
    number: "04",
    title: "Curation Check",
    desc: "Our team will moderate your review within 48 hours to ensure it meets our quality guidelines.",
  },
  {
    number: "05",
    title: "Instant Reward",
    desc: "Once approved, receive ₹50 directly to your UPI ID. It’s that simple.",
  },
];

const GUIDELINES = {
  dos: [
    "Film in natural, soft daylight",
    "Show close-ups of fabric texture",
    "Mention the fit and styling tips",
    "Keep background minimal & clean",
  ],
  donts: [
    "Use low-light or blurry video",
    "Display other brand logos",
    "Use loud background music",
    "Submit videos shorter than 20s",
  ],
};

export default function EarnCashback() {
  return (
    <div className="bg-[#FAF9F6] text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-[100vh] flex items-center justify-center overflow-hidden border-b border-outline-variant/10">
          <div className="absolute inset-0 z-0 scale-105 opacity-5 animate-pulse duration-[5000ms]">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary rounded-full blur-[160px]" />
          </div>

          <div className="relative z-10 text-center max-w-4xl mx-auto px-8">
            <span className="font-label text-[10px] tracking-[0.4em] uppercase text-primary mb-8 block animate-in fade-in slide-in-from-bottom-4 duration-1000">
              The Review Program
            </span>
            <h1 className="text-6xl md:text-8xl font-headline font-light tracking-tight text-on-surface leading-[1.1] mb-10 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
              Your Perspective <br />
              <span className="italic">is Rewarded.</span>
            </h1>
            <p className="font-body text-lg md:text-xl text-outline max-w-2xl mx-auto leading-relaxed mb-14 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
              Share your authentic styling experience. Upload a high-fidelity
              video review and receive{" "}
              <span className="text-on-surface font-semibold">
                ₹50 cashback
              </span>{" "}
              directly to your account.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
              <a
                href="#how-it-works"
                className="bg-primary text-on-primary px-12 py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim transition-all duration-300 shadow-xl"
              >
                See How It Works
              </a>
              <Link
                to="/shop"
                className="text-on-surface px-12 py-5 font-label text-[11px] tracking-[0.3em] uppercase border border-outline-variant/30 hover:border-on-surface transition-all duration-300"
              >
                Browse Shop
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-32 bg-white">
          <div className="max-w-[1280px] mx-auto px-12">
            <div className="mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="max-w-xl">
                <span className="font-label text-[10px] tracking-[0.3em] uppercase text-outline mb-4 block">
                  The Process
                </span>
                <h2 className="text-4xl md:text-5xl font-headline font-normal text-on-surface">
                  Precision in every step.
                </h2>
              </div>
              <p className="text-outline font-body text-sm max-w-xs md:mb-2">
                A seamless integration into your shopping journey, designed for
                transparency and ease.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-12 lg:gap-16">
              {STEPS.map((step, idx) => (
                <div key={idx} className="group flex flex-col">
                  <span className="text-5xl font-headline italic text-outline-variant/20 mb-8 block group-hover:text-primary/30 transition-colors duration-500">
                    {step.number}
                  </span>
                  <h3 className="text-lg font-headline font-semibold text-on-surface mb-4 tracking-tight uppercase tracking-[0.05em]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-outline leading-relaxed font-body">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quality Guidelines - Visual Do's & Don'ts */}
        <section className="py-32 bg-[#FAF9F6] border-y border-outline-variant/10">
          <div className="max-w-[1280px] mx-auto px-12">
            <div className="text-center mb-24">
              <span className="font-label text-[10px] tracking-[0.3em] uppercase text-outline mb-4 block">
                Quality Matters
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-normal text-on-surface italic">
                Capture the Excellence.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
              {/* Do's */}
              <div className="bg-white p-12 lg:p-16 border border-outline-variant/10 shadow-sm">
                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-outline-variant/10">
                  <span className="material-symbols-outlined text-green-600 text-3xl">
                    check_circle
                  </span>
                  <h3 className="font-label text-sm uppercase tracking-[0.2em] font-bold">
                    The Creative Vision
                  </h3>
                </div>
                <ul className="space-y-8">
                  {GUIDELINES.dos.map((item, i) => (
                    <li key={i} className="flex gap-4 items-start group">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0 group-hover:scale-125 transition-transform" />
                      <p className="font-body text-on-surface leading-snug">
                        {item}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Don'ts */}
              <div className="bg-white p-12 lg:p-16 border border-outline-variant/10 shadow-sm">
                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-outline-variant/10">
                  <span className="material-symbols-outlined text-red-500 text-3xl">
                    cancel
                  </span>
                  <h3 className="font-label text-sm uppercase tracking-[0.2em] font-bold">
                    Avoid the Common
                  </h3>
                </div>
                <ul className="space-y-8">
                  {GUIDELINES.donts.map((item, i) => (
                    <li key={i} className="flex gap-4 items-start group">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0 group-hover:scale-125 transition-transform" />
                      <p className="font-body text-on-surface leading-snug">
                        {item}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Rules & Payout */}
        <section className="py-32 bg-white">
          <div className="max-w-[1280px] mx-auto px-12 flex flex-col lg:flex-row gap-20">
            <div className="lg:w-1/2">
              <span className="font-label text-[10px] tracking-[0.3em] uppercase text-outline mb-4 block">
                The Terms
              </span>
              <h2 className="text-4xl md:text-5xl font-headline font-normal text-on-surface mb-8">
                Transparent <br />
                Rewards.
              </h2>
              <div className="h-1 w-20 bg-primary mb-12" />
              <p className="font-body text-lg text-outline leading-relaxed mb-8">
                We believe in the power of authenticity. Our cashback program is
                built on mutual respect and quality representation of our craft.
              </p>
            </div>

            <div className="lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-12">
              <div className="space-y-4 pt-4">
                <h4 className="font-headline font-bold uppercase tracking-widest text-[11px] border-b border-outline-variant/20 pb-4">
                  Eligibility
                </h4>
                <p className="text-xs text-outline font-body leading-relaxed">
                  Available on orders above ₹1,999. Video upload option
                  activates immediately upon delivery confirmation.
                </p>
              </div>
              <div className="space-y-4 pt-4">
                <h4 className="font-headline font-bold uppercase tracking-widest text-[11px] border-b border-outline-variant/20 pb-4">
                  Timeframe
                </h4>
                <p className="text-xs text-outline font-body leading-relaxed">
                  Uploads must be submitted within 7 days of delivery to be
                  eligible for the ₹500 cashback reward.
                </p>
              </div>
              <div className="space-y-4 pt-4 border-t border-outline-variant/10 lg:border-t-0 lg:pt-4">
                <h4 className="font-headline font-bold uppercase tracking-widest text-[11px] border-b border-outline-variant/20 pb-4">
                  Approval
                </h4>
                <p className="text-xs text-outline font-body leading-relaxed">
                  Curation takes up to 48 hours. You will be notified via email
                  of the approval status.
                </p>
              </div>
              <div className="space-y-4 pt-4 border-t border-outline-variant/10 lg:border-t-0 lg:pt-4">
                <h4 className="font-headline font-bold uppercase tracking-widest text-[11px] border-b border-outline-variant/20 pb-4">
                  Disbursement
                </h4>
                <p className="text-xs text-outline font-body leading-relaxed">
                  Cashback is sent via UPI to the ID provided during upload.
                  Typical processing time is 2-4 business days post-approval.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Where to Upload & Tracking */}
        <section className="py-32 bg-[#0F1110] text-[#FAF9F6]">
          <div className="max-w-[1280px] mx-auto px-12">
            <div className="flex flex-col md:flex-row gap-16 items-center">
              <div className="md:w-1/2 space-y-12">
                <div>
                  <span className="font-label text-[10px] tracking-[0.3em] uppercase text-primary mb-4 block">
                    The Dashboard
                  </span>
                  <h2 className="text-4xl md:text-5xl font-headline font-normal leading-tight italic">
                    Trace Your Journey.
                  </h2>
                </div>

                <div className="space-y-8">
                  <div className="flex gap-6 items-start">
                    <span className="material-symbols-outlined text-primary text-2xl">
                      account_circle
                    </span>
                    <div>
                      <h4 className="font-label text-xs uppercase tracking-widest mb-2 font-bold">
                        1. Visit Your Profile
                      </h4>
                      <p className="text-sm font-body text-outline-variant leading-relaxed">
                        Login and navigate to the 'Orders' section in your
                        account dashboard.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-6 items-start">
                    <span className="material-symbols-outlined text-primary text-2xl">
                      video_stable
                    </span>
                    <div>
                      <h4 className="font-label text-xs uppercase tracking-widest mb-2 font-bold">
                        2. Trigger Review
                      </h4>
                      <p className="text-sm font-body text-outline-variant leading-relaxed">
                        Locate your delivered order and click 'Upload Review
                        Video' on your desired item.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-6 items-start">
                    <span className="material-symbols-outlined text-primary text-2xl">
                      query_stats
                    </span>
                    <div>
                      <h4 className="font-label text-xs uppercase tracking-widest mb-2 font-bold">
                        3. Monitor Status
                      </h4>
                      <p className="text-sm font-body text-outline-variant leading-relaxed">
                        Track your pending and approved rewards in the
                        'Cashback' tab of your profile.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:w-1/2 relative">
                <div className="aspect-[4/3] bg-surface-container-low shadow-[0_40px_100px_rgba(0,0,0,0.4)] relative overflow-hidden group">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-700" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center p-8 bg-white/5 backdrop-blur-xl border border-white/10 max-w-xs scale-90 group-hover:scale-100 transition-transform duration-700">
                      <p className="font-headline text-lg italic mb-2">
                        Designed for
                      </p>
                      <p className="font-label text-[10px] tracking-[0.4em] uppercase font-bold text-primary">
                        Intuitive Flow
                      </p>
                    </div>
                  </div>
                </div>
                {/* Decorative Elements */}
                <div className="absolute -top-10 -right-10 w-40 h-40 border border-primary/20 -z-10" />
                <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-primary/5 rounded-full blur-3xl -z-10" />
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-40 bg-white text-center">
          <div className="max-w-2xl mx-auto px-8">
            <h2 className="text-5xl md:text-6xl font-headline font-light text-on-surface mb-12">
              Ready to <span className="italic">Influence?</span>
            </h2>
            <Link
              to="/profile"
              className="inline-block bg-primary text-on-primary px-16 py-6 font-label text-[12px] tracking-[0.4em] uppercase hover:bg-primary-dim transition-all duration-300 shadow-2xl hover:translate-y-[-4px] active:translate-y-0"
            >
              Check Eligibility
            </Link>
            <p className="mt-12 text-outline text-[10px] uppercase tracking-widest font-label">
              Join 500+ curators who shared their style.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
