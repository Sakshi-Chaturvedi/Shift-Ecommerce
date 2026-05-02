import React, { useState } from 'react';

const ReviewVideoModal = ({ review, onClose, onApprove, onReject, onMarkAsPaid, isSubmitting }) => {
  const [videoError, setVideoError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (!review) return null;

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'rejected': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
    }
  };

  const getPaymentStyle = (status) => {
    return status === 'paid' 
      ? 'text-primary bg-primary/10 border-primary/20' 
      : 'text-outline bg-outline/10 border-outline/20';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-10 animate-fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-surface-container-highest/80 backdrop-blur-md"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-6xl bg-background border border-outline-variant/20 shadow-2xl flex flex-col md:flex-row overflow-hidden animate-scale-in max-h-[90vh]">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-background/50 backdrop-blur-sm border border-outline-variant/10 text-on-surface hover:bg-background transition-all group"
        >
          <span className="material-symbols-outlined text-xl group-hover:rotate-90 transition-transform">close</span>
        </button>

        {/* Video Side */}
        <div className="flex-1 bg-black relative flex items-center justify-center min-h-[300px] md:min-h-[500px]">
          {isLoading && !videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/40">
              <span className="material-symbols-outlined animate-spin text-4xl text-primary mb-2">refresh</span>
              <p className="text-[10px] uppercase tracking-widest text-white/70 font-label">Initializing Player...</p>
            </div>
          )}

          {videoError ? (
            <div className="flex flex-col items-center text-center p-8">
              <span className="material-symbols-outlined text-6xl text-red-500/50 mb-4">videocam_off</span>
              <h3 className="text-white font-headline text-lg mb-2">Video Unavailable</h3>
              <p className="text-white/50 text-xs font-body max-w-xs">The video source could not be loaded. Please check Cloudinary or if the file was deleted.</p>
            </div>
          ) : (
            <video 
              src={review.media?.url} 
              controls 
              autoPlay
              className="w-full h-full object-contain"
              onCanPlay={() => setIsLoading(false)}
              onError={() => { setVideoError(true); setIsLoading(false); }}
            />
          )}
        </div>

        {/* Info Side */}
        <div className="w-full md:w-[380px] border-l border-outline-variant/10 flex flex-col h-full bg-surface-container-lowest overflow-y-auto">
          <div className="p-6 flex-1 space-y-8">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-[9px] uppercase tracking-widest font-label px-2 py-0.5 border rounded-sm ${getStatusStyle(review.status)}`}>
                  {review.status}
                </span>
                <span className={`text-[9px] uppercase tracking-widest font-label px-2 py-0.5 border rounded-sm ${getPaymentStyle(review.paymentStatus)}`}>
                  {review.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                </span>
              </div>
              <h2 className="font-headline text-xl text-on-surface leading-snug">{review.product?.name}</h2>
              <p className="text-[10px] text-outline uppercase tracking-widest font-label mt-1 italic">Order #{review.orderId?._id?.toUpperCase()}</p>
            </div>

            {/* User Content */}
            <div className="space-y-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`material-symbols-outlined text-sm ${i < review.rating ? 'text-primary fill-1' : 'text-outline/20'}`}>star</span>
                ))}
                <span className="text-xs font-label text-outline ml-2">{review.rating}/5 Rating</span>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute -top-2 -left-3 text-primary/10 text-3xl select-none">format_quote</span>
                <p className="text-sm text-on-surface-variant font-body leading-relaxed italic relative z-0">
                  "{review.comment}"
                </p>
              </div>
            </div>

            <div className="h-px bg-outline-variant/10 w-full" />

            {/* Meta Groups */}
            <div className="space-y-6">
              <div className="group">
                <label className="text-[9px] uppercase tracking-widest text-outline font-label block mb-2">Submitted By</label>
                <div className="bg-surface-container-low p-3 rounded-sm border border-outline-variant/5">
                  <p className="text-sm font-body font-medium text-on-surface">{review.user?.name}</p>
                  <p className="text-[10px] text-outline font-label mt-0.5">{review.user?.email}</p>
                </div>
              </div>

              <div className="group">
                <label className="text-[9px] uppercase tracking-widest text-outline font-label block mb-2">Rewards Details</label>
                <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-sm border border-outline-variant/5">
                  <div>
                    <p className="text-xs text-outline font-label uppercase tracking-wider mb-1">Cashback Amount</p>
                    <p className="text-xl font-headline font-bold text-primary">₹{review.cashbackAmount || 0}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-outline font-label uppercase tracking-wider mb-1">UPI ID</p>
                    <p className="text-xs font-mono font-medium text-on-surface">{review.upiId}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-6 bg-surface-container border-t border-outline-variant/20 sticky bottom-0">
            {review.status === 'pending' ? (
              <div className="flex gap-3">
                <button 
                  onClick={() => onReject(review._id, 'rejected')}
                  disabled={isSubmitting}
                  className="flex-1 py-3 border border-red-500/20 text-red-500 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-red-500/5 transition-all disabled:opacity-50"
                >
                  Reject Content
                </button>
                <button 
                  onClick={() => onApprove(review._id, 'approved')}
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-primary text-on-primary text-[11px] uppercase tracking-[0.2em] font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span className="material-symbols-outlined animate-spin text-[18px]">refresh</span>
                  ) : (
                    <>Approve & Reward</>
                  )}
                </button>
              </div>
            ) : review.status === 'approved' && review.paymentStatus === 'pending' ? (
              <button 
                onClick={() => onMarkAsPaid(review._id)}
                disabled={isSubmitting}
                className="w-full py-3 bg-green-600 text-white text-[11px] uppercase tracking-[0.2em] font-bold shadow-lg shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin text-[18px]">refresh</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">payments</span>
                    Mark as Paid (UPI Sent)
                  </>
                )}
              </button>
            ) : (
              <div className="text-center p-2 bg-outline-variant/5 border border-outline-variant/10 rounded-sm">
                <p className="text-[10px] text-outline uppercase tracking-widest font-label">Moderated & Settled</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewVideoModal;
