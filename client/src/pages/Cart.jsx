import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';
import logo from '../assets/Logo.png';
import Navbar from '../components/layout/Navbar';

export default function Cart() {
  const { 
    cartItems, isLoadingAuth, isLoadingCart, removeFromCart, updateCartQuantity, cartSubtotal,
    appliedCoupon, discountAmount, availableCoupons, isCouponLoading, applyCoupon, removeCoupon
  } = useStore();
  
  const [couponInput, setCouponInput] = React.useState('');
  const [couponError, setCouponError] = React.useState('');
  const [isOffersOpen, setIsOffersOpen] = React.useState(false);

  const finalTotal = cartSubtotal - discountAmount;

  const handleApply = async (e) => {
    if(e) e.preventDefault();
    if(!couponInput.trim()) return;
    setCouponError('');
    try {
      await applyCoupon(couponInput);
      setCouponInput('');
    } catch (err) {
      setCouponError(err.response?.data?.message || err.message);
    }
  };

  const handleSelectOffer = async (code) => {
    setCouponError('');
    try {
      await applyCoupon(code);
      setIsOffersOpen(false);
    } catch (err) {
      setCouponError(err.response?.data?.message || err.message);
    }
  };

  if (isLoadingAuth || (isLoadingCart && cartItems.length === 0)) {
    return (
       <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
         <div className="flex flex-col items-center gap-4">
            <span className="material-symbols-outlined animate-spin text-4xl opacity-50">refresh</span>
            <p className="font-label text-[10px] tracking-widest uppercase text-outline">Loading Bag...</p>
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
              <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline">Checkout</span>
              <h1 className="text-3xl font-bold tracking-tight mt-2 text-on-surface">Shopping Bag</h1>
            </div>
            <div className="hidden md:block">
               <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-on-surface">{cartItems.reduce((total, item) => total + item.quantity, 0)} Items</span>
            </div>
          </div>
          
          <div className="flex flex-col lg:flex-row gap-16">
            {/* Bag Items */}
            <div className="lg:w-2/3 flex flex-col">
              {cartItems.map((item) => (
                <div key={item._id || `${item.product}-${item.variantId || 'novar'}-${item.size || 'nosize'}`} className="flex py-8 border-b border-outline-variant/10 group">
                  <div className="w-28 h-36 bg-surface-container-low overflow-hidden flex-shrink-0">
                    <img alt={item.name} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-700" src={item.image}/>
                  </div>
                  <div className="ml-8 flex flex-col justify-between flex-grow">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-headline text-2xl text-on-surface mb-2">{item.name}</h3>
                        {item.attributes && (
                          <>
                            <p className="font-label text-[10px] tracking-[0.2em] uppercase text-outline mb-1">Color: {item.attributes.color}</p>
                            <p className="font-label text-[10px] tracking-[0.2em] uppercase text-outline">Size: {item.attributes.size}</p>
                          </>
                        )}
                      </div>
                      <span className="font-bold text-base text-on-surface">{formatPrice(item.price)}</span>
                    </div>
                    <div className="flex justify-between items-end mt-6">
                      <div className="flex items-center border-b border-outline-variant/30 pb-1">
                        <button 
                          onClick={() => updateCartQuantity(item.product?._id || item.product, item.variantId, item.size, -1)} 
                          disabled={item.quantity <= 1}
                          className="material-symbols-outlined text-[16px] transition-colors cursor-pointer outline-none disabled:opacity-30 disabled:cursor-not-allowed text-outline hover:text-on-surface">
                          remove
                        </button>
                        <span className="font-label text-xs w-8 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQuantity(item.product?._id || item.product, item.variantId, item.size, 1)} 
                          disabled={item.quantity >= item.stock}
                          className="material-symbols-outlined text-[16px] transition-colors cursor-pointer outline-none disabled:opacity-30 disabled:cursor-not-allowed text-outline hover:text-on-surface">
                          add
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(item._id)} className="font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-error transition-colors border-b border-transparent hover:border-error pb-1">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
              {cartItems.length === 0 && (
                <div className="py-12 text-center text-outline">
                  <p className="mb-4">Your bag is currently empty.</p>
                  <Link to="/shop" className="text-primary underline uppercase tracking-widest text-xs font-bold font-label">Discover the collection</Link>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:w-1/3">
              <div className="bg-surface-container-low p-6 md:p-8 lg:p-12 top-32 sticky">
                <h3 className="font-headline text-2xl mb-6 border-b border-outline-variant/20 pb-4">Order Summary</h3>
                <div className="space-y-4 font-body text-sm text-on-surface-variant flex flex-col border-b border-outline-variant/20 pb-6 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-on-surface font-medium">{formatPrice(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-primary">
                      <span className="flex items-center gap-1">
                        Discount ({appliedCoupon?.code})
                      </span>
                      <span className="font-medium">-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-on-surface font-medium">Complimentary</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span className="text-on-surface font-medium">Included</span>
                  </div>
                </div>

                {/* Coupon Section */}
                <div className="mb-8">
                  {!appliedCoupon ? (
                    <div className="space-y-3">
                      <form onSubmit={handleApply} className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="ENTER COUPON CODE"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          className="flex-grow bg-transparent border-b border-outline-variant/30 py-3 font-label text-base tracking-widest outline-none focus:border-primary transition-colors text-on-surface uppercase"
                        />
                        <button 
                          type="submit"
                          disabled={isCouponLoading || !couponInput.trim()}
                          className="px-6 py-3 bg-on-surface text-surface text-[10px] tracking-widest uppercase font-bold hover:bg-primary transition-all disabled:opacity-30 flex items-center justify-center min-w-[100px]"
                        >
                          {isCouponLoading ? <span className="material-symbols-outlined animate-spin text-sm">refresh</span> : 'Apply'}
                        </button>
                      </form>
                      {couponError && <p className="text-[10px] text-error uppercase tracking-widest font-label">{couponError}</p>}
                      
                      <button 
                        onClick={() => setIsOffersOpen(!isOffersOpen)}
                        className="flex items-center gap-2 text-outline hover:text-primary transition-colors group"
                      >
                        <span className="material-symbols-outlined text-[18px]">sell</span>
                        <span className="font-label text-[10px] tracking-widest uppercase border-b border-transparent group-hover:border-primary">View Available Offers</span>
                      </button>

                      {isOffersOpen && (
                        <div className="mt-4 space-y-3 p-4 bg-surface-container-lowest border border-outline-variant/10 max-h-48 overflow-y-auto">
                          {availableCoupons.length > 0 ? availableCoupons.map(coupon => (
                            <div key={coupon._id} className="flex justify-between items-center pb-3 border-b border-outline-variant/5 last:border-0 last:pb-0">
                              <div>
                                <p className="font-bold text-[11px] tracking-wider text-on-surface">{coupon.code}</p>
                                <p className="text-[9px] text-outline uppercase tracking-tight">
                                  {coupon.discountType === 'flat' ? `₹${coupon.discountValue} OFF` : `${coupon.discountValue}% OFF`} • MIN ₹{coupon.minOrderValue}
                                </p>
                              </div>
                              <button 
                                onClick={() => handleSelectOffer(coupon.code)}
                                disabled={cartSubtotal < coupon.minOrderValue || isCouponLoading}
                                className="text-[10px] font-bold text-primary uppercase tracking-widest disabled:opacity-20"
                              >
                                Apply
                              </button>
                            </div>
                          )) : (
                            <p className="text-[10px] text-outline text-center py-2 uppercase tracking-widest">No offers available</p>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 bg-primary/5 border border-primary/10 flex justify-between items-center group">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary text-xl">verified</span>
                        <div>
                          <p className="font-label text-[10px] tracking-widest uppercase text-primary font-bold">{appliedCoupon.code} Applied</p>
                          <p className="font-body text-[9px] text-primary/60 uppercase">Savings: {formatPrice(discountAmount)}</p>
                        </div>
                      </div>
                      <button onClick={removeCoupon} className="material-symbols-outlined text-outline hover:text-error transition-colors text-lg">close</button>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-end mb-10">
                  <span className="font-label text-xs tracking-[0.1em] uppercase font-bold text-on-surface">Total</span>
                  <span className="font-headline text-3xl text-on-surface">{formatPrice(finalTotal)}</span>
                </div>
                
                <div className="flex flex-col gap-4">
                  <Link to="/checkout" className="w-full text-center py-5 bg-primary text-white text-[11px] tracking-[0.3em] uppercase font-bold hover:bg-primary-dim transition-all shadow-[0_20px_40px_rgba(47,51,49,0.06)] active:scale-[0.98]">
                    Proceed to Checkout
                  </Link>
                  <p className="font-['Manrope'] text-[10px] tracking-[0.1em] text-center text-outline-variant mt-2 px-4 leading-relaxed">
                    By proceeding, you agree to Shift's <Link to="/" className="underline">Terms of Service</Link> and <Link to="/" className="underline">Privacy Policy</Link>.
                  </p>
                </div>
              </div>
            </div>
            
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
