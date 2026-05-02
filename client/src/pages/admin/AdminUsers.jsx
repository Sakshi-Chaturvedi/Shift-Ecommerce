import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import ResponsiveTable from '../../components/admin/ResponsiveTable';
import { useStore } from '../../context/StoreContext';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const { user: currentUser } = useStore();

  // Confirmation Modal State
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'danger'
  });

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.users);
      } else {
        setError(res.data.message || 'Failed to fetch users');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error fetching users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateRole = (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    setConfirmConfig({
      isOpen: true,
      title: 'Update User Role',
      message: `Are you sure you want to ${newRole === 'admin' ? 'promote this user to admin' : 'remove admin privileges'}?`,
      type: 'info',
      onConfirm: async () => {
        setProcessingId(userId);
        try {
          const res = await api.patch(`/admin/user/${userId}/role`, { role: newRole });
          if (res.data.success) {
             setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
             toast.success(`User role updated to ${newRole}`);
             setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          }
        } catch (err) {
          toast.error(err.response?.data?.message || 'Error updating role');
        } finally {
          setProcessingId(null);
        }
      }
    });
  };

  const handleToggleStatus = (userId, currentStatus) => {
    const action = currentStatus === 'active' ? 'block' : 'unblock';
    setConfirmConfig({
      isOpen: true,
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      message: `Are you sure you want to ${action} this user?`,
      type: action === 'block' ? 'danger' : 'info',
      onConfirm: async () => {
        setProcessingId(userId);
        try {
          const res = await api.patch(`/admin/user/${userId}/status`);
          if (res.data.success) {
             const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
             setUsers(prev => prev.map(u => u._id === userId ? { ...u, status: newStatus } : u));
             toast.success(`User ${action}ed successfully`);
             setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          }
        } catch (err) {
          toast.error(err.response?.data?.message || 'Error updating status');
        } finally {
          setProcessingId(null);
        }
      }
    });
  };

  const handleDeleteUser = (userId) => {
    setConfirmConfig({
      isOpen: true,
      title: 'Delete User Account',
      message: "CRITICAL: Are you sure you want to PERMANENTLY delete this user account? This action cannot be undone.",
      type: 'danger',
      onConfirm: async () => {
        setProcessingId(userId);
        try {
          const res = await api.delete(`/admin/user/${userId}`);
          if (res.data.success) {
             setUsers(prev => prev.filter(u => u._id !== userId));
             toast.success("User deleted successfully");
             setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          }
        } catch (err) {
          toast.error(err.response?.data?.message || 'Error deleting user');
        } finally {
          setProcessingId(null);
        }
      }
    });
  };

  const filteredUsers = users.filter(user => 
      (user.name && user.name.toLowerCase().includes(search.toLowerCase())) || 
      (user.email && user.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <div className="animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
         <div>
            <h2 className="font-headline text-2xl text-on-surface">User Directory</h2>
            <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Manage accounts and permissions</p>
         </div>
         <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
            <input 
               type="text" 
               placeholder="Search by name or email..." 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="pl-10 pr-4 py-2.5 bg-background border border-outline-variant/20 text-xs font-body outline-none focus:border-primary transition-all w-72 shadow-sm"
            />
         </div>
      </div>
      
      {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-on-surface">
             <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
             <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Loading Users...</p>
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
           data={filteredUsers}
           headers={[
              { label: "User Details", width: "w-[30%]" },
              { label: "Account Status", width: "w-[20%]" },
              { label: "Permissions", width: "w-[20%]" },
              { label: "Joined", width: "w-[15%]" },
              { label: "Actions", width: "w-[15%] text-right" }
           ]}
            renderRow={(user) => (
               <tr key={user._id} className={`hover:bg-surface-container-low/50 transition-colors align-middle border-b border-outline-variant/5 group ${user.status === 'blocked' ? 'opacity-60 bg-red-50/10' : ''}`}>
                  <td className="px-6 py-6">
                     <div className="flex items-center gap-4 min-h-[44px]">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-headline text-xs uppercase flex-shrink-0 shadow-sm border border-outline-variant/10 ${
                            user.role === 'admin' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                        }`}>
                           {user.name ? user.name.charAt(0) : 'U'}
                        </div>
                        <div className="flex flex-col justify-center overflow-hidden">
                            <span className="font-body font-semibold truncate max-w-[220px] text-sm text-on-surface leading-tight">{user.name}</span>
                            <span className="text-[10px] text-outline font-label uppercase tracking-wider mt-1 overflow-hidden text-ellipsis">{user.email}</span>
                        </div>
                     </div>
                  </td>
                  <td className="px-6 py-6">
                     <div className="flex items-center min-h-[44px]">
                        <span className={`inline-flex items-center gap-2 font-label text-[9px] tracking-[0.2em] px-3 py-1.5 uppercase font-bold rounded-sm border shadow-sm ${
                            user.status === 'blocked' 
                                ? 'bg-red-500/10 text-red-600 border-red-500/20' 
                                : 'bg-green-500/10 text-green-600 border-green-500/20'
                        }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'blocked' ? 'bg-red-600' : 'bg-green-600'}`}></span>
                            {user.status || 'active'}
                        </span>
                     </div>
                  </td>
                  <td className="px-6 py-6">
                     <div className="flex items-center min-h-[44px]">
                        <span className={`inline-flex items-center gap-2 font-label text-[9px] tracking-[0.2em] px-3 py-1.5 uppercase font-bold rounded-sm border shadow-sm ${
                            user.role === 'admin' 
                                ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' 
                                : 'bg-surface-container text-on-surface-variant border-outline-variant/20'
                        }`}>
                            {user.role === 'admin' && <span className="material-symbols-outlined text-[14px]">shield_person</span>}
                            {user.role || 'user'}
                        </span>
                     </div>
                  </td>
                  <td className="px-6 py-6 font-label text-[10px] tracking-widest text-outline uppercase">
                      <div className="flex items-center min-h-[44px]">
                         {new Date(user.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                      <div className="flex items-center justify-end gap-1 min-h-[44px]">
                        <button 
                          disabled={processingId === user._id || user._id === currentUser?._id}
                          onClick={() => handleUpdateRole(user._id, user.role)}
                          className={`p-2.5 rounded-full transition-all flex items-center justify-center ${user._id === currentUser?._id ? 'opacity-20 cursor-not-allowed' : user.role === 'admin' ? 'text-purple-600 hover:bg-purple-500/5' : 'text-outline hover:text-primary hover:bg-primary/5'}`} 
                          title={user.role === 'admin' ? "Revoke Admin" : "Promote to Admin"}
                        >
                           <span className="material-symbols-outlined text-[20px]">
                             {user.role === 'admin' ? 'person_remove' : 'verified_user'}
                           </span>
                        </button>
 
                        <button 
                          disabled={processingId === user._id || user._id === currentUser?._id}
                          onClick={() => handleToggleStatus(user._id, user.status)}
                          className={`p-2.5 rounded-full transition-all flex items-center justify-center ${user._id === currentUser?._id ? 'opacity-20 cursor-not-allowed' : user.status === 'blocked' ? 'text-green-600 hover:bg-green-500/5' : 'text-outline hover:text-red-500 hover:bg-red-500/5'}`} 
                          title={user.status === 'blocked' ? "Unblock User" : "Block User"}
                        >
                           <span className="material-symbols-outlined text-[20px]">
                             {user.status === 'blocked' ? 'lock_open' : 'block'}
                           </span>
                        </button>
 
                        <button 
                          disabled={processingId === user._id || user._id === currentUser?._id}
                          onClick={() => handleDeleteUser(user._id)}
                          className={`p-2.5 rounded-full transition-all flex items-center justify-center ${user._id === currentUser?._id ? 'opacity-20 cursor-not-allowed' : 'text-outline hover:text-red-600 hover:bg-red-600/5'}`} 
                          title="Delete User"
                        >
                           <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                        </button>
                      </div>
                  </td>
               </tr>
           )}
           renderCard={(user) => (
              <div className="space-y-4">
                 <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                       <div className={`w-10 h-10 rounded-full flex items-center justify-center font-headline text-sm uppercase ${
                           user.role === 'admin' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                       }`}>
                          {user.name ? user.name.charAt(0) : 'U'}
                       </div>
                       <div>
                          <p className="text-sm font-bold text-on-surface">{user.name}</p>
                          <p className="text-[10px] text-outline font-body leading-none mt-0.5">{user.email}</p>
                       </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                       <span className={`inline-flex items-center gap-1 font-label text-[8px] tracking-widest px-2 py-0.5 uppercase rounded-sm border ${
                           user.status === 'blocked' ? 'bg-red-500/10 text-red-600 border-red-500/20' : 'bg-green-500/10 text-green-600 border-green-500/20'
                       }`}>
                          {user.status || 'active'}
                       </span>
                       <span className={`inline-flex items-center gap-1 font-label text-[8px] tracking-widest px-2 py-0.5 uppercase rounded-sm border ${
                           user.role === 'admin' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' : 'bg-surface-container text-on-surface-variant border-outline-variant/20'
                       }`}>
                          {user.role}
                       </span>
                    </div>
                 </div>
                 
                 <div className="flex items-center justify-between py-2 border-t border-outline-variant/5">
                    <span className="text-[10px] text-outline font-label uppercase tracking-widest">Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                    <div className="flex gap-1">
                       <button 
                          disabled={processingId === user._id || user._id === currentUser?._id}
                          onClick={() => handleUpdateRole(user._id, user.role)}
                          className="p-2 text-outline"
                       >
                          <span className="material-symbols-outlined text-lg">{user.role === 'admin' ? 'person_remove' : 'verified_user'}</span>
                       </button>
                       <button 
                          disabled={processingId === user._id || user._id === currentUser?._id}
                          onClick={() => handleToggleStatus(user._id, user.status)}
                          className="p-2 text-outline"
                       >
                          <span className="material-symbols-outlined text-lg">{user.status === 'blocked' ? 'lock_open' : 'block'}</span>
                       </button>
                       <button 
                          disabled={processingId === user._id || user._id === currentUser?._id}
                          onClick={() => handleDeleteUser(user._id)}
                          className="p-2 text-outline"
                       >
                          <span className="material-symbols-outlined text-lg">delete</span>
                       </button>
                    </div>
                 </div>
              </div>
           )}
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
      isLoading={processingId !== null}
    />
    </>
  );
}
