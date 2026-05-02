import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import api from '../services/api';
import logo from '../assets/Logo.png';

export default function Checkout() {
  const { cartItems, cartSubtotal, isAuthenticated, appliedCoupon, discountAmount } = useStore();
  const navigate = useNavigate();
  const totalPrice = cartSubtotal - discountAmount;

  const [shipping, setShipping] = useState({
    address: '',
    city: '',
    state: '',
    country: 'India',
    pinCode: '',
    phoneNo: '',
  });
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Redirect if cart is empty
  if (cartItems.length === 0) {
    return (
      <div className="bg-background text-on-background min-h-screen flex flex-col">
        <Navbar />
        <main className="pt-32 flex-grow flex items-center justify-center">
          <div className="text-center">
            <span className="material-symbols-outlined text-6xl text-outline-variant mb-6 block">shopping_cart</span>
            <h2 className="font-headline text-2xl mb-4">Your bag is empty</h2>
            <p className="text-outline mb-8 max-w-sm mx-auto">Add items to your bag before proceeding to checkout.</p>
            <Link to="/shop" className="bg-primary text-white px-10 py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim transition-all">
              Continue Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const validate = () => {
    const newErrors = {};
    if (!shipping.address.trim()) newErrors.address = 'Address is required';
    if (!shipping.city.trim()) newErrors.city = 'City is required';
    if (!shipping.state.trim()) newErrors.state = 'State is required';
    if (!shipping.country.trim()) newErrors.country = 'Country is required';
    if (!shipping.pinCode.trim()) newErrors.pinCode = 'PIN Code is required';
    else if (!/^\d{6}$/.test(shipping.pinCode)) newErrors.pinCode = 'Enter a valid 6-digit PIN Code';
    if (!shipping.phoneNo.trim()) newErrors.phoneNo = 'Phone number is required';
    else if (!/^\d{10}$/.test(shipping.phoneNo)) newErrors.phoneNo = 'Enter a valid 10-digit phone number';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setShipping(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setIsProcessing(true);
    setOrderError('');

    try {
      const orderItems = cartItems.map(item => ({
        product: item.product?._id || item.product,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || '',
        variantId: item.variantId,
        color: item.color,
        size: item.size
      }));

      const shippingInfo = {
        ...shipping,
        pinCode: Number(shipping.pinCode),
        phoneNo: Number(shipping.phoneNo),
      };

      const { data } = await api.post('/payment/order', {
        orderItems,
        shippingInfo,
        itemsPrice: cartSubtotal,
        taxPrice: 0,
        shippingPrice: 0,
        discountPrice: discountAmount,
        totalPrice: totalPrice,
        couponCode: appliedCoupon?.code
      });

      if (data.success && data.razorpayOrderId && data.key) {
        if (typeof window.Razorpay === 'undefined') {
          setOrderError('Payment gateway (Razorpay) could not be loaded. Please disable your browser ad-blocker and try again.');
          setIsProcessing(false);
          return;
        }

        // Launch Razorpay checkout
        const options = {
          key: data.key,
          amount: data.amount,
          currency: data.currency || 'INR',
          name: 'SHIFT',
          description: 'Order Payment',
          image: logo,
          order_id: data.razorpayOrderId,
          handler: async function (response) {
            try {
              await api.post('/payment/verify', {
                orderId: data.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              navigate('/order-success');
            } catch {
              setOrderError('Payment verification failed. Please contact support.');
              setIsProcessing(false);
            }
          },
          modal: {
            ondismiss: async function () {
              try {
                await api.post('/payment/failure', { orderId: data.orderId });
              } catch { /* best effort */ }
              setOrderError('Payment was cancelled.');
              setIsProcessing(false);
            }
          },
          prefill: {
            contact: shipping.phoneNo,
          },
          theme: { color: '#2f3331' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        setOrderError('Could not initiate payment. Please try again.');
        setIsProcessing(false);
      }
    } catch (err) {
      setOrderError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setIsProcessing(false);
    }
  };

  const inputClasses = (field) =>
    `w-full bg-transparent border-0 border-b ${errors[field] ? 'border-red-500' : 'border-outline-variant/40'} py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 font-body text-base outline-none`;

  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />
      <main className="pt-28 flex-grow">
        <div className="max-w-[1280px] mx-auto px-8 mb-24">
          {/* Title */}
          <div className="mb-12 border-b border-outline-variant/20 pb-8">
            <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline">Secure Checkout</span>
            <h1 className="text-3xl font-bold tracking-tight mt-2 text-on-surface">Checkout</h1>
          </div>

          <div className="flex flex-col lg:flex-row gap-16">
            {/* Shipping Form */}
            <div className="lg:w-3/5">
              <h2 className="text-2xl font-headline font-normal text-on-surface mb-8">Shipping Details</h2>
              <div className="space-y-8">
                {/* Address */}
                <div className="relative group">
                  <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">Address</label>
                  <input name="address" value={shipping.address} onChange={handleChange} className={inputClasses('address')} type="text" placeholder="123, Street Name, Locality" />
                  {errors.address && <p className="text-red-500 text-[10px] mt-1 tracking-wider uppercase font-label">{errors.address}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* City */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">City</label>
                    <input name="city" value={shipping.city} onChange={handleChange} className={inputClasses('city')} type="text" placeholder="Mumbai" />
                    {errors.city && <p className="text-red-500 text-[10px] mt-1 tracking-wider uppercase font-label">{errors.city}</p>}
                  </div>
                  {/* State */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">State</label>
                    <input name="state" value={shipping.state} onChange={handleChange} className={inputClasses('state')} type="text" placeholder="Maharashtra" />
                    {errors.state && <p className="text-red-500 text-[10px] mt-1 tracking-wider uppercase font-label">{errors.state}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Country */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">Country</label>
                    <input name="country" value={shipping.country} onChange={handleChange} className={inputClasses('country')} type="text" placeholder="India" />
                    {errors.country && <p className="text-red-500 text-[10px] mt-1 tracking-wider uppercase font-label">{errors.country}</p>}
                  </div>
                  {/* PIN Code */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">PIN Code</label>
                    <input name="pinCode" value={shipping.pinCode} onChange={handleChange} className={inputClasses('pinCode')} type="text" maxLength={6} placeholder="400001" />
                    {errors.pinCode && <p className="text-red-500 text-[10px] mt-1 tracking-wider uppercase font-label">{errors.pinCode}</p>}
                  </div>
                </div>

                {/* Phone */}
                <div className="relative group">
                  <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">Phone Number</label>
                  <input name="phoneNo" value={shipping.phoneNo} onChange={handleChange} className={inputClasses('phoneNo')} type="tel" maxLength={10} placeholder="9876543210" />
                  {errors.phoneNo && <p className="text-red-500 text-[10px] mt-1 tracking-wider uppercase font-label">{errors.phoneNo}</p>}
                </div>
              </div>
            </div>

            {/* Order Summary (sticky sidebar) */}
            <div className="lg:w-2/5">
              <div className="bg-surface-container-low p-6 md:p-8 lg:p-12 sticky top-32">
                <h3 className="font-headline text-2xl mb-6 border-b border-outline-variant/20 pb-4">Order Summary</h3>

                {/* Cart Items Mini-List */}
                <div className="space-y-4 border-b border-outline-variant/20 pb-6 mb-6 max-h-64 overflow-y-auto">
                  {cartItems.map(item => (
                    <div key={item._id || `${item.product}-${item.variantId || 'novar'}-${item.size || 'nosize'}`} className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-12 bg-surface-container-lowest flex-shrink-0 overflow-hidden">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-body text-on-surface truncate">{item.name}</p>
                          <p className="text-[10px] text-outline">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-medium text-on-surface flex-shrink-0 ml-4">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-4 font-body text-sm text-on-surface-variant border-b border-outline-variant/20 pb-6 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-on-surface font-medium">{formatPrice(cartSubtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-primary">
                      <span>Discount ({appliedCoupon?.code})</span>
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

                <div className="flex justify-between items-end mb-10">
                  <span className="font-label text-xs tracking-[0.1em] uppercase font-bold text-on-surface">Total</span>
                  <span className="font-headline text-3xl text-on-surface">{formatPrice(totalPrice)}</span>
                </div>

                {orderError && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs tracking-wider uppercase font-label text-center">
                    {orderError}
                  </div>
                )}

                <button
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="w-full py-5 bg-primary text-white text-[11px] tracking-[0.3em] uppercase font-bold hover:bg-primary-dim transition-all shadow-[0_20px_40px_rgba(47,51,49,0.06)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isProcessing ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-sm">refresh</span>
                      Processing...
                    </>
                  ) : (
                    'Place Order & Pay'
                  )}
                </button>

                <p className="font-['Manrope'] text-[10px] tracking-[0.1em] text-center text-outline-variant mt-4 px-4 leading-relaxed">
                  Secured by Razorpay. Your payment information is encrypted.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
