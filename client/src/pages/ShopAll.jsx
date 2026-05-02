import React, { useState, useMemo, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useProducts, useCart } from "../context/StoreContext";
import { formatPrice } from "../utils/currency";
import { getOptimizedMediaUrl } from "../utils/cloudinary";
import logo from "../assets/Logo.png";
import Navbar from "../components/layout/Navbar";
import QuickAddModal from "../components/shop/QuickAddModal";


export default function ShopAll() {
  const { products, productMetadata, fetchProducts, isLoadingProducts } =
    useProducts();
  const { addToCart, addToWishlist, isInWishlist } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("keyword") || "",
  );

  // Initialize from URL to prevent dual-fetch race condition on mount
  const CATEGORIES = ['All', 'Men', 'Women', 'Unisex', 'Accessories'];

  // Initialize from URL to prevent dual-fetch race condition on mount
  const [activeCategory, setActiveCategory] = useState(() => {
    const cat = new URLSearchParams(window.location.search).get("category");
    if (!cat) return "All";
    const normalized = CATEGORIES.find(c => c.toLowerCase() === cat.toLowerCase());
    return normalized || cat;
  });

  const [sortBy, setSortBy] = useState("Newest Arrivals");
  const [priceMax, setPriceMax] = useState(50000);
  const [page, setPage] = useState(1);

  const [quickAddProduct, setQuickAddProduct] = useState(null);
  const [quickAddAdding, setQuickAddAdding] = useState(null);

  const handleQuickAdd = async (e, product) => {
    e.preventDefault();
    const totalVariants = product.variants?.length || 0;
    let totalCombinations = 0;
    let onlyVariant = null;
    let onlySize = null;

    if (totalVariants > 0) {
      product.variants.forEach((v) => {
        const availableSizes = v.sizes?.filter((s) => s.stock > 0) || [];
        if (availableSizes.length > 0) {
          totalCombinations += availableSizes.length;
          onlyVariant = v;
          onlySize = availableSizes[0]?.size;
        }
      });
    }

    if (totalCombinations === 1 && onlyVariant && onlySize) {
      setQuickAddAdding(product._id);
      try {
        await addToCart(product, 1, {
          variantId: onlyVariant._id,
          color: onlyVariant.colorName,
          size: onlySize,
        });
      } catch (err) {
        toast.error(
          err.response?.data?.message ||
            "Failed to add to cart. Are you logged in?",
        );
      } finally {
        setQuickAddAdding(null);
      }
    } else {
      setQuickAddProduct(product);
    }
  };

  // Sync category from URL query param
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
        // Normalize to match CATEGORIES (e.g. "men" -> "Men")
        const normalized = CATEGORIES.find(c => c.toLowerCase() === cat.toLowerCase());
        setActiveCategory(normalized || cat);
    } else {
        setActiveCategory("All");
    }
  }, [searchParams]);

  // Sync keyword from URL to local state
  useEffect(() => {
    const keyword = searchParams.get("keyword") || "";
    if (searchTerm !== keyword) {
      setSearchTerm(keyword);
    }
  }, [searchParams]); // Remove searchTerm from deps to prevent loops

  // Sync keyword from local state to URL (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const keywordFromUrl = searchParams.get("keyword") || "";
      if (searchTerm !== keywordFromUrl) {
        const newParams = new URLSearchParams(searchParams);
        if (searchTerm) {
          newParams.set("keyword", searchTerm);
        } else {
          newParams.delete("keyword");
        }
        setSearchParams(newParams, { replace: true });
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, searchParams, setSearchParams]);

  // Trigger API fetch on filter change
  useEffect(() => {
    const params = {
      page,
      limit: 9,
      keyword: searchTerm,
      basePrice: { lte: priceMax },
    };

    if (activeCategory !== "All" && activeCategory !== "all") {
      params.category = activeCategory;
    }

    const sortMap = {
      "Newest Arrivals": "-createdAt",
      "Price: Low to High": "basePrice",
      "Price: High to Low": "-basePrice",
      "Rating: High to Low": "-averageRating",
    };
    params.sort = sortMap[sortBy];

    fetchProducts(params);
  }, [searchTerm, activeCategory, sortBy, priceMax, page, fetchProducts]);

  // Reset to page 1 on filter change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, activeCategory, sortBy, priceMax]);

  if (isLoadingProducts) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-4xl opacity-50">
            refresh
          </span>
          <p className="font-label text-[10px] tracking-widest uppercase text-outline">
            Loading Collection...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white">
      {/* TopNavBar Component */}
      <Navbar />

      <main className="pt-32 min-h-screen">
        <div className="max-w-[1600px] mx-auto px-8">
          {/* Breadcrumbs & Title Section */}
          <div className="mb-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline">
                Shop / All Products
              </span>
              <h1 className="text-5xl font-bold tracking-tight mt-2 text-on-surface">
                All Products
              </h1>
            </div>
            {/* Search Integration */}
            <div className="relative w-full md:w-96">
              <span
                className="material-symbols-outlined absolute left-0 top-1/2 -translate-y-1/2 text-outline-variant"
                data-icon="search"
              >
                search
              </span>
              <input
                className="w-full bg-transparent border-b border-outline-variant/20 focus:border-primary border-t-0 border-l-0 border-r-0 py-2 pl-8 focus:ring-0 font-['Manrope'] text-sm transition-all duration-500"
                placeholder="Search the collection..."
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-12">
            {/* Sidebar Filters */}
            <aside className="w-full lg:w-64 flex-shrink-0 space-y-10">
              <div>
                <h3 className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase mb-6 font-extrabold text-on-surface">
                  Categories
                </h3>
                <ul className="space-y-4">
                {CATEGORIES.map((cat) => {
                    const isActive = activeCategory === cat;
                    return (
                      <li key={cat}>
                        <button
                          onClick={() => {
                            const newParams = new URLSearchParams(searchParams);
                            if (cat === "All") {
                              newParams.delete("category");
                            } else {
                              newParams.set("category", cat);
                            }
                            setSearchParams(newParams);
                          }}
                          className={`flex items-center justify-between w-full text-sm font-medium transition-colors ${isActive ? "text-primary underline underline-offset-4" : "hover:text-primary"}`}
                        >
                          <span>{cat}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div>
                <h3 className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase mb-6 font-extrabold text-on-surface">
                  Price Range
                </h3>
                <div className="px-2">
                  <input
                    className="w-full h-1 bg-surface-container-high appearance-none cursor-pointer accent-primary"
                    max="50000"
                    min="0"
                    type="range"
                    value={priceMax}
                    onChange={(e) => setPriceMax(Number(e.target.value))}
                  />
                  <div className="flex justify-between mt-4 text-[11px] font-medium text-outline">
                    <span>₹0</span>
                    <span>{formatPrice(priceMax)}</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase mb-6 font-extrabold text-on-surface">
                  Sort By
                </h3>
                <div className="flex flex-col gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent border-b border-outline-variant/20 border-t-0 border-l-0 border-r-0 text-sm focus:ring-0 focus:border-primary py-2 font-['Manrope'] cursor-pointer outline-none"
                  >
                    <option>Newest Arrivals</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                    <option>Rating: High to Low</option>
                  </select>
                </div>
              </div>
            </aside>

            {/* Product Grid */}
            <section className="flex-grow">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 min-h-[400px]">
                {(products || []).length > 0 ? (
                  (products || []).map((product) => {
                    if (!product) return null;
                    const displayPrice =
                      product.variants?.[0]?.price || product.basePrice || 0;
                    const displayImage =
                      product.variants?.[0]?.images?.[0]?.url || "";
                    const totalStock =
                      product.variants?.reduce(
                        (total, v) =>
                          total +
                          (v.sizes?.reduce(
                            (sTotal, s) => sTotal + s.stock,
                            0,
                          ) || 0),
                        0,
                      ) || 0;

                    return (
                      <Link
                        to={`/product/${product._id}`}
                        className="group"
                        key={product._id}
                      >
                        <div className="relative overflow-hidden aspect-[4/5] bg-surface-container-low transition-all duration-500">
                          <img
                            loading="lazy"
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            src={getOptimizedMediaUrl(displayImage, {
                              width: 500,
                            })}
                          />
                          <button
                            className="absolute top-4 right-4 z-10 p-2 bg-white/20 backdrop-blur-md transition-colors hover:bg-white/40"
                            onClick={(e) => {
                              e.preventDefault();
                              addToWishlist(product);
                            }}
                          >
                            <span
                              className={`material-symbols-outlined ${isInWishlist(product._id) ? "text-primary" : "text-on-surface"}`}
                              data-icon="favorite"
                              style={
                                isInWishlist(product._id)
                                  ? { fontVariationSettings: "'FILL' 1" }
                                  : {}
                              }
                            >
                              favorite
                            </span>
                          </button>
                          <div className="absolute bottom-0 left-0 w-full p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <button
                              disabled={quickAddAdding === product._id}
                              className="w-full py-4 bg-primary text-white text-xs tracking-widest uppercase font-bold hover:bg-primary-dim transition-all disabled:opacity-80 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                              onClick={(e) => handleQuickAdd(e, product)}
                            >
                              {quickAddAdding === product._id ? (
                                <>
                                  <span className="material-symbols-outlined animate-spin text-[16px]">
                                    refresh
                                  </span>{" "}
                                  Adding...
                                </>
                              ) : (
                                "Quick Add"
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="mt-6 flex justify-between items-start">
                          <div>
                            <p className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline mb-1">
                              {product.brand}
                            </p>
                            <h2 className="text-lg text-on-surface font-medium">
                              {product.name}
                            </h2>
                          </div>
                          <p className="font-bold text-on-surface">
                            {formatPrice(displayPrice)}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <span
                              className="material-symbols-outlined text-[14px] text-primary filled-icon"
                              data-icon="star"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              star
                            </span>
                            <span className="text-[11px] font-bold text-on-surface">
                              {product.averageRating}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] uppercase tracking-wider font-bold ${totalStock > 10 ? "text-outline-variant" : "text-primary"}`}
                          >
                            {totalStock > 10 ? "In Stock" : "Limited"}
                          </span>
                        </div>
                      </Link>
                    );
                  })
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                    <span className="material-symbols-outlined text-6xl text-outline-variant/30 mb-6">
                      inventory_2
                    </span>
                    <h3 className="text-xl font-bold text-on-surface mb-2">
                      No products found
                    </h3>
                    <p className="text-sm text-outline max-w-xs mb-8">
                      We couldn't find any products matching your current
                      filters. Try adjusting your search or category.
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm("");
                        setActiveCategory("All");
                        setPriceMax(50000);
                        setPage(1);
                      }}
                      className="px-8 py-3 bg-on-surface text-surface text-[10px] tracking-widest uppercase font-bold hover:opacity-90 transition-all"
                    >
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
              {/* Pagination Controls */}
              <div className="mt-24 mb-32 flex flex-col items-center gap-8">
                <div className="h-px w-24 bg-outline-variant/30"></div>
                <div className="flex items-center gap-8">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="material-symbols-outlined text-on-surface disabled:text-outline-variant cursor-pointer transition-opacity"
                    data-icon="arrow_back"
                  >
                    arrow_back
                  </button>
                  <div className="flex gap-4">
                    {[...Array(productMetadata.totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i + 1)}
                        className={`text-xs font-bold transition-all px-2 py-1 ${page === i + 1 ? "text-on-surface border-b-2 border-primary" : "text-outline hover:text-on-surface"}`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </button>
                    ))}
                  </div>
                  <button
                    disabled={page === productMetadata.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="material-symbols-outlined text-on-surface disabled:text-outline-variant cursor-pointer transition-opacity"
                    data-icon="arrow_forward"
                  >
                    arrow_forward
                  </button>
                </div>
                <p className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline">
                  Viewing {(page - 1) * 9 + 1} -{" "}
                  {Math.min(page * 9, productMetadata.totalItems)} of{" "}
                  {productMetadata.totalItems} items
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer Component */}
      <footer className="w-full flex flex-col items-center gap-8 px-4 full-width py-12 bg-[#faf9f7] dark:bg-stone-950 border-t border-stone-200/20 dark:border-stone-800/20">
        <img src={logo} alt="Shift Logo" className="h-6 object-contain" />
        <div className="flex gap-8 flex-wrap justify-center">
          <Link
            className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
            to="/"
          >
            Privacy Policy
          </Link>
          <Link
            className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
            to="/"
          >
            Terms of Service
          </Link>
          <Link
            className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
            to="/"
          >
            Shipping & Returns
          </Link>
          <Link
            className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
            to="/"
          >
            Contact
          </Link>
        </div>
        <div className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-600 dark:text-stone-400 mt-4">
          © 2024 SHIFT. ALL RIGHTS RESERVED.
        </div>
      </footer>

      <QuickAddModal
        isOpen={!!quickAddProduct}
        onClose={() => setQuickAddProduct(null)}
        product={quickAddProduct}
      />
    </div>
  );
}
