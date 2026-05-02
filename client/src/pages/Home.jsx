import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/StoreContext";
import { formatPrice } from "../utils/currency";
import heroModel from "../assets/Hero-Model.jpg";
import logo from "../assets/Logo.png";
import Navbar from "../components/layout/Navbar";
import api from "../services/api";
import { getOptimizedMediaUrl } from "../utils/cloudinary";
// import V1 from "../assets/V1.mp4";
import v2 from "../assets/v2.mp4";

function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    setStatus("loading");
    try {
      const { data } = await api.post("/subscribe", { email });
      setStatus("success");
      setMessage(data.message || "Thank you for subscribing!");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <section className="py-32 px-8 bg-surface-container-low border-t border-outline-variant/10">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="font-headline text-3xl mb-6">The Shift Letter</h2>
        <p className="font-body text-on-surface-variant mb-12 leading-relaxed">
          Receive weekly updates on new arrivals, exclusive drops, and
          limited-edition collections. Only what matters, nothing more.
        </p>

        {status === "success" ? (
          <p className="font-label text-[11px] tracking-[0.2em] uppercase text-primary animate-in fade-in duration-500">
            {message}
          </p>
        ) : (
          <>
            <form
              className="flex flex-col md:flex-row gap-0 max-w-lg mx-auto border-b border-on-surface/20 focus-within:border-on-surface transition-colors pb-2"
              onSubmit={handleSubscribe}
            >
              <input
                className="bg-transparent border-none focus:ring-0 w-full font-body text-sm py-4 text-center md:text-left placeholder:text-outline/50 uppercase tracking-widest outline-none"
                placeholder="Email Address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
              />
              <button
                className="font-label text-[10px] uppercase tracking-[0.3em] px-8 py-4 hover:text-secondary transition-colors whitespace-nowrap disabled:opacity-50"
                type="submit"
                disabled={status === "loading"}
              >
                {status === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
            {status === "error" && (
              <p className="mt-4 font-label text-[10px] tracking-widest uppercase text-red-500 animate-in fade-in duration-300">
                {message}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const { products, isLoadingProducts, fetchProducts } = useProducts();
  const featuredProducts = products.slice(0, 4);

  useEffect(() => {
    if (products.length === 0) {
      fetchProducts({ page: 1, limit: 12 });
    }
  }, [fetchProducts]);

  if (isLoadingProducts) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-4xl opacity-50">
            refresh
          </span>
          <p className="font-label text-[10px] tracking-widest uppercase text-outline">
            Loading Boutique...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-background font-body selection:bg-secondary-container selection:text-on-secondary-container w-full min-h-screen">
      {/* TopNavBar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[100dvh] min-h-[600px] max-h-[850px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            alt="Shift fashion collection"
            className="w-full h-full object-cover object-[center_20%] grayscale-[20%] brightness-90"
            src={heroModel}
          />
        </div>
        <div className="relative z-10 px-8 md:px-24 w-full">
          <div className="max-w-2xl">
            <p className="font-label text-xs tracking-[0.4em] uppercase text-white/70 mb-6">
              New Season 2024
            </p>
            <h1 className="font-headline text-white text-6xl md:text-8xl leading-[1.1] mb-8 tracking-tighter">
              The Silent <br />
              <span className="italic font-normal">Symmetry</span>
            </h1>
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <Link
                to="/shop"
                className="bg-primary hover:bg-primary-dim text-white font-label px-12 py-5 text-sm uppercase tracking-[0.2em] transition-all duration-300 hover:tracking-[0.3em] inline-block"
              >
                Shop Collection
              </Link>
              <div className="hidden md:block w-px h-16 bg-white/30 self-center"></div>
              <p className="text-white/80 font-body text-sm max-w-xs leading-relaxed">
                Discover premium fashion designed for the modern minimalist who
                values quality, comfort, and timeless style.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals - Horizontal Bento */}
      <section className="py-32 px-8 md:px-24 bg-surface">
        <div className="flex justify-between items-end mb-16">
          <div>
            <span className="font-label text-xs tracking-[0.2em] uppercase text-outline mb-2 block">
              Our Latest Pieces
            </span>
            <h2 className="font-headline text-4xl text-on-surface">
              New Arrivals
            </h2>
          </div>
          <Link
            className="font-label text-xs tracking-widest uppercase border-b border-on-surface/20 pb-1 hover:border-on-surface transition-all"
            to="/shop"
          >
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {featuredProducts.map((product) => {
            const displayPrice = product.variants?.[0]?.price || 0;
            const displayImage = product.variants?.[0]?.images?.[0]?.url || "";
            return (
              <Link
                to={`/product/${product._id}`}
                key={product._id}
                className="group cursor-pointer block"
              >
                <div className="bg-surface-container-lowest mb-6 overflow-hidden">
                  <img
                    alt={product.name}
                    loading="lazy"
                    className="w-full aspect-[4/5] object-cover md:object-contain bg-surface-container-lowest transition-transform duration-700 group-hover:scale-105"
                    src={getOptimizedMediaUrl(displayImage, { width: 500 })}
                  />
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-body text-lg text-on-surface mb-1 group-hover:text-secondary transition-colors">
                      {product.name}
                    </h3>
                    <p className="font-label text-[10px] tracking-widest uppercase text-outline">
                      {product.category}
                    </p>
                  </div>
                  <span className="font-body text-on-surface">
                    {formatPrice(displayPrice)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Promotional Banner - Cashback */}
      <section className="py-12 bg-surface-container-low px-8 md:px-24">
        <div className="bg-primary text-on-primary p-12 md:p-20 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
            <span className="material-symbols-outlined text-[30rem]">
              workspace_premium
            </span>
          </div>
          <div className="z-10 text-center md:text-left">
            <span className="font-label text-[10px] tracking-[0.5em] uppercase opacity-70 mb-4 block">
              Earn Cashback
            </span>
            <h2 className="font-headline text-4xl md:text-5xl mb-6">
              Shop, Review &amp; <br /> Earn Cashback
            </h2>
            <p className="font-body text-on-primary/80 max-w-md leading-relaxed">
              Get rewarded for every verified purchase and eligible review. Earn
              cashback on your orders and use it on future purchases.
            </p>
          </div>
          <div className="z-10 flex flex-col items-center gap-4">
            <Link
              to="/earn-cashback"
              className="bg-white text-primary font-label px-10 py-4 text-xs uppercase tracking-[0.2em] hover:bg-surface-bright transition-colors"
            >
              Explore Cashback
            </Link>
            <p className="font-label text-[9px] tracking-widest uppercase opacity-60">
              *Available on eligible purchases and verified reviews
            </p>
          </div>
        </div>
      </section>

      {/* Video Reviews Section */}
      <section className="py-20 md:py-32 bg-surface">
        <div className="px-6 md:px-24 mb-12 md:mb-20 text-center">
          <h2 className="font-headline text-3xl md:text-5xl mb-4 leading-tight">
            Real Style, Real Reviews
          </h2>
          <p className="font-body text-outline text-sm md:text-base max-w-lg mx-auto">
            Explore how our pieces look beyond the studio through real customer
            experiences.
          </p>
        </div>
        <Link to="/reviews" className="block px-4 md:px-0">
          <div className="relative group w-full h-[450px] md:h-[600px] overflow-hidden cursor-pointer">
            <video
              className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-105"
              src={v2}
              autoPlay
              muted
              loop
              playsInline
            />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-colors duration-500" />
            <div className="absolute inset-0 flex flex-col justify-center items-center text-white p-6">
              <span className="material-symbols-outlined text-4xl md:text-6xl mb-4 md:mb-6 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">
                play_circle
              </span>
              <h3 className="font-headline text-3xl md:text-6xl mb-3 md:mb-4 tracking-tight text-center">
                CUSTOMER STORIES
              </h3>
              <p className="font-body text-xs md:text-sm text-white/70 max-w-xs md:max-w-md text-center mb-6 md:mb-8 leading-relaxed">
                See how real customers style and experience our pieces
              </p>
              <span className="font-label text-[9px] md:text-[10px] tracking-[0.3em] uppercase border-b border-white/60 pb-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-0 md:translate-y-4 md:group-hover:translate-y-0">
                Watch Reviews
              </span>
            </div>
          </div>
        </Link>
      </section>

      {/* Newsletter */}
      <NewsletterSection />

      {/* Footer */}
      <footer className="w-full flex flex-col items-center gap-8 px-4 full-width py-12 bg-[#faf9f7] dark:bg-stone-950 border-t border-stone-200/20 dark:border-stone-800/20 flat no shadows">
        <div className="flex flex-col items-center gap-6">
          <img src={logo} alt="Shift Logo" className="h-6 object-contain" />
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <Link
              className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
              to="/privacy-policy"
            >
              Privacy Policy
            </Link>
            <Link
              className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
              to="/terms-of-service"
            >
              Terms of Service
            </Link>
            <Link
              className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
              to="/shipping-returns"
            >
              Shipping &amp; Returns
            </Link>
            <Link
              className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
              to="/contact"
            >
              Contact
            </Link>
          </div>
        </div>
        <div className="mt-8 text-center">
          <p className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-600 dark:text-stone-400">
            © 2024 SHIFT. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </div>
  );
}
