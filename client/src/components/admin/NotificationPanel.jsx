import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function NotificationPanel({ isOpen, onClose, onMarkRead }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
        if (onMarkRead) onMarkRead(); // Clear badge on open
      }
    } catch (err) {
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.patch(`/admin/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-14 w-80 bg-background border border-outline-variant/20 shadow-2xl z-50 animate-fade-in">
      <div className="px-4 py-3 border-b border-outline-variant/10 flex justify-between items-center bg-surface-container-low">
        <h3 className="font-label text-[10px] uppercase tracking-widest text-on-surface">Recent Activity</h3>
        <button onClick={onClose} className="text-outline hover:text-on-surface transition-colors">
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="p-10 text-center opacity-50">
            <span className="material-symbols-outlined animate-spin text-xl mb-2">refresh</span>
            <p className="text-[10px] uppercase tracking-widest">Checking alerts...</p>
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-500">
            <p className="text-xs">{error}</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-10 text-center opacity-30">
            <span className="material-symbols-outlined text-3xl mb-2">notifications_off</span>
            <p className="font-label text-xs uppercase tracking-widest">Everything is quiet</p>
          </div>
        ) : (
          <div className="divide-y divide-outline-variant/10">
            {notifications.map((notif) => (
              <div 
                key={notif._id} 
                onClick={() => !notif.isRead && markAsRead(notif._id)}
                className={`p-4 hover:bg-surface-container transition-colors cursor-pointer group ${!notif.isRead ? 'bg-primary/[0.02]' : ''}`}
              >
                <div className="flex gap-4">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
                      notif.type === 'order' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' :
                      notif.type === 'user' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                      'bg-orange-500/10 text-orange-600 border-orange-500/20'
                   }`}>
                      <span className="material-symbols-outlined text-sm">
                        {notif.type === 'order' ? 'local_shipping' : notif.type === 'user' ? 'person' : 'info'}
                      </span>
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                         <p className={`text-xs font-medium truncate ${!notif.isRead ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                           {notif.title || 'System Update'}
                         </p>
                         {!notif.isRead && <span className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5" />}
                      </div>
                      <p className="text-[11px] text-outline mt-0.5 line-clamp-2 leading-relaxed">
                        {notif.message}
                      </p>
                      <p className="text-[9px] text-outline/60 mt-2 uppercase tracking-tight">
                        {new Date(notif.createdAt).toLocaleString(undefined, {
                          hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric'
                        })}
                      </p>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-outline-variant/10 bg-surface-container-low text-center">
        <Link 
          to="/admin/orders" 
          onClick={onClose}
          className="text-[10px] uppercase tracking-widest text-primary hover:underline font-medium"
        >
          View All Transactions
        </Link>
      </div>
    </div>
  );
}
