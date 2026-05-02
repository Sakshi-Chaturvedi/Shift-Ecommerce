import React, { useState, useMemo, useEffect } from 'react';
import { useCart } from '../../context/StoreContext';
import { formatPrice } from '../../utils/currency';

export default function QuickAddModal({ isOpen, onClose, product }) {
  const { addToCart } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');

  // Default selection when product changes
  useEffect(() => {
    if (product && product.variants?.length > 0) {
      setSelectedVariantId(product.variants[0]._id);
      setSelectedSize(''); // user must intentionally select a size
      setError('');
    }
  }, [product, isOpen]);

  const selectedVariant = useMemo(() => {
    if (!product || !selectedVariantId) return null;
    return product.variants.find(v => v._id === selectedVariantId) || null;
  }, [product, selectedVariantId]);

  if (!isOpen || !product) return null;

  const displayImage = selectedVariant?.images?.[0]?.url || product.variants?.[0]?.images?.[0]?.url;
  const displayPrice = selectedVariant?.price ?? product.variants?.[0]?.price ?? 0;

  const handleAdd = async () => {
    if (!selectedVariantId) { setError('Please select a color/variant.'); return; }
    if (!selectedSize) { setError('Please select a size.'); return; }
    
    setIsAdding(true);
    setError('');
    try {
      await addToCart(product, 1, {
        variantId: selectedVariantId,
        color: selectedVariant?.colorName || '',
        size: selectedSize
      });
      onClose(); // Close on success
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to add to cart. Please make sure you are logged in.');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end md:items-center justify-center p-0 md:p-4 bg-background/60 backdrop-blur-sm">
      <div className="bg-surface-container-low w-full md:w-[480px] rounded-t-2xl md:rounded-none border border-outline-variant/10 shadow-2xl animate-in slide-in-from-bottom flex flex-col max-h-[90dvh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-outline-variant/10">
           <h3 className="text-lg font-headline text-on-surface font-bold tracking-wide">Select Options</h3>
           <button onClick={onClose} disabled={isAdding} className="text-outline hover:text-on-surface transition-colors material-symbols-outlined">close</button>
        </div>

        {/* Content (Scrollable) */}
        <div className="p-6 overflow-y-auto flex-grow flex flex-col gap-8">
           {/* Product mini info */}
           <div className="flex gap-4 items-center">
             <div className="w-20 h-24 bg-surface-container overflow-hidden shrink-0 border border-outline-variant/10">
                {displayImage ? (
                  <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-outline-variant/50"><span className="material-symbols-outlined">image_not_supported</span></div>
                )}
             </div>
             <div>
                <p className="font-['Manrope'] text-[9px] tracking-[0.2em] uppercase text-outline mb-1">{product.brand || 'Apparel'}</p>
                <p className="font-headline text-base text-on-surface font-bold leading-tight">{product.name}</p>
                <p className="text-on-surface font-bold mt-2">{formatPrice(displayPrice)}</p>
             </div>
           </div>

           {/* Warnings/Errors */}
           {error && <div className="text-[10px] uppercase tracking-widest font-bold text-error bg-error/10 p-4 border border-error/20">{error}</div>}

           {/* Color Options */}
           {product.variants?.length > 1 && (
             <div>
               <h4 className="text-[10px] tracking-widest uppercase text-outline font-bold mb-3 flex items-center gap-2">Color: <span className="text-on-surface">{selectedVariant?.colorName}</span></h4>
               <div className="flex gap-3 flex-wrap">
                 {product.variants.map(v => (
                   <button
                     key={v._id}
                     onClick={() => { setSelectedVariantId(v._id); setSelectedSize(''); setError(''); }}
                     className={`h-10 px-5 text-xs font-bold uppercase tracking-wider transition-all border ${selectedVariantId === v._id ? 'border-primary bg-primary text-white shadow-md' : 'border-outline-variant/30 text-on-surface hover:border-primary/50'}`}
                   >
                     {v.colorName || 'Default'}
                   </button>
                 ))}
               </div>
             </div>
           )}

           {/* Size Options */}
           <div>
              <h4 className="text-[10px] tracking-widest uppercase text-outline font-bold mb-3 flex items-center gap-2">Available Sizes</h4>
              <div className="flex gap-3 flex-wrap">
                {selectedVariant?.sizes?.map(s => {
                  const outOfStock = s.stock <= 0;
                  const isSelected = selectedSize === s.size;
                  return (
                    <button
                      key={s.size}
                      disabled={outOfStock}
                      onClick={() => { setSelectedSize(s.size); setError(''); }}
                      className={`h-12 w-16 flex items-center justify-center text-xs font-bold tracking-wider transition-all border ${
                        isSelected 
                          ? 'border-primary bg-primary text-white shadow-md' 
                          : outOfStock
                            ? 'border-outline-variant/10 text-outline-variant/50 bg-background cursor-not-allowed line-through'
                            : 'border-outline-variant/30 text-on-surface hover:border-primary/80 hover:bg-surface-container-highest'
                      }`}
                    >
                      {s.size}
                    </button>
                  );
                }) || <p className="text-xs text-outline italic">Select a variant to see sizes.</p>}
              </div>
           </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-outline-variant/10 bg-surface-container mt-auto">
           <button 
             onClick={handleAdd}
             disabled={isAdding || !selectedSize}
             className="w-full py-4 bg-primary text-on-primary text-[11px] tracking-[0.2em] font-bold uppercase hover:bg-primary-dim transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
           >
             {isAdding ? <><span className="material-symbols-outlined animate-spin text-[16px]">refresh</span> Processing...</> : 'Add to Bag'}
           </button>
        </div>
      </div>
    </div>
  );
}
