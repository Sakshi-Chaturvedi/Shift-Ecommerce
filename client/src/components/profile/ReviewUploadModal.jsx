import React, { useState, useRef } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const ReviewUploadModal = ({ isOpen, onClose, orderId, productId, productName, onSuccess }) => {
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [upiId, setUpiId] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) { // 50MB limit
                toast.error('Video size should be less than 50MB');
                return;
            }
            if (!file.type.startsWith('video/')) {
                toast.error('Please upload a video file');
                return;
            }
            setVideoFile(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!videoFile) {
            toast.error('Please select a review video');
            return;
        }
        if (!upiId.trim()) {
            toast.error('UPI ID is required for cashback');
            return;
        }

        setIsSubmitting(true);
        const formData = new FormData();
        formData.append('productId', productId);
        formData.append('orderId', orderId);
        formData.append('rating', rating);
        formData.append('reviewText', comment);
        formData.append('upiId', upiId);
        formData.append('media', videoFile);
        


        try {
            const { data } = await api.post('/review/new', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(progress);
                }
            });

            if (data.success) {
                toast.success('Review submitted successfully!');
                onSuccess();
                onClose();
            }
        } catch (error) {
            console.error('Review upload failed', error);
            toast.error(error.response?.data?.message || 'Failed to submit review');
        } finally {
            setIsSubmitting(false);
            setUploadProgress(0);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-background w-full max-w-xl border border-outline-variant/20 shadow-2xl relative overflow-hidden flex flex-col max-h-[90dvh]">
                
                {/* Header */}
                <div className="p-6 border-b border-outline-variant/10 flex justify-between items-center bg-surface-container-low">
                    <div>
                        <span className="font-label text-[10px] tracking-[0.2em] uppercase text-primary">Cashback Review</span>
                        <h2 className="text-xl font-bold text-on-surface mt-1">Review {productName}</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-surface-container rounded-full transition-colors group">
                        <span className="material-symbols-outlined text-outline group-hover:text-on-surface">close</span>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto">
                    
                    <div>
                        <label className="block font-label text-[10px] tracking-[0.2em] uppercase text-outline mb-4">Rating</label>
                        <div className="flex gap-2" onMouseLeave={() => setHoverRating(0)}>
                            {[1, 2, 3, 4, 5].map((star) => {
                                const isActive = star <= (hoverRating || rating);
                                return (
                                    <button 
                                        key={star} 
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        className="p-1 transition-all hover:scale-125 active:scale-90 cursor-pointer focus:outline-none"
                                        aria-label={`Rate ${star} stars`}
                                    >
                                        <span 
                                            className={`material-symbols-outlined text-4xl select-none transition-colors duration-200 ${isActive ? 'text-primary' : 'text-outline/20'}`}
                                            style={{ 
                                                fontVariationSettings: `'FILL' ${isActive ? 1 : 0}, 'wght' 300, 'GRAD' 0, 'opsz' 40` 
                                            }}
                                        >
                                            star
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Video Upload */}
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-sm p-10 flex flex-col items-center justify-center cursor-pointer transition-all ${videoFile ? 'border-primary/50 bg-primary/5' : 'border-outline-variant/30 hover:border-primary/30 hover:bg-primary/5'}`}
                    >
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            accept="video/*" 
                            className="hidden" 
                        />
                        <span className={`material-symbols-outlined text-4xl mb-3 ${videoFile ? 'text-primary' : 'text-outline/40'}`}>
                            {videoFile ? 'check_circle' : 'videocam'}
                        </span>
                        <p className="text-sm font-medium text-on-surface">
                            {videoFile ? videoFile.name : 'Click to upload review video'}
                        </p>
                        <p className="text-[10px] text-outline mt-2 uppercase tracking-widest">MP4, MOV up to 50MB</p>
                    </div>

                    {/* Comment */}
                    <div className="space-y-2">
                        <label className="block font-label text-[10px] tracking-[0.2em] uppercase text-outline">Tell us more</label>
                        <textarea 
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            required
                            placeholder="How is the quality? Your experience helps others..."
                            className="w-full bg-surface-container-low border border-outline-variant/20 p-4 font-body text-sm outline-none focus:border-primary transition-all min-h-[100px] resize-none"
                        />
                    </div>

                    {/* UPI ID */}
                    <div className="space-y-2">
                        <label className="block font-label text-[10px] tracking-[0.2em] uppercase text-outline">UPI ID (For Cashback)</label>
                        <input 
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            required
                            placeholder="example@upi"
                            className="w-full bg-surface-container-low border border-outline-variant/20 p-4 font-body text-sm outline-none focus:border-primary transition-all"
                        />
                        <p className="text-[10px] text-primary/70 font-label italic">Approved review videos earn ₹50 cashback directly to this UPI ID.</p>
                    </div>

                    {/* Progress Bar */}
                    {isSubmitting && (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-bold">
                                <span className={uploadProgress === 100 ? 'text-green-600' : 'text-primary'}>
                                    {uploadProgress === 100 ? 'Processing...' : 'Uploading Video'}
                                </span>
                                <span className="text-outline">{uploadProgress}%</span>
                            </div>
                            <div className="h-1 bg-surface-container overflow-hidden rounded-full">
                                <div 
                                    className="h-full bg-primary transition-all duration-300 ease-out"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-4 pt-4">
                        <button 
                            type="submit" 
                            disabled={isSubmitting}
                            className="flex-grow bg-primary text-on-primary py-4 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit Review'}
                        </button>
                        <button 
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-8 border border-outline-variant/30 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-surface-container transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReviewUploadModal;
