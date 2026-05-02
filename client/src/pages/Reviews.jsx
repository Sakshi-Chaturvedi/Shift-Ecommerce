import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import api from "../services/api";
import { getOptimizedMediaUrl } from "../utils/cloudinary";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

// Sample review video placeholders — these will be replaced by real review media from the API
const SAMPLE_VIDEOS = [
  "https://videos.pexels.com/video-files/5708820/5708820-uhd_2560_1440_25fps.mp4",
  "https://videos.pexels.com/video-files/4536462/4536462-uhd_2560_1440_25fps.mp4",
  "https://videos.pexels.com/video-files/6567996/6567996-uhd_2560_1440_30fps.mp4",
];

export default function Reviews() {
  const { products } = useStore();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);


  useEffect(() => {
    fetchReviews(1, true);
  }, []);

  const fetchReviews = async (pageNum, isInitial = false) => {
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {

      const { data } = await api.get(`/reviews/approved?page=${pageNum}&limit=6`);
      


      if (data.results) {
        const approvedReviews = data.results.filter(r => r.status === "approved");

        
        setReviews(prev => {
          const finalReviews = isInitial ? approvedReviews : [...prev, ...approvedReviews];

          return finalReviews;
        });
        
        setHasMore(data.currentPage < data.totalPages);
      }
    } catch (err) {
      if (import.meta.env.DEV) console.error("[DEBUG] Failed to fetch reviews:", err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchReviews(nextPage);
  };

  // Body Scroll Lock
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen]);

  const openModal = (review) => {
    setSelectedReview(review);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedReview(null);
  };


  // Show real reviews if available, else show placeholder grid
  const hasRealReviews = reviews.length > 0;


  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Video */}
      <section className="relative w-full h-[70vh] min-h-[500px] overflow-hidden">
        <video
          className="w-full h-full object-cover"
          src="https://videos.pexels.com/video-files/5708820/5708820-uhd_2560_1440_25fps.mp4"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex flex-col justify-center items-center text-white text-center px-8">
          <span className="font-label text-[10px] tracking-[0.5em] uppercase opacity-70 mb-4 block">
            Customer Reviews
          </span>
          <h1 className="font-headline text-5xl md:text-7xl mb-6 tracking-tight">
            Real Style, Real Reviews
          </h1>
          <p className="font-body text-base text-white/70 max-w-lg leading-relaxed">
            Discover authentic customer experiences — real people, real outfits,
            real opinions.
          </p>
        </div>
      </section>

      {/* Reviews Grid */}
      <main className="flex-grow pt-24 pb-32 px-8 md:px-24">
        <div className="max-w-[1400px] mx-auto">
          <div className="mb-16 text-center">
            <h2 className="font-headline text-3xl mb-4">Video Reviews</h2>
            <p className="font-body text-outline max-w-md mx-auto">
              Watch how our community styles and reviews their favourite pieces.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <span className="material-symbols-outlined animate-spin text-4xl opacity-50">
                refresh
              </span>
            </div>
          ) : hasRealReviews ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 xl:gap-8">
              {reviews.map((review) => {
                const productMainImage =
                  review.product?.variants?.[0]?.images?.[0]?.url ||
                  review.product?.images?.[0]?.url ||
                  "";

                return (
                  <article key={review._id} className="group flex flex-col">
                    <div className="mx-auto w-full max-w-[320px]">
                      <div 
                        className="relative h-[360px] sm:h-[380px] overflow-hidden rounded-[28px] bg-surface-container-low shadow-lg border border-outline-variant/10 cursor-pointer"
                        onClick={() => openModal(review)}
                      >
                        {/* Static Poster View - Using Cloudinary smart crop & auto-format */}
                        <img
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 hover:opacity-90"
                          src={getOptimizedMediaUrl(review.media?.url, { 
                            width: 500, 
                            isPoster: true, 
                            resourceType: review.media?.resource_type 
                          })}
                          alt={review.product?.name || "Review Poster"}
                          onError={(e) => {
                            e.currentTarget.src = productMainImage || "";
                          }}
                        />

                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors pointer-events-none" />

                        {review.product && (
                          <Link
                            to={`/product/${review.product._id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="absolute top-3 left-3 right-3 flex items-center gap-2 rounded-xl bg-black/20 backdrop-blur-md border border-white/15 px-3 py-2 z-10"
                          >
                            <div className="h-10 w-10 overflow-hidden rounded-md bg-white/10 shrink-0">
                              {productMainImage ? (
                                <img
                                  loading="lazy"
                                  src={getOptimizedMediaUrl(productMainImage, { width: 80 })}
                                  alt={review.product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-white/50 text-xs">
                                  IMG
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[9px] uppercase tracking-[0.18em] text-white/70 font-semibold">
                                {review.product.brand || "Product"}
                              </p>
                              <p className="truncate text-sm text-white font-semibold">
                                {review.product.name}
                              </p>
                            </div>
                          </Link>
                        )}

                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex h-14 w-14 items-center justify-center rounded-full bg-white/40 backdrop-blur-md border border-white/40 group-hover:scale-110 transition-transform duration-300">
                          <span
                            className="material-symbols-outlined text-white text-[34px] filled-icon"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            play_arrow
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mx-auto mt-4 w-full max-w-[320px] space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`material-symbols-outlined text-[14px] ${
                                i < review.rating
                                  ? "text-primary"
                                  : "text-outline-variant/30"
                              }`}
                              style={
                                i < review.rating
                                  ? { fontVariationSettings: "'FILL' 1" }
                                  : {}
                              }
                            >
                              star
                            </span>
                          ))}
                        </div>

                        <span className="text-[10px] uppercase font-semibold tracking-[0.12em] text-primary bg-primary/5 px-2 py-1 rounded-sm">
                          Verified Purchase
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-headline text-[18px] leading-tight line-clamp-1">
                          {review.product?.name}
                        </h4>
                        <p className="text-sm text-outline italic line-clamp-2">
                          "{review.comment}"
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-container-high">
                          <span className="text-[10px] font-bold text-primary uppercase">
                            {review.user?.name?.charAt(0) || "U"}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-on-surface-variant">
                          {review.user?.name || "Verified Customer"}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Placeholder grid when no approved video reviews exist yet */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {SAMPLE_VIDEOS.map((src, i) => (
                <div key={i} className="group cursor-pointer" onClick={() => openModal(src)}>
                  <div className="relative aspect-[4/5] max-h-[400px] bg-surface-container-low overflow-hidden mb-4 rounded-2xl shadow-lg border border-outline-variant/10">
                    <video
                      className="w-full h-full object-cover"
                      src={src}
                      muted
                      preload="metadata"
                    />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <div className="bg-white/20 backdrop-blur-md rounded-full p-4 border border-white/30">
                        <span
                          className="material-symbols-outlined text-white text-4xl filled-icon"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          play_arrow
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="font-label text-[10px] tracking-[0.2em] uppercase text-outline">
                    Customer Review #{i + 1}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shop This Look CTA */}
        <div className="max-w-[1400px] mx-auto mt-24 text-center">
          <div className="h-px w-16 bg-outline-variant/20 mx-auto mb-12" />
          <h3 className="font-headline text-2xl mb-4">Inspired?</h3>
          <p className="font-body text-outline mb-8 max-w-sm mx-auto">
            Explore the pieces featured in our customer stories.
          </p>
          <Link
            to="/shop"
            className="inline-block bg-primary text-on-primary px-12 py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300"
          >
            Shop the Collection
          </Link>
        </div>
      </main>

      {/* Video Modal Portfolio */}
      {isModalOpen && selectedReview && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-8 animate-in fade-in duration-300"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.95)" }}
        >
          {/* Backdrop Click to Close */}
          <div className="absolute inset-0 cursor-pointer" onClick={closeModal} />
          
          <div className="relative w-full max-w-5xl h-full md:h-[85vh] max-h-[92vh] bg-surface-container rounded-[32px] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col md:flex-row z-10 animate-in zoom-in-95 duration-300 border border-outline-variant/10">
            
            {/* Global Close Button (Always top-right of modal) */}
            <button 
              onClick={closeModal}
              className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-black/20 hover:bg-black/40 backdrop-blur-xl rounded-full text-white z-[30] transition-all border border-white/10 active:scale-95"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>

            {/* Video Area */}
            <div className="relative flex-grow bg-black flex items-center justify-center overflow-hidden h-[45vh] md:h-full shrink-0">
              <video 
                className="w-full h-full object-contain"
                src={getOptimizedMediaUrl(
                  typeof selectedReview === 'string' ? selectedReview : selectedReview.media?.url,
                  { resourceType: 'video', quality: 'auto', format: 'auto' }
                )}
                autoPlay
                controls
                playsInline
              />
            </div>

            {/* Sidebar Metadata */}
            <div className="w-full md:w-[380px] bg-surface p-6 md:p-8 flex flex-col gap-6 overflow-y-auto max-h-[45vh] md:max-h-none border-t md:border-t-0 md:border-l border-outline-variant/10 custom-scrollbar">
               <div className="hidden md:flex justify-between items-start">
                  <span className="font-label text-[10px] tracking-[0.2em] uppercase text-outline font-bold">Review Details</span>
               </div>

               {selectedReview.product ? (
                  <div className="flex gap-4 p-4 rounded-2xl bg-surface-container-low border border-outline-variant/10">
                    <div className="w-16 h-20 rounded-lg overflow-hidden bg-white/5 shrink-0">
                      <img 
                        loading="lazy"
                        src={getOptimizedMediaUrl(selectedReview.product.variants?.[0]?.images?.[0]?.url || selectedReview.product.images?.[0]?.url, { width: 150 })} 
                        alt={selectedReview.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex flex-col justify-center">
                      <p className="text-[10px] uppercase tracking-wider text-outline font-bold truncate">{selectedReview.product.brand}</p>
                      <h4 className="text-sm font-bold truncate mb-2">{selectedReview.product.name}</h4>
                      <Link 
                        to={`/product/${selectedReview.product._id}`}
                        className="text-[11px] font-bold text-primary flex items-center gap-1 hover:underline w-fit"
                      >
                        Shop This Product <span className="material-symbols-outlined text-[14px]">arrow_outward</span>
                      </Link>
                    </div>
                  </div>
               ) : typeof selectedReview === 'string' && (
                 <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/10 text-center">
                    <span className="material-symbols-outlined text-outline-variant/40 text-3xl mb-2">video_library</span>
                    <p className="text-xs text-outline italic">Viewing sample review video</p>
                 </div>
               )}

               <div className="flex flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                       {[...Array(5)].map((_, i) => (
                        <span key={i} className={`material-symbols-outlined text-sm ${i < (selectedReview.rating || 5) ? 'text-primary' : 'text-outline-variant/30'}`} style={i < (selectedReview.rating || 5) ? {fontVariationSettings: "'FILL' 1"} : {}}>star</span>
                       ))}
                    </div>
                    <span className="text-[9px] uppercase tracking-widest text-primary font-bold bg-primary/5 px-2 py-1 rounded">Verified Purchase</span>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-body text-sm leading-relaxed text-on-surface-variant italic">
                      "{selectedReview.comment || "Found exactly what I was looking for. Perfect fit and great quality!"}"
                    </p>
                  </div>

                  <div className="h-px w-full bg-outline-variant/10 my-1" />

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                      <span className="text-xs font-bold uppercase">{selectedReview.user?.name?.charAt(0) || 'U'}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface">{selectedReview.user?.name || "Verified Customer"}</span>
                      <span className="text-[9px] text-outline uppercase font-bold tracking-tight">Community Member</span>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}


      <Footer />
    </div>
  );
}
