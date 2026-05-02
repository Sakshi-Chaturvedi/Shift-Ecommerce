import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';
import logo from '../assets/Logo.png';
import Navbar from '../components/layout/Navbar';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function Wishlist() {
  const { wishlistItems, isLoading, removeFromWishlist, moveToCart } = useStore();
  const navigate = useNavigate();
  const [movingId, setMovingId] = React.useState(null);

  const handleMoveToCart = async (productId) => {
      setMovingId(productId);
      try {
          const result = await moveToCart(productId);
          if (result && result.success) {
              toast.success("Shifted to your cart");
          } else if (result && result.selectionRequired) {
              toast.info("Selection Required: Please choose your size and color.");
              navigate(`/product/${productId}`);
          }
      } catch (err) {
          toast.error(err.message || "Failed to move item");
      } finally {
          setMovingId(null);
      }
  };

  if (isLoading) {
    return (
       <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
         <div className="flex flex-col items-center gap-4">
            <span className="material-symbols-outlined animate-spin text-4xl opacity-50">refresh</span>
            <p className="font-label text-[10px] tracking-widest uppercase text-outline">Loading Archive...</p>
         </div>
       </div>
    );
  }

  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      {/* TopNavBar Component */}
      <Navbar />
      
      <main className="pt-24 flex-grow">
        <div className="max-w-[1280px] mx-auto px-8 mb-24">
          {/* Title Section */}
          <div className="mb-12 border-b border-outline-variant/20 pb-8 flex justify-between items-end">
            <div>
              <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline">Your Favourites</span>
              <h1 className="text-3xl font-bold tracking-tight mt-2 text-on-surface">My Wishlist</h1>
            </div>
            <div className="hidden md:block">
               <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-on-surface">{wishlistItems.length} Items Saved</span>
            </div>
          </div>
          
          {/* Wishlist Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-x-6 gap-y-10">
            {wishlistItems.length === 0 ? (
              <div className="col-span-full py-12 text-center text-outline">
                <p className="mb-4">Your wishlist is empty.</p>
                <Link to="/shop" className="text-primary underline uppercase tracking-widest text-xs font-bold font-label">Start Shopping</Link>
              </div>
            ) : wishlistItems.map(item => {
              const product = item.product || item || {};
              const imageUrl = product.variants?.[0]?.images?.[0]?.url || product.images?.[0]?.url || product.image || item.variants?.[0]?.images?.[0]?.url || item.images?.[0]?.url || item.image || '';
              const productPrice = product.variants?.[0]?.price ?? product.price;
              const priceLabel = productPrice != null ? formatPrice(productPrice) : item.price != null ? formatPrice(item.price) : 'N/A';
              const productId = product._id || item._id;
              
              return (
              <div key={productId || Math.random()} className="group relative">
                <div className="relative overflow-hidden aspect-[4/5] bg-surface-container-low transition-all duration-500">
                  {imageUrl ? (
                    <img alt={product.name || item.name || 'Product'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src={imageUrl}/>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container-highest text-outline-variant/50">
                      <span className="material-symbols-outlined text-4xl mb-2">image_not_supported</span>
                      <span className="font-label text-[9px] tracking-widest uppercase">No Image</span>
                    </div>
                  )}
                  <button onClick={() => removeFromWishlist(productId)} className="absolute top-4 right-4 z-10 p-2 bg-on-surface/5 backdrop-blur-md transition-colors hover:bg-white/40">
                    <span className="material-symbols-outlined text-on-surface">close</span>
                  </button>
                  <div className="absolute bottom-0 left-0 w-full p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <button 
                        onClick={() => handleMoveToCart(productId)} 
                        disabled={movingId === productId}
                        className="block text-center w-full py-4 bg-primary text-white text-xs tracking-widest uppercase font-bold hover:bg-primary-dim transition-all disabled:opacity-50 disabled:cursor-wait"
                    >
                        {movingId === productId ? 'Moving...' : 'Move to Cart'}
                    </button>
                  </div>
                </div>
                <div className="mt-6 flex justify-between items-start">
                  <div>
                    {product.brand || item.brand ? (
                      <p className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline mb-1">{product.brand || item.brand}</p>
                    ) : null}
                    <Link to={`/product/${productId}`}>
                      <h2 className="text-lg text-on-surface font-medium border-b border-transparent group-hover:border-on-surface transition-colors inline-block cursor-pointer">
                        {product.name || item.name || 'Unknown Product'}
                      </h2>
                    </Link>
                  </div>
                  <p className="font-bold text-on-surface">{priceLabel}</p>
                </div>
              </div>
            )})}
          </div>
        </div>
      </main>
      
      {/* Footer Component */}
      <footer className="w-full flex flex-col items-center gap-8 px-4 full-width py-12 bg-[#faf9f7] dark:bg-stone-950 border-t border-stone-200/20 dark:border-stone-800/20 mt-auto">
        <img src={logo} alt="Shift Logo" className="h-6 object-contain" />
        <div className="flex gap-8 flex-wrap justify-center">
          <Link className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors" to="/">Privacy Policy</Link>
          <Link className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors" to="/">Terms of Service</Link>
          <Link className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors" to="/">Shipping &amp; Returns</Link>
          <Link className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-400 dark:text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors" to="/">Contact</Link>
        </div>
        <div className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-stone-600 dark:text-stone-400 mt-4">
            © 2024 SHIFT. ALL RIGHTS RESERVED.
        </div>
      </footer>
    </div>
  );
}
