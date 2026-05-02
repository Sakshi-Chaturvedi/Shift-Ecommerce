import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ResponsiveTable from '../../components/admin/ResponsiveTable';

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState({ 
    action: '', 
    entityType: '', 
    admin: '' 
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page,
        limit: 20,
        ...filters
      }).toString();
      
      const res = await api.get(`/admin/audit-logs?${queryParams}`);
      if (res.data.success) {
        setLogs(res.data.logs);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, filters]);

  const getActionColor = (action) => {
    if (action.includes('CREATE')) return 'bg-green-500/10 text-green-600 border-green-500/20';
    if (action.includes('DELETE')) return 'bg-red-500/10 text-red-600 border-red-500/20';
    if (action.includes('UPDATE') || action.includes('TOGGLE')) return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
    return 'bg-surface-container text-on-surface-variant border-outline-variant/20';
  };

  const getEntityIcon = (type) => {
    switch (type) {
        case 'PRODUCT': return 'inventory_2';
        case 'ORDER': return 'local_shipping';
        case 'USER': return 'group';
        case 'COUPON': return 'confirmation_number';
        case 'REVIEW': return 'rate_review';
        default: return 'history';
    }
  };

  const summarizeChanges = (log) => {
    if (!log.details) return 'No details recorded';
    const { oldStatus, newStatus, count, status, code, oldRole, newRole } = log.details;
    
    if (oldStatus !== undefined && newStatus !== undefined) {
        return <span className="flex items-center gap-1">
            <span className="opacity-60">{oldStatus}</span>
            <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
            <span className="font-bold">{newStatus}</span>
        </span>;
    }
    if (oldRole && newRole) {
        return <span className="flex items-center gap-1">
            <span className="opacity-60">{oldRole}</span>
            <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
            <span className="font-bold">{newRole}</span>
        </span>;
    }
    if (count !== undefined && status) {
        return `Batch updated ${count} items to ${status}`;
    }
    if (code) return `Code: ${code}`;
    
    return log.action.includes('CREATE') ? 'Newly Created' : 'Modified properties';
  };

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
         <div>
            <h2 className="font-headline text-2xl text-on-surface">Administrative Audit</h2>
            <p className="text-[10px] uppercase tracking-widest text-outline mt-1 italic">Security trail for all platform modifications</p>
         </div>
         <div className="flex flex-wrap gap-3">
             <div className="relative">
                <input 
                    type="text"
                    placeholder="Search Admin..."
                    value={filters.admin}
                    onChange={(e) => setFilters(prev => ({ ...prev, admin: e.target.value }))}
                    className="bg-background border border-outline-variant/20 text-[11px] font-label tracking-wider uppercase px-4 py-2 pl-9 outline-none focus:border-primary transition-all w-48"
                />
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-outline opacity-50">search</span>
             </div>
             <select 
                value={filters.entityType}
                onChange={(e) => setFilters(prev => ({ ...prev, entityType: e.target.value }))}
                className="bg-background border border-outline-variant/20 text-[11px] font-label tracking-wider uppercase px-4 py-2 outline-none focus:border-primary transition-all cursor-pointer"
             >
                <option value="">All Entities</option>
                <option value="PRODUCT">Products</option>
                <option value="ORDER">Orders</option>
                <option value="USER">Users</option>
                <option value="COUPON">Coupons</option>
             </select>
             <button 
               onClick={() => { setFilters({ action: '', entityType: '', admin: '' }); setPage(1); }}
               className="px-4 py-2 border border-outline-variant/20 text-[10px] font-label tracking-widest uppercase hover:bg-surface-container transition-all"
             >
               Reset
             </button>
         </div>
      </div>

      {loading && page === 1 ? (
          <div className="flex flex-col items-center justify-center py-32">
             <span className="material-symbols-outlined animate-spin text-4xl mb-4 opacity-50">refresh</span>
             <p className="font-label text-xs tracking-[0.2em] uppercase text-outline">Fetching Audit Trail...</p>
          </div>
      ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 p-6 text-center rounded-sm">
             <span className="material-symbols-outlined text-red-500 text-3xl mb-2">error</span>
             <p className="text-red-600 font-label text-xs uppercase tracking-widest">{error}</p>
          </div>      ) : (
          <>
          <ResponsiveTable
             isLoading={loading && page === 1}
             data={logs}
             headers={[
                { label: "Timestamp", width: "w-[15%]" },
                { label: "Administrator", width: "w-[20%]" },
                { label: "Action", width: "w-[15%]" },
                { label: "Detail / Changes", width: "w-[25%]" },
                { label: "Target Entity", width: "w-[25%]" }
             ]}
             onRowClick={(log) => setSelectedLog(log)}
             renderRow={(log) => (
                 <tr 
                    key={log._id} 
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-primary/5 transition-colors group cursor-pointer align-middle border-b border-outline-variant/5"
                 >
                    <td className="px-6 py-5">
                       <div className="flex flex-col justify-center min-h-[44px]">
                           <span className="text-[11px] font-body font-semibold text-on-surface">{new Date(log.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>
                           <span className="text-[10px] text-outline font-label uppercase tracking-widest mt-1 opacity-70">
                              {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           </span>
                       </div>
                    </td>
                    <td className="px-6 py-5">
                       <div className="flex items-center gap-3 min-h-[44px]">
                           <div className="w-8 h-8 bg-surface-container-highest text-on-surface flex items-center justify-center rounded-sm font-headline text-[10px] uppercase border border-outline-variant/10 group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all shadow-sm">
                              {log.adminName?.charAt(0) || 'A'}
                           </div>
                           <div className="flex flex-col justify-center truncate">
                               <span className="text-xs font-body font-bold truncate text-on-surface">{log.adminName}</span>
                               <span className="text-[9px] text-outline truncate font-label tracking-wide opacity-60 uppercase mt-0.5">{log.adminEmail}</span>
                           </div>
                       </div>
                    </td>
                    <td className="px-6 py-5">
                       <div className="flex items-center min-h-[44px]">
                          <span className={`inline-flex items-center px-3 py-1.5 rounded-sm border font-label text-[8px] tracking-[0.2em] uppercase font-bold shadow-sm ${getActionColor(log.action)}`}>
                             {log.action?.replace(/_/g, ' ')}
                          </span>
                       </div>
                    </td>
                    <td className="px-6 py-5">
                       <div className="flex items-center min-h-[44px] max-w-[280px]">
                          <div className="text-[10px] font-body text-on-surface-variant font-medium leading-relaxed line-clamp-2 italic">
                             {summarizeChanges(log)}
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                       <div className="flex items-center gap-3 min-h-[44px]">
                           <div className="w-8 h-8 flex items-center justify-center bg-surface-container/50 rounded-full border border-outline-variant/5">
                              <span className="material-symbols-outlined text-[16px] text-outline/60">
                                 {getEntityIcon(log.entityType)}
                               </span>
                           </div>
                            <div className="flex flex-col justify-center">
                               <span className="text-[9px] font-label tracking-[0.15em] text-outline uppercase font-bold">{log.entityType}</span>
                               <span className="text-[10px] font-mono text-on-surface-variant font-medium opacity-80 mt-0.5">ID: {log.entityId?.slice(-6).toUpperCase()}</span>
                            </div>
                       </div>
                    </td>
                 </tr>
             )}
             renderCard={(log) => (
                <div className="space-y-4">
                   <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                         <div className="w-8 h-8 bg-surface-container-highest flex items-center justify-center rounded-sm font-headline text-xs border border-outline-variant/10">
                            {log.adminName?.charAt(0) || 'A'}
                         </div>
                         <div>
                            <p className="text-xs font-bold text-on-surface">{log.adminName}</p>
                            <p className="text-[10px] text-outline italic">{new Date(log.createdAt).toLocaleString()}</p>
                         </div>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-sm border font-label text-[8px] tracking-[0.15em] uppercase px-2 ${getActionColor(log.action)}`}>
                         {log.action?.replace(/_/g, ' ')}
                      </span>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4 pt-2 border-t border-outline-variant/5">
                      <div>
                         <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Target Entity</p>
                         <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[14px] text-outline opacity-50">
                               {getEntityIcon(log.entityType)}
                            </span>
                            <span className="text-[10px] font-medium text-on-surface uppercase">{log.entityType}</span>
                         </div>
                      </div>
                      <div>
                         <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Entity ID</p>
                         <p className="text-[10px] font-mono text-on-surface-variant font-medium truncate">#{log.entityId?.slice(-8)}</p>
                      </div>
                   </div>

                   <div className="bg-surface-container-low p-3 border border-outline-variant/5">
                      <p className="text-[9px] text-outline uppercase tracking-widest mb-1">Changes</p>
                      <div className="text-[10px] font-medium leading-relaxed">
                         {summarizeChanges(log)}
                      </div>
                   </div>
                </div>
             )}
          />

             {/* Pagination */}
             {totalPages > 1 && (
                <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant/10 flex justify-between items-center mt-4 border border-outline-variant/20">
                    <span className="text-[10px] font-label uppercase tracking-widest text-outline">Page {page} of {totalPages}</span>
                    <div className="flex gap-2">
                        <button 
                          disabled={page === 1}
                          onClick={(e) => { e.stopPropagation(); setPage(p => p - 1); }}
                          className="px-4 py-1.5 border border-outline-variant/20 text-[9px] font-label uppercase tracking-widest disabled:opacity-30 hover:bg-surface-container transition-all bg-background"
                        >
                            Previous
                        </button>
                        <button 
                          disabled={page === totalPages}
                          onClick={(e) => { e.stopPropagation(); setPage(p => p + 1); }}
                          className="px-4 py-1.5 border border-outline-variant/20 text-[9px] font-label uppercase tracking-widest disabled:opacity-30 hover:bg-surface-container transition-all bg-background"
                        >
                            Next
                        </button>
                    </div>
                </div>
             )}
          </>
      )}

      {/* Detail Drawer Overlay */}
      {selectedLog && (
        <div className="fixed inset-0 z-[100] flex justify-end">
            <div 
                className="absolute inset-0 bg-background/60 backdrop-blur-sm animate-fade-in"
                onClick={() => setSelectedLog(null)}
            />
            <div className="relative w-full max-w-lg bg-background border-l border-outline-variant/20 shadow-2xl h-full flex flex-col animate-slide-in-right">
                <div className="px-8 py-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
                    <div>
                        <h3 className="font-headline text-lg text-on-surface">Log Details</h3>
                        <p className="text-[10px] text-outline uppercase tracking-widest mt-1">Full Trace for ID: {selectedLog._id}</p>
                    </div>
                    <button 
                        onClick={() => setSelectedLog(null)}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors"
                    >
                        <span className="material-symbols-outlined text-lg">close</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <p className="text-[9px] text-outline uppercase tracking-widest mb-2 font-bold">Action</p>
                            <span className={`inline-flex px-2 py-0.5 border text-[10px] font-label uppercase ${getActionColor(selectedLog.action)}`}>
                               {selectedLog.action.replace(/_/g, ' ')}
                            </span>
                        </div>
                        <div>
                            <p className="text-[9px] text-outline uppercase tracking-widest mb-2 font-bold">Timestamp</p>
                            <p className="text-xs font-medium">{new Date(selectedLog.createdAt).toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-[9px] text-outline uppercase tracking-widest mb-2 font-bold">Administrator</p>
                            <p className="text-xs font-medium">{selectedLog.adminName}</p>
                            <p className="text-[10px] text-outline italic leading-none mt-1">{selectedLog.adminEmail}</p>
                        </div>
                        <div>
                            <p className="text-[9px] text-outline uppercase tracking-widest mb-2 font-bold">Source IP</p>
                            <p className="text-xs font-mono">{selectedLog.ipAddress || 'Not recorded'}</p>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-outline-variant/10">
                        <p className="text-[9px] text-outline uppercase tracking-widest mb-4 font-bold">Structural Data / Changes</p>
                        <div className="bg-surface-container text-on-surface font-mono text-[10px] p-4 rounded-sm border border-outline-variant/10 overflow-x-auto">
                            <pre className="whitespace-pre-wrap leading-relaxed">
                               {JSON.stringify(selectedLog.details, null, 2)}
                            </pre>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-outline-variant/10">
                        <p className="text-[9px] text-outline uppercase tracking-widest mb-4 font-bold">User Agent</p>
                        <p className="text-[10px] text-on-surface-variant italic leading-relaxed break-all bg-surface-container-low p-3 border border-outline-variant/5">
                            {selectedLog.userAgent}
                        </p>
                    </div>
                </div>

                <div className="p-8 border-t border-outline-variant/20 bg-surface-container-low">
                    <button 
                        onClick={() => setSelectedLog(null)}
                        className="w-full py-3 bg-on-surface text-surface font-label text-[10px] uppercase tracking-widest hover:bg-on-surface-variant transition-all"
                    >
                        Dismiss Detail View
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}

