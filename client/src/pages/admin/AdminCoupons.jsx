import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ResponsiveTable from '../../components/admin/ResponsiveTable';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, active, expired, exhausted

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderValue: '',
    maxDiscount: '',
    usageLimit: '',
    expiryDate: ''
  });
  
  // Confirmation Modal State
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'danger'
  });

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await api.get('/coupons/admin/coupons');
      if (res.data.success) {
        setCoupons(res.data.data);
      } else {
        setError(res.data.message || 'Failed to fetch coupons');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error fetching coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleToggleStatus = async (id) => {
    setTogglingId(id);
    try {
      const res = await api.patch(`/coupons/admin/coupons/${id}/toggle`);
      if (res.data.success) {
        setCoupons(prev => prev.map(c => c._id === id ? { ...c, isActive: res.data.data.isActive } : c));
        toast.success(`Coupon ${res.data.data.isActive ? 'activated' : 'deactivated'} successfully`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = (id) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Delete Coupon',
      message: 'Are you sure you want to delete this coupon? This action cannot be undone.',
      type: 'danger',
      onConfirm: async () => {
        setIsDeleting(true);
        try {
          const res = await api.delete(`/coupons/admin/coupons/${id}`);
          if (res.data.success) {
            setCoupons(prev => prev.filter(c => c._id !== id));
            toast.success('Coupon deleted successfully');
          }
        } catch (err) {
          if (err.response?.status !== 500) {
            toast.error(err.response?.data?.message || 'Error deleting coupon');
          }
        } finally {
          setIsDeleting(false);
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleOpenModal = (coupon = null) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setFormData({
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minOrderValue: coupon.minOrderValue || '',
        maxDiscount: coupon.maxDiscountAmount || '',
        usageLimit: coupon.usageLimit || '',
        expiryDate: new Date(coupon.expiryDate).toISOString().split('T')[0]
      });
    } else {
      setEditingCoupon(null);
      setFormData({
        code: '',
        discountType: 'percentage',
        discountValue: '',
        minOrderValue: '',
        maxDiscount: '',
        usageLimit: '',
        expiryDate: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        discountValue: Number(formData.discountValue),
        minOrderValue: Number(formData.minOrderValue) || 0,
        maxDiscount: Number(formData.maxDiscount) || 0,
        usageLimit: Number(formData.usageLimit) || 0,
      };

      if (editingCoupon) {
        const res = await api.patch(`/coupons/admin/coupons/${editingCoupon._id}`, payload);
        if (res.data.success) {
          setCoupons(prev => prev.map(c => c._id === editingCoupon._id ? res.data.data : c));
          toast.success('Coupon updated successfully');
        }
      } else {
        const res = await api.post('/coupons/admin/coupons', payload);
        if (res.data.success) {
          setCoupons(prev => [res.data.data, ...prev]);
          toast.success('Coupon created successfully');
        }
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving coupon');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatus = (coupon) => {
    const now = new Date();
    const expiry = new Date(coupon.expiryDate);
    if (expiry < now) return { label: 'EXPIRED', color: 'bg-red-500/10 text-red-500' };
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return { label: 'EXHAUSTED', color: 'bg-amber-500/10 text-amber-500' };
    if (!coupon.isActive) return { label: 'DISABLED', color: 'bg-outline-variant/10 text-outline' };
    return { label: 'ACTIVE', color: 'bg-green-500/10 text-green-600' };
  };

  const filteredCoupons = coupons.filter(c => {
    const matchesSearch = c.code.toLowerCase().includes(search.toLowerCase());
    const status = getStatus(c).label.toLowerCase();
    const matchesFilter = filterType === 'all' || status === filterType;
    return matchesSearch && matchesFilter;
  });

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 text-on-surface">
       <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
       <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Syncing Coupons...</p>
    </div>
  );

  return (
    <>
      <div className="animate-fade-in-up">
        {/* ... (rest of the file remains same) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-6 border-b border-outline-variant/10 gap-6">
         <div>
            <h2 className="font-headline text-2xl text-on-surface">Coupon Management</h2>
            <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Control platform-wide discount strategies</p>
         </div>
         <button 
           onClick={() => handleOpenModal()} 
           className="px-6 py-3 bg-primary text-white font-label text-[10px] tracking-[0.2em] uppercase hover:bg-primary-dim transition-all shadow-lg flex items-center gap-2"
         >
           <span className="material-symbols-outlined text-sm">add</span>
           Create Coupon
         </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
         <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
            <input 
               type="text" 
               placeholder="Search by code..." 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="w-full pl-10 pr-4 py-2.5 bg-background border border-outline-variant/20 focus:border-primary outline-none text-xs font-body transition-all"
            />
         </div>
         <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2.5 bg-background border border-outline-variant/20 focus:border-primary outline-none text-xs font-label uppercase tracking-widest"
         >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="expired">Expired Only</option>
            <option value="exhausted">Exhausted Only</option>
         </select>
      </div>

        <ResponsiveTable
           isLoading={loading}
           data={filteredCoupons}
           headers={[
              { label: "Code", width: "w-[15%]" },
              { label: "Strategy", width: "w-[15%]" },
              { label: "Thresholds", width: "w-[20%]" },
              { label: "Consumption", width: "w-[20%]" },
              { label: "Validity", width: "w-[15%]" },
              { label: "Status", width: "w-[10%]" },
              { label: "Actions", width: "w-[5%] text-right" }
           ]}
           renderRow={(coupon) => {
              const status = getStatus(coupon);
              const usagePercent = coupon.usageLimit ? (coupon.usedCount / coupon.usageLimit) * 100 : 0;
              
              return (
                <tr key={coupon._id} className="hover:bg-surface-container-low/50 transition-colors group align-middle">
                   <td className="px-6 py-6 border-b border-outline-variant/5">
                      <div className="flex items-center min-h-[40px]">
                        <span className="font-headline text-sm text-on-surface tracking-[0.1em] bg-surface-container-high px-3 py-1.5 border border-outline-variant/20 shadow-sm">{coupon.code}</span>
                      </div>
                   </td>
                   <td className="px-6 py-6 border-b border-outline-variant/5">
                      <div className="flex flex-col justify-center min-h-[40px]">
                         <span className="font-label text-[9px] tracking-[0.2em] uppercase text-outline mb-1">{coupon.discountType} STRATEGY</span>
                         <span className="font-body text-sm font-semibold text-on-surface leading-none">
                            {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                         </span>
                      </div>
                   </td>
                   <td className="px-6 py-6 border-b border-outline-variant/5">
                      <div className="flex flex-col justify-center min-h-[40px] space-y-1.5 text-[10px] uppercase font-label tracking-wider text-on-surface-variant">
                         <div className="flex items-center justify-between gap-4">
                            <span className="text-outline">MIN ORDER:</span> 
                            <span className="font-body font-semibold text-xs text-on-surface">₹{coupon.minOrderValue}</span>
                         </div>
                         {coupon.discountType === 'percentage' && (
                           <div className="flex items-center justify-between gap-4">
                              <span className="text-outline">MAX CAP:</span> 
                              <span className="font-body text-on-surface">₹{coupon.maxDiscountAmount || '∞'}</span>
                           </div>
                         )}
                      </div>
                   </td>
                   <td className="px-6 py-6 border-b border-outline-variant/5">
                      <div className="flex flex-col justify-center min-h-[40px] w-full max-w-[140px]">
                         <div className="flex justify-between items-end mb-1.5 text-[9px] font-label uppercase tracking-widest">
                            <span className="text-on-surface font-semibold">{coupon.usedCount} <span className="text-outline font-normal">/ {coupon.usageLimit || '∞'}</span></span>
                            <span className={usagePercent > 80 ? 'text-red-500 font-bold' : 'text-outline'}>{Math.round(usagePercent)}%</span>
                         </div>
                         <div className="w-full h-1 bg-surface-container overflow-hidden rounded-full">
                            <div 
                              className={`h-full transition-all duration-1000 ${usagePercent > 90 ? 'bg-red-500' : 'bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb),0.4)]'}`}
                              style={{ width: `${Math.min(usagePercent, 100)}%` }}
                            />
                         </div>
                      </div>
                   </td>
                   <td className="px-6 py-6 border-b border-outline-variant/5">
                      <div className="flex flex-col justify-center min-h-[40px]">
                        <p className="font-body text-sm text-on-surface font-medium capitalize">
                            {new Date(coupon.expiryDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <p className={`text-[9px] uppercase tracking-widest mt-1 ${status.label === 'EXPIRED' ? 'text-red-500 font-bold' : 'text-outline italic'}`}>
                            Ends at 11:59 PM
                        </p>
                      </div>
                   </td>
                   <td className="px-6 py-6 border-b border-outline-variant/5">
                      <div className="flex items-center min-h-[40px]">
                        <span className={`inline-flex items-center justify-center font-label text-[9px] tracking-[0.2em] px-3 py-1.5 uppercase font-bold shadow-sm border ${status.color}`}>
                           {status.label}
                        </span>
                      </div>
                   </td>
                   <td className="px-6 py-6 border-b border-outline-variant/5 text-right">
                      <div className="flex items-center justify-end gap-1 min-h-[40px]">
                         <button onClick={() => handleOpenModal(coupon)} className="p-2 text-outline hover:text-primary hover:bg-primary/5 rounded-full transition-all" title="Edit Coupon">
                            <span className="material-symbols-outlined text-[20px]">edit_note</span>
                         </button>
                         <button onClick={() => handleToggleStatus(coupon._id)} disabled={togglingId === coupon._id} className="p-2 text-outline hover:text-amber-600 hover:bg-amber-600/5 rounded-full transition-all" title="Toggle Status">
                            <span className="material-symbols-outlined text-[20px]">{coupon.isActive ? 'pause_circle' : 'play_circle'}</span>
                         </button>
                         <button 
                            onClick={() => handleDelete(coupon._id)} 
                            disabled={isDeleting}
                            className="p-2 text-outline hover:text-red-500 hover:bg-red-500/5 rounded-full transition-all disabled:opacity-30" 
                            title="Delete Coupon"
                         >
                            <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                         </button>
                      </div>
                   </td>
                </tr>
              );
           }}
           renderCard={(coupon) => {
              const status = getStatus(coupon);
              const usagePercent = coupon.usageLimit ? (coupon.usedCount / coupon.usageLimit) * 100 : 0;

              return (
                 <div className="space-y-4">
                    <div className="flex justify-between items-start">
                       <div>
                          <span className="font-headline text-sm text-on-surface tracking-[0.1em] bg-surface-container-high px-3 py-1 border border-outline-variant/20 block w-fit">{coupon.code}</span>
                          <p className="text-[10px] text-outline mt-2 uppercase tracking-widest font-label">{coupon.discountType} | {coupon.discountType === 'percentage' ? `${coupon.discountValue}% Off` : `₹${coupon.discountValue} Off`}</p>
                       </div>
                       <span className={`font-label text-[9px] tracking-widest px-2 py-1 uppercase font-bold border ${status.color}`}>
                          {status.label}
                       </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 py-3 border-y border-outline-variant/5">
                       <div>
                          <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Consumption</p>
                          <div className="flex justify-between items-end mb-1 text-[9px] font-label">
                             <span className="text-on-surface">{coupon.usedCount} / {coupon.usageLimit || '∞'}</span>
                             <span className="text-outline">{Math.round(usagePercent)}%</span>
                          </div>
                          <div className="w-full h-1 bg-surface-container rounded-full overflow-hidden">
                             <div 
                                className={`h-full ${usagePercent > 90 ? 'bg-red-500' : 'bg-primary'}`}
                                style={{ width: `${Math.min(usagePercent, 100)}%` }}
                             />
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Expiry Date</p>
                          <p className="text-xs font-medium text-on-surface">{new Date(coupon.expiryDate).toLocaleDateString()}</p>
                          <p className="text-[8px] text-outline italic">Valid until 11:59PM</p>
                       </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                       <div className="flex items-center gap-4 text-[10px] text-outline font-label uppercase">
                          <span>Min: ₹{coupon.minOrderValue}</span>
                          {coupon.maxDiscountAmount && <span>Max: ₹{coupon.maxDiscountAmount}</span>}
                       </div>
                       <div className="flex gap-1">
                          <button onClick={() => handleOpenModal(coupon)} className="p-2 text-outline">
                             <span className="material-symbols-outlined text-lg">edit</span>
                          </button>
                          <button onClick={() => handleToggleStatus(coupon._id)} className="p-2 text-outline">
                             <span className="material-symbols-outlined text-lg">{coupon.isActive ? 'pause_circle' : 'play_circle'}</span>
                          </button>
                          <button onClick={() => handleDelete(coupon._id)} className="p-2 text-outline">
                             <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                       </div>
                    </div>
                 </div>
              );
           }}
        />

      {/* Modal Engine */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-4 sm:p-6 animate-fade-in overflow-y-auto">
           <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
           <div className="bg-background w-full max-w-lg relative shadow-2xl animate-scale-in border border-outline-variant/20 flex flex-col my-auto max-h-[calc(100dvh-2rem)] sm:max-h-none">
              <div className="px-6 sm:px-8 py-4 sm:py-6 border-b border-outline-variant/10 flex justify-between items-center bg-surface-container-low shrink-0">
                 <h3 className="font-headline text-lg sm:text-xl">{editingCoupon ? 'Edit Coupon' : 'Create Coupon'}</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-outline-variant hover:text-on-surface transition-colors p-1">
                    <span className="material-symbols-outlined">close</span>
                 </button>
              </div>
              
              <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
                 <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                       <div className="md:col-span-2">
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Coupon Code</label>
                          <input 
                            required 
                            type="text" 
                            value={formData.code} 
                            onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-body text-sm" 
                            placeholder="SAVE50"
                          />
                       </div>
                       
                       <div>
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Type</label>
                          <select 
                            value={formData.discountType} 
                            onChange={(e) => setFormData({...formData, discountType: e.target.value})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-label text-[10px] uppercase tracking-widest"
                          >
                             <option value="percentage">Percentage</option>
                             <option value="flat">Flat Amount</option>
                          </select>
                       </div>

                       <div>
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Value</label>
                          <input 
                            required 
                            type="number" 
                            value={formData.discountValue} 
                            onChange={(e) => setFormData({...formData, discountValue: e.target.value})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-body text-sm" 
                            placeholder="0"
                          />
                       </div>

                       <div>
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Min Order</label>
                          <input 
                            type="number" 
                            value={formData.minOrderValue} 
                            onChange={(e) => setFormData({...formData, minOrderValue: e.target.value})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-body text-sm" 
                            placeholder="0"
                          />
                       </div>

                       <div>
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Max Cap (Percent only)</label>
                          <input 
                            type="number" 
                            value={formData.maxDiscount} 
                            disabled={formData.discountType === 'flat'}
                            onChange={(e) => setFormData({...formData, maxDiscount: e.target.value})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-body text-sm disabled:opacity-50" 
                            placeholder="∞"
                          />
                       </div>

                       <div>
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Usage Limit</label>
                          <input 
                            type="number" 
                            value={formData.usageLimit} 
                            onChange={(e) => setFormData({...formData, usageLimit: e.target.value})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-body text-sm" 
                            placeholder="∞"
                          />
                       </div>

                       <div>
                          <label className="block font-label text-[10px] tracking-widest uppercase text-outline mb-1">Expiry Date</label>
                          <input 
                            required 
                            type="date" 
                            value={formData.expiryDate} 
                            onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                            className="w-full bg-background border border-outline-variant/30 px-4 py-3 outline-none focus:border-primary transition-all font-body text-sm" 
                          />
                       </div>
                    </div>
                 </div>

                 <div className="p-6 sm:p-8 border-t border-outline-variant/10 flex gap-4 bg-surface-container-low shrink-0 mt-auto">
                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 py-3 sm:py-4 border border-outline-variant/30 font-label text-[10px] tracking-widest uppercase hover:bg-surface-container transition-all"
                    >
                       Cancel
                    </button>
                    <button 
                      disabled={isSubmitting}
                      className="flex-1 py-3 sm:py-4 bg-primary text-white font-label text-[10px] tracking-widest uppercase hover:bg-primary-dim transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                       {isSubmitting && <span className="material-symbols-outlined animate-spin text-sm">refresh</span>}
                       {editingCoupon ? 'Update' : 'Create'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
    
    <ConfirmationModal
      isOpen={confirmConfig.isOpen}
      onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
      onConfirm={confirmConfig.onConfirm}
      title={confirmConfig.title}
      message={confirmConfig.message}
      type={confirmConfig.type}
      isLoading={isDeleting}
    />
    </>
  );
}
