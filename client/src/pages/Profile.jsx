import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, useCart } from '../context/StoreContext';
import { formatPrice } from '../utils/currency';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import api from '../services/api';
import ReviewUploadModal from '../components/profile/ReviewUploadModal';

// ─── Sidebar Tab Config ───
const TABS = [
  { key: 'overview',   label: 'Overview',   icon: 'dashboard' },
  { key: 'profile',    label: 'Profile',    icon: 'person' },
  { key: 'orders',     label: 'Orders',     icon: 'shopping_bag' },
  { key: 'addresses',  label: 'Addresses',  icon: 'location_on' },
  { key: 'wishlist',   label: 'Wishlist',   icon: 'favorite' },
  { key: 'cashback',   label: 'Cashback',   icon: 'payments' },
];

const TAB_TITLES = {
  overview: 'Account Overview',
  profile: 'Personal Details',
  orders: 'Order History',
  orderDetail: 'Order Details',
  addresses: 'Saved Addresses',
  wishlist: 'My Wishlist',
  cashback: 'Rewards & Cashback',
};

// ─── Address helpers (localStorage) ───
const ADDR_KEY = 'shift_saved_addresses';
const loadAddresses = () => { try { return JSON.parse(localStorage.getItem(ADDR_KEY)) || []; } catch { return []; } };
const saveAddresses = (list) => localStorage.setItem(ADDR_KEY, JSON.stringify(list));

// ─── Status normalizer ───
const normalizeStatus = (status) => (status || '').toString().toLowerCase().trim();


