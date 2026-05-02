import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useMemo,
  useCallback,
} from "react";
import api from "../services/api";

// --- Sub-Contexts ---
const AuthContext = createContext();
const ProductContext = createContext();
const CartContext = createContext();

// --- Exported Hooks ---
export const useAuth = () => useContext(AuthContext);
export const useProducts = () => useContext(ProductContext);
export const useCart = () => useContext(CartContext);

// Legacy compatibility hook for non-refactored components
export const useStore = () => {
  const auth = useAuth();
  const products = useProducts();
  const cart = useCart();
  return useMemo(
    () => ({
      ...auth,
      ...products,
      ...cart,
      isLoading: auth.isLoadingAuth || cart.isLoadingCart,
    }),
    [auth, products, cart],
  );
};

// --- Providers ---

export const AuthProvider = ({ children }) => {
  // Helper: determine which storage has auth data
  const getStoredAuth = () => {
    // Check localStorage first (remember-me), then sessionStorage (session-only)
    const lsUser = localStorage.getItem("user");
    if (lsUser) return { user: JSON.parse(lsUser), storage: localStorage };
    const ssUser = sessionStorage.getItem("user");
    if (ssUser) return { user: JSON.parse(ssUser), storage: sessionStorage };
    return { user: null, storage: null };
  };

  const stored = getStoredAuth();
  const [user, setUser] = useState(stored.user);
  const [isAuthenticated, setIsAuthenticated] = useState(!!stored.user);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);

  // Persist auth data to the correct storage
  const persistAuth = (userData, token, rememberMe) => {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("isAuthenticated", "true");
    storage.setItem("user", JSON.stringify(userData));
    if (token) storage.setItem("token", token);
    
    // Save the preference so logout/hydration knows where to look
    localStorage.setItem("rememberMePref", rememberMe ? "true" : "false");
  };

  // Clear auth data from both storages
  const clearAuth = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("rememberMePref");
    sessionStorage.removeItem("isAuthenticated");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
  };

  const login = useCallback(async (email, password, rememberMe = false) => {
    const res = await api.post("/auth/login", { email, password, rememberMe });
    if (res.data.success) {
      setUser(res.data.user);
      setIsAuthenticated(true);
      persistAuth(res.data.user, res.data.token, rememberMe);
    }
    return res.data;
  }, []);

  const register = useCallback(async (userData) => {
    const res = await api.post("/auth/register", userData);
    if (res.data.success) {
      setUser(res.data.user);
      setIsAuthenticated(true);
      persistAuth(res.data.user, res.data.token, false);
    }
    return res.data;
  }, []);

  const loginWithGoogle = useCallback(async (token) => {
    const res = await api.post("/auth/google", { token });
    if (res.data.success) {
      setUser(res.data.user);
      setIsAuthenticated(true);
      // Google login defaults to persistent (like remember-me)
      persistAuth(res.data.user, res.data.token, true);
    }
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.get("/auth/logout");
    } catch (err) {}
    setUser(null);
    setIsAuthenticated(false);
    clearAuth();
  }, []);

  // API Priming: Wake up backend if it's cold-starting
  useEffect(() => {
    const primeBackend = async () => {
      try {
        // Silent health check to trigger backend wakeup
        await api.get("/health", { timeout: 5000 }).catch(() => {});
      } catch (e) {}
    };
    primeBackend();
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoadingAuth,
      login,
      register,
      loginWithGoogle,
      logout,
      setIsAuthenticated,
      setUser,
    }),
    [user, isAuthenticated, isLoadingAuth, login, register, loginWithGoogle, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const ProductProvider = ({ children }) => {
  const [globalProducts, setGlobalProducts] = useState([]);
  const [productMetadata, setProductMetadata] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  const fetchProducts = useCallback(async (params = {}) => {
    try {
      const res = await api.get("/products", { params });
      // console.log("StoreContext: Products Received:", res.data);
      const productsData =
        res.data.products ||
        res.data.data ||
        res.data.items ||
        (Array.isArray(res.data) ? res.data : []);
      setGlobalProducts(productsData);
      setProductMetadata({
        totalItems: res.data.totalCount || productsData.length || 0,
        totalPages: res.data.totalPages || 1,
        currentPage: res.data.page || 1,
      });
      return res.data;
    } catch (err) {
      if (import.meta.env.DEV) console.error("Fetch Products Error:", err);
      setGlobalProducts([]); // Reset on error to prevent undefined
      throw err;
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  // Initial fetch removed to prevent conflict with component-level fetch
  // useEffect(() => {
  //   fetchProducts({ page: 1, limit: 12 });
  // }, [fetchProducts]);

  const value = useMemo(
    () => ({
      products: globalProducts,
      productMetadata,
      isLoadingProducts,
      fetchProducts,
    }),
    [globalProducts, productMetadata, isLoadingProducts, fetchProducts],
  );

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [isCouponLoading, setIsCouponLoading] = useState(false);
  const [isLoadingCart, setIsLoadingCart] = useState(false);

  const calculateTotal = useCallback(() => {
    return cartItems.reduce((acc, item) => {
      const productPrice =
        item.product?.variants?.[0]?.price !== undefined
          ? item.product.variants[0].price
          : item.product?.price;
      const price = productPrice !== undefined ? productPrice : item.price || 0;
      return acc + price * item.quantity;
    }, 0);
  }, [cartItems]);

  const cartSubtotal = useMemo(() => calculateTotal(), [calculateTotal]);

  const fetchCartAndWishlist = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoadingCart(true);
      const [cartRes, wishRes, couponRes] = await Promise.all([
        api.get("/cart").catch(() => ({ data: { cart: [] } })),
        api.get("/wishlist").catch(() => ({ data: { data: [] } })),
        api.get("/coupons/active").catch(() => ({ data: { data: [] } })),
      ]);
      setCartItems(cartRes.data.cart?.items || cartRes.data.cart || []);
      setWishlistItems(wishRes.data.data?.items || wishRes.data.data || []);
      setAvailableCoupons(couponRes.data.data || []);
    } catch (e) {
      if (import.meta.env.DEV) console.error("Cart sync failed", e);
    } finally {
      setIsLoadingCart(false);
    }
  }, [isAuthenticated]);

  // Sync on auth change
  useEffect(() => {
    if (isAuthenticated) {
      fetchCartAndWishlist();
    } else {
      setCartItems([]);
      setWishlistItems([]);
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setAvailableCoupons([]);
    }
  }, [isAuthenticated, fetchCartAndWishlist]);

  // Auto-revalidate coupon on cart changes
  useEffect(() => {
    if (cartItems.length === 0) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      return;
    }

    if (appliedCoupon) {
      const revalidate = async () => {
        try {
          const res = await api.post("/coupons/apply-coupon", {
            code: appliedCoupon.code,
            cartTotal: cartSubtotal,
          });
          setAppliedCoupon({ code: appliedCoupon.code, ...res.data.data });
          setDiscountAmount(res.data.data.discount);
        } catch (err) {
          setAppliedCoupon(null);
          setDiscountAmount(0);
        }
      };
      revalidate();
    }
  }, [cartItems, cartSubtotal]);

  const addToCart = useCallback(
    async (productObj, quantity = 1, attributes = {}) => {
      if (!isAuthenticated) throw new Error("Please Login");
      const payload = {
        productId: productObj._id,
        quantity,
        variantId: attributes.variantId,
        size: attributes.size,
        color: attributes.color,
      };
      const res = await api.post("/cart", payload);
      setCartItems(res.data.cart?.items || res.data.cart || []);
    },
    [isAuthenticated],
  );

  const removeFromCart = useCallback(
    async (itemId) => {
      if (!isAuthenticated) return;
      try {
        const res = await api.delete(`/cart/${itemId}`);
        setCartItems(res.data.cart?.items || res.data.cart || []);
      } catch (err) {
        if (import.meta.env.DEV) console.error('Cart: Remove failed:', err);
      }
    },
    [isAuthenticated],
  );

  const updateCartQuantity = useCallback(
    async (productId, variantId, size, delta) => {
      if (!isAuthenticated) return;

      const currentItem = cartItems.find(
        (item) =>
          (item.product?._id || item.product) === productId &&
          item.variantId === variantId &&
          item.size === size,
      );
      if (!currentItem) return;

      const newQty = currentItem.quantity + delta;
      if (newQty < 1 || newQty > currentItem.stock) return;

      try {
        const res = await api.post("/cart", {
          productId,
          variantId,
          size,
          color: currentItem.color,
          quantity: delta,
        });
        setCartItems(res.data.cart?.items || res.data.cart || []);
      } catch (err) {
        if (import.meta.env.DEV) console.error("Cart update failed:", err);
      }
    },
    [isAuthenticated, cartItems],
  );

  const applyCoupon = useCallback(
    async (code) => {
      if (!isAuthenticated) throw new Error("Please login");
      setIsCouponLoading(true);
      try {
        const res = await api.post("/coupons/apply-coupon", {
          code,
          cartTotal: cartSubtotal,
        });
        setAppliedCoupon({ code: code.toUpperCase(), ...res.data.data });
        setDiscountAmount(res.data.data.discount);
        return res.data;
      } catch (err) {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        throw err;
      } finally {
        setIsCouponLoading(false);
      }
    },
    [isAuthenticated, cartSubtotal],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
  }, []);

  const addToWishlist = useCallback(
    async (productObj) => {
      if (!isAuthenticated) throw new Error("Please Login");
      setWishlistItems((prev) => {
        const exists = prev.find(
          (item) => (item.product?._id || item._id) === productObj._id,
        );
        if (exists) return prev;
        return [...prev, productObj];
      });
      await api.post("/wishlist", { productId: productObj._id });
    },
    [isAuthenticated],
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      if (!isAuthenticated) return;
      await api.delete(`/wishlist/${productId}`);
      setWishlistItems((prev) =>
        prev.filter((item) => (item.product?._id || item._id) !== productId),
      );
    },
    [isAuthenticated],
  );

  const moveToCart = useCallback(
    async (productId) => {
      if (!isAuthenticated) throw new Error("Please login");
      
      // Find the specific wishlist item with product details (including variants)
      const wishlistItem = wishlistItems.find(
        (item) => (item.product?._id || item._id) === productId
      );
      
      if (!wishlistItem) throw new Error("Item not found in wishlist");
      
      const product = wishlistItem.product || wishlistItem;
      
      // Safety Check: If product has variants, check if we can auto-resolve
      if (product.variants && product.variants.length > 0) {
          // If it has exactly one color/variant and exactly one size available
          const hasOneColor = product.variants.length === 1;
          const hasOneSize = hasOneColor && product.variants[0].sizes?.length === 1;
          
          if (hasOneColor && hasOneSize) {
              const variant = product.variants[0];
              const sizeData = variant.sizes[0];
              
              if (sizeData.stock > 0) {
                  // Direct add to cart
                  await api.post("/cart", { 
                      productId: product._id, 
                      variantId: variant._id, 
                      size: sizeData.size,
                      quantity: 1 
                  });
                  await removeFromWishlist(productId);
                  await fetchCartAndWishlist();
                  return { success: true };
              } else {
                  throw new Error("This product is currently out of stock");
              }
          } else {
              // Redirect or Selection needed
              return { success: false, selectionRequired: true };
          }
      }

      // Fallback for standard products without variants
      await api.post("/cart", { productId: product._id, quantity: 1 });
      await removeFromWishlist(productId);
      await fetchCartAndWishlist();
      return { success: true };
    },
    [isAuthenticated, wishlistItems, removeFromWishlist, fetchCartAndWishlist],
  );

  const isInWishlist = useCallback(
    (productId) => {
      return !!wishlistItems.find(
        (item) => (item.product?._id || item._id) === productId,
      );
    },
    [wishlistItems],
  );

  const value = useMemo(
    () => ({
      cartItems,
      wishlistItems,
      appliedCoupon,
      discountAmount,
      availableCoupons,
      isCouponLoading,
      isLoadingCart,
      cartSubtotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      calculateTotal,
      applyCoupon,
      removeCoupon,
      addToWishlist,
      removeFromWishlist,
      moveToCart,
      isInWishlist,
      setCartItems,
      setWishlistItems,
      setAvailableCoupons,
    }),
    [
      cartItems,
      wishlistItems,
      appliedCoupon,
      discountAmount,
      availableCoupons,
      isCouponLoading,
      isLoadingCart,
      cartSubtotal,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      calculateTotal,
      applyCoupon,
      removeCoupon,
      addToWishlist,
      removeFromWishlist,
      moveToCart,
      isInWishlist,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const StoreProvider = ({ children }) => {
  return (
    <AuthProvider>
      <ProductProvider>
        <CartProvider>{children}</CartProvider>
      </ProductProvider>
    </AuthProvider>
  );
};
