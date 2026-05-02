import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import api from '../../services/api';

export default function AdminProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  
  const [showAddVariantModal, setShowAddVariantModal] = useState(false);
  const [isAddingVariant, setIsAddingVariant] = useState(false);
  const [variantError, setVariantError] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [uploadingVariantId, setUploadingVariantId] = useState(null);
  const [imageUploadError, setImageUploadError] = useState(null);

  const [newVariant, setNewVariant] = useState({
    colorName: '',
    colorCode: '#000000',
    sku: '',
    price: '',
    sizes: [{ size: 'S', stock: 0 }, { size: 'M', stock: 0 }, { size: 'L', stock: 0 }, { size: 'XL', stock: 0 }]
  });

  const handleDeleteProduct = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await api.delete(`/admin/product/${id}`);
      if (res.data.success) {
        toast.success("Product deleted successfully");
        navigate('/admin/products');
      } else {
        const msg = res.data.message || 'Failed to delete product';
        setDeleteError(msg);
        toast.error(msg);
        setIsDeleting(false);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error deleting product';
      setDeleteError(msg);
      toast.error(msg);
      setIsDeleting(false);
    }
  };

  const fetchProductDetails = async () => {
    try {
      const res = await api.get(`/product/${id}`);
      if (res.data.success) {
        setProduct(res.data.product);
      } else {
        setError(res.data.message || 'Failed to load product');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error fetching product');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchProductDetails();
  }, [id, location.key]);

  const handleVariantChange = (field, value) => {
    setNewVariant(prev => ({ ...prev, [field]: value }));
  };

  const handleSizeStockChange = (sizeIndex, stock) => {
    const updatedSizes = [...newVariant.sizes];
    updatedSizes[sizeIndex].stock = parseInt(stock) || 0;
    handleVariantChange('sizes', updatedSizes);
  };

  const handleFileSelect = (e) => {
    setSelectedFiles(Array.from(e.target.files));
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    setIsAddingVariant(true);
    setVariantError(null);
    setUploadProgress(0);

    try {
      let images = [];
      // 1. Upload Images if any
      if (selectedFiles.length > 0) {
        const uploadData = new FormData();
        selectedFiles.forEach(file => uploadData.append('images', file));
        
        const uploadRes = await api.post('/upload', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });

        if (uploadRes.data.success) {
          images = uploadRes.data.images.map(img => ({
            public_id: img.public_id,
            url: img.url
          }));
        } else {
          throw new Error(uploadRes.data.message || 'Image upload failed');
        }
      }

      // 2. Submit Variant Data
      const variantPayload = {
        ...newVariant,
        price: newVariant.price || undefined, // Backend schema handles omission
        images
      };

      const res = await api.post(`/admin/product/${id}/variant`, variantPayload);

      if (res.data.success) {
        toast.success("Variant added successfully");
        setShowAddVariantModal(false);
        setNewVariant({
          colorName: '',
          colorCode: '#000000',
          sku: '',
          price: '',
          sizes: [{ size: 'S', stock: 0 }, { size: 'M', stock: 0 }, { size: 'L', stock: 0 }, { size: 'XL', stock: 0 }]
        });
        setSelectedFiles([]);
        fetchProductDetails(); // Refresh UI
      } else {
        const msg = res.data.message || 'Failed to add variant';
        setVariantError(msg);
        toast.error(msg);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'An error occurred';
      setVariantError(msg);
      toast.error(msg);
    } finally {
      setIsAddingVariant(false);
    }
  };

  const handleVariantImageUpload = async (files, variantId) => {
    if (!files || files.length === 0) return;
    
    setUploadingVariantId(variantId);
    setImageUploadError(null);

    const formData = new FormData();
    formData.append('productId', id);
    formData.append('variantId', variantId);
    Array.from(files).forEach(file => formData.append('images', file));

    try {
      const res = await api.post('/upload/product-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        fetchProductDetails(); // Refresh UI to show new images
      } else {
        setImageUploadError(res.data.message || 'Failed to upload images');
      }
    } catch (err) {
      setImageUploadError(err.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setUploadingVariantId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-on-surface">
         <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
         <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Loading Details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-red-500">
         <span className="material-symbols-outlined text-4xl mb-4 opacity-50">error</span>
         <p className="font-label text-xs tracking-[0.2em] uppercase text-red-500/80">{error || 'Product not found'}</p>
         <div className="flex gap-4 mt-6">
             <button onClick={() => window.location.reload()} className="text-xs uppercase tracking-widest border border-red-500/30 px-4 py-2 hover:bg-red-500/10">Retry</button>
             <button onClick={() => navigate('/admin/products')} className="text-xs uppercase tracking-widest border border-outline/30 text-outline px-4 py-2 hover:bg-outline/10">Back to List</button>
         </div>
      </div>
    );
  }

  const totalStock = product.variants?.reduce((total, variant) => {
      if (!variant.sizes) return total;
      return total + variant.sizes.reduce((sizeTotal, size) => sizeTotal + (size.stock || 0), 0);
  }, 0) || 0;

  const totalReviews = product.numOfReviews || 0;
  const avgRating = product.ratings || 0;

  return (
    <div className="animate-fade-in-up pb-20">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin/products')} className="w-10 h-10 border border-outline-variant/20 hover:border-primary flex items-center justify-center transition-colors">
               <span className="material-symbols-outlined text-[16px] text-on-surface">arrow_back</span>
            </button>
            <div>
               <h2 className="font-headline text-2xl text-on-surface flex items-center gap-3">
                  Product Details
                  <span className="font-body text-xs text-outline font-normal px-2 py-0.5 border border-outline-variant/30 rounded-sm">ID: {product._id}</span>
               </h2>
            </div>
         </div>
         <div className="flex items-center gap-3">
             <button 
                onClick={() => navigate(`/admin/products/${product._id}/edit`)}
                className="bg-surface-container text-on-surface px-6 py-3 font-label text-[10px] tracking-widest uppercase hover:bg-surface-container-high transition-colors flex items-center gap-2 border border-outline-variant/20"
             >
                <span className="material-symbols-outlined text-sm">edit</span>
                Edit Product
             </button>
             <button 
                onClick={() => setShowDeleteModal(true)}
                disabled={isDeleting}
                className={`px-6 py-3 font-label text-[10px] tracking-widest uppercase flex items-center gap-2 border transition-colors ${
                  isDeleting 
                    ? 'bg-red-500/20 text-red-500/50 border-red-500/10 cursor-not-allowed' 
                    : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/20'
                }`}
             >
                {isDeleting ? (
                  <>
                    <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                    Deleting...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">delete</span>
                    Delete
                  </>
                )}
             </button>
         </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-background border border-outline-variant/20 p-8 max-w-md w-full animate-fade-in-up">
            <div className="flex flex-col items-center text-center">
              <span className="material-symbols-outlined text-red-500 text-5xl mb-4">warning</span>
              <h3 className="font-headline text-xl text-on-surface mb-2">Delete Product</h3>
              <p className="text-sm text-on-surface-variant mb-6">
                Are you sure you want to delete <span className="font-medium text-on-surface">{product.name}</span>? This action cannot be undone.
              </p>
              {deleteError && (
                <div className="w-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs p-3 mb-6 text-left">
                  {deleteError}
                </div>
              )}
              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="flex-1 border border-outline/30 text-outline px-4 py-3 text-xs uppercase tracking-widest hover:bg-outline/10 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteProduct}
                  disabled={isDeleting}
                  className="flex-1 bg-red-600 text-white px-4 py-3 text-xs uppercase tracking-widest hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                      Deleting...
                    </>
                  ) : (
                    'Confirm Delete'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         {/* Left Column: Basic Info & Metadata */}
         <div className="xl:col-span-1 space-y-8">
             <div className="bg-background border border-outline-variant/20 p-6">
                 <h3 className="font-label text-xs uppercase tracking-widest text-outline mb-6 border-b border-outline-variant/20 pb-4">Basic Information</h3>
                 
                 <div className="space-y-5 flex flex-col">
                     <div>
                         <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Product Name</span>
                         <span className="font-medium text-lg text-on-surface">{product.name}</span>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                         <div>
                             <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Brand</span>
                             <span className="text-sm">{product.brand || 'N/A'}</span>
                         </div>
                         <div>
                             <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Category</span>
                             <span className="text-sm capitalize">{product.category}</span>
                         </div>
                         <div>
                             <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Gender</span>
                             <span className="text-sm uppercase tracking-wider">{product.gender}</span>
                         </div>
                         <div>
                             <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Base Price</span>
                             <span className="text-sm font-medium">₹{product.basePrice?.toLocaleString('en-IN') || 0}</span>
                         </div>
                     </div>
                     <div>
                         <span className="text-[10px] uppercase text-outline tracking-wider block mb-1 mt-2">Description</span>
                         <p className="text-xs text-on-surface-variant font-light leading-relaxed">{product.description}</p>
                     </div>
                 </div>
             </div>

             {/* Inventory & Meta Summary */}
             <div className="bg-background border border-outline-variant/20 p-6">
                 <h3 className="font-label text-xs uppercase tracking-widest text-outline mb-6 border-b border-outline-variant/20 pb-4">Status Overview</h3>
                 <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                     <div>
                         <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Total Stock</span>
                         <span className={`text-xl font-headline ${totalStock > 0 ? 'text-green-500' : 'text-red-500'}`}>{totalStock}</span>
                     </div>
                     <div>
                         <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Variants Array</span>
                         <span className="text-xl font-headline">{product.variants?.length || 0}</span>
                     </div>
                     <div>
                         <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Review Rating</span>
                         <span className="text-xl font-headline flex items-center gap-1">
                            {avgRating.toFixed(1)} 
                            <span className="material-symbols-outlined text-[16px] text-primary" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                         </span>
                     </div>
                     <div>
                         <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Total Reviews</span>
                         <span className="text-xl font-headline">{totalReviews}</span>
                     </div>
                 </div>
                 <div className="mt-8 pt-6 border-t border-outline-variant/10">
                     <span className="text-[10px] uppercase text-outline tracking-wider block mb-1">Database Creation</span>
                     <span className="text-xs text-on-surface-variant">{new Date(product.createdAt).toLocaleString()}</span>
                 </div>
             </div>
         </div>

         {/* Right Column: Variants Map */}
         <div className="xl:col-span-2 space-y-8">
             <div className="flex items-center justify-between mb-4">
                 <h3 className="font-headline text-xl text-on-surface">Variant Architecture ({product.variants?.length || 0})</h3>
                 <button 
                   onClick={() => setShowAddVariantModal(true)}
                   className="text-primary text-[10px] tracking-widest uppercase hover:underline flex items-center gap-1"
                 >
                    <span className="material-symbols-outlined text-[14px]">add_circle</span> Add Variant
                 </button>
             </div>

             {/* Add Variant Modal */}
             {showAddVariantModal && (
               <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                 <div className="bg-background border border-outline-variant/20 p-8 max-w-2xl w-full my-8 animate-fade-in-up">
                   <div className="flex items-center justify-between mb-8 border-b border-outline-variant/20 pb-4">
                     <h3 className="font-label text-xs uppercase tracking-widest text-outline">Configure New Variant</h3>
                     <button onClick={() => setShowAddVariantModal(false)} className="text-outline hover:text-on-surface transition-colors">
                       <span className="material-symbols-outlined">close</span>
                     </button>
                   </div>

                   <form onSubmit={handleAddVariant} className="space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-1.5">
                         <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Color Name</label>
                         <input 
                           type="text"
                           required
                           placeholder="e.g. Jet Black"
                           value={newVariant.colorName}
                           onChange={(e) => handleVariantChange('colorName', e.target.value)}
                           className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors text-sm"
                         />
                       </div>
                       <div className="space-y-1.5">
                         <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Color Hex Code</label>
                         <div className="flex gap-3">
                           <input 
                             type="color"
                             value={newVariant.colorCode}
                             onChange={(e) => handleVariantChange('colorCode', e.target.value)}
                             className="w-8 h-8 rounded-full border-none p-0 cursor-pointer overflow-hidden bg-transparent"
                           />
                           <input 
                             type="text"
                             required
                             placeholder="#000000"
                             value={newVariant.colorCode}
                             onChange={(e) => handleVariantChange('colorCode', e.target.value)}
                             className="flex-1 bg-transparent border-b border-outline-variant/30 py-1 text-on-surface focus:outline-none focus:border-primary transition-colors text-sm font-mono uppercase"
                           />
                         </div>
                       </div>
                       <div className="space-y-1.5">
                         <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">SKU (Stock Keeping Unit)</label>
                         <input 
                           type="text"
                           required
                           placeholder="e.g. TEE-BLK-S"
                           value={newVariant.sku}
                           onChange={(e) => handleVariantChange('sku', e.target.value)}
                           className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors text-sm"
                         />
                       </div>
                       <div className="space-y-1.5">
                         <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Variant Price (Optional, ₹)</label>
                         <input 
                           type="number"
                           min="0"
                           placeholder={`Defaults to ₹${product.basePrice}`}
                           value={newVariant.price}
                           onChange={(e) => handleVariantChange('price', e.target.value)}
                           className="w-full bg-transparent border-b border-outline-variant/30 py-2 text-on-surface focus:outline-none focus:border-primary transition-colors text-sm"
                         />
                       </div>
                     </div>

                     {/* Size & Stock Distribution */}
                     <div className="space-y-4">
                       <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Size & Stock Distribution</label>
                       <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                         {newVariant.sizes.map((sizeObj, idx) => (
                           <div key={idx} className="bg-surface-container-lowest border border-outline-variant/20 p-3 flex flex-col items-center gap-2">
                             <span className="text-xs font-bold text-outline">{sizeObj.size}</span>
                             <input 
                               type="number"
                               min="0"
                               required
                               value={sizeObj.stock}
                               onChange={(e) => handleSizeStockChange(idx, e.target.value)}
                               className="w-full text-center bg-transparent border-none text-on-surface focus:outline-none text-sm font-medium"
                             />
                             <span className="text-[8px] uppercase tracking-tighter text-outline/50 font-label">Stock Units</span>
                           </div>
                         ))}
                       </div>
                     </div>

                     {/* Image Upload UI */}
                     <div className="space-y-4">
                       <label className="text-[10px] uppercase text-outline tracking-wider block font-medium">Variant Media (Images)</label>
                       <div className="border border-outline-variant/30 border-dashed p-6 flex flex-col items-center justify-center bg-surface-container-lowest group cursor-pointer relative overflow-hidden">
                         <input 
                           type="file"
                           multiple
                           accept="image/*"
                           onChange={handleFileSelect}
                           className="absolute inset-0 opacity-0 cursor-pointer z-10"
                         />
                         <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-3xl mb-2">add_photo_alternate</span>
                         <span className="text-xs text-outline">{selectedFiles.length > 0 ? `${selectedFiles.length} files selected` : 'Click or Drag images here'}</span>
                         <span className="text-[9px] uppercase tracking-widest text-outline/40 mt-1">PNG, JPG up to 10MB</span>
                       </div>
                       {selectedFiles.length > 0 && (
                         <div className="flex flex-wrap gap-2 mt-2">
                           {selectedFiles.map((file, i) => (
                             <div key={i} className="aspect-[3/4] w-12 bg-surface-container border border-outline-variant/20 overflow-hidden text-[8px] flex items-center justify-center p-1 text-center text-outline truncate">
                               {file.name}
                             </div>
                           ))}
                         </div>
                       )}
                     </div>

                     {variantError && (
                       <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] uppercase tracking-widest p-4 flex items-center gap-3">
                         <span className="material-symbols-outlined text-sm">error</span>
                         {variantError}
                       </div>
                     )}

                     {/* Interaction Actions */}
                     <div className="flex flex-col gap-6">
                       {isAddingVariant && (
                         <div className="space-y-1.5">
                           <div className="flex justify-between items-center text-[10px] uppercase text-primary tracking-widest font-medium">
                             <span>{uploadProgress < 100 ? 'Uploading Media...' : 'Finalizing Record...'}</span>
                             <span>{uploadProgress}%</span>
                           </div>
                           <div className="w-full bg-surface-container h-1 overflow-hidden">
                             <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                           </div>
                         </div>
                       )}
                       
                       <div className="flex gap-4">
                         <button 
                           type="button"
                           onClick={() => setShowAddVariantModal(false)}
                           className="flex-1 px-8 py-3 font-label text-[10px] tracking-widest uppercase border border-outline-variant/30 text-outline hover:bg-outline/5 transition-colors disabled:opacity-50"
                           disabled={isAddingVariant}
                         >
                           Cancel
                         </button>
                         <button 
                           type="submit"
                           className="flex-1 bg-primary text-on-primary px-8 py-3 font-label text-[10px] tracking-widest uppercase hover:bg-primary-dim transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-70 disabled:grayscale"
                           disabled={isAddingVariant}
                         >
                           {isAddingVariant ? (
                              <>
                                <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
                                Creating...
                              </>
                           ) : (
                              <>
                                <span className="material-symbols-outlined text-sm">inventory_2</span>
                                Create Variant
                              </>
                           )}
                         </button>
                       </div>
                     </div>
                   </form>
                 </div>
               </div>
             )}

             {product.variants?.map((variant, index) => {
                 const variantStock = variant.sizes?.reduce((sum, size) => sum + (size.stock || 0), 0) || 0;
                 return (
                     <div key={variant._id || index} className="bg-background border border-outline-variant/20 overflow-hidden relative">
                         {/* Variant Header */}
                         <div className="bg-surface-container-low px-6 py-4 flex flex-wrap items-center justify-between border-b border-outline-variant/20 gap-4">
                             <div className="flex items-center gap-4">
                                 <div className="w-6 h-6 rounded-full ring-2 ring-outline/20" style={{ backgroundColor: variant.colorCode || variant.colorName }}></div>
                                 <h4 className="font-medium text-on-surface flex items-center gap-3">
                                     {variant.colorName} Variant
                                     <span className="text-[9px] uppercase tracking-widest text-outline px-2 border border-outline-variant/30 rounded-sm">SKU: {variant.sku || 'N/A'}</span>
                                 </h4>
                             </div>
                             <div className="flex items-center gap-6">
                                 <div className="flex flex-col items-end">
                                    <span className="text-[9px] uppercase tracking-widest text-outline">Variant Price</span>
                                    <span className="font-medium">₹{(variant.price || product.basePrice || 0).toLocaleString('en-IN')}</span>
                                 </div>
                                 <div className="flex flex-col items-end">
                                    <span className="text-[9px] uppercase tracking-widest text-outline">Stock</span>
                                    <span className={`font-medium ${variantStock > 0 ? 'text-green-500' : 'text-red-500'}`}>{variantStock} Units</span>
                                 </div>
                             </div>
                         </div>

                         <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                              {/* Sizes & Stock */}
                              <div>
                                  <h5 className="text-[10px] uppercase text-outline tracking-widest mb-4">Size Distribution</h5>
                                  {variant.sizes && variant.sizes.length > 0 ? (
                                      <div className="space-y-3">
                                          {variant.sizes.map((sizeObj, idx) => (
                                              <div key={idx} className="flex items-center justify-between bg-surface-container-lowest p-3 border border-outline-variant/20">
                                                  <span className="font-medium inline-block w-8">{sizeObj.size}</span>
                                                  <div className="flex-1 px-4">
                                                      <div className="w-full bg-surface-container h-1.5 overflow-hidden">
                                                          <div className={`h-full ${sizeObj.stock > 10 ? 'bg-green-500' : sizeObj.stock > 0 ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${Math.min(100, (sizeObj.stock/20)*100)}%` }}></div>
                                                      </div>
                                                  </div>
                                                  <span className="text-xs text-outline text-right w-12">{sizeObj.stock || 0}</span>
                                              </div>
                                          ))}
                                      </div>
                                  ) : (
                                      <p className="text-xs text-outline italic">No sizes mapped.</p>
                                  )}
                              </div>

                              {/* Images */}
                              <div>
                               <h5 className="text-[10px] uppercase text-outline tracking-widest mb-4 flex justify-between items-center">
                                  Media Gallery
                                  <label className="text-primary hover:underline cursor-pointer lowercase tracking-normal flex items-center gap-1">
                                     {uploadingVariantId === variant._id ? (
                                       <>
                                         <span className="material-symbols-outlined text-xs animate-spin">refresh</span>
                                         uploading...
                                       </>
                                     ) : (
                                       <>
                                         <input 
                                           type="file" 
                                           multiple 
                                           accept="image/*" 
                                           className="hidden" 
                                           onChange={(e) => handleVariantImageUpload(e.target.files, variant._id)}
                                         />
                                         upload media
                                       </>
                                     )}
                                  </label>
                               </h5>
                               {imageUploadError && uploadingVariantId === null && (
                                   <p className="text-[10px] text-red-500 mb-2 truncate">{imageUploadError}</p>
                               )}
                               {variant.images && variant.images.length > 0 ? (
                                      <div className="grid grid-cols-3 gap-2">
                                          {variant.images.map((img, idx) => (
                                              <div key={img._id || idx} className="aspect-[3/4] bg-surface-container overflow-hidden border border-outline-variant/10 relative group">
                                                  <img src={img.url} alt={`Variant ${variant.colorName} ${idx}`} className="w-full h-full object-cover" />
                                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                      <span className="material-symbols-outlined text-white text-sm cursor-pointer hover:text-red-400">delete</span>
                                                  </div>
                                              </div>
                                          ))}
                                      </div>
                                  ) : (
                                      <div className="aspect-[3/4] w-24 bg-surface-container flex flex-col items-center justify-center border border-outline-variant/20 border-dashed text-outline/50">
                                           <span className="material-symbols-outlined mb-2">image</span>
                                           <span className="text-[9px] uppercase tracking-widest">No Media</span>
                                      </div>
                                  )}
                              </div>
                         </div>
                     </div>
                 );
             })}

             {(!product.variants || product.variants.length === 0) && (
                 <div className="bg-background border border-outline-variant/20 p-12 flex flex-col items-center justify-center text-outline">
                     <span className="material-symbols-outlined text-4xl mb-4 opacity-30">style</span>
                     <p className="font-label text-xs tracking-[0.2em] uppercase">No variant records found.</p>
                     <p className="text-xs mt-2 opacity-50">Create variants to structure the product options.</p>
                 </div>
             )}
         </div>
      </div>
    </div>
  );
}
