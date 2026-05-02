import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ResponsiveTable from '../../components/admin/ResponsiveTable';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [stockStatus, setStockStatus] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isDeletingOne, setIsDeletingOne] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const CATEGORIES = ['Men', 'Women', 'Unisex', 'Accessories'];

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
      setSelectedIds(products.map(p => p._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    setConfirmConfig({
      isOpen: true,
      title: 'Bulk Delete Products',
      message: `Are you sure you want to delete ${selectedIds.length} products? This action cannot be undone.`,
      type: 'danger',
      onConfirm: async () => {
        setIsBulkDeleting(true);
        try {
          const res = await api.delete('/admin/products/bulk', { data: { ids: selectedIds } });
          if (res.data.success) {
            setProducts(prev => prev.filter(p => !selectedIds.includes(p._id)));
            setSelectedIds([]);
            toast.success(res.data.message || 'Products deleted successfully');
          }
        } catch (err) {
          // Error handled by global interceptor if it's 5xx
          if (err.response?.status !== 500) {
            toast.error(err.response?.data?.message || err.message || 'Error performing bulk delete');
          }
        } finally {
          setIsBulkDeleting(false);
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleDeleteOne = (id, name) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Delete Product',
      message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      type: 'danger',
      onConfirm: async () => {
        setIsDeletingOne(id);
        try {
          const res = await api.delete(`/admin/product/${id}`);
          if (res.data.success) {
            setProducts(prev => prev.filter(p => p._id !== id));
            toast.success('Product deleted successfully');
          }
        } catch (err) {
          if (err.response?.status !== 500) {
             toast.error(err.response?.data?.message || err.message || 'Error deleting product');
          }
        } finally {
          setIsDeletingOne(null);
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleExportProducts = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const res = await api.get(`/admin/products/export`, {
        params: { search: debouncedSearch, category, brand, stockStatus },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `products_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Products exported successfully');
    } catch (err) {
      toast.error('Failed to export products');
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
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/admin/products`, {
            params: {
                search: debouncedSearch,
                category,
                brand,
                stockStatus
            }
        });
        if (res.data.success) {
          setProducts(res.data.products);
        } else {
          setError(res.data.message || 'Failed to fetch products');
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Error fetching products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [debouncedSearch, category, brand, stockStatus]);

  const calculateTotalStock = (product) => {
      if (!product.variants || product.variants.length === 0) return 0;
      return product.variants.reduce((total, variant) => {
          if (!variant.sizes) return total;
          return total + variant.sizes.reduce((sizeTotal, size) => sizeTotal + (size.stock || 0), 0);
      }, 0);
  };

  const getProductImage = (product) => {
      if (product.variants && product.variants.length > 0 && product.variants[0].images && product.variants[0].images.length > 0) {
          return product.variants[0].images[0].url;
      }
      return null;
  };

  const getProductPrice = (product) => {
      if (product.variants && product.variants.length > 0 && product.variants[0].price) {
          return product.variants[0].price;
      }
      return product.basePrice || 0;
  };

  return (
    <>
    <div className="animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
         <div>
            <h2 className="font-headline text-2xl text-on-surface">Products Management</h2>
            <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Manage your store inventory</p>
         </div>
         <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
               onClick={handleExportProducts}
               disabled={isExporting}
               className="px-4 py-2.5 border border-outline-variant/20 hover:bg-surface-container transition-all text-[10px] font-label tracking-widest uppercase flex items-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
               {isExporting ? (
                  <span className="material-symbols-outlined text-sm animate-spin">refresh</span>
               ) : (
                  <span className="material-symbols-outlined text-sm">download</span>
               )}
               {isExporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <div className="relative flex-1 md:w-64">
               <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
               <input 
                  type="text" 
                  placeholder="Search products, brand..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-outline-variant/20 focus:border-primary outline-none text-xs font-body transition-all"
               />
            </div>
            <button 
               onClick={() => navigate('/admin/products/new')}
               className="bg-primary text-on-primary px-5 py-2.5 font-label text-[10px] tracking-widest uppercase hover:bg-primary-dim transition-colors flex items-center gap-2 whitespace-nowrap"
            >
               <span className="material-symbols-outlined text-sm">add</span>
               New Product
            </button>
         </div>
      </div>

      <div className="bg-surface-container border border-outline-variant/20 p-4 mb-6 flex flex-col md:flex-row gap-4 items-center animate-fade-in text-on-surface">
         <div className="flex items-center gap-2 w-full md:w-auto">
             <span className="material-symbols-outlined text-outline text-sm">filter_alt</span>
             <span className="text-[10px] uppercase tracking-widest font-label hidden md:inline">Filters</span>
         </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full md:w-48 bg-background border border-outline-variant/30 px-3 py-2 text-xs focus:border-primary outline-none text-on-surface">
             <option value="">All Categories</option>
             {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
             ))}
          </select>
         <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Filter by Brand" className="w-full md:w-48 bg-background border border-outline-variant/30 px-3 py-2 text-xs focus:border-primary outline-none text-on-surface placeholder:text-outline/40" />
         <select value={stockStatus} onChange={(e) => setStockStatus(e.target.value)} className="w-full md:w-48 bg-background border border-outline-variant/30 px-3 py-2 text-xs focus:border-primary outline-none text-on-surface">
             <option value="">Any Stock Status</option>
             <option value="in_stock">In Stock</option>
             <option value="out_of_stock">Out of Stock</option>
         </select>
         {(category || brand || stockStatus) && (
            <button onClick={() => { setCategory(''); setBrand(''); setStockStatus(''); setSearch(''); }} className="text-[10px] uppercase font-label tracking-widest text-outline hover:text-red-400 transition-colors underline whitespace-nowrap md:ml-auto">
                Clear Filters
            </button>
         )}
      </div>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 text-on-surface">
           <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
           <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Loading Products...</p>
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
           data={products}
           headers={[
              { label: <input type="checkbox" checked={products.length > 0 && selectedIds.length === products.length} onChange={handleSelectAll} className="w-4 h-4 rounded border-outline-variant/30 text-primary focus:ring-primary/20 accent-primary cursor-pointer" />, width: "w-12 text-center" },
              { label: "Product", width: "w-[35%]" },
              { label: "Price", width: "w-[12%]" },
              { label: "Attributes", width: "w-[20%]" },
              { label: "Inventory", width: "w-[18%]" },
              { label: "Actions", width: "w-[15%] text-center" }
           ]}
           renderRow={(product) => {
              const totalStock = calculateTotalStock(product);
              const image = getProductImage(product);
              const price = getProductPrice(product);
              const variantCount = product.variants?.length || 0;

              return (
                  <tr 
                     key={product._id} 
                     className={`hover:bg-surface-container-low/50 transition-colors cursor-pointer align-middle border-b border-outline-variant/5 group ${selectedIds.includes(product._id) ? 'bg-primary/5' : ''}`}
                     onClick={() => navigate(`/admin/products/${product._id}`)}
                  >
                     <td className="px-6 py-5 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center min-h-[56px]">
                           <input 
                              type="checkbox" 
                              checked={selectedIds.includes(product._id)}
                              onChange={() => handleSelectOne(product._id)}
                              className="w-4 h-4 rounded border-outline-variant/30 text-primary focus:ring-primary/20 accent-primary cursor-pointer shadow-sm"
                           />
                        </div>
                     </td>
                     <td className="px-6 py-5">
                        <div className="flex items-center gap-4 min-h-[56px] overflow-hidden">
                           <div className="w-12 h-14 bg-surface-container flex items-center justify-center overflow-hidden flex-shrink-0 rounded-sm border border-outline-variant/10 shadow-sm">
                              {image ? (
                                 <img src={image} alt={product.name} className="w-full h-full object-cover" />
                              ) : (
                                 <span className="material-symbols-outlined text-outline/20">image</span>
                              )}
                           </div>
                           <div className="flex flex-col justify-center overflow-hidden">
                               <span className="font-body font-semibold truncate text-sm text-on-surface mb-0.5" title={product.name}>{product.name}</span>
                               <span className="text-[10px] uppercase tracking-widest text-outline font-medium">{product.brand}</span>
                           </div>
                        </div>
                     </td>
                     <td className="px-6 py-5">
                        <div className="flex flex-col justify-center min-h-[56px]">
                           <span className="font-headline text-sm font-bold text-on-surface">₹{price?.toLocaleString('en-IN')}</span>
                           <span className="text-[10px] text-outline uppercase tracking-tighter mt-1">Market Price</span>
                        </div>
                     </td>
                     <td className="px-6 py-5">
                        <div className="flex flex-col justify-center min-h-[56px] gap-1.5">
                           <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-label text-on-surface-variant">
                              <span className="material-symbols-outlined text-[16px] text-outline">category</span>
                              {product.category || 'Uncategorized'}
                           </div>
                           {variantCount > 0 && (
                              <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-sm w-fit mt-0.5 shadow-sm">
                                 {variantCount} CONFIGS
                              </span>
                           )}
                        </div>
                     </td>
                     <td className="px-6 py-5">
                        <div className="flex items-center min-h-[56px]">
                           <span className={`inline-flex items-center gap-2 font-label text-[9px] tracking-[0.15em] px-3 py-1.5 uppercase font-bold rounded-sm border shadow-sm ${
                               totalStock > 10 ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                               totalStock > 0 ? 'bg-orange-500/10 text-orange-600 border-orange-500/20' : 
                               'bg-red-500/10 text-red-600 border-red-500/20 animate-pulse'
                           }`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                              {totalStock} UNITS
                           </span>
                        </div>
                     </td>
                     <td className="px-6 py-5 text-center" onClick={(e) => e.stopPropagation()}>
                         <div className="flex items-center justify-center gap-1 min-h-[56px]">
                             <button 
                               onClick={() => navigate(`/admin/products/${product._id}`)}
                               className="text-outline hover:text-primary hover:bg-primary/5 p-2.5 rounded-full transition-all" 
                               title="Edit Product"
                             >
                                <span className="material-symbols-outlined text-[20px]">edit_square</span>
                             </button>
                             <button 
                               onClick={() => handleDeleteOne(product._id, product.name)}
                               className="text-outline hover:text-red-500 hover:bg-red-500/5 p-2.5 rounded-full transition-all" 
                               title="Delete Product"
                             >
                                <span className="material-symbols-outlined text-[20px]">delete_forever</span>
                             </button>
                         </div>
                     </td>
                  </tr>
              );
           }}
           renderCard={(product) => {
              const totalStock = calculateTotalStock(product);
              const image = getProductImage(product);
              const price = getProductPrice(product);

              return (
                 <div className="space-y-4">
                    <div className="flex gap-4">
                       <div className="w-20 h-24 bg-surface-container flex-shrink-0 border border-outline-variant/10 rounded-sm overflow-hidden">
                          {image ? (
                             <img src={image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                             <div className="w-full h-full flex items-center justify-center">
                                <span className="material-symbols-outlined text-outline/30">image</span>
                             </div>
                          )}
                       </div>
                       <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                             <h4 className="font-bold text-sm text-on-surface line-clamp-2">{product.name}</h4>
                             <input 
                                type="checkbox" 
                                checked={selectedIds.includes(product._id)}
                                onChange={(e) => { e.stopPropagation(); handleSelectOne(product._id); }}
                                className="w-4 h-4 rounded border-outline-variant/30 text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                             />
                          </div>
                          <p className="text-[10px] uppercase tracking-widest text-outline mt-1">{product.brand} | {product.category || 'Uncategorized'}</p>
                          <p className="text-sm font-bold text-primary mt-2">₹{price?.toLocaleString('en-IN')}</p>
                       </div>
                    </div>

                    <div className="flex items-center justify-between py-2 border-t border-outline-variant/5">
                       <span className={`inline-flex items-center gap-1 font-label text-[9px] tracking-widest px-2 py-1 uppercase rounded-sm border ${
                           totalStock > 10 ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                           totalStock > 0 ? 'bg-orange-500/10 text-orange-600 border-orange-500/20' : 
                           'bg-red-500/10 text-red-600 border-red-500/20'
                       }`}>
                          {totalStock} in stock
                       </span>
                       <div className="flex gap-2">
                          <button 
                             onClick={(e) => { e.stopPropagation(); navigate(`/admin/products/${product._id}`); }}
                             className="p-2 text-outline hover:text-primary"
                          >
                             <span className="material-symbols-outlined text-lg">edit</span>
                          </button>
                          <button 
                             onClick={(e) => { e.stopPropagation(); handleDeleteOne(product._id, product.name); }}
                             className="p-2 text-outline hover:text-red-500"
                          >
                             <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                       </div>
                    </div>
                 </div>
              );
           }}
        />
      )}
    </div>
    <ConfirmationModal
      isOpen={confirmConfig.isOpen}
      onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
      onConfirm={confirmConfig.onConfirm}
      title={confirmConfig.title}
      message={confirmConfig.message}
      type={confirmConfig.type}
      isLoading={isBulkDeleting || isDeletingOne !== null}
    />
    </>
  );
}
