import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth, useProducts, useCart } from "../context/StoreContext";
import { formatPrice } from "../utils/currency";
import api from "../services/api";
import { getOptimizedMediaUrl } from "../utils/cloudinary";
import SizeGuideModal from "../components/ui/SizeGuideModal";

export default function ProductDetail() {
  const { id } = useParams();
  const { products, isLoadingProducts } = useProducts();
  const { isAuthenticated } = useAuth();
  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useCart();

  const [reviews, setReviews] = useState([]);
  const [freshProduct, setFreshProduct] = useState(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data } = await api.get(`/reviews?id=${id}`);
        setReviews(data.data);
      } catch (err) {
        console.error("Failed to fetch reviews", err);
      }
    };
    const fetchFreshProduct = async () => {
      try {
        const { data } = await api.get(`/product/${id}`);
        setFreshProduct(data.product);
      } catch (err) {
        console.error("Failed to fetch fresh product data", err);
      }
    };
    if (id) {
      fetchReviews();
      fetchFreshProduct();
    }
  }, [id]);

  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Use fresh API data (with latest averageRating) merged over the store product
  const storeProduct = products.find((p) => p._id === id) || products[0];
  const product = freshProduct || storeProduct;

  useEffect(() => {
    if (product?.variants?.length > 0 && !selectedVariantId) {
      setSelectedVariantId(product.variants[0]._id);
    }
  }, [product, selectedVariantId]);

  if (isLoadingProducts || products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-4xl opacity-50">
            refresh
          </span>
          <p className="font-label text-[10px] tracking-widest uppercase text-outline">
            Locating Piece...
          </p>
        </div>
      </div>
    );
  }

  const selectedVariant =
    product?.variants?.find((v) => v._id === selectedVariantId) ||
    product?.variants?.[0];

  const displayImage1 =
    selectedVariant?.images?.[0]?.url || product?.images?.[0]?.url || "";
  const displayImage2 =
    selectedVariant?.images?.[1]?.url || product?.images?.[1]?.url || "";
  const displayImage3 =
    selectedVariant?.images?.[2]?.url || product?.images?.[2]?.url || "";
  const displayPrice = selectedVariant?.price ?? product?.price ?? 0;
  // Compute stock ONLY for the currently selected variant
  const totalStock =
    selectedVariant?.sizes?.reduce((st, s) => st + s.stock, 0) ??
    product?.stock ??
    0;

  const selectedSizeObj = selectedVariant?.sizes?.find(
    (s) => s.size === selectedSize,
  );
  // Fallback to totalStock if no size is chosen yet, to allow pre-selection
  const maxStock = selectedSizeObj ? selectedSizeObj.stock : (totalStock > 0 ? totalStock : 1);

  const handleAddToCart = async () => {
    if (product?.variants?.length > 0 && !selectedSize) {
      toast.warn("Please select a size first.");
      return;
    }
    try {
      await addToCart(product, quantity, {
        variantId: selectedVariantId,
        size: selectedSize,
        color: selectedVariant?.colorName || "",
      });
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err.message || "Failed to add to cart");
    }
  };

  const handleAddToWishlist = async () => {
    try {
      if (isInWishlist(product._id)) {
        await removeFromWishlist(product._id);
        toast.info("Removed from wishlist");
      } else {
        await addToWishlist(product);
        toast.success("Added to wishlist!");
      }
    } catch (err) {
      toast.error(err.message || "Action failed");
    }
  };

  return (
    <div className="bg-background text-on-surface">
      <Navbar />
      <main className="pt-28 pb-20">
        {/* Product Detail Section */}
        <section className="max-w-[1140px] mx-auto px-8 grid grid-cols-1 md:grid-cols-12 gap-16">
          {/* Gallery (Left) */}
          <div className="md:col-span-6 space-y-8">
            <div className="bg-surface-container-low overflow-hidden">
              <img
                className="w-full h-full object-contain"
                src={displayImage1}
                alt={product.name}
              />
            </div>
            <div className="grid grid-cols-2 gap-8">
              <div className="aspect-[4/5] bg-surface-container-low">
                <img
                  className="w-full h-full object-cover"
                  src={displayImage2}
                  alt={product.name}
                />
              </div>
              <div className="aspect-[4/5] bg-surface-container-low">
                <img
                  className="w-full h-full object-cover"
                  src={displayImage3}
                  alt={product.name}
                />
              </div>
            </div>
          </div>
          {/* Product Info (Right) */}
          <div className="md:col-span-5 flex flex-col pt-4">
            <div className="space-y-1 mb-8">
              <p className="text-[10px] tracking-[0.2em] uppercase text-outline font-label">
                {product.brand}
              </p>
              <h1 className="text-4xl md:text-5xl font-headline text-on-surface leading-tight">
                {product.name}
              </h1>
              <p className="text-xl font-body text-primary pt-4">
                {formatPrice(displayPrice)}
              </p>
            </div>
            {/* Status */}
            <div className="mb-10 flex items-center gap-3">
              <span
                className={`w-2 h-2 rounded-full ${totalStock > 0 ? "bg-primary" : "bg-red-500"}`}
              ></span>
              <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-medium">
                {totalStock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </div>
            {/* Selectors */}
            <div className="space-y-10">
              {product?.variants && product.variants.length > 0 && (
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-outline block mb-4">
                    Color — {selectedVariant?.colorName || "Standard"}
                  </label>
                  <div className="flex gap-4 flex-wrap">
                    {product.variants.map((variant) => (
                      <button
                        key={variant._id}
                        onClick={() => {
                          setSelectedVariantId(variant._id);
                          setSelectedSize(null);
                          // Clamp quantity to the new variant's total stock
                          const newTotalStock = variant.sizes?.reduce((st, s) => st + s.stock, 0) || 0;
                          setQuantity(q => Math.max(1, Math.min(q, newTotalStock || 1)));
                        }}
                        className={`w-8 h-8 ${selectedVariantId === variant._id ? "ring-offset-4 ring-1 ring-stone-800 dark:ring-white/80" : "ring-1 ring-outline/20 hover:ring-outline/60"}`}
                        style={{
                          backgroundColor:
                            variant.colorCode ||
                            variant.colorName?.toLowerCase() ||
                            "#2f3331",
                        }}
                        title={variant.colorName}
                      ></button>
                    ))}
                  </div>
                </div>
              )}
              {selectedVariant?.sizes && selectedVariant.sizes.length > 0 && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-[10px] uppercase tracking-widest text-outline">
                      Size Selection
                    </label>
                    <button 
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="text-[10px] uppercase tracking-widest text-primary underline"
                    >
                      Size Guide
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {selectedVariant.sizes.map((sizeObj) => {
                      const isDisabled = sizeObj.stock === 0;
                      return (
                        <button
                          key={sizeObj.size}
                          onClick={() => {
                            if (!isDisabled) {
                              setSelectedSize(sizeObj.size);
                              // Clamp quantity to the selected size's stock
                              setQuantity(q => Math.max(1, Math.min(q, sizeObj.stock)));
                            }
                          }}
                          disabled={isDisabled}
                          className={`py-4 border-b text-sm transition-colors ${isDisabled ? "border-outline-variant/20 opacity-30 cursor-not-allowed" : selectedSize === sizeObj.size ? "border-primary font-bold" : "border-outline-variant/20 hover:border-primary"}`}
                        >
                          {sizeObj.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            {/* CTAs */}
            <div className="mt-12 space-y-4">
              {/* Quantity Selector */}
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] uppercase tracking-widest text-outline block">
                  Quantity
                </span>
                <div className="flex items-center border border-outline-variant/30 px-3 py-2">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || totalStock <= 0}
                    className="material-symbols-outlined text-sm transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    remove
                  </button>
                  <span className="font-label text-sm w-12 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.min(maxStock, q + 1))
                    }
                    disabled={quantity >= maxStock || totalStock <= 0}
                    className="material-symbols-outlined text-sm transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    add
                  </button>
                </div>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={totalStock === 0}
                className="w-full bg-primary hover:bg-primary-dim text-on-primary py-5 text-sm uppercase tracking-[0.2em] transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {totalStock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
              <button
                onClick={handleAddToWishlist}
                className={`w-full border-b border-outline-variant/30 py-5 text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors ${isInWishlist(product._id) ? "text-primary" : ""}`}
              >
                <span
                  className="material-symbols-outlined text-sm"
                  style={
                    isInWishlist(product._id)
                      ? { fontVariationSettings: "'FILL' 1" }
                      : {}
                  }
                >
                  favorite
                </span>
                {isInWishlist(product._id)
                  ? "Remove from Wishlist"
                  : "Add to Wishlist"}
              </button>
            </div>
            {/* Product Features */}
            <div className="mt-16 pt-12 border-t border-outline-variant/10 space-y-6">
              <details className="group" open>
                <summary className="list-none flex justify-between items-center cursor-pointer outline-none">
                  <span className="text-[10px] uppercase tracking-widest font-bold">
                    The Material
                  </span>
                  <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <p className="pt-4 text-sm text-on-surface-variant font-light leading-relaxed">
                  Crafted from 100% virgin wool sourced from the historic Biella
                  region in Italy.
                </p>
              </details>
              <details className="group">
                <summary className="list-none flex justify-between items-center cursor-pointer outline-none">
                  <span className="text-[10px] uppercase tracking-widest font-bold">
                    Shipping &amp; Returns
                  </span>
                  <span className="material-symbols-outlined group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <div className="pt-4 text-sm text-on-surface-variant font-light leading-relaxed">
                  Complimentary express shipping on all Shift orders. Returns
                  accepted within 14 days of delivery.
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* Ratings & Community Section */}
        <section className="mt-32 bg-surface-container-low py-16 md:py-24">
          <div className="max-w-[1440px] mx-auto px-8 grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16">
            <div className="md:col-span-4">
              <h2 className="text-2xl md:text-3xl font-headline mb-4">
                Ratings & Community
              </h2>
              <div className="flex items-center gap-4 mb-8">
                <span className="text-6xl font-headline">
                  {(product.averageRating || 0).toFixed(1)}
                </span>
                <div className="flex flex-col">
                  <div className="flex text-primary">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className="material-symbols-outlined"
                        style={{
                          fontVariationSettings:
                            (product.averageRating || 0) >= star
                              ? "'FILL' 1"
                              : "'FILL' 0",
                        }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="text-[10px] uppercase tracking-widest text-outline mt-1">
                    Based on {product.totalRatings || product.numOfReviews || 0} Reviews
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-8 space-y-12">
              {reviews.length === 0 ? (
                <p className="text-outline font-body italic">
                  No reviews yet. Be the first to share your perspective.
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="border-b border-outline-variant/10 pb-8"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-sm uppercase tracking-wider">
                          {rev.user?.name || "Anonymous"}
                        </h4>
                        <p className="text-[10px] text-outline">
                          Verified Purchase —{" "}
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex text-primary text-xs">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span
                            key={s}
                            className="material-symbols-outlined text-sm"
                            style={{
                              fontVariationSettings:
                                rev.rating >= s ? "'FILL' 1" : "'FILL' 0",
                            }}
                          >
                            star
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="font-body text-on-surface-variant leading-relaxed mb-4">
                      {rev.comment}
                    </p>
                    {rev.media && (
                      <div className="w-48 aspect-square bg-surface-container overflow-hidden">
                        {rev.media.resource_type === "video" ? (
                          <video
                            src={rev.media.url}
                            controls
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={rev.media.url}
                            alt="Review attachment"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Cashback Program Promo Banner */}
        <section className="max-w-[1440px] mx-auto px-6 py-8">
          <div className="bg-surface-container-highest px-6 py-8 md:px-10 md:py-10 relative overflow-hidden">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="self-center">
                <p className="text-[10px] tracking-[0.3em] uppercase text-primary mb-4 font-bold italic">
                  Member Exclusive
                </p>

                <h2 className="text-3xl md:text-4xl font-headline mb-5 leading-snug">
                  Share Your Perspective.
                  <br />
                  Earn ₹50 Cashback.
                </h2>

                <p className="text-sm md:text-base text-on-surface-variant mb-6 max-w-md font-light leading-relaxed">
                  Purchase any product, receive your order, and submit a video
                  review from your order history to earn cashback directly to
                  your UPI ID.
                </p>

                <div className="flex flex-wrap gap-4 items-center">
                  <Link
                    to="/earn-cashback"
                    className="bg-primary text-on-primary px-6 py-3 text-[10px] uppercase tracking-[0.2em] shadow-md transition-all active:scale-95 hover:bg-primary-dim flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">
                      info
                    </span>
                    Learn How It Works
                  </Link>

                  {isAuthenticated && (
                    <Link
                      to="/profile"
                      className="border border-outline-variant/30 text-on-surface px-6 py-3 text-[10px] uppercase tracking-[0.2em] transition-all hover:border-on-surface flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">
                        shopping_bag
                      </span>
                      My Orders
                    </Link>
                  )}
                </div>
              </div>

              <div className="hidden lg:flex items-center justify-center max-h-[280px]">
                <div className="grid grid-cols-2 gap-3 opacity-30 w-full max-w-xs">
                  <div className="space-y-3">
                    <div className="h-24 bg-surface-container-lowest"></div>
                    <div className="h-32 bg-surface-container-lowest"></div>
                  </div>
                  <div className="space-y-3 pt-6">
                    <div className="h-32 bg-surface-container-lowest"></div>
                    <div className="h-24 bg-surface-container-lowest"></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -right-4 text-[90px] md:text-[120px] font-headline text-on-surface/5 select-none pointer-events-none italic leading-none">
              Insight
            </div>
          </div>
        </section>
      </main>
      <Footer />
      
      {/* Size Guide Modal */}
      <SizeGuideModal 
        isOpen={isSizeGuideOpen} 
        onClose={() => setIsSizeGuideOpen(false)}
        defaultTab={
          product?.category?.toLowerCase().includes('trouser') || 
          product?.category?.toLowerCase().includes('pant') ||
          product?.name?.toLowerCase().includes('trouser') ||
          product?.name?.toLowerCase().includes('pant')
            ? 'trouser' 
            : 'shirt'
        }
      />
    </div>
  );
}
