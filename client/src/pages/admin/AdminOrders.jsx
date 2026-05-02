import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ResponsiveTable from '../../components/admin/ResponsiveTable';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minAmount: '',
    maxAmount: '',
    refundStatus: 'all'
  });

  // Confirmation Modal State
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'danger'
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(orders.map(o => o._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkStatusUpdate = (status) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Bulk Update Status',
      message: `Are you sure you want to update status to "${status}" for ${selectedIds.length} orders?`,
      type: 'info',
      onConfirm: async () => {
        setIsBulkUpdating(true);
        try {
          const res = await api.put('/admin/orders/bulk-status', { ids: selectedIds, status });
          if (res.data.success) {
            setOrders(prev => prev.map(o => selectedIds.includes(o._id) && !['delivered', 'cancelled'].includes(o.orderStatus) ? { ...o, orderStatus: status } : o));
            setSelectedIds([]);
            toast.success(`${res.data.message}${res.data.skippedCount ? ` (${res.data.skippedCount} skipped)` : ''}`);
          }
        } catch (err) {
          toast.error(err.response?.data?.message || err.message || 'Error updating orders');
        } finally {
          setIsBulkUpdating(false);
        }
      }
    });
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Update Order Status',
      message: `Change order #${orderId.slice(-6).toUpperCase()} status to "${newStatus.toUpperCase()}"?`,
      type: 'info',
      onConfirm: async () => {
        setUpdatingOrderId(orderId);
        try {
          const res = await api.put(`/admin/order/${orderId}`, { orderStatus: newStatus });
          if (res.data.success) {
            setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
            toast.success(`Order status updated to ${newStatus}`);
          } else {
            toast.error(res.data.message || 'Failed to update status');
          }
        } catch (err) {
          toast.error(err.response?.data?.message || err.message || 'Error updating status');
        } finally {
          setUpdatingOrderId(null);
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleExportOrders = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const queryParams = new URLSearchParams({
        search: debouncedSearch,
        ...(filters.orderStatus && { orderStatus: filters.orderStatus }),
        ...(filters.paymentStatus && { paymentStatus: filters.paymentStatus }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
        ...(filters.minAmount && { minAmount: filters.minAmount }),
        ...(filters.maxAmount && { maxAmount: filters.maxAmount }),
        ...(filters.refundStatus && filters.refundStatus !== 'all' && { refundStatus: filters.refundStatus })
      });
      
      const res = await api.get(`/admin/orders/export?${queryParams.toString()}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Orders exported successfully');
    } catch (err) {
      toast.error('Failed to export orders');
    } finally {
      setIsExporting(false);
    }
  };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams({
          search: debouncedSearch,
          ...(filters.orderStatus && { orderStatus: filters.orderStatus }),
          ...(filters.paymentStatus && { paymentStatus: filters.paymentStatus }),
          ...(filters.startDate && { startDate: filters.startDate }),
          ...(filters.endDate && { endDate: filters.endDate }),
          ...(filters.minAmount && { minAmount: filters.minAmount }),
          ...(filters.maxAmount && { maxAmount: filters.maxAmount }),
          ...(filters.refundStatus && filters.refundStatus !== 'all' && { refundStatus: filters.refundStatus })
        });
        
        const res = await api.get(`/admin/orders?${queryParams.toString()}`);
        if (res.data.success) {
          setOrders(res.data.orders);
        } else {
          setError(res.data.message || 'Failed to fetch orders');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Error fetching orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [debouncedSearch, filters]);

  const filteredOrders = orders;

  return (
    <>
      <div className="animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
         <div>
            <h2 className="font-headline text-2xl text-on-surface">Order Management</h2>
            <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Process and track customer orders</p>
         </div>
         <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button 
               onClick={handleExportOrders}
               disabled={isExporting}
               className="order-2 md:order-1 px-4 py-2.5 border border-outline-variant/20 hover:bg-surface-container transition-all text-[10px] font-label tracking-widest uppercase flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
               {isExporting ? (
                  <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
               ) : (
                  <span className="material-symbols-outlined text-sm">download</span>
               )}
               {isExporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <div className="order-1 md:order-2 relative flex-1 min-w-[200px] md:w-64">
               <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
               <input 
                  type="text" 
                  placeholder="Query ID or Customer..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-outline-variant/20 focus:border-primary focus:ring-1 focus:ring-primary/10 outline-none text-sm md:text-xs text-on-surface font-body transition-all placeholder:text-outline/50"
               />
            </div>
            <div className="order-3 flex gap-3 w-full md:w-auto">
               <select 
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="flex-1 md:flex-none bg-transparent border border-outline-variant/20 px-3 md:px-4 py-2.5 font-body text-xs text-on-surface focus:border-primary focus:ring-0 outline-none h-full uppercase tracking-wider font-label"
               >
                  <option value="all">All Orders</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="out for delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
               </select>
               <select 
                  value={filters.refundStatus}
                  onChange={(e) => setFilters(prev => ({ ...prev, refundStatus: e.target.value }))}
                  className="flex-1 md:flex-none bg-transparent border border-outline-variant/20 px-3 md:px-4 py-2.5 font-body text-xs text-on-surface focus:border-primary focus:ring-0 outline-none h-full uppercase tracking-wider font-label"
               >
                  <option value="all">Refund: All</option>
                  <option value="pending">Refund: Pending</option>
                  <option value="initiated">Refund: Initiated</option>
                  <option value="refunded">Refund: Refunded</option>
                  <option value="not required">Refund: Not Required</option>
               </select>
            </div>
         </div>
      </div>
      
      {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-on-surface">
             <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
             <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Loading Orders...</p>
          </div>
      ) : error ? (
          <div className="flex flex-col items-center justify-center py-32 text-red-500">
             <span className="material-symbols-outlined text-4xl mb-4 opacity-50">error</span>
             <p className="font-label text-xs tracking-[0.2em] uppercase text-red-500/80">{error}</p>
             <button onClick={() => window.location.reload()} className="mt-4 text-xs underline">Retry</button>
          </div>
      ) : (
          <ResponsiveTable
             isLoading={loading}
             data={filteredOrders}
             headers={[
                { label: <input type="checkbox" checked={orders.length > 0 && selectedIds.length === orders.length} onChange={handleSelectAll} className="w-4 h-4 rounded border-outline-variant/30 text-primary focus:ring-primary/20 accent-primary cursor-pointer" />, width: "w-12 text-center" },
                { label: "Order & Date" },
                { label: "Customer" },
                { label: "Items" },
                { label: "Total" },
                { label: "Status" },
                { label: "Refund" },
                { label: "Actions", width: "text-right" }
             ]}
             renderRow={(order) => (
                <tr key={order._id} className="hover:bg-surface-container-low/50 transition-colors align-middle border-b border-outline-variant/5 group">
                   <td className="px-6 py-6 text-center">
                      <div className="flex items-center justify-center min-h-[44px]">
                         <input 
                            type="checkbox" 
                            checked={selectedIds.includes(order._id)}
                            onChange={() => handleSelectOne(order._id)}
                            className="w-4 h-4 rounded border-outline-variant/30 text-primary focus:ring-primary/20 accent-primary cursor-pointer shadow-sm"
                         />
                      </div>
                   </td>
                   <td className="px-6 py-6">
                      <div className="flex flex-col justify-center min-h-[44px]">
                         <span className="block font-headline text-xs tracking-widest text-on-surface">#{order._id.slice(-6).toUpperCase()}</span>
                         <span className="block text-[10px] text-outline mt-1 font-label uppercase tracking-tighter">
                            {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </span>
                      </div>
                   </td>
                   <td className="px-6 py-6">
                      <div className="flex flex-col justify-center min-h-[44px]">
                         <span className="block font-body text-sm font-semibold text-on-surface">{order.user?.name || 'GUEST USER'}</span>
                         <span className="block text-[10px] text-outline mt-0.5 tracking-wide overflow-hidden text-ellipsis">{order.user?.email || 'N/A'}</span>
                      </div>
                   </td>
                   <td className="px-6 py-6 max-w-[320px]">
                      <div className="flex flex-col justify-center min-h-[44px]">
                        <ul className="space-y-4">
                            {order.orderItems?.slice(0, 2).map((item, idx) => (
                                <li key={idx} className="flex items-center gap-3 text-xs">
                                    <div className="w-10 h-10 bg-surface-container-low overflow-hidden flex-shrink-0 border border-outline-variant/10 rounded-sm shadow-sm">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="material-symbols-outlined text-[16px] text-outline/30 flex items-center justify-center h-full">image</span>
                                        )}
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <span className="font-body font-medium text-on-surface line-clamp-1">{item.name}</span>
                                        <span className="text-outline text-[9px] uppercase tracking-widest mt-0.5">
                                           {item.color} • {item.size} • x{item.quantity}
                                        </span>
                                    </div>
                                </li>
                            ))}
                            {order.orderItems?.length > 2 && (
                                <li className="text-[9px] text-outline italic uppercase tracking-widest pl-[52px]">
                                    + {order.orderItems.length - 2} more items
                                </li>
                            )}
                        </ul>
                      </div>
                   </td>
                   <td className="px-6 py-6">
                      <div className="flex flex-col justify-center min-h-[44px]">
                         <span className="block font-headline text-sm font-bold tracking-tight text-on-surface">₹{order.totalPrice?.toLocaleString('en-IN')}</span>
                         <span className={`inline-flex w-fit text-[8px] uppercase tracking-[0.2em] font-bold px-2 py-0.5 mt-2 rounded-sm border ${
                             order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                             order.paymentStatus === 'failed' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 
                             'bg-orange-500/10 text-orange-600 border-orange-500/20 shadow-sm'
                         }`}>
                             {order.paymentStatus || 'pending'}
                         </span>
                      </div>
                   </td>
                    <td className="px-6 py-6">
                       <div className="flex items-center min-h-[44px]">
                          {order.orderStatus === 'delivered' || order.orderStatus === 'cancelled' ? (
                             <span className={`inline-flex items-center gap-1.5 font-label text-[9px] tracking-[0.2em] px-3 py-1.5 uppercase font-bold rounded-sm border shadow-sm ${
                                 order.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                                 'bg-red-500/10 text-red-600 border-red-500/20'
                             }`}>
                                 {order.orderStatus}
                             </span>
                          ) : (
                             <div className="relative inline-block w-[150px]">
                                <select 
                                   value={order.orderStatus}
                                   disabled={updatingOrderId === order._id}
                                   onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                   className="appearance-none bg-surface-container border border-outline-variant/30 text-on-surface font-label text-[10px] tracking-[0.15em] px-3 py-2 pr-8 uppercase rounded-sm focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none w-full cursor-pointer transition-all shadow-sm hover:border-outline-variant"
                                >
                                   <option value="pending">Pending</option>
                                   <option value="processing">Processing</option>
                                   <option value="shipped">Shipped</option>
                                   <option value="out for delivery">Out for Delivery</option>
                                   <option value="delivered">Delivered</option>
                                   <option value="cancelled">Cancelled</option>
                                </select>
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface flex items-center">
                                   {updatingOrderId === order._id ? (
                                      <span className="material-symbols-outlined text-[16px] animate-spin text-primary">sync</span>
                                   ) : (
                                      <span className="material-symbols-outlined text-[16px] opacity-50">expand_more</span>
                                   )}
                                </div>
                             </div>
                          )}
                       </div>
                    </td>
                    <td className="px-6 py-6 text-center">
                        <div className="flex items-center justify-center min-h-[44px]">
                          <span className={`inline-flex items-center justify-center font-label text-[8px] tracking-[0.2em] px-2.5 py-1 uppercase rounded-sm border font-bold ${
                              order.refundStatus === 'refunded' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                              order.refundStatus === 'initiated' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20 shadow-sm' :
                              order.refundStatus === 'pending' ? 'bg-orange-500/10 text-orange-600 border-orange-500/20' :
                              'bg-outline-variant/10 text-outline border-outline-variant/20 opacity-40'
                          }`}>
                              {order.refundStatus || 'N/A'}
                          </span>
                        </div>
                     </td>
                    <td className="px-6 py-6 text-right whitespace-nowrap">
                       <div className="flex items-center justify-end min-h-[44px]">
                          <Link to={`/admin/orders/${order._id}`} className="text-outline hover:text-primary hover:bg-primary/5 p-2.5 rounded-full transition-all flex items-center justify-center" title="Manage Order">
                             <span className="material-symbols-outlined text-[20px]">settings_accessibility</span>
                          </Link>
                       </div>
                    </td>
                </tr>
             )}
             renderCard={(order) => (
                <div className="space-y-4">
                   <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                         <input 
                            type="checkbox" 
                            checked={selectedIds.includes(order._id)}
                            onChange={(e) => { e.stopPropagation(); handleSelectOne(order._id); }}
                            className="w-4 h-4 rounded border-outline-variant/30 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                         />
                         <div>
                            <p className="text-xs font-bold tracking-tight text-on-surface uppercase">#{order._id.slice(-6)}</p>
                            <p className="text-[10px] text-outline">{new Date(order.createdAt).toLocaleDateString()}</p>
                         </div>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 border font-label text-[9px] tracking-widest uppercase rounded-sm ${
                        order.orderStatus === 'delivered' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                        order.orderStatus === 'cancelled' ? 'bg-red-500/10 text-red-600 border-red-500/20' :
                        'bg-blue-500/10 text-blue-600 border-blue-500/20'
                      }`}>
                         {order.orderStatus}
                      </span>
                   </div>

                   <div className="grid grid-cols-2 gap-4 py-3 border-y border-outline-variant/5">
                      <div>
                         <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Customer</p>
                         <p className="text-xs font-semibold text-on-surface truncate">{order.user?.name || 'Unknown'}</p>
                         <p className="text-[10px] text-outline truncate">{order.user?.email || 'N/A'}</p>
                      </div>
                      <div className="text-right">
                         <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Total Amount</p>
                         <p className="text-sm font-bold text-primary">₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                         <span className={`inline-block text-[8px] uppercase tracking-[0.2em] px-1.5 py-0.5 mt-1 rounded-sm border ${
                            order.paymentStatus === 'paid' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-orange-500/10 text-orange-600 border-orange-500/20'
                         }`}>
                            {order.paymentStatus}
                         </span>
                      </div>
                   </div>

                   <div className="space-y-2">
                      <p className="text-[9px] text-outline uppercase tracking-widest">Ordered Items</p>
                      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                         {order.orderItems?.map((item, idx) => (
                            <div key={idx} className="flex-shrink-0 w-12 h-12 bg-surface-container border border-outline-variant/5 rounded-sm overflow-hidden relative group">
                               {item.image ? (
                                  <img src={item.image} alt="" className="w-full h-full object-cover" />
                               ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-surface-container-high">
                                     <span className="material-symbols-outlined text-xs text-outline opacity-40">image</span>
                                  </div>
                               )}
                               <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <span className="text-[8px] text-white font-bold">x{item.quantity}</span>
                               </div>
                            </div>
                         ))}
                      </div>
                   </div>

                   <div className="pt-2 flex items-center justify-between gap-3">
                      <div className="flex-1">
                         {order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled' && (
                            <select 
                               value={order.orderStatus}
                               disabled={updatingOrderId === order._id}
                               onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                               className="w-full bg-surface-container text-on-surface font-label text-[10px] px-3 py-2 uppercase tracking-widest border border-outline-variant/20 outline-none"
                            >
                               <option value="pending">Pending</option>
                               <option value="processing">Processing</option>
                               <option value="shipped">Shipped</option>
                               <option value="out for delivery">Out for Delivery</option>
                               <option value="delivered">Delivered</option>
                               <option value="cancelled">Cancelled</option>
                            </select>
                         )}
                      </div>
                      <Link to={`/admin/orders/${order._id}`} className="bg-on-surface text-surface px-4 py-2 font-label text-[10px] uppercase tracking-widest hover:bg-on-surface-variant transition-colors">
                         View Details
                      </Link>
                   </div>
                </div>
             )}
          />
      )}
      </div>
    
    <ConfirmationModal
       isOpen={confirmConfig.isOpen}
       onClose={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
       onConfirm={confirmConfig.onConfirm}
       title={confirmConfig.title}
       message={confirmConfig.message}
       type={confirmConfig.type}
       confirmLabel={confirmConfig.confirmLabel}
       isLoading={isBulkUpdating || updatingOrderId !== null}
    />
    </>
  );
}
