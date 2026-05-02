import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useStore } from './context/StoreContext';
import Home from './pages/Home';
import ShopAll from './pages/ShopAll';
import ProductDetail from './pages/ProductDetail';
import Auth from './pages/Auth';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import AccessoriesComingSoon from './pages/AccessoriesComingSoon';
import EarnCashback from './pages/EarnCashback';
import Reviews from './pages/Reviews';
import PrivacyPolicy from './pages/Legal';
import ScrollToTop from './components/ScrollToTop';
import TermsOfService from './pages/TermsPage';
import ShippingReturns from './pages/ShippingReturns';
import Contact from './pages/Contact';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ServerWakingOverlay from './components/ui/ServerWakingOverlay';

// Admin Components
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import AdminErrorBoundary from './components/AdminErrorBoundary';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminProductDetail from './pages/admin/AdminProductDetail';
import AdminAddProduct from './pages/admin/AdminAddProduct';
import AdminEditProduct from './pages/admin/AdminEditProduct';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminReviews from './pages/admin/AdminReviews';


const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoadingAuth } = useStore();
  if (isLoadingAuth) {
    return (
       <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
         <div className="flex flex-col items-center gap-4">
            <span className="material-symbols-outlined animate-spin text-4xl opacity-50">refresh</span>
            <p className="font-label text-[10px] tracking-widest uppercase text-outline">Verifying Authentication...</p>
         </div>
       </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/auth" />;
};

function App() {
  const [isServerWaking, setIsServerWaking] = React.useState(false);

  React.useEffect(() => {
    const handleWaking = () => setIsServerWaking(true);
    const handleReady = () => setIsServerWaking(false);

    window.addEventListener('app:server-waking', handleWaking);
    window.addEventListener('app:server-ready', handleReady);

    return () => {
      window.removeEventListener('app:server-waking', handleWaking);
      window.removeEventListener('app:server-ready', handleReady);
    };
  }, []);

  return (
    <Router>
      <ServerWakingOverlay isVisible={isServerWaking} />
      <ScrollToTop />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      <div className="w-full min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/shop" element={<ShopAll />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/product" element={<ProductDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/register" element={<Auth />} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/order-success" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/category/accessories" element={<AccessoriesComingSoon />} />
          <Route path="/earn-cashback" element={<EarnCashback />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/shipping-returns" element={<ShippingReturns />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminErrorBoundary>
              <ProtectedAdminRoute>
                <AdminLayout />
              </ProtectedAdminRoute>
            </AdminErrorBoundary>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminAddProduct />} />
            <Route path="products/:id" element={<AdminProductDetail />} />
            <Route path="products/:id/edit" element={<AdminEditProduct />} />

            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="audit-logs" element={<AdminAuditLogs />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