export default function Profile() {
  const { user, logout } = useAuth();
  const { wishlistItems, removeFromWishlist, moveToCart } = useCart();
  const navigate = useNavigate();

  // ─── Tab state ───
  const [activeTab, setActiveTab] = useState('overview');
  const [viewMode, setViewMode] = useState('menu'); // 'menu' or 'content' (for mobile)

  const switchTab = (t) => { 
    setActiveTab(t); 
    setSelectedOrderId(null); 
    setViewMode('content'); // Switch to content view on mobile
  };

  // ─── Orders ───
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelComment, setCancelComment] = useState("");
  const [refundUpiId, setRefundUpiId] = useState("");

  const CANCEL_REASONS = [
    "Changed my mind",
    "Ordered by mistake",
    "Found a better option",
    "Wrong size / variant",
    "Delivery delay",
    "Other"
  ];

  // ─── Cashback / Reviews ───
  const [myReviews, setMyReviews] = useState([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  // ─── Profile form ───
  const nameParts = (user?.name || '').split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] || '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || '');
  const [phone, setPhone] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  // ─── Addresses ───
  const [addresses, setAddresses] = useState(loadAddresses);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [editingAddrIdx, setEditingAddrIdx] = useState(null);
  const [addrForm, setAddrForm] = useState({ label: '', address: '', city: '', state: '', pinCode: '', phoneNo: '' });

  // ─── Review Modal State ───
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewContext, setReviewContext] = useState(null);

  // ─── Cancel Order ───
  const handleCancelOrder = async () => {
    if (!orderDetail || !cancelReason) return;
    setIsCancelling(true);
    try {
      const payload = { 
        reason: cancelReason, 
        comment: cancelReason === 'Other' ? cancelComment : undefined,
        refundUpiId: orderDetail.paymentStatus === 'paid' ? refundUpiId : undefined
      };
      const { data } = await api.put(`/order/${orderDetail._id}/cancel`, payload);
      const normalizedStatus = normalizeStatus(data.order.status || data.order.orderStatus);
      setOrderDetail({ ...data.order, orderStatus: normalizedStatus });
      setOrders(prev => prev.map(o => o._id === data.order._id ? { ...o, orderStatus: normalizedStatus } : o));
    } catch (e) {
      console.error('Cancel order failed', e);
      alert(e.response?.data?.message || 'Failed to cancel order');
    } finally {
      setIsCancelling(false);
      setCancelModalOpen(false);
      setCancelReason("");
      setCancelComment("");
      setRefundUpiId("");
    }
  };

  // ─── Fetch reviews helper (shared) ───
  const fetchMyReviews = useCallback(async () => {
    setIsLoadingReviews(true);
    try {
      const { data } = await api.get('/reviews/me');
      setMyReviews(data.data || []);
    } catch (e) { console.error('Reviews fetch failed', e); }
    finally { setIsLoadingReviews(false); }
  }, []);

  // ─── Fetch orders ───
  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const { data } = await api.get('/orders/me');
      setOrders((data.orders || []).map(o => ({ ...o, orderStatus: normalizeStatus(o.status || o.orderStatus) })));
    } catch (e) {
      console.error('Orders fetch failed', e);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  // Fetch essential data on mount to ensure Overview card counts are accurate immediately
  useEffect(() => {
    fetchOrders();
    fetchMyReviews();
  }, [fetchOrders, fetchMyReviews]);

  // ─── Fetch single order detail ───
  useEffect(() => {
    if (selectedOrderId) {
      (async () => {
        setIsLoadingDetail(true);
        try {
          const { data } = await api.get(`/order/${selectedOrderId}`);
          setOrderDetail({ ...data.order, orderStatus: normalizeStatus(data.order.status || data.order.orderStatus) });
        } catch (e) { console.error('Order detail failed', e); }
        finally { setIsLoadingDetail(false); }
      })();
    }
  }, [selectedOrderId]);

  // ─── Fetch reviews when needed ───
  useEffect(() => {
    if (activeTab === 'cashback' || selectedOrderId) {
      fetchMyReviews();
    }
  }, [activeTab, selectedOrderId, fetchMyReviews]);

  // ─── Cashback computations ───
  const totalEarned = useMemo(() => myReviews.filter(r => r.status === 'approved' && r.isCashbackSent).reduce((a, r) => a + (r.cashbackAmount || 0), 0), [myReviews]);
  const pendingCashback = useMemo(() => myReviews.filter(r => r.status === 'pending').reduce((a, r) => a + (r.cashbackAmount || 0), 0), [myReviews]);

  // ─── Logout ───
  const handleLogout = async () => { await logout(); navigate('/'); };

  // ─── Address CRUD ───
  const openAddrForm = (idx = null) => {
    if (idx !== null) { setAddrForm(addresses[idx]); setEditingAddrIdx(idx); }
    else { setAddrForm({ label: '', address: '', city: '', state: '', pinCode: '', phoneNo: '' }); setEditingAddrIdx(null); }
    setShowAddrForm(true);
  };
  const saveAddr = () => {
    const updated = [...addresses];
    if (editingAddrIdx !== null) updated[editingAddrIdx] = addrForm;
    else updated.push(addrForm);
    setAddresses(updated); saveAddresses(updated); setShowAddrForm(false);
  };
  const deleteAddr = (idx) => { const updated = addresses.filter((_, i) => i !== idx); setAddresses(updated); saveAddresses(updated); };
  const setDefaultAddr = (idx) => {
    const updated = addresses.map((a, i) => ({ ...a, isDefault: i === idx }));
    setAddresses(updated); saveAddresses(updated);
  };

  // ─── Status badge helper ───
  const statusColor = (s) => {
    const map = { pending: 'bg-amber-100 text-amber-700', processing: 'bg-blue-100 text-blue-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700', paid: 'bg-emerald-100 text-emerald-700', failed: 'bg-red-100 text-red-700' };
    return map[s] || 'bg-outline/10 text-outline';
  };

  // ─── Input classes (shared) ───
  const inputCls = 'w-full bg-transparent border-0 border-b border-outline-variant/40 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 font-body outline-none';

  // ─── Current displayed title ───
  const pageTitle = selectedOrderId ? 'Order Details' : (TAB_TITLES[activeTab] || 'Account');

  // ═══════════════ RENDER ═══════════════
  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />
      <main className="pt-24 flex-grow">
        <div className="max-w-[1280px] mx-auto px-8 mb-24">
          {/* Title - Contextual on mobile */}
          <div className="mb-12 border-b border-outline-variant/20 pb-8 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-['Manrope'] text-[10px] tracking-[0.2em] uppercase text-outline">
                {viewMode === 'content' ? 'My Account' : 'Manage Account'}
              </span>
              <h1 className="text-3xl font-bold tracking-tight mt-2 text-on-surface">
                {viewMode === 'content' ? pageTitle : 'Menu'}
              </h1>
            </div>
            
            {/* Back to Menu - Mobile Only */}
            {viewMode === 'content' && (
              <button 
                onClick={() => {
                  if (selectedOrderId) {
                    setSelectedOrderId(null);
                  } else {
                    setViewMode('menu');
                  }
                }}
                className="md:hidden flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 text-primary border border-primary/10 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span className="font-label text-[10px] tracking-[0.1em] uppercase font-bold">
                  {selectedOrderId ? 'Orders' : 'Menu'}
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-16">
            {/* ── Sidebar ── */}
            <aside className={`w-full md:w-64 flex-shrink-0 ${viewMode === 'content' ? 'hidden md:block' : 'block'}`}>
              <nav className="flex flex-col">
                {TABS.map(tab => (
                  <button key={tab.key} onClick={() => switchTab(tab.key)}
                    className={`py-5 border-b border-outline-variant/20 inline-flex items-center justify-between transition-colors cursor-pointer group ${activeTab === tab.key ? 'text-primary' : 'text-outline hover:text-on-surface'}`}>
                    <span className="font-label text-sm uppercase tracking-widest flex items-center gap-3">
                      <span className="material-symbols-outlined text-base">{tab.icon}</span>
                      {tab.label}
                    </span>
                    <span className={`material-symbols-outlined text-sm transition-transform group-hover:translate-x-1 ${activeTab === tab.key ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>arrow_forward</span>
                  </button>
                ))}
                <button onClick={handleLogout} className="w-full text-left py-5 mt-8 inline-flex items-center gap-3 text-outline hover:text-error transition-colors cursor-pointer outline-none">
                  <span className="material-symbols-outlined text-base">logout</span>
                  <span className="font-label text-xs uppercase tracking-[0.2em]">Sign Out</span>
                </button>
              </nav>
            </aside>

            {/* ── Content ── */}
            <section className={`flex-grow max-w-4xl pt-2 ${viewMode === 'menu' ? 'hidden md:block' : 'block'}`}>

              {/* ═══ OVERVIEW ═══ */}
              {activeTab === 'overview' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                  <h2 className="text-3xl font-headline font-normal text-on-surface">Welcome back, {firstName || 'there'}.</h2>
                  <p className="text-sm text-outline max-w-lg">Manage your orders, addresses, wishlist and cashback rewards from your personal dashboard.</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      { label: 'Orders', value: orders.length, icon: 'shopping_bag', tab: 'orders' },
                      { label: 'Wishlist', value: wishlistItems.length, icon: 'favorite', tab: 'wishlist' },
                      { label: 'Addresses', value: addresses.length, icon: 'location_on', tab: 'addresses' },
                      { label: 'Cashback', value: `₹${totalEarned}`, icon: 'payments', tab: 'cashback' },
                    ].map(card => (
                      <button key={card.label} onClick={() => switchTab(card.tab)} className="bg-surface-container-low p-8 border border-outline-variant/10 hover:border-primary/30 transition-all cursor-pointer text-left group">
                        <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors mb-4 block">{card.icon}</span>
                        <p className="text-3xl font-headline text-on-surface">{card.value}</p>
                        <p className="text-[10px] tracking-widest uppercase text-outline mt-2">{card.label}</p>
                      </button>
                    ))}
                  </div>
                  <div className="bg-surface-container-low p-8 border border-outline-variant/10">
                    <p className="text-[10px] tracking-widest uppercase text-outline mb-1">Account</p>
                    <p className="font-body text-on-surface">{user?.name}</p>
                    <p className="font-body text-outline text-sm">{user?.email}</p>
                  </div>
                </div>
              )}

              {/* ═══ PROFILE ═══ */}
              {activeTab === 'profile' && (
                <div className="animate-in fade-in duration-500">
                  <h2 className="text-3xl font-headline font-normal text-on-surface mb-6">Personal Details</h2>
                  <form className="space-y-10" onSubmit={e => { e.preventDefault(); setProfileSaved(true); setTimeout(() => setProfileSaved(false), 2500); }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="relative group">
                        <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">First Name</label>
                        <input className={inputCls} value={firstName} onChange={e => setFirstName(e.target.value)} type="text" />
                      </div>
                      <div className="relative group">
                        <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">Last Name</label>
                        <input className={inputCls} value={lastName} onChange={e => setLastName(e.target.value)} type="text" />
                      </div>
                    </div>
                    <div className="relative group">
                      <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">Email Address</label>
                      <input className={`${inputCls} text-outline cursor-not-allowed`} disabled defaultValue={user?.email || ''} type="email" />
                    </div>
                    <div className="relative group">
                      <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors">Phone Number</label>
                      <input className={inputCls} value={phone} onChange={e => setPhone(e.target.value)} type="tel" maxLength={10} placeholder="9876543210" />
                    </div>
                    <div className="pt-4 flex items-center gap-6">
                      <button type="submit" className="bg-primary text-on-primary px-10 py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 shadow-[0_20px_40px_rgba(47,51,49,0.06)]">Save Changes</button>
                      {profileSaved && <span className="text-primary text-xs tracking-wider uppercase animate-in fade-in duration-300">Saved ✓</span>}
                    </div>
                  </form>
                </div>
              )}

              {/* ═══ ORDERS ═══ */}
              {activeTab === 'orders' && !selectedOrderId && (
                <div className="animate-in fade-in duration-500">
                  {isLoadingOrders ? (
                    <div className="flex items-center gap-4 py-16 justify-center">
                      <span className="material-symbols-outlined animate-spin opacity-40">refresh</span>
                      <p className="text-[10px] uppercase tracking-widest text-outline">Loading orders...</p>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="py-20 text-center">
                      <span className="material-symbols-outlined text-5xl text-outline-variant/40 mb-4 block">shopping_bag</span>
                      <p className="text-sm text-outline mb-6">You haven't placed any orders yet.</p>
                      <Link to="/shop" className="bg-primary text-white px-10 py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim transition-all">Start Shopping</Link>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {orders.map(order => {
                        const firstItem = order.orderItems?.[0];
                        const itemCount = order.orderItems?.length || 0;
                        return (
                          <div key={order._id} className="border border-outline-variant/10 hover:border-outline-variant/30 transition-all group">
                            <div className="flex flex-col md:flex-row">
                              {/* Image */}
                              <div className="w-full md:w-32 h-32 bg-surface-container-low flex-shrink-0 overflow-hidden">
                                <img src={firstItem?.image || ''} alt={firstItem?.name || ''} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              </div>
                              {/* Info */}
                              <div className="p-6 flex-grow flex flex-col justify-between">
                                <div className="flex justify-between items-start mb-3">
                                  <div>
                                    <p className="font-headline text-lg text-on-surface">{firstItem?.name}{itemCount > 1 ? ` + ${itemCount - 1} more` : ''}</p>
                                    {firstItem?.color && <p className="text-[10px] uppercase tracking-widest text-outline mt-1">{firstItem.color}{firstItem?.size ? ` · ${firstItem.size}` : ''}</p>}
                                  </div>
                                  <span className={`text-[10px] uppercase tracking-widest px-3 py-1 ${statusColor(order.orderStatus)}`}>{order.orderStatus}</span>
                                </div>
                                <div className="flex justify-between items-end">
                                  <div>
                                    <p className="text-sm font-bold text-on-surface">{formatPrice(order.totalPrice)}</p>
                                    <p className="text-[10px] text-outline mt-1">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                  </div>
                                  <button onClick={() => setSelectedOrderId(order._id)} className="font-label text-[10px] tracking-[0.2em] uppercase text-primary border-b border-primary pb-0.5 hover:opacity-70 transition-opacity">View Details</button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ═══ ORDER DETAIL ═══ */}
              {activeTab === 'orders' && selectedOrderId && (
                <div className="animate-in fade-in duration-500">
                  <button onClick={() => setSelectedOrderId(null)} className="flex items-center gap-2 text-outline hover:text-on-surface transition-colors mb-8 group">
                    <span className="material-symbols-outlined text-sm group-hover:-translate-x-1 transition-transform">arrow_back</span>
                    <span className="font-label text-[10px] tracking-[0.2em] uppercase">Back to Orders</span>
                  </button>

                  {isLoadingDetail ? (
                    <div className="flex items-center gap-4 py-16 justify-center">
                      <span className="material-symbols-outlined animate-spin opacity-40">refresh</span>
                      <p className="text-[10px] uppercase tracking-widest text-outline">Loading order...</p>
                    </div>
                  ) : orderDetail ? (
                    <div className="space-y-10">
                      {/* Header Summary Block */}
                      <div className="bg-surface-container-low p-6 md:p-8 border border-outline-variant/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex gap-8">
                          <div>
                            <p className="text-[10px] tracking-widest uppercase text-outline mb-1">Order No.</p>
                            <p className="font-headline text-sm text-on-surface">{orderDetail.paymentInfo?.id || orderDetail._id}</p>
                          </div>
                          <div>
                            <p className="text-[10px] tracking-widest uppercase text-outline mb-1">Date</p>
                            <p className="font-headline text-sm text-on-surface">{new Date(orderDetail.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`text-[10px] uppercase tracking-widest px-4 py-2 font-bold flex items-center gap-2 ${statusColor(orderDetail.orderStatus)}`}>
                            {orderDetail.orderStatus === 'cancelled' && <span className="material-symbols-outlined text-[14px]">cancel</span>}
                            {orderDetail.orderStatus === 'delivered' && <span className="material-symbols-outlined text-[14px]">check_circle</span>}
                            Status: {orderDetail.orderStatus}
                          </span>
                          <span className={`text-[10px] uppercase tracking-widest px-4 py-2 font-bold flex items-center gap-2 ${statusColor(orderDetail.paymentStatus)}`}>
                            <span className="material-symbols-outlined text-[14px]">payments</span>
                            Pay: {orderDetail.paymentStatus}
                          </span>
                          {(orderDetail.orderStatus === 'pending' || orderDetail.orderStatus === 'processing') && (
                            <button 
                              onClick={() => setCancelModalOpen(true)}
                              className="px-4 py-2 border border-error/50 text-error font-label text-[10px] tracking-[0.2em] uppercase hover:bg-error/10 transition-colors shadow-sm active:scale-95"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Refund Alert Banner */}
                      {orderDetail.orderStatus === 'cancelled' && orderDetail.refundStatus && orderDetail.refundStatus !== 'not required' && (
                        <div className={`flex items-start gap-4 p-5 animate-in fade-in zoom-in duration-300 border-l-4 ${
                          orderDetail.refundStatus === 'refunded' ? 'bg-green-50/50 dark:bg-green-500/10 border-green-500' : 'bg-amber-50/50 dark:bg-amber-500/10 border-amber-500'
                        }`}>
                            <span className={`material-symbols-outlined mt-0.5 ${
                              orderDetail.refundStatus === 'refunded' ? 'text-green-600' : 'text-amber-600'
                            }`}>
                              {orderDetail.refundStatus === 'refunded' ? 'check_circle' : 'schedule'}
                            </span>
                            <div>
                               <p className={`text-xs uppercase tracking-widest font-bold ${
                                 orderDetail.refundStatus === 'refunded' ? 'text-green-800 dark:text-green-300' : 'text-amber-800 dark:text-amber-300'
                               }`}>
                                 Refund {orderDetail.refundStatus === 'refunded' ? 'Completed' : 'Pending'} — ₹{orderDetail.refundAmount?.toLocaleString('en-IN') || orderDetail.totalPrice?.toLocaleString('en-IN')}
                               </p>
                               <p className={`text-sm mt-1 leading-relaxed ${
                                 orderDetail.refundStatus === 'refunded' ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'
                               }`}>
                                 {orderDetail.refundStatus === 'refunded' 
                                   ? "Processed to your original payment method."
                                   : "Manual processing to your original method taking 5-7 business days."}
                               </p>
                            </div>
                        </div>
                      )}

                      {/* Items */}
                      <div>
                        <h3 className="text-[10px] tracking-[0.2em] uppercase text-outline font-bold mb-6">Items</h3>
                        <div className="space-y-4">
                          {orderDetail.orderItems?.map((item, idx) => {
                            const productId = item.product?._id || item.product;
                            const existingReview = myReviews.find(r => r.orderId === orderDetail._id && r.product?._id === productId);
                            const isDelivered = orderDetail.orderStatus === 'delivered';

                            return (
                              <div key={idx} className="flex flex-col md:flex-row md:items-center gap-6 py-8 border-b border-outline-variant/10 group last:border-0">
                                <div className="flex items-center gap-6 flex-grow">
                                  <div className="w-20 h-24 bg-surface-container-low overflow-hidden flex-shrink-0 border border-outline-variant/10 shadow-sm">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                  </div>
                                  <div className="flex-grow">
                                    <p className="font-headline text-lg text-on-surface leading-tight">{item.name}</p>
                                    <p className="text-[10px] uppercase tracking-widest text-outline mt-1.5 font-label">
                                      {item.color && `Color: ${item.color}`}{item.size && ` · Size: ${item.size}`} · Qty: {item.quantity}
                                    </p>
                                    <p className="font-bold text-on-surface mt-2">{formatPrice(item.price * item.quantity)}</p>
                                  </div>
                                </div>

                                {/* Review Action Area */}
                                <div className="flex flex-col md:items-end gap-3 min-w-[200px]">
                                  {isDelivered && !existingReview && (
                                    <button 
                                      onClick={() => {
                                        setReviewContext({
                                          orderId: orderDetail._id,
                                          productId: productId,
                                          productName: item.name
                                        });
                                        setIsReviewModalOpen(true);
                                      }}
                                      className="w-full md:w-auto px-6 py-3 bg-primary text-on-primary font-label text-[10px] tracking-[0.2em] uppercase hover:bg-primary-dim transition-all shadow-md active:scale-95"
                                    >
                                      Upload Review Video
                                    </button>
                                  )}

                                  {existingReview && (
                                    <div className="flex flex-col items-end gap-2">
                                      <div className="flex items-center gap-2">
                                        <span className={`text-[9px] uppercase tracking-[0.2em] px-3 py-1 font-bold rounded-full ${
                                          existingReview.status === 'approved' ? 'bg-green-100 text-green-700' : 
                                          existingReview.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                                          'bg-amber-100 text-amber-700'
                                        }`}>
                                          {existingReview.status === 'approved' && existingReview.paymentStatus === 'paid' ? 'Cashback Paid' : existingReview.status}
                                        </span>
                                      </div>
                                      <p className="text-[10px] text-outline italic">Review video submitted</p>
                                    </div>
                                  )}

                                  {!isDelivered && (
                                    <div className="w-full md:w-auto px-5 py-2.5 border border-outline-variant/30 text-outline flex items-center justify-center gap-2 cursor-not-allowed opacity-60 bg-surface-container-lowest">
                                      <span className="material-symbols-outlined text-[14px]">lock</span>
                                      <span className="font-label text-[9px] tracking-[0.2em] uppercase">Review after delivery</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Shipping + Price Summary side by side */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="bg-surface-container-low p-8 border border-outline-variant/10">
                          <h3 className="text-[10px] tracking-[0.2em] uppercase text-outline font-bold mb-4">Shipping Address</h3>
                          <p className="font-body text-sm text-on-surface leading-relaxed">
                            {orderDetail.shippingInfo?.address}<br />
                            {orderDetail.shippingInfo?.city}, {orderDetail.shippingInfo?.state} — {orderDetail.shippingInfo?.pinCode}<br />
                            {orderDetail.shippingInfo?.country}<br />
                            Phone: {orderDetail.shippingInfo?.phoneNo}
                          </p>
                        </div>
                        <div className="bg-surface-container-low p-8 border border-outline-variant/10">
                          <h3 className="text-[10px] tracking-[0.2em] uppercase text-outline font-bold mb-4">Price Breakdown</h3>
                          <div className="space-y-3 text-sm">
                            <div className="flex justify-between"><span className="text-outline">Subtotal</span><span className="text-on-surface">{formatPrice(orderDetail.itemsPrice)}</span></div>
                            <div className="flex justify-between"><span className="text-outline">Shipping</span><span className="text-on-surface">{formatPrice(orderDetail.shippingPrice || 0)}</span></div>
                            <div className="flex justify-between"><span className="text-outline">Tax</span><span className="text-on-surface">{formatPrice(orderDetail.taxPrice || 0)}</span></div>
                            {orderDetail.discountAmount > 0 && <div className="flex justify-between"><span className="text-outline">Discount</span><span className="text-primary">-{formatPrice(orderDetail.discountAmount)}</span></div>}
                            <div className="flex justify-between pt-3 border-t border-outline-variant/20 font-bold"><span>Total</span><span>{formatPrice(orderDetail.totalPrice)}</span></div>
                          </div>
                        </div>
                      </div>

                      {/* Order Timeline */}
                      <div>
                        <h3 className="text-[10px] tracking-[0.2em] uppercase text-outline font-bold mb-6">Order Timeline</h3>
                        <div className="space-y-4">
                          {(() => {
                            const rawStatus = orderDetail?.status || orderDetail?.orderStatus || "";
                            const normalizedStatus = rawStatus.toString().trim().toLowerCase();
                            const steps = ["pending", "processing", "shipped", "delivered"];
                            
                            let currentStep = steps.indexOf(normalizedStatus);
                            const isCancelled = normalizedStatus === 'cancelled';
                            
                            if (currentStep === -1 && !isCancelled) {
                              console.warn("Invalid status received:", normalizedStatus);
                              currentStep = 0; // fallback to pending
                            }

                            return (
                              <>
                                {steps.map((step, i) => {
                                  const isCompleted = currentStep > i || (normalizedStatus === 'delivered' && currentStep === i);
                                  const isCurrent = currentStep === i && normalizedStatus !== 'delivered';
                                  const isFuture = currentStep < i;
                                  
                                  return (
                                    <div key={step} className={`flex items-center gap-4 ${isFuture ? 'opacity-60' : ''}`}>
                                      <div className="relative w-4 h-4 flex-shrink-0 flex items-center justify-center">
                                        {isCompleted && !isCancelled && (
                                          <div className="w-full h-full rounded-full bg-primary flex items-center justify-center">
                                            <span className="material-symbols-outlined text-white text-[10px]">check</span>
                                          </div>
                                        )}
                                        {isCurrent && !isCancelled && (
                                          <>
                                            <div className="absolute w-full h-full rounded-full bg-primary animate-ping opacity-30" />
                                            <div className="w-2.5 h-2.5 rounded-full bg-primary z-10" />
                                          </>
                                        )}
                                        {(isFuture || isCancelled) && (
                                          <div className={`w-2.5 h-2.5 rounded-full ${isCancelled ? 'bg-outline-variant/20' : 'bg-outline-variant/40'}`} />
                                        )}
                                      </div>
                                      <span className={`text-xs uppercase tracking-widest ${(isCompleted || isCurrent) && !isCancelled ? 'text-on-surface font-bold' : 'text-outline-variant'}`}>
                                        {step.charAt(0).toUpperCase() + step.slice(1)}
                                      </span>
                                    </div>
                                  );
                                })}
                                {isCancelled && (
                                  <div className="flex items-center gap-4 mt-2">
                                    <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                                      <div className="w-full h-full rounded-full bg-error flex items-center justify-center">
                                        <span className="material-symbols-outlined text-white text-[10px]">close</span>
                                      </div>
                                    </div>
                                    <span className="text-xs uppercase tracking-widest text-error font-bold">Cancelled</span>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Need Help Section */}
                      <div className="bg-surface-container-lowest border border-outline-variant/20 p-8 flex flex-col md:flex-row justify-between items-center gap-6 group hover:border-primary/30 transition-colors mt-10">
                        <div className="flex items-center gap-5">
                           <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                             <span className="material-symbols-outlined">support_agent</span>
                           </div>
                           <div>
                              <h3 className="text-sm font-headline text-on-surface mb-1">Need help with your order?</h3>
                              <p className="font-body text-xs text-outline drop-shadow-sm">Delivery missing, size issue, or refund inquiry?</p>
                           </div>
                        </div>
                        <div className="flex flex-wrap gap-3 w-full md:w-auto">
                           <a 
                             href={`mailto:support@shift.com?subject=${encodeURIComponent(`Help Request: Order #${orderDetail.paymentInfo?.id || orderDetail._id}`)}`}
                             className="flex-1 md:flex-none py-2.5 px-4 bg-outline/5 hover:bg-primary/10 text-on-surface hover:text-primary transition-colors font-label text-[10px] tracking-widest uppercase flex items-center justify-center gap-2"
                           >
                             <span className="material-symbols-outlined text-[14px]">mail</span> Email
                           </a>
                           <a 
                             href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi Support, I need help with Order #${orderDetail.paymentInfo?.id || orderDetail._id}. `)}`}
                             target="_blank" rel="noopener noreferrer"
                             className="flex-1 md:flex-none py-2.5 px-4 bg-[#25D366]/5 hover:bg-[#25D366]/10 text-[#25D366] transition-colors font-label text-[10px] tracking-widest uppercase flex items-center justify-center gap-2"
                           >
                             <span className="material-symbols-outlined text-[14px]">chat</span> WhatsApp
                           </a>
                           <a 
                             href="tel:+919876543210"
                             className="flex-1 md:flex-none py-2.5 px-4 bg-outline/5 hover:bg-primary/10 text-on-surface hover:text-primary transition-colors font-label text-[10px] tracking-widest uppercase flex items-center justify-center gap-2"
                           >
                             <span className="material-symbols-outlined text-[14px]">call</span> Call
                           </a>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <p className="text-outline text-sm">Order not found.</p>
                  )}
                </div>
              )}

              {/* ═══ ADDRESSES ═══ */}
              {activeTab === 'addresses' && (
                <div className="animate-in fade-in duration-500">
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-headline font-normal text-on-surface">Saved Addresses</h2>
                    <button onClick={() => openAddrForm()} className="bg-primary text-on-primary px-6 py-3 font-label text-[10px] tracking-[0.2em] uppercase hover:bg-primary-dim transition-all">+ Add New</button>
                  </div>

                  {/* Address Form Modal */}
                  {showAddrForm && (
                    <div className="mb-10 bg-surface-container-low p-8 border border-outline-variant/20 space-y-6">
                      <h3 className="font-headline text-lg">{editingAddrIdx !== null ? 'Edit Address' : 'New Address'}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="group"><label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">Label</label><input className={inputCls} value={addrForm.label} onChange={e => setAddrForm(p => ({ ...p, label: e.target.value }))} placeholder="Home / Office" /></div>
                        <div className="group"><label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">Phone</label><input className={inputCls} value={addrForm.phoneNo} onChange={e => setAddrForm(p => ({ ...p, phoneNo: e.target.value }))} placeholder="9876543210" /></div>
                      </div>
                      <div className="group"><label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">Address</label><input className={inputCls} value={addrForm.address} onChange={e => setAddrForm(p => ({ ...p, address: e.target.value }))} placeholder="Street, Building" /></div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="group"><label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">City</label><input className={inputCls} value={addrForm.city} onChange={e => setAddrForm(p => ({ ...p, city: e.target.value }))} /></div>
                        <div className="group"><label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">State</label><input className={inputCls} value={addrForm.state} onChange={e => setAddrForm(p => ({ ...p, state: e.target.value }))} /></div>
                        <div className="group"><label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1">PIN Code</label><input className={inputCls} value={addrForm.pinCode} onChange={e => setAddrForm(p => ({ ...p, pinCode: e.target.value }))} maxLength={6} /></div>
                      </div>
                      <div className="flex gap-4 pt-2">
                        <button onClick={saveAddr} className="bg-primary text-on-primary px-8 py-3 font-label text-[10px] tracking-[0.2em] uppercase hover:bg-primary-dim transition-all">Save Address</button>
                        <button onClick={() => setShowAddrForm(false)} className="px-8 py-3 font-label text-[10px] tracking-[0.2em] uppercase text-outline hover:text-on-surface border border-outline-variant/30 transition-all">Cancel</button>
                      </div>
                    </div>
                  )}

                  {addresses.length === 0 && !showAddrForm ? (
                    <div className="py-20 text-center">
                      <span className="material-symbols-outlined text-5xl text-outline-variant/40 mb-4 block">location_on</span>
                      <p className="text-sm text-outline mb-6">No saved addresses yet.</p>
                      <button onClick={() => openAddrForm()} className="text-primary text-[10px] uppercase tracking-widest border-b border-primary pb-0.5">Add Your First Address</button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {addresses.map((addr, idx) => (
                        <div key={idx} className={`bg-surface-container-low p-8 border transition-all ${addr.isDefault ? 'border-primary/40' : 'border-outline-variant/10'}`}>
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-2">
                              <span className="font-label text-xs uppercase tracking-widest font-bold text-on-surface">{addr.label || 'Address'}</span>
                              {addr.isDefault && <span className="text-[9px] uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5">Default</span>}
                            </div>
                            <div className="flex items-center gap-3">
                              <button onClick={() => openAddrForm(idx)} className="material-symbols-outlined text-sm text-outline hover:text-on-surface transition-colors">edit</button>
                              <button onClick={() => deleteAddr(idx)} className="material-symbols-outlined text-sm text-outline hover:text-error transition-colors">delete</button>
                            </div>
                          </div>
                          <p className="font-body text-sm text-on-surface-variant leading-relaxed">{addr.address}, {addr.city}, {addr.state} — {addr.pinCode}</p>
                          {addr.phoneNo && <p className="text-[10px] text-outline mt-2">Phone: {addr.phoneNo}</p>}
                          {!addr.isDefault && <button onClick={() => setDefaultAddr(idx)} className="mt-4 text-[10px] uppercase tracking-widest text-primary border-b border-primary/50 pb-0.5 hover:opacity-70 transition-opacity">Set as Default</button>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ═══ WISHLIST ═══ */}
              {activeTab === 'wishlist' && (
                <div className="animate-in fade-in duration-500">
                  {wishlistItems.length === 0 ? (
                    <div className="py-20 text-center">
                      <span className="material-symbols-outlined text-5xl text-outline-variant/40 mb-4 block">favorite</span>
                      <p className="text-sm text-outline mb-6">Your wishlist is empty.</p>
                      <Link to="/shop" className="bg-primary text-white px-10 py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim transition-all">Discover Collection</Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                      {wishlistItems.map(item => {
                        const product = item.product || item || {};
                        const imageUrl = product.variants?.[0]?.images?.[0]?.url || product.images?.[0]?.url || '';
                        const productPrice = product.variants?.[0]?.price ?? product.basePrice ?? product.price;
                        const productId = product._id || item._id;
                        return (
                          <div key={productId} className="group relative">
                            <div className="relative overflow-hidden aspect-[4/5] bg-surface-container-low">
                              {imageUrl ? <img src={imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" /> : (
                                <div className="w-full h-full flex items-center justify-center text-outline-variant/50"><span className="material-symbols-outlined text-3xl">image_not_supported</span></div>
                              )}
                              <button onClick={() => removeFromWishlist(productId)} className="absolute top-3 right-3 p-1.5 bg-on-surface/5 backdrop-blur-md hover:bg-white/40 transition-colors">
                                <span className="material-symbols-outlined text-on-surface text-sm">close</span>
                              </button>
                              <div className="absolute bottom-0 left-0 w-full p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                <button onClick={() => moveToCart(productId)} className="block text-center w-full py-3 bg-primary text-white text-[10px] tracking-widest uppercase font-bold hover:bg-primary-dim transition-all">Move to Cart</button>
                              </div>
                            </div>
                            <div className="mt-4 flex justify-between items-start">
                              <Link to={`/product/${productId}`} className="text-sm text-on-surface font-medium hover:underline">{product.name || 'Product'}</Link>
                              <p className="font-bold text-on-surface text-sm">{productPrice != null ? formatPrice(productPrice) : ''}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ═══ CASHBACK ═══ */}
              {activeTab === 'cashback' && (
                <div className="space-y-12 animate-in fade-in duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-surface-container-low p-10 border border-outline-variant/10">
                      <p className="text-[10px] tracking-widest uppercase text-outline mb-2">Total Earned</p>
                      <p className="text-4xl font-headline text-primary">₹{totalEarned}</p>
                    </div>
                    <div className="bg-surface-container-low p-10 border border-outline-variant/10">
                      <p className="text-[10px] tracking-widest uppercase text-outline mb-2">Pending Claim</p>
                      <p className="text-4xl font-headline text-outline-variant">₹{pendingCashback}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[10px] tracking-[0.2em] uppercase text-outline font-bold mb-8">Activity History</h3>
                    {isLoadingReviews ? (
                      <div className="flex items-center gap-4 py-8">
                        <span className="material-symbols-outlined animate-spin opacity-40">refresh</span>
                        <p className="text-[10px] uppercase tracking-widest text-outline">Fetching insights...</p>
                      </div>
                    ) : myReviews.length === 0 ? (
                      <div className="py-12 border-y border-outline-variant/10 text-center">
                        <p className="font-body text-sm text-outline italic">You haven't shared your perspective yet.</p>
                        <Link to="/shop" className="inline-block mt-4 text-[10px] uppercase tracking-widest text-primary border-b border-primary pb-1">Browse Catalog</Link>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {myReviews.map(rev => (
                          <div key={rev._id} className="flex items-center justify-between py-6 border-b border-outline-variant/10 group">
                            <div className="flex gap-6 items-center">
                              <div className="w-16 h-16 bg-surface-container overflow-hidden">
                                <img src={rev.product?.variants?.[0]?.images?.[0]?.url || rev.product?.images?.[0]?.url || ''} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                              </div>
                              <div>
                                <p className="text-sm font-bold uppercase tracking-tight">{rev.product?.name}</p>
                                <p className="text-[10px] text-outline uppercase tracking-widest mt-1">{new Date(rev.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`text-[10px] uppercase tracking-widest px-3 py-1 rounded-full ${rev.status === 'approved' ? 'bg-primary/10 text-primary' : rev.status === 'rejected' ? 'bg-error/10 text-error' : 'bg-outline/10 text-outline'}`}>{rev.status}</span>
                              <p className="text-sm font-headline mt-2">₹{rev.cashbackAmount}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </section>
          </div>
        </div>
      </main>
      <Footer />
      {reviewContext && (
        <ReviewUploadModal 
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          orderId={reviewContext.orderId}
          productId={reviewContext.productId}
          productName={reviewContext.productName}
          onSuccess={fetchMyReviews}
        />
      )}

      {cancelModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
          <div className="bg-surface-container-low p-8 max-w-md w-full border border-outline-variant/20 shadow-2xl animate-in fade-in zoom-in duration-300">
            <h3 className="text-xl font-headline mb-4 text-error">Cancel Order</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
              Are you sure you want to cancel this order?
              <br /><br />
              {orderDetail?.paymentStatus === 'paid' 
                ? "Since your order is prepaid, a refund will be processed to your original payment method within 5-7 business days." 
                : "Your order will be cancelled immediately."}
            </p>
            
            <div className="mb-8 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
              <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-4">Select a reason *(Required)</label>
              <div className="space-y-3">
                {CANCEL_REASONS.map(r => (
                  <label key={r} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="cancel_reason" 
                      value={r}
                      disabled={isCancelling}
                      checked={cancelReason === r}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="w-4 h-4 text-primary bg-background border-outline-variant/50 focus:ring-primary focus:ring-offset-background disabled:opacity-50"
                    />
                    <span className="text-sm text-on-surface group-hover:text-primary transition-colors disabled:opacity-50">{r}</span>
                  </label>
                ))}
              </div>
              
              {cancelReason === 'Other' && (
                <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <textarea 
                    value={cancelComment}
                    disabled={isCancelling}
                    onChange={(e) => setCancelComment(e.target.value)}
                    placeholder="Please specify (optional)"
                    className="w-full bg-background border border-outline-variant/40 p-4 font-body text-sm text-on-surface focus:outline-none focus:border-primary disabled:opacity-50 transition-colors resize-none placeholder:text-outline/50"
                    rows="2"
                  />
                </div>
              )}

              {orderDetail?.paymentStatus === 'paid' && (
                <div className="mt-8 pt-8 border-t border-outline-variant/10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-primary text-lg">payments</span>
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant">Refund UPI ID *(Required)</label>
                  </div>
                  <input 
                    type="text"
                    disabled={isCancelling}
                    value={refundUpiId}
                    onChange={(e) => setRefundUpiId(e.target.value)}
                    placeholder="e.g. user@okaxis"
                    className="w-full bg-background border border-outline-variant/40 p-4 font-body text-sm text-on-surface focus:outline-none focus:border-primary disabled:opacity-50 transition-colors placeholder:text-outline/40"
                  />
                  {!isCancelling && refundUpiId && !/^[\w.-]+@[\w.-]+$/.test(refundUpiId) && (
                    <p className="mt-2 text-[10px] text-red-500 font-medium">Invalid UPI ID format. Standard format is identifier@bank.</p>
                  )}
                  <p className="mt-2 text-[10px] text-outline italic leading-tight">
                    Enter your UPI ID to receive your manual refund via the admin panel.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleCancelOrder} 
                disabled={isCancelling || !cancelReason || (orderDetail?.paymentStatus === 'paid' && (!refundUpiId || !/^[\w.-]+@[\w.-]+$/.test(refundUpiId)))}
                className="flex-1 bg-error text-white py-3 font-label text-[10px] tracking-[0.2em] uppercase hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_10px_20px_rgba(220,38,38,0.15)]"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm'}
              </button>
              <button 
                onClick={() => { setCancelModalOpen(false); setCancelReason(""); setCancelComment(""); setRefundUpiId(""); }}
                disabled={isCancelling}
                className="flex-1 py-3 border border-outline-variant/30 text-on-surface font-label text-[10px] tracking-[0.2em] uppercase hover:bg-surface-container hover:text-on-surface transition-colors disabled:opacity-50"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
