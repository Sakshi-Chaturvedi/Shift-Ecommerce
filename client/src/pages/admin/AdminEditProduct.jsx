import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

const CATEGORIES = ['Men', 'Women', 'Unisex', 'Accessories'];

export default function AdminEditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);



  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    basePrice: '',
    description: '',
    gender: 'unisex',
    variants: [],
    __v: undefined // Version key for Optimistic Concurrency Control
  });

  useEffect(() => {
    // ... existing fetchProduct useEffect ...
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/product/${id}`);
        if (res.data.success) {
          setProduct(res.data.product);
        } else {
          setError(res.data.message || 'Failed to fetch product');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Error fetching product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        brand: product.brand || '',
        category: product.category || '',
        basePrice: product.basePrice || '',
        description: product.description || '',
        gender: product.gender || 'unisex',
        variants: product.variants || [],
        __v: product.__v // 🛡️ Capture version key
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVariantChange = (vIdx, field, value) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[vIdx][field] = value;
    setFormData({ ...formData, variants: updatedVariants });
  };

  const handleSizeStockChange = (vIdx, sIdx, field, value) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[vIdx].sizes[sIdx][field] = value;
    setFormData({ ...formData, variants: updatedVariants });
  };

  const addSize = (vIdx) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[vIdx].sizes.push({ size: '', stock: '' });
    setFormData({ ...formData, variants: updatedVariants });
  };

  const removeSize = (vIdx, sIdx) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[vIdx].sizes = updatedVariants[vIdx].sizes.filter((_, i) => i !== sIdx);
    setFormData({ ...formData, variants: updatedVariants });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateError(null);
    setUpdateSuccess(false);

    try {
      const { __v, ...cleanData } = formData; // Exclude __v — admin edits should not be blocked by OCC
      const payload = { ...cleanData };
      
      // Strict mapping to ensure we don't send junk and preserve IDs
      payload.variants = payload.variants.map(v => ({
          _id: v._id,
          colorName: v.colorName,
          colorCode: v.colorCode,
          sku: v.sku,
          price: v.price ? Number(v.price) : undefined,
          images: v.images, // Pass through existing images
          sizes: v.sizes.map(s => ({
              _id: s._id,
              size: s.size,
              stock: Number(s.stock)
          }))
      }));

      const res = await api.put(`/admin/product/${id}`, payload);
      if (res.data.success) {
        setProduct(res.data.product);
        setFormData({
          name: res.data.product.name || '',
          brand: res.data.product.brand || '',
          category: res.data.product.category || '',
          basePrice: res.data.product.basePrice || '',
          description: res.data.product.description || '',
          gender: res.data.product.gender || 'unisex',
          variants: res.data.product.variants || [],
          __v: res.data.product.__v
        });
        toast.success("Product updated successfully!");
        setUpdateSuccess(true);
        setIsUpdating(false);

        // Redirect after a short delay so user sees the success message
        setTimeout(() => {
          navigate(`/admin/products/${id}`);
        }, 1200);
      } else {
        const msg = res.data.message || 'Failed to update product';
        setUpdateError(msg);
        toast.error(msg);
        setIsUpdating(false);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error updating product';
      
      // 🛡️ Specific feedback for Concurrency Conflict
      if (err.response?.status === 409) {
          setUpdateError("CONFLICT: The product was updated by another process (likely a checkout or another admin). Please refresh to get the latest stock and data.");
          toast.error("Concurrency Conflict: Please refresh.");
      } else {
          setUpdateError(msg);
          toast.error(msg);
      }
      setIsUpdating(false);
    }
  };

  if (loading) {
// ... existing loading state ...
  }

  if (error || !product) {
// ... existing error state ...
  }

  return (
    <div className="animate-fade-in-up pb-20">
      <Header id={id} navigate={navigate} />
      
      <div className="bg-background border border-outline-variant/20 p-8 max-w-4xl mx-auto shadow-sm">
        <div className="flex items-center justify-between mb-8 border-b border-outline-variant/20 pb-4">
          <h3 className="font-label text-xs uppercase tracking-widest text-outline">Edit Core Details</h3>
          {updateSuccess && (
            <div className="flex items-center gap-2 text-green-500 font-label text-[10px] uppercase tracking-widest animate-fade-in">
              <span className="material-symbols-outlined text-sm">check_circle</span>
              Updated Successfully
            </div>
          )}
        </div>
        
        <form className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10" onSubmit={handleSubmit}>
          <div className="space-y-1.5 focus-within:text-primary transition-colors">
            <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Product Name</label>
            <input 
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g. Classic Cotton Tee"
              className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors font-medium text-lg placeholder:text-outline/30"
            />
          </div>
          
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase text-outline tracking-wider block">Brand</label>
            <input 
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              required
              placeholder="e.g. CURATOR"
              className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors placeholder:text-outline/30"
            />
          </div>
          
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase text-outline tracking-wider block">Category</label>
            <div className="relative">
              <select 
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors capitalize appearance-none cursor-pointer"
              >
                <option value="" disabled className="bg-background text-outline">Select category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat} className="bg-background">{cat}</option>
                ))}
              </select>
              <span className="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-sm">expand_more</span>
            </div>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Base Price (₹)</label>
            <input 
              type="number"
              name="basePrice"
              value={formData.basePrice}
              onChange={handleChange}
              required
              min="0"
              placeholder="0.00"
              className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors font-medium placeholder:text-outline/30"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase text-outline tracking-wider block">Gender Alignment</label>
            <div className="relative">
              <select 
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors capitalize appearance-none cursor-pointer"
              >
                <option value="male" className="bg-background capitalize">Male</option>
                <option value="female" className="bg-background capitalize">Female</option>
                <option value="unisex" className="bg-background capitalize">Unisex</option>
              </select>
              <span className="material-symbols-outlined absolute right-0 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-sm">expand_more</span>
            </div>
          </div>
          
          <div className="md:col-span-2 space-y-2.5">
            <label className="text-[10px] uppercase text-outline tracking-wider block">Description</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
              placeholder="Detailed product description..."
              className="w-full bg-surface-container-lowest border border-outline-variant/20 p-4 text-on-surface-variant text-sm font-light leading-relaxed focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all placeholder:text-outline/20"
            />
          </div>

          {updateError && (
            <div className="md:col-span-2 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] uppercase tracking-widest p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-sm">error</span>
              {updateError}
            </div>
          )}

          <div className="md:col-span-2 mt-8 pt-8 border-t border-outline-variant/10">
            <h3 className="font-label text-xs uppercase tracking-widest text-outline mb-6">Variant Management</h3>
            {formData.variants?.map((variant, vIdx) => (
               <div key={vIdx} className="bg-background border border-outline-variant/20 p-6 relative mb-6">
                 <div className="flex items-center gap-4 mb-6 pb-4 border-b border-outline-variant/10">
                     <div className="w-4 h-4 rounded-full ring-1 ring-outline/20" style={{ backgroundColor: variant.colorCode || '#000' }}></div>
                     <h4 className="font-label text-xs uppercase tracking-widest text-outline">
                         {variant.colorName} Variant 
                     </h4>
                     {variant.sku && <span className="text-[9px] uppercase tracking-widest text-outline/50 border border-outline-variant/30 px-2 rounded-sm">SKU: {variant.sku}</span>}
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                     <div className="space-y-1.5">
                         <label className="text-[10px] uppercase text-outline tracking-wider block">Variant Price (₹)</label>
                         <input 
                             type="number" 
                             min="0"
                             value={variant.price || ''} 
                             onChange={(e) => handleVariantChange(vIdx, 'price', e.target.value)} 
                             className="w-full bg-surface-container-lowest border border-outline-variant/30 py-2 px-3 text-on-surface focus:outline-none focus:border-primary transition-colors placeholder:text-outline/30 text-sm" 
                             placeholder={`Defaults to ₹${formData.basePrice || 0}`} 
                         />
                     </div>
                     <div className="space-y-1.5">
                         <label className="text-[10px] uppercase text-outline tracking-wider block">SKU Code</label>
                         <input 
                             type="text" 
                             value={variant.sku || ''} 
                             onChange={(e) => handleVariantChange(vIdx, 'sku', e.target.value)} 
                             className="w-full bg-surface-container-lowest border border-outline-variant/30 py-2 px-3 text-on-surface focus:outline-none focus:border-primary transition-colors text-sm" 
                             placeholder="e.g. C-MDNT-01" 
                         />
                     </div>
                 </div>

                 <div className="bg-surface-container-lowest p-4 border border-outline-variant/10">
                     <div className="flex justify-between items-center mb-4">
                         <h5 className="text-[10px] uppercase text-outline tracking-widest">Sizes & Inventory</h5>
                         <button type="button" onClick={() => addSize(vIdx)} className="text-primary text-[10px] tracking-widest uppercase hover:underline flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">add</span> Add Size
                         </button>
                     </div>
                     
                     <div className="space-y-2">
                         {variant.sizes?.map((sizeObj, sIdx) => (
                             <div key={sIdx} className="flex items-center gap-4">
                                 <input 
                                     required 
                                     type="text" 
                                     value={sizeObj.size} 
                                     onChange={(e) => handleSizeStockChange(vIdx, sIdx, 'size', e.target.value)} 
                                     className="w-24 bg-surface-container border border-outline-variant/30 py-2 px-3 focus:outline-none focus:border-primary transition-colors text-sm uppercase" 
                                     placeholder="Size (L)" 
                                 />
                                 <input 
                                     required 
                                     type="number" 
                                     min="0" 
                                     value={sizeObj.stock} 
                                     onChange={(e) => handleSizeStockChange(vIdx, sIdx, 'stock', e.target.value)} 
                                     className="w-32 bg-surface-container border border-outline-variant/30 py-2 px-3 focus:outline-none focus:border-primary transition-colors text-sm" 
                                     placeholder="Stock Units" 
                                 />
                                 {variant.sizes.length > 1 && (
                                     <button type="button" onClick={() => removeSize(vIdx, sIdx)} className="text-outline hover:text-red-500 transition-colors p-2" title="Remove Size">
                                        <span className="material-symbols-outlined text-sm">delete</span>
                                     </button>
                                 )}
                             </div>
                         ))}
                     </div>
                 </div>
               </div>
            ))}
            
            {(!formData.variants || formData.variants.length === 0) && (
                 <p className="text-xs text-outline/50 italic mb-6">No variants mapped to this product.</p>
            )}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-4">
              <div className="flex items-center gap-2 text-outline opacity-70">
                  <span className="material-symbols-outlined text-sm">inventory_2</span>
                  <span className="text-[10px] uppercase tracking-widest font-medium">To add new variants or manage images, use the Product Details view</span>
              </div>
            
            <div className="flex items-center gap-4">
              <button 
                type="button"
                onClick={() => navigate(`/admin/products/${id}`)}
                disabled={isUpdating}
                className="px-8 py-3 font-label text-[10px] tracking-widest uppercase border border-outline-variant/30 text-outline hover:bg-outline/5 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={isUpdating}
                className="bg-primary text-on-primary px-10 py-3 font-label text-[10px] tracking-widest uppercase hover:bg-primary-dim transition-all flex items-center gap-3 shadow-lg shadow-primary/20 disabled:opacity-70 disabled:grayscale"
              >
                {isUpdating ? (
                  <>
                    <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                    Updating...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">save</span>
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Header({ id, navigate }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(`/admin/products/${id}`)} className="w-10 h-10 border border-outline-variant/20 hover:border-primary flex items-center justify-center transition-colors">
          <span className="material-symbols-outlined text-[16px] text-on-surface">arrow_back</span>
        </button>
        <div>
          <h2 className="font-headline text-2xl text-on-surface flex items-center gap-3">
            Edit Product
            <span className="font-body text-xs text-outline font-normal px-2 py-0.5 border border-outline-variant/30 rounded-sm">ID: {id}</span>
          </h2>
        </div>
      </div>
    </div>
  );
}
