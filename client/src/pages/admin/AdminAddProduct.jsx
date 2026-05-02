import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

const CATEGORIES = ['Men', 'Women', 'Unisex', 'Accessories'];

export default function AdminAddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);



  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    brand: '',
    category: '',
    gender: 'unisex',
    basePrice: '',
  });

  const [variants, setVariants] = useState([
    {
      colorName: '',
      colorCode: '#000000',
      price: '',
      sku: '',
      sizes: [{ size: '', stock: '' }],
      files: []
    }
  ]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileSelect = (variantIndex, e) => {
    const updatedVariants = [...variants];
    updatedVariants[variantIndex].files = Array.from(e.target.files);
    setVariants(updatedVariants);
  };

  const handleVariantChange = (index, field, value) => {
    const updatedVariants = [...variants];
    updatedVariants[index][field] = value;
    setVariants(updatedVariants);
  };

  const handleSizeChange = (variantIndex, sizeIndex, field, value) => {
    const updatedVariants = [...variants];
    updatedVariants[variantIndex].sizes[sizeIndex][field] = value;
    setVariants(updatedVariants);
  };

  const addVariant = () => {
    setVariants([
      ...variants, 
      { colorName: '', colorCode: '#000000', price: '', sku: '', sizes: [{ size: '', stock: '' }], files: [] }
    ]);
  };

  const removeVariant = (index) => {
    const updatedVariants = variants.filter((_, i) => i !== index);
    setVariants(updatedVariants);
  };

  const addSize = (variantIndex) => {
    const updatedVariants = [...variants];
    updatedVariants[variantIndex].sizes.push({ size: '', stock: '' });
    setVariants(updatedVariants);
  };

  const removeSize = (variantIndex, sizeIndex) => {
    const updatedVariants = [...variants];
    updatedVariants[variantIndex].sizes = updatedVariants[variantIndex].sizes.filter((_, i) => i !== sizeIndex);
    setVariants(updatedVariants);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Loop through variants and upload images sequentially/parallel
      const fullyUploadedVariants = await Promise.all(variants.map(async (v) => {
         let uploadedImages = [];
         if (v.files && v.files.length > 0) {
            const uploadData = new FormData();
            v.files.forEach(file => uploadData.append('images', file));
            const uploadRes = await api.post('/upload', uploadData, {
               headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (uploadRes.data.success) {
               uploadedImages = uploadRes.data.images;
            } else {
               throw new Error(uploadRes.data.message || `Image upload failed for variant ${v.colorName}`);
            }
         }
         const cleanVariant = {
            ...v,
            price: v.price ? Number(v.price) : Number(formData.basePrice),
            sizes: v.sizes.map(s => ({
                size: s.size,
                stock: Number(s.stock) || 0
            })),
            images: uploadedImages
         };
         delete cleanVariant.files; // Prevent Joi validation error
         return cleanVariant;
      }));

      // Clean up payload slightly
      const payload = {
        ...formData,
        basePrice: Number(formData.basePrice),
        variants: fullyUploadedVariants.map(v => ({
            colorName: v.colorName,
            colorCode: v.colorCode,
            sku: v.sku || undefined,
            price: v.price ? Number(v.price) : undefined,
            images: v.images, // Sanitized in service but better to be clean here too
            sizes: v.sizes.map(s => ({
                size: s.size,
                stock: Number(s.stock)
            }))
        }))
      };

      const res = await api.post('/admin/product/new', payload);
      
      if (res.data.success) {
        toast.success("Product launched successfully!");
        setSuccess(true);
        setTimeout(() => {
            navigate('/admin/products');
        }, 1500);
      } else {
        const msg = res.data.message || 'Failed to create product';
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error creating product';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-on-surface animate-fade-in-up">
         <span className="material-symbols-outlined text-green-500 text-6xl mb-6">check_circle</span>
         <h2 className="font-headline text-3xl mb-2">Product Created</h2>
         <p className="font-label text-xs tracking-widest uppercase text-outline">Redirecting to product directory...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up pb-20">
      <div className="flex items-center gap-4 mb-8">
         <button onClick={() => navigate('/admin/products')} className="w-10 h-10 border border-outline-variant/20 hover:border-primary flex items-center justify-center transition-colors">
            <span className="material-symbols-outlined text-[16px] text-on-surface">arrow_back</span>
         </button>
         <h2 className="font-headline text-2xl text-on-surface">Launch New Product</h2>
      </div>

      {error && (
         <div className="bg-red-500/10 border-l-4 border-red-500 p-4 mb-8 flex items-center gap-3 text-red-500">
            <span className="material-symbols-outlined">error</span>
            <span className="font-label text-xs uppercase tracking-widest">{error}</span>
         </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-12">
        <fieldset disabled={loading} className="space-y-12 disabled:opacity-80">
          {/* Section: Fundamental Context */}
          <div className="bg-background border border-outline-variant/20 p-8">
             <h3 className="font-headline text-xl text-on-surface mb-6 border-b border-outline-variant/20 pb-4">Essential Identity</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] uppercase text-outline tracking-widest">Product Name *</label>
                    <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-surface-container border-none py-3 px-4 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="e.g. Classic Trench Coat" />
                </div>
                
                <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] uppercase text-outline tracking-widest">Description *</label>
                    <textarea required name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full bg-surface-container border-none py-3 px-4 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="Detail the core features and fabric context..."></textarea>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] uppercase text-outline tracking-widest">Brand</label>
                    <input type="text" name="brand" value={formData.brand} onChange={handleChange} className="w-full bg-surface-container border-none py-3 px-4 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="e.g. Stitch Studios" />
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] uppercase text-outline tracking-widest">Category *</label>
                    <select required name="category" value={formData.category} onChange={handleChange} className="w-full bg-surface-container border-none py-3 px-4 focus:ring-1 focus:ring-primary outline-none font-body text-sm">
                        <option value="">Select Category</option>
                        {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] uppercase text-outline tracking-widest">Gender</label>
                    <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-surface-container border-none py-3 px-4 focus:ring-1 focus:ring-primary outline-none font-body text-sm">
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="unisex">Unisex</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] uppercase text-outline tracking-widest">Base Price (₹) *</label>
                    <input required type="number" min="0" step="0.01" name="basePrice" value={formData.basePrice} onChange={handleChange} className="w-full bg-surface-container border-none py-3 px-4 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="0.00" />
                </div>
             </div>
          </div>

          {/* Section: Variant Architecture */}
          <div className="space-y-6">
             <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4">
                 <h3 className="font-headline text-2xl text-on-surface">Variant Architecture</h3>
                 <button type="button" onClick={addVariant} className="text-primary text-[10px] tracking-widest uppercase hover:underline flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">add_circle</span> Map New Variant
                 </button>
             </div>

             {variants.map((variant, vIdx) => (
                 <div key={vIdx} className="bg-background border border-outline-variant/20 p-6 relative">
                     {variants.length > 1 && (
                         <button type="button" onClick={() => removeVariant(vIdx)} className="absolute top-6 right-6 text-outline hover:text-red-500 transition-colors" title="Remove Variant">
                            <span className="material-symbols-outlined text-sm">close</span>
                         </button>
                     )}
                     
                     <h4 className="font-label text-xs uppercase tracking-widest text-outline mb-6">Variant Map — {variant.colorName || `Index ${vIdx+1}`}</h4>

                     <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                         <div className="space-y-2">
                             <label className="text-[10px] uppercase text-outline tracking-widest">Color Name *</label>
                             <input required type="text" value={variant.colorName} onChange={(e) => handleVariantChange(vIdx, 'colorName', e.target.value)} className="w-full bg-surface-container border-none py-2 px-3 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="e.g. Midnight" />
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] uppercase text-outline tracking-widest">Color Axis (HEX)</label>
                             <div className="flex items-center gap-2 w-full bg-surface-container border-none py-2 px-3 focus-within:ring-1 focus-within:ring-primary">
                                 <input type="color" value={variant.colorCode} onChange={(e) => handleVariantChange(vIdx, 'colorCode', e.target.value)} className="w-6 h-6 border-0 p-0 rounded-full cursor-pointer bg-transparent" />
                                 <input type="text" value={variant.colorCode} onChange={(e) => handleVariantChange(vIdx, 'colorCode', e.target.value)} className="bg-transparent w-full outline-none font-body text-sm" placeholder="#000000" />
                             </div>
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] uppercase text-outline tracking-widest">Variant Price (₹)</label>
                             <input type="number" min="0" step="0.01" value={variant.price} onChange={(e) => handleVariantChange(vIdx, 'price', e.target.value)} className="w-full bg-surface-container border-none py-2 px-3 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="Inherits Base Price if blank" />
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] uppercase text-outline tracking-widest">SKU Identity</label>
                             <input type="text" value={variant.sku} onChange={(e) => handleVariantChange(vIdx, 'sku', e.target.value)} className="w-full bg-surface-container border-none py-2 px-3 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="e.g. C-MDNT-01" />
                         </div>
                     </div>

                     <div className="bg-surface-container-lowest border border-outline-variant/10 p-4">
                         <div className="flex justify-between items-center mb-4">
                             <h5 className="text-[10px] uppercase text-outline tracking-widest">Size & Matrix</h5>
                             <button type="button" onClick={() => addSize(vIdx)} className="text-primary text-[10px] tracking-widest uppercase hover:underline flex items-center gap-1">
                                <span className="material-symbols-outlined text-[12px]">add</span> Add Dimension
                             </button>
                         </div>
                         
                         <div className="space-y-2">
                             {variant.sizes.map((sizeObj, sIdx) => (
                                 <div key={sIdx} className="flex items-center gap-4">
                                     <input required type="text" value={sizeObj.size} onChange={(e) => handleSizeChange(vIdx, sIdx, 'size', e.target.value)} className="w-24 bg-surface-container border-none py-2 px-3 focus:ring-1 focus:ring-primary outline-none font-body text-sm uppercase" placeholder="Size (L)" />
                                     <input required type="number" min="0" value={sizeObj.stock} onChange={(e) => handleSizeChange(vIdx, sIdx, 'stock', e.target.value)} className="w-32 bg-surface-container border-none py-2 px-3 focus:ring-1 focus:ring-primary outline-none font-body text-sm" placeholder="Stock Units" />
                                     {variant.sizes.length > 1 && (
                                         <button type="button" onClick={() => removeSize(vIdx, sIdx)} className="text-outline hover:text-red-500 transition-colors p-2" title="Remove Size">
                                            <span className="material-symbols-outlined text-sm">delete</span>
                                         </button>
                                     )}
                                 </div>
                             ))}
                         </div>
                     </div>

                     <div className="mt-6 pt-6 border-t border-outline-variant/10">
                         <div className="space-y-4">
                           <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Variant Media (Images)</label>
                           <div className="border border-outline-variant/30 border-dashed p-6 flex flex-col items-center justify-center bg-surface-container-lowest group cursor-pointer relative overflow-hidden">
                             <input 
                               type="file"
                               multiple
                               accept="image/*"
                               onChange={(e) => handleFileSelect(vIdx, e)}
                               className="absolute inset-0 opacity-0 cursor-pointer z-10"
                             />
                             <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-3xl mb-2">add_photo_alternate</span>
                             <span className="text-xs text-outline">{variant.files?.length > 0 ? `${variant.files.length} files selected` : 'Click or Drag images here'}</span>
                             <span className="text-[9px] uppercase tracking-widest text-outline/40 mt-1">PNG, JPG up to 10MB</span>
                           </div>
                           {variant.files?.length > 0 && (
                             <div className="flex flex-wrap gap-2 mt-2">
                               {variant.files.map((file, i) => (
                                 <div key={i} className="aspect-[3/4] w-12 bg-surface-container border border-outline-variant/20 overflow-hidden text-[8px] flex flex-col items-center justify-center p-1 text-center text-outline truncate" title={file.name}>
                                    <span className="material-symbols-outlined mb-1 text-[16px]">image</span>
                                    <span className="w-full truncate">{file.name}</span>
                                 </div>
                               ))}
                             </div>
                           )}
                         </div>
                     </div>
                 </div>
             ))}
          </div>

          <div className="flex justify-end pt-8 border-t border-outline-variant/20">
              <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-primary hover:bg-primary-dim text-on-primary px-10 py-5 text-[10px] uppercase tracking-[0.2em] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
              >
                  {loading && <span className="material-symbols-outlined animate-spin text-sm">refresh</span>}
                  {loading ? 'Transmitting Database Sequence...' : 'Create Master Product'}
              </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
