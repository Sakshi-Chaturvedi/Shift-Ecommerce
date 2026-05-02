import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ResponsiveTable from '../../components/admin/ResponsiveTable';
import ReviewVideoModal from '../../components/admin/ReviewVideoModal';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [moderationNote, setModerationNote] = useState('');
  const [activeReviewId, setActiveReviewId] = useState(null);
  const [previewReview, setPreviewReview] = useState(null);
  
  // Confirmation Modal State
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'info'
  });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 10,
        resourceType: 'video',
        ...(statusFilter && { status: statusFilter }),
        ...(paymentFilter && { paymentStatus: paymentFilter })
      });
      const res = await api.get(`/admin/reviews?${params.toString()}`);
      if (res.data.success) {
        setReviews(res.data.reviews);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to fetch reviews';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page, statusFilter, paymentFilter]);

  const handleUpdateStatus = (id, status) => {
    if (status === 'rejected' && (!moderationNote || moderationNote.trim() === '')) {
        toast.warning("Please provide a moderation note for rejection.");
        return;
    }

    setConfirmConfig({
      isOpen: true,
      title: status === 'approved' ? 'Approve Content' : 'Reject Content',
      message: status === 'approved' 
        ? 'Approving this content will make the user eligible for cashback. Proceed?' 
        : `Are you sure you want to reject this review? Note: "${moderationNote}"`,
      type: status === 'rejected' ? 'danger' : 'success',
      onConfirm: async () => {
        setSubmitting(true);
        try {
          const res = await api.put(`/admin/review/${id}/status`, { status, moderationNotes: moderationNote });
          if (res.data.success) {
            toast.success(`Review ${status} successfully`);
            setModerationNote('');
            fetchReviews();
            setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          }
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to update review status');
        } finally {
          setSubmitting(false);
        }
      }
    });
  };

  const handleMarkAsPaid = (id) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Mark as Paid',
      message: 'Confirm that you have manually sent the cashback via UPI. This action will notify the user.',
      type: 'info',
      onConfirm: async () => {
        setSubmitting(true);
        try {
          const res = await api.put(`/admin/review/${id}/pay`);
          if (res.data.success) {
            toast.success('Review marked as paid');
            fetchReviews();
            setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          }
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to mark as paid');
        } finally {
          setSubmitting(false);
        }
      }
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
      approved: 'bg-green-500/10 text-green-600 border-green-500/20',
      rejected: 'bg-red-500/10 text-red-600 border-red-500/20'
    };
    return (
      <span className={`px-2 py-0.5 rounded-sm border text-[9px] uppercase tracking-widest font-label ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  const getPaymentBadge = (status) => {
    const styles = {
      pending: 'bg-outline-variant/10 text-outline border-outline-variant/20',
      paid: 'bg-primary/10 text-primary border-primary/20'
    };
    return (
      <span className={`px-2 py-0.5 rounded-sm border text-[9px] uppercase tracking-widest font-label ${styles[status] || styles.pending}`}>
        {status === 'paid' ? 'Marked Paid' : 'Payment Pending'}
      </span>
    );
  };

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="font-headline text-2xl text-on-surface">Cashback Reviews</h2>
          <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Moderate video reviews and manage payouts</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group min-w-[140px]">
             <select 
               value={statusFilter}
               onChange={(e) => setStatusFilter(e.target.value)}
               className="w-full bg-background border border-outline-variant/30 px-4 py-2.5 pr-10 text-[11px] font-label uppercase tracking-widest focus:border-primary outline-none appearance-none transition-all cursor-pointer hover:bg-surface-container-low"
             >
               <option value="">All Status</option>
               <option value="pending">Pending</option>
               <option value="approved">Approved</option>
               <option value="rejected">Rejected</option>
             </select>
             <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline text-lg transition-transform group-hover:translate-y-[-40%]">expand_more</span>
          </div>
          
          <div className="relative group min-w-[140px]">
             <select 
               value={paymentFilter}
               onChange={(e) => setPaymentFilter(e.target.value)}
               className="w-full bg-background border border-outline-variant/30 px-4 py-2.5 pr-10 text-[11px] font-label uppercase tracking-widest focus:border-primary outline-none appearance-none transition-all cursor-pointer hover:bg-surface-container-low"
             >
               <option value="">All Payment</option>
               <option value="pending">Unpaid</option>
               <option value="paid">Paid</option>
             </select>
             <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-outline text-lg transition-transform group-hover:translate-y-[-40%]">expand_more</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32">
          <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50 text-primary">refresh</span>
          <p className="font-label text-xs tracking-widest uppercase text-outline">Loading Reviews...</p>
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-background border border-outline-variant/10 p-20 text-center flex flex-col items-center">
            <span className="material-symbols-outlined text-5xl text-outline/20 mb-4">video_library</span>
            <p className="font-label text-xs tracking-widest uppercase text-outline">No video reviews found</p>
        </div>
      ) : (
        <ResponsiveTable
          isLoading={loading}
          data={reviews}
          headers={[
            { label: "Content Preview", width: "w-[25%]" },
            { label: "User Details", width: "w-[20%]" },
            { label: "Feedback", width: "w-[25%]" },
            { label: "Rewards", width: "w-[15%]" },
            { label: "Moderation", width: "w-[15%]" }
          ]}
          renderRow={(review) => (
             <tr key={review._id} className="hover:bg-surface-container-low/50 transition-colors align-middle border-b border-outline-variant/10 group">
               <td className="px-6 py-6">
                 <div className="flex items-center gap-4 min-h-[64px]">
                   <div 
                     className="w-12 h-16 bg-surface-container flex-shrink-0 overflow-hidden rounded-sm border border-outline-variant/10 shadow-sm cursor-pointer group/thumb relative"
                     onClick={() => setPreviewReview(review)}
                   >
                     {review.media?.url ? (
                       <>
                         <video src={review.media.url} className="w-full h-full object-cover" />
                         <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
                           <span className="material-symbols-outlined text-white text-lg">play_arrow</span>
                         </div>
                       </>
                     ) : (
                       <div className="w-full h-full flex items-center justify-center text-outline/20">
                         <span className="material-symbols-outlined text-[20px]">videocam_off</span>
                       </div>
                     )}
                   </div>
                   <div className="flex flex-col justify-center overflow-hidden">
                     <div className="flex items-center gap-2">
                       <h4 className="text-sm font-body font-semibold text-on-surface line-clamp-1" title={review.product?.name}>{review.product?.name}</h4>
                       <button 
                         onClick={() => setPreviewReview(review)}
                         className="text-primary hover:text-primary-container p-1 transition-colors flex items-center justify-center"
                         title="Preview Video"
                       >
                         <span className="material-symbols-outlined text-[16px]">visibility</span>
                       </button>
                     </div>
                     <p className="text-[9px] uppercase tracking-[0.2em] text-outline mt-1 font-label leading-none">Order #{review.orderId?._id?.slice(-8).toUpperCase()}</p>
                   </div>
                 </div>
               </td>
               <td className="px-6 py-6">
                  <div className="flex flex-col justify-center min-h-[64px]">
                     <span className="text-sm font-body font-medium text-on-surface leading-tight">{review.user?.name}</span>
                     <span className="text-[10px] text-outline font-label uppercase tracking-wider mt-1.5 overflow-hidden text-ellipsis">{review.user?.email || 'N/A'}</span>
                     <span className="text-[9px] text-primary/80 font-mono tracking-tighter mt-1">{review.upiId}</span>
                  </div>
               </td>
               <td className="px-6 py-6">
                  <div className="flex flex-col justify-center min-h-[64px]">
                    <div className="flex items-center gap-0.5 mb-2">
                       {[...Array(5)].map((_, i) => (
                         <span key={i} className={`material-symbols-outlined text-[12px] ${i < review.rating ? 'text-primary fill-1' : 'text-outline/20'}`}>star</span>
                       ))}
                    </div>
                    <p className="text-[11px] text-on-surface-variant line-clamp-2 italic font-body leading-relaxed max-w-[200px]">"{review.comment}"</p>
                  </div>
               </td>
               <td className="px-6 py-6">
                  <div className="flex flex-col justify-center min-h-[64px] gap-2">
                     <span className="text-sm font-headline font-bold text-primary">₹{review.cashbackAmount}</span>
                     <div className="flex scale-90 origin-left">
                        {getPaymentBadge(review.paymentStatus)}
                     </div>
                  </div>
               </td>
               <td className="px-6 py-6">
                  <div className="flex flex-col justify-center min-h-[64px] gap-2.5">
                     <div className="flex scale-95 origin-left">{getStatusBadge(review.status)}</div>
                     <div className="flex gap-1.5">
                        {review.status === 'pending' && (
                           <>
                              <button onClick={() => handleUpdateStatus(review._id, 'approved')} className="p-2 text-green-600 hover:bg-green-500/10 rounded-full transition-all flex items-center justify-center shadow-sm border border-green-500/5" title="Approve">
                                 <span className="material-symbols-outlined text-[20px]">check_circle</span>
                              </button>
                              <button onClick={() => { setActiveReviewId(review._id); handleUpdateStatus(review._id, 'rejected'); }} className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-all flex items-center justify-center shadow-sm border border-red-500/5" title="Reject">
                                 <span className="material-symbols-outlined text-[20px]">cancel</span>
                              </button>
                           </>
                        )}
                        {review.status === 'approved' && review.paymentStatus === 'pending' && (
                           <button onClick={() => handleMarkAsPaid(review._id)} className="px-4 py-1.5 bg-green-600 text-white text-[9px] uppercase tracking-[0.2em] font-bold rounded shadow-md hover:bg-green-700 transition-all hover:scale-105 active:scale-95">
                              Pay
                           </button>
                        )}
                     </div>
                  </div>
               </td>
             </tr>
          )}
          renderCard={(review) => (
            <div className="space-y-4">
              <div className="flex gap-4">
                <div 
                  className="w-24 h-32 md:w-32 md:h-24 bg-black rounded flex-shrink-0 overflow-hidden cursor-pointer relative group/card-thumb"
                  onClick={() => setPreviewReview(review)}
                >
                  {review.media?.url ? (
                    <>
                      <video src={review.media.url} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/card-thumb:opacity-100 transition-opacity">
                        <span className="material-symbols-outlined text-white text-3xl">play_circle</span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-outline/30">
                      <span className="material-symbols-outlined text-2xl">videocam_off</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-headline text-sm line-clamp-2">{review.product?.name || 'Product'}</h3>
                    <p className="font-headline text-sm text-primary">₹{review.cashbackAmount}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {getStatusBadge(review.status)}
                    {getPaymentBadge(review.paymentStatus)}
                  </div>
                  <p className="text-[10px] text-outline uppercase tracking-wider font-label italic italic">Order #{review.orderId?._id?.slice(-8)}</p>
                </div>
              </div>

              <div className="bg-surface-container-lowest p-3 rounded-sm space-y-3">
                 <div className="flex justify-between items-center text-[10px] font-label border-b border-outline-variant/5 pb-2">
                    <span className="text-outline uppercase tracking-widest">User Details</span>
                    <span className="text-on-surface">{review.user?.name} | {review.upiId}</span>
                 </div>
                 <div>
                    <div className="flex items-center gap-1 mb-1">
                       {[...Array(5)].map((_, i) => (
                         <span key={i} className={`material-symbols-outlined text-[10px] ${i < review.rating ? 'text-primary fill-1' : 'text-outline/20'}`}>star</span>
                       ))}
                    </div>
                    <p className="text-xs text-on-surface-variant italic font-body">"{review.comment}"</p>
                 </div>
              </div>

              {review.status === 'pending' && (
                <div className="space-y-3 border-t border-outline-variant/10 pt-4">
                  <textarea 
                    value={activeReviewId === review._id ? moderationNote : ''}
                    onChange={(e) => { setActiveReviewId(review._id); setModerationNote(e.target.value); }}
                    placeholder="Moderation note..."
                    className="w-full bg-surface-container-lowest border border-outline-variant/20 p-3 text-xs outline-none focus:border-primary transition-all min-h-[60px]"
                  />
                  <div className="flex gap-3">
                    <button onClick={() => handleUpdateStatus(review._id, 'rejected')} className="flex-1 py-2 text-[10px] font-label uppercase tracking-widest text-red-500 border border-red-500/20">Reject</button>
                    <button onClick={() => handleUpdateStatus(review._id, 'approved')} className="flex-1 py-2 text-[10px] font-label uppercase tracking-widest bg-primary text-on-primary shadow-lg">Approve</button>
                  </div>
                </div>
              )}

              {review.status === 'approved' && review.paymentStatus === 'pending' && (
                <button onClick={() => handleMarkAsPaid(review._id)} className="w-full py-2 bg-green-600 text-white text-[10px] font-label uppercase tracking-widest shadow-lg flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-sm">payments</span> Release Cashback
                </button>
              )}
            </div>
          )}
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {[...Array(totalPages)].map((_, i) => (
             <button
               key={i}
               onClick={() => setPage(i + 1)}
               className={`w-8 h-8 flex items-center justify-center text-[10px] font-label transition-all ${
                 page === i + 1 
                   ? 'bg-primary text-on-primary' 
                   : 'bg-background border border-outline-variant/30 text-on-surface hover:border-primary'
               }`}
             >
               {i + 1}
             </button>
          ))}
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        type={confirmConfig.type}
        isLoading={submitting}
      />

      <ReviewVideoModal 
        review={previewReview}
        onClose={() => setPreviewReview(null)}
        onApprove={(id) => {
          handleUpdateStatus(id, 'approved');
          setPreviewReview(null);
        }}
        onReject={(id) => {
          setActiveReviewId(id);
          handleUpdateStatus(id, 'rejected');
          // Don't close immediately if rejecting, as we might need to show toast or handle notes
          // but handleUpdateStatus already closed the confirm modal, so we can close this too
          setPreviewReview(null);
        }}
        onMarkAsPaid={(id) => {
          handleMarkAsPaid(id);
          setPreviewReview(null);
        }}
        isSubmitting={submitting}
      />
    </div>
  );
}
