import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../components/ui/ConfirmationModal';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingRefund, setIsUpdatingRefund] = useState(false);

  // History State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);

  // Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    actionType: '' // 'status' or 'refund'
  });

  const fetchCustomerHistory = async () => {
    if (!order?.user?._id) return;
    
    setIsHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const res = await api.get(`/admin/user/${order.user._id}/orders`);
      if (res.data.success) {
        setCustomerOrders(res.data.orders);
      } else {
        setHistoryError(res.data.message || 'Failed to fetch customer history');
      }
    } catch (err) {
      setHistoryError(err.response?.data?.message || err.message || 'Error fetching history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleStatusUpdate = (newStatus) => {
    setModalConfig({
        isOpen: true,
        title: 'Update Order Status',
        message: `Are you sure you want to change the order status to ${newStatus.toUpperCase()}? This action may restore stock or lock further updates.`,
        actionType: 'status',
        onConfirm: async () => {
            setIsUpdatingStatus(true);
            try {
                const res = await api.put(`/admin/order/${id}`, { orderStatus: newStatus });
                if (res.data.success) {
                    setOrder(prev => ({ ...prev, orderStatus: newStatus }));
                    toast.success(`Order status updated to ${newStatus}`);
                } else {
                    toast.error(res.data.message || 'Failed to update status');
                }
            } catch (err) {
                toast.error(err.response?.data?.message || err.message || 'Error updating status');
            } finally {
                setIsUpdatingStatus(false);
                setModalConfig(prev => ({ ...prev, isOpen: false }));
            }
        }
    });
  };

  const handleRefundUpdate = (newRefundStatus) => {
    setModalConfig({
        isOpen: true,
        title: 'Update Refund Status',
        message: `Are you sure you want to mark the refund as ${newRefundStatus.toUpperCase()}? This is a critical financial action.`,
        actionType: 'refund',
        onConfirm: async () => {
            setIsUpdatingRefund(true);
            try {
                const res = await api.put(`/admin/order/${id}/refund`, { refundStatus: newRefundStatus });
                if (res.data.success) {
                    setOrder(prev => ({ ...prev, refundStatus: newRefundStatus, refundedAt: res.data.order.refundedAt, refundAmount: res.data.order.refundAmount }));
                    toast.success(`Refund status updated to ${newRefundStatus}`);
                } else {
                    toast.error(res.data.message || 'Failed to update refund status');
                }
            } catch (err) {
                toast.error(err.response?.data?.message || err.message || 'Error updating refund status');
            } finally {
                setIsUpdatingRefund(false);
                setModalConfig(prev => ({ ...prev, isOpen: false }));
            }
        }
    });
  };


  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/order/${id}`);
        if (res.data.success) {
          setOrder(res.data.order);
        } else {
          setError(res.data.message || 'Failed to fetch order details');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Error fetching order');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-on-surface">
        <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
        <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Loading Order Details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-red-500">
        <span className="material-symbols-outlined text-4xl mb-4 opacity-50">error</span>
        <p className="font-label text-xs tracking-[0.2em] uppercase text-red-500/80">{error || 'Order not found'}</p>
        <Link to="/admin/orders" className="mt-4 text-xs underline">Back to Orders</Link>
      </div>
    );
  }
   const handleCopyUpi = (upiId) => {
     navigator.clipboard.writeText(upiId);
     toast.success('UPI ID copied to clipboard');
   };

   // ─── Status badge helper (shared) ───
   const getStatusCls = (s) => {
     const statusMap = {
       pending: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
       processing: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
       shipped: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
       'out for delivery': 'bg-primary/10 text-primary border-primary/20',
       delivered: 'bg-green-500/10 text-green-600 border-green-500/20',
       cancelled: 'bg-red-500/10 text-red-600 border-red-500/20',
       paid: 'bg-green-500/10 text-green-600 border-green-500/20',
       failed: 'bg-red-500/10 text-red-600 border-red-500/20',
       refunded: 'bg-green-500/10 text-green-600 border-green-500/20',
       initiated: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
     };
     return statusMap[s] || 'bg-outline-variant/10 text-outline border-outline-variant/20';
   };

   return (
    <div className="animate-fade-in-up pb-20">
      {/* Breadcrumbs & Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-outline mb-2">
          <Link to="/admin/orders" className="hover:text-primary transition-colors">Orders</Link>
          <span className="material-symbols-outlined text-[10px]">chevron_right</span>
          <span className="text-on-surface-variant font-medium">Order Detail</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-2xl text-on-surface flex items-center gap-3">
              Order #{order._id.slice(-8).toUpperCase()}
              {order.orderStatus === 'delivered' || order.orderStatus === 'cancelled' ? (
                 <span className={`text-[10px] uppercase tracking-widest px-2 py-1 rounded-sm border ${
                   order.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                   'bg-red-500/10 text-red-600 border-red-500/20'
                 }`}>
                   {order.orderStatus}
                 </span>
              ) : (
                <div className="relative inline-block w-40">
                  <select 
                     value={order.orderStatus}
                     disabled={isUpdatingStatus}
                     onChange={(e) => handleStatusUpdate(e.target.value)}
                     className={`appearance-none bg-transparent border font-label text-[10px] tracking-widest px-2 py-1.5 pr-8 uppercase rounded-sm focus:ring-0 outline-none w-full cursor-pointer transition-colors ${
                         order.orderStatus === 'shipped' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/20' :
                         order.orderStatus === 'out for delivery' ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20 hover:bg-indigo-500/20' :
                         'bg-orange-500/10 text-orange-600 border-orange-500/20 hover:bg-orange-500/20'
                     }`}
                  >
                     <option value="pending">Pending</option>
                     <option value="processing">Processing</option>
                     <option value="shipped">Shipped</option>
                     <option value="out for delivery">Out for Delivery</option>
                     <option value="delivered">Delivered</option>
                     <option value="cancelled">Cancelled</option>
                  </select>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-outline/50 flex items-center">
                     {isUpdatingStatus ? (
                        <span className="material-symbols-outlined text-[12px] animate-spin">refresh</span>
                     ) : (
                        <span className="material-symbols-outlined text-[12px]">expand_more</span>
                     )}
                  </div>
                </div>
              )}
            </h2>
            <p className="text-xs text-outline mt-1 italic">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
            {order.orderStatus === 'cancelled' && order.cancellationReason && (
              <div className="mt-6 p-5 bg-red-500/5 border border-red-500/20 rounded-sm w-full max-w-xl">
                <p className="font-label text-[10px] text-red-600 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[14px]">report</span> Cancellation Reason
                </p>
                <p className="text-sm text-on-surface font-medium">{order.cancellationReason}</p>
                {order.cancellationComment && <p className="text-xs text-on-surface-variant mt-2 italic leading-relaxed">"{order.cancellationComment}"</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 desktop:grid-cols-3 gap-6 lg:gap-8">
        {/* Left Column: Items */}
        <div className="desktop:col-span-2 space-y-8">
          <section className="bg-background border border-outline-variant/20 overflow-hidden">
            <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/20">
              <h3 className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Order Items</h3>
            </div>
            <div className="divide-y divide-outline-variant/10">
              {order.orderItems.map((item, idx) => (
                <div key={idx} className="p-6 flex gap-6 items-start">
                  <div className="w-24 aspect-[3/4] bg-surface-container overflow-hidden border border-outline-variant/10 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-medium text-sm text-on-surface hover:text-primary transition-colors truncate">
                          <Link to={`/admin/products/${item.product}`}>{item.name}</Link>
                        </h4>
                        <div className="mt-2 space-y-1">
                          <p className="text-[10px] text-outline uppercase tracking-wider">
                            SKU: <span className="text-on-surface font-label">{order._id.slice(0, 4)}-{idx}</span>
                          </p>
                          <p className="text-[10px] text-outline uppercase tracking-wider">
                            Variant: <span className="text-on-surface font-label">{item.color} | {item.size}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">₹{item.price.toLocaleString('en-IN')}</p>
                        <p className="text-xs text-outline mt-1">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-dashed border-outline-variant/20 flex justify-between items-center">
                       <span className="text-[10px] text-outline uppercase tracking-[0.2em]">Total</span>
                       <span className="font-medium text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Pricing Summary */}
          <section className="bg-background border border-outline-variant/20 p-6 flex flex-col md:flex-row justify-between gap-8">
             <div className="flex-1">
                <h4 className="font-label text-[10px] uppercase tracking-widest text-outline mb-4">Payment Notes</h4>
                <p className="text-xs text-outline leading-loose italic">
                  Payment processed via Razorpay Secure Gateway. Transaction ID matches the Razorpay Order ID for audit tracking.
                </p>
             </div>
             <div className="w-64 space-y-3">
                <div className="flex justify-between items-center text-xs">
                   <span className="text-outline">Subtotal</span>
                   <span className="text-on-surface">₹{order.itemsPrice.toLocaleString('en-IN')}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between items-center text-xs text-primary">
                     <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">loyalty</span>
                        Discount ({order.couponCode})
                     </span>
                     <span>-₹{order.discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-xs">
                   <span className="text-outline">Shipping</span>
                   <span className="text-on-surface free tracking-widest uppercase text-[10px]">
                     {order.shippingPrice > 0 ? `₹${order.shippingPrice}` : 'Free'}
                   </span>
                </div>
                <div className="flex justify-between items-center text-xs pb-3 border-b border-outline-variant/20">
                   <span className="text-outline">Tax (GST)</span>
                   <span className="text-on-surface">Included</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                   <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Total Amount</span>
                   <span className="font-headline text-lg text-primary">₹{order.totalPrice.toLocaleString('en-IN')}</span>
                </div>
             </div>
          </section>
        </div>

        {/* Right Column: Customer & Info */}
        <div className="space-y-8">
          {/* Customer Info */}
          <section className="bg-background border border-outline-variant/20 overflow-hidden">
            <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center">
              <h3 className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Customer Profile</h3>
              <span className="material-symbols-outlined text-xs text-outline italic">person</span>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container rounded-full flex items-center justify-center border border-outline-variant/10">
                   <span className="material-symbols-outlined text-xl text-outline-variant">account_circle</span>
                </div>
                <div>
                   <p className="font-medium text-sm">{order.user?.name || 'Guest User'}</p>
                   <p className="text-xs text-outline">{order.user?.email || 'N/A'}</p>
                </div>
              </div>
              <button 
                onClick={fetchCustomerHistory}
                className="w-full py-2 bg-surface-container-high hover:bg-surface-container-highest transition-colors font-label text-[10px] uppercase tracking-widest text-on-surface border border-outline-variant/10"
              >
                 View Customer History
              </button>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="bg-background border border-outline-variant/20 overflow-hidden">
             <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center">
                <h3 className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Shipping Details</h3>
                <span className="material-symbols-outlined text-xs text-outline italic">local_shipping</span>
             </div>
             <div className="p-6 space-y-4 font-body">
                <div className="space-y-1">
                   <p className="text-xs text-on-surface leading-normal">{order.shippingInfo.address}</p>
                   <p className="text-xs text-on-surface leading-normal">
                     {order.shippingInfo.city}, {order.shippingInfo.state}
                   </p>
                   <p className="text-xs text-on-surface leading-normal">
                     {order.shippingInfo.country} - {order.shippingInfo.pinCode}
                   </p>
                </div>
                <div className="pt-4 mt-4 border-t border-outline-variant/10">
                   <p className="text-[10px] text-outline uppercase tracking-widest mb-1">Contact Number</p>
                   <p className="text-sm font-medium">+{order.shippingInfo.phoneNo}</p>
                </div>
             </div>
          </section>

          {/* Payment Info */}
          <section className="bg-background border border-outline-variant/20 overflow-hidden">
             <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center">
                <h3 className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Payment Transaction</h3>
                <span className="material-symbols-outlined text-xs text-outline italic">verified_user</span>
             </div>
             <div className="p-6 space-y-4">
                <div>
                   <span className={`inline-block text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded-sm border mb-2 ${
                      order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                      order.paymentStatus === 'failed' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 
                      'bg-orange-500/10 text-orange-600 border-orange-500/20'
                   }`}>
                      {order.paymentStatus}
                   </span>
                   {order.refundStatus && order.refundStatus !== 'none' && (
                       <span className={`inline-block text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded-sm border mb-2 ml-2 ${
                          order.refundStatus === 'completed' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                          order.refundStatus === 'failed' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 
                          'bg-blue-500/10 text-blue-600 border-blue-500/20'
                       }`}>
                          Refund {order.refundStatus}
                       </span>
                   )}
                   <p className="text-[10px] text-outline uppercase tracking-widest mt-2 mb-1">Provider: {order.paymentInfo.provider.toUpperCase()}</p>
                   <p className="text-[10px] text-outline uppercase tracking-widest mb-1 truncate">ID: {order.paymentInfo.razorpay_order_id || 'N/A'}</p>
                </div>
                {order.paidAt && (
                   <div className="pt-2 border-t border-outline-variant/10">
                      <p className="text-[10px] text-outline uppercase tracking-widest mb-1">Payment Timestamp</p>
                      <p className="text-xs">{new Date(order.paidAt).toLocaleString()}</p>
                   </div>
                )}
             </div>
          </section>

          {/* Refund Management Section (Premium Operational Block) */}
          <section className="bg-background border border-outline-variant/30 overflow-hidden shadow-sm">
             <div className="px-6 py-5 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">payments</span>
                   </div>
                   <div>
                      <h3 className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface font-bold">Manual Refund Hub</h3>
                      <p className="text-[9px] text-outline uppercase tracking-widest mt-0.5">Operational Control Center</p>
                   </div>
                </div>
                {order.refundRequired && order.refundStatus !== 'refunded' && (
                   <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full">
                      <span className="animate-pulse bg-red-500 w-1.5 h-1.5 rounded-full"></span>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-red-600">Action Required</span>
                   </div>
                )}
             </div>

             <div className="p-6">
                {/* Main Refund Information Block */}
                {order.refundUpiId ? (
                   <div className="space-y-6">
                      {/* 1. Destination & Amount Card */}
                      <div className="bg-surface-container-high/40 p-6 border border-outline-variant/20 relative group overflow-hidden">
                         <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <span className="material-symbols-outlined text-4xl">account_balance_wallet</span>
                         </div>
                         
                         <div className="flex flex-col desktop:flex-row desktop:items-center justify-between gap-6">
                            {/* Destination Section - Added min-w-0 and flex-1 for fluidity */}
                            <div className="flex-1 min-w-0">
                               <p className="text-[9px] text-outline uppercase tracking-[0.2em] font-bold mb-3">Refund Destination (UPI)</p>
                               <div className="flex flex-wrap items-center gap-4">
                                  <p className="font-headline text-2xl text-on-surface select-all tracking-tight break-all">{order.refundUpiId}</p>
                                  <button 
                                    onClick={() => handleCopyUpi(order.refundUpiId)}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 transition-all active:scale-95 group/copy whitespace-nowrap"
                                  >
                                     <span className="material-symbols-outlined text-[16px] group-hover/copy:rotate-12 transition-transform">content_copy</span>
                                     <span className="font-label text-[9px] uppercase tracking-widest font-bold">Copy</span>
                                  </button>
                               </div>
                            </div>
                            
                            {/* Amount Section - Added lg:border-l for better spacing on large screens */}
                            <div className="pt-6 desktop:pt-0 desktop:pl-8 desktop:border-l border-outline-variant/20 flex-shrink-0">
                               <p className="text-[9px] text-outline uppercase tracking-[0.2em] font-bold mb-2">Total to Refund</p>
                               <p className="font-headline text-3xl text-primary font-light whitespace-nowrap">₹{order.refundAmount?.toLocaleString('en-IN')}</p>
                            </div>
                         </div>

                         <div className="mt-6 pt-4 border-t border-dashed border-outline-variant/30">
                            <div className="flex items-start gap-2">
                               <span className="material-symbols-outlined text-[14px] text-primary mt-0.5">info</span>
                               <p className="text-[10px] text-outline-variant leading-relaxed">
                                  Transfer <span className="font-bold text-on-surface">₹{order.refundAmount}</span> to <span className="font-bold text-on-surface break-all">{order.refundUpiId}</span> using your banking portal.
                                  Once transferred, update the status below to keep the customer informed.
                               </p>
                            </div>
                         </div>
                      </div>

                      {/* 2. Operational Metadata Grid - Improved Responsive Breakpoints */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-6 border-y border-outline-variant/10">
                         <div className="space-y-1 min-w-0">
                            <p className="text-[9px] text-outline uppercase tracking-widest font-bold">Current State</p>
                            <div className="flex items-center gap-2">
                               <span className={`w-1.5 h-1.5 rounded-full ${order.refundStatus === 'refunded' ? 'bg-green-500' : 'bg-blue-500'}`}></span>
                               <span className="text-[11px] font-label uppercase tracking-widest text-on-surface font-bold truncate">{order.refundStatus}</span>
                            </div>
                         </div>
                         
                         <div className="space-y-1 min-w-0">
                            <p className="text-[9px] text-outline uppercase tracking-widest font-bold">Cancellation Reason</p>
                            <p className="text-[11px] text-on-surface font-medium truncate" title={order.cancellationReason}>
                               {order.cancellationReason || 'Standard Cancellation'}
                            </p>
                            {order.cancellationComment && (
                               <p className="text-[10px] text-outline italic truncate" title={order.cancellationComment}>"{order.cancellationComment}"</p>
                            )}
                         </div>

                         <div className="space-y-1 sm:col-span-2 lg:col-span-1 text-left">
                            <p className="text-[9px] text-outline uppercase tracking-widest font-bold">Timestamp</p>
                            <p className="text-[11px] text-on-surface-variant whitespace-nowrap">
                               {order.cancelledAt ? new Date(order.cancelledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}
                            </p>
                         </div>
                      </div>

                      {/* 3. Action Workflow */}
                      <div className="space-y-4">
                         <div className="flex items-center justify-between gap-4">
                             <p className="text-[10px] text-outline uppercase tracking-[0.15em] font-bold whitespace-nowrap">Workflow Actions</p>
                            {order.refundedAt && (
                               <p className="text-[9px] text-green-600 font-bold uppercase tracking-widest flex items-center gap-1 text-right">
                                   <span className="material-symbols-outlined text-[14px]">verified</span>
                                   <span className="whitespace-nowrap">Completed {new Date(order.refundedAt).toLocaleDateString()}</span>
                               </p>
                            )}
                         </div>

                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button 
                               onClick={() => handleRefundUpdate('initiated')}
                               disabled={isUpdatingRefund || order.refundStatus === 'initiated' || order.refundStatus === 'refunded'}
                               className="group relative py-4 px-6 bg-surface-container-high hover:bg-surface-container-highest disabled:opacity-40 transition-all border border-outline-variant/20 shadow-sm overflow-hidden"
                            >
                               <div className="relative z-10 flex flex-col items-center gap-1">
                                  <span className="font-label text-[10px] uppercase tracking-[0.2em] text-on-surface font-bold whitespace-nowrap">Mark Initiated</span>
                                   <span className="text-[8px] text-outline uppercase tracking-widest whitespace-nowrap">Processing Started</span>
                               </div>
                               {order.refundStatus === 'initiated' && (
                                 <div className="absolute inset-0 bg-blue-500/5 border-b-2 border-blue-500"></div>
                               )}
                            </button>

                            <button 
                               onClick={() => handleRefundUpdate('refunded')}
                               disabled={isUpdatingRefund || order.refundStatus === 'refunded'}
                               className="group relative py-4 px-6 bg-green-500 hover:bg-green-600 disabled:opacity-40 transition-all border border-green-600 shadow-[0_10px_25px_-5px_rgba(34,197,94,0.2)]"
                            >
                               <div className="relative z-10 flex flex-col items-center gap-1">
                                  <span className="font-label text-[10px] uppercase tracking-[0.2em] text-white font-bold whitespace-nowrap">Mark Refunded</span>
                                   <span className="text-[8px] text-white/70 uppercase tracking-widest font-medium whitespace-nowrap">Finalize Transaction</span>
                               </div>
                            </button>
                         </div>
                      </div>
                   </div>
                ) : (
                   <div className="py-12 px-6 flex flex-col items-center text-center">
                      <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 border border-outline-variant/10">
                         <span className="material-symbols-outlined text-outline text-3xl">money_off</span>
                      </div>
                      <h4 className="font-label text-[11px] uppercase tracking-[0.2em] text-on-surface-variant font-bold mb-2">No Refund Required</h4>
                      <p className="text-[10px] text-outline max-w-[240px] leading-relaxed">
                         This order either wasn't prepaid or hasn't reached a state where a manual refund is triggered.
                      </p>
                   </div>
                )}
             </div>
          </section>
        </div>
      </div>

      {/* Customer History Drawer Overlay */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsHistoryOpen(false)}
          />
          
          {/* Drawer Content */}
          <div className="relative w-full max-w-md bg-background border-l border-outline-variant/20 shadow-2xl h-full flex flex-col animate-slide-in-right">
             <div className="px-6 py-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
                <div>
                  <h3 className="font-headline text-lg text-on-surface">Customer History</h3>
                  <p className="text-[10px] text-outline uppercase tracking-widest mt-1">Transaction History for {order.user?.name}</p>
                </div>
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
             </div>

             <div className="flex-1 overflow-y-auto p-6">
                {historyLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 opacity-50">
                    <span className="material-symbols-outlined animate-spin text-2xl mb-4">refresh</span>
                    <p className="font-label text-[10px] uppercase tracking-widest">Loading History...</p>
                  </div>
                ) : historyError ? (
                  <div className="py-10 text-center text-red-500">
                    <p className="text-xs">{historyError}</p>
                  </div>
                ) : customerOrders.length === 0 ? (
                   <div className="py-20 text-center opacity-30">
                      <span className="material-symbols-outlined text-4xl mb-4">history</span>
                      <p className="font-label text-xs uppercase tracking-widest">No previous orders found</p>
                   </div>
                ) : (
                  <div className="space-y-4">
                     <div className="flex justify-between items-center mb-6">
                        <span className="text-[10px] text-outline uppercase tracking-widest">Total Orders</span>
                        <span className="font-label text-xs text-on-surface">{customerOrders.length}</span>
                     </div>
                     <div className="space-y-3">
                        {customerOrders.map(prevOrder => (
                           <div key={prevOrder._id} className={`p-4 border rounded-sm transition-all ${
                              prevOrder._id === order._id 
                              ? 'bg-primary/5 border-primary/20 ring-1 ring-primary/10' 
                              : 'bg-surface-container-low border-outline-variant/10 hover:border-outline-variant/30'
                           }`}>
                              <div className="flex justify-between items-start mb-3">
                                 <div>
                                    <p className="font-label text-[10px] uppercase tracking-widest text-on-surface flex items-center gap-2">
                                       #{prevOrder._id.slice(-6).toUpperCase()}
                                       {prevOrder._id === order._id && (
                                          <span className="bg-primary text-[8px] text-white px-1 rounded-sm">CURRENT</span>
                                       )}
                                    </p>
                                    <p className="text-[10px] text-outline mt-1">{new Date(prevOrder.createdAt).toLocaleDateString()}</p>
                                 </div>
                                 <span className="font-medium text-xs">₹{prevOrder.totalPrice.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                 <span className={`text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-sm border ${
                                    prevOrder.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                                    prevOrder.orderStatus === 'cancelled' ? 'bg-red-500/10 text-red-600 border-red-500/20' :
                                    'bg-orange-500/10 text-orange-600 border-orange-500/20'
                                 }`}>
                                    {prevOrder.orderStatus}
                                 </span>
                                 <Link 
                                    to={`/admin/orders/${prevOrder._id}`} 
                                    onClick={() => setIsHistoryOpen(false)}
                                    className="text-[10px] uppercase tracking-widest text-primary font-medium hover:underline"
                                 >
                                    View Details
                                 </Link>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
                )}
             </div>

             <div className="p-6 border-t border-outline-variant/20 bg-surface-container-low">
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className="w-full py-3 bg-on-surface text-surface font-label text-[10px] uppercase tracking-widest hover:bg-on-surface-variant transition-all rounded-sm"
                >
                  Close History
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal 
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onClose={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        isLoading={isUpdatingStatus || isUpdatingRefund}
      />
    </div>
  );
}
