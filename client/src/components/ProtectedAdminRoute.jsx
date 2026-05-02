import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/StoreContext';

const ProtectedAdminRoute = ({ children }) => {
  const { isAuthenticated, isLoadingAuth, user } = useAuth();
  
  if (isLoadingAuth) {
    return (
       <div className="min-h-screen flex items-center justify-center bg-background text-on-background">
         <div className="flex flex-col items-center gap-4">
            <span className="material-symbols-outlined animate-spin text-4xl opacity-50">refresh</span>
            <p className="font-label text-[10px] tracking-widest uppercase text-outline">Loading...</p>
         </div>
       </div>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
      return <Navigate to="/auth" />;
  }

  // If authenticated but NOT an admin, redirect to user homepage
  if (user && user.role !== 'admin') {
      return <Navigate to="/" />;
  }

  // If authenticated and is an admin, render the admin content
  return children;
};

export default ProtectedAdminRoute;
