import React from 'react';
import { useNavigate } from 'react-router-dom';

const AuthPromptModal = ({ isOpen, onClose, type = 'cart' }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const content = {
    cart: {
      title: "Your Shopping Bag",
      message: "Sign in to view your shopping bag and continue your premium experience.",
      icon: "shopping_bag",
      action: "Sign In to View Bag"
    },
    wishlist: {
      title: "Your Favourites",
      message: "Sign in to save your favourites and curate your personal collection.",
      icon: "favorite",
      action: "Sign In to Save"
    }
  };

  const activeContent = content[type] || content.cart;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[8px] animate-in fade-in duration-500"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-lg bg-[#faf9f7] dark:bg-stone-950 border-t sm:border border-outline/10 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-4 sm:zoom-in-95 duration-500 ease-out">
        <div className="p-8 sm:p-10 pt-12 sm:pt-10 flex flex-col items-center text-center">
          {/* Decorative Icon */}
          <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mb-8 animate-in zoom-in-50 duration-700 delay-150">
            <span className="material-symbols-outlined text-primary text-3xl">
              {activeContent.icon}
            </span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-headline text-on-background mb-4 tracking-tight">
            {activeContent.title}
          </h3>
          
          <p className="text-sm font-body text-on-surface-variant leading-relaxed max-w-[280px] sm:max-w-xs mb-10 opacity-80">
            {activeContent.message}
          </p>

          <div className="w-full space-y-3">
            <button
              onClick={() => {
                onClose();
                navigate('/auth');
              }}
              className="w-full py-4 bg-primary text-on-primary text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] rounded-full sm:rounded-xl shadow-lg hover:bg-primary-dim active:scale-[0.98] transition-all duration-300"
            >
              {activeContent.action}
            </button>
            <button
              onClick={onClose}
              className="w-full py-4 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-outline hover:text-on-background transition-colors duration-300"
            >
              Maybe Later
            </button>
          </div>
        </div>

        {/* Small handle indicator for mobile bottom sheet feel */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1 bg-outline/10 rounded-full sm:hidden" />
      </div>
    </div>
  );
};

export default AuthPromptModal;
