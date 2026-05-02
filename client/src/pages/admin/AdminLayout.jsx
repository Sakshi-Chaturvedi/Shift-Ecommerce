import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import logo from '../../assets/Logo.png';
import NotificationPanel from '../../components/admin/NotificationPanel';
import api from '../../services/api';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useStore();
  const [isNotificationsOpen, setIsNotificationsOpen] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  React.useEffect(() => {
    // Close sidebar on route change
    setIsSidebarOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    fetchUnreadCount();
    // Poll every 2 minutes for new notifications
    const interval = setInterval(fetchUnreadCount, 120000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/admin/notifications');
      if (res.data.success) {
        setUnreadCount(res.data.unreadCount);
      }
    } catch (err) {
      console.error("Failed to fetch unread notifications", err);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: 'dashboard' },
    { name: 'Products', path: '/admin/products', icon: 'inventory_2' },

    { name: 'Orders', path: '/admin/orders', icon: 'local_shipping' },
    { name: 'Coupons', path: '/admin/coupons', icon: 'confirmation_number' },
    { name: 'Users', path: '/admin/users', icon: 'group' },
    { name: 'Review Videos', path: '/admin/reviews', icon: 'videocam' },
    { name: 'Audit Logs', path: '/admin/audit-logs', icon: 'history' },
  ];

  return (
    <div className="min-h-screen bg-surface-container-low text-on-background font-body flex overflow-x-hidden">
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[55] desktop:hidden backdrop-blur-sm transition-opacity animate-in fade-in"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`w-64 bg-background border-r border-outline-variant/20 flex flex-col fixed inset-y-0 left-0 z-[60] transform desktop:translate-x-0 transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}>
        <div className="p-6 pb-8 border-b border-outline-variant/10 relative">
          <Link to="/admin" className="block w-full flex justify-center">
             <img src={logo} alt="Shift Logo" className="h-6 object-contain grayscale opacity-80 hover:opacity-100 transition-opacity" />
          </Link>
          <div className="mt-6 flex flex-col items-center justify-center">
            <span className="font-label text-[10px] tracking-[0.2em] text-primary uppercase">Admin Portal</span>
          </div>
          
          {/* Mobile/Tablet Close Button */}
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="desktop:hidden absolute top-6 right-4 text-outline hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
             const isActive = location.pathname === item.path;
             return (
                 <Link
                   key={item.name}
                   to={item.path}
                   className={`flex items-center gap-4 px-4 py-3 rounded-none transition-colors duration-300 ${
                     isActive 
                       ? 'bg-primary/5 text-primary border-l-2 border-primary' 
                       : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                   }`}
                 >
                   <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                   <span className="font-label text-[11px] tracking-wider uppercase">{item.name}</span>
                 </Link>
             )
          })}
        </nav>

        <div className="p-4 border-t border-outline-variant/10 pb-8">
           <div className="flex items-center gap-3 mb-6 px-4">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary uppercase font-headline text-xs">
                 {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="flex flex-col overflow-hidden">
                 <span className="font-label text-[10px] uppercase text-on-surface truncate">{user?.name || 'Administrator'}</span>
                 <span className="text-[10px] text-outline truncate">{user?.email}</span>
              </div>
           </div>
           <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-3 text-red-500/80 hover:text-red-500 hover:bg-red-500/5 transition-colors duration-300"
           >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              <span className="font-label text-[11px] tracking-wider uppercase">Sign Out</span>
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 w-full desktop:ml-64 flex flex-col min-h-screen h-full bg-surface-container-low transition-all duration-300">
        <header className="bg-background border-b border-outline-variant/10 px-4 md:px-8 lg:px-10 py-5 flex items-center justify-between sticky top-0 z-40">
           <div className="flex items-center gap-4">
              {/* Hamburger Menu Toggle (Mobile & Tablet) */}
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="desktop:hidden w-10 h-10 flex items-center justify-center text-on-surface-variant hover:bg-surface-container rounded-sm transition-colors"
              >
                <span className="material-symbols-outlined text-[24px]">menu</span>
              </button>
              
              <h1 className="font-headline text-base md:text-lg desktop:text-xl text-on-surface capitalize truncate max-w-[150px] sm:max-w-[300px] desktop:max-w-none">
                 {location.pathname.split('/').pop() === 'admin' ? 'Dashboard' : location.pathname.split('/').pop().replace('-', ' ')}
              </h1>
           </div>

           <div className="flex items-center gap-2 md:gap-3 lg:gap-4 relative">
               <button 
                title="Notifications" 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full transition-colors relative ${
                  isNotificationsOpen ? 'bg-surface-container text-primary' : 'hover:bg-surface-container text-on-surface-variant'
                }`}
              >
                  <span className="material-symbols-outlined text-[20px]">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-background animate-pulse" />
                  )}
               </button>
               
               <NotificationPanel 
                  isOpen={isNotificationsOpen} 
                  onClose={() => setIsNotificationsOpen(false)} 
                  onMarkRead={() => setUnreadCount(0)}
               />

              <Link to="/" title="View Storefront" className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors text-on-surface-variant">
                 <span className="material-symbols-outlined text-[20px]">storefront</span>
              </Link>
           </div>
        </header>

        <div className="p-4 md:p-8 lg:p-10 flex-1 overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
