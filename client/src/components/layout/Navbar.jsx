import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth, useCart } from "../../context/StoreContext";
import logo from "../../assets/Logo.png";
import AuthPromptModal from "../ui/AuthPromptModal";

export default function Navbar() {
  const { isAuthenticated, user } = useAuth();
  const { cartItems, wishlistItems } = useCart();
  const navigate = useNavigate();

  const [authModal, setAuthModal] = useState({ isOpen: false, type: 'cart' });

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const handleProtectedClick = (e, target, type) => {
    if (!isAuthenticated) {
      e.preventDefault();
      setAuthModal({ isOpen: true, type });
    }
  };

  const navLinkClasses = ({ isActive }) =>
    `font-headline tracking-tight transition-all duration-300 scale-100 active:scale-95 ${
      isActive
        ? "text-on-surface tracking-widest"
        : "text-on-surface-variant hover:text-on-surface hover:tracking-widest"
    }`;

  return (
    <>
      <nav className="fixed top-0 w-full flex justify-between items-center px-8 py-6 bg-[#eae7e4]/95 dark:bg-stone-950/90 backdrop-blur-xl border-b border-black/5 z-50 transition-all duration-300">
        <div className="flex items-center gap-14 md:gap-20">
          <Link to="/" className="flex items-center group py-1">
            <img
              src={logo}
              alt="Shift Logo"
              className="h-7 md:h-6 w-auto object-contain opacity-100 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500 ease-out"
            />
          </Link>

          <div className="hidden md:flex gap-10 items-center mt-px">
            <NavLink to="/shop" className={navLinkClasses}>
              Shop
            </NavLink>
            <NavLink to="/shop?category=Men" className={navLinkClasses}>
              Men
            </NavLink>
            <NavLink to="/shop?category=Women" className={navLinkClasses}>
              Women
            </NavLink>
            <NavLink to="/earn-cashback" className={navLinkClasses}>
              Earn Cashback
            </NavLink>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {!isAuthenticated && (
            <div className="hidden md:flex items-center gap-4 text-on-surface-variant font-label text-xs tracking-widest uppercase">
              <Link to="/auth" className="hover:text-on-surface transition-colors">
                Login
              </Link>
              <span className="opacity-30">/</span>
              <Link to="/auth" className="hover:text-on-surface transition-colors">
                Register
              </Link>
            </div>
          )}

          <div className="flex items-center gap-4 text-on-surface">
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="flex items-center gap-2 mr-1 sm:mr-2 px-2 sm:px-3 py-1.5 border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all group"
                title="Admin Dashboard"
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[14px] text-primary group-hover:scale-110 transition-transform">
                  admin_panel_settings
                </span>
                <span className="hidden sm:inline font-label text-[9px] tracking-[0.2em] uppercase text-primary font-bold">
                  Dashboard
                </span>
              </Link>
            )}

            <Link
              to="/wishlist"
              onClick={(e) => handleProtectedClick(e, "/wishlist", "wishlist")}
              className="relative cursor-pointer group"
            >
              <span className="material-symbols-outlined block group-hover:scale-110 transition-transform">
                favorite
              </span>
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-primary text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              onClick={(e) => handleProtectedClick(e, "/cart", "cart")}
              className="relative cursor-pointer group"
            >
              <span className="material-symbols-outlined block group-hover:scale-110 transition-transform">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-primary text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated && (
              <Link to="/profile" className="flex">
                <span className="material-symbols-outlined cursor-pointer hover:scale-110 transition-transform">
                  person
                </span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      <AuthPromptModal 
        isOpen={authModal.isOpen} 
        type={authModal.type} 
        onClose={() => setAuthModal(prev => ({ ...prev, isOpen: false }))} 
      />
    </>
  );
}

